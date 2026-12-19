// Keep expensive full-screen effects within the frame budget. The original
// choices are restored immediately after drawing and remain saved unchanged.
const EFFECT_BUDGET={samples:0,slow:0,skip:false,probe:0,level:null};
const SOFT_VIGNETTE=document.createElement('canvas');SOFT_VIGNETTE.width=W/4;SOFT_VIGNETTE.height=H/4;
{
 const c=SOFT_VIGNETTE.getContext('2d'),w=SOFT_VIGNETTE.width,h=SOFT_VIGNETTE.height;
 const g=c.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,h*.95);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,w,h);
}
{const post=postFX;
 postFX=function(){
  const s=G.save.set,b=EFFECT_BUDGET;
  if(!b.skip||s.adaptiveEffects===false||!['play','cut','hub'].includes(G.state))return post.apply(this,arguments);
  const fx=s.fx,pixels=s.inkPixels;
  try{s.fx=false;s.inkPixels=false;const r=post.apply(this,arguments);
   if(fx){ctx.save();ctx.drawImage(SOFT_VIGNETTE,0,0,W,H);ctx.restore();}return r;
  }finally{s.fx=fx;s.inkPixels=pixels;}
 };
}
{const render=draw;
 draw=function(){
  const b=EFFECT_BUDGET,s=G.save.set;
  if(s.adaptiveEffects===false||!['play','cut','hub'].includes(G.state))return render.apply(this,arguments);
  if(b.level!==G.L){b.level=G.L;b.samples=0;b.slow=0;b.skip=false;b.probe=0;}
  const t=performance.now();if(b.skip&&t>=b.probe)b.skip=false;
  const r=render.apply(this,arguments),ms=performance.now()-t;
  if(!b.skip&&++b.samples%4===0){
   const target=Math.min(14,800/Math.max(30,s.fps||60));
   b.slow=ms>target?b.slow+1:Math.max(0,b.slow-1);
   if(b.slow>=3){b.skip=true;b.probe=performance.now()+30000;b.slow=0;}
  }
  return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.adaptiveEffects=s.adaptiveEffects===false;EFFECT_BUDGET.skip=false;saveGame();};
 a.splice(6,0,{name:'Adaptive effects',group:'DISPLAY',label:'Adaptive effects',value:s.adaptiveEffects===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Adaptive effects']='Reduce full-screen grain and pixel processing when frames are slow. The saved visual settings are kept.';return a;
};}
