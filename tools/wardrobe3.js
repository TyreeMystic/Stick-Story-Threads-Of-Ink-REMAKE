// ===================== v35.1: WARDROBE — ACHIEVEMENT OUTFITS + PHYSICS ON EVERYTHING + A BELT THAT FITS =====================
// • Some gear is now earned with achievements (the wardrobe shows which one and your progress). Everyone also gets three
//   achievement-only extras: a Champion's crown (finish the story), a halo (a legendary charm), wings (finish the Boss Rush).
// • Every accessory moves: hats wobble and lag behind the head, glasses bob, things on the back sway, bow ties and chains swing,
//   bandanas flutter, hand/leg wraps have loose ends, slippers' pom-poms bounce, pouches and chains swing on the hip.
// • The belt sits around the hip as a thin band with a small buckle and a strap end that dangles; the other hip pieces are slimmer.
const WD_ACH={medal:'beaten',chain:'ss10',gauntlets:'ko1000',bracelets:'charm10',rockets:'dash2000',chainw:'troph10',
 hearts:'critic',notes:'jukebox',pixels:'dash500',petals:'paint',neon:'rankS',pixel:'combo25',bit8:'ngp',shadow:'parry100',
 ninja:'parry1',cool:'rankSS',crown:'beaten',halo:'legend',wingsS:'rush'};
const WD_EXTRA={head:[['crown','#ffd21a'],['halo','#fff6a0']],back:[['wingsS','#ffffff']]};
const WD_ORIG={};for(const k in WD_SETS){WD_ORIG[k]={};for(const sl in WD_SETS[k])WD_ORIG[k][sl]=new Set(WD_SETS[k][sl].map(a=>a[0]));}
{const _ws=wdSet;wdSet=function(k){const S=_ws.apply(this,arguments);if(!S||S.__x)return S;S.__x=true;if(!WD_ORIG[k]){WD_ORIG[k]={};for(const sl in S)WD_ORIG[k][sl]=new Set((S[sl]||[]).map(a=>a[0]));}
  for(const sl in WD_EXTRA){S[sl]=S[sl]||[];for(const it of WD_EXTRA[sl])if(!S[sl].some(a=>a[0]===it[0]))S[sl].push(it);}return S;};}
function wdAchFor(k,item){if(!item||!WD_ACH[item])return null;for(const sl of ['head','face','back'])if(WD_ORIG[k]&&WD_ORIG[k][sl]&&WD_ORIG[k][sl].has(item))return null;return WD_ACH[item];}
function wdAchLocked(k,item){const a=wdAchFor(k,item);return !!(a&&typeof achGot==='function'&&!achGot(a));}
function wdAchInfo(k,item){const id=wdAchFor(k,item);const a=id&&typeof ACH!=='undefined'?ACH.find(x=>x.id===id):null;if(!a)return null;let pr=null;try{pr=a.prog?a.prog():null;}catch(e){}return {name:a.name,desc:a.desc,pr};}
// locked gear isn't worn (it still previews inside the wardrobe so you can see what you're working towards)
{const _ww=wdWorn;wdWorn=function(id){const w=_ww.apply(this,arguments);if(!w)return w;const k=wdKey(id);if(G.hub&&G.hub.wd)return w;let lock=false;for(const sl in w)if(sl!=='weapon'&&wdAchLocked(k,w[sl])){lock=true;break;}
  if(!lock)return w;const o={};for(const sl in w)o[sl]=(sl!=='weapon'&&wdAchLocked(k,w[sl]))?null:w[sl];return o;};}
// ---- physics on the rigid pieces ----
{const _wh=wdHead;wdHead=function(n,col,r,f,s){const O=WD_O;if(!O||!r||!r.head)return _wh.apply(this,arguments);const X=r.head[0],Y=r.head[1],hr=r.hr;
  const sw=wdSwing(O,'_hatW',X,Y-hr,0.16,0.8);const by=wdSwing(O,'_hatB',Y,X,0.2,0.75);// a wobble, and a little hop when the head moves up/down
  ctx.save();ctx.translate(X,Y-hr*0.5);ctx.rotate(sw*0.32);ctx.translate(-X,-(Y-hr*0.5)-by*hr*0.12);
  if(n==='halo'){ctx.restore();ctx.save();const bob=Math.sin(G.t*0.06)*hr*0.12+sw*hr*0.3;ctx.strokeStyle=col;ctx.lineWidth=2.6*s;ctx.globalAlpha*=0.95;ctx.shadowColor=col;ctx.shadowBlur=10*s;ctx.beginPath();ctx.ellipse(X+sw*hr*0.5,Y-hr*1.75+bob,hr*0.85,hr*0.24,sw*0.3,0,TAU);ctx.stroke();ctx.restore();return;}
  // sit hats on the head's outer edge (the ring is thick), cap a bit bigger
  const UP={cap:0.16,beanie:0.14,tophat:0.02,cowboy:0.1,wizard:0.14,party:0.12,crown:0.14,helmet:0.1,strawhat:0.14,catears:0.08,horns:0.06}[n]||0;
  if(n==='cap'){ctx.translate(X,Y);ctx.scale(1.2,1.2);ctx.translate(-X,-Y);}
  if(UP)ctx.translate(0,-UP*hr);
  try{return _wh.apply(this,arguments);}finally{ctx.restore();}};}
{const _wf=wdFace;wdFace=function(n,col,r,f,s){const O=WD_O;if(!O||!r||!r.head)return _wf.apply(this,arguments);const sw=wdSwing(O,'_faceW',r.head[0],r.head[1],0.3,0.7);
  ctx.save();
  // keep face gear on the face: clip to the head (ring included); the mask's ties and the monocle chain may hang outside
  if(n!=='mask'&&n!=='monocle'){const rr=r.hr+(r.lw||7*s)*0.55;ctx.beginPath();ctx.arc(r.head[0],r.head[1],rr,0,TAU);ctx.clip();}
  ctx.translate(r.head[0],r.head[1]);ctx.rotate(sw*0.12);ctx.translate(-r.head[0],-r.head[1]+Math.abs(sw)*r.hr*0.06);try{return _wf.apply(this,arguments);}finally{ctx.restore();}};}
const WD_RIGID_BACK=new Set(['pack','katana','guitar','shield','quiver','jetpack']);
{const _wb=wdBack;wdBack=function(n,col,r,f,s,o,vx){if(!WD_RIGID_BACK.has(n)||!o||!r)return _wb.apply(this,arguments);const nx=r.neck[0],ny=r.neck[1];
  const sw=wdSwing(o,'_bk'+n,nx,ny,0.1,0.84);ctx.save();ctx.translate(nx,ny+4*s);ctx.rotate(sw*0.22);ctx.translate(-nx,-(ny+4*s));try{return _wb.apply(this,arguments);}finally{ctx.restore();}};}
// ---- new hip pieces + swinging extras, drawn after the body gear ----
function wd3Hip(r){const nx=r.neck[0],ny=r.neck[1],hx=r.hip[0],hy=r.hip[1];const dx=hx-nx,dy=hy-ny,d=Math.hypot(dx,dy)||1;return {ux:dx/d,uy:dy/d,px:-dy/d,py:dx/d,c:[nx+dx*0.93,ny+dy*0.93]};}
function wd3Draw(id,r,f,st,vx){const w=wdWorn(id);if(!w||!r||!r.eF)return;const k=wdKey(id),s=r.hr/10.5,lw=r.lw||7*s;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 try{const H=wd3Hip(r),c=H.c,half=lw*0.62;
  if(w.waist==='belt'){// a thin band around the hip, tiny buckle, strap end dangling
   const a=[c[0]-H.px*half,c[1]-H.py*half],b=[c[0]+H.px*half,c[1]+H.py*half];stroke('#111',2.6*s+2*s*0.6);line(a[0],a[1],b[0],b[1]);stroke(wd3C(k,'waist','#4a2e18'),2.6*s);line(a[0],a[1],b[0],b[1]);
   const bx=c[0]+H.px*f*half*0.15,by=c[1]+H.py*f*half*0.15;ctx.fillStyle='#e8c040';ctx.strokeStyle='#111';ctx.lineWidth=1*s;ctx.beginPath();ctx.rect(bx-1.8*s,by-1.8*s,3.6*s,3.6*s);ctx.fill();ctx.stroke();
   const t=accRope(st,'_w3strap',4,2.6*s);t.update(bx+f*1.5*s,by+1*s,-vx*0.3-f*0.15);ribbon(t.p,2.2*s,1.4*s,wd3C(k,'waist','#4a2e18'));}
  else if(w.waist==='pouch'){// a small pouch hanging off the side, swinging
   const ax=c[0]-H.px*f*half*0.9,ay=c[1]-H.py*f*half*0.9;stroke('#4a2e18',2*s);line(c[0]-H.px*half,c[1]-H.py*half,c[0]+H.px*half,c[1]+H.py*half);
   const sw=wdSwing(st,'_w3pch',ax,ay,0.1,0.86);ctx.save();ctx.translate(ax,ay);ctx.rotate(sw);const pc=wd3C(k,'waist','#8a5a2a');ctx.fillStyle=pc;ctx.beginPath();ctx.ellipse(0,5*s,3.8*s,4.4*s,0,0,TAU);ctx.fill();wdOut(1*s);ctx.stroke();ctx.fillStyle=shade(pc,-0.25);ctx.beginPath();ctx.ellipse(0,2*s,3.9*s,1.8*s,0,0,TAU);ctx.fill();ctx.restore();}
  else if(w.waist==='chainw'){// a chain hanging in a loop from the belt line, swinging
   const a=[c[0]-H.px*half,c[1]-H.py*half],b=[c[0]+H.px*f*half*0.2+H.ux*1*s,c[1]+H.py*f*half*0.2];const sw=wdSwing(st,'_w3chn',c[0],c[1],0.08,0.88);
   ctx.fillStyle='#c0c4cc';for(let i=0;i<=8;i++){const u=i/8,sag=Math.sin(u*Math.PI)*(5+Math.abs(sw)*4)*s;circ(a[0]+(b[0]-a[0])*u+sw*sag*0.8,a[1]+(b[1]-a[1])*u+sag,1.05*s,true);}}
  else if(w.waist==='sash'){const col=wd3C(k,'waist','#d8141c');const a=[c[0]-H.px*half*1.05,c[1]-H.py*half*1.05],b=[c[0]+H.px*half*1.05,c[1]+H.py*half*1.05];stroke('#111',3.6*s+1.6*s);line(a[0],a[1],b[0],b[1]);stroke(col,3.6*s);line(a[0],a[1],b[0],b[1]);
   const kx=c[0]-H.px*f*half*0.85,ky=c[1]-H.py*f*half*0.85;ctx.fillStyle=col;circ(kx,ky,2.8*s,true);wdOut(1*s);circ(kx,ky,2.8*s);const t=accRope(st,'_w3sashF',3,3*s);t.update(kx,ky,-vx*0.3-f*0.4);ribbon(t.p,2.4*s,1.4*s,col);}// the knot is drawn by the base gear, the tails are ropes already
  // a cape is fastened at the front of the neck: a cord around the neck and a gold clasp
  if(w.back==='cape'){const nx=r.neck[0],ny=r.neck[1];const capeCol=wd3C(k,'back',null);stroke(capeCol?shade(capeCol,-0.3):'#5a1a1a',2*s);ctx.beginPath();ctx.moveTo(nx-f*4*s,ny+1*s);ctx.quadraticCurveTo(nx+f*1*s,ny+5*s,nx+f*5*s,ny+2.5*s);ctx.stroke();
   const cx=nx+f*4*s,cy=ny+3*s;ctx.fillStyle='#e8b20a';circ(cx,cy,1.6*s,true);wdOut(0.7*s);circ(cx,cy,1.6*s);ctx.fillStyle='rgba(255,255,255,0.7)';circ(cx-0.5*s,cy-0.5*s,0.5*s,true);}
  // bow tie and bandana: a bit of flutter
  if(w.neck==='bandana'){const nx=r.neck[0],ny=r.neck[1];const t=accRope(st,'_w3band',3,3.2*s);t.update(nx-f*4*s,ny+2*s,-vx*0.35-f*0.6);ribbon(t.p,3*s,1.2*s,wd3C(k,'neck',wd2Col(k)));}
  // loose ends on wraps
  if(w.arms==='wraps'){const E=[r.eF[2],r.eF[3]];const t=accRope(st,'_w3wrap',3,2.6*s);t.update(E[0],E[1],-vx*0.3-f*0.3);ribbon(t.p,1.8*s,1*s,'#f4f0e4');}
  if(w.legs==='legwraps'){const K=[r.kF[0],r.kF[1]];const t=accRope(st,'_w3lw',3,2.8*s);t.update(K[0],K[1]+3*s,-vx*0.3-f*0.3);ribbon(t.p,1.8*s,1*s,'#f4f0e4');}
  if(w.feet==='slippers'){for(const [key,F] of [['a',[r.kF[2],r.kF[3]]],['b',[r.kB[2],r.kB[3]]]]){const sw=wdSwing(st,'_w3pom'+key,F[0],F[1],0.25,0.7);ctx.fillStyle='#fff';circ(F[0]+f*7*s+Math.sin(sw)*2*s,F[1]-2*s-Math.abs(sw)*2*s,2.6*s,true);}}
 }catch(e){}ctx.restore();}
// swap the old blocky belt/pouch/chain drawing for the new pieces; slimmer shorts; swinging bow tie + neck chain
{const _wd=wd2Draw;wd2Draw=function(id,r,f,st,vx,behind,o){const w=wdWorn(id);
  if(!w||behind||!st)return _wd.apply(this,arguments);
  const keep={waist:w.waist,neck:w.neck,legs:w.legs};const k=wdKey(id);const W=G.save.wardrobe&&G.save.wardrobe[k];
  // let the base gear draw everything except the pieces we redo
  const redoW=['belt','pouch','chainw','sash'].includes(w.waist),redoN=['bowtie','chain'].includes(w.neck),redoL=w.legs==='shorts';
  const old=W?{waist:W.waist,neck:W.neck,legs:W.legs}:null;if(W){if(redoW)W.waist=null;if(redoN)W.neck=null;if(redoL)W.legs=null;}
  let res;try{res=_wd.apply(this,arguments);}finally{if(W&&old){W.waist=old.waist;W.neck=old.neck;W.legs=old.legs;}}
  const s=r.hr/10.5,lw=r.lw||7*s,c1=wd2Col(k);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  try{if(redoL&&r.kF){for(const [Hp,K] of [[r.hip,[r.kB[0],r.kB[1]]],[r.hip,[r.kF[0],r.kF[1]]]]){const m=[Hp[0]+(K[0]-Hp[0])*0.45,Hp[1]+(K[1]-Hp[1])*0.45];stroke('#111',lw*1.08+2*s);line(Hp[0],Hp[1],m[0],m[1]);stroke(c1,lw*1.08);line(Hp[0],Hp[1],m[0],m[1]);}}
   if(redoN){const nx=r.neck[0],ny=r.neck[1];const sw=wdSwing(st,'_w3neck',nx,ny,0.14,0.8);
    if(keep.neck==='bowtie'){const x=nx+f*2*s+Math.sin(sw)*1.5*s,y=ny+5*s;ctx.save();ctx.translate(x,y);ctx.rotate(sw*0.5);ctx.fillStyle='#d8141c';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-5.5*s,-3.6*s);ctx.lineTo(-5.5*s,3.6*s);ctx.closePath();ctx.moveTo(0,0);ctx.lineTo(5.5*s,-3.6*s);ctx.lineTo(5.5*s,3.6*s);ctx.closePath();ctx.fill();wdOut(1*s);ctx.stroke();ctx.fillStyle='#a00';circ(0,0,1.6*s,true);ctx.restore();}
    else{ctx.fillStyle='#e8c040';for(let i=0;i<8;i++){const a=Math.PI*(0.12+i*0.11);const sag=Math.sin(i/7*Math.PI)*Math.abs(sw)*2*s;circ(nx+(Math.cos(a)*6*s+sw*2*s)*f,ny+3*s+Math.sin(a)*6*s+sag,1.4*s,true);}}}}catch(e){}ctx.restore();
  wd3Draw(id,r,f,st,vx);return res;};}
// shadow style: a brighter rim so the character can't vanish into dark levels
{const _st=wd2Styled;wd2Styled=function(id,fn){if(wd2StyleOf(id)!=='shadow')return _st.apply(this,arguments);const oDs=drawStick;const C=CHARS[id]||CAST[id]||{};
  drawStick=function(o){if(!o)return oDs.apply(this,arguments);return oDs.call(this,Object.assign({},o,{outlineW:Math.max(o.outlineW||0,3.4)}));};try{return _st.apply(this,arguments);}finally{drawStick=oDs;}};}
// ---- wardrobe screen: show achievement locks ----
{const _wl=typeof wd2Label==='function'?wd2Label:null;if(_wl)wd2Label=function(k,sl,v){const s=_wl.apply(this,arguments);return v&&sl!=='weapon'&&wdAchLocked(k,v)?s+'  🔒':s;};}
{const _dh=drawHub;drawHub=function(){const r=_dh.apply(this,arguments);const h=G.hub;try{if(h&&h.wd){const W=h.wd;const k=wdKey(W.who||'');const cur=(G.save.wardrobe||{})[k]||{};const rows=wdRows().concat(['done']);const sl=rows[W.row];const v=cur[sl];
   if(v&&sl!=='weapon'&&wdAchLocked(k,v)){const info=wdAchInfo(k,v);if(info){ctx.save();ctx.setTransform(1,0,0,1,0,0);const x0=W_()*0.56,yy=228+8*52+8;ctx.fillStyle='rgba(20,16,30,0.95)';ctx.fillRect(x0-20,yy-22,560,74);
     text('🔒 Earn the achievement "'+info.name+'" to wear this',x0,yy,16,'#ffe28a','left',FONT,'900');text(info.desc+(info.pr?'   ('+Math.min(info.pr[0],info.pr[1])+'/'+info.pr[1]+')':''),x0,yy+26,15,'#ccc','left',FONT,'700');ctx.restore();}}}}catch(e){}return r;};}

// ===================== v35.2: COLOUR WHEEL + NO-OUTLINE GEAR =====================
// Scarves, bandanas, sashes, belts, pouches, backpacks, capes and the scarf tail can be any colour: in the wardrobe, highlight
// the row and press the Tool key (L / Y on a pad) for a colour wheel. New wardrobe row OUTLINE: turn the black outline on that
// character's gear off.
const WD3_COLOURABLE={neck:['scarf','bandana'],waist:['sash','belt','pouch'],back:['pack','cape','scarf2']};
function wd3Cur(k){const S=G.save.wardrobe||{};return S[k]||{};}
function wd3C(k,slot,def){const c=wd3Cur(k);const v=c._col&&c._col[slot];return v||def;}
function wd3Colourable(k,slot){const c=wd3Cur(k);const it=c[slot];return !!(it&&WD3_COLOURABLE[slot]&&WD3_COLOURABLE[slot].includes(it));}
{const _wb=wdBack;wdBack=function(n,col,r,f,s,o,vx){const k=WD3_K;if(k){const c=wd3Cur(k);if(c._col&&c._col.back&&WD3_COLOURABLE.back.includes(n.replace('tail','')))arguments[1]=c._col.back;}return _wb.apply(this,arguments);};}
let WD3_K=null,WD3_NOOUT=false;
{const _p=wdDrawPart;wdDrawPart=function(id){const k=wdKey(id),ok=WD3_K,on=WD3_NOOUT;WD3_K=k;WD3_NOOUT=wd3Cur(k).outline==='off';try{return _p.apply(this,arguments);}finally{WD3_K=ok;WD3_NOOUT=on;}};}
{const _st=stroke;stroke=function(c,w){if(WD3_NOOUT&&(c==='#111'||c==='#111111'||c==='#04050d'||c==='#16110c'||c==='#222'))return _st.call(this,'rgba(0,0,0,0)',w);return _st.apply(this,arguments);};}
{const _o=wdOpts;wdOpts=function(k,slot){if(slot==='outline')return [null,'off'];return _o.apply(this,arguments);};}
{const _l=wd2Label;wd2Label=function(k,sl,v){if(sl==='outline')return v==='off'?'Off — no black outline on gear':'On';let s=_l.apply(this,arguments);if(v&&WD3_COLOURABLE[sl]&&WD3_COLOURABLE[sl].includes(v)){const c=wd3Cur(k)._col;if(c&&c[sl])s+='  ●';}return s;};}
// the wheel
function wd3HSL(h,l){return hslHex(h,l===0?0:0.78,[0.22,0.34,0.46,0.58,0.7,0.84][l]);}
function hslHex(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0');};return '#'+f(0)+f(8)+f(4);}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.wd&&h.wdc){const C=h.wdc;G.t++;const cur=wd3Cur(h.wd.who);cur._col=cur._col||{};
   if(pressed('left')){C.hue=(C.hue+345)%360;C.grey=false;}if(pressed('right')){C.hue=(C.hue+15)%360;C.grey=false;}
   if(pressed('up'))C.l=Math.min(5,C.l+1);if(pressed('down'))C.l=Math.max(0,C.l-1);
   const ck=takeClick();if(ck){const dx=ck.x-C.cx,dy=ck.y-C.cy,d=Math.hypot(dx,dy);if(d>C.r0&&d<C.r1){C.hue=Math.round(((Math.atan2(dy,dx)*180/Math.PI+90+360)%360)/15)*15;C.grey=false;}
    else if(C.bars)for(let i=0;i<C.bars.length;i++){const b=C.bars[i];if(ck.x>=b.x&&ck.x<=b.x+b.w&&ck.y>=b.y&&ck.y<=b.y+b.h){C.l=i;}}
    if(C.reset&&ck.x>=C.reset.x&&ck.x<=C.reset.x+C.reset.w&&ck.y>=C.reset.y&&ck.y<=C.reset.y+C.reset.h){delete cur._col[C.slot];h.wdc=null;saveGame();SFX.select();return;}
    if(C.grey&&false){}}
   if(pressed('tool')){C.grey=!C.grey;}
   cur._col[C.slot]=C.grey?['#111111','#3a3a40','#6a6a72','#9a9aa2','#cfcfd6','#ffffff'][C.l]:wd3HSL(C.hue,C.l);
   if(pressed('confirm')||pressed('attack')||pressed('jump')){h.wdc=null;saveGame();SFX.select();return;}
   if(pressed('back')||pressed('pause')){if(C.prev)cur._col[C.slot]=C.prev;else delete cur._col[C.slot];h.wdc=null;SFX.blip();return;}
   return;}
  if(h&&h.wd&&!h.wdc&&pressed('tool')){const rows=wdRows();const sl=rows[h.wd.row];if(sl&&wd3Colourable(h.wd.who,sl)){const cur=wd3Cur(h.wd.who);h.wdc={slot:sl,hue:0,l:3,prev:cur._col&&cur._col[sl],grey:false};SFX.select();return;}}
  return _uh.apply(this,arguments);};}
{const _dh=drawHub;drawHub=function(){const h=G.hub;let r;
  if(h&&h.wd&&h.wdc){// the colour wheel is open: hide the wardrobe list behind it
   const x0=W_()*0.56,_t=text,_b=brushText,_fr=CanvasRenderingContext2D.prototype.fillRect,_c=circ;
   text=function(s,x){if(x>=x0-40)return;return _t.apply(this,arguments);};brushText=function(s,x){if(x>=x0-40)return;return _b.apply(this,arguments);};
   CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,hh){if(x===x0-20&&(w===560||w===6))return;return _fr.apply(this,arguments);};circ=function(x,y,rr){if(x>=x0+100&&rr===3.5)return;return _c.apply(this,arguments);};
   try{r=_dh.apply(this,arguments);}finally{text=_t;brushText=_b;CanvasRenderingContext2D.prototype.fillRect=_fr;circ=_c;}}
  else r=_dh.apply(this,arguments);
  if(!h||!h.wd)return r;ctx.save();ctx.setTransform(1,0,0,1,0,0);
  try{const rows=wdRows();const sl=rows[h.wd.row];
   if(!h.wdc&&sl&&wd3Colourable(h.wd.who,sl)){const x0=W_()*0.56;text('['+keyName('tool')+'] colour',x0+430,228+Math.min(h.wd.row,4)*52,15,'#ffe28a','left',FONT,'900');}
   if(h.wdc){const C=h.wdc;const cx=W*0.8,cy=H*0.52,r0=70,r1=130;C.cx=cx;C.cy=cy;C.r0=r0;C.r1=r1;
    ctx.fillStyle='rgba(6,6,12,0.85)';ctx.beginPath();ctx.roundRect?ctx.roundRect(cx-170,cy-200,340,420,18):ctx.rect(cx-170,cy-200,340,420);ctx.fill();
    text('COLOUR — '+(WD_NAMES[wd3Cur(h.wd.who)[sl]]||''),cx,cy-176,18,'#fff','center',FONT,'900');
    for(let a=0;a<360;a+=15){const a0=(a-90-7.5)*Math.PI/180,a1=(a-90+7.5)*Math.PI/180;ctx.fillStyle=wd3HSL(a,C.l===0?3:C.l);ctx.beginPath();ctx.arc(cx,cy,r1,a0,a1);ctx.arc(cx,cy,r0,a1,a0,true);ctx.closePath();ctx.fill();}
    const sa=(C.hue-90)*Math.PI/180;if(!C.grey){stroke('#fff',4);ctx.beginPath();ctx.arc(cx+Math.cos(sa)*(r0+r1)/2,cy+Math.sin(sa)*(r0+r1)/2,(r1-r0)/2+3,0,TAU);ctx.stroke();}
    const col=wd3Cur(h.wd.who)._col[C.slot];ctx.fillStyle=col;circ(cx,cy,r0-10,true);stroke('#fff',2);circ(cx,cy,r0-10);
    C.bars=[];for(let i=0;i<6;i++){const bx=cx-150+i*50,by=cy+148;ctx.fillStyle=C.grey?['#111111','#3a3a40','#6a6a72','#9a9aa2','#cfcfd6','#ffffff'][i]:wd3HSL(C.hue,i);ctx.fillRect(bx,by,44,26);if(i===C.l){stroke('#fff',3);ctx.strokeRect(bx-2,by-2,48,30);}C.bars.push({x:bx,y:by,w:44,h:26});}
    C.reset={x:cx-50,y:cy+184,w:100,h:24};ctx.fillStyle='rgba(255,255,255,0.1)';ctx.fillRect(C.reset.x,C.reset.y,100,24);text('Reset',cx,cy+196,14,'#ddd','center',FONT,'800');
    text('◀▶ colour  ▲▼ light  ['+keyName('tool')+'] '+(C.grey?'colours':'greys')+'  ['+keyName('confirm')+'] done',cx,cy-150,12,'#aaa','center',FONT,'700');}}catch(e){}
  ctx.restore();return r;};}

// ===================== v35.8: LAYERING — body gear under scarves and hats =====================
// Arm, waist, leg and feet gear is drawn first, so a character's scarf, hat, bandana and the rest always sit on top of it.
const WD_BODY=['arms','waist','legs','feet'];
function wdMask(id,keep,fn){const k=wdKey(id),S=G.save.wardrobe;const orig=S&&S[k];if(!orig)return fn();const c=Object.assign({},orig);for(const sl in c){if(sl==='_col'||sl==='outline')continue;if(!keep(sl))c[sl]=null;}S[k]=c;try{return fn();}finally{S[k]=orig;}}
function wdBodyFirst(id,r,f,o,vx){if(!r||!r.eF||!wdWorn(id))return;const st=o._wdS||(o._wdS={});const ok=WD3_K,on=WD3_NOOUT;WD3_K=wdKey(id);WD3_NOOUT=wd3Cur(WD3_K).outline==='off';for(const grp of [['waist','legs','feet'],['arms']])wdMask(id,sl=>grp.includes(sl),()=>{ctx.save();try{wd2Draw(id,r,f||1,st,vx||0,false,o);}catch(e){}ctx.restore();});/* arm gear goes over hip gear */WD3_K=ok;WD3_NOOUT=on;}
{const _dc=drawCharAcc;drawCharAcc=function(o,r,f,vx){if(!o||!o.ch||!r)return _dc.apply(this,arguments);wdBodyFirst(o.ch,r,f,o,vx);const pre=o._bodyPre;o._bodyPre=true;try{return _dc.apply(this,arguments);}finally{o._bodyPre=pre;}};}
{const _p=wdDrawPart;wdDrawPart=function(id,r,f,o,vx,alpha,behind){if(behind||!o)return _p.apply(this,arguments);
  if(!o._bodyPre)wdBodyFirst(id,r,f,o,vx);
  return wdMask(id,sl=>!WD_BODY.includes(sl),()=>_p.apply(this,arguments));};}
