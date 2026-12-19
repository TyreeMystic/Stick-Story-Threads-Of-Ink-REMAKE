// Comfort options and contextual help for the title menu.
function comfortToggle(){
 const s=G.save.set;
 if(!s.comfort){
  s.comfortBackup={shake:s.shake,impact:s.impact,dynCam:s.dynCam,worldMotion:s.worldMotion};
  s.comfort=true;s.shake=0;s.impact='off';s.dynCam='off';s.worldMotion=false;
 }else{
  Object.assign(s,s.comfortBackup||{});s.comfort=false;delete s.comfortBackup;
 }
 G.shake=0;G.flash=0;saveGame();
}
{const f=flash,z=zoom;
 flash=function(){if(G.save.set.comfort)return;return f.apply(this,arguments);};
 zoom=function(){if(G.save.set.comfort)return;return z.apply(this,arguments);};
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),on=!!G.save.set.comfort;
 a.splice(1,0,{name:'Comfort mode',group:'DISPLAY',label:'Comfort mode',value:on?'On':'Off',
  adj:comfortToggle,act:comfortToggle});
 SET_TIPS['Comfort mode']='Reduces flashes, camera zoom, shake and background motion. Turning it off restores your previous settings.';
 SET_TIPS['Quick setup']='Choose a graphics and frame-rate profile. You can undo the last change.';
 return a;
};}
{const title=drawTitle;
 drawTitle=function(){
  const r=title.apply(this,arguments);
  if(G.state!=='title'||G.modePicker||G.t<30)return r;
  const item=titleItems()[G.menuSel],label=item&&item.label||'';
  const desc=/continue/i.test(label)?'Return to your latest unlocked chapter.':
   /new game/i.test(label)?'Begin the story from Blue’s first chapter.':
   /chapter/i.test(label)?'Replay an unlocked chapter.':
   /setting/i.test(label)?'Adjust visuals, controls, sound and comfort.':
   /control/i.test(label)?'Review the controls for your current device.':'Choose an option to continue.';
  ctx.save();const x=W-400,y=H-118;
  ctx.fillStyle='rgba(23,18,31,.82)';ctx.fillRect(x,y,374,65);
  ctx.fillStyle='#cda66c';ctx.fillRect(x,y,3,65);
  text(desc,x+15,y+23,16,'#f3d49b','left',FONT,'700');
  text('Chapters unlocked  '+Math.min(CHAPTERS.length,G.save.unlocked|0)+' / '+CHAPTERS.length,x+15,y+46,14,'#d5c8da','left');
  ctx.restore();return r;
 };
}
