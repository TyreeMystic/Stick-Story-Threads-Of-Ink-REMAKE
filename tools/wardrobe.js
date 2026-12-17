// ===================== v32.2: WARDROBE =====================
// Every bedroom in the house has a wardrobe that dresses THAT character (Blue's room → Blue, and so on).
// Accessories only (head / face / back), each character has their own set, and they show everywhere:
// in levels, in the house and in cutscenes. Settings → Display → "Wardrobe: On / Off (original)".
function wdOn(){return (G.save.set.wardrobe||'on')!=='off';}
const WD_KEY={yellowS:'yellow',yellowF:'yellow',blueF:'blue',green2:'green',gold1:'gold',gold2:'gold'};
function wdKey(id){if(!id)return null;id=String(id);return WD_KEY[id]||id;}
// ---- each character's own accessories ----
const WD_SETS={
 blue:{head:[['headphones','#1c2d8f'],['cap','#0d4fa8'],['beanie','#2a6fd8']],face:[['goggles','#7fd0ff'],['shades','#0a1a3a']],back:[['cape','#123a8a'],['bolt','#7fd0ff']]},
 yellow:{head:[['tophat','#1c2d8f'],['crown','#f0c020'],['cap','#1c2d8f']],face:[['shades','#111'],['round','#1c2d8f']],back:[['cape','#b8141c'],['pack','#c8941a']]},
 pink:{head:[['flower','#ff3a9a'],['catears','#ff6ad0'],['beanie','#ff9ad8']],face:[['hearts','#ff2a8a'],['round','#b0207a']],back:[['wingsS','#ffd0f0'],['pack','#ff6ad0']]},
 green:{head:[['strawhat','#d8b860'],['leaves','#2aa040'],['cap','#0a5a1a']],face:[['goggles','#9aff9a'],['shades','#0a2a10']],back:[['pack','#5a7a2a'],['cape','#0a5a1a']]},
 navy:{head:[['headphones','#9fc0ff'],['beanie','#1c2d8f'],['horns','#2a3a7a']],face:[['visor','#6f86ff'],['shades','#050a20']],back:[['cape','#0a1240'],['bolt','#6f86ff']]},
 gold:{head:[['crown','#ffe28a'],['halo','#ffe28a'],['tophat','#3a2a0a']],face:[['round','#8a6a1a'],['shades','#2a1a00']],back:[['cape','#8a1a1a'],['wingsS','#fff4c0']]},
 orange:{head:[['horns','#c02a0a'],['beanie','#ff7a12'],['cap','#7a2a00']],face:[['visor','#ffd27a'],['shades','#2a0a00']],back:[['cape','#a02a00'],['pack','#ff9a40']]},
 cyan:{head:[['beanie','#e8fbff'],['catears','#3ad8ff'],['halo','#bff4ff']],face:[['goggles','#e8fbff'],['round','#1a7a9a']],back:[['wingsS','#d8f8ff'],['cape','#1a6a8a']]},
 brown:{head:[['strawhat','#c8a060'],['cap','#5a3a1a'],['beanie','#8a5a2a']],face:[['round','#3a2410'],['shades','#1a1008']],back:[['pack','#7a4a1a'],['cape','#4a2a10']]},
 violet:{head:[['flower','#c060ff'],['halo','#e8c8ff'],['catears','#8a40c0']],face:[['round','#5a2a8a'],['hearts','#c060ff']],back:[['wingsS','#e8c8ff'],['cape','#4a1a6a']]},
};
for(const [k,E] of Object.entries({"blue": {"head": [["helmet", "#2a6fd8"], ["antenna", "#7fd0ff"], ["party", "#2a6fd8"]], "face": [["mask", "#0d2f6a"], ["stars", "#7fd0ff"]], "back": [["jetpack", "#3a5a8a"], ["katana", "#d8e8ff"], ["guitar", "#2a6fd8"]]}, "yellow": {"head": [["cowboy", "#8a5a2a"], ["wizard", "#1c2d8f"], ["party", "#f7d21a"]], "face": [["monocle", "#d4a017"], ["eyepatch", "#111"]], "back": [["katana", "#e8e8e8"], ["shield", "#1c2d8f"], ["scarf2", "#d8141c"]]}, "pink": {"head": [["bunny", "#ffd0f0"], ["bigbow", "#ff2a8a"], ["flowercrown", "#ff6ad0"]], "face": [["blush", "#ff6ad0"], ["stars", "#ff9ad8"]], "back": [["guitar", "#ff6ad0"], ["quiver", "#b0207a"], ["scarf2", "#ffd0f0"]]}, "green": {"head": [["cowboy", "#6a4a1a"], ["flowercrown", "#ffe28a"], ["antenna", "#2aa040"]], "face": [["mask", "#0a5a1a"], ["monocle", "#d4a017"]], "back": [["quiver", "#5a3a1a"], ["katana", "#c8ffc8"], ["shield", "#14a032"]]}, "navy": {"head": [["helmet", "#1c2d8f"], ["wizard", "#0a1240"], ["cowboy", "#2a2a4a"]], "face": [["mask", "#0a1240"], ["eyepatch", "#111"]], "back": [["katana", "#9fc0ff"], ["jetpack", "#2a3a7a"], ["scarf2", "#9fc0ff"]]}, "gold": {"head": [["wizard", "#8a1a1a"], ["party", "#ffe28a"], ["flowercrown", "#ffe28a"]], "face": [["monocle", "#ffe28a"], ["stars", "#ffe28a"]], "back": [["shield", "#e8b20a"], ["katana", "#fff4c0"], ["scarf2", "#1c2d8f"]]}, "orange": {"head": [["helmet", "#ff7a12"], ["cowboy", "#7a2a00"], ["party", "#ffd27a"]], "face": [["mask", "#a02a00"], ["eyepatch", "#111"]], "back": [["jetpack", "#c02a0a"], ["guitar", "#ff7a12"], ["katana", "#ffd27a"]]}, "cyan": {"head": [["bunny", "#e8fbff"], ["wizard", "#1a6a8a"], ["flowercrown", "#bff4ff"]], "face": [["stars", "#bff4ff"], ["blush", "#3ad8ff"]], "back": [["shield", "#3ad8ff"], ["quiver", "#1a6a8a"], ["scarf2", "#e8fbff"]]}, "brown": {"head": [["cowboy", "#5a3a1a"], ["helmet", "#8a5a2a"], ["antenna", "#c8a060"]], "face": [["monocle", "#d4a017"], ["mask", "#4a2a10"]], "back": [["guitar", "#8a5a2a"], ["shield", "#7a4a1a"], ["quiver", "#5a3a1a"]]}, "violet": {"head": [["wizard", "#4a1a6a"], ["bunny", "#e8c8ff"], ["bigbow", "#8a40c0"]], "face": [["stars", "#e8c8ff"], ["blush", "#c060ff"]], "back": [["guitar", "#8a40c0"], ["scarf2", "#e8c8ff"], ["quiver", "#4a1a6a"]]}}))for(const sl in E)WD_SETS[k][sl]=WD_SETS[k][sl].concat(E[sl]);
const WD_DEF={head:[['cap'],['beanie'],['tophat'],['cowboy'],['party'],['helmet']],face:[['shades'],['round'],['monocle'],['mask']],back:[['cape'],['pack'],['katana'],['shield']]};
const WD_NAMES={headphones:'Headphones',cap:'Cap',beanie:'Beanie',tophat:'Top hat',crown:'Crown',flower:'Flower',catears:'Cat ears',strawhat:'Straw hat',leaves:'Leaf crown',horns:'Horns',halo:'Halo',
 goggles:'Goggles',shades:'Shades',round:'Round glasses',hearts:'Heart glasses',visor:'Visor',cape:'Cape',pack:'Backpack',wingsS:'Little wings',bolt:'Lightning pin',
 wizard:'Wizard hat',party:'Party hat',bunny:'Bunny ears',bigbow:'Big bow',helmet:'Helmet',antenna:'Antennae',flowercrown:'Flower crown',cowboy:'Cowboy hat',
 monocle:'Monocle',eyepatch:'Eyepatch',mask:'Ninja mask',stars:'Star glasses',blush:'Blush',katana:'Katana',guitar:'Guitar',shield:'Shield',jetpack:'Jetpack',quiver:'Quiver',scarf2:'Second scarf'};
function wdSet(k){const S=WD_SETS[k];if(S)return S;const c=(CHARS[k]&&CHARS[k].color)||(CAST[k]&&CAST[k].color)||'#888';
 return {head:WD_DEF.head.map(a=>[a[0],shade(c,-0.35)]),face:WD_DEF.face.map(a=>[a[0],'#111']),back:WD_DEF.back.map(a=>[a[0],shade(c,-0.3)])};}
function wdWorn(id){if(!wdOn())return null;const k=wdKey(id);const W=G.save.wardrobe;return W&&W[k]||null;}
// ---- drawing ----
function wdItem(slot,k,name){const L=wdSet(k)[slot]||[];return L.find(a=>a[0]===name)||null;}
// what goes behind the body and what goes in front
const WD_BEHIND=new Set(['cape','wingsS','pack','katana','guitar','shield','quiver','jetpack','scarf2tail']);
function wdTick(){return typeof REM_TICK!=='undefined'?REM_TICK:G.t;}
// a little pendulum that reacts to how its anchor moves (and the wind)
function wdSwing(o,key,ax,ay,stiff,damp){const S=o[key]||(o[key]={th:0,om:0,px:ax,py:ay,pvx:0,pvy:0,tk:-1});const tk=wdTick();
 if(S.tk!==tk){let vx=ax-S.px,vy=ay-S.py;if(Math.abs(vx)>40||Math.abs(vy)>40){vx=0;vy=0;S.pvx=0;S.pvy=0;}
  const acx=clamp(vx-S.pvx,-6,6),acy=clamp(vy-S.pvy,-6,6);S.pvx=vx;S.pvy=vy;S.px=ax;S.py=ay;
  const wind=(typeof windOn==='function'&&windOn())?WIND.dir*WIND.now:0;
  S.om+=-(stiff||0.05)*Math.sin(S.th)-acx*0.06+acy*0.01*Math.sin(S.th)+wind*0.01+Math.sin(G.t*0.21+(S.ph||(S.ph=Math.random()*9)))*Math.abs(wind)*0.004;
  S.om*=damp||0.9;S.th=clamp(S.th+S.om,-1.1,1.1);S.tk=tk;}
 return S.th;}
let WD_O=null;
function wdDrawPart(id,r,f,o,vx,alpha,behind){const w=wdWorn(id);if(!w||!r||!r.head)return;const k=wdKey(id);f=f||1;vx=vx||0;o=o||{};const st=o._wdS||(o._wdS={});st._glide=!!o._glide;WD_O=st;
 const s=r.hr/10.5;ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;ctx.lineCap='round';ctx.lineJoin='round';
 try{const b=w.back&&wdItem('back',k,w.back);
  if(behind){if(b&&WD_BEHIND.has(b[0]))wdBack(b[0],wdTone(b[1],k),r,f,s,st,vx);if(b&&b[0]==='scarf2')wdBack('scarf2tail',wdTone(b[1],k),r,f,s,st,vx);}
  else{if(b&&!WD_BEHIND.has(b[0]))wdBack(b[0],wdTone(b[1],k),r,f,s,st,vx);
   const h=w.head&&wdItem('head',k,w.head);if(h)wdHead(h[0],wdTone(h[1],k),r,f,s);
   const fa=w.face&&wdItem('face',k,w.face);if(fa)wdFace(fa[0],fa[0]==='blush'?fa[1]:wdTone(fa[1],k),r,f,s);}}catch(e){}
 ctx.restore();WD_O=null;}
function wdDraw(id,r,f,o,vx,alpha){wdDrawPart(id,r,f,o,vx,alpha,false);}
function wdDrawBehind(id,r,f,o,vx,alpha){wdDrawPart(id,r,f,o,vx,alpha,true);}

function wdTone(col,id){const C=CHARS[id]||CAST[id]||{};const a=hexRGB(col),b=hexRGB(C.color||'#000');if(!a||!b)return col;
 const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);return d<90?shade(col,-0.4):col;}
function wdOut(w){stroke('#111',Math.max(1.5,w));}
function wdHead(n,col,r,f,s){const X=r.head[0],Y=r.head[1],hr=r.hr;ctx.fillStyle=col;
 if(n==='cap'){ctx.beginPath();ctx.arc(X,Y-hr*0.22,hr*1.04,Math.PI,0);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();
  stroke(col,4*s);line(X+f*hr*0.3,Y-hr*0.22,X+f*hr*1.75,Y-hr*0.1);ctx.fillStyle='#fff';circ(X,Y-hr*1.2,1.8*s,true);}
 else if(n==='beanie'){ctx.beginPath();ctx.arc(X,Y-hr*0.15,hr*1.1,Math.PI,0);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();
  ctx.fillStyle=shade(col,-0.2);ctx.fillRect(X-hr*1.12,Y-hr*0.38,hr*2.24,hr*0.42);ctx.fillStyle=shade(col,0.35);circ(X-f*hr*0.15,Y-hr*1.35,hr*0.34,true);}
 else if(n==='tophat'){ctx.save();ctx.translate(X,Y-hr*0.75);ctx.rotate(-f*0.12);ctx.fillRect(-hr*0.72,-hr*1.55,hr*1.44,hr*1.55);wdOut(2*s);ctx.strokeRect(-hr*0.72,-hr*1.55,hr*1.44,hr*1.55);
  ctx.fillStyle='#d8141c';ctx.fillRect(-hr*0.72,-hr*0.5,hr*1.44,hr*0.3);stroke(col,4*s);line(-hr*1.3,0,hr*1.3,0);ctx.restore();}
 else if(n==='crown'){const y=Y-hr*0.85,w=hr*0.95;ctx.beginPath();ctx.moveTo(X-w,y);ctx.lineTo(X-w,y-hr*0.7);ctx.lineTo(X-w*0.5,y-hr*0.35);ctx.lineTo(X,y-hr*0.9);ctx.lineTo(X+w*0.5,y-hr*0.35);ctx.lineTo(X+w,y-hr*0.7);ctx.lineTo(X+w,y);ctx.closePath();ctx.fill();wdOut(1.8*s);ctx.stroke();
  ctx.fillStyle='#d8141c';circ(X,y-hr*0.28,hr*0.16,true);}
 else if(n==='headphones'){stroke(col,3.2*s);ctx.beginPath();ctx.arc(X,Y-hr*0.1,hr*1.18,Math.PI*1.05,Math.PI*1.95);ctx.stroke();
  ctx.fillStyle=col;const ex=X-f*hr*0.15;ctx.beginPath();ctx.ellipse(ex,Y-hr*0.05,hr*0.42,hr*0.55,0,0,Math.PI*2);ctx.fill();wdOut(1.6*s);ctx.stroke();ctx.fillStyle=shade(col,0.4);circ(ex,Y-hr*0.05,hr*0.18,true);}
 else if(n==='flower'){const fx=X-f*hr*0.55,fy=Y-hr*0.85;for(let i=0;i<5;i++){const a=i/5*Math.PI*2+0.3;circ(fx+Math.cos(a)*hr*0.32,fy+Math.sin(a)*hr*0.32,hr*0.26,true);}ctx.fillStyle='#ffe28a';circ(fx,fy,hr*0.2,true);}
 else if(n==='catears'){for(const d of [-1,1]){const bx=X+d*hr*0.55;ctx.beginPath();ctx.moveTo(bx-hr*0.38,Y-hr*0.78);ctx.lineTo(bx+d*hr*0.12,Y-hr*1.6);ctx.lineTo(bx+hr*0.38,Y-hr*0.78);ctx.closePath();ctx.fillStyle=col;ctx.fill();wdOut(1.6*s);ctx.stroke();}}
 else if(n==='strawhat'){ctx.beginPath();ctx.ellipse(X,Y-hr*0.6,hr*2.0,hr*0.42,0,0,Math.PI*2);ctx.fill();wdOut(1.8*s);ctx.stroke();ctx.fillStyle=col;ctx.beginPath();ctx.arc(X,Y-hr*0.65,hr*0.85,Math.PI,0);ctx.fill();ctx.stroke();
  stroke('#b0201a',3*s);line(X-hr*0.85,Y-hr*0.75,X+hr*0.85,Y-hr*0.75);}
 else if(n==='leaves'){for(let i=0;i<6;i++){const a=Math.PI*(1.05+i*0.18);const lx=X+Math.cos(a)*hr*1.05,ly=Y-hr*0.1+Math.sin(a)*hr*1.05;ctx.save();ctx.translate(lx,ly);ctx.rotate(a+Math.PI/2);ctx.fillStyle=i%2?col:shade(col,0.25);ctx.beginPath();ctx.ellipse(0,0,hr*0.22,hr*0.45,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
 else if(n==='horns'){for(const d of [-1,1]){const bx=X+d*hr*0.55;ctx.beginPath();ctx.moveTo(bx-hr*0.25,Y-hr*0.8);ctx.quadraticCurveTo(bx+d*hr*0.2,Y-hr*1.3,bx+d*hr*0.6,Y-hr*1.75);ctx.quadraticCurveTo(bx+d*hr*0.15,Y-hr*1.0,bx+hr*0.25,Y-hr*0.85);ctx.closePath();ctx.fill();wdOut(1.4*s);ctx.stroke();}}
 else if(n==='wizard'){ctx.beginPath();ctx.moveTo(X-hr*1.25,Y-hr*0.6);ctx.quadraticCurveTo(X-f*hr*0.2,Y-hr*1.6,X-f*hr*0.9,Y-hr*2.9);ctx.quadraticCurveTo(X+f*hr*0.5,Y-hr*1.7,X+hr*1.25,Y-hr*0.6);ctx.closePath();ctx.fill();wdOut(1.8*s);ctx.stroke();
  ctx.fillStyle='#ffe28a';const sx=X+f*hr*0.1,sy=Y-hr*1.3;ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?hr*0.12:hr*0.3;ctx.lineTo(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr);}ctx.fill();}
 else if(n==='party'){ctx.save();ctx.translate(X+f*hr*0.25,Y-hr*0.85);ctx.rotate(f*0.25);ctx.beginPath();ctx.moveTo(-hr*0.6,0);ctx.lineTo(0,-hr*1.7);ctx.lineTo(hr*0.6,0);ctx.closePath();ctx.fill();wdOut(1.5*s);ctx.stroke();
  ctx.save();ctx.clip();stroke('#fff',3*s);for(let k=0;k<3;k++)line(-hr,-hr*0.35-k*hr*0.5,hr,-hr*0.65-k*hr*0.5);ctx.restore();ctx.fillStyle='#ffe28a';circ(0,-hr*1.75,hr*0.22,true);ctx.restore();}
 else if(n==='bunny'){const O=WD_O||{};for(const d of [-1,1]){const bx=X+d*hr*0.35-f*hr*0.15,by=Y-hr*0.85;const sw=wdSwing(O,'_bun'+d,bx,by,0.035,0.86);ctx.save();ctx.translate(bx,by);ctx.rotate(d*0.18-f*0.15+sw*0.9);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,-hr*0.85,hr*0.3,hr*0.95,0,0,Math.PI*2);ctx.fill();wdOut(1.5*s);ctx.stroke();
  ctx.fillStyle='#ffc8e0';ctx.beginPath();ctx.ellipse(0,-hr*0.85,hr*0.13,hr*0.65,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
 else if(n==='bigbow'){const bx=X-f*hr*0.2,by=Y-hr*1.05,k=hr*0.95;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx-k*1.2,by-k*0.9,bx-k,by+k*0.5);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+k*1.2,by-k*0.9,bx+k,by+k*0.5);ctx.closePath();ctx.fill();wdOut(1.4*s);
  ctx.fillStyle=shade(col,-0.25);circ(bx,by,k*0.3,true);}
 else if(n==='helmet'){ctx.beginPath();ctx.arc(X,Y-hr*0.1,hr*1.22,Math.PI*0.98,Math.PI*2.02);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();ctx.fillStyle=shade(col,0.3);ctx.fillRect(X-hr*0.12,Y-hr*1.32,hr*0.24,hr*1.2);
  ctx.fillStyle='rgba(20,30,60,0.75)';ctx.beginPath();ctx.moveTo(X+f*hr*0.2,Y-hr*0.3);ctx.lineTo(X+f*hr*1.2,Y-hr*0.3);ctx.lineTo(X+f*hr*1.15,Y+hr*0.3);ctx.lineTo(X+f*hr*0.25,Y+hr*0.25);ctx.closePath();ctx.fill();}
 else if(n==='antenna'){const O=WD_O||{};for(const d of [-1,1]){const bx=X+d*hr*0.3,by=Y-hr*0.9;const sw=wdSwing(O,'_ant'+d,bx,by,0.08,0.85);const a=-Math.PI/2+d*0.3+sw;const ex=bx+Math.cos(a)*hr*1.05,ey2=by+Math.sin(a)*hr*1.05;
  stroke('#222',2*s);ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+d*hr*0.1,by-hr*0.6,ex,ey2);ctx.stroke();ctx.fillStyle=col;circ(ex,ey2,hr*0.24,true);}}
 else if(n==='flowercrown'){for(let i=0;i<7;i++){const a=Math.PI*(1.02+i*0.16);const lx=X+Math.cos(a)*hr*1.02,ly=Y-hr*0.1+Math.sin(a)*hr*1.02;ctx.fillStyle=i%2?col:'#fff6a0';circ(lx,ly,hr*0.26,true);ctx.fillStyle='#ffe28a';circ(lx,ly,hr*0.09,true);}}
 else if(n==='cowboy'){ctx.beginPath();ctx.moveTo(X-hr*2.0,Y-hr*0.55);ctx.quadraticCurveTo(X,Y-hr*0.2,X+hr*2.0,Y-hr*0.55);ctx.quadraticCurveTo(X,Y-hr*0.75,X-hr*2.0,Y-hr*0.55);ctx.fill();wdOut(1.6*s);ctx.stroke();ctx.fillStyle=col;
  ctx.beginPath();ctx.moveTo(X-hr*0.9,Y-hr*0.62);ctx.quadraticCurveTo(X-hr*1.0,Y-hr*1.7,X-hr*0.3,Y-hr*1.5);ctx.quadraticCurveTo(X,Y-hr*1.3,X+hr*0.3,Y-hr*1.5);ctx.quadraticCurveTo(X+hr*1.0,Y-hr*1.7,X+hr*0.9,Y-hr*0.62);ctx.closePath();ctx.fill();ctx.stroke();stroke('#3a2410',3*s);line(X-hr*0.9,Y-hr*0.75,X+hr*0.9,Y-hr*0.75);}
 else if(n==='halo'){const y=Y-hr*1.55+Math.sin(G.t*0.06)*1.5*s;glowDot(X,y,hr*1.6,'rgba(255,240,180,0.35)');stroke(col,3*s);ctx.beginPath();ctx.ellipse(X,y,hr*0.9,hr*0.28,0,0,Math.PI*2);ctx.stroke();}}
function wdFace(n,col,r,f,s){const X=r.head[0],Y=r.head[1],hr=r.hr,ey=Y-hr*0.08;
 if(n==='shades'){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X+f*hr*0.05,ey-hr*0.2);ctx.lineTo(X+f*hr*1.08,ey-hr*0.2);ctx.lineTo(X+f*hr*0.95,ey+hr*0.25);ctx.lineTo(X+f*hr*0.2,ey+hr*0.25);ctx.closePath();ctx.fill();
  stroke(col,2*s);line(X+f*hr*0.05,ey-hr*0.15,X-f*hr*0.95,ey-hr*0.2);ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillRect(Math.min(X+f*hr*0.4,X+f*hr*0.55),ey-hr*0.12,hr*0.15,hr*0.1);}
 else if(n==='round'||n==='hearts'){const lx=X+f*hr*0.62;if(n==='round'){stroke(col,2*s);ctx.fillStyle='rgba(255,255,255,0.25)';circ(lx,ey,hr*0.36,true);circ(lx,ey,hr*0.36);}
  else{ctx.fillStyle=col;ctx.beginPath();const k=hr*0.42;ctx.moveTo(lx,ey+k*0.8);ctx.bezierCurveTo(lx-k*1.3,ey-k*0.1,lx-k*0.6,ey-k*1.1,lx,ey-k*0.35);ctx.bezierCurveTo(lx+k*0.6,ey-k*1.1,lx+k*1.3,ey-k*0.1,lx,ey+k*0.8);ctx.fill();stroke(col,2*s);}
  line(lx-f*hr*0.36,ey-hr*0.05,X-f*hr*0.95,ey-hr*0.2);}
 else if(n==='goggles'){stroke('#222',3*s);line(X-f*hr*1.02,Y-hr*0.55,X+f*hr*0.4,Y-hr*0.6);ctx.fillStyle=col;const gx=X+f*hr*0.62,gy=Y-hr*0.62;ctx.beginPath();ctx.ellipse(gx,gy,hr*0.4,hr*0.32,0,0,Math.PI*2);ctx.fill();wdOut(2.2*s);ctx.stroke();ctx.fillStyle='rgba(255,255,255,0.7)';circ(gx+f*hr*0.1,gy-hr*0.1,hr*0.1,true);}
 else if(n==='monocle'){const lx=X+f*hr*0.6;stroke('#d4a017',2*s);ctx.fillStyle='rgba(255,255,255,0.3)';circ(lx,ey,hr*0.34,true);circ(lx,ey,hr*0.34);const sw=wdSwing(WD_O||{},'_mon',lx,ey+hr*0.34,0.05,0.9);
  stroke('#d4a017',1.2*s);const cx2=lx+Math.sin(sw)*hr*1.2,cy2=ey+hr*0.34+Math.cos(sw)*hr*1.6;ctx.beginPath();ctx.moveTo(lx,ey+hr*0.34);ctx.quadraticCurveTo(cx2,cy2,X-f*hr*0.3,Y+hr*1.7);ctx.stroke();}
 else if(n==='eyepatch'){stroke('#111',2*s);line(X-f*hr*1.0,Y-hr*0.6,X+f*hr*0.95,ey+hr*0.25);ctx.fillStyle='#111';ctx.beginPath();ctx.ellipse(X+f*hr*0.62,ey,hr*0.3,hr*0.26,0,0,Math.PI*2);ctx.fill();}
 else if(n==='mask'){// a cloth mask over the lower half of the face, kept inside the head
  const rr=hr+(r.lw||7*s)*0.55;ctx.save();ctx.beginPath();ctx.arc(X,Y,rr,0,TAU);ctx.clip();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X-rr,Y+hr*0.02);ctx.quadraticCurveTo(X+f*hr*0.2,Y-hr*0.08,X+rr,Y+hr*0.06);ctx.lineTo(X+rr,Y+rr);ctx.lineTo(X-rr,Y+rr);ctx.closePath();ctx.fill();
  stroke('rgba(0,0,0,0.35)',1.2*s);ctx.beginPath();ctx.moveTo(X-rr,Y+hr*0.02);ctx.quadraticCurveTo(X+f*hr*0.2,Y-hr*0.08,X+rr,Y+hr*0.06);ctx.stroke();ctx.restore();
  const tx=X-f*hr*0.95,ty=Y+hr*0.1;const sw=wdSwing(WD_O||{},'_mtie',tx,ty,0.08,0.86);stroke(col,3*s);line(tx,ty,tx-f*hr*0.6+Math.sin(sw)*hr*0.5,ty+hr*0.3+Math.cos(sw)*hr*0.2);line(tx,ty,tx-f*hr*0.5+Math.sin(sw)*hr*0.4,ty+hr*0.6);}
 else if(n==='stars'){const lx=X+f*hr*0.62;ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?hr*0.2:hr*0.46;ctx.lineTo(lx+Math.cos(a)*rr,ey+Math.sin(a)*rr);}ctx.closePath();ctx.fill();wdOut(1.2*s);ctx.stroke();stroke('#111',1.6*s);line(lx-f*hr*0.4,ey-hr*0.1,X-f*hr*0.95,ey-hr*0.2);}
 else if(n==='blush'){ctx.fillStyle='rgba(220,30,90,0.75)';ctx.beginPath();ctx.ellipse(X+f*hr*0.55,Y+hr*0.38,hr*0.3,hr*0.16,0,0,Math.PI*2);ctx.fill();}
 else if(n==='visor'){ctx.fillStyle=col;ctx.globalAlpha*=0.85;ctx.beginPath();ctx.moveTo(X-f*hr*0.2,ey-hr*0.3);ctx.lineTo(X+f*hr*1.12,ey-hr*0.22);ctx.lineTo(X+f*hr*1.0,ey+hr*0.22);ctx.lineTo(X-f*hr*0.2,ey+hr*0.18);ctx.closePath();ctx.fill();ctx.globalAlpha/=0.85;wdOut(1.5*s);ctx.stroke();}}
function wdBack(n,col,r,f,s,o,vx){const nx=r.neck[0],ny=r.neck[1],hx=r.hip[0],hy=r.hip[1];
 const bodyA=Math.atan2(hx-nx,hy-ny);                                   // lean of the spine
 const along=(u,off)=>[nx+(hx-nx)*u-f*off*s,ny+(hy-ny)*u];               // a point on the back, u=0 neck .. 1 hip
 if(n==='cape'){// a heavy cloth cape: wide, hangs from both shoulders, sways slowly (a scarf is light and flaps — this doesn't)
  const N=7,seg=6.3*s,L1=accRope(o,'_wcL',N,seg),L2=accRope(o,'_wcR',N,seg);
  const ax1=nx-f*3*s,ay1=ny+1*s,ax2=nx+f*3*s,ay2=ny+5*s;
  const gl=o&&o._glide;L1.update(ax1,ay1,gl?-f*2.6:-vx*0.12-f*0.05);L2.update(ax2,ay2,gl?-f*2.4:-vx*0.12-f*0.05);
  const A=L1.p,B=L2.p;if(!A||A.length<2||!B||B.length<2)return;
  // weight: every frame the cloth is pulled back toward hanging straight down the back
  const lean=Math.atan2(hx-nx,hy-ny);
  for(let i=1;i<N;i++){const u=i/(N-1);for(const [P,x0,y0] of [[A,ax1,ay1],[B,ax2,ay2]]){const tx=x0+Math.sin(lean)*i*seg-f*u*5*s,ty=y0+Math.cos(lean)*i*seg;if(!gl){const wk=(typeof windOn==='function'&&windOn()&&typeof WIND!=='undefined')?WIND.dir*WIND.now:0;P[i].x+=(tx-P[i].x)*0.05+(wk*7+Math.sin(G.t*0.07+i*0.8+(P===B?1.3:0))*1.6-vx*0.5)*u*s*0.6;P[i].y+=(ty-P[i].y)*0.06-Math.abs(wk)*u*1.2*s+Math.sin(G.t*0.09+i)*0.4*u*s;}else{P[i].y+=(y0-2*s-P[i].y)*0.12;}}}
  // keep it wide: the two edges spread apart toward the hem
  for(let i=1;i<N;i++){const u=i/(N-1),want=(gl?(10+u*26):(7+u*17))*s;if(gl){B[i].x=A[i].x+f*u*4*s;B[i].y=A[i].y+want*(0.8+0.2*Math.sin(G.t*0.3+i));continue;}const dx=B[i].x-A[i].x,dy=B[i].y-A[i].y,d=Math.hypot(dx,dy)||1;if(d<want){const m=(want-d)/2;A[i].x-=dx/d*m;A[i].y-=dy/d*m;B[i].x+=dx/d*m;B[i].y+=dy/d*m;}}
  const last=N-1,hemA=A[last],hemB=B[last];
  const path=()=>{ctx.beginPath();ctx.moveTo(A[0].x,A[0].y);for(let i=1;i<N;i++){const p0=A[i-1],p1=A[i];ctx.quadraticCurveTo(p0.x,p0.y,(p0.x+p1.x)/2,(p0.y+p1.y)/2);}ctx.lineTo(hemA.x,hemA.y);
   // wavy hem between the two bottom corners
   const hm=4;for(let k=1;k<=hm;k++){const u=k/hm,x=lerp(hemA.x,hemB.x,u),y=lerp(hemA.y,hemB.y,u)+(k%2?4:-1)*s+Math.sin(G.t*0.08+k)*1.2*s;ctx.lineTo(x,y);}
   for(let i=N-2;i>=0;i--){const p0=B[i+1],p1=B[i];ctx.quadraticCurveTo(p0.x,p0.y,(p0.x+p1.x)/2,(p0.y+p1.y)/2);}ctx.lineTo(B[0].x,B[0].y);ctx.closePath();};
  // inside of the cape (darker) then the outside, so it reads as thick cloth
  const gx=ctx.createLinearGradient(A[0].x,A[0].y,(hemA.x+hemB.x)/2,(hemA.y+hemB.y)/2);gx.addColorStop(0,shade(col,-0.1));gx.addColorStop(1,shade(col,-0.35));
  path();ctx.fillStyle=gx;ctx.fill();stroke(shade(col,-0.55),1.8*s);ctx.stroke();
  ctx.save();path();ctx.clip();stroke(shade(col,-0.45),2*s);ctx.globalAlpha*=0.7;
  for(const u of [0.33,0.66]){ctx.beginPath();for(let i=1;i<N;i++){const x=lerp(A[i].x,B[i].x,u),y=lerp(A[i].y,B[i].y,u);i===1?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}   // long folds
  ctx.restore();
  // collar over the shoulders + clasp
  stroke(shade(col,-0.2),5*s);line(ax1,ay1,ax2,ay2);ctx.fillStyle='#d4a017';circ(nx+f*2*s,ny+3*s,2.6*s,true);stroke('#6a4a0a',1*s);circ(nx+f*2*s,ny+3*s,2.6*s);}
 else if(n==='wingsS'){const fl=Math.sin(G.t*0.25)*0.25+wdSwing(o,'_wing',nx,ny,0.06,0.88)*0.6;ctx.fillStyle=col;wdOut(1.5*s);for(const d of [0,1]){const p=along(0.18,5),bx=p[0],by=p[1];ctx.beginPath();ctx.moveTo(bx,by);const a=-Math.PI/2-f*(0.9+d*0.35+fl);
   ctx.quadraticCurveTo(bx+Math.cos(a)*30*s,by+Math.sin(a)*30*s,bx+Math.cos(a+f*0.6)*34*s,by+Math.sin(a+f*0.6)*34*s);ctx.quadraticCurveTo(bx-f*12*s,by+6*s,bx,by);ctx.fill();ctx.stroke();}}
 else if(n==='pack'){const p=along(0.42,10),sw=wdSwing(o,'_pk',p[0],p[1],0.12,0.85)*0.35;ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(bodyA*-1+sw);ctx.fillStyle=col;ctx.beginPath();ctx.roundRect?ctx.roundRect(-8*s,-13*s,16*s,26*s,5*s):ctx.rect(-8*s,-13*s,16*s,26*s);ctx.fill();wdOut(2*s);ctx.stroke();
  ctx.fillStyle=shade(col,-0.2);ctx.fillRect(-6*s,-2*s,12*s,9*s);ctx.restore();stroke(shade(col,-0.35),2.5*s);line(p[0]+f*5*s,p[1]-10*s,nx+f*2*s,ny+4*s);}
 else if(n==='katana'){const p=along(0.4,4),sw=wdSwing(o,'_kat',p[0],p[1],0.14,0.84)*0.25;const a=(f>0?-2.25:-0.89)+sw;const dx=Math.cos(a),dy=Math.sin(a),bx=p[0],by=p[1];
  stroke('#111',5.5*s);line(bx-dx*28*s,by-dy*28*s,bx+dx*30*s,by+dy*30*s);stroke('#2a2a32',4*s);line(bx-dx*27*s,by-dy*27*s,bx+dx*14*s,by+dy*14*s);    // the sheath
  stroke('#d4a017',4*s);line(bx+dx*14*s-dy*5*s,by+dy*14*s+dx*5*s,bx+dx*14*s+dy*5*s,by+dy*14*s-dx*5*s);stroke(col,3.4*s);line(bx+dx*16*s,by+dy*16*s,bx+dx*30*s,by+dy*30*s);  // guard + wrapped grip
  stroke('#3a2410',2*s);line(nx+f*3*s,ny+3*s,hx-f*4*s,hy-6*s);}                                     // strap across the chest
 else if(n==='guitar'){const p=along(0.55,12),sw=wdSwing(o,'_gt',p[0],p[1],0.1,0.86)*0.3;ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(-f*0.5+sw);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,6*s,9*s,11*s,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(0,-6*s,7*s,8*s,0,0,Math.PI*2);ctx.fill();wdOut(1.5*s);
  ctx.fillStyle='#111';circ(0,0,2.5*s,true);ctx.fillStyle='#3a2410';ctx.fillRect(-1.6*s,-34*s,3.2*s,26*s);ctx.fillRect(-3*s,-38*s,6*s,6*s);ctx.restore();stroke('#3a2410',2*s);line(nx+f*3*s,ny+3*s,hx-f*4*s,hy-4*s);}
 else if(n==='shield'){const p=along(0.42,11),sw=wdSwing(o,'_sh',p[0],p[1],0.14,0.85)*0.2;ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(-bodyA+sw);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-11*s,-13*s);ctx.lineTo(11*s,-13*s);ctx.lineTo(10*s,4*s);ctx.lineTo(0,15*s);ctx.lineTo(-10*s,4*s);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillRect(-2*s,-9*s,4*s,18*s);ctx.fillRect(-7*s,-3*s,14*s,4*s);ctx.restore();}
 else if(n==='jetpack'){const p=along(0.4,11),bx=p[0],by=p[1];ctx.fillStyle=col;for(const d of [-3.5,3.5]){ctx.fillRect(bx+d*s-3.5*s,by-11*s,7*s,22*s);}wdOut(1.5*s);ctx.strokeRect(bx-7*s,by-11*s,14*s,22*s);
  const fl=0.7+Math.random()*0.5;ctx.fillStyle='rgba(255,170,40,0.9)';for(const d of [-3.5,3.5]){ctx.beginPath();ctx.moveTo(bx+d*s-3*s,by+11*s);ctx.lineTo(bx+d*s,by+(11+10*fl)*s);ctx.lineTo(bx+d*s+3*s,by+11*s);ctx.fill();}}
 else if(n==='quiver'){const p=along(0.38,10),sw=wdSwing(o,'_qv',p[0],p[1],0.12,0.85)*0.3;ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(-f*0.35+sw);ctx.fillStyle=col;ctx.fillRect(-5*s,-12*s,10*s,26*s);wdOut(1.5*s);ctx.strokeRect(-5*s,-12*s,10*s,26*s);
  for(const d of [-2.5,0,2.5]){stroke('#3a2410',1.5*s);line(d*s,-12*s,d*s,-22*s);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(d*s,-22*s);ctx.lineTo(d*s-2.5*s,-18*s);ctx.lineTo(d*s+2.5*s,-18*s);ctx.fill();}ctx.restore();stroke('#3a2410',2*s);line(nx+f*3*s,ny+3*s,hx-f*4*s,hy-6*s);}
 else if(n==='scarf2tail'){const t=accRope(o,'_wds2',7,6.5*s);t.update(nx-f*6*s,ny+7*s,-vx*0.3-f*0.4);ribbon(t.p,6.5*s,3*s,col);}           // the tail comes off the back of the wrap
 else if(n==='scarf2'){ctx.save();ctx.lineCap='round';stroke(col,7.5*s);line(nx-f*7*s,ny+7*s,nx+f*6*s,ny+5*s);stroke(shade(col,-0.2),2*s);line(nx-f*5*s,ny+8.5*s,nx+f*5*s,ny+6.5*s);ctx.restore();}   // wrapped round the neck, in front
 else if(n==='bolt'){const bx=(nx*0.7+hx*0.3)+f*2*s,by=ny*0.7+hy*0.3;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(bx+2*s,by-8*s);ctx.lineTo(bx-4*s,by+1*s);ctx.lineTo(bx,by+1*s);ctx.lineTo(bx-2*s,by+8*s);ctx.lineTo(bx+4*s,by-1*s);ctx.lineTo(bx,by-1*s);ctx.closePath();ctx.fill();wdOut(1*s);ctx.stroke();}}
// ---- hooks: everything on the BACK is drawn behind the body, the rest in front ----
// Green's pole goes behind too (it used to be drawn over him in the house and in cutscenes).
function wdPoleOf(id){const C=CHARS[id]||{},K=CAST[id]||{};return !!(C.pole||K.pole);}
function wdWithoutPole(id,fn){const C=CHARS[id],K=CAST[id];const a=C&&C.pole,b=K&&K.pole;if(C)C.pole=false;if(K)K.pole=false;try{return fn();}finally{if(C)C.pole=a;if(K)K.pole=b;}}
// levels: the player (Green's own pole is already drawn behind him there)
{const _pd=Player.prototype.draw;Player.prototype.draw=function(){const me=this;const E=(wdOn()&&wdWorn(this.ch))?behindPush({x:this.cx,minA:0.95,fn:(r)=>wdDrawBehind(me.ch,r,r._f||me.facing,me,me.vx)}):null;
  try{return _pd.apply(this,arguments);}finally{behindDrop(E);}};}
{const _dc=drawCharAcc;drawCharAcc=function(o,r,f,vx){const out=_dc.apply(this,arguments);if(o&&o.ch)wdDraw(o.ch,r,f,o,vx);return out;};}
// the house: the person you walk as
{const _dh=drawHub;drawHub=function(){const h=G.hub;if(!h||h.wd)return _dh.apply(this,arguments);const id=h.lead,O=(h.O._p=h.O._p||{}),pole=wdPoleOf(id)&&poleBehindOn();
  const E=behindPush((wdWorn(id)||pole)?{x:h.x,minA:0.9,fn:(r)=>{if(pole)accBackPole(r,h.facing,1.15);wdDrawBehind(id,r,h.facing,O,h.vx);}}:null);
  try{return pole?wdWithoutPole(id,()=>_dh.apply(this,arguments)):_dh.apply(this,arguments);}finally{behindDrop(E);}};}
// the house: everyone standing around
{const _dn=drawNPC;drawNPC=function(c,O){const pole=wdPoleOf(c.id)&&poleBehindOn();const cap={r:null};
  const E=behindPush((wdWorn(c.id)||pole)?{x:c.x,minA:0.9,fn:(r)=>{if(pole)accBackPole(r,c.facing||-1,1.15);wdDrawBehind(c.id,r,c.facing||-1,c,0);}}:null);
  WD_CAP={x:c.x,r:null,minA:0.9};const cp=WD_CAP;
  try{return pole?wdWithoutPole(c.id,()=>_dn.apply(this,arguments)):_dn.apply(this,arguments);}finally{behindDrop(E);WD_CAP=null;if(cp.r){ctx.save();ctx.setTransform(cp.m);wdDraw(c.id,cp.r,c.facing||-1,c,0);ctx.restore();}}};}
// cutscenes
{const _da=drawActor2;drawActor2=function(c,a){if(a.scrib||a.horse)return _da.apply(this,arguments);const pole=(a.pole||wdPoleOf(a.id))&&poleBehindOn();const worn=a.id&&wdWorn(a.id);
  const vx=a.walk||a.dashTo?a.facing*3:0;
  const E=behindPush((worn||pole)?{x:a.x,minA:Math.max(0.02,(a.alpha==null?1:a.alpha)-0.01),fn:(r)=>{ctx.save();ctx.globalAlpha=a.alpha==null?1:a.alpha;if(pole)accBackPole(r,a.facing,a.scale||1);if(worn)wdDrawBehind(a.id,r,a.facing,a,vx,1);ctx.restore();}}:null);
  WD_CAP={x:a.x,r:null,minA:Math.max(0.02,(a.alpha==null?1:a.alpha)-0.01)};const cp=WD_CAP;const sv=a.pole;if(pole)a.pole=false;
  try{return pole?wdWithoutPole(a.id,()=>_da.apply(this,arguments)):_da.apply(this,arguments);}finally{a.pole=sv;behindDrop(E);WD_CAP=null;if(cp.r&&worn){ctx.save();ctx.setTransform(cp.m);wdDraw(a.id,cp.r,a.facing,a,vx,a.alpha);ctx.restore();}}};}
let WD_CAP=null;
{const _ds=drawStick;drawStick=function(o){const r=_ds.apply(this,arguments);const C=WD_CAP;if(C&&!C.r&&o&&Math.abs(o.x-C.x)<0.5&&(o.alpha==null||o.alpha>=C.minA)){C.r=r;C.m=ctx.getTransform();}return r;};}
function poleBehindOn(){return (G.save.set.poleBehind||'new')!=='old';}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'Behind him',old:'In front (old)'};
  const cyc=()=>{s.poleBehind=(s.poleBehind||'new')==='new'?'old':'new';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:"Green's pole",label:"Green's pole: "+N[s.poleBehind||'new'],value:N[s.poleBehind||'new'],adj:cyc,act:cyc,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS["Green's pole"]="Where Green's pole sits on his back in the house and in cutscenes.";
  return out;};}
// ---- a wardrobe in every bedroom ----
function wdRoomOwner(){const h=G.hub;if(!h)return null;const m=/^rm_(.+)$/.exec(h.room||'');if(!m)return null;const k=wdKey(m[1].replace(/\d+$/,''));return (CHARS[k]||CAST[k])?k:null;}
function wdSpot(R){const xs=R.doors.map(d=>d.x);const big=['bed','desk','shelf','couch','tv','table','dresser','closet','piano','counter','fridge'];
 const px=(R.props||[]).filter(o=>big.includes(o[0])).map(o=>o[1]);const ok=(x,g)=>xs.every(d=>Math.abs(d-x)>=150)&&px.every(q=>Math.abs(q-x)>=g);
 const order=[];for(let x=R.w-170;x>=170;x-=10)order.push(x);for(const g of [130,90,0])for(const x of order)if(ok(x,g))return x;return null;}
{const _rr=hubRoom;hubRoom=function(){const R=_rr.apply(this,arguments);const who=wdRoomOwner();
  if(!R||!R.doors||!wdOn()||!who||R.doors.some(d=>d.to==='wardrobe'))return R;
  if(R._wdX===undefined)R._wdX=wdSpot(R);if(R._wdX==null)return R;
  return Object.assign({},R,{doors:R.doors.concat([{x:R._wdX,to:'wardrobe',who,toX:R._wdX}])});};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(d.to!=='wardrobe')return _dd.apply(this,arguments);
  const x=d.x,C=CHARS[d.who]||CAST[d.who]||{},acc=C.color||'#8a5a32';ctx.save();
  ctx.fillStyle='#6a4426';ctx.fillRect(x-62,base-210,124,210);stroke('#16110c',5);ctx.strokeRect(x-62,base-210,124,210);
  ctx.fillStyle='#7a5230';ctx.fillRect(x-56,base-198,54,186);ctx.fillRect(x+2,base-198,54,186);stroke('#16110c',3);ctx.strokeRect(x-56,base-198,54,186);ctx.strokeRect(x+2,base-198,54,186);
  ctx.fillStyle='#d4a017';circ(x-8,base-110,4,true);circ(x+8,base-110,4,true);
  ctx.fillStyle='#4a2e18';ctx.fillRect(x-70,base-222,140,14);stroke('#16110c',3);ctx.strokeRect(x-70,base-222,140,14);
  ctx.fillStyle=acc;ctx.fillRect(x-58,base-208,116,8);                                   // a strip in their colour
  ctx.fillStyle='#f4f0e4';ctx.fillRect(x-58,base-256,116,24);stroke('#16110c',2);ctx.strokeRect(x-58,base-256,116,24);text('ACCESSORIES',x,base-239,12,'#111','center',FONT,'900');
  if(near){ctx.globalAlpha=0.6+0.3*Math.sin(G.t*0.2);stroke('#fff',3);ctx.strokeRect(x-66,base-214,132,218);}ctx.restore();};}
// the prompt says "Wardrobe" instead of "Enter"
{const _dh=drawHub;drawHub=function(){const nr=G.hub&&!G.hub.wd?hubNear():null;if(!(nr&&nr.kind==='door'&&nr.d.to==='wardrobe'))return _dh.apply(this,arguments);
  const _t=text;text=function(s){if(typeof s==='string'&&/\] Enter$/.test(s))arguments[0]=s.replace(/Enter$/,'Wardrobe');return _t.apply(this,arguments);};
  try{return _dh.apply(this,arguments);}finally{text=_t;}};}
// ---- the wardrobe screen ----
const WD_SLOTS=['head','face','back'];
function wdRows(){return (typeof wpOn==='function'&&wpOn())?['head','face','back','weapon']:WD_SLOTS;}
function wdOpts(k,slot){if(slot==='weapon')return [null].concat(Object.keys(WP).filter(id=>!(id==='staff'&&k==='green')));return [null].concat((wdSet(k)[slot]||[]).map(a=>a[0]));}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.wd){const W=h.wd,k=W.who;const S=G.save.wardrobe||(G.save.wardrobe={});const cur=S[k]||(S[k]={});const RW=wdRows(),n=RW.length+1;G.t++;
   if(pressed('up')){W.row=(W.row-1+n)%n;SFX.blip();}if(pressed('down')){W.row=(W.row+1)%n;SFX.blip();}
   const slot=RW[W.row];if(slot&&(pressed('left')||pressed('right'))){const o=wdOpts(k,slot);const i=o.indexOf(cur[slot]||null);cur[slot]=o[(i+(pressed('left')?-1:1)+o.length)%o.length];SFX.select();saveGame();}
   if(pressed('back')||pressed('pause')||((pressed('confirm')||pressed('attack')||pressed('jump'))&&W.row===RW.length)){h.wd=null;saveGame();SFX.select();}
   else if(slot&&(pressed('confirm')||pressed('attack'))){const o=wdOpts(k,slot);const i=o.indexOf(cur[slot]||null);cur[slot]=o[(i+1)%o.length];SFX.select();saveGame();}
   return;}
  if(h&&!h.say&&!h.menu&&!(h.fade>0)&&wdOn()){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.to==='wardrobe'&&(pressed('up')||pressed('confirm')||pressed('attack'))){h.wd={who:nr.d.who,row:0,O:{}};SFX.select();return;}}
  return _uh.apply(this,arguments);};}
{const _dh=drawHub;drawHub=function(){const out=_dh.apply(this,arguments);const h=G.hub;if(!h||!h.wd)return out;const W=h.wd,k=W.who,cur=(G.save.wardrobe||{})[k]||{};
  const C=CHARS[k]||{},K=CAST[k]||{},col=C.color||K.color||'#fff',name=C.name||K.name||k;
  ctx.save();ctx.fillStyle='rgba(0,0,0,0.72)';ctx.fillRect(0,0,W_(),H);
  // the character, big, wearing it
  const px=W_()*0.3,py=H*0.78;ctx.fillStyle='rgba(255,255,255,0.06)';ctx.beginPath();ctx.ellipse(px,py+6,150,24,0,0,Math.PI*2);ctx.fill();
  const PK=3.2/1.15;const _prev=()=>{ctx.save();ctx.translate(px,py);ctx.scale(PK,PK);ctx.translate(-px,-py);try{  // drawn at in-game size, then enlarged: gear looks exactly like it will in the game
  const E=behindPush({x:px,minA:0.5,fn:(rb)=>{if(wdPoleOf(k))accBackPole(rb,1,1.15);wdDrawBehind(k,rb,1,W.O,0);}});
  const r=wdWithoutPole(k,()=>drawStick({x:px,y:py,pose:idlePose(G.t),facing:1,color:col,scale:1.15,seed:3,outline:K.outline}));behindDrop(E);
  try{W.O.ch=CHARS[k]?k:null;if(W.O.ch)wdWithoutPole(k,()=>_wdBase(W.O,r,1,0));else if(K.scarfC)accScarf(W.O,r,1,K.scarfC,0,true,1.15);}catch(e){}
  wdDraw(k,r,1,W.O,0);
  }finally{ctx.restore();}};if(typeof wd2Styled==='function')wd2Styled(k,()=>wd2Without(k,_prev));else _prev();
  // the choices
  const x0=W_()*0.56;brushText(name.toUpperCase()+"'S WARDROBE",x0,150,44,col,'left','#000');
  const rows=wdRows().concat(['done']);const RH=52,VIS=8;const top=Math.max(0,Math.min(W.row-4,rows.length-VIS));
  if(top>0)text('▲',x0+250,196,16,'#888','center',FONT,'900');if(top+VIS<rows.length)text('▼',x0+250,215+VIS*RH,16,'#888','center',FONT,'900');
  rows.slice(top,top+VIS).forEach((sl,ii)=>{const i=top+ii,y=228+ii*RH,on=i===W.row;
   if(on){ctx.fillStyle='rgba(255,255,255,0.12)';ctx.fillRect(x0-20,y-24,560,48);ctx.fillStyle=col;ctx.fillRect(x0-20,y-24,6,48);}
   if(sl==='done'){text('Done',x0,y,24,on?'#fff':'#aaa','left',FONT,'900');return;}
   const v=cur[sl]||null;const lock=sl==='weapon'&&v&&!wpUnlocked(v);const lab=(typeof wd2Label==='function'?wd2Label(k,sl,v):(v||'None'))+(lock?'  (locked)':'');
   const nm={jump:'JUMP FX',style:'ART STYLE',anim:'ANIMATION'}[sl]||sl.toUpperCase();text(nm,x0,y,15,'#999','left',FONT,'900');
   text((on?'◀  ':'')+lab+(on?'  ▶':''),x0+130,y,22,v?(lock?'#aa9':'#fff'):'#888','left',FONT,'900');
   const o=wdOpts(k,sl),ci=o.indexOf(v);if(on)o.forEach((_,j)=>{ctx.fillStyle=j===ci?col:'rgba(255,255,255,0.25)';circ(x0+130+j*13,y+18,3.5,true);});});
  // details for the highlighted row
  const sl=rows[W.row],v=cur[sl]||null,yy=228+VIS*RH+8;
  if(sl==='weapon'&&v){const q=WP[v].need(),lock=!wpUnlocked(v);ctx.fillStyle='rgba(255,255,255,0.07)';ctx.fillRect(x0-20,yy-22,560,lock?86:60);
   text('+ '+WP[v].up,x0,yy,16,'#9aff9a','left',FONT,'900');text('– '+WP[v].down,x0,yy+24,16,'#ff9a9a','left',FONT,'900');
   if(lock)text('Locked: '+q.what+'  ('+Math.min(q.have,q.need)+'/'+q.need+')',x0,yy+50,15,'#ffe28a','left',FONT,'700');}
  else if(v&&typeof WD2_DESC!=='undefined'&&WD2_DESC[v])text(WD2_DESC[v],x0,yy,16,'#ccc','left',FONT,'700');
  else if(sl&&sl!=='done'&&!v&&typeof wd2OrigK==='function'&&wd2OrigK(k,sl))text("What "+name+" normally wears. Pick something to replace it.",x0,yy,15,'#aaa','left',FONT,'700');
  text('['+keyName('left')+'/'+keyName('right')+'] change   ['+keyName('up')+'/'+keyName('down')+'] move   ['+keyName('back')+'] done',x0,H-26,15,'#999','left',FONT,'700');
  ctx.restore();return out;};}
function W_(){return W;}
const _wdBase=(o,r,f,vx)=>{o.band=o.band||new Rope(5,7);o.scarf=o.scarf||new Rope((CHARS[o.ch]||{}).scarfLen||7,7);const w=G.save.wardrobe,k=wdKey(o.ch);const sv=w&&w[k];if(w)w[k]=null;try{drawCharAcc(o,r,f,vx);}finally{if(w)w[k]=sv;}};
// Settings → Display
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off (original)'};
  const cyc=()=>{s.wardrobe=(s.wardrobe||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Wardrobe',label:'Wardrobe: '+N[s.wardrobe||'on'],value:N[s.wardrobe||'on'],adj:cyc,act:cyc,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Wardrobe']="A wardrobe in each bedroom dresses that character. Off hides the wardrobes and everyone's accessories.";
  return out;};}
