// ===================== v31: NEW WORLD MUSIC =====================
// Every world has its own orchestral theme (explore) and a boss version of the same melody, as seamless loops.
// The files ship with the app (stick://game/music/...) and, for older installs, download once from the repo and stay cached.
// Settings → Audio → "Music style: New / Old" goes back to the original songs. If anything fails, the old songs play.
const NMUS={bufs:{},loading:{},failed:{},cur:null,src:null,g:null,want:null,boss:false,level:0.85};
const NMUS_ALIAS={lav:'sky',downtown:'night',street:'rainy'};
function nmOn(){return !!(AU.c&&G&&G.save&&G.save.set&&G.save.set.musicStyle!=='old'&&typeof MUSIC_TRACKS!=='undefined');}
function nmWorld(k){if(k&&NMUS_ALIAS[k])k=NMUS_ALIAS[k];return k&&MUSIC_TRACKS[k]?k:null;}
function nmThemeKey(th){if(!th)return null;for(const k in THEMES)if(THEMES[k]===th)return k;return null;}
function nmTrack(id){if(!id)return null;const [w,v]=id.split(':');return MUSIC_TRACKS[w]&&MUSIC_TRACKS[w][v]||null;}
function nmLoad(id){
 const t=nmTrack(id);if(!t||!AU.c)return Promise.reject(0);const f=t.file;
 if(NMUS.bufs[f]){
  const hit=NMUS.bufs[f];delete NMUS.bufs[f];NMUS.bufs[f]=hit;
  return Promise.resolve(hit);
 }if(NMUS.loading[f])return NMUS.loading[f];if(NMUS.failed[f])return Promise.reject(0);
 const key='https://stick-music.local/'+f;
 const p=(async()=>{let ab=null;
  // 1) bundled with the app
  try{const r=await fetch('music/'+f);const ct=r.headers.get('content-type')||'';if(r.ok&&!/html/i.test(ct)){ab=await r.arrayBuffer();if(ab.byteLength<4000)ab=null;}}catch(e){}
  // 2) downloaded before
  if(!ab){try{const c=await caches.open('stick-music');const m=await c.match(key);if(m)ab=await m.arrayBuffer();}catch(e){}}
  // 3) download once from the game's repo and keep it
  if(!ab){const r=await fetch(MUSIC_BASE+f);if(!r.ok)throw new Error('http '+r.status);ab=await r.arrayBuffer();
   try{const c=await caches.open('stick-music');await c.put(key,new Response(ab.slice(0),{headers:{'content-type':'audio/ogg'}}));}catch(e){}}
  const b=await AU.c.decodeAudioData(ab);NMUS.bufs[f]=b;
  // Active Web Audio sources retain their buffers until playback ends.
  const keys=Object.keys(NMUS.bufs);
  while(keys.length>8)delete NMUS.bufs[keys.shift()];
  delete NMUS.loading[f];return b;})();
 NMUS.loading[f]=p;p.catch(()=>{delete NMUS.loading[f];NMUS.failed[f]=1;});return p;}
function nmStop(fade){if(!NMUS.src)return;const s=NMUS.src,g=NMUS.g,t=AU.c.currentTime;
 try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(fade||0.5));s.stop(t+(fade||0.5)+0.05);}catch(e){}
 NMUS.src=null;NMUS.g=null;NMUS.cur=null;}
function nmVol(){return 0.75*AU.vol.music*NMUS.level;}
function nmStart(id,b){const t=nmTrack(id);nmStop(0.8);const c=AU.c,now=c.currentTime;
 const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=t.ls;s.loopEnd=Math.min(t.le,b.duration);
 const g=c.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(nmVol(),now+(NMUS.boss?0.25:1.2));
 s.connect(g);g.connect(AU.m);s.start(now);NMUS.src=s;NMUS.g=g;NMUS.cur=id;}
// which new track fits right now?
function nmPick(name){
 if(!G.L||!G.L.theme||G.state==='title')return null;const ch=CHAPTERS[G.chIdx];if(!ch)return null;
 if(NMUS.boss&&G.boss){const w=nmWorld(ch.arenaTheme||ch.theme)||nmWorld(nmThemeKey(G.L.theme));return w?w+':b':null;}
 if(name&&name===G.L.theme.song){const w=nmWorld(nmThemeKey(G.L.theme))||nmWorld(ch.theme);return w?w+':x':null;}
 return null;}
{const _p=AU.play;AU.play=function(name){
  let id=null;try{id=nmOn()?nmPick(name):null;}catch(e){id=null;}
  if(id){
   if(NMUS.cur===id){this.songName=name;return;}
   const t=nmTrack(id);
   if(NMUS.bufs[t.file]){this.stop();this.songName=name;nmStart(id,NMUS.bufs[t.file]);return;}
   // not ready yet: keep the old song for a moment, switch the second it arrives
   NMUS.want=id;nmStop(0.6);_p.call(this,name);
   nmLoad(id).then(b=>{if(NMUS.want===id&&nmOn()&&this.songName===name){this.stop();this.songName=name;nmStart(id,b);}}).catch(()=>{});
   return;}
  NMUS.want=null;nmStop(0.6);return _p.call(this,name);};}
{const _s=AU.stop;AU.stop=function(){NMUS.want=null;nmStop(0.4);return _s.apply(this,arguments);};}
{const _v=AU.setVol;AU.setVol=function(){_v.apply(this,arguments);if(NMUS.g&&AU.c){try{NMUS.g.gain.cancelScheduledValues(AU.c.currentTime);NMUS.g.gain.setValueAtTime(nmVol(),AU.c.currentTime);}catch(e){}}};}
// boss fights switch to the boss version; a new chapter or a respawn resets it
{const _b=bossIntro;bossIntro=function(){NMUS.boss=true;NMUS.cur=null;const n=AU.songName;const r=_b.apply(this,arguments);
  if(nmOn()&&!NMUS.cur){const id=nmPick(null);if(id){AU.songName=null;AU.play(n||'__boss');}}return r;};}
{const _sa=spawnAll;spawnAll=function(){NMUS.boss=false;return _sa.apply(this,arguments);};}
// get the next tracks ready ahead of time
{const _sc=startChapter;startChapter=function(i){const r=_sc.apply(this,arguments);try{if(nmOn()){const ch=CHAPTERS[G.chIdx];
  const wx=nmWorld(ch.theme),wb=nmWorld(ch.arenaTheme||ch.theme);if(wx)nmLoad(wx+':x').catch(()=>{});if(wb)nmLoad(wb+':b').catch(()=>{});}}catch(e){}return r;};}
// Settings → Audio
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const N={new:'New orchestra',old:'Old songs'};const cyc=()=>{s.musicStyle=(s.musicStyle||'new')==='new'?'old':'new';saveGame();
   const n=AU.songName;nmStop(0.4);NMUS.cur=null;NMUS.want=null;if(AU.c&&n){AU.songName=null;if(s.musicStyle==='old'){AU.song=null;AU.stopSample();}AU.play(n);}};
  const k=out.findIndex(x=>x.label&&/^Music:/.test(x.label));const at=k<0?0:k+1;
  out.splice(at,0,{name:'Music style',label:'Music style: '+N[s.musicStyle||'new'],value:N[s.musicStyle||'new'],adj:cyc,act:cyc,group:'AUDIO',
   tip:'New orchestra: every world has its own theme, and bosses play a fiercer version of it. Old songs: the original music.'});
  return out;};}
SET_TIPS['Music style']='New orchestra: every world has its own theme, and bosses play a fiercer version of the same melody. Old songs: the original music.';
