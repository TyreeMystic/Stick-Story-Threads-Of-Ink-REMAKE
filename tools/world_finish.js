// Camera motion follows acceleration with a damped spring. Keep boss framing,
// shared cameras and impact zooms under their existing controllers.
{const step=updPlay,tracks=new WeakMap();
 updPlay=function(){
  const L=G.L,c=G.cam,x=c&&c.x,r=step.apply(this,arguments);
  if(!L||!c||G.state!=='play'||!G.player||G.bossStarted||G.course||G.training||
     coopActive()||!camOn())return r;
  const p=G.player;let m=tracks.get(L);
  if(!m){m={v:0,lead:0};tracks.set(L,m);}
  const want=clamp(p.vx*19,-150,150)+(p.facing||1)*35;
  m.lead+=clamp(want-m.lead,-10,10)*.12;
  const goal=clamp(p.cx-W/2+m.lead,0,Math.max(0,L.w*TILE-W));
  m.v=clamp((m.v+(goal-x)*.045)*.66,-22,22);
  c.x=clamp(x+m.v,0,Math.max(0,L.w*TILE-W));
  if(c.zf<=0){
   const air=p.ground?0:clamp(Math.abs(p.vy)/14,0,1);
   if(air>0)c.zt=Math.min(c.zt||1,1-air*.035);
  }
  return r;
 };
}
// Fine, slow-moving ink details behind the playable scenery.
function worldMotionOn(){return G.save.set.worldMotion!==false;}
function worldAtmosphere(theme,cx,t){
 if(!worldMotionOn()||!G.L||!(G.state==='play'||G.state==='pause'))return;
 const warm=theme===THEMES.lava||theme===THEMES.desert||theme===THEMES.gold;
 const col=warm?'#ffd19b':theme.dark?'#b6ceff':'#f6e3bf';
 ctx.save();ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineCap='round';
 for(let i=0;i<22;i++){
  const depth=.06+(i%3)*.045,span=W+100;
  const x=((hash(i*37+19)*span-cx*depth+t*(.08+(i%3)*.055))%span+span)%span-50;
  const y=30+hash(i*53+7)*390+Math.sin(t*.008+i*2)*7;
  const a=.08+(i%4)*.025;ctx.globalAlpha=a;
  if(i%5===0){
   ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x-8,y);
   ctx.quadraticCurveTo(x,y-4,x+12,y-1);ctx.stroke();
  }else{ctx.beginPath();ctx.ellipse(x,y,1.2+(i%3)*.7,.8+(i%2)*.5,-.4,0,TAU);ctx.fill();}
 }
 ctx.restore();
}
for(const th of Object.values(THEMES)){
 if(!th||typeof th.bg!=='function'||th.__worldMotion)continue;
 const bg=th.bg;th.__worldMotion=true;
 th.bg=function(cx,t){const r=bg.apply(this,arguments);worldAtmosphere(th,cx||0,t||0);return r;};
}
// Add a little overlap to each enemy's existing pose, keeping the authored
// hands and feet in place during their key poses.
{const pose=enPose;
 enPose=function(e){
  const r=pose(e);if(!r||!r.p||e.dead)return r;
  const p=lerpPose(r.p,r.p,0),t=(e.t||0)+smoothRenderAlpha;
  if(!e.move&&e.ground&&!e.ko){
   const breath=Math.sin(t*.085+(e.seed||0)),look=Math.sin(t*.027+(e.seed||0));
   p.head[0]+=look*1.8;p.head[1]+=breath*.8;p.neck[1]+=breath*.55;
   p.hip[0]-=look*.5;
  }
  return Object.assign({},r,{p});
 };
}
// Cutscene gestures retain their timing while the head and shoulders settle.
{const transform=actTransform;
 actTransform=function(c,a,pose){
  const p=transform.apply(this,arguments);
  if(!p||!a||!actOn()||!ACT_TALKABLE.has(a.pose)||a.walk||a.scrib)return p;
  const q=lerpPose(p,p,0),t=(c.t||0)+smoothRenderAlpha;
  const b=Math.sin(t*.075+(a.x||0)*.02),s=Math.sin(t*.039+(a.x||0)*.03);
  q.neck[1]+=b*.65;q.head[1]+=b;q.head[0]+=s*.85;
  q.hF[1]+=b*.55;q.hB[1]-=b*.4;return q;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.worldMotion=s.worldMotion===false;saveGame();};
 a.splice(Math.max(0,a.length-1),0,{name:'World motion',group:'GAMEPLAY',label:'World motion',
  value:s.worldMotion===false?'Off':'On',adj:toggle,act:toggle});return a;
};}
