// ---------- v38.7: save backups + save repair ----------
// • The game keeps the last 8 copies of your saves (every mode): one when the game starts, then every 10 minutes of play
//   if anything changed, and one before you join a friend online. Settings → Restore a backup puts one back.
// • Repair: if the hub was left pointing past the chapters you've unlocked (the co-op bug fixed in v38.7),
//   it's moved back to your own latest chapter.
const SB_KEY='stickstory_backups',SB_MAX=8;
function sbAllSaves(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^stickstory_save/.test(k))o[k]=localStorage.getItem(k);}}catch(e){}return o;}
function sbList(){try{return JSON.parse(localStorage.getItem(SB_KEY)||'[]')||[];}catch(e){return [];}}
function sbSum(data){const s={};for(const k in data){try{const v=JSON.parse(data[k]);s[k.replace('stickstory_save','')||'story']=v&&v.unlocked|0;}catch(e){}}return s;}
function sbTake(why){if(typeof COOP!=='undefined'&&COOP.role==='guest')return;// a friend's game in co-op isn't yours to back up
 const data=sbAllSaves();if(!Object.keys(data).length)return;const L=sbList();const sig=JSON.stringify(data);
 if(L.length&&L[L.length-1].sig===sig.length+':'+sbHash(sig))return;
 L.push({at:Date.now(),why:why||'',sum:sbSum(data),data,sig:sig.length+':'+sbHash(sig)});while(L.length>SB_MAX)L.shift();
 for(let tries=0;tries<SB_MAX;tries++){try{localStorage.setItem(SB_KEY,JSON.stringify(L));return;}catch(e){if(L.length<=1)return;L.shift();}}}
function sbHash(s){let h=2166136261;for(let i=0;i<s.length;i+=7)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36);}
function sbRestore(i){const L=sbList();const b=L[i];if(!b)return false;sbTake('before restore');
 try{for(const k in b.data)localStorage.setItem(k,b.data[k]);return true;}catch(e){return false;}}
// repair a hub left on someone else's chapter
function sbRepair(){try{const s=G.save;if(!s||!s.unlocked)return;let ch=false;const top=Math.max(0,(s.unlocked|0)-1);
  if(s.hubNext!=null&&s.hubNext>top&&!s.beatenFinal&&(s.unlocked|0)<NCH){s.hubNext=top;ch=true;}
  if(typeof partOfIdx==='function'&&s.lastPart!=null&&!s.beatenFinal){const mx=partOfIdx(top);if(s.lastPart>mx){s.lastPart=mx;ch=true;}}
  if(ch)saveGame();}catch(e){}}
sbRepair();sbTake('game start');
{const _u=update;let last=performance.now();update=function(){const r=_u.apply(this,arguments);const now=performance.now();if(now-last>600000){last=now;sbTake('autosave');}return r;};}
{const _cj=coopJoin;coopJoin=function(){sbTake('before joining online');return _cj.apply(this,arguments);};}
{const _lm=loadMode;loadMode=function(){const r=_lm.apply(this,arguments);if(!(typeof COOP!=='undefined'&&COOP.role==='guest'))sbRepair();return r;};}
// Settings → Restore a backup (pick with left/right, press to restore)
let SB_SEL=-1;
function sbLabel(b){if(!b)return 'no backups yet';const d=new Date(b.at);const t=d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
 const s=b.sum||{};return t+' · '+(s.story!=null?s.story+' ch':Object.values(s)[0]+' ch');}
{const _si=settingsItems;settingsItems=function(){const it=_si();const L=sbList();if(SB_SEL<0||SB_SEL>=L.length)SB_SEL=L.length-1;
  const k=it.findIndex(x=>x.name==='Import save');const g=k>=0?it[k].group:undefined;
  const cyc=(d)=>{const n=sbList().length;if(!n)return;SB_SEL=((SB_SEL+(d<0?-1:1))%n+n)%n;SFX.blip&&SFX.blip();};
  const act=()=>{const L2=sbList();const b=L2[SB_SEL];if(!b){toast('No backups yet','#ffd23a');return;}
   if(!confirm('Put back the save from '+sbLabel(b)+'? Your current save is backed up first.'))return;
   if(sbRestore(SB_SEL)){toast('Backup restored — restarting…','#2fd36b');setTimeout(()=>location.reload(),700);}else toast("Couldn't restore that backup",'#ff8a5a');};
  it.splice(k<0?it.length-1:k+1,0,{name:'Restore a backup',label:'Restore a backup',value:sbLabel(L[SB_SEL]),group:g,adj:cyc,act});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Restore a backup']='The game keeps your last 8 saves (at start, every 10 minutes, and before joining a friend online). Left/right to pick one, press to put it back.';
  return it;};}
