// ===================== v33.3: HOUSE MUSIC THAT FITS WHAT'S GOING ON =====================
// One original home tune in five moods. At home the mood comes from how the last chapter ended
// (its closing scene is read line by line, the same way cutscene acting reads moods):
//   sad ending → Sad · angry/scary ending → Tense · happy/hopeful ending → Hopeful · otherwise → Cozy.
// Out on the street, in the café and the record shop it's the Town version. A jukebox pick still wins.
// Settings → Audio → "House music: New / Old".
function hmOn(){return nmOn()&&(G.save.set.houseMusic||'new')!=='old'&&MUSIC_TRACKS._house;}
const HM_CACHE={};
function hmChapterMood(i){if(i<0)return 'cozy';if(HM_CACHE[i])return HM_CACHE[i];let c={sad:0,angry:0,scared:0,happy:0,determined:0,n:0};
 try{const sc=S[CH_CUTS[i][2]]||[];const lines=sc.filter(st=>Array.isArray(st)&&st[0]==='say'&&typeof st[2]==='string');
  lines.forEach((st,k)=>{const m=moodOf(st[2]);const w=1+k/Math.max(1,lines.length);c.n+=w;if(m&&c[m]!=null)c[m]+=w;});}catch(e){}
 let r='cozy';if(c.n>0){if(c.sad/c.n>=0.5)r='sad';else if((c.angry+c.scared)/c.n>=0.45)r='tense';else if((c.happy+c.determined*0.5)/c.n>=0.22)r='hopeful';}
 return HM_CACHE[i]=r;}
function hmMood(){const h=G.hub;if(!h)return 'cozy';if(['town','cafe','records','street'].includes(h.room))return 'town';const m=hmChapterMood((h.next|0)-1);
 // a big final-boss chapter next: tense, unless the last one ended sadly
 try{const nx=CHAPTERS[h.next|0];if(m!=='sad'&&nx&&typeof FT_FINAL!=='undefined'&&[].concat(FT_FINAL instanceof Set?[...FT_FINAL]:FT_FINAL).includes(nx.boss))return 'tense';}catch(e){}
 return m;}
{const _pk=nmPick;nmPick=function(name){if(G.state==='hub'&&name==='s_calm'&&hmOn()&&G.hub)return '_house:'+hmMood();return _pk.apply(this,arguments);};}
// moving between the street and the house changes the music (unless the jukebox is playing something)
{let last=null;const _u=updHub;updHub=function(){const r=_u.apply(this,arguments);try{const h=G.hub;if(h&&hmOn()&&AU.songName==='s_calm'&&G.state==='hub'){const want='_house:'+hmMood();
   if(want!==NMUS.cur&&want!==last){last=want;AU.songName=null;AU.play('s_calm');}else if(want===NMUS.cur)last=null;}}catch(e){}return r;};}
// load the house tracks ahead of time
{const _eh=enterHub;enterHub=function(){const r=_eh.apply(this,arguments);try{if(hmOn()){nmLoad('_house:'+hmMood()).catch(()=>{});nmLoad('_house:town').catch(()=>{});}}catch(e){}return r;};}
// Settings → Audio
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'New',old:'Old'};
  const cyc=()=>{s.houseMusic=(s.houseMusic||'new')==='new'?'old':'new';saveGame();if(G.state==='hub'){AU.songName=null;NMUS.cur=null;AU.play('s_calm');}};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='AUDIO'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'House music',label:'House music: '+N[s.houseMusic||'new'],value:N[s.houseMusic||'new'],adj:cyc,act:cyc,group:'AUDIO'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['House music']="New: a home tune that changes with how the last chapter ended (cozy, sad, tense or hopeful), and a town version outside. Old: the original house song.";
  return out;};}
