// ===================== v30: menu fixes + the ending menu =====================

// ---------- controller on the game-mode row: the title kept its clock stopped, so everything froze ----------
{const _u=update;update=function(){const t0=G.t,st=G.state;_u();if(st==='title'&&G.state==='title'&&G.t===t0){G.t++;G.menuIntro=(G.menuIntro||0)+1;}};}

// ---------- big game-mode panel: with 8 modes the names ran under the bubbles ----------
{const _dmp=drawModePicker;drawModePicker=function(o){if(!o.big)return _dmp(o);
 const t=G.t,k=o.k==null?1:o.k,n=MODES.length;const pw=760,ph=250,px=W-pw-30,py=H-ph-84,e=1-Math.pow(1-Math.min(1,k*1.6),3);
 ctx.save();ctx.translate((1-e)*(pw+60),0);
 ctx.fillStyle='rgba(6,6,12,0.88)';ctx.beginPath();ctx.moveTo(px+20,py);ctx.lineTo(px+pw,py-10);ctx.lineTo(px+pw-10,py+ph);ctx.lineTo(px,py+ph+8);ctx.closePath();ctx.fill();stroke('#f7d21a',3);ctx.stroke();
 brushText('GAME MODES',px+36,py+42,40,'#fff','left','#000');text('Pick how you want to live the story. You can change it later.',px+38,py+76,15,'#bbb','left',FONT,'700');
 const sp=Math.min(120,600/Math.max(1,n-1)),base=Math.min(40,sp*0.4);const L=[];
 MODES.forEach((m,i)=>{const kk=Math.max(0,Math.min(1,(k-0.35-i*0.08)/0.22));if(kk<=0)return;const pop=kk<1?1+Math.sin(kk*Math.PI)*0.35:1;const b=bigBubblePos(i),hov=o.hover===i;
  L.push({m,i,x:b.x,y:b.y-6,hov,kk,r:(hov?Math.min(46,base*1.2):base)*pop*Math.min(1,kk*1.5)});});
 // bubbles first (the hovered one last, on top), then every name on top of all of them
 for(const b of L.filter(b=>!b.hov).concat(L.filter(b=>b.hov)))modeBubble(b.m,b.x,b.y,b.r,b.hov,o.sel===b.i,t);
 for(const b of L){const words=b.m.name.split(' ');const lines=words.length>1&&sp<110?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[b.m.name];
  const sz=b.hov?13:11,y0=b.y+base*1.2+16;ctx.globalAlpha=Math.min(1,b.kk*2);
  lines.forEach((ln,j)=>{ctx.save();ctx.font=`900 ${sz}px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='rgba(6,6,12,0.95)';ctx.lineJoin='round';ctx.textAlign='center';ctx.strokeText(ln,b.x,y0+j*(sz+2));ctx.restore();text(ln,b.x,y0+j*(sz+2),sz,b.hov?b.m.col:'#ddd','center',FONT,'900');});ctx.globalAlpha=1;}
 if(o.hover!=null){const m=MODES[o.hover];text(m.desc,px+pw/2,py+ph-8,16,'#fff','center',FONT,'700');}
 ctx.restore();};}

// ---------- the menu after you've finished everything: a mountain storm worth the ending ----------
const FS={bolts:[],next:90,flash:0,sheet:0,mo:{}};
function fsRidge(x,seed,f){let r=0,a=1,q=f;for(let k=0;k<4;k++){const s=1-Math.abs(Math.sin(x*q+seed*(k+1)*1.3));r+=s*s*a;a*=0.5;q*=2.1;}return r/1.9;}
function fsBolt(x0,y0,y1){const pts=[[x0,y0]];let x=x0,y=y0;const br=[];while(y<y1){y+=rand(14,34);x+=rand(-26,26);pts.push([x,y]);if(Math.random()<0.13&&br.length<4){const b=[[x,y]];let bx=x,by=y;const d=Math.random()<0.5?-1:1;for(let j=0;j<rand(3,8);j++){by+=rand(12,26);bx+=d*rand(4,22);b.push([bx,by]);}br.push(b);}}return {pts,br,t:0,life:16};}
function fsSky(t){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07080f');g.addColorStop(0.45,'#161a2e');g.addColorStop(0.75,'#2a2c44');g.addColorStop(1,'#14151f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // a wide glow behind the storm, where the lightning lives
 const f=FS.flash;const gl=ctx.createRadialGradient(560,180,40,560,180,760);gl.addColorStop(0,`rgba(150,170,255,${0.10+f*0.45})`);gl.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);}
function fsClouds(t,lit){// rolling storm clouds, underside lit when lightning fires
 for(let layer=0;layer<3;layer++){const n=9,yb=40+layer*70,sp=0.08+layer*0.06;
  for(let i=0;i<n;i++){const x=((i*190+layer*95+t*sp)%(W+500))-250,y=yb+Math.sin(i*2.3+layer)*26,s=1+hash(i*5+layer*31)*0.8;
   for(let k=0;k<4;k++){const cx=x+k*60*s,cy=y+Math.sin(k*1.7+i)*12,rx=90*s,ry=44*s;const g=ctx.createRadialGradient(cx,cy+ry*0.5,4,cx,cy,rx);
    const b=lit*(0.6+0.4*hash(i+k*7));g.addColorStop(0,`rgba(${60+b*150|0},${64+b*150|0},${92+b*140|0},${0.55+layer*0.12})`);g.addColorStop(1,'rgba(14,15,26,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);ctx.fill();}}}
 if(FS.sheet>0){// lightning flickering inside the clouds, far away
  const g=ctx.createRadialGradient(FS.sx,FS.sy,10,FS.sx,FS.sy,260);g.addColorStop(0,`rgba(190,200,255,${FS.sheet*0.5})`);g.addColorStop(1,'rgba(190,200,255,0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,W,H*0.6);ctx.restore();}}
// jagged ranges made once (midpoint displacement), each with a big summit
function fsMakeRange(seed,n,rough,peaks){let a=[0,0];let amp=1;let r=seed;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
 a=[rnd()*0.3,rnd()*0.3];while(a.length<n){const b=[];for(let i=0;i<a.length-1;i++){b.push(a[i]);b.push((a[i]+a[i+1])/2+(rnd()-0.5)*amp);}b.push(a[a.length-1]);a=b;amp*=rough;}
 const lo=Math.min(...a),hi=Math.max(...a);return a.map((v,i)=>{const x=i/(a.length-1);let env=0.25;for(const [px,ph,pw] of peaks)env=Math.max(env,ph*Math.exp(-Math.pow((x-px)/pw,2)));return Math.max(0,((v-lo)/(hi-lo||1))*0.55+0.45)*env;});}
const FS_R=[{base:470,amp:420,col:'#262b44',snow:'#a8b4d8',ar:fsMakeRange(7,257,0.56,[[0.8,1,0.12],[0.34,0.66,0.11],[0.04,0.5,0.1]]),par:0.15,snowAt:0.62},
 {base:520,amp:260,col:'#171a2a',snow:'#6c7798',ar:fsMakeRange(91,257,0.58,[[0.3,0.9,0.12],[0.72,0.85,0.14]]),par:0.3,snowAt:0.72},
 {base:575,amp:150,col:'#0e1019',snow:null,ar:fsMakeRange(313,257,0.6,[[0.1,0.9,0.12],[0.6,0.7,0.2]]),par:0.5}];
// the city keeps going: lights on, cranes rebuilding what broke. He can't be part of it yet.
const FS_CITY=(()=>{const b=[];let x=150;let r=4242;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};while(x<1300){const w=14+rnd()*30,h=24+Math.pow(rnd(),1.6)*120*(1-Math.abs(x-760)/900);b.push({x,w,h,broken:rnd()<0.12,seed:rnd()*999});x+=w+rnd()*4;}return b;})();
function fsCity(t,f){const base=572;ctx.save();
 const g=ctx.createLinearGradient(0,base-170,0,base);g.addColorStop(0,'rgba(255,170,90,0)');g.addColorStop(1,'rgba(255,170,90,0.22)');ctx.fillStyle=g;ctx.fillRect(120,base-170,1180,170);// the glow the city puts in the rain
 for(const B of FS_CITY){const top=base-B.h;ctx.fillStyle=f>0.05?'#24273a':'#191b29';ctx.beginPath();ctx.moveTo(B.x,base);
   if(B.broken){ctx.lineTo(B.x,top+8);ctx.lineTo(B.x+B.w*0.35,top);ctx.lineTo(B.x+B.w*0.55,top+14);ctx.lineTo(B.x+B.w,top+6);}else{ctx.lineTo(B.x,top);ctx.lineTo(B.x+B.w,top);}ctx.lineTo(B.x+B.w,base);ctx.closePath();ctx.fill();
   for(let wy=top+6;wy<base-4;wy+=7)for(let wx=B.x+3;wx<B.x+B.w-3;wx+=6){const h=hash(B.seed+wx*3.1+wy*7.7);if(h<0.5)continue;const on=B.broken&&wy<top+30?0:(h>0.97?(Math.sin(t*0.05+h*90)>0?1:0.2):1);if(!on)continue;
     ctx.fillStyle=`rgba(255,${200+h*40|0},${110+h*60|0},${(0.35+0.45*h)*on})`;ctx.fillRect(wx,wy,2.2,2.6);}
   if(B.h>100&&!B.broken&&Math.sin(t*0.06+B.seed)>0.4){ctx.fillStyle='rgba(255,60,60,0.9)';ctx.fillRect(B.x+B.w/2-1,top-3,2.5,2.5);}}
 // cranes over the broken blocks — they're rebuilding
 for(const [cx,ch] of [[520,150],[1010,170]]){stroke('#2a2d40',2);line(cx,base,cx,base-ch);line(cx-40,base-ch+6,cx+70,base-ch+6);line(cx,base-ch-10,cx-40,base-ch+6);line(cx,base-ch-10,cx+70,base-ch+6);
  stroke('rgba(60,64,90,0.9)',1);const hk=cx+30+Math.sin(t*0.01+cx)*20;line(hk,base-ch+6,hk,base-ch+50);
  if((t+cx)%60<30){ctx.fillStyle='rgba(255,70,70,0.95)';ctx.fillRect(cx+68,base-ch+4,3,3);}}
 ctx.restore();}
function fsMountains(t,f){FS_R.forEach((R,li)=>{const n=R.ar.length,sx=(W+160)/(n-1),ox=-80+Math.sin(t*0.0015)*14*R.par;const Y=i=>R.base-R.amp*R.ar[i];
  ctx.beginPath();ctx.moveTo(ox,H);for(let i=0;i<n;i++)ctx.lineTo(ox+i*sx,Y(i));ctx.lineTo(ox+(n-1)*sx,H);ctx.closePath();
  const g=ctx.createLinearGradient(0,R.base-R.amp,0,R.base+40);g.addColorStop(0,shade(R.col,0.18+f*0.25));g.addColorStop(1,R.col);ctx.fillStyle=g;ctx.fill();
  if(R.snow){const D=i=>Math.max(0,R.ar[i]-R.snowAt)*R.amp*(1.1+0.5*hash(i*3+li))+(R.ar[i]>R.snowAt?6:0);ctx.beginPath();let i=0;
   while(i<n){if(R.ar[i]<=R.snowAt){i++;continue;}const a0=i;while(i<n&&R.ar[i]>R.snowAt)i++;const a1=i-1;
    ctx.moveTo(ox+a0*sx,Y(a0));for(let k=a0;k<=a1;k++)ctx.lineTo(ox+k*sx,Y(k)-1);for(let k=a1;k>=a0;k--)ctx.lineTo(ox+k*sx,Y(k)+D(k)*(k%2?0.75:1));ctx.closePath();}
   const sc=hex3(R.snow,255).map(v=>Math.min(255,v+f*90)|0);const sg=ctx.createLinearGradient(0,R.base-R.amp,0,R.base-R.amp*R.snowAt+30);sg.addColorStop(0,`rgba(${sc},${0.75+f*0.25})`);sg.addColorStop(1,`rgba(${sc},0.35)`);ctx.fillStyle=sg;ctx.fill();}
  // the edge facing the storm catches the lightning
  ctx.beginPath();for(let i=0;i<n;i++){const x=ox+i*sx;i?ctx.lineTo(x,Y(i)):ctx.moveTo(x,Y(i));}ctx.strokeStyle=`rgba(190,205,255,${0.12+f*(0.85-li*0.2)})`;ctx.lineWidth=li===0?1.5:2;ctx.stroke();
  const mg=ctx.createLinearGradient(0,R.base-50,0,R.base+50);mg.addColorStop(0,'rgba(110,120,160,0)');mg.addColorStop(0.5,`rgba(110,120,160,${0.14+f*0.15})`);mg.addColorStop(1,'rgba(110,120,160,0)');ctx.fillStyle=mg;
  for(let k=0;k<2;k++){const dx=((t*(0.15+k*0.1)+k*400)%(W*2))-W*0.5;ctx.save();ctx.translate(dx*0.2,0);ctx.fillRect(-200,R.base-50,W+400,100);ctx.restore();}
  if(li===1)fsCity(t,f);});}
function fsCliff(t,f){// the rock Yellow stands on, and boulders in front
 const top=548;ctx.fillStyle='#0a0b12';ctx.beginPath();ctx.moveTo(700,H);ctx.lineTo(712,top+60);ctx.lineTo(744,top+18);ctx.lineTo(790,top+6);ctx.lineTo(860,top);ctx.lineTo(950,top+2);ctx.lineTo(1010,top+12);ctx.lineTo(1050,top+40);ctx.lineTo(1100,top+34);ctx.lineTo(1170,top+70);ctx.lineTo(1240,top+60);ctx.lineTo(W+10,top+90);ctx.lineTo(W+10,H);ctx.closePath();ctx.fill();
 stroke(`rgba(${120+f*120|0},${130+f*110|0},${180+f*60|0},${0.35+f*0.6})`,2.5);ctx.beginPath();ctx.moveTo(712,top+60);ctx.lineTo(744,top+18);ctx.lineTo(790,top+6);ctx.lineTo(860,top);ctx.lineTo(950,top+2);ctx.lineTo(1010,top+12);ctx.lineTo(1050,top+40);ctx.stroke();
 stroke('rgba(255,255,255,0.05)',2);for(let i=0;i<9;i++){const x=730+i*58;line(x,top+30+hash(i)*30,x+20+hash(i*3)*20,top+90+hash(i*5)*60);}
 // foreground boulders, bottom left
 const rock=(x,y,w,h,s)=>{ctx.fillStyle='#07080d';ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x-w*0.38,y-h*0.7);ctx.lineTo(x-w*0.1,y-h);ctx.lineTo(x+w*0.25,y-h*0.86);ctx.lineTo(x+w/2,y-h*0.3);ctx.lineTo(x+w/2,y);ctx.closePath();ctx.fill();
  stroke(`rgba(150,165,220,${0.15+f*0.55})`,2);ctx.beginPath();ctx.moveTo(x-w*0.38,y-h*0.7);ctx.lineTo(x-w*0.1,y-h);ctx.lineTo(x+w*0.25,y-h*0.86);ctx.stroke();};
 rock(80,H+10,260,150);rock(300,H+20,180,90);rock(560,H+16,120,54);}
function fsYellow(t,f){// it's over. He can finally rest — sitting on the edge, slumped, nothing left to feel
 const x=752,y=563;const br=Math.sin(t*0.02)*0.6;
 const pose={hip:[0,-4],neck:[9,-27+br],head:[17,-36+br],hF:[10,-3],hB:[-6,-3],fF:[12,24+Math.sin(t*0.013)*1.2],fB:[6,27]};
 const r=drawStick({x,y,pose,facing:-1,color:'#e8b20a',scale:1.5,seed:2});
 try{accScarf(FS.mo,r,1,'#1c2d8f',1,false,1.5);tornBits(FS.mo,r,1,1.5);}catch(e){}
 if(f>0.05){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(r.head[0],r.head[1],60,`rgba(200,210,255,${f*0.3})`);ctx.restore();}}
// the old cabin and Blue's hideout, down in the valley: years later, broken and empty
function fsRuins(t,f){const base=652,rim=`rgba(170,185,240,${0.12+f*0.6})`,wall='#14141c',dark='#0a0a10';
 ctx.save();
 // ground they sit on
 ctx.fillStyle='#0c0d15';ctx.beginPath();ctx.moveTo(300,H);ctx.lineTo(330,base+2);ctx.lineTo(720,base-4);ctx.lineTo(760,H);ctx.closePath();ctx.fill();
 // the cabin: log walls half fallen, roof caved in, chimney leaning
 {const x=430,w=130,h=70,top=base-h;ctx.fillStyle=wall;ctx.beginPath();ctx.moveTo(x-w/2,base);ctx.lineTo(x-w/2,top+8);ctx.lineTo(x-w/2+30,top);ctx.lineTo(x-10,top+22);ctx.lineTo(x+18,top+12);ctx.lineTo(x+w/2-12,top+34);ctx.lineTo(x+w/2,top+30);ctx.lineTo(x+w/2,base);ctx.closePath();ctx.fill();
  stroke('rgba(0,0,0,0.5)',1.5);for(let yy=top+14;yy<base;yy+=9)line(x-w/2,yy,x+w/2-(yy<top+34?20:0),yy);
  stroke('#1c1a22',5);line(x-w/2-10,top+10,x-4,top-34);line(x-4,top-34,x+30,top-8);stroke('#1c1a22',3);line(x+10,top-20,x+40,top+18);line(x-30,top-10,x-22,top+20);// what's left of the roof frame
  ctx.fillStyle='#1a1a22';ctx.save();ctx.translate(x+38,top+6);ctx.rotate(0.18);ctx.fillRect(-9,-44,18,44);ctx.restore();// chimney, leaning
  ctx.fillStyle=dark;ctx.fillRect(x-40,top+30,20,18);ctx.fillRect(x+16,top+38,18,16);stroke('#2a2632',2);line(x-40,top+30,x-20,top+48);line(x+16,top+54,x+34,top+38);// boarded, broken windows
  ctx.fillStyle='#16151d';ctx.beginPath();ctx.moveTo(x+w/2,base);ctx.lineTo(x+w/2+30,base-6);ctx.lineTo(x+w/2+46,base);ctx.closePath();ctx.fill();// fallen logs
  stroke(rim,1.5);ctx.beginPath();ctx.moveTo(x-w/2,top+8);ctx.lineTo(x-w/2+30,top);ctx.lineTo(x-10,top+22);ctx.lineTo(x+18,top+12);ctx.stroke();
  text('YELLOW & VIOLET',x-6,top-44,10,`rgba(200,170,90,${0.25+f*0.4})`,'center',FONT,'900');}
 // Blue's hideout: roof gone on one side, a wall split open, the garage door hanging
 {const x=620,w=150,h=92,top=base-h;ctx.fillStyle='#161a24';ctx.beginPath();ctx.moveTo(x-w/2,base);ctx.lineTo(x-w/2,top);ctx.lineTo(x-6,top);ctx.lineTo(x+4,top+18);ctx.lineTo(x+20,top+8);ctx.lineTo(x+34,top+30);ctx.lineTo(x+w/2,top+26);ctx.lineTo(x+w/2,base);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0f121a';ctx.beginPath();ctx.moveTo(x-w/2-10,top);ctx.lineTo(x-20,top-48);ctx.lineTo(x+6,top-30);ctx.lineTo(x-6,top);ctx.closePath();ctx.fill();// half a roof
  stroke('rgba(30,155,255,0.25)',3);line(x-w/2,top+2,x-8,top+2);// the old blue trim, faded
  ctx.fillStyle=dark;ctx.fillRect(x-56,top+22,26,24);stroke('#2a2f3a',2);line(x-56,top+22,x-30,top+46);line(x-44,top+22,x-56,top+40);
  ctx.save();ctx.translate(x+12,base-44);ctx.rotate(0.12);ctx.fillStyle='#1a1e28';ctx.fillRect(0,0,40,44);stroke('rgba(0,0,0,0.6)',1.5);for(let k=1;k<5;k++)line(0,k*9,40,k*9);ctx.restore();// garage door hanging off
  ctx.fillStyle='#0a0c12';ctx.beginPath();ctx.moveTo(x+34,top+30);ctx.lineTo(x+46,top+60);ctx.lineTo(x+40,base);ctx.lineTo(x+56,base);ctx.lineTo(x+52,top+40);ctx.closePath();ctx.fill();// the crack
  ctx.save();ctx.translate(x-30,top-14);ctx.rotate(-0.22);ctx.fillStyle='#1b2130';ctx.fillRect(-36,-8,72,16);text("BLUE'S HIDE",-4,4,9,`rgba(127,200,255,${0.25+f*0.45})`,'center',FONT,'900');ctx.restore();// sign, hanging from one side
  stroke(rim,1.5);ctx.beginPath();ctx.moveTo(x-w/2-10,top);ctx.lineTo(x-20,top-48);ctx.lineTo(x+6,top-30);ctx.stroke();}
 // weeds and rubble
 ctx.fillStyle='#08090e';for(let i=0;i<22;i++){const rx=340+i*18+hash(i)*10,rh=3+hash(i*3)*7;ctx.beginPath();ctx.moveTo(rx-6,base+2);ctx.lineTo(rx,base-rh);ctx.lineTo(rx+7,base+2);ctx.fill();}
 stroke('rgba(40,60,40,0.6)',1.5);for(let i=0;i<30;i++){const gx=345+i*13,gh=6+hash(i*5)*10,sw=Math.sin(t*0.05+i)*3;line(gx,base,gx+sw,base-gh);}
 ctx.restore();}
function fsLightning(){FS.next--;if(FS.next<=0){FS.next=150+Math.random()*190|0;const x=Math.random()<0.6?rand(860,1180):rand(240,700);FS.bolts.push(fsBolt(x,-10,rand(300,430)));FS.flash=1;if(Math.random()<0.5){FS.next=Math.min(FS.next,18);}}
 if(Math.random()<0.012&&FS.sheet<=0){FS.sheet=1;FS.sx=rand(100,W-100);FS.sy=rand(60,220);}FS.sheet=Math.max(0,FS.sheet-0.06);
 FS.flash*=0.86;for(const b of FS.bolts)b.t++;FS.bolts=FS.bolts.filter(b=>b.t<b.life);}
function fsDrawBolts(){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
 for(const b of FS.bolts){const k=1-b.t/b.life,fl=(b.t<3||b.t%3!==1)?1:0.35;const path=p=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));};
  for(const [w,c] of [[18,`rgba(120,140,255,${0.18*k*fl})`],[7,`rgba(190,205,255,${0.55*k*fl})`],[2.5,`rgba(255,255,255,${k*fl})`]]){ctx.lineWidth=w;ctx.strokeStyle=c;path(b.pts);ctx.stroke();for(const br of b.br){ctx.lineWidth=w*0.55;path(br);ctx.stroke();}}}
 ctx.restore();}
function drawFinalScene(t,introK){const camY=(1-introK)*1600;fsLightning();const f=Math.min(1,FS.flash);
 ctx.save();ctx.translate(0,camY);fsSky(t);fsClouds(t,f+FS.sheet*0.4);fsDrawBolts();fsMountains(t,f);fsRuins(t,f);fsCliff(t,f);fsYellow(t,f);ctx.restore();
 try{drawRainLayer(t,1.25,0.85,H);}catch(e){}
 // wind-blown sparks of ink and rain spray across the scene
 for(let i=0;i<26;i++){const x=((i*173+t*(3+hash(i)*3))%(W+80))-40,y=(hash(i*7)*H+Math.sin(t*0.02+i)*30)%H;ctx.fillStyle=`rgba(200,210,240,${0.1+hash(i*3)*0.15})`;ctx.fillRect(x,y,3+hash(i)*5,1.4);}
 if(f>0.02){ctx.fillStyle=`rgba(210,220,255,${f*0.22})`;ctx.fillRect(0,0,W,H);}
 const v=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.6)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}
{const _ms=drawMenuScene;drawMenuScene=function(t,introK){if(sceneKind()===4&&G.save.set.endMenu!=='old')return drawFinalScene(t,introK);return _ms(t,introK);};}
drawTitleScene=function(){drawMenuScene(G.t,1);};
// the logo sat on top of the menu buttons in the ending menu — put it where it lives everywhere else
{const _dl=drawLogoNew;drawLogoNew=function(cx,cy,sc,t,a){if(cx===420&&cy===175&&sceneKind()===4){cx=W/2+230;cy=190;sc=0.66;}return _dl(cx,cy,sc,t,a);};}

// System → "Desktop shortcut": puts Stick Story (with its icon) on the desktop again
const SHORTCUT={msg:'Make one'};
{const _si=settingsItems;settingsItems=function(){const out=_si();if(!(window.stickApp&&stickApp.shortcut))return out;
  const go=()=>{SHORTCUT.msg='Making…';stickApp.shortcut().then(ok=>{SHORTCUT.msg=ok?'Done ✓ — check your desktop':'Couldn\'t make it';}).catch(()=>{SHORTCUT.msg='Couldn\'t make it';});};
  out.splice(out.length-1,0,{name:'Desktop shortcut',label:'Desktop shortcut: '+SHORTCUT.msg,value:SHORTCUT.msg,act:go,adj:()=>{},tip:'Puts a Stick Story shortcut, with its icon, on your desktop.'});return out;};}
