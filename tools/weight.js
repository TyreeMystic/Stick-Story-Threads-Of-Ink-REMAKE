// Contact poses in local pixels. Only the illustrated skeleton changes.
function weightPose(x,y,a,b,c,d,e,f,g,h,i,j,k,l){
 return {hip:[x,y],neck:[a,b],head:[c,d],hF:[e,f],hB:[g,h],fF:[i,j],fB:[k,l]};
}
const WEIGHT={
 rest:weightPose(-3,-30,3,-52,8,-65,14,-28,-9,-29,14,0,-13,0),
 brace:weightPose(-5,-27,1,-49,6,-62,18,-48,-10,-39,14,0,-15,0),
 low:weightPose(-8,-11,12,-22,24,-23,29,-2,-12,-32,20,0,-23,0),
 brake:weightPose(-8,-19,-15,-40,-10,-53,7,-26,-34,-23,20,0,-18,0),
 pull:weightPose(-9,-24,-16,-46,-13,-59,-32,-53,2,-39,17,0,-21,0),
 cross:weightPose(8,-23,26,-39,32,-50,55,-41,5,-25,26,0,-18,0),
 smash:weightPose(9,-23,26,-39,33,-50,58,-38,4,-28,24,0,-15,0),
 follow:weightPose(9,-20,29,-33,39,-42,46,-10,3,-42,26,0,-17,0),
 hook:weightPose(4,-30,13,-52,19,-64,28,-77,-12,-39,19,0,-19,0),
 coil:weightPose(-6,-17,1,-39,9,-50,11,-20,-22,-29,19,0,-19,0),
 tuck:weightPose(-4,-31,9,-46,19,-55,23,-28,-9,-30,12,-28,-13,-21),
 leap:weightPose(0,-35,6,-57,12,-69,24,-74,-16,-45,-12,-6,18,-22),
 spread:weightPose(-2,-32,6,-52,14,-63,31,-48,-19,-54,17,-14,-24,-20),
 contact:weightPose(-1,-28,11,-47,20,-57,-14,-39,34,-38,22,0,-27,-11),
 pass:weightPose(0,-25,13,-43,23,-52,-8,-27,30,-22,6,0,-20,-18),
 push:weightPose(1,-28,15,-46,25,-55,32,-30,-11,-36,-18,0,12,-16),
 fly:weightPose(2,-31,15,-50,25,-59,39,-43,-12,-46,-29,-9,21,-12),
 spring:weightPose(0,-33,13,-53,19,-65,37,-59,-11,-40,15,-19,-11,-2),
 hang:weightPose(-5,-28,11,-41,23,-46,29,-25,-12,-53,16,-21,-23,-17),
 drop:weightPose(0,-31,3,-51,13,-61,25,-40,-22,-55,11,0,-17,-12),
 drive:weightPose(-6,-20,15,-26,28,-28,-10,-18,-9,-36,14,-3,-32,-10),
};
function weightKeys(t,keys){
 for(let i=1;i<keys.length;i++){
  const [end,b]=keys[i],[start,a]=keys[i-1];
  if(t<=end)return lerpPose(a,b,clamp((t-start)/(end-start),0,1));
 }
 return keys[keys.length-1][1];
}
function weightStride(distance){
 const w=WEIGHT,step=distance/72;
 function swap(q){return {...q,hF:q.hB,hB:q.hF,fF:q.fB,fB:q.fF};}
 const pose=weightKeys(step%1,[[0,w.contact],[.222222,w.pass],[.555556,w.push],[.78,w.fly],[1,swap(w.contact)]]);
 return Math.floor(step)%2?swap(pose):pose;
}
// Launch and recovery run on simulation ticks, with the apex tied to velocity.
const AIR_KEYS={
 push:weightPose(-3,-25,9,-45,17,-55,-12,-31,26,-32,12,-5,-17,0),
 drive:weightPose(0,-32,10,-53,16,-65,-13,-43,32,-61,14,-20,-12,-1),
 float:weightPose(-1,-30,6,-52,12,-64,-17,-47,28,-43,12,-15,-19,-9),
 coil:weightPose(-4,-26,7,-44,16,-54,20,-23,-8,-25,-13,-21,12,-24),
 switch:weightPose(1,-33,7,-55,12,-67,28,-66,-15,-42,-14,-3,15,-22),
 fall:weightPose(-2,-31,1,-53,6,-66,-21,-59,23,-54,15,-6,-18,-14),
 reach:weightPose(0,-33,3,-55,8,-68,-17,-43,21,-41,8,0,-12,-6)
};
function weightJump(vy,age,second){
 const j=AIR_KEYS;
 const drift=weightKeys(vy,[[-11,j.drive],[-7,j.drive],[-2,j.float],[1,j.float],[6,j.fall],[12,j.reach]]);
 if(second>=0&&second<15)return weightKeys(second,[[0,j.coil],[2,j.coil],[5,j.switch],[8,j.switch],[15,drift]]);
 if(age>=0&&age<5)return weightKeys(age,[[0,j.push],[1,j.push],[4,j.drive],[5,drift]]);
 return drift;
}
function weightFrame(p,base){
 const w=WEIGHT,m=p.__weight;if(!m||p.dead||p.power||p.healT||p.parryT||p.wallDir)return base;
 const t=m.time;
 if(p.hurtT)return lerpPose(base,w.brake,.44*clamp(p.hurtT/12,0,1));
 if(p.atk){
  const {id,t:tick,m:move}=p.atk;
  if(move.air&&move.hit){
   const air={nair:weightPose(0,-34,5,-54,10,-67,30,-49,-20,-48,31,-28,-21,-12),
    fair:weightPose(1,-33,18,-47,26,-57,46,-45,-5,-38,14,-21,-26,-14),
    bair:weightPose(0,-34,11,-53,20,-63,32,-42,2,-30,-33,-34,12,-12),
    uair:weightPose(0,-34,2,-56,10,-67,0,-82,-17,-40,14,-18,-9,-3),
    dair:weightPose(-2,-36,12,-52,21,-62,30,-66,-12,-56,3,-2,-18,-25)};
   if(!air[id])return base;
   return weightKeys(tick,[[0,w.hang],[move.hit[0]-1,w.tuck],[move.hit[0],air[id]],[move.hit[1],air[id]],[move.dur,w.drop]]);
  }
  if(id==='dashatk'&&move.hit)return weightKeys(tick,[[0,w.low],[move.hit[0]-1,w.drive],[move.hit[0],w.smash],[move.hit[1],w.follow],[move.dur,w.rest]]);
  if(!['jab1','jab2','jab3','fstrong'].includes(id))return base;
  const hit=move.hit[0],end=move.dur;
  // The lead hand snaps straight, the far arm crosses underneath it.
  const lead=weightPose(5,-28,21,-47,28,-59,49,-47,9,-34,21,0,-16,0);
  const chamber=weightPose(-4,-23,4,-44,10,-56,22,-41,-9,-25,18,0,-16,0);
  const rear=p.atk.launch?{...w.hook,hF:[-4,-36],hB:[24,-76]}:
    weightPose(8,-25,24,-43,30,-55,9,-27,51,-50,22,0,-18,0);
  const reset=weightPose(0,-27,9,-47,16,-59,1,-29,30,-41,19,0,-15,0);
  let strike;
  if(id==='jab1'||id==='jab2'){
   const first=id==='jab1',impact=first?lead:rear;
   const load=first?weightPose(-5,-26,-3,-47,3,-60,-18,-34,15,-43,17,0,-15,0):
    weightPose(-6,-23,1,-43,8,-55,22,-40,-18,-30,18,0,-16,0);
   strike=weightKeys(tick,[[0,first?w.brace:chamber],[hit-3,load],[hit-2,load],
    [hit-1,lerpPose(load,impact,.32)],[hit,impact],[hit+2,impact],
    [hit+5,first?chamber:reset],[end,w.rest]]);
  }else{
   strike=weightKeys(tick,[[0,id==='jab3'?reset:w.pull],[hit-3,w.pull],
    [hit-1,lerpPose(w.pull,w.smash,.22)],[hit,w.smash],[hit+3,w.smash],
    [hit+7,w.follow],[end-2,w.brace],[end,w.rest]]);
  }
  if(!mobileJab(p))return strike;
  const stride=weightStride(m.distance),mix=clamp(Math.abs(p.vx)/3,0,1);
  const legs=lerpPose(strike,stride,mix);
  return {...strike,fF:legs.fF,fB:legs.fB,hip:lerpPose(strike,stride,mix*.55).hip};
 }
 if(p.chargeT)return lerpPose(base,w.pull,.8);
 if(p.dashT)return lerpPose(w.low,w.drive,clamp((11-p.dashT)/2,0,1));
 if(!p.ground)return weightJump(p.vy,t-m.launch,t-m.second);
 const style=MOTION_GAITS[p.ch]||[1,1];
 const phase=t*.042, shift=Math.sin(phase*.5);
 const idle=lerpPose(w.rest,weightPose(-1,-32,2,-55,6,-68,12,-30,-11,-30,14,0,-13,0),.5-.5*Math.cos(phase));
 idle.hip[0]+=2*shift;
 idle.neck[0]+=1.5*shift;
 idle.head[0]+=1.6*Math.sin(phase*.5-.24);
 idle.head[1]+=.65*Math.sin(phase);
 idle.hF[0]+=2*Math.sin(phase-.55);
 idle.hB[0]-=1.5*Math.sin(phase-.55);
 let q=lerpPose(idle,weightStride(m.distance),clamp(Math.abs(p.vx)/3,0,1));
 if(Math.abs(p.vx)>1){q.neck[0]+=(style[0]-1)*12;q.head[0]+=(style[0]-1)*16;q.hip[1]+=(1-style[1])*6;}
 const age=t-m.touch,stop=t-m.stop;
 if(age<14){
  const depth=clamp(m.speed/15,.35,1);
  const low=lerpPose(w.brace,w.low,depth);
  return weightKeys(age,[[0,w.brace],[2,low],[4,low],[9,w.brace],[14,q]]);
 }
 if(stop<10)return weightKeys(stop,[[0,w.brake],[3,w.brake],[7,w.brace],[10,q]]);
 return q;
}
{
 const step=Player.prototype.update;
 Player.prototype.update=function(){
  const m=this.__weight||(this.__weight={time:0,touch:-99,stop:-99,distance:0});
  const {ground,vy,vx,x,facing,dashT,jumps}=this,r=step.apply(this,arguments);
  m.time++;
  if(ground&&!this.ground&&this.vy<0)m.launch=m.time;
  if(this.ground)m.second=-99;else if(!ground&&this.jumps<jumps&&this.vy<0)m.second=m.time;
  if(this.ground&&!ground&&vy>4){m.touch=m.time;m.speed=vy;}
  if(this.ground&&ground&&((Math.abs(vx)>3&&this.facing!==facing)||dashT===1||(Math.abs(vx)>3&&Math.abs(this.vx)<3&&!this.atk)))m.stop=m.time;
  if(this.ground&&!dashT&&(!this.atk||mobileJab(this))){
   const travel=clamp((this.x-x)*this.facing,-10,10);
   m.distance=(m.distance+travel+144)%144;
  }
  return r;
 };
 const render=drawStick;
 drawStick=function(o){
  const p=motionActor;
  if(!p||!o?.pose||G.save.set.expressiveMotion===false||!mvNew()||Math.abs(o.x-p.cx)>1||Math.abs(o.y-p.y-p.h)>1)return render.apply(this,arguments);
  return render.call(this,{...o,rot:p.flipT&&!p.ground&&!p.atk&&!p.power&&!p.hurtT&&!p.dead&&!p.wallDir?0:o.rot,armDepth:!o.weapon&&!o.hand&&!!p.atk&&["jab1","jab2","jab3"].includes(p.atk.id),pose:weightFrame(p,o.pose)});
 };
}

