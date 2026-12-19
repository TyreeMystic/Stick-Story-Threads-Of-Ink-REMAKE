// Quiet, original environmental sound beds. They share the effects volume.
const AMBIENT={node:null,next:0,accent:0,profile:null};
const AMBIENT_PROFILES={
 city:[620,.8,.032,440,554],sky:[900,.55,.026,587,740],
 hall:[310,1.1,.022,330,392],paper:[480,.7,.025,523,659],
 void:[180,1.5,.038,220,262],heat:[260,.9,.04,294,349],
 home:[380,.6,.018,392,494]
};
function ambientProfile(){
 if(G.state==='hub')return ['town','street','cafe','records'].includes(G.hub&&G.hub.room)?'city':'home';
 if(G.state!=='play'||!G.L)return null;
 const th=G.L.theme;
 if(th===THEMES.void)return 'void';
 if(th===THEMES.lava||th===THEMES.desert)return 'heat';
 if(th===THEMES.sky)return 'sky';
 if(th===THEMES.hall)return 'hall';
 if(th===THEMES.sketch)return 'paper';
 return 'city';
}
function ambientCreate(){
 if(AMBIENT.node||!AU.c||!AU.nb||!AU.sfxG)return;
 const c=AU.c,source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),mix=c.createGain();
 source.buffer=AU.nb;source.loop=true;filter.type='lowpass';filter.frequency.value=400;gain.gain.value=0;
 mix.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(mix);mix.connect(AU.sfxG);source.start();
 AMBIENT.node={source,filter,gain,mix};
}
function ambientStep(){
 if(!AU.c||AU.c.state!=='running')return;
 const now=performance.now();if(now<AMBIENT.next)return;AMBIENT.next=now+500;
 const mode=G.save.set.ambience||'normal',profile=document.hidden||mode==='off'?null:ambientProfile();
 if(!profile&&!AMBIENT.node)return;
 ambientCreate();const n=AMBIENT.node;if(!n)return;
 const c=AU.c.currentTime,p=profile&&AMBIENT_PROFILES[profile];
 n.gain.gain.setTargetAtTime(p?p[2]:0,c,.6);
 n.mix.gain.setTargetAtTime(p?(mode==='low' ? .45 : 1):0,c,.6);
 if(p){
  n.filter.frequency.setTargetAtTime(p[0],c,.7);n.filter.Q.setTargetAtTime(p[1],c,.7);
  if(AMBIENT.profile!==profile){AMBIENT.accent=now+4000;AMBIENT.profile=profile;}
  if(now>=AMBIENT.accent){
   // Sparse soft notes leave space for dialogue and music.
   AU.tone(p[3],p[3],.65,'sine',.018,n.mix);
   AU.tone(p[4],p[4],.8,'sine',.009,n.mix,c+.16);
   AMBIENT.accent=now+7000+Math.random()*7000;
  }
 }else AMBIENT.profile=null;
}
{const poll=pollInput;pollInput=function(){const r=poll.apply(this,arguments);ambientStep();return r;};}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&AMBIENT.node&&AU.c){const c=AU.c.currentTime;AMBIENT.node.mix.gain.setTargetAtTime(0,c,.1);}
});
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,levels=['normal','low','off'];
 const cycle=()=>{s.ambience=levels[(levels.indexOf(s.ambience||'normal')+1)%3];saveGame();};
 a.splice(Math.max(0,a.length-1),0,{name:'World ambience',group:'AUDIO',label:'World ambience',value:s.ambience||'normal',adj:cycle,act:cycle});
 SET_TIPS['World ambience']='Quiet environmental sounds in the world and house. Uses the sound effects volume.';return a;
};}
