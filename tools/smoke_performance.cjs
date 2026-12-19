// Isolated Chromium smoke test. Set CHROME_PATH if Chrome is installed elsewhere.
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'stick-story-smoke-'));
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const proc=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-timer-throttling',
 '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--no-first-run','--no-default-browser-check',
 '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
proc.on('error',e=>console.error('Chrome launch failed:',e.message));
let ws,seq=0;const pending=new Map(),errors=[];
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
async function main(){
 let port;
 for(let i=0;i<100;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];break;}catch{}await sleep(100);}
 if(!port)throw Error('Chrome debugging port unavailable');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}
  else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception||{}).description);};
 await send('Runtime.enable');await send('Page.enable');
 await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'..','game','index.html')).href});await send('Page.bringToFront');await sleep(2500);
 const boot=await evaluate('({state:G.state,frame:typeof smoothDraw,visibility:document.visibilityState,safe:SAFE_ERR,options:FPS_OPTS})');
 if(boot.frame!=='function'||!boot.options.includes(240))throw Error('Game did not start: '+JSON.stringify(boot));
 // Headless Chrome cannot reliably play the optional intro video.
 await evaluate('INTRO.on=false; startChapter(0); true');await sleep(700);
 const cut=await evaluate('({state:G.state,safe:SAFE_ERR,cache:typeof actTransform})');
 if(cut.safe)throw Error('Cutscene failed: '+JSON.stringify(cut));
 await evaluate('for(let i=0;i<8&&G.state==="cut"&&G.cut;i++)G.cut.end(); G.save.set.fps=240; true');await sleep(1000);
 const before=await evaluate('G.t');await sleep(500);const after=await evaluate('G.t');
 if(after<=before)throw Error('Simulation stopped: '+JSON.stringify(await evaluate('({state:G.state,t:G.t,titleT:G.titleT,menuIntro:G.menuIntro,player:!!G.player,safe:SAFE_ERR,acc,fpsShow,after:(update(),G.t),state2:G.state})'))+' '+errors.join('\n'));
 const checks=await evaluate(`(()=>{let sent=[];const c={dataChannel:{bufferedAmount:40000},open:true,send:m=>sent.push(m)};
  coopSend(c,{t:'snap'});coopSend(c,{t:'hi'});
  const x=G.player.x,y=G.player.y,cx=G.cam.x;smoothDraw(0.5);
  return {state:G.state,step:SMOOTH_STEP,cap:G.save.set.fps,eventsSent:sent.length,dropped:COOP.droppedState,
   restored:x===G.player.x&&y===G.player.y&&cx===G.cam.x,safe:SAFE_ERR};})()`);
 if(checks.state!=='play'||checks.cap!==240||checks.eventsSent!==1||checks.dropped!==1||!checks.restored||checks.safe)throw Error('Checks failed: '+JSON.stringify(checks));
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});await sleep(450);
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});
 const motion=await evaluate('({tick:G.player.__motion&&G.player.__motion.tick,run:G.player.__motion&&G.player.__motion.run,enabled:G.save.set.expressiveMotion!==false,safe:SAFE_ERR})');
 if(!motion.tick||!motion.enabled||motion.safe)throw Error('Motion check failed: '+JSON.stringify(motion));
 const body=await evaluate(`(()=>{const p=POSE.idle,q=motionBodyPose({atk:{t:5,m:{dur:20}}},p,0.5);
  const rope=new Rope(4,7);rope.update(0,0,0);const y=rope.p[1].y;rope.update(2,0,0);
  return {changed:q.neck[0]!==p.neck[0],handsFixed:q.hF[0]===p.hF[0],clothSteppedOnce:y===rope.p[1].y,root:rope.p[0].x};})()`);
 if(!body.changed||!body.handsFixed||!body.clothSteppedOnce||body.root!==2)throw Error('Pose check failed: '+JSON.stringify(body));
 const story=await evaluate(`(()=>{
  const entry=S.c1intro.find(s=>s[0]==='a'&&s[1]==='red');
  const scene=new Cut([entry,['wait',30]],()=>{});let pendants=0;const pendant=drawOpeningPendant;
  try{drawOpeningPendant=function(...a){if(a[0]&&a[0].eB)pendants++;return pendant(...a);};drawActor2(scene,scene.actors.red);}
  finally{drawOpeningPendant=pendant;}
  CT.lockDone=true;CT.picking=true;ctReset();const reset=!CT.lockDone&&!CT.picking;
  startChapter(CONT_I);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const container=G.state==='play'&&G.chIdx===CONT_I;
  G.player.x=67*TILE;CHX[CONT_I].pre();
  if(G.state==='cut'&&G.cut)G.cut.end();const reveal=CT.act===2&&G.state==='play';
  CT.act=3;CT.ambush=3;CT.done=true;spawnAll();const retry=CT.ambush===1&&!CT.done;
  startChapter(CARRY_I);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const carried=G.state==='play'&&G.chIdx===CARRY_I;CR.end=true;spawnAll();
  const exitReset=!CR.end;G.player.x=CR_EXIT+100;CHX[CARRY_I].pre();
  return {pendants,reset,container,reveal,retry,carried,exitReset,exit:CR.end,safe:SAFE_ERR};
 })()`);
 if(story.pendants!==1||!story.reset||!story.container||!story.reveal||!story.retry||!story.carried||!story.exitReset||!story.exit||story.safe)
  throw Error('Story checks failed: '+JSON.stringify(story));
 if(errors.length)throw Error(errors.slice(0,5).join('\n'));
 console.log(JSON.stringify({boot,cut,checks,motion,body,story,ticks:after-before,exceptions:errors.length}));
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
 if(ws)ws.close();proc.kill();await sleep(1000);
 // Remove only the temporary profile created by this run.
 const resolved=path.resolve(profile),tmp=path.resolve(os.tmpdir());
 if(path.dirname(resolved)===tmp&&path.basename(resolved).startsWith('stick-story-smoke-')){
  try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:300});}catch{}
 }
});
