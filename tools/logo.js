// ===================== v30: the logo follows the story =====================
// The subtitle is the name of the part you're in, big, stretched from the S of STICK to the Y of STORY.
// Blue and Yellow get proper poses on the letters. (Rewrites the original logo routine in place.)
function logoPart(){try{const k=sceneKind();return PARTS[Math.min(k,PARTS.length-1)]||PARTS[0];}catch(e){return {name:'Threads of Ink',col:'#f7d21a'};}}
function logoSub(){return logoPart().name.toUpperCase();}
function logoSubCol(k,st){const words=st.split(' ');let i=0,w=0;for(;w<words.length;w++){if(k<i+words[w].length)break;i+=words[w].length+1;}
 const word=words[Math.min(w,words.length-1)];if(word==='OF'||word==='&'||word==='THE')return '#9fb4ff';return w===words.length-1?(logoPart().col||'#f7d21a'):'#ffffff';}
const LOGO_POSE={
 blueLand:{hip:[0,-15],neck:[9,-33],head:[13,-46],hF:[15,0],hB:[-16,-30],fF:[11,0],fB:[-13,-1]},// superhero landing, fist on the letter
 yellowStand:{hip:[0,-31],neck:[-1,-55],head:[-1,-68],hF:[6,-30],hB:[-5,-30],fF:[9,0],fB:[-9,0]}};

// cooler poses on the letters, breathing a little
function logoBluePose(t){const b=Math.sin(t*0.05)*1.2;return {hip:[-2,-25+b*0.3],neck:[7,-47+b],head:[11,-60+b],hF:[31,-42+b*0.6],hB:[-19,-36+b*0.5],fF:[14,0],fB:[-16,0]};}
function logoYellowPose(t){const b=Math.sin(t*0.045+1)*1;return {hip:[2,-18+b*0.3],neck:[10,-37+b],head:[14,-50+b],hF:[18,0],hB:[-11,-31+b*0.5],fF:[10,0],fB:[-14,-2]};}
// lightning crackling in Blue's fist
function logoSpark(r,t){if(!r||!r.hand)return;const [hx,hy]=r.hand;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(hx,hy,22,'rgba(120,220,255,0.55)');
 for(let i=0;i<3;i++){if(hash(((t>>2)+i*7)*3)<0.35)continue;const a=hash((t>>2)*5+i*13)*TAU,l=14+hash(i*9+(t>>2))*16;try{bolt(hx,hy,hx+Math.cos(a)*l,hy+Math.sin(a)*l,'#9fe6ff',2,i+(t>>2));}catch(e){}}ctx.restore();}
// the subtitle sits on a rough stroke of ink
function logoSwash(c,X0,X1,yb,t,se){if(se<=0)return;const x0=X0-40,x1=X0-40+(X1-X0+90)*se,cy=yb-38,h=58;c.save();
 {const pc=logoPart().col||'#f7d21a';const g=c.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,'rgba(10,12,28,0.95)');g.addColorStop(1,hexA(pc,0.35));c.fillStyle=g;}c.beginPath();c.moveTo(x0,cy-h*0.42);
 for(let x=x0;x<=x1;x+=14){c.lineTo(x,cy-h*0.5+hash(x*0.7)*9-4+Math.sin(x*0.02)*3);}
 c.lineTo(x1+18,cy-h*0.1);c.lineTo(x1+4,cy+h*0.3);
 for(let x=x1;x>=x0;x-=14){c.lineTo(x,cy+h*0.5-hash(x*1.3)*9+4+Math.sin(x*0.025+1)*3);}
 c.lineTo(x0-16,cy+h*0.1);c.closePath();c.fill();
 // dry-brush streaks and the part-coloured edge
 c.strokeStyle='rgba(6,8,20,0.6)';c.lineWidth=2;for(let i=0;i<6;i++){const y=cy-h*0.5+i*h/5;c.beginPath();c.moveTo(x1-hash(i)*60,y);c.lineTo(x1+20+hash(i*3)*40,y+2);c.stroke();}
 c.strokeStyle=logoPart().col||'#f7d21a';c.lineWidth=3;c.beginPath();for(let x=x0;x<=x1;x+=14){const y=cy+h*0.5-hash(x*1.3)*9+4+Math.sin(x*0.025+1)*3;x===x0?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();
 c.restore();}

// ===================== v30.2: a proper game logo =====================
// 3D extruded wordmark (icy-electric STICK, molten-gold STORY) on an ink-splash emblem,
// the part name on a folded ribbon, Blue and Yellow standing on the flat tops of the two T's.
const NL={c:null,x:null,w:null,wx:null,t0:null,last:0,mo:{}};
function nlInit(){if(NL.c)return;NL.c=document.createElement('canvas');NL.c.width=1800;NL.c.height=1100;NL.x=NL.c.getContext('2d');NL.w=document.createElement('canvas');NL.w.width=1800;NL.w.height=1100;NL.wx=NL.w.getContext('2d');}
const NL_FONTS={game:()=>`900 SIZEpx ${FONT}`,anton:()=>"400 SIZEpx LogoAnton",archivo:()=>"400 SIZEpx LogoArchivo",mont:()=>"italic 900 SIZEpx LogoMontItalic",bitter:()=>"900 SIZEpx LogoBitter"};
function nlFont(size){const k=NL.fontKey||G.save.set.logoFont||'game';return (NL_FONTS[k]||NL_FONTS.game)().replace('SIZE',Math.round(size*({anton:1.12,archivo:0.86,mont:0.92,bitter:0.95}[NL.fontKey||G.save.set.logoFont]||1)));}
function nlWord(c,word,x0,base,size,top,bot,ext,extCol,lt,delay,t,fx){// returns letter boxes
 const W2=NL.wx;W2.setTransform(1,0,0,1,0,0);W2.clearRect(0,0,1800,1100);W2.setTransform(1,0,0,1,400,280);W2.font=nlFont(size);W2.textBaseline='alphabetic';W2.lineJoin='round';
 const out=[];let x=x0;const cap=W2.measureText('T').actualBoundingBoxAscent||size*0.72;
 for(let i=0;i<word.length;i++){const ch=word[i],w=W2.measureText(ch).width;
  const k=clamp((lt-delay-i*5)/14,0,1),e=k<1?1-Math.pow(1-k,3):1,bounce=k<1?0:Math.max(0,Math.sin((lt-delay-i*5-14)*0.45))*Math.max(0,1-(lt-delay-i*5-14)/20)*8;
  const F=fx?fx(i):null;const dy=-(1-e)*260-bounce+Math.sin(t*0.035+i*0.8)*2+(F?F.dy:0),rot=(hash(i*7+size)-0.5)*0.07;
  out.push({ch,x,w,base:base+dy,top:base+dy-cap*(F?F.sy:1),rot,a:Math.min(1,k*3),sy:F?F.sy:1,glow:F?F.glow:0});x+=w-size*0.03;}
 // extrusion (the 3D side), then outline, then the gradient face
 for(const L of out){if(L.a<=0)continue;W2.save();W2.globalAlpha=L.a;W2.translate(L.x+L.w/2,L.base);W2.rotate(L.rot);W2.scale(1/Math.sqrt(L.sy),L.sy);
  for(let k=ext;k>=1;k--){W2.fillStyle=k===ext?'#02030a':extCol;W2.fillText(L.ch,-L.w/2+k*0.55,k);}
  W2.lineWidth=size*0.17;W2.strokeStyle='#04050d';W2.strokeText(L.ch,-L.w/2,0);
  const g=W2.createLinearGradient(0,-size*0.75,0,0);top.forEach((cc,j)=>g.addColorStop(j/(top.length-1)*0.55,cc));bot.forEach((cc,j)=>g.addColorStop(0.55+j/(bot.length-1)*0.45,cc));W2.fillStyle=g;W2.fillText(L.ch,-L.w/2,0);if(L.glow>0){W2.fillStyle=`rgba(230,250,255,${0.7*L.glow})`;W2.fillText(L.ch,-L.w/2,0);}
  W2.restore();}
 // glossy shine band and a moving glint, only on the letter faces
 W2.save();W2.globalCompositeOperation='source-atop';const by=base-size*0.62;const sh=W2.createLinearGradient(0,by-size*0.1,0,by+size*0.18);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(0.5,'rgba(255,255,255,0.38)');sh.addColorStop(1,'rgba(255,255,255,0)');W2.fillStyle=sh;W2.fillRect(0,by-size*0.1,1000,size*0.28);
 const gx=((t*4+size*3)%1600)-300;const gg=W2.createLinearGradient(gx-60,0,gx+60,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(0.5,'rgba(255,255,255,0.55)');gg.addColorStop(1,'rgba(255,255,255,0)');W2.fillStyle=gg;W2.transform(1,0,-0.4,1,0,0);W2.fillRect(gx-60,-280,120,1100);W2.restore();
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(NL.w,0,0);c.restore();return out;}
const NL_DRIPS=[];
function nlEdge(i,n,t,spread){const a=i/n*TAU;let r=205+hash(i*13)*30+(i%9===0?40*hash(i):0);r+=Math.sin(t*0.02+i*0.7)*3;const sag=Math.max(0,Math.sin(a))*(10+6*Math.sin(t*0.01+i));return [Math.cos(a)*r*1.55*spread,(Math.sin(a)*r*0.78+sag)*spread];}
function nlEmblem(c,t,col,lt){const n=72;const k=clamp(lt/26,0,1),spread=k<1?1-Math.pow(1-k,3)*1+Math.sin(k*Math.PI)*0.12:1;const wet=clamp(1-(lt-26)/120,0,1);
 c.save();c.translate(500,272);
 // the sun behind it, once the ink is there
 const sun=clamp((lt-30)/45,0,1);c.globalAlpha=sun;
 const sg=c.createRadialGradient(0,-30,20,0,-30,620);sg.addColorStop(0,'rgba(255,244,214,0.5)');sg.addColorStop(0.3,hexA(col,0.2));sg.addColorStop(0.65,hexA(col,0.06));sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.fillRect(-700,-560,1400,1100);
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const a=i/16*TAU+t*0.0018,w=0.05+0.04*Math.sin(t*0.01+i);const g=c.createRadialGradient(0,0,180,0,0,620);g.addColorStop(0,'rgba(255,240,200,0.28)');g.addColorStop(0.6,'rgba(255,240,200,0.08)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,620,a,a+w);c.closePath();c.fill();}c.restore();c.globalAlpha=1;
 if(spread<=0.01){c.restore();return;}
 // the ink itself
 const path=()=>{c.beginPath();for(let i=0;i<=n;i++){const [x,y]=nlEdge(i%n,n,t,spread);c[i?'lineTo':'moveTo'](x,y);}c.closePath();};
 path();c.fillStyle='rgba(5,7,18,0.86)';c.fill();
 // still wet: a glossy sheen that dries off
 if(wet>0){c.save();path();c.clip();const wg=c.createLinearGradient(-300,-160,200,120);wg.addColorStop(0,`rgba(140,160,220,${0.0})`);wg.addColorStop(0.45,`rgba(170,190,255,${0.28*wet})`);wg.addColorStop(0.55,`rgba(170,190,255,${0.05*wet})`);wg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=wg;c.fillRect(-400,-260,800,520);c.restore();}
 // sunlight bleeding round the edge
 c.save();c.globalAlpha=sun;c.globalCompositeOperation='lighter';path();c.lineWidth=10;c.strokeStyle='rgba(255,230,170,0.16)';c.stroke();c.lineWidth=3;c.strokeStyle=hexA(col,0.7);c.stroke();c.restore();
 // spatter that flew out when it hit
 c.fillStyle='rgba(5,7,18,0.86)';for(let i=0;i<22;i++){const land=8+hash(i*11)*14;if(lt<land)continue;const a=hash(i*5)*TAU,r=250+hash(i*3)*90,x=Math.cos(a)*r*1.5,y=Math.sin(a)*r*0.75,rad=3+hash(i*7)*9;
  const pop=Math.min(1,(lt-land)/4),sq=pop<1?1+(1-pop)*0.6:1;c.beginPath();c.ellipse(x,y,rad*pop*sq,rad*pop/sq,0,0,TAU);c.fill();
  // each blob slowly runs downward
  const run=Math.min(rad*1.6+5,Math.max(0,lt-land-10)*0.06*(0.5+hash(i*17)));if(run>0){const w=rad*0.6;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*0.3,y+run*0.6,x,y+run+w*0.5);c.quadraticCurveTo(x+w*0.3,y+run*0.6,x+w,y);c.fill();}}
 // melting: drips stretch off the bottom edge and fall
 if(lt>40){if(NL_DRIPS.length<7&&Math.random()<0.02){const i=Math.floor(n*0.12+Math.random()*n*0.26);NL_DRIPS.push({i,len:0,sp:0.18+Math.random()*0.25,w:4+Math.random()*5,fall:-1});}
  for(const d of NL_DRIPS){const [x,y]=nlEdge(d.i,n,t,spread);if(d.fall<0){d.len+=d.sp;if(d.len>30+d.w*4)d.fall=0;}else d.fall+=1;
   c.fillStyle='rgba(5,7,18,0.9)';if(d.fall<0){c.beginPath();c.moveTo(x-d.w,y-2);c.quadraticCurveTo(x-d.w*0.4,y+d.len*0.6,x-d.w*0.6,y+d.len);c.arc(x,y+d.len,d.w*0.6,Math.PI,0,true);c.quadraticCurveTo(x+d.w*0.4,y+d.len*0.6,x+d.w,y-2);c.fill();}
   else{const fy=y+d.len+d.fall*d.fall*0.25;c.beginPath();c.ellipse(x,fy,d.w*0.6,d.w*0.9,0,0,TAU);c.fill();c.fillRect(x-1.5,y,3,Math.max(0,d.len-d.fall*3));}}
  for(let q=NL_DRIPS.length-1;q>=0;q--)if(NL_DRIPS[q].fall>60)NL_DRIPS.splice(q,1);}
 c.restore();}
function nlRibbon(c,text,cx,cy,col,lt,t){const k=clamp((lt-60)/24,0,1);if(k<=0)return;const e=1-Math.pow(1-k,3);const hw=330*e,h=56;
 // the banner ripples in the wind: a wave runs along it (the ends move most), the words ride the cloth
 const ph=t*0.05,amp=4.5*Math.min(1,(lt-60)/40);
 const arch=x=>-8*(1-(x/Math.max(1,hw))**2);
 const wv=x=>amp*Math.sin(x/Math.max(1,hw)*3.2-ph)*(0.4+0.6*Math.abs(x/Math.max(1,hw)));
 const Y=x=>arch(x)+wv(x),slope=x=>(Y(x+2)-Y(x-2))/4;
 c.save();c.translate(cx,cy);
 const dk=shade(col,-0.45),dd=shade(col,-0.65);
 for(const s of [-1,1]){const o=Y(s*hw);c.save();c.translate(0,o-arch(s*hw));
  c.fillStyle=dk;c.beginPath();c.moveTo(s*(hw-20),-h/2+14);c.lineTo(s*(hw+50),-h/2+14+wv(s*(hw+50))*0.6);c.lineTo(s*(hw+28),h/2-6+14-h/4);c.lineTo(s*(hw+50),h/2+14+wv(s*(hw+50))*0.6);c.lineTo(s*(hw-20),h/2+14);c.closePath();c.fill();c.strokeStyle='#04050d';c.lineWidth=4;c.stroke();
  c.fillStyle=dd;c.beginPath();c.moveTo(s*(hw-20),h/2+14);c.lineTo(s*hw,h/2);c.lineTo(s*hw,h/2+14);c.closePath();c.fill();c.restore();}
 const N=48,xs=[];for(let i=0;i<=N;i++)xs.push(-hw+2*hw*i/N);
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,shade(col,0.25));g.addColorStop(0.5,col);g.addColorStop(1,dk);c.fillStyle=g;
 c.beginPath();xs.forEach((x,i)=>{i?c.lineTo(x,-h/2+Y(x)):c.moveTo(x,-h/2+Y(x));});for(let i=N;i>=0;i--)c.lineTo(xs[i],h/2+Y(xs[i]));c.closePath();c.fill();
 // folds: light where the cloth faces up, shade where it turns away
 for(let i=0;i<N;i++){const x0=xs[i],x1=xs[i+1],sl=slope((x0+x1)/2);
  c.fillStyle=sl<0?`rgba(255,255,255,${Math.min(0.22,-sl*0.9)})`:`rgba(0,0,0,${Math.min(0.28,sl*1.1)})`;
  c.beginPath();c.moveTo(x0,-h/2+Y(x0));c.lineTo(x1,-h/2+Y(x1));c.lineTo(x1,h/2+Y(x1));c.lineTo(x0,h/2+Y(x0));c.closePath();c.fill();}
 c.beginPath();xs.forEach((x,i)=>{i?c.lineTo(x,-h/2+Y(x)):c.moveTo(x,-h/2+Y(x));});for(let i=N;i>=0;i--)c.lineTo(xs[i],h/2+Y(xs[i]));c.closePath();c.strokeStyle='#04050d';c.lineWidth=5;c.stroke();
 c.strokeStyle='rgba(255,255,255,0.35)';c.lineWidth=2;c.setLineDash([10,8]);
 for(const off of [-h/2+8,h/2-8]){c.beginPath();xs.forEach((x,i)=>{if(Math.abs(x)>hw-12)return;const y=off+Y(x);c.lineTo(x,y);});c.stroke();}c.setLineDash([]);
 if(k>=1){let fs=40;c.font=nlFont(fs);while(c.measureText(text).width+text.length*4>hw*2-60&&fs>20){fs-=2;c.font=nlFont(fs);}
  c.textAlign='center';c.textBaseline='middle';const sp=Math.min(8,(hw*2-80-c.measureText(text).width)/text.length);let tw=c.measureText(text).width+sp*(text.length-1);let x=-tw/2;
  for(let i=0;i<text.length;i++){const ch=text[i],w=c.measureText(ch).width,mx=x+w/2,y=Y(mx)+1,r=Math.atan(slope(mx));
   c.save();c.translate(mx,y);c.rotate(r);c.lineWidth=7;c.strokeStyle='#04050d';c.strokeText(ch,0,0);
   const lit=clamp(-slope(mx)*3,-1,1);c.fillStyle=lit>0?`rgb(255,255,255)`:`rgb(${Math.round(255+lit*45)},${Math.round(255+lit*45)},${Math.round(255+lit*35)})`;c.fillText(ch,0,0);c.restore();x+=w+sp;}}
 c.restore();}
function nlStand(c,L,col,pose,facing,jump,key,acc,rot,dx){if(!L||L.a<1)return;const fx=L.x+L.w/2+(dx||0),fy=L.top-2-(jump||0);withCtx(c,()=>{ctx.save();if(rot){ctx.translate(fx,fy-30);ctx.rotate(rot*facing);ctx.translate(-fx,-(fy-30));}const r=drawStick({x:fx,y:fy,pose,facing,color:col,scale:1.15,jitter:0.15,outline:'#02040c',outlineW:4});ctx.restore();try{acc(r);}catch(e){}});}
function newLogo(cx,cy,sc,t,a){nlInit();if(NL.t0==null||t<NL.last)NL.t0=t;NL.last=t;const lt=t-NL.t0;const c=NL.x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1800,1100);c.setTransform(1,0,0,1,400,280);c.lineJoin='round';
 const P=logoPart(),col=P.col||'#f7d21a';
 nlEmblem(c,t,col,lt);
 const A=nlAnim(lt);{const B=nlBlue(lt,t),Y=nlYellow(lt,t);A.stomp=B.stomp||0;A.stompY=Y.stomp||0;A.flash=B.bolt||0;}
 const S1=nlWord(c,'STICK',135,236,170,['#ffffff','#c8f2ff'],['#6fd2ff','#1e8fe0'],14,'#0b3a7a',lt,0,t,i=>nlLetterFx(A,0,i));
nlYellowClimb(c,lt,t);
 const S2=nlWord(c,'STORY',300,400,150,['#fffbe0','#ffe27a'],['#ffb52a','#e8740a'],14,'#7a3a06',lt,18,t,i=>nlLetterFx(A,1,i));
 // electricity crawling over STICK
 if(lt>34&&(t>>2)%3!==0){c.save();c.globalCompositeOperation='lighter';for(let b=0;b<2;b++){const L=S1[Math.floor(hash(((t>>3)+b*5)*11)*5)];let x=L.x+hash(t+b)*L.w,y=L.top+10;const pts=[[x,y]];for(let k=0;k<5;k++){x+=(hash(t*3+k*17+b)-0.5)*60;y+=24;pts.push([x,y]);}
   for(const [w,cc] of [[9,'rgba(80,200,255,0.3)'],[3.5,'rgba(160,235,255,0.95)'],[1.4,'#fff']]){c.lineWidth=w;c.strokeStyle=cc;c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}}c.restore();}
 // ink dripping from STORY, embers rising
 if(lt>50){for(let k=0;k<6;k++){const L=S2[k%5],dx=L.x+L.w*(0.3+hash(k*11)*0.4),ph=((t*0.006*(0.7+hash(k)*0.6))+hash(k*3))%1,len=ph*ph*90;c.fillStyle='#050505';c.fillRect(dx-3,L.base+6,6,len);c.beginPath();c.ellipse(dx,L.base+12+len,6,8+ph*4,0,0,TAU);c.fill();}
  c.save();c.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const L=S2[k%5],ph=(t*0.012+hash(k*5))%1;c.fillStyle=`rgba(255,${200-ph*120|0},60,${1-ph})`;c.beginPath();c.arc(L.x+L.w*hash(k*7)+Math.sin(t*0.05+k)*8,L.top-ph*110,2+2*(1-ph),0,TAU);c.fill();}c.restore();}
 NL.lastS2=S2;nlRibbon(c,logoSub(),500,486,col,lt,t);
 // Blue on STICK's T, Yellow on STORY's T: feet planted on the flat top bar
 if(lt>80){const B=nlBlue(lt,t),Y=nlYellow(lt,t);A.stomp=Math.max(A.stomp,B.stomp||0);A.stompY=Math.max(A.stompY||0,Y.stomp||0);
  nlStand(c,S1[1],'#1e9bff',B.pose,1,B.y,'b',r=>{accScarf(NL.mo.b||(NL.mo.b={}),r,1,'#7fd0ff',4,true,1.15);if(!B.air)logoSpark(r,t);if(B.bolt>0)nlSkyBolt(c,r,B.bolt,t);},B.rot,B.dx);
  if(!Y.climb)nlStand(c,S2[1],'#f7d21a',Y.pose,-1,Y.y,'y',r=>{accHeadband(NL.mo.y||(NL.mo.y={}),r,-1,'#1c2d8f',5,1.15);},Y.rot,Y.dx);}
 if(lt>44&&lt<50){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(255,255,255,${(50-lt)/6})`;c.fillRect(0,0,1000,540);c.restore();}
 const s=sc*1.05;ctx.save();ctx.globalAlpha*=a;ctx.translate(0,Math.sin(t*0.04)*3);ctx.drawImage(NL.c,cx-900*s,cy-550*s,1800*s,1100*s);ctx.restore();}
// the boss cutscene names too: never "Gold"
try{if(CAST.gold1)CAST.gold1.name='Future Yellow';if(CAST.gold2)CAST.gold2.name='Future Yellow, Fallen';}catch(e){}

// ---------- the logo's little show: a 7-second loop once it has landed ----------
function nlAnim(lt){const A={bJump:0,bTuck:0,bolt:0,bPunch:0,yJump:0,yTuck:0,wave:0,ripple:-1,stompL:-1,stomp:0,flash:0};if(lt<170)return A;const p=(lt-170)%420;
 // Blue jumps off his T and lands with a stomp
 if(p<44){const u=p/44;A.bJump=Math.sin(u*Math.PI)*48;A.bTuck=Math.sin(u*Math.PI);}
 if(p>=44&&p<56){A.stompL=1;A.stomp=1-(p-44)/12;}
 // a wave runs through all the letters
 if(p>=90&&p<160)A.ripple=(p-90)/70;
 // Blue punches a bolt into the sky; STICK lights up
 if(p>=200&&p<236){A.bPunch=Math.min(1,(p-200)/6);A.bolt=1-(p-206)/30;if(p<206)A.bolt=0;A.flash=A.bolt;}
 // Yellow hops, then waves
 if(p>=270&&p<306){const u=(p-270)/36;A.yJump=Math.sin(u*Math.PI)*46;A.yTuck=Math.sin(u*Math.PI);}
 if(p>=306&&p<318){A.stompY=1-(p-306)/12;}
 if(p>=330&&p<400)A.wave=Math.sin((p-330)/70*Math.PI);
 return A;}
function nlLetterFx(A,word,i){let dy=0,sy=1,glow=0;const n=word===0?i:i+5;
 if(A.ripple>=0){const d=A.ripple*12-n;if(d>0&&d<2)dy-=Math.sin(d/2*Math.PI)*14;}
 if(word===0&&i===1&&A.stomp>0){sy=1-0.18*A.stomp;dy+=6*A.stomp;}
 if(word===1&&i===1&&A.stompY>0){sy=1-0.15*A.stompY;dy+=5*A.stompY;}
 if(word===0&&A.flash>0)glow=A.flash;
 return {dy,sy,glow};}
function nlBluePose(A,b){const k=A.bTuck,pu=A.bPunch;
 const base={hip:[0,-27+b*0.3],neck:[4,-50+b],head:[6,-63+b],hF:[18,-46+b],hB:[8,-42+b],fF:[12,0],fB:[-12,0]};
 if(k>0){return {hip:[0,-27-6*k],neck:[4,-50-4*k],head:[6,-63-4*k],hF:[18-6*k,-46+10*k],hB:[8-14*k,-42+8*k],fF:[12-4*k,-14*k],fB:[-12+4*k,-10*k]};}
 if(pu>0){return {hip:[0,-27],neck:[3,-51],head:[4,-64],hF:[10,-46-48*pu],hB:[-6,-38],fF:[12,0],fB:[-12,0]};}
 return base;}
function nlYellowPose(A,b,t){const k=A.yTuck;
 if(k>0)return {hip:[0,-30-6*k],neck:[-1,-54-4*k],head:[-2,-67-4*k],hF:[-12,-40+8*k],hB:[12,-40+8*k],fF:[9-3*k,-16*k],fB:[-9+3*k,-12*k]};
 if(A.wave>0){const w=Math.sin(t*0.5)*8*A.wave;return {hip:[0,-30+b*0.3],neck:[-1,-54+b],head:[-2,-67+b],hF:[-14+w,-84*A.wave-36*(1-A.wave)],hB:[11,-36],fF:[9,0],fB:[-9,0]};}
 return {hip:[0,-30+b*0.3],neck:[-1,-54+b],head:[-2,-67+b],hF:[-10,-36],hB:[11,-36],fF:[9,0],fB:[-9,0]};}
function nlSkyBolt(c,r,k,t){if(k<=0||!r.hand)return;const [hx,hy]=r.hand;c.save();c.globalCompositeOperation='lighter';const pts=[[hx,hy]];let x=hx,y=hy;while(y>-20){y-=22;x+=(hash(y*3+(t>>1))-0.5)*34;pts.push([x,y]);}
 for(const [w,cc] of [[16,`rgba(80,200,255,${0.3*k})`],[6,`rgba(170,235,255,${k})`],[2.4,`rgba(255,255,255,${k})`]]){c.lineWidth=w;c.strokeStyle=cc;c.lineCap='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}
 glowDot(hx,hy,40*k,`rgba(160,230,255,${0.6*k})`);c.restore();}

// Blue falls out of the sky onto STICK's T and lands with a stomp
function nlBlueDrop(lt){const t0=80,land=104;if(lt>=land+12)return {y:0};if(lt<land){const u=(lt-t0)/(land-t0);return {y:(1-u*u)*420,tuck:0.6};}const k=1-(lt-land)/12;return {y:0,stomp:k,tuck:k*0.8};}

// ---------- stickman animation: keyframed, eased, with anticipation, flips and landings ----------
const LP={
 stand:{hip:[0,-28],neck:[3,-51],head:[5,-64],hF:[16,-46],hB:[7,-43],fF:[11,0],fB:[-11,0]},
 crouch:{hip:[0,-15],neck:[9,-35],head:[13,-47],hF:[19,-30],hB:[3,-27],fF:[13,0],fB:[-13,0]},
 tuck:{hip:[0,-32],neck:[3,-50],head:[5,-62],hF:[11,-41],hB:[3,-39],fF:[9,-19],fB:[-5,-17]},
 fall:{hip:[0,-30],neck:[0,-54],head:[0,-67],hF:[24,-68],hB:[-23,-63],fF:[11,-6],fB:[-9,-10]},
 hero:{hip:[0,-13],neck:[11,-31],head:[16,-42],hF:[17,0],hB:[-17,-27],fF:[15,0],fB:[-17,-1]},
 wind:{hip:[-2,-23],neck:[-1,-46],head:[0,-59],hF:[-7,-35],hB:[10,-46],fF:[12,0],fB:[-12,0]},
 punchUp:{hip:[1,-32],neck:[4,-56],head:[6,-69],hF:[9,-100],hB:[-9,-42],fF:[10,0],fB:[-10,-2]},
 // Yellow (facing left; same coords, mirrored)
 yStand:{hip:[0,-30],neck:[-1,-54],head:[-2,-67],hF:[-9,-35],hB:[10,-35],fF:[9,0],fB:[-9,0]},
 yHang:{hip:[0,-30],neck:[0,-54],head:[0,-67],hF:[-9,-86],hB:[9,-86],fF:[4,0],fB:[-5,2]},
 yPull:{hip:[0,-28],neck:[0,-52],head:[0,-64],hF:[-11,-62],hB:[11,-62],fF:[5,-4],fB:[-6,-2]},
 yKnee:{hip:[0,-18],neck:[4,-41],head:[6,-53],hF:[-12,-30],hB:[12,-30],fF:[8,-24],fB:[-8,0]},
 yDust:{hip:[0,-30],neck:[-1,-54],head:[-1,-67],hF:[2,-44],hB:[6,-40],fF:[9,0],fB:[-9,0]},
 yCrouch:{hip:[0,-17],neck:[6,-38],head:[9,-50],hF:[-6,-28],hB:[12,-26],fF:[11,0],fB:[-11,0]},
 yTuck:{hip:[0,-34],neck:[1,-53],head:[2,-65],hF:[-6,-42],hB:[8,-42],fF:[8,-20],fB:[-6,-18]},
 yWave:{hip:[0,-30],neck:[-1,-54],head:[-2,-67],hF:[-16,-88],hB:[10,-35],fF:[9,0],fB:[-9,0]}};
const sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u),eo=u=>1-Math.pow(1-clamp(u,0,1),3);
function kf(keys,f){if(f<=keys[0][0])return LP[keys[0][1]];for(let i=0;i<keys.length-1;i++){const [a,pa]=keys[i],[b,pb]=keys[i+1];if(f<b)return lerpPose(LP[pa],LP[pb],sm((f-a)/(b-a)));}return LP[keys[keys.length-1][1]];}
function breathe(p,t,ph){const b=Math.sin(t*0.05+ph)*0.9,w=Math.sin(t*0.017+ph)*1.4;const o={};for(const k in p)o[k]=[p[k][0]+(k[0]==='f'?0:w*(k==='hip'?1:0.6)),p[k][1]+(k[0]==='f'?0:b*(k==='hip'?0.3:1))];return o;}
function nlBlue(lt,t){
 // entrance: falls out of the sky spinning, superhero landing, stands up
 if(lt<130){if(lt<104){const u=(lt-80)/24;return {pose:LP.fall,y:(1-u*u)*430,rot:u*TAU*1.0,air:true};}
  const f=lt-104;return {pose:kf([[0,'hero'],[14,'hero'],[26,'stand']],f),y:0,stomp:f<10?1-f/10:0};}
 const p=(lt-170)%420;
 if(lt>=170&&p<64){// jump: crouch, launch with a front flip, land, absorb, rise
  if(p<8)return {pose:kf([[0,'stand'],[8,'crouch']],p),y:0};
  if(p<40){const u=(p-8)/32;return {pose:kf([[0,'crouch'],[4,'tuck'],[26,'tuck'],[32,'fall']],p-8),y:Math.sin(u*Math.PI)*62,rot:eo(u*1.1)*TAU,air:true};}
  return {pose:kf([[0,'crouch'],[10,'crouch'],[24,'stand']],p-40),y:0,stomp:p<50?1-(p-40)/10:0};}
 if(p>=200&&p<244){// wind up, punch a bolt into the sky, recoil
  const f=p-200;return {pose:kf([[0,'stand'],[7,'wind'],[11,'punchUp'],[30,'punchUp'],[44,'stand']],f),y:0,bolt:f>=10&&f<34?1-(f-10)/24:0};}
 return {pose:breathe(LP.stand,t,0),y:0};}
function nlYellow(lt,t){
 if(lt<NL_CLIMB_START)return {pose:LP.yStand,y:0,climb:true};
 if(lt<NL_CLIMB_END)return {climb:true};
 const e=lt-NL_CLIMB_END;if(e<26)return {pose:kf([[0,'yStand'],[5,'yDust'],[10,'yStand'],[15,'yDust'],[26,'yStand']],e),y:0};// dusts himself off
 const p=(lt-170)%420;
 if(lt>=170&&p>=270&&p<330){const f=p-270;// hop: crouch, tuck in the air, land soft
  if(f<8)return {pose:kf([[0,'yStand'],[8,'yCrouch']],f),y:0};
  if(f<38){const u=(f-8)/30;return {pose:kf([[0,'yCrouch'],[5,'yTuck'],[24,'yTuck'],[30,'yStand']],f-8),y:Math.sin(u*Math.PI)*48};}
  return {pose:kf([[0,'yCrouch'],[8,'yCrouch'],[22,'yStand']],f-38),y:0,stomp:f<46?1-(f-38)/8:0};}
 if(lt>=170&&p>=340&&p<410){const f=p-340,w=Math.sin(f*0.35)*7*sm(Math.min(f,70-f)/10);const P=kf([[0,'yStand'],[10,'yWave'],[60,'yWave'],[70,'yStand']],f);return {pose:Object.assign({},P,{hF:[P.hF[0]+w,P.hF[1]]}),y:0};}
 return {pose:breathe(LP.yStand,t,2),y:0};}
// Yellow climbs up from behind STORY's T: drawn before the letters, so the T hides him until he's over the top
const NL_CLIMB_START=112,NL_CLIMB_END=170;
function nlYellowClimb(c,lt,t){if(lt<NL_CLIMB_START||lt>=NL_CLIMB_END||!NL.lastS2)return;const L=NL.lastS2[1];if(!L)return;const f=lt-NL_CLIMB_START;
 const x=L.x+L.w/2,top=L.top;const pose=kf([[0,'yHang'],[12,'yHang'],[30,'yPull'],[44,'yKnee'],[58,'yStand']],f);
 const y=top+(f<12?62-f*0.5:f<30?56-(f-12)*1.6:f<44?27-(f-30)*1.4:Math.max(0,8-(f-44)*0.6));
 withCtx(c,()=>{const r=drawStick({x,y,pose,facing:-1,color:'#f7d21a',scale:1.15,jitter:0.15,outline:'#0c0602',outlineW:4});try{accHeadband(NL.mo.y||(NL.mo.y={}),r,-1,'#1c2d8f',5,1.15);}catch(e){}});}
