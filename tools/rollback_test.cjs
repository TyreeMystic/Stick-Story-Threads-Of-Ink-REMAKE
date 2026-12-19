const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createRollback,digest}=require('../app/rollback');
test('rollback verifies versions and protects the save snapshot',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'stick-rollback-test-'));
 try{
  const handlers=new Map();let reloads=0,answer=0;
  const r=createRollback({app:{getPath:()=>root},ipcMain:{handle:(k,f)=>handlers.set(k,f)},
   dialog:{showMessageBox:async()=>({response:answer})},current:()=>({build:20}),
   reload:()=>reloads++,base:root});
  const html=Buffer.from("<html><script>const GAME_VERSION='40.0';</script>"+' '.repeat(100000)+'</html>');
  const file=path.join(root,'old.html');fs.writeFileSync(file,html);
  assert.equal(r.remember({build:19,file}),true);
  assert.equal(handlers.get('rollback:list')().versions[0].build,19);
  assert.equal(await handlers.get('rollback:apply')(null,19,{stickstory_save:'saved'}),false);
  answer=1;
  assert.equal(await handlers.get('rollback:apply')(null,19,{other:'bad'}),false);
  assert.equal(await handlers.get('rollback:apply')(null,19,{stickstory_save:'saved'}),true);
  assert.equal(r.active().build,19);
  assert.deepEqual(handlers.get('rollback:data')(),{stickstory_save:'saved'});
  assert.equal(handlers.get('rollback:finish')(),true);assert.equal(r.active(),null);assert.equal(reloads,2);
  fs.writeFileSync(path.join(root,'game-history','build-19.html'),'corrupt');
  assert.equal(r.entries().length,0);assert.notEqual(digest(html),digest('corrupt'));
 }finally{
  if(path.dirname(path.resolve(root))===path.resolve(os.tmpdir())&&path.basename(root).startsWith('stick-rollback-test-'))
   fs.rmSync(root,{recursive:true,force:true});
 }
});
