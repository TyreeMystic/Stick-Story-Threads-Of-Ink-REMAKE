// ===================== v35.0: MENU BACKGROUNDS REMADE (like the final one) + PART TITLES WITH THEIR OWN STYLE =====================
// Each Part's title-screen background is now a full, lit, moving scene in the style of the ending menu:
//  Part I  — Threads of Ink: the city at night under a huge moon, three layers of skyline with flickering windows, sweeping
//            searchlights, golden threads of ink drifting across the sky, Blue and Yellow on a rooftop.
//  Part II — The Erased: a sketchbook page with a pencil city that a giant eraser keeps rubbing out (and the pencil keeps redrawing),
//            the torn page edge falling into the void, Yellow the only thing in colour.
//  Part III — Ash & Ink: a burning kingdom under a smoky red sun, a volcano and the ash throne, burnt forest, lava cracks,
//            falling ash and rising embers, Future Yellow and Future Blue on the ridge.
//  Part IV — The Final Heroes: a storm over the drowned city, lightning, neon, rain and reflections, the whole team on the roof.
// The part name on the logo ribbon is styled to match: stitched gold thread / pencil that gets erased / molten metal on a burning
// banner / chrome with lightning.  Settings → Display → "Menu backgrounds: New / Old" and "Part title style: New / Old".
function msOn(){return (G.save.set.menuBg||'new')!=='old';}
function ptOn(){return (G.save.set.partTitle||'new')!=='old';}
const MS={c:{},fs:{bolts:[],next:120,flash:0,sheet:0},mo:{},er:{x:-300,dir:1,t:0}};
function msCache(key,fn){if(MS.c[key])return MS.c[key];const c=document.createElement('canvas');const S=1.5;c.width=W*S;c.height=H*S;const x=c.getContext('2d');x.setTransform(S,0,0,S,0,0);withCtx(x,fn);MS.c[key]=c;return c;}
function msRnd(seed){let r=seed>>>0||1;return ()=>{r=(r*16807)%2147483647;return r/2147483647;};}
function msVignette(a){const v=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${a})`);ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}
function msClouds(t,tint,lit,alpha,y0){for(let layer=0;layer<3;layer++){const n=8,yb=y0+layer*62,sp=0.06+layer*0.05;
 for(let i=0;i<n;i++){const x=((i*200+layer*97+t*sp)%(W+520))-260,y=yb+Math.sin(i*2.3+layer)*22,s=0.9+hash(i*5+layer*31)*0.8;
  for(let k=0;k<4;k++){const cx=x+k*58*s,cy=y+Math.sin(k*1.7+i)*11,rx=88*s,ry=40*s;const g=ctx.createRadialGradient(cx,cy+ry*0.55,4,cx,cy,rx);const b=lit*(0.6+0.4*hash(i+k*7));
   g.addColorStop(0,`rgba(${tint[0]+b*120|0},${tint[1]+b*120|0},${tint[2]+b*110|0},${(0.42+layer*0.12)*alpha})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);ctx.fill();}}}}
function msBolts(S){S.next--;if(S.next<=0){S.next=140+Math.random()*200|0;S.bolts.push(fsBolt(rand(200,W-150),-10,rand(260,420)));S.flash=1;if(Math.random()<0.45)S.next=Math.min(S.next,16);}
 if(Math.random()<0.012&&S.sheet<=0){S.sheet=1;S.sx=rand(100,W-100);S.sy=rand(60,220);}S.sheet=Math.max(0,S.sheet-0.06);S.flash*=0.86;for(const b of S.bolts)b.t++;S.bolts=S.bolts.filter(b=>b.t<b.life);}
function msDrawBolts(S,col){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
 for(const b of S.bolts){const k=1-b.t/b.life,fl=(b.t<3||b.t%3!==1)?1:0.35;const path=p=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));};
  for(const [w,a] of [[18,0.18],[7,0.55],[2.5,1]]){ctx.lineWidth=w;ctx.strokeStyle=w<3?`rgba(255,255,255,${k*fl})`:`rgba(${col},${a*k*fl})`;path(b.pts);ctx.stroke();for(const br of b.br){ctx.lineWidth=w*0.55;path(br);ctx.stroke();}}}ctx.restore();}
function msHero(id,x,y,pose,facing,sc,rim,acc){const C=CHARS[id]||CAST[id]||{};const col=C.color||'#fff';const r=drawStick({x,y,pose,facing,color:col,scale:sc,seed:x|0,outline:'#04050c',outlineW:3});
 try{if(acc)acc(r);}catch(e){}if(rim){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(r.head[0],r.head[1],46*sc,rim);ctx.restore();}return r;}
const MS_STAND={hip:[0,-31],neck:[1,-55],head:[2,-68],hF:[8,-34],hB:[-7,-33],fF:[8,0],fB:[-8,0]};
function msBreath(p,t,ph){const b=Math.sin(t*0.03+(ph||0))*0.9;const o={};for(const k in p)o[k]=p[k].slice();o.neck[1]+=b;o.head[1]+=b;o.hF[1]+=b*0.5;o.hB[1]+=b*0.5;return o;}

// ---------------- PART I: THREADS OF INK ----------------
function ms1City(layer){return msCache('city'+layer,()=>{const R=msRnd(11+layer*7),base=[470,520,580][layer],col=['#2a2450','#1a1838','#0d0c1e'][layer],win=['rgba(255,220,140,0.35)','rgba(255,214,120,0.55)','rgba(255,206,110,0.8)'][layer];
 let x=-20;while(x<W+20){const w=40+R()*(layer===2?110:80),h=(layer===2?90:60)+R()*[220,240,200][layer];ctx.fillStyle=col;ctx.fillRect(x,base-h,w,H-base+h);
  if(R()<0.35){ctx.fillRect(x+w*0.3,base-h-14-R()*30,w*0.4,20);}if(R()<0.3){ctx.fillRect(x+w*0.5-1.5,base-h-60,3,60);}
  for(let wy=base-h+10;wy<H-10;wy+=layer===2?20:15)for(let wx=x+6;wx<x+w-8;wx+=layer===2?16:12)if(R()<0.4){ctx.fillStyle=win;ctx.fillRect(wx,wy,layer===2?7:5,layer===2?9:7);}
  ctx.fillStyle=col;x+=w+R()*(layer===2?6:3);}
 const g=ctx.createLinearGradient(0,base-120,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(10,8,30,${0.5-layer*0.15})`);ctx.fillStyle=g;ctx.fillRect(0,base-120,W,H);});}
function ms1(t,introK){const camY=(1-introK)*1600;ctx.save();ctx.translate(0,camY);
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05061a');g.addColorStop(0.5,'#1a1440');g.addColorStop(0.8,'#3a2050');g.addColorStop(1,'#120c22');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<120;i++){const x=hash(i*3.1)*W,y=hash(i*7.7)*H*0.6,tw=0.4+0.6*Math.abs(Math.sin(t*0.03+i));ctx.fillStyle=`rgba(255,255,240,${0.6*tw*hash(i)})`;ctx.fillRect(x,y,1.6,1.6);}
 if((t%900)<40){const k=(t%900)/40;ctx.save();ctx.strokeStyle=`rgba(255,255,255,${1-k})`;ctx.lineWidth=2;line(300+k*300,60+k*80,280+k*300,52+k*80);ctx.restore();}
 // the moon
 const mx=980,my=150;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(mx,my,330,'rgba(150,140,255,0.18)');glowDot(mx,my,150,'rgba(255,240,200,0.35)');ctx.restore();
 ctx.fillStyle='#fff6d8';circ(mx,my,62,true);ctx.fillStyle='rgba(200,190,160,0.35)';for(const [dx,dy,r] of [[-18,-10,12],[16,14,9],[8,-24,6],[-22,22,7]])circ(mx+dx,my+dy,r,true);
 msClouds(t,[40,34,80],0.35,1,40);
 // golden threads of ink weaving through the sky
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(let i=0;i<5;i++){const y0=120+i*55,ph=t*0.006+i*1.7;ctx.beginPath();for(let x=-20;x<=W+20;x+=16){const y=y0+Math.sin(x*0.006+ph)*40+Math.sin(x*0.017-ph*1.3)*14;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y);}
  for(const [w,a] of [[8,0.05],[3,0.16],[1.2,0.55]]){ctx.lineWidth=w;ctx.strokeStyle=`rgba(255,${200+i*8},90,${a})`;ctx.stroke();}
  const sx=((t*1.6+i*300)%(W+200))-100,sy=y0+Math.sin(sx*0.006+ph)*40+Math.sin(sx*0.017-ph*1.3)*14;glowDot(sx,sy,18,'rgba(255,220,120,0.7)');}ctx.restore();
 // skylines
 for(let L=0;L<3;L++){const c=ms1City(L),ox=Math.sin(t*0.002)*(L+1)*6;ctx.drawImage(c,ox-10,0,W+20,H);}
 // windows flicker, antenna lights blink
 for(let i=0;i<40;i++){if(hash(i*13+(t/50|0))<0.88)continue;ctx.fillStyle='rgba(255,230,150,0.9)';ctx.fillRect(hash(i*5)*W,430+hash(i*9)*200,6,8);}
 for(let i=0;i<7;i++){if((t+i*20)%80<40){ctx.fillStyle='#ff3a3a';circ(90+i*175,250+hash(i*3)*90,2.5,true);ctx.save();ctx.globalCompositeOperation='lighter';glowDot(90+i*175,250+hash(i*3)*90,12,'rgba(255,60,60,0.5)');ctx.restore();}}
 // searchlights
 ctx.save();ctx.globalCompositeOperation='lighter';for(const [bx,sp,ph] of [[360,0.011,0],[1060,0.009,2]]){const a=-Math.PI/2+Math.sin(t*sp+ph)*0.55;const L=900;
  const gr=ctx.createLinearGradient(bx,H,bx+Math.cos(a)*L,H+Math.sin(a)*L);gr.addColorStop(0,'rgba(200,210,255,0.22)');gr.addColorStop(1,'rgba(200,210,255,0)');ctx.fillStyle=gr;
  ctx.beginPath();ctx.moveTo(bx,H-60);ctx.lineTo(bx+Math.cos(a-0.06)*L,H-60+Math.sin(a-0.06)*L);ctx.lineTo(bx+Math.cos(a+0.06)*L,H-60+Math.sin(a+0.06)*L);ctx.closePath();ctx.fill();}ctx.restore();
 // fog band
 const fg=ctx.createLinearGradient(0,470,0,600);fg.addColorStop(0,'rgba(120,100,180,0)');fg.addColorStop(0.5,'rgba(120,100,180,0.16)');fg.addColorStop(1,'rgba(120,100,180,0)');ctx.fillStyle=fg;ctx.fillRect(0,470,W,130);
 // the rooftop in front
 ctx.fillStyle='#06050e';ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,668);ctx.lineTo(470,660);ctx.lineTo(490,H);ctx.closePath();ctx.fill();
 ctx.fillRect(380,622,60,40);ctx.fillRect(30,646,40,16);stroke('rgba(170,150,255,0.35)',1.5);line(0,668,470,660);line(380,622,440,622);
 // Blue and Yellow on the edge
 const yb=664;msHero('blue',180,yb,msBreath({hip:[0,-31],neck:[3,-55],head:[5,-68],hF:[14,-48],hB:[-9,-34],fF:[10,0],fB:[-9,0]},t,0),1,1.2,'rgba(140,200,255,0.25)',r=>{accScarf(MS.mo.b||(MS.mo.b={}),r,1,'#7fd0ff',3,true,1.2);logoSpark(r,t);});
 msHero('yellow',262,yb-2,msBreath(MS_STAND,t,1),-1,1.2,'rgba(255,220,120,0.25)',r=>{accHeadband(MS.mo.y||(MS.mo.y={}),r,-1,'#1c2d8f',4,1.2);});
 // dust in the moonlight
 for(let i=0;i<30;i++){const x=(hash(i*3)*W+t*(0.2+hash(i)*0.4))%W,y=(hash(i*7)*H+Math.sin(t*0.01+i)*20)%H;ctx.fillStyle=`rgba(255,240,200,${0.08+hash(i*5)*0.15})`;circ(x,y,1.2,true);}
 ctx.restore();msVignette(0.6);}

// ---------------- PART II: THE ERASED ----------------
function ms2Sketch(){return msCache('sketch',()=>{const R=msRnd(77);ctx.lineCap='round';
 const pencil=(x0,y0,x1,y1,a)=>{ctx.strokeStyle=`rgba(40,40,48,${a||0.75})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x0+R()*1.5,y0+R()*1.5);ctx.lineTo(x1+R()*1.5,y1+R()*1.5);ctx.stroke();if(R()<0.6){ctx.strokeStyle=`rgba(40,40,48,${(a||0.75)*0.4})`;ctx.beginPath();ctx.moveTo(x0-1,y0+1);ctx.lineTo(x1+1,y1-1);ctx.stroke();}};
 let x=40;const base=560;while(x<W-30){const w=50+R()*90,h=80+R()*240;pencil(x,base,x,base-h);pencil(x+w,base,x+w,base-h);pencil(x,base-h,x+w,base-h);if(R()<0.5){pencil(x+w*0.2,base-h,x+w*0.5,base-h-30);pencil(x+w*0.5,base-h-30,x+w*0.8,base-h);}
  for(let wy=base-h+14;wy<base-14;wy+=22)for(let wx=x+8;wx<x+w-14;wx+=18)if(R()<0.55){pencil(wx,wy,wx+8,wy,0.5);pencil(wx,wy,wx,wy+10,0.5);pencil(wx+8,wy,wx+8,wy+10,0.5);pencil(wx,wy+10,wx+8,wy+10,0.5);}
  for(let k=0;k<10;k++){const hy=base-h*R();pencil(x+w-12,hy,x+w-2,hy-10,0.3);}x+=w+10+R()*20;}
 pencil(0,base,W,base);for(let i=0;i<60;i++){const hx=R()*W;pencil(hx,base+4,hx+14,base+14,0.25);}});}
function ms2(t,introK){const camY=(1-introK)*1600;ctx.save();ctx.translate(0,camY);
 // paper
 ctx.fillStyle='#f3efe4';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(90,140,220,0.28)';ctx.lineWidth=1;for(let y=60;y<H;y+=28){line(0,y,W,y);}ctx.strokeStyle='rgba(230,90,90,0.45)';line(110,0,110,H);
 for(let i=0;i<300;i++){ctx.fillStyle=`rgba(120,100,70,${hash(i)*0.05})`;ctx.fillRect(hash(i*3)*W,hash(i*7)*H,2,2);}
 ctx.save();ctx.globalAlpha=0.12;ctx.strokeStyle='#8a5a2a';ctx.lineWidth=10;ctx.beginPath();ctx.arc(1120,130,52,0.4,5.6);ctx.stroke();ctx.restore();
 // the pencil city
 ctx.drawImage(ms2Sketch(),0,0,W,H);
 // the eraser sweeps back and forth; where it has been, the page is blank — then the pencil draws it back
 const E=MS.er;E.t++;const sp=2.4;if(E.x>560)E.x=560;E.x+=E.dir*sp;if(E.x>540){E.dir=-1;}if(E.x<-160)E.dir=1;
 MS.erT=MS.erT||[];if(E.t%3===0)MS.erT.push({x:E.x,y:500+Math.sin(E.t*0.05)*50,a:1});
 for(const s of MS.erT){s.a-=0.0035;ctx.fillStyle=`rgba(243,239,228,${Math.min(1,s.a*1.4)})`;ctx.beginPath();ctx.ellipse(s.x,s.y,70,95,0.2,0,TAU);ctx.fill();}
 MS.erT=MS.erT.filter(s=>s.a>0);
 // the redrawing pencil
 const px=((t*1.8)%700)-120,py=470+Math.sin(t*0.07)*60;ctx.save();ctx.translate(px,py);ctx.rotate(-0.6);ctx.fillStyle='#f7c948';ctx.fillRect(0,-7,140,14);ctx.fillStyle='#e8a0a0';ctx.fillRect(140,-7,18,14);ctx.fillStyle='#c0c0c0';ctx.fillRect(132,-7,8,14);
 ctx.fillStyle='#f1d3a1';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-22,0);ctx.lineTo(0,7);ctx.fill();ctx.fillStyle='#333';ctx.beginPath();ctx.moveTo(-14,-3);ctx.lineTo(-22,0);ctx.lineTo(-14,3);ctx.fill();stroke('#5a4a2a',1.5);ctx.strokeRect(0,-7,140,14);ctx.restore();
 // the eraser
 const ey=500+Math.sin(E.t*0.05)*50;ctx.save();ctx.translate(E.x,ey);ctx.rotate(0.2+Math.sin(E.t*0.1)*0.05);ctx.fillStyle='rgba(0,0,0,0.15)';ctx.fillRect(-70,-40,150,100);
 ctx.fillStyle='#f08ca0';ctx.fillRect(-80,-50,150,100);ctx.fillStyle='#3a5ad8';ctx.fillRect(-10,-50,80,100);ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(-80,-50,150,12);stroke('#5a2a3a',3);ctx.strokeRect(-80,-50,150,100);ctx.restore();
 MS.crumbs=MS.crumbs||[];if(t%2===0)MS.crumbs.push({x:E.x+rand(-60,60),y:ey+50,vx:rand(-1,1),vy:rand(0,1)});for(const c of MS.crumbs){c.vy+=0.25;c.x+=c.vx;c.y+=c.vy;ctx.fillStyle='#d77a8a';ctx.fillRect(c.x,c.y,3,2);}MS.crumbs=MS.crumbs.filter(c=>c.y<H);
 // the page is torn at the bottom: the void underneath, ink dripping off the edge
 ctx.fillStyle='#0a0a12';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=20)ctx.lineTo(x,640+hash(x*0.37)*22+Math.sin(x*0.02)*6);ctx.lineTo(W,H);ctx.closePath();ctx.fill();
 stroke('#cfc8b4',3);ctx.beginPath();for(let x=0;x<=W;x+=20)x?ctx.lineTo(x,640+hash(x*0.37)*22+Math.sin(x*0.02)*6):ctx.moveTo(x,640+hash(x*0.37)*22);ctx.stroke();
 for(let i=0;i<9;i++){const x=60+i*140,ph=((t*0.008+hash(i))%1),len=ph*ph*70;ctx.fillStyle='#050508';ctx.fillRect(x-2,650,4,len);circ(x,654+len,4+ph*2,true);}
 // floating scraps of paper being pulled into the void
 for(let i=0;i<12;i++){const ph=(t*0.002+hash(i*3))%1,x=hash(i*7)*W+Math.sin(t*0.02+i)*30,y=H-ph*H*0.9;ctx.save();ctx.translate(x,y);ctx.rotate(t*0.01+i);ctx.fillStyle=`rgba(243,239,228,${0.9*(1-ph)})`;ctx.fillRect(-9,-6,18,12);stroke('rgba(90,140,220,0.4)',1);line(-9,0,9,0);ctx.restore();}
 // Yellow — the only thing still in colour — on the torn edge
 msHero('yellow',250,650,msBreath({hip:[0,-31],neck:[2,-55],head:[4,-68],hF:[12,-40],hB:[-8,-34],fF:[9,0],fB:[-9,0]},t,0),1,1.4,'rgba(255,220,120,0.3)',r=>{accHeadband(MS.mo.y2||(MS.mo.y2={}),r,1,'#1c2d8f',4,1.4);});
 // graphite dust
 for(let i=0;i<40;i++){const x=(hash(i*3)*W+t*(0.3+hash(i)*0.6))%W,y=(hash(i*7)*H+Math.sin(t*0.013+i)*18)%H;ctx.fillStyle=`rgba(60,60,70,${0.1+hash(i*5)*0.2})`;circ(x,y,1.3,true);}
 ctx.restore();const v=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(70,50,20,0.38)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}

// ---------------- PART III: ASH & INK ----------------
function ms3Trees(){return msCache('trees',()=>{const R=msRnd(321);const tree=(x,y,len,a,w,d)=>{const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
  if(d>0){const n=R()<0.3?3:2;for(let i=0;i<n;i++)tree(x2,y2,len*(0.6+R()*0.2),a+(R()-0.5)*1.3,w*0.65,d-1);}};
 ctx.lineCap='round';for(const [L,col,base,n,s] of [[0,'#3a1a10',560,14,0.7],[1,'#160806',610,9,1.1]]){ctx.strokeStyle=col;for(let i=0;i<n;i++){const x=R()*W;tree(x,base+R()*20,(40+R()*40)*s,-Math.PI/2+(R()-0.5)*0.3,8*s,5);}
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=30)ctx.lineTo(x,base+10+hash(x*0.1+L)*16);ctx.lineTo(W,H);ctx.closePath();ctx.fill();}});}
function ms3(t,introK){const camY=(1-introK)*1600;ctx.save();ctx.translate(0,camY);
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0606');g.addColorStop(0.35,'#5a1408');g.addColorStop(0.65,'#b8400e');g.addColorStop(1,'#2a0a04');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // the sun, dim through the smoke
 const sx=1000,sy=200;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(sx,sy,380,'rgba(255,90,30,0.25)');glowDot(sx,sy,120,'rgba(255,170,80,0.5)');ctx.restore();ctx.fillStyle='rgba(255,210,150,0.85)';circ(sx,sy,70,true);
 msClouds(t,[60,20,10],0.5+0.3*Math.sin(t*0.02),1,90);
 // volcano + the ash throne on its shoulder
 const pulse=0.5+0.5*Math.sin(t*0.025);ctx.fillStyle='#2a0c06';ctx.beginPath();ctx.moveTo(500,560);ctx.lineTo(760,300);ctx.lineTo(820,300);ctx.lineTo(1120,560);ctx.closePath();ctx.fill();
 ctx.save();ctx.globalCompositeOperation='lighter';glowDot(790,300,90+pulse*30,`rgba(255,120,30,${0.5+pulse*0.3})`);ctx.restore();
 ctx.strokeStyle=`rgba(255,${120+pulse*60|0},40,0.9)`;ctx.lineWidth=4;ctx.lineJoin='round';for(const [x0,dx] of [[775,-1],[805,1]]){ctx.beginPath();ctx.moveTo(x0,305);for(let k=1;k<10;k++)ctx.lineTo(x0+dx*k*28+Math.sin(k*1.7)*10,305+k*27);ctx.stroke();}
 // smoke column from the crater
 for(let i=0;i<14;i++){const ph=((t*0.004)+i/14)%1,x=790+Math.sin(ph*6+i)*40*ph+ph*120,y=290-ph*300,r=20+ph*90;ctx.fillStyle=`rgba(40,20,16,${0.55*(1-ph)})`;circ(x,y,r,true);}
 ctx.fillStyle='#1a0804';ctx.fillRect(600,392,60,46);ctx.beginPath();ctx.moveTo(596,392);ctx.lineTo(630,356);ctx.lineTo(664,392);ctx.fill();ctx.fillRect(612,340,8,30);ctx.fillRect(640,346,8,24);
 // burnt forest
 ctx.drawImage(ms3Trees(),0,0,W,H);
 // lava cracks in the ground
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,${100+pulse*80|0},30,${0.55+pulse*0.35})`;ctx.lineWidth=2.5;for(let i=0;i<8;i++){let x=hash(i*3)*W,y=640+hash(i*7)*60;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<6;k++){x+=20+hash(i*9+k)*30;y+=(hash(i+k*5)-0.5)*20;ctx.lineTo(x,y);}ctx.stroke();}ctx.restore();
 // Future Yellow and Future Blue on the ridge, lit from behind by the fire
 const rb=660;msHero('gold',190,rb,msBreath({hip:[0,-31],neck:[2,-55],head:[4,-67],hF:[10,-34],hB:[-9,-36],fF:[11,0],fB:[-10,0]},t,0),1,1.2,'rgba(255,140,60,0.35)',r=>{accScarf(MS.mo.g||(MS.mo.g={}),r,1,'#1c2d8f',4,true,1.2);});
 msHero('navy',282,rb+2,msBreath({hip:[0,-30],neck:[-2,-54],head:[-4,-67],hF:[-14,-46],hB:[8,-33],fF:[-8,0],fB:[10,0]},t,2),-1,1.2,'rgba(255,140,60,0.35)',r=>{accScarf(MS.mo.n||(MS.mo.n={}),r,-1,'#7fd0ff',4,true,1.2);});
 // ash falls, embers rise
 for(let i=0;i<70;i++){const x=((hash(i*3)*W+t*(0.5+hash(i)*0.8)+Math.sin(t*0.02+i)*20)%W+W)%W,y=(hash(i*7)*H+t*(0.4+hash(i*11)*0.6))%H;ctx.fillStyle=`rgba(190,180,170,${0.2+hash(i*5)*0.35})`;ctx.fillRect(x,y,2.5,2);}
 ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<40;i++){const ph=((t*0.004*(0.6+hash(i)))+hash(i*3))%1,x=hash(i*7)*W+Math.sin(t*0.03+i)*30,y=H-ph*H;ctx.fillStyle=`rgba(255,${150-ph*80|0},40,${1-ph})`;circ(x,y,1.5+2*(1-ph),true);}ctx.restore();
 // heat haze over the ground
 ctx.fillStyle=`rgba(255,120,40,${0.06+pulse*0.04})`;ctx.fillRect(0,560,W,160);
 ctx.restore();msVignette(0.65);}

// ---------------- PART IV: THE FINAL HEROES ----------------
function ms4City(){return msCache('city4',()=>{const R=msRnd(909);const base=560;for(const [L,col,win] of [[0,'#1c1430','rgba(190,120,255,0.35)'],[1,'#0c0818','rgba(255,120,220,0.55)']]){let x=-20;
  while(x<W+20){const w=50+R()*90,h=120+R()*(L?220:300);ctx.fillStyle=col;ctx.fillRect(x,base+(L?20:0)-h,w,H);for(let wy=base-h+12;wy<base;wy+=16)for(let wx=x+6;wx<x+w-8;wx+=13)if(R()<0.35){ctx.fillStyle=win;ctx.fillRect(wx,wy+(L?20:0),6,8);}x+=w+R()*6;}}});}
function ms4(t,introK){const camY=(1-introK)*1600;const S=MS.fs;msBolts(S);const f=Math.min(1,S.flash);ctx.save();ctx.translate(0,camY);
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#06040e');g.addColorStop(0.5,'#1e1236');g.addColorStop(1,'#0a0612');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalCompositeOperation='lighter';glowDot(640,200,700,`rgba(170,110,255,${0.1+f*0.4})`);ctx.restore();
 msClouds(t,[40,28,70],f+S.sheet*0.4,1,20);if(S.sheet>0){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(S.sx,S.sy,260,`rgba(200,170,255,${S.sheet*0.45})`);ctx.restore();}
 msDrawBolts(S,'170,140,255');
 ctx.drawImage(ms4City(),0,0,W,H);
 // neon signs flicker
 for(const [x,y,s,c] of [[210,330,'INK','255,80,200'],[930,300,'HEROES','160,120,255'],[560,380,'24H','80,220,255']]){const on=hash((t>>3)+x)>0.06;ctx.save();ctx.font=`900 26px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
  if(on){ctx.shadowColor=`rgb(${c})`;ctx.shadowBlur=22;ctx.fillStyle=`rgb(${c})`;}else ctx.fillStyle=`rgba(${c},0.25)`;ctx.fillText(s,x,y);ctx.restore();}
 // the wet street: a mirror of the city, broken by ripples
 ctx.fillStyle='#07050d';ctx.fillRect(0,600,W,H-600);ctx.save();ctx.globalAlpha=0.35;ctx.translate(0,1200);ctx.scale(1,-1);ctx.drawImage(ms4City(),0,0,W,H);ctx.restore();
 for(let y=604;y<H;y+=5){ctx.fillStyle=`rgba(6,4,12,${0.35+0.15*Math.sin(y*0.7+t*0.2)})`;ctx.fillRect(0,y,W,2);}
 if(f>0.02){ctx.fillStyle=`rgba(210,200,255,${f*0.18})`;ctx.fillRect(0,600,W,120);}
 // the rooftop + the whole team, rim-lit by the lightning
 ctx.fillStyle='#040208';ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,668);ctx.lineTo(500,660);ctx.lineTo(520,H);ctx.closePath();ctx.fill();stroke(`rgba(200,170,255,${0.2+f*0.7})`,2);line(0,668,500,660);
 const rim=`rgba(200,180,255,${0.15+f*0.4})`;const yb=666;
 const team=[['cyan',80,1,0.2],['blueF',150,1,1.1],['yellowF',225,1,0],['violet',300,-1,2],['green',370,-1,3]];   // how they look in Part IV
 for(const [id,x,fc,ph] of team){if(!(CHARS[id]||CAST[id]))continue;msHero(id,x,yb-x*0.016,msBreath(id==='yellowF'?{hip:[0,-31],neck:[2,-55],head:[3,-68],hF:[13,-60],hB:[-8,-35],fF:[10,0],fB:[-10,0]}:MS_STAND,t,ph),fc,1.15,rim,r=>{const O=MS.mo['p4'+id]||(MS.mo['p4'+id]={ch:id});O.ch=CHARS[id]?id:null;O.cx=x;O.y=yb;if(O.ch)drawCharAcc(O,r,fc,0);});}
 ctx.restore();
 try{drawRainLayer(t,1.3,0.9,H-40);}catch(e){}
 if(f>0.02){ctx.fillStyle=`rgba(220,210,255,${f*0.2})`;ctx.fillRect(0,0,W,H);}
 msVignette(0.6);}
{const _ms=drawMenuScene;drawMenuScene=function(t,introK){const k=sceneKind();if(!msOn()||k===4)return _ms.apply(this,arguments);
  try{[ms1,ms2,ms3,ms4][k](t,introK==null?1:introK);}catch(e){console.error(e);return _ms.apply(this,arguments);}};}
// the little part label in the corner: a cleaner tag
{const _dt=drawTitle;drawTitle=function(){const _t=text;if(ptOn())text=function(s,x,y,size,col,al,font,wt){if(typeof s==='string'&&/^PART [IV]+ — /.test(s)&&al==='right'){ptTag(s,x,y);return;}return _t.apply(this,arguments);};
  try{_dt.apply(this,arguments);}finally{text=_t;}};}
function ptTag(s,x,y){const k=Math.min(3,sceneKind()),col=(PARTS[Math.min(k,PARTS.length-1)]||{}).col||'#f7d21a';ctx.save();ctx.font=`900 15px ${FONT}`;const w=ctx.measureText(s).width;
 ctx.fillStyle='rgba(6,6,14,0.72)';ctx.beginPath();ctx.moveTo(x-w-30,y-14);ctx.lineTo(x+8,y-14);ctx.lineTo(x,y+14);ctx.lineTo(x-w-38,y+14);ctx.closePath();ctx.fill();ctx.fillStyle=col;ctx.fillRect(x-w-34,y+12,w+40,3);
 ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(s,x-6,y+1);ctx.restore();}

// ---------------- the part name on the logo ribbon, styled per Part ----------------
const PT={};
{const _nr=nlRibbon;nlRibbon=function(c,text,cx,cy,col,lt,t){if(!ptOn())return _nr.apply(this,arguments);const k=clamp((lt-60)/24,0,1);if(k<=0)return;const e=1-Math.pow(1-k,3);
  const part=Math.min(3,sceneKind());const hw=330*e,h=58;const ph=t*0.05,amp=4.5*Math.min(1,(lt-60)/40);
  const arch=x=>-8*(1-(x/Math.max(1,hw))**2),wv=x=>amp*Math.sin(x/Math.max(1,hw)*3.2-ph)*(0.4+0.6*Math.abs(x/Math.max(1,hw)));const Y=x=>arch(x)+wv(x),slope=x=>(Y(x+2)-Y(x-2))/4;
  const N=48,xs=[];for(let i=0;i<=N;i++)xs.push(-hw+2*hw*i/N);
  const top=x=>-h/2+Y(x)+(part===1||part===2?(hash(Math.round(x/7)*3.1)-0.5)*7:part===3?(hash(Math.round(x/9)*3.1)-0.5)*4:0),bot=x=>h/2+Y(x)+(part===1||part===2?(hash(Math.round(x/7)*7.3)-0.5)*7:part===3?(hash(Math.round(x/6)*7.3))*14-3+(hash(Math.round(x/23)*1.7)>0.8?10:0):0);
  const shape=()=>{c.beginPath();xs.forEach((x,i)=>{i?c.lineTo(x,top(x)):c.moveTo(x,top(x));});for(let i=N;i>=0;i--)c.lineTo(xs[i],bot(xs[i]));c.closePath();};
  c.save();c.translate(cx,cy);
  // tails
  const BLU=(G.save.set.fhBanner||'blue')==='blue';const tailCol=[shade('#f7d21a',-0.5),'#cfc8b4','#2a0a04',BLU?'#0e1650':'#5a0a0e'][part];
  for(const s of [-1,1]){c.fillStyle=tailCol;c.beginPath();c.moveTo(s*(hw-20),-h/2+16);c.lineTo(s*(hw+52),-h/2+16+wv(s*(hw+50))*0.6);c.lineTo(s*(hw+30),h/2-6+16-h/4);c.lineTo(s*(hw+52),h/2+16+wv(s*(hw+50))*0.6);c.lineTo(s*(hw-20),h/2+16);c.closePath();c.fill();c.strokeStyle='#04050d';c.lineWidth=4;c.stroke();}
  // cloth
  shape();
  if(part===0){const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#1e2a66');g.addColorStop(0.5,'#141c4a');g.addColorStop(1,'#0a0f2e');c.fillStyle=g;c.fill();
   c.save();c.clip();c.strokeStyle='rgba(255,255,255,0.05)';c.lineWidth=1;for(let x=-hw;x<hw;x+=5){c.beginPath();c.moveTo(x,-h);c.lineTo(x+8,h);c.stroke();}c.restore();}
  else if(part===1){c.fillStyle='#f6f1e3';c.fill();c.save();c.clip();c.strokeStyle='rgba(90,140,220,0.35)';c.lineWidth=1;for(let y=-h/2+10;y<h/2;y+=12){c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,y+Y(x)):c.moveTo(x,y+Y(x)));c.stroke();}c.strokeStyle='rgba(230,90,90,0.5)';c.beginPath();c.moveTo(-hw+40,-h);c.lineTo(-hw+40,h);c.stroke();c.restore();}
  else if(part===2){const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#3a0e06');g.addColorStop(0.5,'#1a0604');g.addColorStop(1,'#0a0302');c.fillStyle=g;c.fill();}
  else{const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,BLU?'#2c46c4':'#c8202a');g.addColorStop(0.5,BLU?'#1c2d8f':'#8a0e16');g.addColorStop(1,BLU?'#0a1240':'#4a060a');c.fillStyle=g;c.fill();
   c.save();c.clip();c.strokeStyle='rgba(0,0,0,0.12)';c.lineWidth=1;for(let y=-h/2;y<h/2+12;y+=3){c.beginPath();c.moveTo(-hw,y);c.lineTo(hw,y+2);c.stroke();}
   c.fillStyle=BLU?'rgba(0,4,24,0.9)':'rgba(20,0,0,0.9)';for(let i=0;i<5;i++){const x=-hw+40+hash(i*13.7)*(2*hw-80),y=(hash(i*5.3)-0.5)*h*0.6;c.beginPath();c.ellipse(x,y+Y(x),3+hash(i)*4,2+hash(i*3)*3,hash(i*9)*3,0,TAU);c.fill();}c.restore();}
  // folds
  for(let i=0;i<N;i++){const x0=xs[i],x1=xs[i+1],sl=slope((x0+x1)/2);c.fillStyle=sl<0?`rgba(255,255,255,${Math.min(0.14,-sl*0.6)})`:`rgba(0,0,0,${Math.min(0.25,sl*1.1)})`;c.beginPath();c.moveTo(x0,top(x0));c.lineTo(x1,top(x1));c.lineTo(x1,bot(x1));c.lineTo(x0,bot(x0));c.closePath();c.fill();}
  shape();c.strokeStyle='#04050d';c.lineWidth=5;c.stroke();
  if(part===0){c.strokeStyle='#f7d21a';c.lineWidth=2;c.setLineDash([7,6]);for(const off of [-h/2+8,h/2-8]){c.beginPath();xs.forEach((x,i)=>{if(Math.abs(x)>hw-10)return;c.lineTo(x,off+Y(x));});c.stroke();}c.setLineDash([]);}
  if(part===2){// the banner is burning at the edges
   c.save();c.globalCompositeOperation='lighter';for(const x of xs){const fl=0.5+0.5*Math.sin(t*0.2+x*0.3);for(const y of [top(x),bot(x)]){const gg=c.createRadialGradient(x,y,1,x,y,12+fl*6);gg.addColorStop(0,`rgba(255,${140+fl*80|0},40,${0.5+fl*0.3})`);gg.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=gg;c.fillRect(x-20,y-20,40,40);}}
   for(let i=0;i<10;i++){const p2=((t*0.01+i*0.1)%1),x=-hw+hash(i*5)*2*hw;c.fillStyle=`rgba(255,${180-p2*100|0},60,${1-p2})`;c.beginPath();c.arc(x+Math.sin(t*0.05+i)*6,top(x)-p2*40,1.5+(1-p2)*1.5,0,TAU);c.fill();}c.restore();}
  if(part===3){c.strokeStyle='#e8b23a';c.lineWidth=2.5;c.beginPath();xs.forEach((x,i)=>{if(Math.abs(x)>hw-6)return;c.lineTo(x,-h/2+6+Y(x));});c.stroke();c.setLineDash([2,5]);c.lineWidth=1.5;c.beginPath();xs.forEach((x,i)=>{if(Math.abs(x)>hw-6)return;c.lineTo(x,-h/2+11+Y(x));});c.stroke();c.setLineDash([]);}
  // ---- the words ----
  if(k>=1){let fs=40;c.font=nlFont(fs);while(c.measureText(text).width+text.length*4>hw*2-60&&fs>20){fs-=2;c.font=nlFont(fs);}
   c.textAlign='center';c.textBaseline='middle';const sp=Math.min(8,(hw*2-80-c.measureText(text).width)/text.length);const tw=c.measureText(text).width+sp*(text.length-1);let x=-tw/2;
   const sewn=part===0?clamp((lt-84)/50,0,1):1;    // Part I: the thread sews the letters in
   PT.er=PT.er||{i:-1,t:0};if(part===1){PT.er.t++;if(PT.er.t>200){PT.er.t=0;PT.er.i=Math.floor(Math.random()*text.length);}}
   const pos=[];
   for(let i=0;i<text.length;i++){const ch=text[i],w=c.measureText(ch).width,mx=x+w/2,y=Y(mx)+1,r=Math.atan(slope(mx));pos.push([mx,y]);
    c.save();c.translate(mx,y);c.rotate(r);
    if(part===0){const vis=clamp(sewn*text.length-i,0,1);if(vis>0){c.globalAlpha=vis;c.lineWidth=8;c.strokeStyle='#04050d';c.strokeText(ch,0,0);
      const g=c.createLinearGradient(0,-fs/2,0,fs/2);g.addColorStop(0,'#fff6c8');g.addColorStop(0.5,'#f7d21a');g.addColorStop(1,'#c88a0a');c.fillStyle=g;c.fillText(ch,0,0);
      c.setLineDash([3,3]);c.lineWidth=1.2;c.strokeStyle='rgba(255,250,220,0.9)';c.strokeText(ch,0,0);c.setLineDash([]);}}
    else if(part===1){// pencil letters; one keeps getting rubbed out and sketched back
     const er=PT.er.i===i?Math.max(0,1-Math.abs(PT.er.t-60)/50):0;c.globalAlpha=1-er*0.85;
     c.lineWidth=1.2;c.strokeStyle='rgba(30,30,38,0.9)';for(let j=0;j<3;j++){c.save();c.translate((hash(i*7+j)-0.5)*1.6,(hash(i*3+j)-0.5)*1.6);c.strokeText(ch,0,0);c.restore();}
     c.fillStyle='rgba(60,60,70,0.55)';c.fillText(ch,0,0);c.globalAlpha*=0.35;c.strokeStyle='#333';c.lineWidth=0.8;for(let j=-fs/2;j<fs/2;j+=4){c.beginPath();c.moveTo(-w/2,j);c.lineTo(-w/2+8,j-8);c.stroke();}
     if(er>0){c.globalAlpha=er*0.7;c.fillStyle='rgba(240,140,160,0.6)';c.fillRect(-w*0.7,-fs*0.6,w*1.4,fs*1.2);}}
    else if(part===2){// molten metal
     const fl=0.85+0.15*Math.sin(t*0.15+i*1.3);c.lineWidth=8;c.strokeStyle='#120402';c.strokeText(ch,0,0);c.shadowColor=`rgba(255,110,20,${0.9*fl})`;c.shadowBlur=18;
     const g=c.createLinearGradient(0,-fs/2,0,fs/2);g.addColorStop(0,'#fff4c0');g.addColorStop(0.4,`rgb(255,${190*fl|0},60)`);g.addColorStop(1,'#c02a06');c.fillStyle=g;c.fillText(ch,0,0);c.shadowBlur=0;
     c.strokeStyle='rgba(60,10,0,0.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(-w*0.2,-fs*0.3);c.lineTo(w*0.05,-fs*0.05);c.lineTo(-w*0.1,fs*0.2);c.stroke();}
    else{// heroic gold on the war banner
     c.lineWidth=9;c.strokeStyle=BLU?'#040a24':'#2a0604';c.strokeText(ch,0,0);c.lineWidth=4;c.strokeStyle='#7a4a06';c.strokeText(ch,0,0);c.shadowColor='rgba(255,200,80,0.55)';c.shadowBlur=10;
     const g=c.createLinearGradient(0,-fs/2,0,fs/2);g.addColorStop(0,'#fff8d0');g.addColorStop(0.35,'#ffd84a');g.addColorStop(0.55,'#d8960e');g.addColorStop(0.75,'#ffe27a');g.addColorStop(1,'#a8680a');c.fillStyle=g;c.fillText(ch,0,0);c.shadowBlur=0;}
    c.restore();x+=w+sp;}
   if(part===0&&sewn<1){// the needle and its thread, sewing
    const n=Math.min(text.length-1,Math.floor(sewn*text.length)),p=pos[n];if(p){c.save();c.strokeStyle='#f7d21a';c.lineWidth=1.5;c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]+40,p[1]-60,p[0]+90,p[1]-30);c.stroke();
     c.translate(p[0]+10,p[1]-14);c.rotate(-0.8);c.fillStyle='#e8eef8';c.fillRect(-2,-22,4,34);c.strokeStyle='#04050d';c.lineWidth=1;c.strokeRect(-2,-22,4,34);c.restore();}}
   if(part===0){c.save();c.globalCompositeOperation='lighter';const gx=((t*3)%(tw*2.2))-tw*1.1;const gg=c.createLinearGradient(gx-30,0,gx+30,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(0.5,'rgba(255,240,180,0.35)');gg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gg;c.fillRect(-hw,-h/2,2*hw,h);c.restore();}
   if(part===3){c.save();c.globalCompositeOperation='lighter';const gx=((t*3)%(tw*2.4))-tw*1.2;const gg=c.createLinearGradient(gx-26,0,gx+26,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(0.5,'rgba(255,240,190,0.45)');gg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gg;c.fillRect(-hw,-h/2,2*hw,h);
    const sp2=pos[Math.floor((t/40)%pos.length)];if(sp2){const k2=(t%40)/40;c.fillStyle=`rgba(255,250,220,${1-k2})`;c.translate(sp2[0]+6,sp2[1]-fs*0.35);c.rotate(k2);c.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,rr=q%2?2:9*(1-k2*0.5);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.fill();}c.restore();}
   if(false&&part===3&&(t%170)<14){// lightning jumps between two letters
    const a=pos[Math.floor(hash((t/170|0)*3)*pos.length)],b=pos[Math.floor(hash((t/170|0)*7+1)*pos.length)];if(a&&b&&a!==b){c.save();c.globalCompositeOperation='lighter';const pts=[[a[0],a[1]-fs*0.5]];for(let s=1;s<7;s++){const f2=s/7;pts.push([a[0]+(b[0]-a[0])*f2+(Math.random()-0.5)*16,a[1]-fs*0.5-Math.sin(f2*Math.PI)*28+(Math.random()-0.5)*10]);}pts.push([b[0],b[1]-fs*0.5]);
     for(const [lw,cc] of [[7,'rgba(170,120,255,0.35)'],[2.5,'rgba(230,210,255,0.95)']]){c.lineWidth=lw;c.strokeStyle=cc;c.beginPath();pts.forEach((p2,i)=>i?c.lineTo(p2[0],p2[1]):c.moveTo(p2[0],p2[1]));c.stroke();}c.restore();}}}
  c.restore();};}
// Settings → Display
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'New',old:'Old'};
  const c1=()=>{s.menuBg=(s.menuBg||'new')==='new'?'old':'new';saveGame();},c2=()=>{s.partTitle=(s.partTitle||'new')==='new'?'old':'new';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Menu backgrounds',label:'Menu backgrounds: '+N[s.menuBg||'new'],value:N[s.menuBg||'new'],adj:c1,act:c1,group:'DISPLAY'},
   {name:'Part title style',label:'Part title style: '+N[s.partTitle||'new'],value:N[s.partTitle||'new'],adj:c2,act:c2,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined'){SET_TIPS['Menu backgrounds']='New: each Part gets a full, lit, moving title-screen scene like the ending menu. Old: the previous backgrounds.';SET_TIPS['Part title style']='New: the part name under STICK STORY is styled to match its Part (stitched gold thread, pencil being erased, molten metal, chrome and lightning). Old: the plain ribbon.';}
  return out;};}
