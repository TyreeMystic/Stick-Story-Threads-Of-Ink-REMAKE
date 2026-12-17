// ===================== v32.6: WARDROBE OVERHAUL =====================
// • Equipping something in a slot REPLACES what that character originally wears there
//   (Yellow's headband → head, a scarf → neck, Pink's bow → head, Green's pole → back). "Nothing" takes the original off.
// • Originals are swappable: anyone can wear Yellow's scarf or headband, Pink's bow or Green's pole.
// • New slots: neck, arms, waist, legs, feet, and a jump effect.
// • LOOK: each character's own art style (Classic, Thick, Neon, Shadow, Pixel, 8-bit) and run animation
//   (Alan Becker, Original, Ninja, Bouncy, Cool, Sprinter). Enemies are never affected. Accessories follow the style.
//   These used to be the "Art style" and "Movement animation" settings; those settings rows are gone (their old value is the default).
const WD2_ROWS=['head','face','neck','arms','waist','back','legs','feet','jump','weapon','outline','style','anim'];
const WD2_ITEMS={
 neck:['scarf','bowtie','medal','chain','bandana'],
 arms:['wristbands','gauntlets','armbands','bracelets','wraps'],
 waist:['belt','sash','pouch','tail','chainw'],
 legs:['kneepads','legwraps','shorts','socks'],
 feet:['sneakers','boots','rockets','slippers'],
 jump:['stars','ink','petals','sparks','hearts','smoke','notes','pixels'],
 style:['classic','thick','neon','shadow','pixel','bit8'],
 anim:['becker','original','ninja','bouncy','cool','sprinter']};
Object.assign(WD_NAMES,{band:"Yellow's headband",pbow:"Pink's bow",pole:"Green's pole",bare:'Nothing',
 scarf:"Yellow's scarf",bowtie:'Bow tie',medal:'Medal',chain:'Gold chain',bandana:'Bandana',
 wristbands:'Wristbands',gauntlets:'Gauntlets',armbands:'Armbands',bracelets:'Bracelets',wraps:'Hand wraps',
 belt:'Belt',sash:'Sash',pouch:'Pouch',tail:'Tail',chainw:'Chain',
 kneepads:'Knee pads',legwraps:'Leg wraps',shorts:'Shorts',socks:'Striped socks',
 sneakers:'Sneakers',boots:'Boots',rockets:'Rocket boots',slippers:'Slippers',
 stars:'Stars',ink:'Ink splash',petals:'Petals',sparks:'Sparks',hearts:'Hearts',smoke:'Smoke puff',notes:'Music notes',pixels:'Pixels',
 classic:'Classic thin',thick:'Thick (Tyree)',neon:'Neon',shadow:'Shadow',pixel:'Pixel',bit8:'8-bit',
 becker:'Alan Becker run',original:'Original run',ninja:'Ninja run',bouncy:'Bouncy run',cool:'Cool walk',sprinter:'Sprinter'});
const WD2_DESC={classic:'Thin ink lines.',thick:'Bold lines with a dark outline, like the videos.',neon:'Glowing lines and glowing gear.',shadow:'A dark silhouette with a coloured rim.',
 pixel:'Chunky pixels — just this character.',bit8:'Retro 8-bit: big pixels and a limited palette.',
 becker:'Leaning sprint with a flight phase.',original:'The very first run.',ninja:'Arms straight back, low and fast.',bouncy:'Big springy steps.',cool:'Upright, hands low, no rush.',sprinter:'Arms pumping like a track runner.'};
// what a character originally wears in each slot
function wd2Orig(id,slot){const C=CHARS[id]||{},K=CAST[id]||{};
 if(slot==='head')return !!(C.band||K.band||C.bow||id==='pink');
 if(slot==='neck')return !!(C.scarf||K.scarfC||K.scarf);
 if(slot==='back')return !!(C.pole||K.pole);return false;}
function wd2OrigK(k,slot){return wd2Orig(k,slot)||(k==='yellow'&&wd2Orig('yellowS',slot));}
// options per slot
{const _o=wdOpts;wdOpts=function(k,slot){if(slot==='weapon')return _o.apply(this,arguments);
  if(WD2_ITEMS[slot]&&!['head','back'].includes(slot)){const L=WD2_ITEMS[slot].filter(x=>!(slot==='neck'&&x==='scarf'&&wd2OrigK(k,'neck')));return [null].concat(wd2OrigK(k,slot)?['bare']:[],L);}
  const base=_o.apply(this,arguments);const extra=slot==='head'?['band','pbow'].filter(x=>!(x==='band'&&wd2OrigK(k,'head')&&k==='yellow')&&!(x==='pbow'&&k==='pink')):slot==='back'?(k==='green'?[]:['pole']):[];
  return [null].concat(wd2OrigK(k,slot)?['bare']:[],base.slice(1),extra);};}
function wdRows(){return WD2_ROWS.filter(r=>r!=='weapon'||(typeof wpOn==='function'&&wpOn()));}
function wd2Label(k,sl,v){if(v==null)return sl==='style'?'Default ('+(G.save.set.thick?'Thick':'Classic')+')':sl==='anim'?'Default ('+((G.save.set.moveAnim||'new')==='old'?'Original':'Alan Becker')+')':wd2OrigK(k,sl)?'Original':'None';
 if(sl==='weapon')return WP[v]?WP[v].name:v;return WD_NAMES[v]||v;}
// ---------- hide originals that are being replaced ----------
function wd2Hides(id){const w=wdWorn(id);if(!w)return null;const H={};if(w.head)H.head=1;if(w.neck)H.neck=1;if(w.back||(typeof wpOf==='function'&&wpOf(id)==='staff'))H.back=1;return (H.head||H.neck||H.back)?H:null;}
function wd2Without(id,fn,a){const H=wd2Hides(id);if(!H)return fn();const C=CHARS[id],K=CAST[id];const sv=[];
 const set=(o,key,v)=>{if(o&&key in o){sv.push([o,key,o[key]]);o[key]=v;}};
 let oBow=null;if(H.head){set(C,'band',null);set(K,'band',null);set(C,'bow',false);if(a)set(a,'band',null);oBow=accBow;accBow=function(){};}
 if(H.neck){set(C,'scarf',null);set(K,'scarfC',null);if(a)set(a,'scarf',null);}
 if(H.back){set(C,'pole',false);set(K,'pole',false);if(a)set(a,'pole',false);}
 try{return fn();}finally{for(let i=sv.length-1;i>=0;i--)sv[i][0][sv[i][1]]=sv[i][2];if(oBow)accBow=oBow;}}
// ---------- art styles ----------
function wd2StyleOf(id){if(!wdOn()||!id)return null;const w=(G.save.wardrobe||{})[wdKey(id)];return w&&w.style||null;}
const WD2_OFF=document.createElement('canvas');const WD2_PAL=[[0,0,0],[255,255,255],[124,124,124],[188,188,188],[248,56,0],[168,16,0],[252,160,68],[248,184,0],[252,224,168],[0,168,0],[88,216,84],[0,120,248],[60,188,252],[104,68,252],[248,120,248],[216,0,204],[172,124,0],[0,64,88],[24,40,140],[240,208,176]];
function wd2Quant(c,w,h){const im=c.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<110){d[i+3]=0;continue;}d[i+3]=255;let best=0,bd=1e9;const r=d[i],g=d[i+1],b=d[i+2];
  for(let j=0;j<WD2_PAL.length;j++){const p=WD2_PAL[j];const e=(p[0]-r)*(p[0]-r)*0.3+(p[1]-g)*(p[1]-g)*0.59+(p[2]-b)*(p[2]-b)*0.11;if(e<bd){bd=e;best=j;}}const p=WD2_PAL[best];d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];}
 c.putImageData(im,0,0);}
const WD2_FULL=document.createElement('canvas');const WD2_NST=CanvasRenderingContext2D.prototype.setTransform;
// the game's ctx.setTransform multiplies by its resolution scale (RS); the off-screen canvas must behave the same for code drawn into it
{const fc=WD2_FULL.getContext('2d');fc.setTransform=function(a,b,c,d,e,f){if(arguments.length===6)return WD2_NST.call(fc,a*RS,b*RS,c*RS,d*RS,e*RS,f*RS);return WD2_NST.call(fc,a);};}
function wd2Pixel(k,quant,fn){const main=ctx,cv=main.canvas,fw=cv.width,fh=cv.height,ow=Math.ceil(fw/k),oh=Math.ceil(fh/k);
 if(WD2_FULL.width!==fw||WD2_FULL.height!==fh){WD2_FULL.width=fw;WD2_FULL.height=fh;}if(WD2_OFF.width!==ow||WD2_OFF.height!==oh){WD2_OFF.width=ow;WD2_OFF.height=oh;}
 const fc=WD2_FULL.getContext('2d');WD2_NST.call(fc,1,0,0,1,0,0);fc.clearRect(0,0,fw,fh);WD2_NST.call(fc,main.getTransform());fc.globalAlpha=1;
 let r;withCtx(fc,()=>{r=fn();});
 const oc=WD2_OFF.getContext('2d',{willReadFrequently:true});oc.setTransform(1,0,0,1,0,0);oc.clearRect(0,0,ow,oh);oc.imageSmoothingEnabled=true;oc.drawImage(WD2_FULL,0,0,ow,oh);
 if(quant)wd2Quant(oc,ow,oh);else{const im=oc.getImageData(0,0,ow,oh),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]<90?0:255;oc.putImageData(im,0,0);}
 main.save();WD2_NST.call(main,1,0,0,1,0,0);main.imageSmoothingEnabled=false;main.drawImage(WD2_OFF,0,0,ow*k,oh*k);main.restore();return r;}
// run fn with this character's art style applied (bodies drawn inside get restyled; gear drawn inside follows)
function wd2Styled(id,fn){const st=wd2StyleOf(id);if(!st)return fn();const C=CHARS[id]||CAST[id]||{},col=C.color||'#fff';
 const oTh=STYLE.thick;STYLE.thick=st==='thick'||st==='bit8'?true:st==='classic'?false:oTh;
 const oDs=drawStick;if(st==='neon'||st==='shadow')drawStick=function(o){if(!o)return oDs.apply(this,arguments);
   const o2=st==='neon'?Object.assign({},o,{glow:o.glow||col,glowR:22,outline:o.outline||'rgba(255,255,255,0.85)',outlineW:1.4}):Object.assign({},o,{color:'#0b0b10',outline:col,outlineW:2.4});return oDs.call(this,o2);};
 const run=()=>{if(st==='neon'){ctx.save();ctx.shadowColor=col;ctx.shadowBlur=14;try{return fn();}finally{ctx.restore();}}return fn();};
 try{return st==='pixel'?wd2Pixel(3,false,run):st==='bit8'?wd2Pixel(5,true,run):run();}finally{STYLE.thick=oTh;drawStick=oDs;}}
// thicker gear outlines in the thick styles
{const _wo=wdOut;wdOut=function(w){return _wo.call(this,STYLE.thick?w*1.5:w);};}
// ---------- the new gear ----------
function wd2Col(k){const C=CHARS[k]||CAST[k]||{};return shade(C.color||'#888',-0.5);}
function wd2Draw(id,r,f,st,vx,behind,o){const w=wdWorn(id);if(!w||!r.eF)return;const k=wdKey(id),s=r.hr/10.5,c1=wd2Col(k);
 const L=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];const seg=(p,q,u0,u1,wid,col)=>{const a=L(p,q,u0),b=L(p,q,u1);stroke('#111',wid+2.4*s);line(a[0],a[1],b[0],b[1]);stroke(col,wid);line(a[0],a[1],b[0],b[1]);};
 const nx=r.neck[0],ny=r.neck[1],hx=r.hip[0],hy=r.hip[1],lw=r.lw||7*s;
 const arms=[[r.sh,[r.eB[0],r.eB[1]],[r.eB[2],r.eB[3]]],[r.sh,[r.eF[0],r.eF[1]],[r.eF[2],r.eF[3]]]];
 const legs=[[r.hip,[r.kB[0],r.kB[1]],[r.kB[2],r.kB[3]]],[r.hip,[r.kF[0],r.kF[1]],[r.kF[2],r.kF[3]]]];
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 try{
 if(behind){
  if(w.neck==='scarf'){}                                                                  // drawn by accScarf (wrap + tail) in front
  if(w.waist==='sash'){const t=accRope(st,'_w2sash',6,5.5*s);t.update(hx-f*4*s,hy-2*s,-vx*0.3-f*0.5);ribbon(t.p,5*s,2*s,wd3C(k,'waist','#d8141c'));}
  if(w.waist==='tail'){const t=accRope(st,'_w2tail',7,5*s);t.update(hx-f*5*s,hy-3*s,-vx*0.25-f*0.9);ribbon(t.p,4.2*s,2*s,(CHARS[k]||{}).color||c1);ctx.fillStyle=shade((CHARS[k]||{}).color||c1,-0.3);const e=t.p[t.p.length-1];if(e)circ(e.x,e.y,3.2*s,true);}
  if(w.back==='pole')accBackPole(r,f,s);
  ctx.restore();return;}
 // NECK
 if(w.neck==='scarf')accScarf(st._w2sc||(st._w2sc={}),r,f,wd3C(k,'neck','#1c2d8f'),vx,true,s);
 else if(w.neck==='bowtie'){const x=nx+f*2*s,y=ny+5*s;ctx.fillStyle='#d8141c';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6*s,y-4*s);ctx.lineTo(x-6*s,y+4*s);ctx.closePath();ctx.moveTo(x,y);ctx.lineTo(x+6*s,y-4*s);ctx.lineTo(x+6*s,y+4*s);ctx.closePath();ctx.fill();wdOut(1.2*s);ctx.stroke();ctx.fillStyle='#8a0a0a';circ(x,y,2*s,true);}
 else if(w.neck==='medal'){const m=L(r.neck,r.hip,0.32),sw=wdSwing(st,'_w2med',m[0],m[1],0.1,0.86);const mx=m[0]+f*3*s+Math.sin(sw)*4*s;stroke('#1c2d8f',2*s);line(nx-3*s,ny+2*s,mx,m[1]);line(nx+3*s,ny+3*s,mx,m[1]);ctx.fillStyle='#e8b20a';circ(mx,m[1]+3*s,4.5*s,true);wdOut(1*s);circ(mx,m[1]+3*s,4.5*s);}
 else if(w.neck==='chain'){ctx.fillStyle='#e8c040';for(let i=0;i<7;i++){const a=Math.PI*(0.15+i*0.12);circ(nx+Math.cos(a)*6*s*f,ny+3*s+Math.sin(a)*6*s,1.6*s,true);}}
 else if(w.neck==='bandana'){const sw=wdSwing(st,'_w2band',nx,ny,0.1,0.82);const tx=nx+f*3*s+Math.sin(sw)*9*s,ty=ny+12*s-Math.abs(Math.sin(sw))*3*s;ctx.fillStyle=wd3C(k,'neck',c1);ctx.beginPath();ctx.moveTo(nx-f*5*s,ny+1*s);ctx.quadraticCurveTo(nx+f*1*s,ny+3*s,nx+f*7*s,ny+2*s);ctx.quadraticCurveTo((nx+f*7*s+tx)/2+Math.sin(sw)*2*s,(ny+2*s+ty)/2,tx,ty);ctx.quadraticCurveTo((nx-f*5*s+tx)/2+Math.sin(sw)*2*s,(ny+1*s+ty)/2,nx-f*5*s,ny+1*s);ctx.closePath();ctx.fill();wdOut(1.2*s);ctx.stroke();}
 // ARMS (both)
 for(const [S,E,Hd] of arms){
  if(w.arms==='wristbands')seg(E,Hd,0.72,0.92,lw*0.95,'#ffffff');
  else if(w.arms==='gauntlets')seg(E,Hd,0.3,0.95,lw*1.15,c1);
  else if(w.arms==='armbands')seg(S,E,0.45,0.68,lw*1.0,'#d8141c');
  else if(w.arms==='bracelets'){for(const u of [0.78,0.88]){const p=L(E,Hd,u);ctx.fillStyle='#e8c040';circ(p[0],p[1],lw*0.55,true);}}
  else if(w.arms==='wraps'){stroke('#f4f0e4',lw*0.95);line(...L(E,Hd,0.4),...L(E,Hd,0.95));stroke('rgba(0,0,0,0.35)',1.2*s);for(const u of [0.5,0.62,0.74,0.86]){const p=L(E,Hd,u),dx=Hd[0]-E[0],dy=Hd[1]-E[1],d=Math.hypot(dx,dy)||1;line(p[0]-dy/d*lw*0.45,p[1]+dx/d*lw*0.45,p[0]+dy/d*lw*0.45,p[1]-dx/d*lw*0.45);}}}
 // WAIST
 if(w.waist==='belt'){const dx=hx-nx,dy=hy-ny,d=Math.hypot(dx,dy)||1,px=-dy/d,py=dx/d;const c=L(r.neck,r.hip,0.92);stroke('#3a2410',lw*0.8);line(c[0]-px*lw*0.9,c[1]-py*lw*0.9,c[0]+px*lw*0.9,c[1]+py*lw*0.9);ctx.fillStyle='#e8c040';ctx.fillRect(c[0]-2.6*s,c[1]-2.6*s,5.2*s,5.2*s);}
 else if(w.waist==='sash'){const c=L(r.neck,r.hip,0.9);ctx.fillStyle=wd3C(k,'waist','#d8141c');circ(c[0]-f*3*s,c[1],3.4*s,true);stroke(wd3C(k,'waist','#d8141c'),lw*0.8);line(c[0]-f*lw,c[1],c[0]+f*lw,c[1]-1*s);}
 else if(w.waist==='pouch'){const c=L(r.neck,r.hip,0.9);ctx.fillStyle='#8a5a2a';ctx.fillRect(c[0]+f*2*s-4*s,c[1],8*s,8*s);wdOut(1.2*s);ctx.strokeRect(c[0]+f*2*s-4*s,c[1],8*s,8*s);}
 else if(w.waist==='chainw'){ctx.fillStyle='#c0c4cc';for(let i=0;i<6;i++){circ(hx+f*(2+i*1.4)*s,hy-2*s+Math.sin(i*0.9)*3*s+i*1.2*s,1.4*s,true);}}
 // LEGS (both)
 for(const [Hp,K,Ft] of legs){
  if(w.legs==='kneepads'){ctx.fillStyle=c1;circ(K[0],K[1],lw*0.85,true);wdOut(1.2*s);circ(K[0],K[1],lw*0.85);}
  else if(w.legs==='legwraps'){stroke('#f4f0e4',lw*0.95);line(...L(K,Ft,0.15),...L(K,Ft,0.85));}
  else if(w.legs==='shorts')seg(Hp,K,0.0,0.5,lw*1.35,c1);
  else if(w.legs==='socks'){for(let i=0;i<3;i++){seg(K,Ft,0.5+i*0.15,0.58+i*0.15,lw*0.95,i%2?'#ffffff':'#d8141c');}}}
 // FEET (both)
 const air=o&&o.ground===false;
 for(const [Hp,K,Ft] of legs){const x=Ft[0],y=Ft[1];
  if(w.feet==='sneakers'){ctx.fillStyle='#f4f4f4';ctx.beginPath();ctx.ellipse(x+f*3*s,y,6.5*s,3.4*s,0,0,Math.PI*2);ctx.fill();wdOut(1.2*s);ctx.stroke();ctx.fillStyle='#d8141c';ctx.fillRect(x+f*1*s-2*s,y-2.5*s,4*s,2*s);}
  else if(w.feet==='boots'){ctx.fillStyle='#4a2e18';ctx.beginPath();ctx.ellipse(x+f*3*s,y,6.5*s,3.6*s,0,0,Math.PI*2);ctx.fill();seg(K,Ft,0.55,1,lw*1.25,'#4a2e18');}
  else if(w.feet==='rockets'){ctx.fillStyle='#8a8fa0';ctx.beginPath();ctx.ellipse(x+f*2*s,y,6*s,3.6*s,0,0,Math.PI*2);ctx.fill();wdOut(1.2*s);ctx.stroke();
   if(air){const fl=0.6+Math.random()*0.6;ctx.fillStyle='rgba(255,170,40,0.9)';ctx.beginPath();ctx.moveTo(x-3*s,y+3*s);ctx.lineTo(x,y+(5+9*fl)*s);ctx.lineTo(x+3*s,y+3*s);ctx.fill();}}
  else if(w.feet==='slippers'){ctx.fillStyle='#ffb0d8';ctx.beginPath();ctx.ellipse(x+f*3*s,y,7*s,4*s,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';circ(x+f*7*s,y-2*s,2.4*s,true);}}
 // swapped-in originals on the head
 if(w.head==='band')accHeadband(st._w2bd||(st._w2bd={}),r,f,'#1c2d8f',vx,s);
 else if(w.head==='pbow')WD2_BOW(st._w2bw||(st._w2bw={}),r,f,s);
 }catch(e){}
 ctx.restore();}
// keep the real accBow around even while it's switched off
const WD2_BOW=accBow;
{const _p=wdDrawPart;wdDrawPart=function(id,r,f,o,vx,alpha,behind){_p.apply(this,arguments);if(!r||!r.head)return;const st=(o||{})._wdS||((o||{})._wdS={});ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;wd2Draw(id,r,f||1,st,vx||0,behind,o);ctx.restore();};}
// ---------- hooks: hide originals + apply art style, everywhere a playable character is drawn ----------
{const _pd=Player.prototype.draw;Player.prototype.draw=function(){const me=this,a=arguments;return wd2Styled(me.ch,()=>wd2Without(me.ch,()=>_pd.apply(me,a)));};}
{const _dn=drawNPC;drawNPC=function(c,O){const a=arguments;return wd2Styled(c.id,()=>wd2Without(c.id,()=>_dn.apply(this,a)));};}
{const _da=drawActor2;drawActor2=function(c,a){if(a.scrib||a.horse||!a.id)return _da.apply(this,arguments);const args=arguments;return wd2Styled(a.id,()=>wd2Without(a.id,()=>_da.apply(this,args),a));};}
{const _dc=drawCharAcc;drawCharAcc=function(o,r,f,vx){const a=arguments;return wd2Without(o&&o.ch,()=>_dc.apply(this,a));};}
// the person you walk as in the house: style their body + gear (the rest of the room stays as it is)
{const _dh=drawHub;drawHub=function(){const h=G.hub;if(!h||h.wd||!wd2StyleOf(h.lead))return wd2Without(h&&h.lead,()=>_dh.apply(this,arguments));
  const id=h.lead,oDs=drawStick,oDc=drawCharAcc,oBp=accBackPole;
  drawStick=function(o){if(o&&Math.abs(o.x-h.x)<0.5&&o.alpha==null){const a=arguments;return wd2Styled(id,()=>oDs.apply(this,a));}return oDs.apply(this,arguments);};
  drawCharAcc=function(o){const a=arguments;if(o&&o.ch===id)return wd2Styled(id,()=>oDc.apply(this,a));return oDc.apply(this,arguments);};
  try{return wd2Without(id,()=>_dh.apply(this,arguments));}finally{drawStick=oDs;drawCharAcc=oDc;accBackPole=oBp;}};}
// ---------- jump effects ----------
function wd2JumpFX(id,x,y,dbl){const w=wdWorn(id);const fx=w&&w.jump;if(!fx)return;const C=CHARS[id]||{},col=C.color||'#fff';
 if(fx==='stars'){for(let i=0;i<5;i++)popText(x+rand(-24,24),y-rand(0,10),'★',i%2?'#ffe28a':'#fff',rand(14,22));}
 else if(fx==='ink'){inkSplat(x,y,shade(col,-0.4),dbl?10:14);}
 else if(fx==='petals'){for(let i=0;i<10;i++)addPart({x:x+rand(-14,14),y:y-4,vx:rand(-3,3),vy:-rand(1,4),color:i%2?'#ff9ad8':'#ffd0f0',type:'petal',size:5,life:34,grav:0.08});}
 else if(fx==='sparks')burst(x,y,'#9fe0ff',12,7,'streak',3,12);
 else if(fx==='hearts'){for(let i=0;i<3;i++)popText(x+rand(-18,18),y-rand(0,8),'♥','#ff4a8a',rand(16,22));}
 else if(fx==='smoke')dust(x,y,dbl?6:10);
 else if(fx==='notes'){for(let i=0;i<3;i++)popText(x+rand(-18,18),y-rand(0,8),i%2?'♪':'♫',col,rand(16,22));}
 else if(fx==='pixels'){const P=['#f83800','#f8b800','#58d854','#3cbcfc','#f878f8'];for(let i=0;i<12;i++)addPart({x:x+rand(-12,12),y:y-4,vx:rand(-3,3),vy:-rand(1,5),color:P[i%5],type:'dot',size:4,life:26,grav:0.15});}}
{const _u=Player.prototype.update;Player.prototype.update=function(){const g0=this.ground,vy0=this.vy;const r=_u.apply(this,arguments);
  if(wdOn()&&!this.dead){if(g0&&!this.ground&&this.vy<-6)wd2JumpFX(this.ch,this.cx,this.y+this.h,false);else if(!g0&&!this.ground&&this.vy<-6&&vy0>-2)wd2JumpFX(this.ch,this.cx,this.y+this.h,true);}
  return r;};}
// ---------- run animations ----------
function mvStyleCur(){const p=G.player;if(!p||!wdOn())return null;const w=(G.save.wardrobe||{})[wdKey(p.ch)];return w&&w.anim||null;}
{const _mn=mvNew;mvNew=function(){const st=mvStyleCur();if(st==='original')return false;if(st)return true;return _mn.apply(this,arguments);};}
{const _mr=mvRun;mvRun=function(ph,amp){const p=_mr.apply(this,arguments);const st=mvStyleCur();if(!st||st==='becker')return p;const a=amp,N=p.neck,Hh=p.head,Hp=p.hip,sw=Math.sin(ph);
  if(st==='ninja'){N[0]+=5*a;Hh[0]+=6*a;N[1]+=2*a;Hh[1]+=2*a;p.hF=[N[0]-30*a,N[1]+1];p.hB=[N[0]-36*a,N[1]+4];}
  else if(st==='bouncy'){const b=Math.abs(Math.sin(ph))*6*a;Hp[1]-=b;N[1]-=b;Hh[1]-=b;N[0]-=6*a;Hh[0]-=6*a;p.hF=[N[0]+8*a,N[1]-8*a+sw*4];p.hB=[N[0]-10*a,N[1]-6*a-sw*4];}
  else if(st==='cool'){N[0]-=12*a;Hh[0]-=13*a;Hh[1]+=1;p.hF=[Hp[0]+5,Hp[1]+3];p.hB=[Hp[0]-4,Hp[1]+4];}
  else if(st==='sprinter'){N[0]-=5*a;Hh[0]-=5*a;p.hF=[N[0]+sw*15*a,N[1]+11-Math.abs(sw)*7*a];p.hB=[N[0]-sw*15*a,N[1]+11-Math.abs(sw)*7*a];}
  return p;};}
// ---------- the old settings rows move into the wardrobe ----------
{const _si=settingsItems;settingsItems=function(){const out=_si.apply(this,arguments);if(!wdOn())return out;return out.filter(x=>{const n=x.name||String(x.label||'').split(':')[0];return n!=='Art style'&&n!=='Movement animation';});};}
// fix (v35.1): in levels the lit-character pass draws through rawIdentity(); inside the pixel/8-bit styles that hit the off-screen
// canvas whose setTransform multiplies by the resolution scale, so the character landed off-screen (invisible)
{const _ri=rawIdentity;rawIdentity=function(c){if(c&&c.canvas===WD2_FULL){WD2_NST.call(c,1,0,0,1,0,0);return;}return _ri.apply(this,arguments);};}
