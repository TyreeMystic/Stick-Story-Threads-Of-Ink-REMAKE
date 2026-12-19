// Optional ledge recovery for ordinary solo chapters. Special chapters and
// precision courses retain their authored movement rules.
function ledgeEnabled(b){
 return b===G.player&&G.state==='play'&&!G.course&&!G.sideRoom&&!G.training&&!G.rush&&!COOP.role&&
  !CHX[G.chIdx]&&G.save.set.ledgeAssist!==false&&!b.dead;
}
function ledgeClear(x,y,w,h){
 return ![x+1,x+w/2,x+w-1].some(px=>[y+1,y+h/2,y+h-1].some(py=>solidAt(px,py)));
}
function ledgeFind(b,side){
 const edge=side>0?b.x+b.w:b.x,c=Math.floor((edge+side*3)/TILE);
 for(let r=Math.max(1,Math.ceil((b.y+6)/TILE));r<=Math.floor((b.y+42)/TILE);r++){
  if(tileAt(c,r)!==1||tileAt(c,r-1)===1)continue;
  const top=r*TILE,lip=side>0?c*TILE:(c+1)*TILE;
  const target=side>0?lip+2:lip-b.w-2;
  if(ledgeClear(target,top-b.h-2,b.w,b.h))return {side,top,lip,target,age:0,phase:0,fromX:b.x,fromY:b.y};
 }
 return null;
}
{const move=moveBody;
 moveBody=function(b){
  const vy=b.vy,r=move.apply(this,arguments);
  if(!ledgeEnabled(b)||b.__ledge||b.__ledgeLock>0||b.ground||vy<=0||!b.hitWall||b.dashT||b.atk||b.power||b.hurtT)return r;
  const side=b.hitWall;if((down('right')?1:0)-(down('left')?1:0)!==side)return r;
  const l=ledgeFind(b,side);if(!l)return r;
  b.__ledge=l;b.vx=0;b.vy=1;b.wallDir=side;b.facing=side;
  ring(l.lip,l.top,'#e6c58c',4,20,10,2);return r;
 };
}
function ledgeAdvance(b){
 const l=b.__ledge;if(!l)return false;
 if(!ledgeEnabled(b)){b.__ledge=null;return false;}
 const mx=(down('right')?1:0)-(down('left')?1:0);
 if(!l.phase){
  l.age++;b.vx=0;b.vy=1;b.wallDir=l.side;b.ground=false;
  if(down('down')||mx===-l.side||l.age>36){b.__ledge=null;b.__ledgeLock=15;b.vy=2;return false;}
  if(pressed('jump')||down('up')||(mx===l.side&&l.age>=4)){l.phase=1;l.age=0;}
  return true;
 }
 l.age++;
 if(l.phase===1){
  const u=clamp(l.age/5,0,1);b.y=l.fromY+(l.top-b.h-2-l.fromY)*u;
  if(u===1){l.phase=2;l.age=0;}
 }else{
  const u=clamp(l.age/5,0,1);b.x=l.fromX+(l.target-l.fromX)*u;b.y=l.top-b.h-2;
  if(u===1){b.__ledge=null;b.__ledgeLock=15;b.vx=l.side*2;b.vy=0.85;b.ground=false;b.jumps=1;b.airDash=1;b.coyote=8;SFX.jump();}
 }
 return true;
}
{const step=Player.prototype.update;
 Player.prototype.update=function(){
  if(this.__ledgeLock>0)this.__ledgeLock--;
  if(this.__ledge&&ledgeAdvance(this))return;
  return step.apply(this,arguments);
 };
}
const LEDGE_POSE={hip:[-5,-29],neck:[4,-51],head:[8,-63],hF:[20,-61],hB:[14,-57],fF:[10,-4],fB:[-15,-9]};
{const stick=drawStick;
 drawStick=function(o){
  const p=G.player,l=p&&p.__ledge;
  if(!l||!o||Math.abs(o.x-p.cx)>1||Math.abs(o.y-(p.y+p.h))>1)return stick.apply(this,arguments);
  const u=l.phase===2?clamp(l.age/5,0,1):0,q=lerpPose(LEDGE_POSE,POSE.idle,u*.55);
  const release=clamp((u-.5)*2,0,1),base=[p.cx+l.side*q.hF[0],p.y+p.h+q.hF[1]];
  const hand=[l.lip+l.side*4,l.top-2];
  hand[0]+=(base[0]-hand[0])*release;hand[1]+=(base[1]-hand[1])*release;
  return stick.call(this,Object.assign({},o,{pose:q,hand,facing:l.side,rot:0,sq:1}));
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.ledgeAssist=s.ledgeAssist===false;saveGame();};
 a.splice(4,0,{name:'Ledge assist',group:'GAMEPLAY',label:'Ledge assist',value:s.ledgeAssist===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Ledge assist']='Catch low ledges while falling toward them. Hold toward the ledge or jump to climb.';return a;
};}
