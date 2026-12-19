// Use a small cached light map on slow renderers. The selected lighting mode
// remains saved and is used again when rendering becomes fast enough.
const LIGHT_BUDGET={slow:0,lite:false,next:0,level:null,mode:null,stamp:-Infinity,camX:0,z:1};
const LITE_MAP=document.createElement('canvas');LITE_MAP.width=W/4;LITE_MAP.height=H/4;
const LITE_CTX=LITE_MAP.getContext('2d');
const LITE_GLOW=document.createElement('canvas');LITE_GLOW.width=LITE_GLOW.height=128;
const LITE_COLORS=new Map();
{
 const c=LITE_GLOW.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=g;c.fillRect(0,0,128,128);
}
function liteColor(color){
 if(LITE_COLORS.has(color))return LITE_COLORS.get(color);
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.drawImage(LITE_GLOW,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,128,128);
 if(LITE_COLORS.size>=24)LITE_COLORS.delete(LITE_COLORS.keys().next().value);
 LITE_COLORS.set(color,c);return c;
}
function softwareLighting(){
 if(!PL.ok||!PL.gl)return true;
 try{const gl=PL.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
  const name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(name));
 }catch{return true;}
}
function liteLighting(){
 const b=LIGHT_BUDGET,now=performance.now(),key=themeKey(),amb=AMB[key]!=null?AMB[key]:.15;
 if(amb<.05){
  ctx.save();ctx.fillStyle='rgba(255,222,171,.035)';ctx.fillRect(0,0,W,H);ctx.restore();return;
 }
 const p=G.player,z=G.cam.z||1;
 if(now-b.stamp>32||Math.abs(G.cam.x-b.camX)>12||Math.abs(z-b.z)>.015){
  const c=LITE_CTX;c.globalCompositeOperation='source-over';c.clearRect(0,0,LITE_MAP.width,LITE_MAP.height);
  c.fillStyle='rgba('+(AMBC[key]||'0,0,12')+','+amb+')';c.fillRect(0,0,LITE_MAP.width,LITE_MAP.height);
  c.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{
   const [sx,sy]=w2s(x,y),rr=r*z/4,X=sx/4,Y=sy/4;
   if(X< -rr||X>LITE_MAP.width+rr||Y< -rr||Y>LITE_MAP.height+rr)return;
   c.globalAlpha=clamp(a,0,1);c.drawImage(LITE_GLOW,X-rr,Y-rr,rr*2,rr*2);
  };
  hole(p.cx,p.cy-6,p.power?430:340,1);
  let count=0;for(const l of sceneLights()){if(count++>=16)break;if(l&&Number.isFinite(l.x)&&Number.isFinite(l.y))hole(l.x,l.y,l.r||180,l.s||.7);}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';b.stamp=now;b.camX=G.cam.x;b.z=z;
 }
 ctx.drawImage(LITE_MAP,0,0,W,H);
 if(GFX().glow!=='off'&&p.color){
  const [x,y]=w2s(p.cx,p.cy-6),r=145*z;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=GFX().glow==='strong' ? .22 : .12;
  ctx.drawImage(liteColor(p.color),x-r,y-r,r*2,r*2);ctx.restore();
 }
}
{const light=drawLighting;
 drawLighting=function(){
  const g=GFX(),b=LIGHT_BUDGET;
  if(G.save.set.adaptiveLighting===false||!G.L||!G.player||!['play','pause'].includes(G.state)||g.light==='off')return light.apply(this,arguments);
  if(b.level!==G.L||b.mode!==g.light){b.level=G.L;b.mode=g.light;b.slow=0;b.lite=false;b.next=0;b.stamp=-Infinity;
   if(g.light==='path'){if(!PL.tried)plInit();b.lite=softwareLighting();if(b.lite)b.next=Infinity;}}
  if(b.lite&&performance.now()<b.next){liteLighting();return;}
  const t=performance.now(),r=light.apply(this,arguments),ms=performance.now()-t;
  if(b.lite){b.lite=false;b.slow=0;}
  b.slow=ms>10?b.slow+1:Math.max(0,b.slow-1);
  if(b.slow>=3){b.lite=true;b.next=performance.now()+20000;b.stamp=-Infinity;}
  else if(!b.next)b.next=performance.now()+20000;
  return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.adaptiveLighting=s.adaptiveLighting===false;saveGame();};
 a.splice(5,0,{name:'Adaptive lighting',group:'DISPLAY',label:'Adaptive lighting',value:s.adaptiveLighting===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Adaptive lighting']='Use a lighter light map when the renderer is slow. Turn off to always use the selected lighting mode.';return a;
};}
// Release the high-resolution canvas early on software renderers. The normal
// adaptive resolution controller can restore it when the frame cost permits.
{const poll=pollInput;
 pollInput=function(){
  const r=poll.apply(this,arguments),s=G.save.set;
  if(LIGHT_BUDGET.lite&&s.adaptiveRes!==false&&RS>1&&G.state==='play'){
   smoothResolution(1);smoothScaled=true;smoothFastSince=0;
  }
  return r;
 };
}
{const quality=smoothQuality;
 smoothQuality=function(now,cap){
  if(LIGHT_BUDGET.lite&&RS===1&&G.save.set.adaptiveRes!==false&&G.state==='play'){
   smoothCost=0;smoothSamples=0;smoothFastSince=0;smoothCheck=now;return;
  }
  return quality.apply(this,arguments);
 };
}
