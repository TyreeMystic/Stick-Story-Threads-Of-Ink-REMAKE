// Version history in Settings: choose any verified locally retained previous build.
{
 const items=settingsItems;
 settingsItems=function(){
  const out=items(),app=window.stickApp;
  if(!app||!app.rollbackList)return out;
  const versions=G.__rollbackVersions||[];
  const refresh=()=>app.rollbackList().then(r=>{G.__rollbackVersions=r.versions||[];}).catch(()=>{});
  if(!G.__rollbackRequested){G.__rollbackRequested=true;refresh();}
  const act=async()=>{
   try{
    saveGame();
    const result=await app.rollbackList();
    const available=result.versions||[];
    if(!available.length){toast('No previous versions are available on this device','#ffbd78');return;}
    const d=document.createElement('dialog');
    d.style.cssText='width:min(520px,90vw);background:#211c29;color:#fff;border:1px solid #b89563;border-radius:12px;padding:24px;font:16px system-ui;box-shadow:0 12px 50px #0009';
    const title=document.createElement('h2');title.textContent='Choose a previous version';title.style.cssText='margin:0 0 8px;color:#f3d49b';d.appendChild(title);
    const note=document.createElement('p');note.textContent='Your current save is backed up before switching. Progress made in the older version will not carry back automatically.';note.style.cssText='color:#d5c8da;line-height:1.5';d.appendChild(note);
    const select=document.createElement('select');select.style.cssText='box-sizing:border-box;width:100%;padding:12px;background:#18131e;color:#fff;border:1px solid #796b81;border-radius:6px;font:inherit';
    for(const v of available){const o=document.createElement('option');o.value=String(v.build);o.textContent=(v.version||'Unknown version')+' · build '+v.build;select.appendChild(o);}
    d.appendChild(select);
    const actions=document.createElement('div');actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;margin-top:20px';
    const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.style.cssText='padding:10px 16px;background:#44374d;color:white;border:1px solid #796b81;border-radius:6px;cursor:pointer';cancel.onclick=()=>d.close();
    const apply=document.createElement('button');apply.textContent='Switch version';apply.style.cssText='padding:10px 16px;background:#b89563;color:#17131b;border:0;border-radius:6px;font-weight:700;cursor:pointer';
    apply.onclick=async()=>{apply.disabled=true;const saves={};for(const k of Object.keys(localStorage))if(k.startsWith('stickstory'))saves[k]=localStorage.getItem(k);
      const ok=await app.rollbackApply(Number(select.value),saves).catch(()=>false);
      if(ok)d.close();else{apply.disabled=false;toast('Rollback cancelled or unavailable','#ffbd78');}
    };
    actions.append(cancel,apply);d.appendChild(actions);
    d.addEventListener('close',()=>d.remove(),{once:true});document.body.appendChild(d);d.showModal();
   }catch(e){toast('Could not load version history','#ffbd78');}
  };
  out.splice(Math.max(0,out.length-1),0,{name:'Version history',group:'SYSTEM',
   label:'Choose an older game version',value:versions.length?versions.length+' available':'Loading…',act});
  SET_TIPS['Version history']='Choose any previous verified version retained by this installation. Your current save is backed up before switching.';
  return out;
 };
}
