// ===================== v31.8: FULL APP UPDATES =====================
// When the app itself changes (icon, bundled music/video, app code), the normal updater can't apply it — this offers to
// download and install the new app. Settings → "Install app update" (shown only when one is waiting).
const APPUPD={has:false,busy:false};
setTimeout(async()=>{try{if(window.stickApp&&stickApp.appCheck){const r=await stickApp.appCheck();if(r&&r.latest>r.current&&r.current>0){APPUPD.has=true;toast('New app version ready (new icon & more) — Settings > Install app update','#7dffb0');}}}catch(e){}},6000);
{const _si=settingsItems;settingsItems=function(){const out=_si();if(!APPUPD.has)return out;
  const go=async()=>{if(APPUPD.busy)return;APPUPD.busy=true;toast('Downloading the new app… it will restart by itself','#7dffb0');const ok=await stickApp.appUpdate().catch(()=>false);if(!ok){APPUPD.busy=false;toast('App update failed — try again, or download it from the game\'s GitHub page','#ff8a5a');}};
  out.splice(0,0,{name:'Install app update',label:APPUPD.busy?'Installing app update…':'Install app update (new icon & more)',value:'',adj:go,act:go,group:'DISPLAY'});
  SET_TIPS['Install app update']='Downloads the new version of the app itself and restarts. Your saves are kept.';return out;};}
