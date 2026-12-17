// ===================== v33.1: NEW TITLE (LOBBY) MUSIC =====================
// An original J-rock theme in the spirit of the intro song (141 BPM, A minor with a major E, warm distorted guitars).
// One version per Part — Threads of Ink, The Erased (darker, "erased" cut-outs), Ash and Ink (heavier), The Final Heroes (orchestra).
// It fades in from silence while the logo words slam in. Settings → Audio → "Title music: New / Old".
function lobOn(){return nmOn()&&(G.save.set.titleMusic||'new')!=='old'&&MUSIC_TRACKS._lobby;}
function lobId(){let k=0;try{k=sceneKind();}catch(e){k=0;}k=Math.max(0,Math.min(3,k|0));return '_lobby:p'+(k+1);}
{const _pk=nmPick;nmPick=function(name){if(G.state==='title'&&(name==='s_title'||!name)&&lobOn())return lobId();return _pk.apply(this,arguments);};}
// fade in over the logo's word animation (about 2.4 s) instead of the usual 1.2 s
{const _ns=nmStart;nmStart=function(id,b){const r=_ns.apply(this,arguments);if(id&&id.indexOf('_lobby')===0&&NMUS.g&&AU.c){const g=NMUS.g,now=AU.c.currentTime;
   try{g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(0.0001,now);g.gain.linearRampToValueAtTime(nmVol()*0.25,now+0.8);g.gain.linearRampToValueAtTime(nmVol(),now+2.4);}catch(e){}}return r;};}
// get it ready early so it starts the moment the title appears
setTimeout(()=>{try{if(lobOn())nmLoad(lobId()).catch(()=>{});}catch(e){}},1500);
// Settings → Audio
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'New',old:'Old'};
  const cyc=()=>{s.titleMusic=(s.titleMusic||'new')==='new'?'old':'new';saveGame();if(G.state==='title'){AU.songName=null;NMUS.cur=null;AU.play('s_title');}};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='AUDIO'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Title music',label:'Title music: '+N[s.titleMusic||'new'],value:N[s.titleMusic||'new'],adj:cyc,act:cyc,group:'AUDIO'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Title music']='New: an original rock theme inspired by the intro song, with a different version for each Part. Old: the original title song.';
  return out;};}
