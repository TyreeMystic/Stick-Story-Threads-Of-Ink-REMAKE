// ===================== v34.6: ADAPTIVE BOSS MUSIC =====================
// Every world's boss theme is split into layers that play in sync: BED (strings, choir, harmony), DRUMS (taiko, timpani, kicks),
// LEAD (melody, brass, synths) and RAGE (heavy taiko, snare rolls and low brass hits, only for the last stand). The fight decides what you hear:
//  • opening: only the bed, quiet and muffled, like the boss is sizing you up
//  • first blood (boss below 85%, or after 12s): drums crash in and the bed opens up
//  • boss below 70% (or after 35s): the melody joins
//  • last third (boss below 30%): RAGE layer on top, everything louder
//  • you're nearly out of health: the music goes muffled and distant, drums dulled, a heartbeat pounds
//  • the boss falls: the music cuts and a victory fanfare plays · you fall: the music slows down like a tape stopping
// Settings → Audio → "Boss music: Adaptive / Classic".
function bmOn(){return (G.save.set.bossMusic||'adaptive')==='adaptive'&&nmOn();}
const BM={on:false,srcs:[],g:{},f:null,out:null,w:null,beatT:0,low:false};
function bmIds(w){return ['sb','sd','sl','sr','sw'].filter(k=>MUSIC_TRACKS[w]&&MUSIC_TRACKS[w][k]).map(k=>w+':'+k);}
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
 ['sb','sd','sl','sr'].filter(k=>MUSIC_TRACKS[w][k]).forEach(k=>{const tr=nmTrack(w+':'+k),b=NMUS.bufs[tr.file];const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=tr.ls;s.loopEnd=Math.min(tr.le,b.duration);
  const gg=c.createGain();gg.gain.setValueAtTime(k==='sb'?0.7:0,now);s.connect(gg);gg.connect(k==='sd'?f2:f);s.start(t0);srcs.push(s);g[k]=gg;});
 f.frequency.setValueAtTime(2500,now);Object.assign(BM,{on:true,srcs,g,f,f2,out,w,fightT:0,won:false,lost:false,low:false});
 // let the rest of the music system treat this like one track
 NMUS.src={stop:(t)=>{for(const s of srcs){try{s.stop(t);}catch(e){}}BM.on=false;}};NMUS.g=out;NMUS.cur=w+':b';}
{const _ns=nmStart;nmStart=function(id,b){if(id&&/:b$/.test(id)&&bmOn()){const w=id.split(':')[0];if(bmReady(w)){bmStart(w);return;}bmPreload(w);}BM.on=false;return _ns.apply(this,arguments);};}
{const _sa=spawnAll;spawnAll=function(){const r=_sa.apply(this,arguments);try{bmPreload(bmWorldNow());}catch(e){}return r;};}
{const _sc=startChapter;startChapter=function(){const r=_sc.apply(this,arguments);try{bmPreload(bmWorldNow());}catch(e){}return r;};}
function bmSet(param,v,tc){try{param.setTargetAtTime(v,AU.c.currentTime,tc||0.5);}catch(e){}}
function bmHeart(){const c=AU.c,t=c.currentTime;for(const [d,v] of [[0,1],[0.16,0.7]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t+d);o.frequency.exponentialRampToValueAtTime(38,t+d+0.18);
  g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(0.7*v*AU.vol.music,t+d+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+d+0.25);o.connect(g);g.connect(AU.m);o.start(t+d);o.stop(t+d+0.3);}}
{const _u=update;update=function(){const r=_u.apply(this,arguments);
  if(BM.on&&AU.c&&NMUS.cur===BM.w+':b'){const b=G.boss,p=G.player;
   if(G.state==='play'&&G.bossStarted&&b&&!b.dead)BM.fightT++;
   const hp=b&&b.maxHp?b.hp/b.maxHp:1,t=BM.fightT/60;
   let bed=0.7,dr=0,ld=0,rg=0,bright=2500,drBright=18000,vol=1;
   if(hp<0.85||t>12){bed=1;dr=1;bright=18000;}
   if(hp<0.7||t>35)ld=1;
   if(hp<0.3){rg=1;vol=1.33;}
   const low=p&&!p.dead&&p.maxHp>2&&p.hp<=Math.max(1,Math.floor(p.maxHp*0.25));
   if(low){bright=500;drBright=1500;vol*=0.8;}
   if(G.state==='pause'){bright=Math.min(bright,900);drBright=Math.min(drBright,900);}
   if(b&&b.dead&&!BM.won){BM.won=true;const c=AU.c,t0=c.currentTime;for(const k in BM.g)bmSet(BM.g[k].gain,0,0.08);
    const tr=MUSIC_TRACKS[BM.w].sw;const buf=tr&&NMUS.bufs[tr.file];if(buf){const sv=c.createBufferSource();sv.buffer=buf;const gv=c.createGain();gv.gain.value=nmVol()*1.1;sv.connect(gv);gv.connect(AU.m);sv.start(t0+0.15);}}
   if(p&&p.dead&&!BM.lost){BM.lost=true;const c=AU.c,t0=c.currentTime;for(const s2 of BM.srcs){try{s2.playbackRate.setValueAtTime(1,t0);s2.playbackRate.linearRampToValueAtTime(0.3,t0+1.4);}catch(e){}}bmSet(BM.f.frequency,300,0.4);bmSet(BM.f2.frequency,400,0.4);bmSet(BM.out.gain,0,1.2);}
   if(!BM.won&&!BM.lost){bmSet(BM.g.sb.gain,bed,0.5);bmSet(BM.g.sd.gain,dr,dr?0.12:0.5);bmSet(BM.g.sl.gain,ld,ld?0.9:0.3);if(BM.g.sr)bmSet(BM.g.sr.gain,rg,rg?0.4:0.6);
    bmSet(BM.f.frequency,bright,low?0.25:0.6);bmSet(BM.f2.frequency,drBright,0.3);bmSet(BM.out.gain,nmVol()*vol,0.8);}
   if(low&&G.state==='play'){if(--BM.beatT<=0){bmHeart();BM.beatT=Math.round(60*(p.hp<=1?0.5:0.65));}}else BM.beatT=0;}
  return r;};}
// Settings → Audio
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={adaptive:'Adaptive',classic:'Classic'};
  const cyc=()=>{s.bossMusic=(s.bossMusic||'adaptive')==='adaptive'?'classic':'adaptive';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='AUDIO'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Boss music',label:'Boss music: '+N[s.bossMusic||'adaptive'],value:N[s.bossMusic||'adaptive'],adj:cyc,act:cyc,group:'AUDIO'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Boss music']='Adaptive: boss music builds as the fight goes on: drums, then the melody, then everything; it muffles with a heartbeat when you are nearly out of health. Classic: the boss song plays as one track.';
  return out;};}
