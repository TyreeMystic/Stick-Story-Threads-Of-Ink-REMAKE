// Comfort options.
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
