{const items=settingsItems;
 settingsItems=function(){
  const out=items(),app=window.stickApp;
  if(!app||!app.rollbackList)return out;
  const versions=G.__rollbackVersions||[];
  const refresh=()=>app.rollbackList().then(r=>{G.__rollbackVersions=r.versions||[];}).catch(()=>{});
  if(!G.__rollbackRequested){G.__rollbackRequested=true;refresh();}
  const previous=versions[0];
  const act=async()=>{
   if(!previous)return;
   try{
    saveGame();const saves={};
    for(const k of Object.keys(localStorage))if(k.startsWith('stickstory'))saves[k]=localStorage.getItem(k);
    const ok=await app.rollbackApply(previous.build,saves);
    if(!ok)toast('Rollback cancelled or unavailable','#ffbd78');
   }catch(e){toast('Could not prepare rollback','#ffbd78');}
  };
  out.splice(Math.max(0,out.length-1),0,{name:'Roll back game',group:'GAMEPLAY',
   label:'Roll back game: '+(previous?previous.version+' · '+previous.build:'No previous build'),
   value:previous?previous.version:'Unavailable',act});
  return out;
 };
}
