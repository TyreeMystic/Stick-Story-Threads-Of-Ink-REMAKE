// ===================== v30: snappy, Alan-Becker-style attacks (gameplay) =====================
// Visual only: hitboxes, damage and timing are untouched. Settings → Gameplay → "Attack animation: New / Old".

function animNew(){return (G.save.set.anim||'new')!=='old';}
function impactMode(){return G.save.set.impact||'heavy';}

// ---------- 1. snap the keyframes: a little wind-up the wrong way, a fast strike, overshoot, settle ----------
const ANIM={on:false,a:null,b:null};
function easeSnap(k){if(k<=0)return 0;if(k>=1)return 1;
 if(k<0.28)return -0.2*Math.sin(k/0.28*Math.PI);// anticipation: pull back before the hit
 const x=(k-0.28)/0.72,s=2.4;return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);}// whip in, overshoot (follow-through), settle
{const _lp=lerpPose;lerpPose=function(a,b,t){if(ANIM.on&&a===ANIM.a&&b===ANIM.b){const raw=Math.pow(Math.max(0,Math.min(1,t)),1/0.6);t=easeSnap(raw);}return _lp(a,b,t);};}

// ---------- 2. smears: the arm/leg sweeps leave a coloured smear like a hand-drawn in-between ----------
function limbSmear(c,from,to,root0,root1,col,w,alpha){const dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy);if(d<16)return;
 const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;const W1=w*1.25;
 c.save();c.lineJoin='round';c.lineCap='round';
 // the swept wedge from the shoulder/hip (for swings)
 c.globalAlpha=alpha*0.55;c.fillStyle=col;c.beginPath();c.moveTo(root0[0],root0[1]);c.lineTo(from[0],from[1]);c.lineTo(to[0],to[1]);c.lineTo(root1[0],root1[1]);c.closePath();c.fill();
 // the stretched limb itself: thin at the back, full width at the fist/foot (for punches and kicks)
 c.globalAlpha=alpha;c.beginPath();c.moveTo(from[0]+nx*W1*0.25,from[1]+ny*W1*0.25);c.lineTo(to[0]+nx*W1,to[1]+ny*W1);c.arc(to[0],to[1],W1,Math.atan2(ny,nx),Math.atan2(-ny,-nx),ux*ny-uy*nx>0);c.lineTo(from[0]-nx*W1*0.25,from[1]-ny*W1*0.25);c.closePath();c.fill();
 // multiples: ghost fists along the path
 for(let i=1;i<=3;i++){const k=i/4;c.globalAlpha=alpha*(0.25+k*0.5);c.beginPath();c.arc(from[0]+dx*k,from[1]+dy*k,W1*(0.6+k*0.4),0,TAU);c.fill();}
 // speed lines trailing behind
 c.globalAlpha=alpha*0.7;c.strokeStyle='#fff';c.lineWidth=1.6;for(let i=-1;i<=1;i++){const o=i*W1*1.6;c.beginPath();c.moveTo(from[0]+nx*o-ux*d*0.2,from[1]+ny*o-uy*d*0.2);c.lineTo(to[0]+nx*o-ux*W1*2,to[1]+ny*o-uy*W1*2);c.stroke();}
 c.restore();}
{const _pd=Player.prototype.draw;Player.prototype.draw=function(...args){
  const a=this.atk,P=this.power||this.pw;let cap=null;const newA=animNew()&&a&&a.m&&a.m.keys&&!a.m.spin;
  if(newA){const k=a.m.keys;let i=0;while(i<k.length-1&&a.t>=k[i+1][0])i++;if(i<k.length-1){ANIM.a=POSE[k[i][1]];ANIM.b=POSE[k[i+1][1]];ANIM.on=true;}}
  const _ds=drawStick;if(newA)drawStick=function(o){const r=_ds(o);if(!cap&&r&&r.hand)cap={r,o,col:o.color,sc:o.scale||1};return r;};
  let out;try{out=_pd.apply(this,args);}finally{drawStick=_ds;ANIM.on=false;ANIM.a=ANIM.b=null;}
  if(cap){const r=cap.r,o=cap.o,P=o.pose||{},f=o.facing||1,sc=cap.sc;const J=k=>P[k]?[o.x+P[k][0]*f*sc,o.y+P[k][1]*sc]:null;
   const cur={hF:[...r.hand],hB:J('hB')||[...r.hand],fF:[...r.foot],fB:J('fB')||[...r.foot],neck:[...r.neck],hip:[...r.hip]};const h=this.__smH;
   if(h&&a.t>1){const w=6*sc;try{for(const [k,root] of [['hF','neck'],['hB','neck'],['fF','hip'],['fB','hip']])limbSmear(ctx,h[k],cur[k],h[root],cur[root],cap.col,w,0.6);}catch(e){}}
   this.__smH=cur;}else this.__smH=null;
  return out;};}

// ---------- 3. impact frames: a hard hit freezes on an inverted frame with speed lines ----------
const IMPACT={t:0,x:0,y:0,heavy:false,ang:0};
{const _ht=Player.prototype.hitTargets;Player.prototype.hitTargets=function(hb,info,set,kind){
  const was=new Map();try{for(const t of targets()){const r=t.ref;if(r&&!set.has(r))was.set(r,!!(r.dead||r.ko||(r.hp!=null&&r.hp<=0)));}}catch(e){}
  const n=_ht.call(this,hb,info,set,kind);
  if(n&&animNew()){// only real hits on enemies and bosses get here
   let ko=false;for(const [r,dead] of was)if(!dead&&set.has(r)&&(r.dead||r.ko||(r.hp!=null&&r.hp<=0)))ko=true;
   const mode=impactMode(),heavy=!!(info&&info.heavy);const x=hb.x+hb.w/2,y=hb.y+hb.h/2;
   if(mode!=='off'&&(heavy||ko||mode==='all')){const big=heavy||ko;IMPACT.t=big?3:2;IMPACT.x=x;IMPACT.y=y;IMPACT.heavy=big;IMPACT.ang=Math.random()*TAU;if(big){G.hitstop=Math.max(G.hitstop,(info.hs||5)+(ko?4:2));zoom(ko?1.1:1.07,ko?12:8);}}
   for(let i=0;i<(heavy||ko?10:5);i++){const an=Math.random()*TAU,sp=rand(9,16);addPart({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,type:'streak',color:i%2?'#fff':this.slashColor||'#fff',size:heavy?5:3.5,life:heavy?10:7});}}
  return n;};}
function drawImpact(){if(IMPACT.t<=0||!animNew())return;const [sx,sy]=w2s(IMPACT.x,IMPACT.y);const k=IMPACT.t;
 ctx.save();rawIdentity(ctx);const sw=cv.width/W,sh=cv.height/H;ctx.scale(sw,sh);
 if(IMPACT.heavy&&k>=2){// the frame flips: negative image
  ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';}
 else{ctx.fillStyle=`rgba(255,255,255,${0.18*k})`;ctx.fillRect(0,0,W,H);}
 // radial speed lines converging on the hit
 const col=IMPACT.heavy&&k>=2?'#000':'#fff';ctx.fillStyle=col;const n=IMPACT.heavy?44:24;
 for(let i=0;i<n;i++){const an=IMPACT.ang+i/n*TAU+hash(i*7+k)*0.12,r0=(IMPACT.heavy?150:110)+hash(i*3+k)*80,r1=1600,wd=(0.008+hash(i*5)*0.012)*(IMPACT.heavy?1.6:1);
  ctx.beginPath();ctx.moveTo(sx+Math.cos(an-wd)*r1,sy+Math.sin(an-wd)*r1);ctx.lineTo(sx+Math.cos(an)*r0,sy+Math.sin(an)*r0);ctx.lineTo(sx+Math.cos(an+wd)*r1,sy+Math.sin(an+wd)*r1);ctx.closePath();ctx.fill();}
 // a hard white star at the contact point
 ctx.fillStyle=IMPACT.heavy&&k>=2?'#000':'#fff';ctx.beginPath();for(let i=0;i<16;i++){const an=i/16*TAU+IMPACT.ang,r=i%2?14:(IMPACT.heavy?70:44);ctx[i?'lineTo':'moveTo'](sx+Math.cos(an)*r,sy+Math.sin(an)*r);}ctx.closePath();ctx.fill();
 ctx.restore();}
{const _dh=drawHUD;drawHUD=function(...a){try{drawImpact();}catch(e){}return _dh.apply(this,a);};}
{const _u=update;update=function(){_u();if(IMPACT.t>0)IMPACT.t--;};}

// ---------- 4. settings (Gameplay tab) ----------
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const A=['new','old'],AN={new:'New (snappy)',old:'Old'};const cycA=d=>{s.anim=A[(A.indexOf(s.anim||'new')+(d||1)+2)%2];saveGame();};
  const I=['off','heavy','all'],IN={off:'Off',heavy:'Heavy hits & KOs',all:'Every hit'};const cycI=d=>{s.impact=I[(I.indexOf(s.impact||'heavy')+(d||1)+3)%3];saveGame();};
  const k=out.findIndex(x=>x.name==='Running attack slide');const at=k<0?out.length-1:k+1;
  out.splice(at,0,{name:'Attack animation',label:'Attack animation: '+AN[s.anim||'new'],value:AN[s.anim||'new'],adj:cycA,act:()=>cycA(1),group:'GAMEPLAY',tip:'New: wind-up, snap, smears and impact frames. Old: the original animation.'},
   {name:'Impact frames',label:'Impact frames: '+IN[s.impact||'heavy'],value:IN[s.impact||'heavy'],adj:cycI,act:()=>cycI(1),group:'GAMEPLAY',tip:'The flipped flash frame when you land a heavy hit or KO an enemy or boss. Turn off if flashing bothers you.'});
  return out;};}
