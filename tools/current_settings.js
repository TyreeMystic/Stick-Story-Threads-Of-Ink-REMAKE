// Keep current gameplay and art on saves created before the settings cleanup.
{
 const retired=new Set([
  'Title logo','Ending menu','Scarves','Gun look','Spike hits',"Pink's lanterns",
  'Attack animation','Movement animation','Cutscene acting','Enemy animation','Expressive motion',
  'Wind direction',"Green's pole",'Music style','Title music','House music','Boss music',
  'Menu backgrounds','Part title style','Ending scene','Final Heroes banner','Fire glow',
  'Workshop 5th style','Kills count','Speed tweaks','Steady shadows','Container fix',
  'Training room','Wardrobe','Wardrobe weapons','Town','Characters at home','Dynamic camera'
 ]);
 const items=settingsItems;
 settingsItems=function(){return items.apply(this,arguments).filter(row=>!retired.has(row.name));};
 const cloud=GFX_ROWS.findIndex(row=>row[0]==='clouds');
 if(cloud>=0)GFX_ROWS.splice(cloud,1);
 WD2_ITEMS.anim=WD2_ITEMS.anim.filter(id=>id!=='original');
 function currentSettings(){
  const save=G.save,s=save.set;
  for(const key of ['logo','endMenu','scarfTie','gunLook','spikes','anim','moveAnim','acting',
   'enemyAnim','windDir','poleBehind','musicStyle','titleMusic','houseMusic','menuBg',
   'partTitle','end2','envKills'])s[key]='new';
  for(const key of ['lanterns','training','wardrobe','weapons','town','castLife','speed',
   'shSteady','ctFix','dynCam'])s[key]='on';
  Object.assign(s,{expressiveMotion:true,bossMusic:'adaptive',fhBanner:'blue',fireGlow:'soft',inkStyle:'ink'});
  if(s.gfx)s.gfx.clouds='new';
  for(const outfit of Object.values(save.wardrobe||{})){
   if(outfit&&outfit.anim==='original')delete outfit.anim;
  }
  inkSyncStyles();end2Sync();
 }
 const fix=fixSave;
 fixSave=function(){const result=fix.apply(this,arguments);currentSettings();return result;};
 currentSettings();
}
