// A personal-best ghost for solo traversal. Samples are taken on simulation
// ticks and interpolated for the display refresh rate.
const GHOST_RUNS=new WeakMap(),GHOST_STRIDE=4,GHOST_LIMIT=1800;
function ghostSample(p){
 return [Math.round(p.cx),Math.round(p.y+p.h),p.facing||1,Math.round((p.ph||0)*100)/100,
  p.ground?(Math.abs(p.vx)>0.6?1:2):(p.vy<0?3:0)];
}
function ghostAt(samples,t){
 if(!samples||!samples.length||t<0||t>=(samples.length-1)*GHOST_STRIDE)return null;
 const n=Math.floor(t/GHOST_STRIDE),a=samples[n],b=samples[n+1],u=t/GHOST_STRIDE-n;
 if(!a||!b)return null;
 const jump=Math.hypot(b[0]-a[0],b[1]-a[1])>100;
 return {x:jump?b[0]:a[0]+(b[0]-a[0])*u,y:jump?b[1]:a[1]+(b[1]-a[1])*u,
  facing:u<.5?a[2]:b[2],phase:a[3]+(b[3]-a[3])*u,ground:u<.5?a[4]:b[4]};
}
function ghostStore(key,samples){
 const all=G.save.routeGhosts||(G.save.routeGhosts={});all[key]=samples;
 const days=Object.keys(all).filter(k=>k.startsWith('daily-')).sort();
 while(days.length>3)delete all[days.shift()];
 saveGame();
}
{const step=routeStep;
 routeStep=function(){
  const c=G.course,p=G.player;if(!c||!p)return step.apply(this,arguments);
  if(c.ticks===0)GHOST_RUNS.set(c,[]);
  const samples=GHOST_RUNS.get(c),key=routeRecordKey(c.id),best=(G.save.routeRecords||{})[key];
  if(samples&&c.ticks%GHOST_STRIDE===0&&samples.length<GHOST_LIMIT)samples.push(ghostSample(p));
  const r=step.apply(this,arguments);
  if(c.done&&samples&&samples.length<GHOST_LIMIT&&(!best||c.ticks<=best)){
   samples.push(ghostSample(p));ghostStore(key,samples);
  }
  return r;
 };
}
{const hazards=drawHazards;
 drawHazards=function(){
  const r=hazards.apply(this,arguments),c=G.course;
  if(!c||G.state!=='play'||G.save.set.courseGhost===false)return r;
  const samples=(G.save.routeGhosts||{})[routeRecordKey(c.id)];
  const q=ghostAt(samples,c.ticks+smoothRenderAlpha);if(!q)return r;
  if(Math.abs(q.x-G.cam.x-W/2)>W/2+80)return r;
 const pose=q.ground===1?runPose(q.phase,1):q.ground===2?POSE.idle:q.ground===3?POSE.jump:POSE.fall;
  ctx.save();ctx.globalAlpha=.34;
  drawStick({x:q.x,y:q.y,pose,facing:q.facing,color:'#9de9df',alpha:.34,jitter:0,seed:0});
  ctx.restore();return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.courseGhost=s.courseGhost===false;saveGame();};
 a.splice(4,0,{name:'Course ghost',group:'GAMEPLAY',label:'Course ghost',
  value:s.courseGhost===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Course ghost']='Race a translucent replay of your best traversal course time.';return a;
};}
