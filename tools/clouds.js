// ===================== v30: soft, sunlit clouds in layers =====================
// Painted once into sprites (cheap to draw), then drifted across the sky in three depths.
// They're slipped in right after each level paints its sky, so buildings and mountains stay in front.

const CLOUD_STYLE={sky:'day',lav:'day',desert:'cirrus',gold:'cirrus',ruin:'warm',storm:'storm',thunder:'storm',rainy:'storm',night:'night',grave:'night',ash:'night',street:'storm',downtown:'night',blood:'blood',escort:'day',city:'night',shadow:'blood'};
const CLOUD_COL={
 day:  {lite:'#ffffff',mid:'#eef2fa',shade:'#a9b6cf',rim:'#fffbe8',a:0.95,n:7},
 warm: {lite:'#fff3e0',mid:'#f5cfae',shade:'#a07c86',rim:'#ffe7b8',a:0.92,n:6},
 night:{lite:'#9aa4d0',mid:'#3c4466',shade:'#151a2c',rim:'#c8d2ff',a:0.8,n:6},
 storm:{lite:'#6a7392',mid:'#30364c',shade:'#11141f',rim:'#9aa6cc',a:0.95,n:8},
 cirrus:{lite:'#fff6e6',mid:'#ffe2c4',shade:'#e8b896',rim:'#fff2d8',a:0.55,n:4},
 blood:{lite:'#b05060',mid:'#4a1a26',shade:'#14060a',rim:'#ff8a8a',a:0.85,n:6}};
const CLOUD_SPR={};
function cirrusSprite(i,C){const w=700,h=160,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let r=(i+3)*4801;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
 // dry-air cirrus: long thin brushed streaks with hooked tails, high and faint
 x.lineCap='round';for(let k=0;k<26;k++){const y0=30+rnd()*100,x0=rnd()*w*0.4,len=200+rnd()*380,curl=(rnd()-0.5)*40;x.filter=`blur(${2+rnd()*3}px)`;
  x.strokeStyle=hexA(rnd()<0.5?C.lite:C.mid,0.35+rnd()*0.4);x.lineWidth=2+rnd()*7;x.beginPath();x.moveTo(x0,y0);x.bezierCurveTo(x0+len*0.35,y0-6+curl*0.3,x0+len*0.7,y0+curl,x0+len,y0+curl*1.4-10);x.stroke();}
 x.filter='none';const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d');mx.translate(w,0);mx.scale(-1,1);mx.drawImage(c,0,0);return {c,m,w,h};}
function cloudSprite(style,i){const key=style+i;if(CLOUD_SPR[key])return CLOUD_SPR[key];const C=CLOUD_COL[style];if(style==='cirrus')return CLOUD_SPR[key]=cirrusSprite(i,C);
 const w=600,h=230,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let r=(i+1)*7919+style.length*131;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
 const base=h*0.72,n=6+(rnd()*3|0);
 // one smooth mass: a few wide, soft shapes melted together (no cauliflower lumps)
 x.filter='blur(9px)';x.fillStyle='#fff';
 for(let k=0;k<n;k++){const u=(k+0.5)/n,big=Math.sin(u*Math.PI);const rx=70+big*90*(0.7+rnd()*0.5),ry=26+big*52*(0.7+rnd()*0.5);const px=50+u*(w-100)+(rnd()-0.5)*40;
  x.beginPath();x.ellipse(px,base-ry*0.55,rx,ry,0,0,TAU);x.fill();}
 x.beginPath();x.ellipse(w*0.5+(rnd()-0.5)*80,base-70-rnd()*20,120+rnd()*40,58+rnd()*14,0,0,TAU);x.fill();// the tall middle
 x.filter='blur(14px)';x.globalCompositeOperation='destination-out';x.fillRect(-40,base+6,w+80,h);// flat soft belly
 // shade the whole thing at once: lit top, soft shadow underneath
 x.filter='none';x.globalCompositeOperation='source-atop';
 const g=x.createLinearGradient(0,base-140,0,base+6);g.addColorStop(0,C.lite);g.addColorStop(0.55,C.mid);g.addColorStop(1,C.shade);x.fillStyle=g;x.fillRect(0,0,w,h);
 const sg=x.createRadialGradient(w*0.3,base-120,10,w*0.3,base-120,w*0.55);sg.addColorStop(0,hexA(C.rim,0.5));sg.addColorStop(1,hexA(C.rim,0));x.fillStyle=sg;x.fillRect(0,0,w,h);// glow on the side facing the light
 x.globalCompositeOperation='source-over';
 const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d');mx.translate(w,0);mx.scale(-1,1);mx.drawImage(c,0,0);
 return CLOUD_SPR[key]={c,m,w,h};}
function cloudLightRight(){try{if(typeof CEL!=='undefined'&&CEL)return CEL.x>W/2;}catch(e){}return false;}
function drawCloudLayers(style,cx,t,skyH){const C=CLOUD_COL[style];if(!C)return;const right=cloudLightRight();
 const layers=[[0.05,0.42,0.55,0.08],[0.11,0.62,0.75,0.16],[0.2,0.85,0.95,0.3]];// parallax, scale, alpha, drift
 ctx.save();
 layers.forEach(([par,sc,al,dr],L)=>{const n=C.n,span=W+700;
  for(let i=0;i<n;i++){const s=cloudSprite(style,(i+L*3)%6),k=sc*(0.75+hash(i*17+L*7)*0.5);
   const x=((hash(i*13+L*31)*span-cx*par-t*dr)%span+span)%span-350,y=(skyH||({day:0.3,warm:0.5,cirrus:0.32}[style]||0.55)*H)*(0.02+L*0.16+hash(i*5+L)*0.22);
   ctx.globalAlpha=al*C.a;ctx.drawImage(right?s.m:s.c,x,y,s.w*k,s.h*k);}});
 ctx.restore();}
// slip clouds in right after a background paints its sky (its first full-screen fill)
function withSkyClouds(fn,style,skyH){return function(cx,t,...rest){if(!style||(G.save.set.gfx&&GFX().clouds==='old'))return fn.call(this,cx,t,...rest);
 const c=ctx,fr=c.fillRect;let done=false;c.fillRect=function(x,y,w,h){fr.call(this,x,y,w,h);if(!done&&x<=0&&y<=0&&w>=W&&h>=H){done=true;try{drawCloudLayers(style,cx||0,t||G.t,skyH);}catch(e){}}};
 try{return fn.call(this,cx,t,...rest);}finally{delete c.fillRect;if(c.fillRect!==fr)c.fillRect=fr;}};}
for(const k in CLOUD_STYLE)if(THEMES[k]&&THEMES[k].bg)THEMES[k].bg=withSkyClouds(THEMES[k].bg,CLOUD_STYLE[k]);
// the menu skies
{const _ms=menuSky;menuSky=function(kind,t,camY){const st=kind===1?'day':kind===2?'night':kind===3?'storm':'night';return withSkyClouds(function(){return _ms(kind,t,camY);},st,H*0.5).call(this,t*0.5,t);};}
// the ending storm: real heavy clouds, lit from inside by the lightning
fsClouds=function(t,lit){drawCloudLayers('storm',t*0.4,t,H*0.5);if(lit>0.05){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(0.6,lit*0.5);drawCloudLayers('night',t*0.4,t,H*0.5);ctx.restore();}};
// graphics option
GFX_DEF.clouds='new';{const i=GFX_ROWS.findIndex(r=>r[0]==='depth');GFX_ROWS.splice(i+1,0,['clouds','Clouds',[['old','Classic'],['new','Soft & lit']]]);GFX_TIPS.clouds='Big soft clouds in layers, lit by the sun or moon.';}
