// ===================== v31.4: ENEMY & BOSS ANIMATION =====================
// Visual only — hitboxes, timing and AI are untouched. Settings → Gameplay → "Enemy animation: New / Old".
// Enemies: a hunched prowl when they run, a bouncing fight stance once they've seen you, a readable wind-up (they coil back
// and tremble) that snaps into the strike, a flinch on light hits vs a full tumble on heavy ones, dizzy stuns, flailing KOs
// that burst into ink. Bosses: heavy breathing idle, a weighty stalk, coil before attacks, flinch when hit, kneel then fall on defeat.
function enOn(){return (G.save.set.enemyAnim||'new')!=='old';}
const EN_POSE={
 ready:{hip:[0,-29],neck:[5,-51],head:[8,-63],hF:[16,-42],hB:[6,-46],fF:[12,0],fB:[-12,0]},
 flinch:{hip:[-3,-30],neck:[-9,-51],head:[-14,-60],hF:[-4,-36],hB:[-14,-42],fF:[10,0],fB:[-10,0]},
 dizzy:{hip:[0,-29],neck:[2,-51],head:[4,-62],hF:[8,-30],hB:[-8,-30],fF:[8,0],fB:[-8,0]},
 kneelB:{hip:[0,-18],neck:[6,-39],head:[10,-50],hF:[12,-6],hB:[-6,-16],fF:[14,0],fB:[-12,-1]},
 lieB:{hip:[0,-6],neck:[-22,-8],head:[-34,-9],hF:[-14,-2],hB:[8,-2],fF:[22,-2],fB:[18,0]}};
// the prowl: lower, leaning, arms out in front like claws — Alan-Becker-style keys, feet planted
const EN_RUN=[[0,[17,0],[-14,-7],-28],[0.25,[7,0],[-12,-14],-25],[0.5,[-4,0],[3,-12],-28],[0.75,[-17,-3],[14,-7],-30],[1,[-14,-7],[17,0],-28]];
function enRun(ph,a){const cyc=((ph/Math.PI)%2+2)%2,step=Math.floor(cyc),u=cyc-step;let k=0;while(k<EN_RUN.length-2&&u>=EN_RUN[k+1][0])k++;
 const A=EN_RUN[k],B=EN_RUN[k+1],t=(u-A[0])/(B[0]-A[0]),e=t*t*(3-2*t),L=(x,y)=>[(x[0]+(y[0]-x[0])*e)*a,(x[1]+(y[1]-x[1])*e)*a];
 const lead=L(A[1],B[1]),trail=L(A[2],B[2]),hy=-31+((A[3]+(B[3]-A[3])*e)+31)*a,sw=Math.sin(cyc*Math.PI);
 return {hip:[0,hy],neck:[10*a+2,hy-21],head:[15*a+3,hy-32],hF:[20*a+sw*5*a,hy-12-Math.abs(sw)*3],hB:[13*a-sw*5*a,hy-15],fF:step?trail:lead,fB:step?lead:trail};}
const snapE=t=>{t=clamp(t,0,1);return 1-Math.pow(1-t,3)+Math.sin(t*Math.PI)*0.12;};   // fast in, small overshoot
function coil(p,k){const o=lerpPose(p,p,0);o.hip[1]+=3*k;o.neck[0]-=6*k;o.head[0]-=8*k;o.neck[1]+=2*k;o.hF[0]-=14*k;o.hF[1]+=3*k;o.hB[0]-=8*k;return o;}
function enPose(e){const mv=e.move,t=e.t;
 if(e.ko){// flailing on the way out
  const w=Math.sin(t*0.9),p=lerpPose(POSE.tumble,POSE.tumble,0);p.hF[0]+=w*10;p.hF[1]-=w*6;p.hB[0]-=w*9;p.fF[1]-=Math.cos(t*0.8)*8;p.fB[0]+=Math.cos(t*0.8)*8;return {p};}
 if(e.state==='hit'){const st=e.st||0,heavy=(e.hitstun||0)>24||Math.abs(e.vx)>9||e.vy<-9;
  if(!heavy&&st<14){const k=st<3?st/3:1-(st-3)/11;return {p:lerpPose(EN_POSE.ready,EN_POSE.flinch,clamp(k,0,1)),noRot:true};}
  return null;}
 if(e.state==='stun'){const w=t*0.18,p=lerpPose(EN_POSE.dizzy,EN_POSE.dizzy,0);p.head[0]+=Math.cos(w)*4;p.head[1]+=Math.sin(w)*2;p.neck[0]+=Math.cos(w)*2;p.hF[1]+=Math.sin(t*0.3)*3;p.hB[1]-=Math.sin(t*0.3)*3;return {p};}
 if(mv){const k=mv.m.keys;let i=0;while(i<k.length-1&&mv.t>=k[i+1][0])i++;const cur=POSE[k[i][1]];
  let p=i<k.length-1?lerpPose(cur,POSE[k[i+1][1]],snapE((mv.t-k[i][0])/(k[i+1][0]-k[i][0]))):cur;
  const tel=mv.m.tele||0;if(tel&&mv.t<tel){const q=mv.t/tel;p=coil(p,Math.sin(q*Math.PI*0.5)*1.0);p.hF[0]+=Math.sin(mv.t*1.9)*1.2;p.head[0]+=Math.sin(mv.t*2.3)*0.8;}
  return {p,keepRot:true};}
 if(!e.ground)return null;
 if(Math.abs(e.vx)>0.4){const d=Math.abs(e.vx)*Math.PI/Math.max(14,48*Math.min(1,Math.abs(e.vx)/4));
  if(e._ephTick!==smoothSimTick){e._eph=(e._eph||0)+d;e._ephTick=smoothSimTick;}
  return {p:enRun((e._eph||0)+d*smoothRenderAlpha,Math.min(1,Math.abs(e.vx)/4))};}
 if(e.aggro){const b=Math.sin(t*0.16+e.seed)*1.6,p=lerpPose(EN_POSE.ready,EN_POSE.ready,0);p.hip[1]+=b*0.5;p.neck[1]+=b;p.head[1]+=b;p.hF[1]+=b;p.hB[1]+=b;p.fF[0]+=Math.sin(t*0.08)*1.5;return {p};}
 return null;}
// swap the pose in at draw time (catch this enemy's own body drawStick call)
let EN_CUR=null;
{const _fd=Fighter.prototype.draw;Fighter.prototype.draw=function(){
  if(!enOn()||this.dead)return _fd.apply(this,arguments);
  let r=null;try{r=enPose(this);}catch(e){r=null;}
  if(!r)return _fd.apply(this,arguments);
  EN_CUR={e:this,r};try{return _fd.apply(this,arguments);}finally{EN_CUR=null;}};}
{const _ds=drawStick;drawStick=function(o){const C=EN_CUR;
  if(C&&o&&o.pose&&Math.abs(o.x-C.e.cx)<0.5){EN_CUR=null;o=Object.assign({},o,{pose:C.r.p});if(C.r.noRot)o.rot=0;
   const out=_ds.call(this,o);C.e._lastR=out;return out;}
  return _ds.call(this,o);};}
// knocked-out enemies burst into ink when they finish
{const _fu=Fighter.prototype.update;Fighter.prototype.update=function(){const was=this.dead;const r=_fu.apply(this,arguments);
  if(!was&&this.dead&&enOn()&&this._lastR){const R=this._lastR,c=this.color||'#222';
   for(const j of ['head','neck','hip','hand','foot']){const q=R[j];if(!q)continue;inkSplat(q[0],q[1],c,6);for(let i=0;i<3;i++)addPart({x:q[0],y:q[1],vx:rand(-3,3),vy:rand(-5,1),color:c,type:'dot',size:rand(3,6),life:rand(18,30),grav:0.35});}}
  return r;};}
// ---- bosses ----
{const _bd=Boss.prototype.drawBase;Boss.prototype.drawBase=function(extra){
  if(!enOn())return _bd.apply(this,arguments);const p0=this.pose;let p=p0||POSE.idle;
  try{const s=this.scale||1,tt=this.tt||G.t;
   if(this.dead){const k=clamp((this.deadT||0)/36,0,1),k2=clamp(((this.deadT||0)-40)/30,0,1);
    if(!this.fly&&this.grav!==false&&!this.giant){p=lerpPose(lerpPose(p,EN_POSE.kneelB,k*k*(3-2*k)),EN_POSE.lieB,k2*k2);}}
   else{
    if(p===POSE.idle||(this.state==='idle'&&Math.abs(this.vx||0)<0.4)){// heavy breathing and a slow weight shift
     const b=Math.sin(tt*0.06)*2.2,w=Math.sin(tt*0.017)*1.6;p=lerpPose(p,EN_POSE.ready,this.phase===2?0.65:0.35);
     p.neck[1]+=b;p.head[1]+=b*1.15;p.hF[1]+=b*0.7;p.hB[1]+=b*0.7;p.hip[0]+=w*0.6;p.neck[0]+=w*0.5;p.head[0]+=w*0.4;}
    else if(this.state==='idle'&&Math.abs(this.vx||0)>0.4){const d=Math.abs(this.vx)*Math.PI/(40*s);
     if(this._bphTick!==smoothSimTick){this._bph=(this._bph||0)+d;this._bphTick=smoothSimTick;}
     const ph=(this._bph||0)+d*smoothRenderAlpha;p=lerpPose(actWalk(ph),actWalk(ph),0);p.neck[0]+=4;p.head[0]+=6;p.hF[0]+=4;}
    if(this.state==='atk'&&(this.t||0)<10){const k=Math.sin(((this.t||0)/10)*Math.PI);p=coil(p,0.7*k);}   // coil before each attack
    if(this.flash>0){const k=this.flash/6;p=lerpPose(p,p,0);p.head[0]-=6*k;p.neck[0]-=3*k;p.hF[1]-=4*k;}   // flinch when hit
   }
  }catch(e){p=p0;}
  this.pose=p;try{return _bd.apply(this,arguments);}finally{this.pose=p0;}};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const N={new:'New',old:'Old'};const cyc=()=>{s.enemyAnim=(s.enemyAnim||'new')==='new'?'old':'new';saveGame();};
  const k=out.findIndex(x=>x.name==='Cutscene acting');const at=k<0?out.length-1:k+1;
  out.splice(at,0,{name:'Enemy animation',label:'Enemy animation: '+N[s.enemyAnim||'new'],value:N[s.enemyAnim||'new'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  return out;};}
SET_TIPS['Enemy animation']='New: enemies prowl, square up, wind up before they strike, flinch, get dizzy and burst into ink; bosses breathe, stalk and fall. Old: the original.';
