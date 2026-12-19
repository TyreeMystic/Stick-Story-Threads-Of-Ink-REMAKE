// Isolated Chromium smoke test. Set CHROME_PATH if Chrome is installed elsewhere.
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const expectedGameVersion=fs.readFileSync(path.join(__dirname,'version.txt'),'utf8').trim();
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
async function localCoopCheck(port){
 const http=require('node:http'),html=fs.readFileSync(path.join(__dirname,'..','game','index.html'));
 const server=http.createServer((req,res)=>{if(req.url==='/'){res.writeHead(200,{'content-type':'text/html'});res.end(html);}else{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';let guest,target;
 try{
  await send('Page.navigate',{url});await sleep(1800);
  const code=await evaluate('window.COOP_LOCAL=true; INTRO.on=false; coopHost(2); COOP.code');
  target=await (await fetch('http://127.0.0.1:'+port+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
  guest=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r,j)=>{guest.onopen=r;guest.onerror=j;});
  let id=0;const waiting=new Map();
  guest.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&waiting.has(m.id)){const {r,j}=waiting.get(m.id);waiting.delete(m.id);m.error?j(Error(m.error.message)):r(m.result);}};
  const ge=expression=>new Promise((r,j)=>{const n=++id;waiting.set(n,{r:x=>x.exceptionDetails?j(Error(JSON.stringify(x.exceptionDetails))):r(x.result.value),j});
   guest.send(JSON.stringify({id:n,method:'Runtime.evaluate',params:{expression,returnByValue:true,awaitPromise:true}}));});
  await sleep(1800);
  await ge('window.COOP_LOCAL=true; INTRO.on=false; coopJoin('+JSON.stringify(code)+'); true');
  await sleep(1800);
  const first=await ge('({role:COOP.role,open:COOP.relOpen,slot:COOP.slot,status:COOP.status,err:COOP.err})');
  const host=await evaluate('({count:COOP.players.length,slot:COOP.players[0]&&COOP.players[0].slot})');
  if(!first.open||host.count!==1||first.slot!==host.slot)throw Error('Local co-op failed '+JSON.stringify({first,host}));
  // Delay and drop disposable world updates while keeping reliable events intact.
  await evaluate(`window.__coopSendBeforeLag=coopSend;window.__lagCount=0;
   coopSend=function(c,m){if(m&&m.t==='snap'){
    const n=++window.__lagCount;if(n%4===0)return;
    const send=window.__coopSendBeforeLag;setTimeout(()=>send(c,m),80+(n%3)*55);return;
   }return window.__coopSendBeforeLag(c,m);};
   startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();true`);
  let ready=false;
  for(let i=0;i<16;i++){
   // Background tabs may suspend animation frames in headless Chromium.
   await evaluate('for(let i=0;i<12;i++)pollInput();true');
   await sleep(500);ready=await ge(`(()=>{pollInput();for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
    return G.state==='play'&&G.chIdx===0&&!!COOP.lastSnap&&!!G.player;})()`);
   if(ready)break;
  }
  if(!ready){const h=await evaluate('({state:G.state,ci:G.chIdx,lvl:COOP.lvl,count:window.__lagCount,role:COOP.role})');
   const g=await ge('({state:G.state,ci:G.chIdx,lvl:COOP.lvlSeen,snap:COOP.lastSnap&&COOP.lastSnap.st,role:COOP.role,err:COOP.err})');
   throw Error('Delayed co-op did not enter the chapter '+JSON.stringify({h,g}));}
  const before=await ge('G.player.x');
  const after=await ge(`Input.keys.KeyD=true;for(let i=0;i<25;i++){pollInput();update();}
   Input.keys.KeyD=false;G.player.x`);
  const lagCount=await evaluate('coopSend=window.__coopSendBeforeLag;window.__lagCount');
  if(!Number.isFinite(after)||after<=before||lagCount<4)throw Error('Delayed co-op input failed '+JSON.stringify({before,after,lagCount}));
  await evaluate('COOP.players[0].conn.close(); true');await sleep(4200);
  const rejoined=await ge('({open:COOP.relOpen,slot:COOP.slot,reconnecting:!!COOP.recon,err:COOP.err})');
  const host2=await evaluate('({count:COOP.players.length,slot:COOP.players[0]&&COOP.players[0].slot})');
  if(!rejoined.open||rejoined.slot!==first.slot||host2.count!==1)throw Error('Local reconnect failed '+JSON.stringify({rejoined,host2}));
  await ge('coopLeave(true); true');await evaluate('coopLeave(true); true');
  return {joined:true,reconnected:true,delayedInput:true,slot:first.slot};
 }finally{
  if(guest)guest.close();
  if(target)try{await fetch('http://127.0.0.1:'+port+'/json/close/'+target.id);}catch{}
  await new Promise(r=>server.close(r));
 }
}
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
 await evaluate('if(INTRO.on)introEnd(); if(INTRO.el)INTRO.el.remove(); if(INTRO.hint)INTRO.hint.remove(); G.save.set.intro="off"; startChapter(0); true');await sleep(700);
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
 if(process.env.STICK_SCREENSHOT){
  await evaluate('G.banner=null;G.flash=0;G.fade=null;draw();true');await sleep(150);
  const shot=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(process.env.STICK_SCREENSHOT,Buffer.from(shot.data,'base64'));
 }
 if(process.env.STICK_FULL_SCREENSHOT){
  await evaluate('G.save.set.adaptiveLighting=false;G.save.set.adaptiveEffects=false;draw();true');
  const shot=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(process.env.STICK_FULL_SCREENSHOT,Buffer.from(shot.data,'base64'));
  await evaluate('G.save.set.adaptiveLighting=true;G.save.set.adaptiveEffects=true;true');
 }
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
 const guidance=await evaluate(`(()=>{
  startChapter(CONT_I);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  CT.act=2;CT.gate.open=true;CT.lock2=false;CT.lockP=0;
  const p=G.player;p.x=107*TILE+20-p.w/2;p.y=ctBase(107)-p.h;
  const old=Input.held.up;try{
   Input.held.up=false;CHX[CONT_I].pre();const waiting=CT.lockP===0;
   Input.held.up=true;CHX[CONT_I].pre();
   return {waiting,progress:CT.lockP>0,goal:chapterGoal(CONT_I,CT,CR,107)[0]==='Open the locked passage',
    carry:chapterGoal(CARRY_I,CT,{mode:'down'},10)[0]==='Return to Pink'};
  }finally{Input.held.up=old;}
 })()`);
 if(!guidance.waiting||!guidance.progress||!guidance.goal||!guidance.carry)throw Error('Chapter guidance checks failed: '+JSON.stringify(guidance));
 const field=await evaluate(`(()=>{
  startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const f=fieldState(),p=G.player;if(!f||f.spots.length!==5)return {error:'No field route'};
  const place=s=>{p.x=s.x-p.w/2;p.y=s.y-p.h;p.dead=false;};
  for(let i=1;i<=3;i++){place(f.spots[i]);fieldTick();}
  fieldStart(f);place(f.spots[4]);fieldTick();
  const saved=fieldJournal().notes[f.ci]===7&&fieldJournal().best[f.ci]>0;
  const ended=!f.active;fieldOpen('pause');draw();G.state='pause';
  return {mask:f.mask,saved,ended,version:GAME_VERSION,safe:SAFE_ERR};
 })()`);
 if(field.mask!==7||!field.saved||!field.ended||field.version!==expectedGameVersion||field.safe)
  throw Error('Field checks failed: '+JSON.stringify(field));
 const net=await evaluate(`(()=>{
  const handlers={},sent=[];
  const c={metadata:{wire:COOP_WIRE,version:'old'},open:true,on:(k,fn)=>(handlers[k]||(handlers[k]=[])).push(fn),
   send:m=>sent.push(m),close:()=>{}};
  coopOnConn(c);handlers.open.forEach(fn=>fn());
  const old=COOP.resv,players=COOP.players,max=COOP.max;
  COOP.players=[];COOP.max=3;COOP.resv={a:{slot:1,until:performance.now()+5000}};
  const slot=coopFreeSlot();COOP.resv=old;COOP.players=players;COOP.max=max;
  return {rejected:sent[0]&&sent[0].t==='badver',slot};
 })()`);
 if(!net.rejected||net.slot!==2)throw Error('Co-op checks failed: '+JSON.stringify(net));
 const courses=await evaluate(`(()=>{
  G.hub={lead:'blue',menu:null};G.state='hub';
  const results=[];
  for(let i=0;i<ROUTE_COURSES.length;i++){
   routeStart(i);const c=G.course,p=G.player;
   if(!c||!p)return {error:'Course failed to start'};
   drawPlay();p.y=H;routeStep();const recovered=p.y<H-20;
   const cache=ROUTE_COURSES[i].cache;
   p.x=(cache[0]+.5)*TILE-p.w/2;p.y=cache[1]*TILE-p.h-2;p.vx=p.vy=0;routeStep();
   const secret=!!(G.save.routeSecrets&&G.save.routeSecrets[i]);
   p.x=(G.L.arenaX-2)*TILE;routeStep();
   const rivals=G.enemies.filter(e=>!e.dead&&!e.ko),gateHeld=!rivals.length||!c.done;
   if(rivals.length){for(const e of rivals)e.dead=true;p.x=(G.L.arenaX-2)*TILE;p.vx=0;routeStep();}
   const complete=c.done&&!!G.save.routeRecords[routeRecordKey(i)];
   routeLeave();results.push({recovered,secret,complete,gateHeld,hub:G.state==='hub'&&!G.course});
  }
  return results;
 })()`);
 if(!Array.isArray(courses)||!courses.length||courses.some(c=>!c.recovered||!c.secret||!c.complete||!c.gateHeld||!c.hub))
  throw Error('Course checks failed: '+JSON.stringify(courses));
 const daily=await evaluate(`(()=>{
  const a=makeDailyFold('2026-12-19'),b=makeDailyFold('2026-12-19'),c=makeDailyFold('2026-12-20');
  return {repeat:JSON.stringify(a.spec)===JSON.stringify(b.spec),
   varied:JSON.stringify(a.spec)!==JSON.stringify(c.spec),
   keyed:routeRecordKey(ROUTE_COURSES.indexOf(DAILY_FOLD))==='daily-'+DAILY_FOLD.day};
 })()`);
 if(!daily.repeat||!daily.varied||!daily.keyed)throw Error('Daily route checks failed: '+JSON.stringify(daily));
 const trails=await evaluate(`(()=>{
  const old=G.save.inkTrail,records=G.save.routeRecords;G.save.routeRecords={};
  const locked=!trailSelect(1);G.save.routeRecords[0]=120;
  const equipped=trailSelect(1)&&trailChoice().name==='Copper';
  G.save.inkTrail=old;G.save.routeRecords=records;saveGame();return {locked,equipped};
 })()`);
 if(!trails.locked||!trails.equipped)throw Error('Ink trail checks failed: '+JSON.stringify(trails));
 const netSmooth=await evaluate(`(()=>{
  const o={__buf:[{tm:100,x:0,y:0},{tm:140,x:40,y:20}]};
  const p=coopRenderPoint(o,150,30),stale=coopRenderPoint(o,700,30);
  o.__buf[1].x=400;const jump=coopRenderPoint(o,150,30);
  return {blend:p&&p.x===20&&p.y===10,stale:stale===null,jump:jump&&jump.x===400};
 })()`);
 if(!netSmooth.blend||!netSmooth.stale||!netSmooth.jump)throw Error('Co-op rendering checks failed: '+JSON.stringify(netSmooth));
 const ferry=await evaluate(`(()=>{
  G.hub={lead:'blue',menu:null};routeStart(6);const c=G.course,p=G.player;
  c.ticks=40;const a=ferryList(39)[0],b=ferryList(40)[0];
  p.x=b.x+40;p.y=b.y-p.h-5;p.vx=0;p.vy=10;moveBody(p);
  const landed=p.ground&&p.y+p.h===b.y;
  p.vy=1;const x=p.x;moveBody(p);
  const carried=Math.abs((p.x-x)-(b.x-a.x))<.001;
  routeLeave();return {landed,carried};
 })()`);
 if(!ferry.landed||!ferry.carried)throw Error('Ferry physics checks failed: '+JSON.stringify(ferry));
 const previews=await evaluate(`(()=>{
  const state=G.state,sel=G.menuSel,page=G.routeMenuPage;try{
   G.state='routeSelect';const pages=Math.ceil(ROUTE_COURSES.length/ROUTE_PAGE_SIZE);let valid=pages>1;
   for(let p=0;p<pages;p++){G.routeMenuPage=p;G.menuSel=0;draw();valid=valid&&G.menuRects.length===routeMenuItems().length;}
   return valid;
  }finally{G.state=state;G.menuSel=sel;G.routeMenuPage=page;}
 })()`);
 if(!previews)throw Error('Course preview navigation failed');
 const ambience=await evaluate(`(()=>{
  const state=G.state,L=G.L,hub=G.hub;try{
   G.state='play';G.L={theme:THEMES.void};const voidSound=ambientProfile()==='void';
   G.state='hub';G.hub={room:'cafe'};const town=ambientProfile()==='city';
   G.state='pause';return {voidSound,town,quiet:ambientProfile()===null};
  }finally{G.state=state;G.L=L;G.hub=hub;}
 })()`);
 if(!ambience.voidSound||!ambience.town||!ambience.quiet)throw Error('Ambience checks failed: '+JSON.stringify(ambience));
 const ledges=await evaluate(`(()=>{
  startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const p=G.player,held=Input.held.right;G.L=buildLevel({theme:'hall',w:30,arenaPlats:false,
   spec:[['start',3],['g',0,30,15],['b',10,10,3,5]]});
  try{
   Input.held.right=true;p.x=10*TILE-p.w-2;p.y=10*TILE-20;p.vx=5;p.vy=4;p.ground=false;
   moveBody(p);const grabbed=!!p.__ledge;drawPlay();
   for(let i=0;i<15&&p.__ledge;i++)ledgeAdvance(p);
   return {grabbed,climbed:!p.__ledge&&p.y+p.h<10*TILE&&p.x>=10*TILE};
  }finally{Input.held.right=held;}
 })()`);
 if(!ledges.grabbed||!ledges.climbed)throw Error('Ledge assist checks failed: '+JSON.stringify(ledges));
 const dialogue=await evaluate(`(()=>{
  const scenes=Object.entries(SCENE_LINES);
  return {count:scenes.length,old:scenes.some(([id,lines])=>S[id].some(s=>s[0]==='say'&&Object.hasOwn(lines,s[2]))),
   revised:S.cr_intro.some(s=>s[2]==='Hello? Pink? Can you hear me?')};
 })()`);
 if(dialogue.count!==5||dialogue.old||!dialogue.revised)throw Error('Scene dialogue checks failed: '+JSON.stringify(dialogue));
 const search=await evaluate(`(()=>{
  const tab=SETUI.tab,sel=SETUI.sel,scroll=SETUI.scroll,state=G.state;
  try{const entries=settingsIndex(),fps=entries.find(e=>e.name==='Max FPS');
   if(!fps)return {found:false};settingsGoTo(fps);G.state='settings';draw();
   return {found:true,selected:setRows()[SETUI.sel].name===fps.name,all:new Set(entries.map(e=>e.tab)).size===5};
  }finally{SETUI.tab=tab;SETUI.sel=sel;SETUI.scroll=scroll;G.state=state;}
 })()`);
 if(!search.found||!search.selected||!search.all)throw Error('Settings search checks failed: '+JSON.stringify(search));
 if(process.env.STICK_BENCH){
  const bench=await evaluate(`(()=>{
   startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
   const s=G.save.set,old={light:s.adaptiveLighting,effects:s.adaptiveEffects},out={};
   const measure=()=>{const a=[];for(let i=0;i<5;i++){const t=performance.now();draw();a.push(performance.now()-t);}
    return a.sort((a,b)=>a-b)[2];};
   try{
    s.adaptiveLighting=false;s.adaptiveEffects=false;out.full=measure();
    s.adaptiveLighting=true;s.adaptiveEffects=true;draw();
    LIGHT_BUDGET.lite=true;LIGHT_BUDGET.next=Infinity;
    EFFECT_BUDGET.level=G.L;EFFECT_BUDGET.skip=true;EFFECT_BUDGET.probe=Infinity;
    out.adaptive=measure();out.scale=RS;return out;
   }finally{s.adaptiveLighting=old.light;s.adaptiveEffects=old.effects;
    LIGHT_BUDGET.level=null;EFFECT_BUDGET.skip=false;}
  })()`);console.log('Headless draw timing in ms',JSON.stringify(bench));
 }
 const polish=await evaluate(`(()=>{
  const e={vx:3,ground:true,t:5,seed:1};enPose(e);const phase=e._eph;enPose(e);
  return {stable:phase===e._eph,dialogue:S.c1intro.some(s=>s[0]==='say'&&s[2]==='You hear that? Even the streetlights stopped buzzing.')};
 })()`);
 if(!polish.stable||!polish.dialogue)throw Error('World polish failed: '+JSON.stringify(polish));
 const lifts=await evaluate(`(()=>{
  G.hub={lead:'blue',menu:null};routeStart(3);
  const p=G.player,s=liftLayout()[0];p.x=s.x-p.w/2;p.y=s.y-p.h;p.ground=true;
  liftTick();const launched=p.vy< -15&&!p.ground&&G.course.pulses===1;
  p.ground=true;liftTick();const latched=G.course.pulses===1;
  const art=pixelScene('wild').width===640&&pixelScene('wild')===pixelScene('wild');
  routeLeave();return {launched,latched,art};
 })()`);
 if(!lifts.launched||!lifts.latched||!lifts.art)throw Error('Lift checks failed: '+JSON.stringify(lifts));
 const rooms=await evaluate(`(()=>{
  startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const L=G.L,p=G.player,entry=!!secretEntry();
  secretEnter();const room=G.sideRoom,inside=!!room&&G.L!==L;
   room.on=[true,true];secretStep();const opened=G.L.grid[0][room.def.gate]===0;
  const mural=roomMural(room.def),art=!!mural&&mural===roomMural(room.def)&&mural!==roomMural(SECRET_ROOMS[1]);
  drawPlay();secretLeave();
  return {entry,inside,opened,art,restored:G.L===L&&G.player===p&&!G.sideRoom};
 })()`);
 if(!rooms.entry||!rooms.inside||!rooms.opened||!rooms.art||!rooms.restored)throw Error('Hidden room checks failed: '+JSON.stringify(rooms));
 const journal=await evaluate(`(()=>{
  startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const held=Input.held.up,prev=Input.prev.up;
  try{
   secretEnter();const room=G.sideRoom,p=G.player;room.on.fill(true);
   const x=(G.L.arenaX-3)*TILE;p.x=x-p.w/2;p.y=15*TILE-p.h-2;p.vx=p.vy=0;
   Input.held.up=true;Input.prev.up=false;secretStep();
   const recorded=!!(G.save.roomStories||{})[SECRET_ROOMS.indexOf(room.def)]&&!G.sideRoom;
   const hub=G.hub,state=G.state;G.hub={menu:null};roomStoryOpen();G.hub=null;draw();
   const readable=roomStoryItems()[SECRET_ROOMS.indexOf(room.def)].label===room.def.name;
   G.hub=hub;G.state=state;return {recorded,readable};
  }finally{Input.held.up=held;Input.prev.up=prev;if(G.sideRoom)secretLeave();}
 })()`);
 if(!journal.recorded||!journal.readable)throw Error('Room journal failed: '+JSON.stringify(journal));
 const seals=await evaluate(`(()=>{
  startChapter(2);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  secretEnter();const room=G.sideRoom,p=G.player,held=Input.held.up,prev=Input.prev.up;
  try{
   const visit=i=>{const s=secretSwitch(room.def.switches[i]);p.x=s.x-p.w/2;p.y=s.y-p.h-2;p.vx=p.vy=0;
    Input.held.up=true;Input.prev.up=false;secretStep();};
   visit(0);const rejected=!room.on.some(Boolean);visit(1);visit(0);visit(2);
   drawPlay();return {rejected,opened:room.on.every(Boolean)&&G.L.grid[0][room.def.gate]===0};
  }finally{Input.held.up=held;Input.prev.up=prev;secretLeave();}
 })()`);
 if(!seals.rejected||!seals.opened)throw Error('Ordered seals failed: '+JSON.stringify(seals));
 const timed=await evaluate(`(()=>{
  startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();
  const ci=G.chIdx;G.chIdx=3;secretEnter();const room=G.sideRoom,p=G.player,held=Input.held.up,prev=Input.prev.up;
  try{
   const visit=i=>{const s=secretSwitch(room.def.switches[i]);p.x=s.x-p.w/2;p.y=s.y-p.h-2;p.vx=p.vy=0;
    Input.held.up=true;Input.prev.up=false;secretStep();};
   visit(0);const started=room.deadline>room.ticks;
   Input.held.up=false;room.deadline=room.ticks+1;secretStep();const reset=!room.on.some(Boolean)&&!room.deadline;
   visit(0);visit(1);return {started,reset,opened:room.on.every(Boolean)};
  }finally{Input.held.up=held;Input.prev.up=prev;secretLeave();G.chIdx=ci;}
 })()`);
 if(!timed.started||!timed.reset||!timed.opened)throw Error('Timed seals failed: '+JSON.stringify(timed));
 const menus=await evaluate(`(()=>{
  const state=G.state,hub=G.hub;
  quickApply(QUICK_PROFILES[3]);const cap=G.save.set.fps;quickUndo();
  G.hub={lead:'blue',cast:[{id:'pink'}],menu:null};memoryOpen();memoryPick(0);memoryAnswer(1);
  const memory=!!(G.save.companionMemories.pink&2);memoryClose();G.hub=hub;G.state=state;
  return {cap,memory,undo:!G.__quickBackup};
 })()`);
 if(menus.cap!==240||!menus.memory||!menus.undo)throw Error('Menu checks failed: '+JSON.stringify(menus));
 const houseMenu=await evaluate(`(()=>{
  const state=G.state,hub=G.hub,sel=G.menuSel,rects=G.menuRects;
  try{
   G.state='hub';G.hub={menu:'house'};G.menuSel=13;
   menuDraw(Array.from({length:14},(_,i)=>({label:'House option '+i})),W/2,260,54,26);
   return {last:G.menuRects[13].y,firstHidden:G.menuRects[0].x<0,selection:G.menuSel};
  }finally{G.state=state;G.hub=hub;G.menuSel=sel;G.menuRects=rects;}
 })()`);
 if(houseMenu.last>620||!houseMenu.firstHidden||houseMenu.selection!==13)throw Error('House menu failed: '+JSON.stringify(houseMenu));
 const footfalls=await evaluate(`(()=>({
  paper:footSurface(THEMES.sketch)===FOOT_SURFACES.sketch,
  different:footSurface(THEMES.sketch)!==footSurface(THEMES.hall),
  setting:settingsItems().some(i=>i.name==='Footfalls')
 }))()`);
 if(!footfalls.paper||!footfalls.different||!footfalls.setting)throw Error('Footfalls failed: '+JSON.stringify(footfalls));
 const ghosts=await evaluate(`(()=>{
  const hub=G.hub,state=G.state,records=G.save.routeRecords,old=G.save.routeGhosts;
  try{
   G.hub={lead:'blue',menu:null};G.save.routeRecords={};G.save.routeGhosts={};routeStart(0);
   for(let i=0;i<9;i++)routeStep();
   G.player.x=(G.L.arenaX-3)*TILE;routeStep();
   const samples=G.save.routeGhosts[0],replay=ghostAt(samples,2);
   G.state='play';drawHazards();
   return {saved:!!samples&&samples.length>=3,replay:!!replay&&Number.isFinite(replay.x)};
  }finally{if(G.course)routeLeave();G.hub=hub;G.state=state;G.save.routeRecords=records;G.save.routeGhosts=old;saveGame();}
 })()`);
 if(!ghosts.saved||!ghosts.replay)throw Error('Course ghost failed: '+JSON.stringify(ghosts));
 if(process.env.STICK_QA_DIR){
  const dir=path.resolve(process.env.STICK_QA_DIR);fs.mkdirSync(dir,{recursive:true});
  const shots=[
   ['settings', "G.from='title';G.state='settings';setOpenTab(2);SETUI.sel=setFirst(setRows());draw();true"],
   ['house', "enterHub(1,false);G.fade=null;G.flash=0;G.hub.fade=0;G.hub.menu=true;G.menuSel=hubMenuItems().length-1;draw();true"],
   ['pause', "startChapter(0);for(let i=0;i<8&&G.state==='cut'&&G.cut;i++)G.cut.end();G.state='pause';G.menuSel=0;draw();true"],
   ['world', "G.state='play';G.banner=null;G.flash=0;G.fade=null;draw();true"]
  ];
  for(const [name,expr] of shots){
   await evaluate(expr);await sleep(120);
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(shot.data,'base64'));
  }
 }
 const localCoop=await localCoopCheck(port);
 if(errors.length)throw Error(errors.slice(0,5).join('\n'));
 console.log(JSON.stringify({boot,cut,checks,motion,body,story,field,net,courses,polish,lifts,rooms,menus,localCoop,ticks:after-before,exceptions:errors.length}));
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
 if(ws)ws.close();proc.kill();await sleep(1000);
 // Remove only the temporary profile created by this run.
 const resolved=path.resolve(profile),tmp=path.resolve(os.tmpdir());
 if(path.dirname(resolved)===tmp&&path.basename(resolved).startsWith('stick-story-smoke-')){
  try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:300});}catch{}
 }
});
