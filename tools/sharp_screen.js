// Clear the entire backing canvas before every screen, including menus that
// draw translucent overlays. This prevents the previous screen showing through.
{
 const render=draw;
 draw=function(){
  ctx.save();
  try{
   _mst(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   ctx.filter='none';ctx.fillStyle='#080810';ctx.fillRect(0,0,cv.width,cv.height);
  }finally{ctx.restore();}
  return render.apply(this,arguments);
 };
}
// Move existing saves to sharp rendering once. Players can still opt into
// adaptive resolution or pixel mode later in Settings.
{
 const s=G.save.set;
 if(!s.sharpScreenV1){
  s.adaptiveRes=false;s.inkPixels=false;s.pixel=false;
  if(GFX().res!=null&&GFX().res<1){GFX().res=1;s.hires=false;applyRes();}
  s.sharpScreenV1=true;saveGame();
 }
}
// Pixel mode is a gameplay effect. Keep text and menu panels at full resolution.
{const post=postFX;
 postFX=function(){
  const s=G.save.set;
  if(['play','cut','hub'].includes(G.state))return post.apply(this,arguments);
  const pixel=s.pixel;s.pixel=false;
  try{return post.apply(this,arguments);}finally{s.pixel=pixel;}
 };
}
