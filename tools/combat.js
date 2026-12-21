// Solo combat branches. Keep existing moves and collision checks authoritative.
function mobileJab(p){
 return p.ground&&p.atk&&(p.atk.id==='jab1'||p.atk.id==='jab2')&&combatSolo(p);
}
function combatSolo(p){
 return !!p&&p===G.player&&G.state==='play'&&(!G.course||G.course.id==='threadways')&&!G.sideRoom&&!p.dead&&
  !COOP.role&&!G.gameOver&&!p.hurtT&&!p.power&&!p.healT;
}
{
 const start=Player.prototype.startAtk,update=Player.prototype.update,hit=Player.prototype.hitTargets;
 Player.prototype.startAtk=function(id,charge){
  const launch=combatSolo(this)&&id==='jab2'&&down('up');
  const r=start.apply(this,arguments);
  if(mobileJab(this)&&down('left')!==down('right')){
   this.atk.m={...this.atk.m,vx:null};
  }
  if(launch&&this.atk){
   this.atk.launch=true;
   this.atk.m={...this.atk.m,ang:87,kb:12,box:[-6,-79,104,75]};
  }
  return r;
 };
 Player.prototype.hitTargets=function(box,info,seen,kind){
  const a=this.atk,active=kind==='atk'&&a&&combatSolo(this);
  const smash=active&&a.id==='dair'&&this.__chain>0;
  if(active&&a.id==='jab2'&&!a.launch)info={...info,kb:2.1,ang:56};
  const n=hit.call(this,box,smash?{...info,ang:-86,kb:16,heavy:true,dmg:info.dmg+1}:info,seen,kind);
  if(n&&active&&a===this.atk&&!a.linked){
   a.linked=true;
   if(a.launch||a.id==='utilt'){
    this.__follow=15;
    if(!G.save.set.comfort)ring(this.cx,this.cy,this.color,10,48,10);
   }else if(a.m.air&&this.__chain>0){
    this.__chain=0;
    if(!smash){
     this.__airCancel=12;
     this.airDash=1;this.dashCd=0;
    }
   }
  }
  return n;
 };
 Player.prototype.update=function(){
  if(!combatSolo(this)){
   this.__follow=this.__chain=this.__airCancel=0;
  }else{
   if(this.__follow>0){
    this.__follow--;
    if(pressed('jump')&&this.ground){
     this.atk=null;this.atkBuf=0;this.__follow=0;this.__chain=45;
    }
   }
   if(this.__airCancel>0){
    this.__airCancel--;
    if(pressed('dash')&&!this.ground){this.atk=null;this.__airCancel=0;}
   }
   if(this.__chain>0)this.__chain--;
  }
  const r=update.apply(this,arguments);
  if(this.ground){this.__chain=0;this.__airCancel=0;}
  return r;
 };
}
{
 const play=updPlay;
 updPlay=function(){
  const p=G.player;
  if(p&&combatSolo(p)){
   if(G.hitstop>0){
    if(p.__airCancel&&pressed('dash'))p.__cancelQueued=true;
    if(p.__follow&&pressed('jump'))p.__jumpQueued=true;
   }else if(p.__cancelQueued||p.__jumpQueued){
    const held=Input.held,prev=Input.prev;
    Input.held={...held};Input.prev={...prev};
    if(p.__cancelQueued&&p.__airCancel>0){Input.held.dash=true;Input.prev.dash=false;}
    if(p.__jumpQueued&&p.__follow>0){Input.held.jump=true;Input.prev.jump=false;}
    try{return play.apply(this,arguments);}finally{Input.held=held;Input.prev=prev;p.__cancelQueued=p.__jumpQueued=false;}
   }
  }
  return play.apply(this,arguments);
 };
}
// Count deliberate presses, not held keys. Three clean presses still complete a combo.
{
 const step=Player.prototype.update,think=Fighter.prototype.think,hit=Fighter.prototype.takeHit,draw=Fighter.prototype.draw;
 Player.prototype.update=function(){
  if(combatSolo(this)){
   const taps=this.__pressure||(this.__pressure=[]);
   while(taps.length&&G.t-taps[0]>48)taps.shift();
   if(pressed('attack'))taps.push(G.t);
  }
  return step.apply(this,arguments);
 };
 function ready(e,p){
  return combatSolo(p)&&!G.training&&!e.ko&&!e.dead&&!e.D.keep&&e.D.moves.some(id=>id==='jab'||id==='upslash')&&
   e.state!=='stun'&&e.state!=='move'&&Math.abs(e.cy-p.cy)<72&&Math.abs(e.cx-p.cx)<133;
 }
 function guard(e,p){
  if(!ready(e,p)||G.t<(e.__rest||0)||!p.__pressure)return;
  if(p.__pressure.filter(t=>G.t-t<=48).length<4)return;
  e.__guard=G.t+34;e.__rest=G.t+175;e.face();
 }
 Fighter.prototype.think=function(){
  const p=G.player;
  if(this.ground&&this.aggro&&ready(this,p)){
   guard(this,p);
   if(this.__guard>G.t){
    this.vx*=.5;
    if(this.__guard-G.t<=1){this.__guard=0;this.cd=22;}
    return;
   }
   if(this.cd<=0&&!p.ground&&p.vy>0&&p.cy<this.cy-18&&this.D.moves.includes('upslash')){
    this.startMove('upslash');this.cd=55;return;
   }
  }
  return think.apply(this,arguments);
 };
 Fighter.prototype.takeHit=function(h){
  const p=G.player,a=p&&p.atk;
  if(p&&h.from===p&&a&&ready(this,p)){
   if(!a.launch&&['jab1','jab2','jab3'].includes(a.id))guard(this,p);
   if(this.__guard>G.t){
    this.__guard=0;
    if(!a.launch&&['jab1','jab2','jab3','dashatk'].includes(a.id)&&(p.cx-this.cx)*this.facing>0){
     this.rot=0;this.vx=0;this.vy=0;this.hitstun=0;
     this.startMove(this.D.moves.includes('jab')?'jab':'upslash');
     p.vx=-p.facing*2;G.hitstop=Math.max(G.hitstop,5);
     SFX.clang();ring(this.cx,this.cy,'#ffcf57',14,52,12);
     popText(this.cx,this.y-22,'BLOCK','#ffcf57',28);return false;
    }
    const ok=hit.call(this,{...h,heavy:true,dmg:h.dmg+1});
    if(ok!==false)popText(this.cx,this.y-20,'BREAK','#91efff',30);
    return ok;
   }
  }
  return hit.apply(this,arguments);
 };
 Fighter.prototype.draw=function(){
  const r=draw.apply(this,arguments);
  if(this.__guard>G.t&&!this.dead&&!this.ko){
   ctx.save();ctx.translate(this.cx,this.cy);ctx.scale(this.facing,1);
   ctx.lineWidth=4;ctx.strokeStyle='#ffd355';ctx.beginPath();ctx.arc(0,0,39,-1,1);ctx.stroke();ctx.restore();
  }
  return r;
 };
}

