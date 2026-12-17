// ===================== v34.6: ADAPTIVE BOSS MUSIC =====================
// Every world's boss theme is split into three layers that play in sync: BED (strings, choir, harmony), DRUMS (taiko, timpani,
// kicks, percussion) and LEAD (melody, brass, synths). The fight decides what you hear, like Pikmin 3:
//  • the fight opens with the bed and soft drums  • drums go full once you land hits (boss below 85%) or after a while
//  • the melody joins when the boss is hurt (below 70%) • the last third (below 30%) is everything, a little louder and brighter
//  • you're almost out of health: the music goes muffled except the drums and a heartbeat thumps
//  • the boss falls: drums and melody drop away and the bed fades out low; if you fall, everything muffles
// Settings → Audio → "Boss music: Adaptive / Classic".
function bmOn(){return (G.save.set.bossMusic||'adaptive')==='adaptive'&&nmOn();}
const BM={on:false,srcs:[],g:{},f:null,out:null,w:null,beatT:0,low:false};
function bmIds(w){return ['sb','sd','sl'].map(k=>w+':'+k);}
function bmHas(w){return !!(w&&MUSIC_TRACKS[w]&&MUSIC_TRACKS[w].sb&&MUSIC_TRACKS[w].sd&&MUSIC_TRACKS[w].sl);}
function bmReady(w){return bmHas(w)&&bmIds(w).every(id=>NMUS.bufs[nmTrack(id).file]);}
function bmPreload(w){if(bmOn()&&bmHas(w))for(const id of bmIds(w))nmLoad(id).catch(()=>{});}
function bmWorldNow(){const ch=CHAPTERS[G.chIdx];if(!ch)return null;return nmWorld(ch.arenaTheme||ch.theme)||nmWorld(nmThemeKey(G.L&&G.L.theme));}
function bmStart(w){const c=AU.c,now=c.currentTime;nmStop(0.25);
 const out=c.createGain();out.gain.setValueAtTime(0,now);out.gain.linearRampToValueAtTime(nmVol(),now+0.3);
 const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(18000,now);f.Q.value=0.7;
 const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.setValueAtTime(18000,now);f2.Q.value=0.7;   // drums get their own (less) muffling
 f.connect(out);f2.connect(out);out.connect(AU.m);
 const srcs=[],g={};const t0=now+0.05;
 ['sb','sd','sl'].forEach(k=>{const tr=nmTrack(w+':'+k),b=NMUS.bufs[tr.file];const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=tr.ls;s.loopEnd=Math.min(tr.le,b.duration);
  const gg=c.createGain();gg.gain.setValueAtTime(k==='sb'?1:k==='sd'?0.5:0,now);s.connect(gg);gg.connect(k==='sd'?f2:f);s.start(t0);srcs.push(s);g[k]=gg;});
 Object.assign(BM,{on:true,srcs,g,f,f2,out,w,fightT:0,dead:false,low:false});
 // let the rest of the music system treat this like one track
 NMUS.src={stop:(t)=>{for(const s of srcs){try{s.stop(t);}catch(e){}}BM.on=false;}};NMUS.g=out;NMUS.cur=w+':b';}
{const _ns=nmStart;nmStart=function(id,b){if(id&&/:b$/.test(id)&&bmOn()){const w=id.split(':')[0];if(bmReady(w)){bmStart(w);return;}bmPreload(w);}BM.on=false;return _ns.apply(this,arguments);};}
{const _sa=spawnAll;spawnAll=function(){const r=_sa.apply(this,arguments);try{bmPreload(bmWorldNow());}catch(e){}return r;};}
{const _sc=startChapter;startChapter=function(){const r=_sc.apply(this,arguments);try{bmPreload(bmWorldNow());}catch(e){}return r;};}
function bmSet(param,v,tc){try{param.setTargetAtTime(v,AU.c.currentTime,tc||0.5);}catch(e){}}
function bmHeart(){const c=AU.c,t=c.currentTime;for(const [d,v] of [[0,1],[0.16,0.7]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t+d);o.frequency.exponentialRampToValueAtTime(38,t+d+0.18);
  g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(0.5*v*AU.vol.music,t+d+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+d+0.25);o.connect(g);g.connect(AU.m);o.start(t+d);o.stop(t+d+0.3);}}
{const _u=update;update=function(){const r=_u.apply(this,arguments);
  if(BM.on&&AU.c&&NMUS.cur===BM.w+':b'){const b=G.boss,p=G.player;
   if(G.state==='play'&&G.bossStarted&&b&&!b.dead)BM.fightT++;
   const hp=b&&b.maxHp?b.hp/b.maxHp:1,t=BM.fightT/60;
   let bed=1,dr=0.5,ld=0,bright=18000,drBright=18000,vol=1;
   if(hp<0.85||t>14)dr=1;
   if(hp<0.7||t>40)ld=1;else if(hp<0.8)ld=0.35;
   if(hp<0.3){vol=1.18;}
   const low=p&&!p.dead&&p.maxHp>2&&p.hp<=Math.max(1,Math.floor(p.maxHp*0.25));
   if(low){bright=700;drBright=4000;}
   if(b&&b.dead){dr=0;ld=0;bright=500;}
   if(p&&p.dead){bright=300;drBright=500;}
   if(G.state==='pause'){bright=Math.min(bright,900);drBright=Math.min(drBright,900);}
   bmSet(BM.g.sb.gain,bed,0.6);bmSet(BM.g.sd.gain,dr,b&&b.dead?0.25:0.5);bmSet(BM.g.sl.gain,ld,ld?1.2:0.3);
   bmSet(BM.f.frequency,bright,0.35);bmSet(BM.f2.frequency,drBright,0.35);bmSet(BM.out.gain,nmVol()*vol,0.8);
   if(low&&G.state==='play'){if(--BM.beatT<=0){bmHeart();BM.beatT=Math.round(60*(p.hp<=1?0.55:0.75));}}else BM.beatT=0;}
  return r;};}
// Settings → Audio
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={adaptive:'Adaptive',classic:'Classic'};
  const cyc=()=>{s.bossMusic=(s.bossMusic||'adaptive')==='adaptive'?'classic':'adaptive';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='AUDIO'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Boss music',label:'Boss music: '+N[s.bossMusic||'adaptive'],value:N[s.bossMusic||'adaptive'],adj:cyc,act:cyc,group:'AUDIO'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Boss music']='Adaptive: boss music builds as the fight goes on: drums, then the melody, then everything; it muffles with a heartbeat when you are nearly out of health. Classic: the boss song plays as one track.';
  return out;};}
