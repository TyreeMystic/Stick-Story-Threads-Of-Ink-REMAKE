// Retain verified local game copies and a save snapshot while an older game runs.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
function createRollback({app,ipcMain,dialog,current,reload,base=__dirname}){
 const dir=path.join(app.getPath('userData'),'game-history');
 const stateFile=path.join(dir,'rollback.json'),saveFile=path.join(dir,'rollback-saves.json');
 const read=file=>{try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return null;}};
 const write=(file,data)=>{fs.mkdirSync(dir,{recursive:true});const tmp=file+'.tmp';fs.writeFileSync(tmp,data);fs.renameSync(tmp,file);};
 const state=()=>read(stateFile);
 function remember(game){try{
  const build=Number(game&&game.build);if(!Number.isSafeInteger(build)||build<=0)return false;
  const data=fs.readFileSync(game.file);if(data.length<100000||!data.includes(Buffer.from('</html>')))return false;
  const file=path.join(dir,'build-'+build+'.html');write(file,data);
  write(file+'.json',JSON.stringify({build,sha256:digest(data),version:(data.toString('utf8',0,100000).match(/GAME_VERSION='([^']+)'/)||[])[1]||'unknown'}));
  return true;
 }catch{return false;}}
 function entries(){try{return fs.readdirSync(dir).filter(n=>/^build-\d+\.html\.json$/.test(n)).map(n=>{
   const m=read(path.join(dir,n));if(!m||!Number.isSafeInteger(m.build)||n!=='build-'+m.build+'.html.json')return null;
   const file=path.join(dir,'build-'+m.build+'.html');const data=fs.readFileSync(file);
   return digest(data)===m.sha256?{...m,file}:null;
  }).filter(Boolean).sort((a,b)=>b.build-a.build);}catch{return [];}}
 function active(){const s=state();if(!s||!s.build)return null;return entries().find(e=>e.build===s.build)||null;}
 function importPrevious(){try{
  const meta=read(path.join(base,'rollback-previous.json'));
  const file=path.join(base,'rollback-previous.html');
  if(meta&&digest(fs.readFileSync(file))===meta.sha256&&!entries().some(e=>e.build===meta.build))remember({build:meta.build,file});
 }catch{}}
 importPrevious();
 ipcMain.handle('rollback:list',()=>({active:!!active(),current:current().build,versions:entries().filter(e=>e.build<current().build).map(({build,version})=>({build,version}))}));
 ipcMain.handle('rollback:apply',async(_event,build,saves)=>{
  if(active()||!Number.isSafeInteger(build)||build>=current().build)return false;
  const e=entries().find(v=>v.build===build);if(!e||!saves||typeof saves!=='object')return false;
  const keys=Object.keys(saves);if(keys.length>200||keys.some(k=>!k.startsWith('stickstory')||typeof saves[k]!=='string'))return false;
  const json=JSON.stringify(saves);if(Buffer.byteLength(json)>20e6)return false;
  const answer=await dialog.showMessageBox({type:'warning',buttons:['Cancel','Roll back'],defaultId:0,cancelId:0,
   title:'Roll back game',message:'Open '+e.version+' (build '+build+')?',
   detail:'Your current saves will be protected. Progress in the older game will be discarded when you return to the current version.'});
  if(answer.response!==1)return false;
  try{write(saveFile,json);write(stateFile,JSON.stringify({build}));reload();return true;}catch{return false;}
 });
 ipcMain.handle('rollback:data',()=>active()?read(saveFile):null);
 ipcMain.handle('rollback:finish',()=>{if(!state())return false;
  try{fs.unlinkSync(stateFile);reload();return true;}catch{return false;}});
 return {remember,active,entries};
}
module.exports={createRollback,digest};
