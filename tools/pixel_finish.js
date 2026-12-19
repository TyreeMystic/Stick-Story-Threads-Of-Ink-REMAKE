// A crisp, optional pixel pass for the world and cutscenes. The simulation
// and input resolution remain unchanged.
const INK_PIXELS=document.createElement('canvas');
INK_PIXELS.width=W/2;INK_PIXELS.height=H/2;
const INK_PIXELS_CTX=INK_PIXELS.getContext('2d');
{const post=postFX;
 postFX=function(){
  const r=post.apply(this,arguments),s=G.save.set;
  if(s.pixel||s.inkPixels===false||!['play','cut','hub'].includes(G.state))return r;
  INK_PIXELS_CTX.imageSmoothingEnabled=true;
  INK_PIXELS_CTX.drawImage(cv,0,0,INK_PIXELS.width,INK_PIXELS.height);
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(INK_PIXELS,0,0,W,H);ctx.restore();return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.inkPixels=s.inkPixels===false;saveGame();};
 a.splice(2,0,{name:'Ink pixels',group:'DISPLAY',label:'Ink pixels',value:s.inkPixels===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Ink pixels']='A crisp pixel finish for the world and cutscenes. Turn it off for smooth drawing.';
 return a;
};}
