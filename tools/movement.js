// ===================== v31.1: MOVEMENT ANIMATION (Alan Becker style) =====================
// Visual only — speed, jump height, hitboxes and timing are untouched. Settings → Gameplay → "Movement animation: New / Old".
// Run: real stride (hips dip on contact, knees lift, arms pump, lean grows with speed). Jump: stretch on take-off, tuck at the top,
// arms balance on the way down, legs reach for the ground. Land: squash + a crouch that scales with the fall. Skid when turning at speed.
// Idle: breathing, slow weight shift, the odd glance. Dash: long stretched lean. Wall slide: hand braced on the wall.
function mvNew(){return (G.save.set.moveAnim||'new')!=='old';}
const MV_POSE={
 land:{hip:[0,-21],neck:[6,-44],head:[9,-57],hF:[20,-30],hB:[-12,-30],fF:[13,0],fB:[-12,0]},
 landHard:{hip:[0,-15],neck:[9,-37],head:[13,-49],hF:[24,-12],hB:[-16,-22],fF:[16,0],fB:[-14,0]},
 skid:{hip:[-5,-27],neck:[-11,-50],head:[-14,-62],hF:[10,-48],hB:[-2,-44],fF:[24,0],fB:[-6,-2]},
 rise:{hip:[0,-35],neck:[3,-60],head:[5,-73],hF:[14,-70],hB:[-10,-64],fF:[10,-16],fB:[-6,-1]},
 apex:{hip:[0,-36],neck:[2,-58],head:[4,-71],hF:[17,-52],hB:[-13,-56],fF:[12,-22],fB:[-7,-14]},
 fallB:{hip:[0,-33],neck:[-1,-57],head:[-2,-70],hF:[21,-63],hB:[-19,-60],fF:[8,-6],fB:[-11,-12]},
 reach:{hip:[0,-34],neck:[1,-58],head:[2,-71],hF:[19,-55],hB:[-17,-52],fF:[9,0],fB:[-9,-3]},
 dash:{hip:[-6,-27],neck:[17,-42],head:[27,-50],hF:[-22,-38],hB:[-28,-30],fF:[12,-4],fB:[-31,-12]},
 wall:{hip:[-2,-32],neck:[-5,-55],head:[-9,-67],hF:[12,-66],hB:[-20,-44],fF:[12,-12],fB:[9,-2]}
};
// Alan Becker-style run: 4 keys per step — contact, down (lowest), passing, up (flight: both feet off the ground) — then the other leg.
// Keys are [step fraction, lead foot, trail foot, hip height]. Lean-forward body with the arms trailing back above the scarf.
const MV_RUNK=[
 [0.00,[24,0],[-18,-10],-29],    // contact: front foot reaches and lands, back heel still up
 [0.25,[8,0],[-14,-19],-25],     // down: weight drops onto the bent front leg, back heel kicks up
 [0.50,[-6,0],[3,-16],-29],      // passing: swing leg comes through under the body
 [0.75,[-22,-5],[18,-9],-33],    // up: push off — both feet in the air, body at its highest
 [1.00,[-18,-10],[24,0],-29]];   // next contact (legs swap)
const MV_LEGLEN=19.5;
function mvKey(u,i){// Catmull-Rom through the keys so the motion flows
 let k=0;while(k<MV_RUNK.length-2&&u>=MV_RUNK[k+1][0])k++;
 const P=j=>MV_RUNK[Math.max(0,Math.min(MV_RUNK.length-1,j))],t=(u-P(k)[0])/(P(k+1)[0]-P(k)[0]);
 const g=j=>{const q=P(j);return i===3?[q[3],0]:q[i];};
 const p0=g(k-1),p1=g(k),p2=g(k+1),p3=g(k+2),t2=t*t,t3=t2*t;
 return [0,1].map(d=>0.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3));}
function mvRun(ph,amp){
 const a=amp,cyc=((ph/Math.PI)%2+2)%2,step=Math.floor(cyc),u=cyc-step;   // two steps per cycle
 const lead=mvKey(u,1),trail=mvKey(u,2),hy=-31+(mvKey(u,3)[0]+31)*a;
 const fA=[lead[0]*a,lead[1]*a],fB_=[trail[0]*a,trail[1]*a];
 const lift=clamp((-31-hy)/4,-1,1),lag=Math.sin((u-0.15)*Math.PI*2);
 const lean=17*a+2,neckY=hy-21+2*a,headY=neckY-11+lag*0.8*a;
 const sw=Math.sin(u*Math.PI*2)*(step?1:-1);   // little arm flick each step
 return {hip:[0,hy],neck:[lean,neckY],head:[lean+8*a+1,headY],
  hF:[lean-28*a+sw*3*a,neckY-4-lift*1.5*a],hB:[lean-34*a-sw*2*a,neckY+lift*1.5*a],
  fF:step?fB_:fA,fB:step?fA:fB_};}
function mvIdle(t,seed){const b=Math.sin(t*0.05)*1.5,w=Math.sin(t*0.011+seed)*1.6,look=Math.sin(t*0.004+seed*2)>0.85?2.2:0;
 const p=lerpPose(POSE.idle,POSE.idle,0);
 p.hip[0]+=w*0.6;p.neck[0]+=w*0.3;p.neck[1]+=b;p.head[0]+=w*0.3+look;p.head[1]+=b*1.1;
 p.hF[1]+=b*0.6;p.hB[1]+=b*0.6;p.hF[0]+=w*0.2;p.hB[0]+=w*0.2;p.fF[0]+=w>0?0.8:0;p.fB[0]+=w<0?-0.8:0;return p;}
// track events the poses react to
{const _u=Player.prototype.update;Player.prototype.update=function(){
  const wasG=this.ground,vy0=this.vy,f0=this.facing,vx0=this.vx;const r=_u.apply(this,arguments);
  const m=this._mv||(this._mv={landT:0,landK:0,skidT:0,riseT:0});
  if(this.ground&&Math.abs(this.vx)>0.5){const a=Math.min(1,Math.abs(this.vx)/6);m.ph=(m.ph||0)+Math.abs(this.vx)*Math.PI/Math.max(12,61*a);}
  if(m.landT>0)m.landT--;if(m.skidT>0)m.skidT--;if(m.riseT>0)m.riseT--;
  if(this.ground&&!wasG){m.landK=clamp((vy0-4)/12,0,1);m.landT=6+Math.round(8*m.landK);}
  if(!this.ground&&wasG&&this.vy<-6){m.riseT=8;if(mvNew()&&!this.atk)this.sq=1.16;}   // stretch on take-off
  if(this.ground&&this.facing!==f0&&Math.abs(vx0)>3.5&&!this.atk){m.skidT=9;if(typeof dust==='function')dust(this.cx,this.y+this.h,3,f0);}
  if(mvNew()&&this.dashT>0)this.sq=0.78;
  return r;};}
// swap in the new movement poses while the player draws (attacks, powers, hurt etc. keep their own poses)
{const _d=Player.prototype.draw;Player.prototype.draw=function(){
  if(!mvNew()||this.atk||this.power||this.hurtT>0||this.healT||this.parryT>0||this.chargeT>0||this.dead)return _d.apply(this,arguments);
  const m=this._mv||{landT:0,landK:0,skidT:0,riseT:0},self=this;
  const oRun=runPose,oIdle=idlePose,oJ=POSE.jump,oF=POSE.fall,oD=POSE.dash,oW=POSE.wall,oT=POSE.tuck;
  const landBlend=p=>{if(m.landT<=0)return p;const lp=lerpPose(MV_POSE.land,MV_POSE.landHard,m.landK);const k=Math.min(1,m.landT/(6+8*m.landK))**0.8;return lerpPose(p,lp,k);};
  runPose=(ph,amp)=>{let p=landBlend(mvRun(m.ph||ph,amp));if(m.skidT>0)p=lerpPose(p,MV_POSE.skid,Math.min(1,m.skidT/6));return p;};
  idlePose=t=>landBlend(m.skidT>0?lerpPose(mvIdle(t,1),MV_POSE.skid,Math.min(1,m.skidT/6)):mvIdle(t,1));
  // air: rise → apex → fall → reach for the ground
  const vy=this.vy;
  POSE.jump=vy<-6?(m.riseT>0?lerpPose(MV_POSE.rise,MV_POSE.apex,1-m.riseT/8):MV_POSE.rise):lerpPose(MV_POSE.rise,MV_POSE.apex,clamp((vy+6)/5,0,1));
  POSE.fall=vy<6?lerpPose(MV_POSE.apex,MV_POSE.fallB,clamp(vy/6,0,1)):lerpPose(MV_POSE.fallB,MV_POSE.reach,clamp((vy-6)/6,0,1));
  // flail a little on long falls
  if(vy>9){const k=Math.sin(this.t*0.5)*3;POSE.fall=lerpPose(POSE.fall,POSE.fall,0);POSE.fall.hF[1]+=k;POSE.fall.hB[1]-=k;}
  if(this._glide&&typeof GLIDE_POSE!=='undefined'){POSE.fall=GLIDE_POSE;POSE.tuck=GLIDE_POSE;POSE.jump=GLIDE_POSE;}
  POSE.dash=MV_POSE.dash;
  POSE.wall=lerpPose(MV_POSE.wall,MV_POSE.wall,0);if(vy>1){const j=Math.sin(this.t*0.9)*1.2;POSE.wall.fF[1]+=j;POSE.wall.hF[1]+=Math.min(6,vy*0.5);}
  const run=this.ground&&Math.abs(this.vx)>0.6&&!this.dashT,oLeg=LIMB.leg,oSq=this.sq;
  if(run){const as=Math.abs(Math.sin(this.ph)),a=Math.min(1,Math.abs(this.vx)/6);
   if(m.landT<=0)this.sq=1;
   LIMB.leg=oLeg+(MV_LEGLEN-oLeg)*a;}
  try{return _d.apply(this,arguments);}
  finally{LIMB.leg=oLeg;this.sq=oSq;runPose=oRun;idlePose=oIdle;POSE.jump=oJ;POSE.fall=oF;POSE.dash=oD;POSE.wall=oW;POSE.tuck=oT;}};}

// Settings → Gameplay: its own switch, next to the attack animation one
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const N={new:'New (Alan Becker run)',old:'Old'};const cyc=()=>{s.moveAnim=(s.moveAnim||'new')==='new'?'old':'new';saveGame();};
  const k=out.findIndex(x=>x.name==='Attack animation');const at=k<0?out.length-1:k+1;
  out.splice(at,0,{name:'Movement animation',label:'Movement animation: '+N[s.moveAnim||'new'],value:N[s.moveAnim||'new'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  return out;};}
SET_TIPS['Movement animation']='New: Alan Becker-style run, skids, jump stretch, landing crouch and idle breathing. Old: the original movement.';
