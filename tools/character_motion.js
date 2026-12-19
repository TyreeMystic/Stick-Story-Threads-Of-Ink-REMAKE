// Character motion for grounded play. All changes are visual and use the fixed tick.
let motionActor=null;
const MOTION_STYLES={
 blue:{sway:1.1,look:1,pace:310},yellow:{sway:1.7,look:1.15,pace:240},
 navy:{sway:0.8,look:0.8,pace:380},gold:{sway:1.1,look:0.75,pace:360},
 pink:{sway:1.6,look:1.1,pace:260},green:{sway:1.4,look:1,pace:280}
};
const MOTION_GAITS={
 blue:[1.0,1.0],yellow:[0.7,1.35],navy:[1.2,0.85],gold:[0.9,0.9],
 pink:[0.65,1.15],green:[1.1,1.2],orange:[1.25,1.25],cyan:[0.85,0.95],
 violet:[0.9,1.05],brown:[1.15,0.9],guy:[0.9,0.8]
};
function motionGait(q,p){
 const style=MOTION_GAITS[p.ch]||[1,1],phase=p.ph||0;
 const swing=Math.sin(phase),lift=Math.abs(Math.cos(phase));
 const lean=style[0],spring=style[1];
 q.hip[1]-=lift*1.5*spring;q.neck[0]+=2.5*lean;
 q.head[0]+=1.8*lean-swing*1.1;q.head[1]-=lift*0.9*spring;
 q.hF[0]-=swing*2*spring;q.hB[0]+=swing*2*spring;
 return q;
}
// Interpolate authored poses between simulation ticks on high-refresh displays.
// Keep a separate history per character and snap on state changes.
const MOTION_POSES=new WeakMap();
function motionSmoothPose(p,q,mode){
 let h=MOTION_POSES.get(p);
 if(!h||h.mode!==mode||smoothSimTick-h.tick>2){
  h={mode,tick:smoothSimTick,prev:q,cur:q};MOTION_POSES.set(p,h);return q;
 }
 if(h.tick!==smoothSimTick){h.prev=h.cur;h.tick=smoothSimTick;}
 h.cur=q;
 const alpha=typeof mode==='object'?0.55+0.45*smoothRenderAlpha:smoothRenderAlpha;
 return lerpPose(h.prev,q,clamp(alpha,0,1));
}
// Secondary motion used to advance on every draw, including at 144 or 240 Hz.
// Step the cloth once per simulation tick and keep its attachment point current.
{const step=Rope.prototype.update;
 Rope.prototype.update=function(ax,ay,wind){
  if(this.__motionTick===smoothSimTick&&this.ok){this.p[0].x=ax;this.p[0].y=ay;return;}
  this.__motionTick=smoothSimTick;return step.apply(this,arguments);
 };}
// Cutscene posing also keeps state. Cache it per tick so high refresh rates do
// not shorten the acting beats. Listeners lead with their heads toward speakers.
{const transform=actTransform,cache=new WeakMap();
 actTransform=function(c,a,pose){
  if(!a||!c)return transform(c,a,pose);
  const old=cache.get(a);if(old&&old.tick===c.t)return old.pose;
  let q=transform(c,a,pose);
  if(G.save.set.expressiveMotion!==false&&actOn()&&!a.walk&&!a.scrib&&ACT_TALKABLE.has(a.pose)){
   const speaker=c.say&&c.actors[c.say.id];
   const target=speaker&&speaker!==a?clamp((speaker.x-a.x)*(a.facing||1)/100,-1,1):0;
   a.__look=(a.__look||0)+clamp(target-(a.__look||0),-0.09,0.09);
   if(Math.abs(a.__look)>0.01){q=lerpPose(q,q,0);q.head[0]+=a.__look*4;
    q.neck[0]+=a.__look*1.5;q.hip[0]+=a.__look*0.6;}
  }
  cache.set(a,{tick:c.t,pose:q});return q;
 };}
function motionState(p){return p.__motion||(p.__motion={tick:0,run:0,turn:0,land:0,step:99,foot:0});}
{const updatePlayer=Player.prototype.update;
 Player.prototype.update=function(){
  const m=motionState(this),ground=this.ground,vy=this.vy,face=this.facing,ph=this.ph;
  const r=updatePlayer.apply(this,arguments);
  if(G.state!=='play')return r;
  m.tick++;m.step++;if(m.land>0)m.land--;if(m.turn>0)m.turn--;
  const speed=this.ground&&!this.dead?Math.min(1,Math.abs(this.vx)/5):0;
  m.run+=clamp(speed-m.run,-0.20,0.16);
  if(this.ground&&!ground&&vy>4){m.land=Math.min(12,5+Math.round(vy*0.4));m.step=0;m.foot=0;}
  if(this.facing!==face&&ground&&Math.abs(this.vx)>1.5)m.turn=8;
  if(this.ground&&speed>0.35&&Math.floor(ph/Math.PI)!==Math.floor(this.ph/Math.PI)&&m.step>5){m.step=0;m.foot=1;}
  return r;
 };}
function motionIdle(p,m){
 const style=MOTION_STYLES[p.ch]||{sway:1.2,look:1,pace:320};
 const t=m.tick+(typeof smoothRenderAlpha==='number'?smoothRenderAlpha:0);
 const phase=(t+((p.ch||'').length*37))%style.pace;
 // A glance begins at the head, then turns the shoulders and settles.
 const u=clamp((phase-35)/38,0,1),v=clamp((phase-105)/42,0,1);
 const glance=(u*u*(3-2*u))*(1-v*v*(3-2*v))*style.look;
 const sway=Math.sin(t*0.042)*style.sway,breath=Math.sin(t*0.085)*0.9;
 const q=lerpPose(POSE.idle,POSE.idle,0);
 q.hip[0]+=sway*1.3;q.hip[1]+=breath*0.3;
 q.neck[0]+=sway*0.7-glance*2.5;q.neck[1]+=breath;
 q.head[0]+=sway*0.8-glance*8;q.head[1]+=breath*1.15;
 q.hF[0]+=sway+glance*2;q.hF[1]+=breath+glance*2;
 q.hB[0]-=sway*0.7;q.hB[1]-=breath*0.6;
 return q;
}
{const stick=drawStick;
 drawStick=function(o){const p=motionActor;
  if(G.save.set.expressiveMotion===false||!p||!o||Math.abs(o.x-p.cx)>1||Math.abs(o.y-(p.y+p.h))>1||!o.pose||
     !p.ground||p.dead||p.atk||p.power||p.healT||p.parryT||p.chargeT||p.hurtT||p.dashT)return stick.apply(this,arguments);
  const m=motionState(p),idle=motionIdle(p,m);
  let q=idle;
  if(m.run>0.01){const run=typeof mvNew==='function'&&mvNew()?mvRun(p.ph,1):runPose(p.ph,1);
   q=lerpPose(idle,motionGait(run,p),clamp(m.run,0,1));}
  if(m.land>0||m.turn>0||Math.abs(p.vx)>0.6){
   // Retain the existing landing and turn poses while they are active.
   const w=clamp(Math.max(m.land/12,m.turn/8),0,1);if(w>0)q=lerpPose(q,o.pose,w*0.8);
  }
  if(m.run>0.01)q=motionSmoothPose(p,q,'ground');
  return stick.call(this,Object.assign({},o,{pose:q}));
 };}
function motionContact(p,m){
 if(!p.ground||p.dead||m.step>9)return;
 const t=m.step/9,alpha=(1-t)*0.48;if(alpha<=0)return;
 const strength=m.foot?0.65:1,dir=p.facing||1,x=p.cx,y=p.y+p.h;
 ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#d9c5a4';ctx.lineCap='round';
 for(let i=0;i<3;i++){
  const d=(8+i*5+t*(10+i*5))*strength,up=(2+i*2)*Math.sin(t*Math.PI);
  ctx.lineWidth=(2.2-i*0.45)*(1-t)+0.4;ctx.beginPath();
  ctx.moveTo(x-dir*d,y-1-up);ctx.lineTo(x-dir*(d+5+i*2),y-1-up*0.5);ctx.stroke();
 }
 ctx.restore();
}
{const drawPlayer=Player.prototype.draw;
 Player.prototype.draw=function(){const old=motionActor;motionActor=this;
  try{if(G.save.set.expressiveMotion!==false&&G.state==='play'&&this.__motion){motionRunLines(this,this.__motion);motionContact(this,this.__motion);}return drawPlayer.apply(this,arguments);}
  finally{motionActor=old;}
 };}
function motionRunLines(p,m){
 if(!p.ground||p.dead||p.dashT||p.atk||p.power||m.run<0.82)return;
 const dir=p.facing||1,x=p.cx,y=p.y+p.h,t=m.tick+smoothRenderAlpha;
 ctx.save();ctx.fillStyle=p.color||'#fff';
 for(let i=0;i<3;i++){
  const u=((t*0.055+i/3)%1),a=Math.sin(u*Math.PI)*0.25;
  const dx=14+u*34+i*3,dy=4+i*4+Math.sin(u*Math.PI)*2;
  ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(x-dir*dx,y-dy);
  ctx.lineTo(x-dir*(dx+8+u*9),y-dy+1);ctx.lineTo(x-dir*(dx+3),y-dy+1.5);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
// Shape the torso between existing key poses. Hands and feet remain on their
// authored paths, so silhouettes and contact timing stay consistent.
function motionBodyPose(p,pose,alpha){
 const q=lerpPose(pose,pose,0);
 if(p.atk&&p.atk.m&&p.atk.m.dur>0){
  const u=clamp((p.atk.t+alpha)/p.atk.m.dur,0,1);
  const load=Math.sin(Math.PI*clamp(u/0.28,0,1));
  const drive=Math.sin(Math.PI*clamp((u-0.16)/0.64,0,1));
  const settle=Math.sin(Math.PI*clamp((u-0.70)/0.30,0,1));
  const side=clamp((pose.head[0]-2)/15,-1,1)||1;
  q.hip[0]+=side*(-3.5*load+4*drive-1.8*settle);
  q.neck[0]+=side*(-5*load+6*drive-2.4*settle);
  q.head[0]+=side*(-6*load+7*drive-2*settle);
  q.hip[1]+=3*load-2*drive;q.neck[1]+=2*load;
 }else if(p.power){
  const t=Number.isFinite(p.power.t)?p.power.t+alpha:0;
  const pulse=Math.sin(Math.PI*clamp(t/14,0,1));
  const dir=clamp((pose.head[0]-2)/12,-1,1)||1;
  q.hip[0]-=dir*2*pulse;q.neck[0]+=dir*4*pulse;q.head[0]+=dir*5*pulse;
  q.hip[1]+=2*pulse;q.neck[1]-=pulse;
 }else if(!p.ground&&!p.power&&!p.hurtT&&!p.dashT){
  const rise=clamp(-p.vy/12,0,1),fall=clamp(p.vy/12,0,1);
  q.neck[0]+=rise*2-fall*2;q.head[0]+=rise*3-fall*3;
  q.hF[1]-=fall*3;q.hB[1]+=fall*2;
  q.fF[1]-=rise*2;q.fB[1]-=rise*4;
 }
 return q;
}
{const stick=drawStick;
 drawStick=function(o){const p=motionActor;
  if(G.save.set.expressiveMotion===false||!p||!o||!o.pose||p.dead||
    Math.abs(o.x-p.cx)>1||Math.abs(o.y-(p.y+p.h))>1||(!p.atk&&!p.power&&p.ground))return stick.apply(this,arguments);
  const q=motionBodyPose(p,o.pose,smoothRenderAlpha);
  return stick.call(this,Object.assign({},o,{pose:motionSmoothPose(p,q,p.atk||p.power||'air')}));
 };}
{const items=settingsItems;settingsItems=function(){const out=items(),s=G.save.set;
 const toggle=()=>{s.expressiveMotion=s.expressiveMotion===false;saveGame();};
 out.splice(Math.max(0,out.length-1),0,{name:'Expressive motion',label:'Expressive motion: '+(s.expressiveMotion===false?'Off':'On'),
  value:s.expressiveMotion===false?'Off':'On',group:'GAMEPLAY',adj:toggle,act:toggle});return out;};}
