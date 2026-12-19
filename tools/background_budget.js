// On slow renderers, sample the distant scenery at 15 Hz. Camera movement
// remains continuous between samples. Foreground and input stay full rate.
const BACKDROP_CACHE=new WeakMap();
for(const th of Object.values(THEMES)){
 if(!th||typeof th.bg!=='function'||th.__budgetBg)continue;
 const bg=th.bg;th.__budgetBg=true;
 th.bg=function(cx,t){
  if(G.state!=='play'||G.save.set.adaptiveEffects===false||(!EFFECT_BUDGET.skip&&!LIGHT_BUDGET.lite))return bg.apply(this,arguments);
  let b=BACKDROP_CACHE.get(th);
  if(!b){const canvas=document.createElement('canvas');canvas.width=W/2;canvas.height=H/2;
   b={canvas,ctx:canvas.getContext('2d'),tick:-Infinity,x:cx};BACKDROP_CACHE.set(th,b);}
  if(t-b.tick>=4||t<b.tick||Math.abs(cx-b.x)>80){
   b.ctx.setTransform(.5,0,0,.5,0,0);b.ctx.clearRect(0,0,W,H);
   withCtx(b.ctx,()=>bg.call(th,cx,t));b.tick=t;b.x=cx;
  }
  const shift=clamp((cx-b.x)*.12,-10,10);
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(b.canvas,-12-shift,-6,W+24,H+12);ctx.restore();
 };
}
