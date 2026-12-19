// Draw the authored scenery at the active canvas resolution. Avoid scaling a
// low-resolution copy of the whole background, even when effects are reduced.
for(const th of Object.values(THEMES)){
 if(!th||typeof th.bg!=='function'||th.__sharpBg)continue;
 const bg=th.bg;th.__sharpBg=true;
 th.bg=function(){
  ctx.save();ctx.imageSmoothingEnabled=false;
  try{return bg.apply(this,arguments);}finally{ctx.restore();}
 };
}
