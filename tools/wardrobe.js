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
function wdDraw(id,r,f,o,vx,alpha){const w=wdWorn(id);if(!w||!r||!r.head)return;const k=wdKey(id);f=f||1;vx=vx||0;o=o||{};
 const s=r.hr/10.5;ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;ctx.lineCap='round';ctx.lineJoin='round';
 try{const b=w.back&&wdItem('back',k,w.back);if(b)wdBack(b[0],wdTone(b[1],k),r,f,s,o,vx);
  const h=w.head&&wdItem('head',k,w.head);if(h)wdHead(h[0],wdTone(h[1],k),r,f,s);
  const fa=w.face&&wdItem('face',k,w.face);if(fa)wdFace(fa[0],fa[0]==='blush'?fa[1]:wdTone(fa[1],k),r,f,s);}catch(e){}
 ctx.restore();}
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
 else if(n==='bunny'){for(const d of [-1,1]){const bx=X+d*hr*0.35-f*hr*0.15;ctx.save();ctx.translate(bx,Y-hr*0.85);ctx.rotate(d*0.18-f*0.15);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,-hr*0.85,hr*0.3,hr*0.95,0,0,Math.PI*2);ctx.fill();wdOut(1.5*s);ctx.stroke();
  ctx.fillStyle='#ffc8e0';ctx.beginPath();ctx.ellipse(0,-hr*0.85,hr*0.13,hr*0.65,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
 else if(n==='bigbow'){const bx=X-f*hr*0.2,by=Y-hr*1.05,k=hr*0.95;ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx-k*1.2,by-k*0.9,bx-k,by+k*0.5);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+k*1.2,by-k*0.9,bx+k,by+k*0.5);ctx.closePath();ctx.fill();wdOut(1.4*s);
  ctx.fillStyle=shade(col,-0.25);circ(bx,by,k*0.3,true);}
 else if(n==='helmet'){ctx.beginPath();ctx.arc(X,Y-hr*0.1,hr*1.22,Math.PI*0.98,Math.PI*2.02);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();ctx.fillStyle=shade(col,0.3);ctx.fillRect(X-hr*0.12,Y-hr*1.32,hr*0.24,hr*1.2);
  ctx.fillStyle='rgba(20,30,60,0.75)';ctx.beginPath();ctx.moveTo(X+f*hr*0.2,Y-hr*0.3);ctx.lineTo(X+f*hr*1.2,Y-hr*0.3);ctx.lineTo(X+f*hr*1.15,Y+hr*0.3);ctx.lineTo(X+f*hr*0.25,Y+hr*0.25);ctx.closePath();ctx.fill();}
 else if(n==='antenna'){stroke('#222',2*s);line(X-hr*0.3,Y-hr*0.9,X-hr*0.6,Y-hr*1.9);line(X+hr*0.3,Y-hr*0.9,X+hr*0.6,Y-hr*1.9);const b=Math.sin(G.t*0.15)*1.5*s;ctx.fillStyle=col;circ(X-hr*0.6,Y-hr*1.95+b,hr*0.24,true);circ(X+hr*0.6,Y-hr*1.95-b,hr*0.24,true);}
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
 else if(n==='monocle'){const lx=X+f*hr*0.6;stroke('#d4a017',2*s);ctx.fillStyle='rgba(255,255,255,0.3)';circ(lx,ey,hr*0.34,true);circ(lx,ey,hr*0.34);stroke('#d4a017',1.2*s);ctx.beginPath();ctx.moveTo(lx,ey+hr*0.34);ctx.quadraticCurveTo(lx-f*hr*0.2,Y+hr*1.4,X-f*hr*0.2,Y+hr*1.8);ctx.stroke();}
 else if(n==='eyepatch'){stroke('#111',2*s);line(X-f*hr*1.0,Y-hr*0.6,X+f*hr*0.95,ey+hr*0.25);ctx.fillStyle='#111';ctx.beginPath();ctx.ellipse(X+f*hr*0.62,ey,hr*0.3,hr*0.26,0,0,Math.PI*2);ctx.fill();}
 else if(n==='mask'){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X-f*hr*0.95,Y+hr*0.05);ctx.lineTo(X+f*hr*1.1,Y+hr*0.05);ctx.lineTo(X+f*hr*0.85,Y+hr*0.75);ctx.lineTo(X,Y+hr*1.0);ctx.lineTo(X-f*hr*0.7,Y+hr*0.6);ctx.closePath();ctx.fill();wdOut(1.4*s);ctx.stroke();
  const tx=X-f*hr*0.95,ty=Y+hr*0.1;stroke(col,3*s);line(tx,ty,tx-f*hr*0.6,ty+hr*0.3+Math.sin(G.t*0.2)*1.5*s);line(tx,ty,tx-f*hr*0.5,ty+hr*0.6);}
 else if(n==='stars'){const lx=X+f*hr*0.62;ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?hr*0.2:hr*0.46;ctx.lineTo(lx+Math.cos(a)*rr,ey+Math.sin(a)*rr);}ctx.closePath();ctx.fill();wdOut(1.2*s);ctx.stroke();stroke('#111',1.6*s);line(lx-f*hr*0.4,ey-hr*0.1,X-f*hr*0.95,ey-hr*0.2);}
 else if(n==='blush'){ctx.fillStyle='rgba(220,30,90,0.75)';ctx.beginPath();ctx.ellipse(X+f*hr*0.55,Y+hr*0.38,hr*0.3,hr*0.16,0,0,Math.PI*2);ctx.fill();}
 else if(n==='visor'){ctx.fillStyle=col;ctx.globalAlpha*=0.85;ctx.beginPath();ctx.moveTo(X-f*hr*0.2,ey-hr*0.3);ctx.lineTo(X+f*hr*1.12,ey-hr*0.22);ctx.lineTo(X+f*hr*1.0,ey+hr*0.22);ctx.lineTo(X-f*hr*0.2,ey+hr*0.18);ctx.closePath();ctx.fill();ctx.globalAlpha/=0.85;wdOut(1.5*s);ctx.stroke();}}
function wdBack(n,col,r,f,s,o,vx){const nx=r.neck[0],ny=r.neck[1],hx=r.hip[0],hy=r.hip[1];
 if(n==='cape'){const t=accRope(o,'_wdc',7,6.2*s);t.update(nx-f*4*s,ny+5*s,-vx*0.35-f*0.45);ribbon(t.p,7*s,12*s,shade(col,-0.25),0.95);ribbon(t.p,5*s,9.5*s,col,1);}
 else if(n==='wingsS'){const fl=Math.sin(G.t*0.25)*0.25;ctx.fillStyle=col;wdOut(1.5*s);for(const d of [0,1]){const bx=nx-f*6*s,by=ny+10*s;ctx.beginPath();ctx.moveTo(bx,by);const a=-Math.PI/2-f*(0.9+d*0.35+fl);
   ctx.quadraticCurveTo(bx+Math.cos(a)*30*s,by+Math.sin(a)*30*s,bx+Math.cos(a+f*0.6)*34*s,by+Math.sin(a+f*0.6)*34*s);ctx.quadraticCurveTo(bx-f*12*s,by+6*s,bx,by);ctx.fill();ctx.stroke();}}
 else if(n==='pack'){const bx=(nx*0.55+hx*0.45)-f*13*s,by=(ny*0.55+hy*0.45);ctx.fillStyle=col;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx-8*s,by-13*s,16*s,26*s,5*s):ctx.rect(bx-8*s,by-13*s,16*s,26*s);ctx.fill();wdOut(2*s);ctx.stroke();
  stroke(shade(col,-0.3),2.5*s);line(bx+f*6*s,by-10*s,nx,ny+4*s);}
 else if(n==='katana'){const bx=(nx+hx)/2-f*9*s,by=(ny+hy)/2;const a=f>0?-2.3:-0.84;const dx=Math.cos(a),dy=Math.sin(a);stroke('#111',4.5*s);line(bx-dx*26*s,by-dy*26*s,bx+dx*30*s,by+dy*30*s);stroke(col,3*s);line(bx-dx*24*s,by-dy*24*s,bx+dx*28*s,by+dy*28*s);
  stroke('#d4a017',4*s);line(bx+dx*12*s-dy*5*s,by+dy*12*s+dx*5*s,bx+dx*12*s+dy*5*s,by+dy*12*s-dx*5*s);stroke('#2a1a10',4*s);line(bx+dx*14*s,by+dy*14*s,bx+dx*30*s,by+dy*30*s);}
 else if(n==='guitar'){const bx=(nx*0.4+hx*0.6)-f*13*s,by=ny*0.4+hy*0.6;ctx.save();ctx.translate(bx,by);ctx.rotate(-f*0.5);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,6*s,9*s,11*s,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(0,-6*s,7*s,8*s,0,0,Math.PI*2);ctx.fill();wdOut(1.5*s);
  ctx.fillStyle='#111';circ(0,0,2.5*s,true);ctx.fillStyle='#3a2410';ctx.fillRect(-1.6*s,-34*s,3.2*s,26*s);ctx.restore();}
 else if(n==='shield'){const bx=(nx*0.55+hx*0.45)-f*12*s,by=ny*0.55+hy*0.45;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(bx-11*s,by-13*s);ctx.lineTo(bx+11*s,by-13*s);ctx.lineTo(bx+10*s,by+4*s);ctx.lineTo(bx,by+15*s);ctx.lineTo(bx-10*s,by+4*s);ctx.closePath();ctx.fill();wdOut(2*s);ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillRect(bx-2*s,by-9*s,4*s,18*s);ctx.fillRect(bx-7*s,by-3*s,14*s,4*s);}
 else if(n==='jetpack'){const bx=(nx*0.6+hx*0.4)-f*12*s,by=ny*0.6+hy*0.4;ctx.fillStyle=col;for(const d of [-3.5,3.5]){ctx.fillRect(bx+d*s-3.5*s,by-11*s,7*s,22*s);}wdOut(1.5*s);ctx.strokeRect(bx-7*s,by-11*s,14*s,22*s);
  const fl=0.7+Math.random()*0.5;ctx.fillStyle='rgba(255,170,40,0.9)';for(const d of [-3.5,3.5]){ctx.beginPath();ctx.moveTo(bx+d*s-3*s,by+11*s);ctx.lineTo(bx+d*s,by+(11+10*fl)*s);ctx.lineTo(bx+d*s+3*s,by+11*s);ctx.fill();}}
 else if(n==='quiver'){const bx=(nx*0.6+hx*0.4)-f*11*s,by=ny*0.6+hy*0.4;ctx.save();ctx.translate(bx,by);ctx.rotate(-f*0.35);ctx.fillStyle=col;ctx.fillRect(-5*s,-12*s,10*s,26*s);wdOut(1.5*s);ctx.strokeRect(-5*s,-12*s,10*s,26*s);
  for(const d of [-2.5,0,2.5]){stroke('#3a2410',1.5*s);line(d*s,-12*s,d*s,-22*s);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(d*s,-22*s);ctx.lineTo(d*s-2.5*s,-18*s);ctx.lineTo(d*s+2.5*s,-18*s);ctx.fill();}ctx.restore();}
 else if(n==='scarf2'){const t=accRope(o,'_wds2',7,6.5*s);t.update(nx-f*4*s,ny+8*s,-vx*0.3-f*0.4);ribbon(t.p,6*s,3*s,col);ctx.save();ctx.lineCap='round';stroke(col,7*s);line(nx-f*6*s,ny+8*s,nx+f*6*s,ny+6*s);ctx.restore();}
 else if(n==='bolt'){const bx=(nx*0.7+hx*0.3)+f*2*s,by=ny*0.7+hy*0.3;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(bx+2*s,by-8*s);ctx.lineTo(bx-4*s,by+1*s);ctx.lineTo(bx,by+1*s);ctx.lineTo(bx-2*s,by+8*s);ctx.lineTo(bx+4*s,by-1*s);ctx.lineTo(bx,by-1*s);ctx.closePath();ctx.fill();wdOut(1*s);ctx.stroke();}}
// ---- hooks: levels + the person you walk as in the house ----
{const _dc=drawCharAcc;drawCharAcc=function(o,r,f,vx){const out=_dc.apply(this,arguments);if(o&&o.ch)wdDraw(o.ch,r,f,o,vx);return out;};}
// ---- hooks: people standing in the house, and cutscene actors (catch their body as it is drawn) ----
let WD_CAP=null;
{const _ds=drawStick;drawStick=function(o){const r=_ds.apply(this,arguments);const C=WD_CAP;if(C&&!C.r&&o&&Math.abs(o.x-C.x)<0.5&&(o.alpha==null||o.alpha>=C.minA))C.r=r;return r;};}
{const _dn=drawNPC;drawNPC=function(c,O){const cap=WD_CAP={x:c.x,r:null,minA:0.9};try{return _dn.apply(this,arguments);}finally{WD_CAP=null;if(cap.r)wdDraw(c.id,cap.r,c.facing||-1,c,0);}};}
{const _da=drawActor2;drawActor2=function(c,a){const cap=WD_CAP={x:a.x,r:null,minA:Math.max(0.02,(a.alpha==null?1:a.alpha)-0.01)};try{return _da.apply(this,arguments);}finally{WD_CAP=null;
  if(cap.r&&!a.scrib&&!a.horse&&a.id&&wdWorn(a.id))wdDraw(a.id,cap.r,a.facing,a,a.walk||a.dashTo?a.facing*3:0,a.alpha);}};}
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
function wdOpts(k,slot){return [null].concat((wdSet(k)[slot]||[]).map(a=>a[0]));}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.wd){const W=h.wd,k=W.who;const S=G.save.wardrobe||(G.save.wardrobe={});const cur=S[k]||(S[k]={});const n=WD_SLOTS.length+1;G.t++;
   if(pressed('up')){W.row=(W.row-1+n)%n;SFX.blip();}if(pressed('down')){W.row=(W.row+1)%n;SFX.blip();}
   const slot=WD_SLOTS[W.row];if(slot&&(pressed('left')||pressed('right'))){const o=wdOpts(k,slot);const i=o.indexOf(cur[slot]||null);cur[slot]=o[(i+(pressed('left')?-1:1)+o.length)%o.length];SFX.select();saveGame();}
   if(pressed('back')||pressed('pause')||((pressed('confirm')||pressed('attack')||pressed('jump'))&&W.row===WD_SLOTS.length)){h.wd=null;saveGame();SFX.select();}
   else if(slot&&(pressed('confirm')||pressed('attack'))){const o=wdOpts(k,slot);const i=o.indexOf(cur[slot]||null);cur[slot]=o[(i+1)%o.length];SFX.select();saveGame();}
   return;}
  if(h&&!h.say&&!h.menu&&!(h.fade>0)&&wdOn()){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.to==='wardrobe'&&(pressed('up')||pressed('confirm')||pressed('attack'))){h.wd={who:nr.d.who,row:0,O:{}};SFX.select();return;}}
  return _uh.apply(this,arguments);};}
{const _dh=drawHub;drawHub=function(){const out=_dh.apply(this,arguments);const h=G.hub;if(!h||!h.wd)return out;const W=h.wd,k=W.who,cur=(G.save.wardrobe||{})[k]||{};
  const C=CHARS[k]||{},K=CAST[k]||{},col=C.color||K.color||'#fff',name=C.name||K.name||k;
  ctx.save();ctx.fillStyle='rgba(0,0,0,0.72)';ctx.fillRect(0,0,W_(),H);
  // the character, big, wearing it
  const px=W_()*0.3,py=H*0.78;ctx.fillStyle='rgba(255,255,255,0.06)';ctx.beginPath();ctx.ellipse(px,py+6,150,24,0,0,Math.PI*2);ctx.fill();
  const r=drawStick({x:px,y:py,pose:idlePose(G.t),facing:1,color:col,scale:3.2,seed:3,outline:K.outline});
  try{W.O.ch=CHARS[k]?k:null;if(W.O.ch)_wdBase(W.O,r,1,0);else if(K.scarfC)accScarf(W.O,r,1,K.scarfC,0,true,3.2);}catch(e){}
  wdDraw(k,r,1,W.O,0);
  // the choices
  const x0=W_()*0.56;brushText(name.toUpperCase()+"'S WARDROBE",x0,150,44,col,'left','#000');
  const rows=WD_SLOTS.concat(['done']);rows.forEach((sl,i)=>{const y=250+i*78,on=i===W.row;
   if(on){ctx.fillStyle='rgba(255,255,255,0.12)';ctx.fillRect(x0-20,y-30,520,60);ctx.fillStyle=col;ctx.fillRect(x0-20,y-30,6,60);}
   if(sl==='done'){text('Done',x0,y,26,on?'#fff':'#aaa','left',FONT,'900');return;}
   const v=cur[sl]||null;const lab=v?WD_NAMES[v]||v:'None';text(sl.toUpperCase(),x0,y,18,'#999','left',FONT,'900');
   text((on?'◀  ':'')+lab+(on?'  ▶':''),x0+130,y,26,v?'#fff':'#888','left',FONT,'900');
   const o=wdOpts(k,sl),ci=o.indexOf(v);o.forEach((_,j)=>{ctx.fillStyle=j===ci?col:'rgba(255,255,255,0.25)';circ(x0+130+j*16,y+24,4,true);});});
  text('['+keyName('left')+'/'+keyName('right')+'] change   ['+keyName('up')+'/'+keyName('down')+'] move   ['+keyName('back')+'] done',x0,H-60,15,'#999','left',FONT,'700');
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
