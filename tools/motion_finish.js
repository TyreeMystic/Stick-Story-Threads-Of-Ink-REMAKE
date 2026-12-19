// Character-specific accents layered onto the existing animation keys.
const MOTION_ACCENTS={
 blue:[1,1],yellow:[1.25,1.35],navy:[.65,.72],gold:[.8,.82],
 pink:[1.15,1.25],green:[1.1,1.05],orange:[1.3,1.1],cyan:[.9,1.2],
 violet:[.85,1.1],brown:[.75,.8],guy:[.7,.85]
};
{const gait=motionGait;
 motionGait=function(q,p){
  const v=gait(q,p),a=MOTION_ACCENTS[p.ch]||[1,1],ph=p.ph||0;
  const twist=Math.sin(ph),bounce=Math.sin(ph*2-.55);
  // The shoulders lead the hands, with the head keeping a steadier horizon.
  v.neck[0]+=twist*2.8*a[0];v.head[0]+=twist*1.2*a[0];
  v.hip[0]-=twist*1.8*a[0];v.hip[1]+=bounce*1.1*a[1];
  v.hF[0]-=twist*3.2*a[0];v.hB[0]+=twist*3.2*a[0];
  v.head[1]-=bounce*.65*a[1];return v;
 };
}
{const idle=motionIdle;
 motionIdle=function(p,m){
  const q=idle(p,m),a=MOTION_ACCENTS[p.ch]||[1,1];
  const t=m.tick+smoothRenderAlpha,phase=(t+(p.ch||'').length*19)%430;
  // A small weight shift, followed by a relaxed return to the standing pose.
  const u=clamp((phase-180)/30,0,1),v=clamp((phase-240)/36,0,1);
  const shift=(u*u*(3-2*u))*(1-v*v*(3-2*v))*a[0];
  q.hip[0]-=shift*3;q.neck[0]+=shift*2;q.head[0]+=shift*2.5;
  q.hF[1]+=shift*3;q.hB[1]-=shift*2;return q;
 };
}
// A short arc of ink follows a landing or a change of direction.
function motionLandingInk(p,m){
 if(!m||!p.ground||p.dead||(!m.land&&!m.turn))return;
 const turn=m.turn>0,u=clamp(turn?1-m.turn/8:1-m.land/12,0,1);
 const x=p.cx,y=p.y+p.h,dir=p.facing||1;
 ctx.save();ctx.lineCap='round';ctx.strokeStyle=p.color||'#ddd';
 ctx.globalAlpha=(1-u)*.38;ctx.lineWidth=3*(1-u)+.5;
 for(let i=0;i<3;i++){
  const d=8+i*6+u*(20+i*5),h=(3-i*.6)*Math.sin(u*Math.PI);
  ctx.beginPath();ctx.moveTo(x-dir*d,y-2-h);
  ctx.quadraticCurveTo(x-dir*(d+5),y-4-h,x-dir*(d+10),y-1-h);ctx.stroke();
 }
 ctx.restore();
}
{const drawPlayer=Player.prototype.draw;
 Player.prototype.draw=function(){
  if(G.state==='play'&&G.save.set.expressiveMotion!==false){
   motionLandingInk(this,this.__motion);
   if(this.dashT>0&&!this.dead){
    const x=this.cx,y=this.y+this.h*.55,d=this.facing||1,t=G.t+smoothRenderAlpha;
    ctx.save();ctx.strokeStyle=this.color||'#ddd';ctx.lineCap='round';
    for(let i=0;i<3;i++){
     const v=Math.sin(t*.55+i*2),a=9+i*7;
     ctx.globalAlpha=.28-i*.045;ctx.lineWidth=3-i*.7;ctx.beginPath();
     ctx.moveTo(x-d*(18+a),y+(i-1)*12);
     ctx.quadraticCurveTo(x-d*(36+a),y+(i-1)*15+v*3,x-d*(55+a+v*9),y+(i-1)*17);
     ctx.stroke();
    }
    ctx.restore();
   }
  }
  return drawPlayer.apply(this,arguments);
 };
}
// Let the body open at the apex and reach toward the ground on descent.
{const stick=drawStick;
 drawStick=function(o){
  const p=motionActor;
  if(!p||!o||!o.pose||G.save.set.expressiveMotion===false||p.ground||p.dead||
     p.atk||p.power||p.dashT||p.hurtT||Math.abs(o.x-p.cx)>1||Math.abs(o.y-(p.y+p.h))>1)
   return stick.apply(this,arguments);
  const q=lerpPose(o.pose,o.pose,0),apex=Math.max(0,1-Math.abs(p.vy)/5);
  const fall=clamp(p.vy/12,0,1),rise=clamp(-p.vy/12,0,1);
  q.hip[1]+=apex*2;q.neck[1]-=apex*2;q.head[1]-=apex*2;
  q.hF[0]+=apex*5+fall*3;q.hB[0]-=apex*5+fall*3;
  q.hF[1]-=rise*3;q.hB[1]-=apex*2;
  q.fF[1]-=apex*3;q.fB[1]-=apex*5;
  return stick.call(this,Object.assign({},o,{pose:q}));
 };
}
