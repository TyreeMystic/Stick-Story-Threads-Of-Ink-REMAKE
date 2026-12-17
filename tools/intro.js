// ===================== v31.6: INTRO VIDEO =====================
// TyreeMystic's intro plays full screen when the game starts. Any key / click / controller button skips it (and that press
// doesn't leak into the menu). Settings → Display → "Intro video: Every launch / First time only / Off".
// The file ships with the app (stick://game/music/...); older installs fetch it from the game's repo. If it can't play, the game just starts.
const INTRO={on:false,el:null,hint:null,t0:0,pendingSong:null};
function introWanted(){const s=G.save.set,m=s.intro||'always';if(m==='off')return false;if(m==='first'&&s.introSeen)return false;
 return typeof MUSIC_TRACKS!=='undefined'&&MUSIC_TRACKS._intro;}
function introEnd(){if(!INTRO.on)return;INTRO.on=false;G.save.set.introSeen=true;try{saveGame();}catch(e){}
 const v=INTRO.el,h=INTRO.hint;if(v){v.style.transition='opacity .45s';v.style.opacity='0';setTimeout(()=>{try{v.pause();v.remove();}catch(e){}},500);}
 if(h)h.remove();Input.taps={};Input.keys={};Input.click=null;
 if(INTRO.pendingSong){const n=INTRO.pendingSong;INTRO.pendingSong=null;AU.songName=null;AU.play(n);}}
function introStart(){if(!introWanted())return;const f=MUSIC_TRACKS._intro.file;INTRO.on=true;INTRO.t0=performance.now();
 const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.volume=Math.min(1,(AU.vol&&AU.vol.music!=null?AU.vol.music:0.8)*1.1);
 Object.assign(v.style,{position:'fixed',left:'0',top:'0',width:'100vw',height:'100vh',objectFit:'contain',background:'#000',zIndex:'99999',opacity:'1'});
 const h=document.createElement('div');h.textContent='Press any key to skip';
 Object.assign(h.style,{position:'fixed',right:'3vw',bottom:'3vh',zIndex:'100000',color:'rgba(255,255,255,0.6)',font:'600 15px sans-serif',opacity:'0',transition:'opacity .6s',pointerEvents:'none'});
 document.body.appendChild(v);document.body.appendChild(h);INTRO.el=v;INTRO.hint=h;setTimeout(()=>{if(INTRO.on)h.style.opacity='1';},1200);
 const srcs=['music/'+f,MUSIC_BASE+f];let i=0;
 let att=0;                                                                                // each source gets one attempt; stale errors are ignored
 const tryNext=(from)=>{if(!INTRO.on)return;if(from!=null&&from!==att)return;if(i>=srcs.length){introEnd();return;}const me=++att;
  v.muted=false;v.src=srcs[i++];const p=v.play();
  if(p&&p.catch)p.catch(err=>{if(me!==att||!INTRO.on)return;
   if(err&&err.name==='NotAllowedError'){v.muted=true;INTRO.needSound=true;h.textContent='Press any key for sound';h.style.opacity='1';v.play().catch(()=>{});}
   else if(err&&err.name==='AbortError'){}                                                     // play() interrupted by a src change: not a failure
   else tryNext(me);});};
 v.addEventListener('error',()=>tryNext(att));v.addEventListener('ended',introEnd);
 let last=-1;const watch=setInterval(()=>{if(!INTRO.on){clearInterval(watch);return;}            // stalled source (nothing playing for 6 s): try the next one
  if(v.currentTime!==last){last=v.currentTime;watch.n=0;}else if(++watch.n>=12){watch.n=0;tryNext(att);}},500);watch.n=0;
 setTimeout(()=>{if(INTRO.on)introEnd();},((MUSIC_TRACKS._intro.dur||33)+25)*1000);        // never get stuck
 tryNext();}
// skip on any input (captured before the game sees it)
for(const ev of ['keydown','pointerdown']){addEventListener(ev,e=>{if(!INTRO.on)return;if(performance.now()-INTRO.t0<350)return;
  e.stopImmediatePropagation();e.preventDefault&&e.preventDefault();AU.unlock&&AU.unlock();
  if(INTRO.needSound&&INTRO.el){INTRO.needSound=false;INTRO.el.muted=false;INTRO.el.play().catch(()=>{});INTRO.hint.textContent='Press any key to skip';return;}introEnd();},true);}
(function padSkip(){if(INTRO.on&&performance.now()-INTRO.t0>500){try{for(const p of navigator.getGamepads?navigator.getGamepads():[])if(p&&p.buttons.some(b=>b.pressed)){introEnd();break;}}catch(e){}}requestAnimationFrame(padSkip);})();
// the game waits behind the video: no updates, and the title music holds until the intro is over
{const _u=update;update=function(){if(INTRO.on){Input.taps={};Input.keys={};Input.click=null;return;}return _u.apply(this,arguments);};}
{const _p=AU.play;AU.play=function(name){if(INTRO.on){INTRO.pendingSong=name;this.songName=null;return;}return _p.apply(this,arguments);};}
// Settings → Display
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const vals=['always','first','off'],N={always:'Every launch',first:'First time only',off:'Off'};
  const cyc=()=>{const i=vals.indexOf(s.intro||'always');s.intro=vals[(i+1)%3];saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Intro video',label:'Intro video: '+N[s.intro||'always'],value:N[s.intro||'always'],adj:cyc,act:cyc,group:'DISPLAY'});SET_TIPS['Intro video']='The Stick Story intro when the game starts. Any key skips it.';
  return out;};}
setTimeout(introStart,0);
