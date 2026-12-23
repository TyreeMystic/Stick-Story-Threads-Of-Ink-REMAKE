// Frame pacing and visual interpolation. Simulation remains fixed at 60 Hz.
const SMOOTH_STEP=1000/60;
let smoothPrev=null, smoothDeadline=0, smoothCap=0, smoothRenderAlpha=0, smoothSimTick=0;
function smoothVisible(e,cam){
 if(!e||!cam||!Number.isFinite(e.x)||!Number.isFinite(cam.x)||e.giant)return true;
 const z=Number.isFinite(cam.z)&&cam.z>0?cam.z:1;
 const center=cam.x+W/2,reach=W/(2*z)+450;
 return e.x+(e.w||60)>=center-reach&&e.x<=center+reach;
}
let smoothCost=0,smoothSamples=0,smoothCheck=0,smoothFastSince=0,smoothScaled=false;
function smoothResolution(scale){
 if(Math.abs(RS-scale)<0.01)return;
 RS=scale;cv.width=Math.round(W*RS);cv.height=Math.round(H*RS);_mst(RS,0,0,RS,0,0);
}
function smoothQuality(now,cap){
 const enabled=G.save.set.adaptiveRes===true&&G.save.set.hires!==false;
 const high=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
 if(!enabled||G.state!=='play'){
  if(smoothScaled){smoothResolution(G.save.set.hires===false?1:high);smoothScaled=false;}
  smoothCost=0;smoothSamples=0;smoothFastSince=0;return;
 }
 if(now-smoothCheck<2500||smoothSamples<10)return;
 const cost=smoothCost/smoothSamples;smoothCheck=now;smoothCost=0;smoothSamples=0;
 if(cost>15&&RS>1){smoothResolution(1);smoothScaled=true;smoothFastSince=0;}
 else if(smoothScaled&&cost<8&&(!cap||cap>=60)){
  if(!smoothFastSince)smoothFastSince=now;
  if(now-smoothFastSince>8000){smoothResolution(high);smoothScaled=false;smoothFastSince=0;}
 }else smoothFastSince=0;
}
function smoothCapture(){
 if(G.state!=='play'||!G.player||!G.cam)return null;
 return {player:G.player,level:G.L,x:G.player.x,y:G.player.y,cam:G.cam,cx:G.cam.x,z:G.cam.z};
}
function smoothDraw(alpha){
 const p=G.player,c=G.cam,s=smoothPrev;
 if(!s||G.state!=='play'||p!==s.player||G.L!==s.level||c!==s.cam||
    !Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(c.x)||
    Math.abs(p.x-s.x)>80||Math.abs(p.y-s.y)>80||Math.abs(c.x-s.cx)>100){draw();return;}
 const x=p.x,y=p.y,cx=c.x,z=c.z;
 // Only the render sees these values. Restore them before the next simulation step.
 try{
  p.x=s.x+(x-s.x)*alpha;p.y=s.y+(y-s.y)*alpha;
  c.x=s.cx+(cx-s.cx)*alpha;
  if(Number.isFinite(s.z)&&Number.isFinite(z))c.z=s.z+(z-s.z)*alpha;
  draw();
 }finally{p.x=x;p.y=y;c.x=cx;c.z=z;}
}
let desktopUnsynced=false;
// One bad line used to stop the whole game for good. It is still reported as an error, but the game keeps going.
const badRun={u:0,d:0,said:0};
function safeRun(k,f){try{f();badRun[k]=0;}catch(e){const n=++badRun[k];if(k==='d')for(let i=0;i<60;i++)ctx.restore();
 if(n<3)setTimeout(()=>{throw e;},0);if(n===1&&!badRun.said){badRun.said=1;try{toast('Something went wrong, but the game kept going');}catch(_){}}}}
frame=function(now){
 const elapsed=Math.max(0,Math.min(100,now-last));last=now;acc+=elapsed;
 let n=0;
 while(acc>=SMOOTH_STEP&&n<4){smoothPrev=smoothCapture();smoothSimTick++;safeRun('u',()=>{pollInput();update();});acc-=SMOOTH_STEP;n++;}
 // Drop excess debt after a stall rather than freezing input on subsequent frames.
 if(acc>=SMOOTH_STEP)acc%=SMOOTH_STEP;
 const cap=G.save.set.fps||0;
 if(cap!==smoothCap){smoothCap=cap;smoothDeadline=now;}
 if(!cap||now+0.5>=smoothDeadline){
  if(cap){const interval=1000/cap;if(!smoothDeadline||now-smoothDeadline>interval*2)smoothDeadline=now;
   do{smoothDeadline+=interval;}while(smoothDeadline<=now);}
  const began=performance.now();
  smoothRenderAlpha=Math.max(0,Math.min(1,acc/SMOOTH_STEP));safeRun('d',()=>smoothDraw(smoothRenderAlpha));fpsN++;
  smoothCost+=performance.now()-began;smoothSamples++;smoothQuality(now,cap);
  if(G.save.set.showfps)drawFps();
 }
 if(now-fpsT>=500){fpsShow=Math.round(fpsN*1000/Math.max(1,now-fpsT));fpsN=0;fpsT=now;}
 // Avoid spinning the compositor on empty callbacks between capped frames.
 if(desktopUnsynced&&cap&&!document.hidden){
  const next=Math.min(smoothDeadline,now+SMOOTH_STEP-acc);
  const wait=Math.max(0,Math.ceil(next-performance.now()));
  setTimeout(()=>frame(performance.now()),wait);
 }else if(desktopUnsynced&&!document.hidden){
  // Yield to input and presentation instead of queuing uncapped draws back to back.
  setTimeout(()=>requestAnimationFrame(frame),0);
 }else requestAnimationFrame(frame);
};
// Do not replay background-tab time when returning to the game.
document.addEventListener('visibilitychange',()=>{last=performance.now();acc=0;smoothPrev=null;smoothDeadline=0;fpsN=0;fpsT=last;});
{const items=settingsItems;settingsItems=function(){const out=items(),s=G.save.set;
 const toggle=()=>{s.adaptiveRes=s.adaptiveRes!==true;saveGame();};
 out.splice(Math.max(0,out.length-1),0,{name:'Adaptive resolution',label:'Adaptive resolution: '+(s.adaptiveRes===true?'On':'Off'),
  value:s.adaptiveRes===true?'On':'Off',group:'DISPLAY',adj:toggle,act:toggle});return out;};}

// Unreliable world snapshots and player states are superseded by the next update.
// Keep reliable events intact, and avoid queuing obsolete state on congested links.
{const send=coopSend;
 coopSend=function(conn,m){
  if(conn&&m&&(m.t==='snap'||m.t==='st')){
   const dc=conn.dataChannel||conn._dc;
   if(dc&&dc.bufferedAmount>32768){COOP.droppedState=(COOP.droppedState||0)+1;return;}
  }
  return send.apply(this,arguments);
 };}
function smoothNetReset(){COOP.toff=null;COOP.__lastRx=0;COOP.lastSeq=null;COOP.droppedState=0;COOP_GAPS.length=0;COOP_DELAY=70;}
// Recalculate jitter statistics in batches. This avoids sorting on every packet
// and eases the delay down after a temporary network spike.
let smoothClockCount=0,smoothJitter=[];
coopClock=function(sn){
 const now=performance.now();if(!Number.isFinite(sn.ts))return now;
 const offset=now-sn.ts;
 if(COOP.toff==null||offset<COOP.toff)COOP.toff=offset;
 else COOP.toff+=(offset-COOP.toff)*0.003;
 COOP_GAPS.push(Math.max(0,offset-COOP.toff));if(COOP_GAPS.length>60)COOP_GAPS.shift();
 if(++smoothClockCount%8===0){
  smoothJitter.length=0;for(const gap of COOP_GAPS)smoothJitter.push(gap);
  smoothJitter.sort((a,b)=>a-b);
  const target=clamp(smoothJitter[Math.floor(smoothJitter.length*0.9)]+45,45,320);
  COOP_DELAY+=clamp(target-COOP_DELAY,-3,12);
 }
 return sn.ts+COOP.toff;
};
{const reset=smoothNetReset;smoothNetReset=function(){reset();smoothClockCount=0;smoothJitter.length=0;};}
{const join=coopJoin,host=coopHost;
 coopJoin=function(){smoothNetReset();return join.apply(this,arguments);};
 coopHost=function(){smoothNetReset();return host.apply(this,arguments);};}

// VSync is a desktop startup preference, independent of game mode and FPS cap.
{
 const desktop=window.stickApp;
 SET_TIPS['Max FPS']='Limits frames drawn per second. Unlimited removes the game cap. Display sync and hardware can still limit FPS.';
 if(desktop&&typeof desktop.displaySync==='function'){
  let sync=null,pending=false;
  async function preference(enabled){
   if(pending)return;
   pending=true;
   try{sync=await desktop.displaySync(enabled);desktopUnsynced=!sync.active;}
   catch(e){toast('Could not read or save VSync settings','#ffbb88');}
   finally{pending=false;}
  }
  preference();
  const items=settingsItems;
  settingsItems=function(){
   const rows=items.apply(this,arguments);
   if(!sync)return rows;
   const changed=sync.active!==sync.next;
   const toggle=()=>preference(!sync.next);
   SET_TIPS.VSync=changed?'Restart Stick Story to apply this change. The current session is still running with VSync '+(sync.active?'on.':'off.'):
    'Sync frames to the display. Turning this off can increase FPS, power use and tearing. Restart to apply.';
   const i=rows.findIndex(x=>x.name==='Max FPS');
   rows.splice(i<0?0:i,0,{name:'VSync',label:'VSync',group:'DISPLAY',
    value:(sync.next?'On':'Off')+(changed?' (restart)':''),adj:toggle,act:toggle});
   return rows;
  };
 }
}
