// Inked cloud silhouettes with distinct light and shadow shapes.
const SHARP_CLOUDS=new Map();
cloudSprite=function(style,i){
 const key=style+'-'+i;if(SHARP_CLOUDS.has(key))return SHARP_CLOUDS.get(key);
 const col=CLOUD_COL[style];if(!col)return null;
 const c=document.createElement('canvas');c.width=600;c.height=230;
 const g=c.getContext('2d');let seed=(i+1)*7919+style.length*131;
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const path=(color,fn)=>{g.fillStyle=color;g.beginPath();fn();g.closePath();g.fill();};
 if(style==='cirrus'){
  for(let k=0;k<18;k++){
   const x=15+rnd()*220,y=30+rnd()*150,len=150+rnd()*270,dy=8+rnd()*18;
   path(k%3?col.mid:col.lite,()=>{g.moveTo(x,y);
    g.bezierCurveTo(x+len*.35,y-dy,x+len*.7,y+dy*.4,x+len,y-dy*.6);
    g.bezierCurveTo(x+len*.65,y+dy*.6,x+len*.3,y-dy*.4,x,y);});
  }
 }else{
  const peaks=Array.from({length:7},(_,k)=>({
   x:55+k*72,y:155-Math.sin((k+1)*Math.PI/8)*(65+rnd()*32),
   r:34+rnd()*22
  }));
  const silhouette=()=>{
   g.moveTo(12,166);g.quadraticCurveTo(20,145,45,144);
   for(const p of peaks)g.quadraticCurveTo(p.x-8,p.y-p.r,p.x+38,p.y+12);
   g.quadraticCurveTo(583,146,590,166);g.quadraticCurveTo(505,181,415,176);
   g.quadraticCurveTo(300,190,185,177);g.quadraticCurveTo(70,179,12,166);
  };
  g.save();g.beginPath();silhouette();g.closePath();g.fillStyle=col.mid;g.fill();g.clip();
  path(col.lite,()=>{g.moveTo(0,0);g.lineTo(600,0);g.lineTo(600,130);
   g.quadraticCurveTo(525,110,470,130);g.quadraticCurveTo(400,103,340,123);
   g.quadraticCurveTo(255,93,180,128);g.quadraticCurveTo(95,109,0,156);});
  path(col.shade,()=>{g.moveTo(0,158);g.quadraticCurveTo(90,143,170,155);
   g.quadraticCurveTo(250,145,315,154);g.quadraticCurveTo(425,139,500,152);
   g.lineTo(600,145);g.lineTo(600,220);g.lineTo(0,220);});
  g.restore();
  g.strokeStyle=col.rim;g.lineWidth=2;g.lineCap='round';
  for(const p of peaks.slice(1,6)){
   g.beginPath();g.moveTo(p.x-19,p.y-9);g.quadraticCurveTo(p.x-5,p.y-19,p.x+8,p.y-13);g.stroke();
  }
 }
 const m=document.createElement('canvas');m.width=c.width;m.height=c.height;
 const mg=m.getContext('2d');mg.translate(c.width,0);mg.scale(-1,1);mg.drawImage(c,0,0);
 const out={c,m,w:c.width,h:c.height};SHARP_CLOUDS.set(key,out);return out;
};
