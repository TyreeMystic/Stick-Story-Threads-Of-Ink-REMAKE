// Original pixel-painted scenery, cached once per palette.
const PIXEL_SCENES=new Map();
function pixelScene(kind){
 if(PIXEL_SCENES.has(kind))return PIXEL_SCENES.get(kind);
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=160;
 const g=canvas.getContext('2d');let seed=kind==='city'?91:kind==='wild'?173:311;
 const randPixel=n=>{seed=(seed*16807)%2147483647;return seed%n;};
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const dark=kind==='city'?'#28243e':kind==='wild'?'#213740':'#40334f';
 const mid=kind==='city'?'#434064':kind==='wild'?'#35545a':'#594564';
 const light=kind==='city'?'#e8b67c':kind==='wild'?'#a7dab2':'#e6a6be';
 for(let x=0;x<640;x+=4){
  const y=108+Math.round(9*Math.sin(x*.028)+5*Math.sin(x*.071));
  rect(dark,x,y,4,160-y);
 }
 if(kind==='city'){
  for(let x=-12;x<640;){
   const w=20+randPixel(32),h=24+randPixel(52),y=120-h;
   rect(dark,x,y,w,h+25);rect(mid,x+3,y-3,w-6,3);
   if(randPixel(2))rect(dark,x+Math.floor(w/2),y-12,2,12);
   for(let yy=y+8;yy<112;yy+=9)for(let xx=x+5;xx<x+w-4;xx+=8)
    if(randPixel(5)===0)rect(light,xx,yy,3,4);
   if(randPixel(3)===0){
    const lx=x+w-5;rect(dark,lx,114,2,18);rect(light,lx-2,112,6,4);
    rect('#75627a',lx-5,117,12,2);
   }
   x+=w+3+randPixel(7);
  }
 }else if(kind==='wild'){
  for(let x=-8;x<650;x+=13+randPixel(15)){
   const y=44+randPixel(41),w=13+randPixel(11);
   rect(dark,x+Math.floor(w/2)-2,y+12,4,115-y);
   for(let j=0;j<5;j++)rect(j===0?mid:dark,x+j*2,y+j*8,Math.max(2,w-j*4),9);
   if(randPixel(3)===0){rect(mid,x-3,121,8,9);rect(light,x-5,119,12,3);}
   for(let j=0;j<4;j++)if(randPixel(2)){
    const fx=x-4+randPixel(20),fy=125+randPixel(8);
    rect(mid,fx,fy,2,7);rect(light,fx-2,fy-2,6,3);
   }
  }
 }else{
  for(let x=0;x<640;x+=24+randPixel(18)){
   const y=53+randPixel(44),w=12+randPixel(16);
   rect(dark,x,y,w,4);rect(mid,x+3,y+4,w-6,5);
   rect(dark,x+5,y+9,w-10,3);
   if(randPixel(2))rect(light,x+4,y-3,5,2);
  }
 }
 for(let x=0;x<640;x+=4){
  const y=133+Math.round(6*Math.sin(x*.037)+3*Math.sin(x*.1));
  rect(mid,x,y,4,160-y);
 }
 PIXEL_SCENES.set(kind,canvas);return canvas;
}
function pixelKind(th){
 if([THEMES.night,THEMES.sky,THEMES.street,THEMES.city,THEMES.downtown,THEMES.neon].includes(th))return 'city';
 if([THEMES.grave,THEMES.ruin,THEMES.desert,THEMES.gold,THEMES.storm].includes(th))return 'wild';
 return 'paper';
}
for(const th of Object.values(THEMES)){
 if(!th||typeof th.bg!=='function'||th.__pixelScene)continue;
 const bg=th.bg;th.__pixelScene=true;
 th.bg=function(cx,t){
  const r=bg.apply(this,arguments);
  if(!G.L||!(G.state==='play'||G.state==='pause')||G.save.set.worldMotion===false)return r;
  const sprite=pixelScene(pixelKind(th)),w=1280,offset=((-(cx||0)*.18%w)+w)%w;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.33;
  for(let x=offset-w;x<W;x+=w)ctx.drawImage(sprite,Math.round(x),160,w,320);
  ctx.restore();return r;
 };
}
// Replace the tall foreground silhouettes with a low, cached pixel border.
// It stays below the usual ground line so it cannot hide a landing.
const PIXEL_EDGES=new Map();
function pixelEdge(kind){
 if(PIXEL_EDGES.has(kind))return PIXEL_EDGES.get(kind);
 const c=document.createElement('canvas');c.width=320;c.height=42;
 const g=c.getContext('2d'),dark=kind==='city'?'#19192b':kind==='wild'?'#162a30':'#302237';
 const mid=kind==='city'?'#302942':kind==='wild'?'#254046':'#48354d';
 g.fillStyle=dark;g.fillRect(0,35,320,7);
 for(let x=0;x<320;x+=16){
  const n=hash(x*7+21),h=3+Math.floor(n*7);
  g.fillStyle=dark;
  if(kind==='wild'){
   g.fillRect(x+6,35-h,3,h+3);g.fillRect(x+3,33-h,7,4);
   g.fillRect(x+1,34-h,3,3);
  }else{
   g.fillRect(x,35-h,12,h+4);g.fillStyle=mid;g.fillRect(x+2,35-h,8,2);
  }
 }
 PIXEL_EDGES.set(kind,c);return c;
}
{const fg=drawFG;drawFG=function(cx){
 if(!G.L||G.save.set.worldMotion===false)return fg.apply(this,arguments);
 const s=pixelEdge(pixelKind(G.L.theme)),w=640,shift=(cx||0)*.18;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.72;
 const start=Math.floor((cx+shift)/w)*w-shift-w;
 for(let x=start;x<cx+W+w;x+=w)ctx.drawImage(s,Math.round(x),H-84,w,84);
 ctx.restore();
};}
