// ===================== v33.4: CHARACTERS LIVE THEIR OWN LIVES =====================
// Everyone at home has a routine: they walk around, use doors, sit on the couch and watch TV, cook, grab a drink,
// train, read, play guitar, meditate, plan the next mission at the map, sleep in their own bed, and go out to the
// park bench, the café and the record shop. How they act depends on how the last chapter ended:
//  sad → slower, sleep and sit alone, stay in · tense → pace, train, plan · hopeful/cozy → cook, go out, watch TV, play.
// Talk to someone: they stop and face you. Their story lines come first, then they talk about what they're doing.
// Settings → Gameplay → "Characters at home: Living / Still (original)".
function clOn(){return (G.save.set.castLife||'on')!=='off';}
// grief: a chapter whose cutscenes play the grief music, or a sad ending that talks about someone dying. It also hangs over the next visit home.
const CL_GRIEF={};
function clGriefCh(i){if(i<0||!CH_CUTS[i])return false;if(i in CL_GRIEF)return CL_GRIEF[i];let g=false;
 for(const nm of CH_CUTS[i]){const sc=S[nm];if(!Array.isArray(sc))continue;for(const st of sc){if(st[0]==='music'&&/grief|funeral|mourn/.test(st[1]))g=true;}}
 if(!g&&typeof hmChapterMood==='function'&&hmChapterMood(i)==='sad'){const sc=S[CH_CUTS[i][2]]||[];const txt=sc.filter(s=>s[0]==='say').map(s=>s[2]).join(' ');if(/\b(dead|died|dies|killed|funeral|never coming back|didn't make it)\b/i.test(txt))g=true;}
 return CL_GRIEF[i]=g;}
function clMood(){try{const n=((G.hub&&G.hub.next)|0)-1;if(clGriefCh(n))return 'grief';const m=typeof hmChapterMood==='function'?hmChapterMood(n):'cozy';
  if(clGriefCh(n-1)&&m!=='tense')return 'sad';return m;}catch(e){return 'cozy';}}
// ---- the map: every room and its doors, as the house + town see them ----
let CL_ROOMS=null;
function clRoom(key){if(!CL_ROOMS)CL_ROOMS={};if(key in CL_ROOMS)return CL_ROOMS[key];const h=G.hub;if(!h)return null;const keep=h.room;let R=null;
 try{h.room=key;R=hubRoom();if(!R||(key!==keep&&R===(h.room=keep,hubRoom())))R=null;}catch(e){R=null;}h.room=keep;return CL_ROOMS[key]=R;}
const CL_SKIP=new Set(['__ward','outside','training','plot','bench','order','jukebox','locked','wardrobe']);
function clDoors(key){const R=clRoom(key);if(!R||!R.doors)return [];return R.doors.filter(d=>d.to&&!CL_SKIP.has(d.to)&&!d.kind&&!d.indexPc&&!d.styleBench&&clRoom(d.to));}
function clPath(from,to){if(from===to)return [];const q=[[from,[]]],seen=new Set([from]);while(q.length){const [r,p]=q.shift();for(const d of clDoors(r)){if(seen.has(d.to))continue;const np=p.concat([d]);if(d.to===to)return np;seen.add(d.to);q.push([d.to,np]);}}return null;}
// ---- things to do in each room ----
const CL_PROP={window:['gaze',0],plant:['water',45],couch:['sit',-50,50],tv:['watch',0],counter:['cook',90],fridge:['drink',-10],weights:['train',0],punchbag:['train',-60],shelf:['read',-10],comics:['read',0],chess:['study',0],board:['plan',0],
 desk:['study',0],notes:['study',0],map:['plan',0],guitar:['play',-40],mat:['meditate',0],bed:['sleep',0],bigbed:['sleep',0],vanity:['primp',0],bonsai:['meditate',0],fireplace:['warm',-140,140],polerack:['train',-60],trophies:['read',0]};
function clSpots(key){const R=clRoom(key);if(!R)return [];const out=[];
 for(const p of R.props||[]){const d=CL_PROP[p[0]];if(!d)continue;for(const off of d.slice(1))out.push({room:key,act:d[0],x:p[1]+off});}
 for(const p of R.props||[])if(/bed/.test(p[0]))out.push({room:key,act:'awake',x:p[1]},{room:key,act:'sitbed',x:p[1]+70});
 for(const p of R.props||[])if(p[0]==='couch')out.push({room:key,act:'game',x:p[1]-50},{room:key,act:'game',x:p[1]+50},{room:key,act:'nap',x:p[1]});
 {const busy=x=>(R.props||[]).some(p=>['couch','counter','fridge','tv','shelf','bed','desk','vanity','weights','punchbag','cafetable','crates','recwall'].includes(p[0])&&Math.abs(p[1]-x)<150)||(R.doors||[]).some(d=>Math.abs(d.x-x)<110);
  if(!R.town)for(const k of [0.28,0.45,0.62,0.8]){const x=(R.w||1280)*k;if(!busy(x)){out.push({room:key,act:k<0.5?'stretch':'dance',x});}}}
 if(R.town){out.push({room:key,act:'bench',x:TOWN_X.park-30},{room:key,act:'bench',x:TOWN_X.park+30},{room:key,act:'stroll',x:TOWN_X.cafe+300},{room:key,act:'stroll',x:TOWN_X.records-260});}
 if(key==='cafe')out.push({room:key,act:'cafe',x:420},{room:key,act:'cafe',x:1140},{room:key,act:'cafe',x:700});
 if(key==='records')out.push({room:key,act:'dance',x:780},{room:key,act:'listen',x:640},{room:key,act:'listen',x:920},{room:key,act:'browse',x:420});
 // any room: somewhere to stand and think
 if(R.w)out.push({room:key,act:'wander',x:R.w*0.35},{room:key,act:'wander',x:R.w*0.7});
 return out.map(s=>Object.assign(s,{x:clamp(s.x,90,(R.w||1280)-90)}));}
function clAllRooms(){const seen=new Set(['living']),q=['living'];while(q.length){const r=q.shift();for(const d of clDoors(r))if(!seen.has(d.to)){seen.add(d.to);q.push(d.to);}}return [...seen];}
const CL_W={cozy:{gaze:1.5,water:1,game:2,nap:1,dance:1,stretch:1,chat:4,sit:3,watch:3,cook:2,drink:2,train:2,read:2,study:1,play:2,meditate:1,primp:1,sleep:1,plan:1,warm:2,bench:2,cafe:2,listen:1,browse:1,stroll:1,wander:2},
 grief:{sitbed:5,awake:4,watch:3,gaze:4,sit:3,chat:2,wander:1,warm:1,meditate:1},
 sad:{sitbed:2,awake:1,gaze:3,water:0.3,game:0,nap:2,dance:0,stretch:0,chat:2,sit:4,watch:2,cook:0.3,drink:1,train:1,read:2,study:1,play:0.3,meditate:2,primp:0,sleep:3,plan:0.5,warm:3,bench:1,cafe:0,listen:0,browse:0,stroll:0.3,wander:1},
 tense:{gaze:1.5,water:0,game:0,nap:0,dance:0,stretch:2,chat:3,sit:0.5,watch:0.3,cook:0.5,drink:1,train:4,read:1,study:2,play:0.3,meditate:2,primp:0,sleep:0.5,plan:5,warm:0.5,bench:0.3,cafe:0.2,listen:0,browse:0,stroll:0.5,wander:4},
 hopeful:{gaze:1,water:1,game:3,nap:0.5,dance:3,stretch:1,chat:5,sit:2,watch:3,cook:3,drink:2,train:1,read:1,study:0.5,play:3,meditate:0.5,primp:1,sleep:0.5,plan:1,warm:2,bench:3,cafe:3,listen:2,browse:2,stroll:2,wander:2}};
const CL_POSE={sitbed:'sit',awake:'lie',gaze:'idle',water:'reach',game:'sit',nap:'lie',dance:'idle',stretch:'idle',chat:'idle',sit:'sit',watch:'sit',bench:'sit',cafe:'sit',sleep:'lie',meditate:'kneel',plan:'point',read:'hold',study:'hold',play:'hold',drink:'hold',cook:'reach',warm:'idle',primp:'hold',listen:'idle',browse:'reach',stroll:'idle',wander:'idle',train:'punch'};
function clOwn(c){const all=clAllRooms();for(const r of ['rm_'+c.id,{green:'rm_green2',violet:'loft',yellowF:'loft',yellow:'rm_gold'}[c.id]])if(r&&all.includes(r))return r;return null;}
function clPick(c){const mood=clMood(),W=CL_W[mood]||CL_W.cozy,own=clOwn(c);
 const rooms=clAllRooms().filter(r=>!((mood==='sad'||mood==='grief')&&['town','cafe','records'].includes(r)));
 const taken=new Set((G.hub.cast||[]).filter(o=>o!==c&&o.ai&&o.ai.spot).map(o=>o.ai.spot.room+':'+Math.round(o.ai.spot.x)));
 const cand=[];for(const r of rooms)for(const s of clSpots(r)){if((s.act==='sleep'||s.act==='sitbed'||s.act==='awake')&&r!==own)continue;if(taken.has(r+':'+Math.round(s.x)))continue;let w=W[s.act]||0;if(!w)continue;const pl=(clPath(c.room,r)||[]).length;w/=1+pl*(mood==='grief'||mood==='sad'?0.8:0.35);if(r===c.room)w*=1.3;if(r===own)w*=1.6;else if(/^rm_/.test(r))w*=0.25;if(w>0)cand.push([w,s]);}
 let tot=cand.reduce((a,b)=>a+b[0],0),r=Math.random()*tot;for(const [w,s] of cand){r-=w;if(r<=0)return s;}return cand.length?cand[0][1]:null;}
// ---- updating everyone ----
const CL_CHATTY=new Set(['sit','watch','wander','drink','cafe','bench','stroll','warm','gaze','cook','game']);
function clEndChat(c){const p=c.ai&&c.ai.chatWith;if(p&&p.ai&&p.ai.chatWith===c)p.ai.chatWith=null;if(c.ai)c.ai.chatWith=null;}
function clChatSpot(c){const W=CL_W[clMood()]||CL_W.cozy;const others=(G.hub.cast||[]).filter(o=>o!==c&&o.ai&&!o.ai.walking&&!o.ai.stay&&!o.ai.chatWith&&CL_CHATTY.has(o.ai.doing)&&clPath(c.room,o.room)!==null);
 if(!others.length)return null;let tot=0;for(const k in W)tot+=W[k];if(Math.random()>W.chat/tot*3)return null;const p=others[Math.floor(Math.random()*others.length)];const R=clRoom(p.room)||{w:1280};
 const side=p.x>R.w-200?-1:p.x<200?1:(Math.random()<0.5?-1:1);return {room:p.room,x:clamp(p.x+side*62,90,R.w-90),act:'chat',with:p};}
function clStart(c){clEndChat(c);const s=clChatSpot(c)||clPick(c);if(!s){c.ai.t=300;return;}const path=clPath(c.room,s.room);if(path===null){c.ai.t=200;return;}
 c.ai.spot=s;c.ai.path=path;c.ai.walking=true;c.ai.doing=null;c.pose=null;}
function clStep(c){const a=c.ai,mood=clMood(),sp=(mood==='grief'?1.05:mood==='sad'?1.3:mood==='tense'?2.6:2.1)*(a.spd||1);
 if(a.talk>0){a.talk--;return;}if(a.stay)return;
 if(!a.walking){if(a.chatWith&&(a.chatWith.room!==c.room||a.chatWith.ai.walking||Math.abs(a.chatWith.x-c.x)>160))clEndChat(c);if(--a.t<=0)clStart(c);
  else if(a.doing==='train'&&G.t%24===0)c.pose=c.pose==='punch'?'idle':'punch';
  return;}
 const door=a.path[0],tx=door?door.x:a.spot.x,dx=tx-c.x;
 if(Math.abs(dx)<=sp){c.x=tx;
  if(door){a.path.shift();a.fade=14;c.room=door.to;c.x=door.toX||200;return;}
  a.walking=false;a.doing=a.spot.act;c.pose=CL_POSE[a.doing]||null;if(c.pose==='idle')c.pose=null;
  if(a.doing==='chat'){const p=a.spot.with;if(p&&p.ai&&p.room===c.room&&!p.ai.walking&&Math.abs(p.x-c.x)<140&&!p.ai.chatWith){a.chatWith=p;p.ai.chatWith=c;c.facing=sign(p.x-c.x)||1;if(!clSeat(p)&&!clBed(p))p.facing=-c.facing;const T=500+Math.random()*700;a.t=T;p.ai.t=Math.max(p.ai.t,T+60);c.pose=null;return;}a.doing='wander';c.pose=null;}
  const R=clRoom(c.room);if(a.doing==='watch'||a.doing==='game'){const tv=(R.props||[]).find(p=>p[0]==='tv');c.facing=tv?sign(tv[1]-c.x)||1:1;}
  else if(['cook','drink','plan','read','browse','listen','train','play','primp','study'].includes(a.doing)){const p=(R.props||[]).find(p=>Math.abs(p[1]-c.x)<160&&CL_PROP[p[0]]);c.facing=p?(sign(p[1]-c.x)||c.facing||1):c.facing;}
  a.t=(mood==='grief'||mood==='sad'?1.7:1)*(mood==='sad'&&a.doing==='sleep'?2800:a.doing==='sleep'?1900:a.doing==='wander'?400:1000)+Math.random()*1400*(mood==='grief'||mood==='sad'?1.7:1);return;}
 c.facing=sign(dx);c.x+=c.facing*sp;a.ph=(a.ph||0)+sp*0.075;if(a.fade>0)a.fade--;}
function clInit(){const h=G.hub;if(!h||!h.cast)return;CL_ROOMS=null;for(const c of h.cast){if(c.ai)continue;const hurt=(c.pose==='slump'||c.pose==='lie')&&c.room!=='rm_'+c.id;c.ai={stay:hurt,walking:false,t:240+Math.random()*900,path:[],spot:null,doing:c.pose==='lie'?'sleep':c.pose==='sit'?'sit':null,spd:0.9+Math.random()*0.25};}}
{const _eh=enterHub;enterHub=function(){const r=_eh.apply(this,arguments);try{CL_ROOMS=null;if(clOn())clInit();}catch(e){}return r;};}
// talking: they stop and face you; story lines first, then what they're up to
const CL_LINES={
 sit:{grief:["...","I don't really want to talk. You can stay, though."],cozy:["Just resting my legs. Sit down if you want.","This couch has seen some things."],sad:["...I just need to sit for a bit.","I keep thinking about it. That's all."],tense:["Can't relax. Not with {next} coming."],hopeful:["Best couch in the city. Don't argue."]},
 watch:{grief:["I don't even know what's on. I just didn't want it to be quiet.","Trying not to think about it."],cozy:["Shh, this is the good part.","They're re-running the stick fight shows again."],sad:["I'm not really watching. It's just noise."],tense:["Turned on the news. Nothing about {next} yet."],hopeful:["Movie night! Grab a seat!"]},
 cook:{cozy:["Making pancakes. Want some?","Don't touch the pan. It's 'seasoned'."],sad:["Cooking helps. A bit.","I made too much. I always make too much."],tense:["Eat something. We head out soon."],hopeful:["Celebration dinner! Don't tell the others yet."]},
 drink:{cozy:["Thirsty work, living here."],sad:["...Just water. Thanks."],tense:["Coffee. Lots of coffee."],hopeful:["Cheers! We earned it."]},
 train:{cozy:["Twenty more. Then lunch.","You're welcome to spar later."],sad:["Hitting things helps me not think."],tense:["{next} won't wait. Neither will I.","Again. Again. Again."],hopeful:["Feeling stronger every day!"]},
 read:{cozy:["Good book. Don't spoil it.","Reading up on old ink stories."],sad:["I've read the same page five times."],tense:["Looking for anything about {next}."],hopeful:["This one has a happy ending. I checked."]},
 study:{cozy:["Making notes. Lots of notes."],sad:["Trying to work out what we could've done better."],tense:["Running the numbers on {next}."],hopeful:["Planning something fun for after."]},
 plan:{cozy:["Next stop: {next}. I've marked a route.","See this line? That's us."],sad:["We still have to go to {next}. Even now."],tense:["{next}. In, hit hard, out. Got it?","Here, here and here. That's where it gets bad."],hopeful:["{next} looks easy after what we just did."]},
 play:{cozy:["Working on a new song.","Request something. Anything but the theme tune."],sad:["Just a slow one today."],tense:["Playing keeps my hands steady."],hopeful:["Okay, okay — one more, then bed!"]},
 meditate:{grief:["Trying to breathe through it."],cozy:["Breathe in. Breathe out. Your turn."],sad:["Trying to find somewhere quiet inside."],tense:["Focus. Then {next}."],hopeful:["Feeling... light. Is that weird?"]},
 sleep:{cozy:["Zzz... five more minutes..."],sad:["...not now. Please."],tense:["Can't sleep. Just lying here."],hopeful:["Zzz... we won... zzz..."]},
 primp:{cozy:["Do you think this suits me?"],sad:["I look tired."],tense:["Looking sharp for {next}."],hopeful:["New look for a new day!"]},
 warm:{grief:["It's warm here. That's something."],cozy:["The fire's the best part of this place."],sad:["It's warm here. That helps."],tense:["Warm hands fight better."],hopeful:["Pull up a spot by the fire!"]},
 bench:{cozy:["Nice night. Nice bench."],sad:["Needed some air."],tense:["Watching the street. Just in case."],hopeful:["Look at the stars tonight!"]},
 cafe:{cozy:["The Lightning Lemonade here is dangerous."],sad:["Just sitting. The coffee's warm."],tense:["Quick drink. Then we go."],hopeful:["My treat. Order anything!"]},
 listen:{cozy:["This record's a classic."],sad:["Sad songs help sometimes."],tense:["Pump-up music. Need it."],hopeful:["Dance with me! No? Fine."]},
 browse:{cozy:["They've got the old INK FM records!"],sad:["Just looking."],tense:["Shopping. To not think."],hopeful:["I'm buying ALL of these."]},
 stroll:{cozy:["Just walking. It's a nice street."],sad:["Walking clears my head. Sort of."],tense:["Checking the streets."],hopeful:["Want to come for a walk?"]},
 sitbed:{grief:["Can't sleep. Every time I close my eyes...","I keep thinking about them.","...Sorry. I just need a minute."],sad:["Just sitting. Not tired. Not anything."],cozy:["Just sitting."]},
 awake:{grief:["...I'm awake. Can't sleep.","Every time it goes quiet I hear it again."],sad:["Can't sleep. Lying here anyway."],cozy:["Just resting."]},
 chat:{grief:["We were just talking about them.","We're keeping each other company. That's all."],cozy:["Sorry, we were mid-story. Where was I?","We were just talking about you. Kidding. Mostly."],sad:["We were just talking about... you know.","It helps to talk about it."],tense:["We're going over the plan for {next}. Again."],hopeful:["You HAVE to hear this story. Later. It's long."]},
 game:{cozy:["One more round. Then I'll let you play.","I'm winning. Don't look at the score."],sad:["Just something to keep my hands busy."],tense:["Practice. Reflexes. That's what this is."],hopeful:["Grab a controller! Two-player!"]},
 nap:{cozy:["Zzz... couch nap... best nap..."],sad:["...I'm just resting my eyes."],tense:["Five minutes. Then I'm up."],hopeful:["Zzz... heh..."]},
 dance:{cozy:["Can't help it. This song's too good."],sad:["..."],tense:["..."],hopeful:["Dance with me! Come on!","We WON! Dance!"]},
 stretch:{cozy:["Stretch first. Then everything else."],sad:["Everything aches."],tense:["Loosening up for {next}."],hopeful:["Feeling good today!"]},
 gaze:{grief:["They used to sit right there.","Keep thinking they'll walk back in."],cozy:["Nice night out there."],sad:["...I keep looking out there. Like they'll come back."],tense:["Keeping watch."],hopeful:["The city looks brighter tonight."]},
 water:{cozy:["Somebody has to keep this plant alive."],sad:["At least the plant's doing okay."],tense:["Watering. Then training."],hopeful:["Look, it's got a new leaf!"]},
 wander:{grief:["...","Can't sit still. Can't do anything either."],cozy:["Just looking for something to do.","Hm? Oh, hey."],sad:["...Hey."],tense:["Can't sit still.","Pacing helps me think."],hopeful:["What a day, huh?"]}};
function clLine(c,k){const a=c.ai||{},act=a.walking?'wander':(a.doing||'wander'),mood=clMood();const L=(CL_LINES[act]||CL_LINES.wander);const arr=L[mood]||(mood==='grief'&&(L.grief||L.sad))||L.cozy;
 const nx=CHAPTERS[Math.min(G.hub.next|0,CHAPTERS.length-1)]||{};return arr[(k|0)%arr.length].replace(/\{next\}/g,nx.name||'the next mission');}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(!h||!clOn()||!h.cast)return _uh.apply(this,arguments);
  const free=!h.say&&!h.menu&&!h.wd&&!h.jb&&!h.cafe&&!(h.fade>0);
  for(const c of h.cast){if(!c.ai)clInit();if(free)clStep(c);
   if(!c._story){const old=new Set([].concat(...Object.values(typeof ACT_LINES!=='undefined'?ACT_LINES:{})));c._story=(c.lines||[]).filter(l=>!old.has(l));}const k=c.talk|0;c.lines=c._story.concat([clLine(c,Math.max(0,k-c._story.length))]);}
  const before=h.cast.map(c=>c.talk|0);const r=_uh.apply(this,arguments);
  h.cast.forEach((c,i)=>{if((c.talk|0)!==before[i]&&c.ai){c.ai.talk=240;if(c.ai.walking)c.pose=null;}});return r;};}
// ---- drawing: walking, fading through doors, and little props ----
// ---- dancing, stretching, gazing, chatting: poses that move ----
function clDynPose(c,t){const P=POSE.idle,o={};for(const k in P)o[k]=P[k].slice();const d=c.ai.doing;
 if(d==='dance'){const b=t*0.16,s=Math.sin(b),u=Math.abs(Math.sin(b));o.hip=[s*3,-29-u*4];o.neck=[s*6,-53-u*4];o.head=[s*8,-66-u*4];
  o.hF=Math.sin(b*0.5)>0?[12,-72-u*4]:[16,-40];o.hB=Math.sin(b*0.5)>0?[-14,-40]:[-12,-72-u*4];o.fF=[8+s*4,-(s>0?s*8:0)];o.fB=[-8+s*4,-(s<0?-s*8:0)];}
 else if(d==='stretch'){const k=Math.sin(t*0.02);o.neck=[k*8,-55];o.head=[k*12,-68];o.hF=[6+k*14,-86];o.hB=[-6+k*14,-86];o.fF=[12,0];o.fB=[-12,0];}
 else if(d==='gaze'){const k=Math.sin(t*0.01);o.head=[3+k,-68];o.hF=[4,-36];o.hB=[-4,-36];o.neck=[1,-55];}
 else if(d==='chat'){const sp=clChatSpeaker(c)===c,k=Math.sin(t*0.12);if(sp){o.hF=[16+k*5,-44-Math.abs(k)*8];o.head=[3,-68+k];}else{o.hF=[6,-34];o.hB=[-4,-34];o.head=[4,-67];}}
 return o;}
function clChatSpeaker(c){const p=c.ai.chatWith;if(!p)return null;const pair=[c,p].sort((x,y)=>x.id<y.id?-1:1);return pair[Math.floor((G.t)/150)%2];}
const CL_CHAT={grief:['...','I miss them','I know','*sigh*','...yeah'],cozy:['haha','♪','...','!','?','mhm','no way','lol'],sad:['...','...yeah','I know','mm'],tense:['!','plan?','...','we go soon','!?'],hopeful:['HAHA','♪','!!','yes!','no way','♥']};
function clBubble(c,r){const p=c.ai.chatWith;if(!p||clChatSpeaker(c)!==c)return;const ph=G.t%150;if(ph<20||ph>130)return;const L=CL_CHAT[clMood()]||CL_CHAT.cozy;const w=L[Math.floor(G.t/150+c.x)%L.length];
 const bx=r.head[0]+(c.facing||1)*18,by=r.head[1]-44;ctx.save();ctx.font='900 14px '+FONT;const tw=Math.max(30,ctx.measureText(w).width+18);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(bx,by,tw/2,15,0,0,TAU);ctx.fill();stroke('#222',2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(bx-4,by+13);ctx.lineTo(r.head[0]+(c.facing||1)*6,r.head[1]-14);ctx.lineTo(bx+6,by+13);ctx.fill();ctx.restore();text(w,bx,by,14,'#222','center',FONT,'900');}
// ---- proper sitting: hips on the seat, thighs forward, shins down, a little breathing and shifting ----
function clSeatPose(px,t,lean,slump){const S=px/1.15,b=Math.sin(t*(slump?0.02:0.035))*0.8,L=lean||0;const fl=S>30;
 if(slump)return {hip:[0,-S-1],neck:[7,-S-21+b],head:[12,-S-31+b],hF:[13,-S+3],hB:[10,-S+2],fF:fl?[15,-(S-22)]:[15,0],fB:fl?[12,-(S-22)]:[11,0]};   // feet reach the floor on low seats, dangle on the big couch
 return {hip:[0,-S-1],neck:[-3-L*6,-S-24+b],head:[-4-L*8,-S-37+b],hF:[12-L*10,-S-1+(L?-18:0)],hB:[8,-S],
  fF:fl?[16,-(S-21)+Math.sin(t*0.05)*1.5]:[17,0],fB:fl?[12,-(S-22)-Math.sin(t*0.05+1)*1.5]:[12,0]};}
function clSeat(c){const a=c.ai;if(!a||a.walking||a.talk>0&&!a.doing)return null;const d=a.doing;
 if((d==='sit'||d==='watch'||d==='game')&&c.room!=='town'){const R=clRoom(c.room);const co=(R&&R.props||[]).find(p=>p[0]==='couch'&&Math.abs(p[1]-c.x)<120);if(co){const m=clMood();const sl=m==='grief'||(m==='sad'&&d!=='game');return {h:68,lean:d==='watch'&&!sl?0.6:0,slump:sl};}}
 if(d==='sitbed')return {h:66,slump:true};
 if(d==='bench')return {h:44};
 if(d==='cafe')return {h:48,stool:true};
 return null;}
function clBed(c){const a=c.ai;if(a&&!a.walking&&a.doing==='nap'){const R=clRoom(c.room);const co=(R&&R.props||[]).find(p=>p[0]==='couch'&&Math.abs(p[1]-c.x)<120);return co?{bx:co[1]+8,couch:true}:null;}if(!a||a.walking||(a.doing!=='sleep'&&a.doing!=='awake'))return null;const R=clRoom(c.room);const b=(R&&R.props||[]).find(p=>/bed/.test(p[0])&&Math.abs(p[1]-c.x)<160);return b?{bx:b[1]}:null;}
function clStool(x,t){ctx.save();stroke('#111',4);ctx.fillStyle='#7a4a2a';line(x-12,HUB_FLOOR,x-8,HUB_FLOOR-44);line(x+12,HUB_FLOOR,x+8,HUB_FLOOR-44);line(x-10,HUB_FLOOR-18,x+10,HUB_FLOOR-18);
 ctx.beginPath();ctx.ellipse(x,HUB_FLOOR-47,20,6,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}
{const _dn=drawNPC;drawNPC=function(c,O){if(!clOn()||!c.ai)return _dn.apply(this,arguments);const a=c.ai,t=G.t+c.x*3;
  const seat=clSeat(c),bed=clBed(c);let lx=c.x;
  if(bed){c.x=bed.bx-18;c.facing=1;}
  if(a.walking&&!a.talk){const amp=clMood()==='sad'?0.55:0.8;POSE.__clw=runPose(a.ph||0,amp);c.pose='__clw';}
  else if(!a.talk&&(a.doing==='dance'||a.doing==='stretch'||a.doing==='gaze'||a.doing==='chat')){POSE.__cld=clDynPose(c,t);c.pose='__cld';}
  else if(seat){POSE.__cls=clSeatPose(seat.h,t,seat.lean,seat.slump||(clMood()==='grief'&&a.doing!=='game'));c.pose='__cls';if(seat.stool)clStool(c.x,t);}
  const oA=ctx.globalAlpha;if(a.fade>0)ctx.globalAlpha=oA*(1-a.fade/14);
  let cap=null;const oDs=drawStick;drawStick=function(o){if(o&&Math.abs(o.x-c.x)<0.5&&!cap){if(bed&&o.y===HUB_FLOOR)o=Object.assign({},o,{y:HUB_FLOOR-(bed.couch?58:62)});const r=oDs.call(this,o);cap=r;return r;}return oDs.apply(this,arguments);};
  const oy=c.yOff,oac=c.act;c.yOff=0;c.act=null;const oPole=accBackPole;if(bed)accBackPole=function(){};   // the older 'life in the house' poses are replaced by this
  try{_dn.apply(this,arguments);}finally{drawStick=oDs;c.yOff=oy;c.act=oac;accBackPole=oPole;}
  if(c.pose==='__clw'||c.pose==='__cls'||c.pose==='__cld')c.pose=a.walking?null:(CL_POSE[a.doing]==='idle'?null:CL_POSE[a.doing]);
  if(cap&&!a.walking){clProp(c,cap,bed);if(a.chatWith)clBubble(c,cap);}ctx.globalAlpha=oA;c.x=lx;};}
function clProp(c,r,bed){const a=c.ai,f=c.facing||1,hx=r.hand[0],hy=r.hand[1],hd=r.head,t=G.t+c.x*3;ctx.save();
 const steam=(x,y)=>{for(let i=0;i<3;i++){const k=((t*0.6+i*20)%60)/60;ctx.globalAlpha=0.45*(1-k);stroke('#fff',2);ctx.beginPath();ctx.moveTo(x+i*5-5,y);ctx.quadraticCurveTo(x+i*5-5+Math.sin(t*0.08+i)*6,y-14*k-6,x+i*5-5,y-30*k-6);ctx.stroke();}ctx.globalAlpha=1;};
 const float=(ch,col,sz,per)=>{for(let i=0;i<2;i++){const k=((t+i*per/2)%per)/per;ctx.globalAlpha=Math.min(1,(1-k)*1.5);text(ch,hd[0]+f*12+k*16*f+Math.sin(k*6)*4,hd[1]-24-k*50,sz,col,'center',FONT,'900');}ctx.globalAlpha=1;};
 switch(a.doing){
  case 'drink':case 'cafe':ctx.fillStyle='#f4f0e4';ctx.fillRect(hx-6,hy-14,12,15);stroke('#111',2);ctx.strokeRect(hx-6,hy-14,12,15);ctx.fillStyle='#6a3a1a';ctx.fillRect(hx-5,hy-11,10,4);steam(hx,hy-16);break;
  case 'read':case 'study':ctx.translate(hx+f*4,hy-6);ctx.rotate(f*0.25);ctx.fillStyle='#c8141c';ctx.fillRect(-12,-9,24,17);ctx.fillStyle='#f4f0e4';ctx.fillRect(-10,-7,20,13);stroke('#111',1.5);line(0,-7,0,6);break;
  case 'play':stroke('#3a2410',4);line(hx-f*30,hy+10,hx+f*16,hy-16);ctx.fillStyle='#c8794a';ctx.beginPath();ctx.ellipse(hx-f*20,hy+8,14,11,0.4*f,0,TAU);ctx.fill();stroke('#111',2);ctx.stroke();float('♪',(CHARS[c.id]||{}).color||'#fff',20,90);break;
  case 'cook':stroke('#333',4);line(hx,hy,hx+f*26,hy+2);ctx.fillStyle='#333';ctx.beginPath();ctx.ellipse(hx+f*36,hy+2,13,4,0,0,TAU);ctx.fill();steam(hx+f*36,hy-4);break;
  case 'game':ctx.fillStyle='#222';ctx.beginPath();ctx.roundRect?ctx.roundRect(hx-9,hy-6,18,10,4):ctx.rect(hx-9,hy-6,18,10);ctx.fill();ctx.fillStyle=G.t%30<15?'#ff4a6a':'#4ac8ff';ctx.fillRect(hx+3,hy-4,3,3);break;
  case 'water':{ctx.translate(hx+f*6,hy);ctx.fillStyle='#6aa0c8';ctx.fillRect(-8,-6,16,14);stroke('#111',2);ctx.strokeRect(-8,-6,16,14);line(8*f,-2,20*f,-10);ctx.fillStyle='#7ac8ff';for(let i=0;i<3;i++){const k=((t*0.05+i/3)%1);circ(20*f+k*6*f,-10+k*40,2,true);}break;}
  case 'gaze':if((t%400)<200)float('…','#fff',16,200);break;
  case 'nap':float('z','#9fc0ff',16,150);break;
  case 'sleep':case 'awake':if(bed&&!bed.couch){const col=(CHARS[c.id]||{}).color||'#9fc0ff';ctx.fillStyle=col;ctx.globalAlpha=0.9;const bx=bed.bx;ctx.beginPath();ctx.moveTo(bx-40,HUB_FLOOR-62);ctx.quadraticCurveTo(bx-30,HUB_FLOOR-90-Math.sin(t*0.03)*2,bx,HUB_FLOOR-86);ctx.quadraticCurveTo(bx+60,HUB_FLOOR-84,bx+108,HUB_FLOOR-70);ctx.lineTo(bx+108,HUB_FLOOR-40);ctx.lineTo(bx-40,HUB_FLOOR-40);ctx.closePath();ctx.fill();ctx.globalAlpha=1;stroke('#111',3);ctx.stroke();stroke('rgba(255,255,255,0.35)',3);line(bx-36,HUB_FLOOR-66,bx-36,HUB_FLOOR-42);}if(a.doing==='sleep')float('z','#9fc0ff',18,120);else if((t%500)<160)float('...','#c8d0e0',16,160);break;
  case 'plan':if(clMood()==='tense')float('!','#ff8a5a',18,140);break;
  case 'meditate':ctx.globalAlpha=0.18+0.1*Math.sin(t*0.05);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(r.hip[0],HUB_FLOOR-4,46,10,0,0,TAU);ctx.fill();break;}
 ctx.restore();}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'Living',off:'Still (original)'};
  const cyc=()=>{s.castLife=(s.castLife||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Characters at home',label:'Characters at home: '+N[s.castLife||'on'],value:N[s.castLife||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Characters at home']='Living: everyone walks around, uses the rooms and goes out to town, acting on how the last chapter ended. Still: they stay where the story puts them.';
  return out;};}

{const _dh=drawHub;drawHub=function(){const h=G.hub;if(!h||!h.sit||!clOn())return _dh.apply(this,arguments);const oDs=drawStick;
  drawStick=function(o){if(o&&Math.abs(o.x-h.x)<0.5&&o.pose===POSE.sit)o=Object.assign({},o,{y:HUB_FLOOR,pose:clSeatPose(44,G.t)});return oDs.call(this,o);};
  try{return _dh.apply(this,arguments);}finally{drawStick=oDs;}};}
