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

// ---------- 5. real fighting poses (New only): two-handed boxing, guard up, hips into it ----------
const NEWPOSE={
 s1a:{hip:[-3,-29],neck:[0,-53],head:[1,-66],hF:[8,-50],hB:[11,-45],fF:[12,0],fB:[-12,0]},        // tuck: both fists up at the chin
 s1b:{hip:[3,-29],neck:[9,-53],head:[13,-65],hF:[36,-51],hB:[12,-47],fF:[14,0],fB:[-12,0]},       // jab: front fist snaps out, back hand guards the face
 s2a:{hip:[-2,-29],neck:[2,-53],head:[3,-66],hF:[13,-50],hB:[-6,-44],fF:[13,0],fB:[-12,0]},       // load the back hand
 s2b:{hip:[5,-28],neck:[13,-52],head:[18,-63],hF:[9,-47],hB:[38,-52],fF:[15,0],fB:[-7,-2]},       // cross: back fist through, front returns to guard, back heel turns
 fstrong:{hip:[8,-27],neck:[24,-45],head:[32,-55],hF:[58,-45],hB:[-4,-36],fF:[28,0],fB:[-22,0]},  // finisher: full lunge, other fist chambered at the hip
 sua:{hip:[0,-26],neck:[5,-49],head:[7,-61],hF:[15,-22],hB:[11,-46],fF:[11,0],fB:[-11,0]},       // uppercut wind-up: low, fist dropped, guard up
 sub:{hip:[2,-34],neck:[6,-59],head:[9,-72],hF:[15,-92],hB:[9,-50],fF:[8,-2],fB:[-9,-5]},        // uppercut: fist straight up, up on the toes
 fairp:{hip:[0,-34],neck:[5,-57],head:[8,-70],hF:[34,-46],hB:[10,-52],fF:[14,-12],fB:[-6,-8]}};   // air punch with guard
{const _pd2=Player.prototype.draw;Player.prototype.draw=function(...a){if(!animNew()||!this.atk)return _pd2.apply(this,a);
  const saved={};for(const k in NEWPOSE){saved[k]=POSE[k];POSE[k]=NEWPOSE[k];}
  try{return _pd2.apply(this,a);}finally{for(const k in saved)POSE[k]=saved[k];}};}
// the snap/smear wrapper looks poses up again inside, so it sees the new ones: keep it outermost
{const _pd3=Player.prototype.draw;Player.prototype.draw=_pd3;}

// ---------- 6. the slash: a gust of wind — thin flowing streaks that ripple round and curl off ----------
function windStreak(x,y,r,aT,aH,w,col,alpha,curl){const N=22;const da=aH-aT;if(Math.abs(da)<0.02)return;const dir=Math.sign(da);
 const out=[],inn=[];for(let i=0;i<=N;i++){const u=i/N,a=aT+da*u,ww=w*Math.sin(Math.PI*Math.min(1,u*1.15))*(0.35+0.65*u);const rr=r+Math.sin(u*Math.PI*2+r*0.1)*w*0.6;
  out.push([x+Math.cos(a)*(rr+ww/2),y+Math.sin(a)*(rr+ww/2)]);inn.push([x+Math.cos(a)*(rr-ww/2),y+Math.sin(a)*(rr-ww/2)]);}
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=col;ctx.beginPath();out.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));for(let i=inn.length-1;i>=0;i--)ctx.lineTo(inn[i][0],inn[i][1]);ctx.closePath();ctx.fill();
 if(curl){// the tip curls off like a gust
  const a=aH,hx=x+Math.cos(a)*r,hy=y+Math.sin(a)*r;const tx=-Math.sin(a)*dir,ty=Math.cos(a)*dir;ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,w*0.45);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx,hy);
  for(let k=1;k<=10;k++){const t=k/10,ang=Math.atan2(ty,tx)+dir*t*4.2,rad=curl*(1-t*0.75);ctx.lineTo(hx+tx*curl*t*0.8+Math.cos(ang)*rad*0.6-tx*rad*0.2,hy+ty*curl*t*0.8+Math.sin(ang)*rad*0.6-ty*rad*0.2);}ctx.stroke();}
 ctx.restore();}
{const _ds=drawSlashes;drawSlashes=function(){if(!animNew())return _ds();
  for(const s of G.slashes){const k=s.life/s.max,age=1-k;const x=s.follow?s.follow.cx+s.ox:s.x,y=s.follow?s.follow.y+s.oy:s.y;
   const tint=s.color||'#ffffff';const n=7;
   for(let j=0;j<n;j++){const st=j*0.045,lagT=0.2+j*0.03;// each streak starts a beat later: the gust ripples
    const a=Math.max(0,age-st);const head=1-Math.pow(1-Math.min(1,a*2.8),3),tail=Math.max(0,Math.min(1,(a-lagT)*2.1));if(head<=0)continue;
    const len=0.65+hash(j*13+s.max)*0.35;const aH=lerp(s.a0,s.a1,head*len+(1-len)*0.5*(j%2)),aT=lerp(s.a0,s.a1,Math.min(tail*len,head*len-0.03)+(1-len)*0.5*(j%2));
    const rr=s.r*(0.78+j*0.055)+(j%2?2:-2),w=(j===3?3.6:1.4+hash(j*7)*1.8)*(s.th/12)*(1.1-age*0.5);
    const col=j%3===0?tint:'#ffffff',al=Math.min(1,k*2.4)*(j===3?0.95:0.55+hash(j*3)*0.35);
    try{windStreak(x,y,rr,aT,aH,w,col,al,(j===1||j===5)&&head>0.6?6+j:0);}catch(e){}}
   if(s.elec){ctx.globalAlpha=Math.min(1,k*1.6);for(let i=0;i<3;i++){const a=lerp(s.a0,s.a1,hash(i*7+s.life*3+boilFrame));bolt(x+Math.cos(a)*s.r*0.35,y+Math.sin(a)*s.r*0.35,x+Math.cos(a)*s.r*1.25,y+Math.sin(a)*s.r*1.25,'#5fc8ff',3,i+s.life);}ctx.globalAlpha=1;}}};}
