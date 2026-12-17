// ===================== v31.3: CUTSCENE ACTING (Alan Becker style) =====================
// No script changes — the acting is read from what is already there (who speaks, the line's punctuation, pose changes, walks, turns).
// Speaker: head nods with the words, hands gesture (open hand / point / hand on chest / shrug / fist) picked from the line.
// '!' = bigger gesture and listeners flinch; '?' = shrug + head tilt; '...' = head drops. Pose changes ease in with a small overshoot
// instead of snapping; walks get a real walk cycle; turning gets a squash. Settings → Gameplay → "Cutscene acting: New / Old".
function actOn(){return (G.save.set.acting||'new')!=='old';}
const ACT_TALKABLE=new Set(['idle','stand','arms','fold','point','think','sad','look','ready','stance']);
const ACT_GEST={// offsets added to the pose (local: x = the way they face, y up is negative)
 rest:{hF:[0,0],hB:[0,0],neck:[0,0],head:[0,0]},
 open:{hF:[14,-18],hB:[0,0],neck:[1,0],head:[1,0]},
 open2:{hF:[16,-12],hB:[7,-8],neck:[1,0],head:[1,0]},
 wide:{hF:[17,-20],hB:[-15,-20],neck:[0,-1],head:[0,-1]},
 point:{hF:[28,-24],hB:[-2,0],neck:[3,1],head:[4,1]},
 reach:{hF:[26,-14],hB:[6,-4],neck:[4,1],head:[5,1]},
 chop:{hF:[18,-26],hB:[0,0],neck:[2,0],head:[2,0]},
 count:{hF:[12,-30],hB:[0,0],neck:[0,0],head:[1,-1]},
 chest:{hF:[-5,-20],hB:[0,0],neck:[0,0],head:[-1,0]},
 thumb:{hF:[-16,-22],hB:[0,0],neck:[-1,0],head:[-2,0]},
 head:{hF:[-2,-38],hB:[0,0],neck:[1,2],head:[2,3]},
 shrug:{hF:[11,-18],hB:[-11,-18],neck:[0,0],head:[-2,1]},
 fist:{hF:[11,-32],hB:[2,-4],neck:[3,1],head:[4,0]},
 fists:{hF:[8,-6],hB:[-6,-6],neck:[2,2],head:[3,2]},
 down:{hF:[-2,3],hB:[1,3],neck:[2,4],head:[6,6]}};
function actPick(text,k,mood){const t=text||'';const r=(a)=>a[k%a.length];if(mood&&MOOD_GEST[mood]&&k%3!==2)return r(MOOD_GEST[mood]);
 if(/\.\.\.|…/.test(t))return r(['down','head','down','chest']);
 if(/!/.test(t))return r(['fist','point','chop','wide','fists','point']);
 if(/\?/.test(t))return r(['shrug','open','wide','reach']);
 if(/\b(I|I'm|I'll|I've|me|my|mine|myself)\b/.test(t)&&k%2===0)return r(['chest','thumb','chest']);
 if(/\b(you|your|you're)\b/i.test(t)&&k%2===1)return r(['point','reach']);
 if(/\b(one|two|three|first|second|last|every|all)\b/i.test(t))return r(['count','open','chop']);
 return r(['open','chop','open2','reach','wide','point','open','thumb']);}
const MOOD_POSE={
 angry:{hip:[0,-29],neck:[6,-51],head:[9,-62],hF:[13,-38],hB:[-2,-36],fF:[15,0],fB:[-13,0]},
 sad:{hip:[0,-30],neck:[3,-51],head:[7,-60],hF:[3,-22],hB:[-3,-22],fF:[5,0],fB:[-5,0]},
 scared:{hip:[-3,-31],neck:[-8,-53],head:[-11,-64],hF:[9,-52],hB:[3,-55],fF:[8,0],fB:[-14,0]},
 happy:{hip:[0,-32],neck:[0,-56],head:[1,-69],hF:[9,-31],hB:[-9,-31],fF:[9,0],fB:[-9,0]},
 determined:{hip:[0,-30],neck:[4,-53],head:[6,-65],hF:[10,-34],hB:[-6,-33],fF:[12,0],fB:[-12,0]}};
const MOOD_GEST={angry:['chop','point','fist','fists','chop','wide'],sad:['down','head','chest','down'],scared:['shrug','wide','reach','head'],
 happy:['open','wide','thumb','open2'],determined:['fist','chop','point','open']};
function moodOf(text){const t=text||'';const caps=(t.match(/\b[A-Z]{2,}\b/g)||[]).filter(w=>w!=='I').length;
 if(/\?!|!\?/.test(t)||/\b(what was that|run|help|wait|impossible|it's coming|look out|no no)\b/i.test(t))return 'scared';
 if(caps>=2||/\b(kill|hate|never|enough|shut up|destroy|you'll pay|how dare|liar|traitor|monster|get out|die)\b/i.test(t)||(/!/.test(t)&&!/\b(ha|yes|thanks|nice|finally)\b/i.test(t)&&t.length>14))return 'angry';
 if(/\.\.\.|…/.test(t)||/\b(sorry|gone|lost|miss|alone|died|can't|couldn't|forgive|please|cry|tired)\b/i.test(t))return 'sad';
 if(/\b(ha|haha|yes|nice|finally|thanks|thank you|great|we did it|love|home|together|good)\b/i.test(t))return 'happy';
 if(/\b(I'll|we'll|let's|ready|protect|I will|we will|not today|watch me|stand|against|through|finish|end this|my turn)\b/i.test(t)||/\b(we|I'm|I am|I)\b.{0,24}\b(go|going|coming|fight|stop|finish|end|win|save)\b/i.test(t))return 'determined';
 if(/\b(terrible|seriously|ugh|whatever|sure|nice try|cute)\b/i.test(t))return 'happy';
 return 'neutral';}
function actAdd(p,g,k){const o=lerpPose(p,p,0);k*=1.75;for(const j in g){if(!o[j])continue;o[j]=[o[j][0]+g[j][0]*k,o[j][1]+g[j][1]*k];}return o;}
// Alan Becker walk: contact, down, passing, up — feet planted, small bob, arms swinging against the legs
const ACT_WALK=[[0,[14,0],[-12,-2],-31],[0.25,[6,0],[-8,-8],-29.6],[0.5,[-2,0],[2,-9],-31],[0.75,[-10,0],[10,-5],-32.2],[1,[-12,-2],[14,0],-31]];
function actWalk(ph){const cyc=((ph/Math.PI)%2+2)%2,step=Math.floor(cyc),u=cyc-step;let k=0;while(k<ACT_WALK.length-2&&u>=ACT_WALK[k+1][0])k++;
 const A=ACT_WALK[k],B=ACT_WALK[k+1],t=(u-A[0])/(B[0]-A[0]),e=t*t*(3-2*t),L=(x,y)=>[x[0]+(y[0]-x[0])*e,x[1]+(y[1]-x[1])*e];
 const lead=L(A[1],B[1]),trail=L(A[2],B[2]),hy=A[3]+(B[3]-A[3])*e,sw=Math.sin(cyc*Math.PI);
 return {hip:[0,hy],neck:[3,hy-24],head:[5,hy-37],hF:[sw*11+3,hy-6+Math.abs(sw)*-2],hB:[-sw*11-1,hy-6+Math.abs(sw)*-2],fF:step?trail:lead,fB:step?lead:trail};}
const easeBack=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
// events: pose changes, turns, new lines
{const _e=Cut.prototype.exec;Cut.prototype.exec=function(st){const k=st&&st[0],a=st&&this.actors[st[1]];
  if(a&&k==='face'&&st[2]!==a.facing){a._turnT=8;}
  const r=_e.apply(this,arguments);
  if(k==='say'&&actOn()){const sp=this.say;const loud=/!/.test(sp.text||'');sp._k=(sp.text||'').length;
   for(const id of this.order){const o=this.actors[id];if(!o)continue;
    if(id===st[1]){o._lineT=0;o._gk=(o._gk||0)+1;const md=moodOf(sp.text);if(md!==o._mood){o._moodFrom=o._mood;o._moodT=0;}o._mood=md;}
    else if(loud){o._flinch=14;o.sq=0.93;}}}
  return r;};}
{const _u=Cut.prototype.update;Cut.prototype.update=function(){const r=_u.apply(this,arguments);
  for(const id of this.order){const a=this.actors[id];if(!a)continue;if(a._turnT>0)a._turnT--;if(a._flinch>0)a._flinch--;if(a._lineT!=null)a._lineT++;if(a._moodT!=null)a._moodT++;}return r;};}
function actTransform(C,a,pose){
  if(!actOn()||a.scrib)return pose;
  if(a.kn||a.act2||a.jumpTo||a.dashTo||a.act){a._key='__busy';a._from=null;a._last=lerpPose(pose,pose,0);return pose;}
  try{
   const wk=a.walk||a._step,key=wk?'__walk':a.pose;let p=wk?actWalk(a.ph):pose;
   // idle: breathing and a slow weight shift, different for each character
   if(!a.walk&&a.pose==='idle'){const t=C.t+((a.x*7)|0),b=Math.sin(t*0.05)*1.4,w=Math.sin(t*0.012)*1.4;p=lerpPose(p,p,0);
    p.hip[0]+=w*0.5;p.neck[0]+=w*0.3;p.neck[1]+=b;p.head[1]+=b*1.1;p.head[0]+=w*0.3;p.hF[1]+=b*0.6;p.hB[1]+=b*0.6;}
   // emotion: the speaker's stance follows the mood of their last line (and stays until they say something else)
   if(!a.walk&&a._mood&&a._mood!=='neutral'&&ACT_TALKABLE.has(a.pose)&&!(a.poseCmdT>C.t-2)){
    const M=MOOD_POSE[a._mood],k=Math.min(1,(a._moodT||0)/12),e=k*k*(3-2*k);
    const prev=a._moodFrom&&MOOD_POSE[a._moodFrom]?MOOD_POSE[a._moodFrom]:p;let q=lerpPose(prev,M,e);const t=C.t+((a.x*5)|0);
    if(a._mood==='angry'){const b=Math.sin(t*0.12)*1.6;q.neck[1]+=b;q.head[1]+=b;q.hF[1]+=b*0.8;q.hB[1]+=b*0.8;q.hF[0]+=Math.sin(t*1.7)*0.5;}
    if(a._mood==='sad'){const w=Math.sin(t*0.03)*1.5;q.neck[0]+=w*0.5;q.head[0]+=w;q.head[1]+=Math.sin(t*0.04)*0.8;}
    if(a._mood==='scared'){const j=Math.sin(t*2.3)*0.9;q.hF[0]+=j;q.hB[0]-=j;q.head[0]+=j*0.6;q.neck[1]+=Math.sin(t*0.2);}
    if(a._mood==='happy'){const b=Math.abs(Math.sin(t*0.09))*1.5;q.hip[1]-=b*0.4;q.neck[1]-=b;q.head[1]-=b;}
    if(a._mood==='determined'){const b=Math.sin(t*0.06)*1;q.neck[1]+=b;q.head[1]+=b;}
    p=q;}
   // talking: gestures picked from the line (and its mood), nods with the words
   const sp=C.say;
   if(sp&&sp.id===a.id&&!a.walk&&ACT_TALKABLE.has(a.pose)){
    const txt=sp.text||'',talking=sp.n<txt.length,lt=a._lineT||0;
    const md=a._mood||'neutral',spd=md==='angry'?26:md==='sad'?60:md==='scared'?30:36,phase=Math.floor(lt/spd),g=ACT_GEST[actPick(txt,(a._gk||0)+phase,md)];
    const amt=Math.min(1,lt/8)*(talking?1:0.8)*(md==='angry'?1.3:md==='sad'?0.6:1.1);
    a._g=a._g||{hF:[0,0],hB:[0,0],neck:[0,0],head:[0,0]};
    for(const j in a._g){a._g[j][0]+=(g[j][0]-a._g[j][0])*0.24;a._g[j][1]+=(g[j][1]-a._g[j][1])*0.24;}
    p=actAdd(p,a._g,amt);
    if(talking){const nod=Math.sin(lt*0.55)*2.6,bob=Math.abs(Math.sin(lt*0.28))*2.2;p.head[1]+=nod;p.head[0]+=bob*0.7;p.neck[1]+=nod*0.35;
     const ch=txt.charAt(Math.max(0,Math.floor(sp.n)-1));if(ch===' '||ch===','){a._beat=6;}
     if(a._beat>0){a._beat--;const k2=a._beat/6;p.hF[1]+=5*k2;p.hF[0]+=2*k2;p.head[1]+=1.5*k2;}
     if(/!/.test(txt)&&lt<14){const k3=Math.sin(lt/14*Math.PI);p.hip[0]+=4*k3;p.neck[0]+=7*k3;p.head[0]+=8*k3;p.fF[0]+=6*k3;}
     if(/!/.test(txt)){p.hF[1]+=Math.sin(lt*0.9)*2.2;}}
    if(/\?/.test(txt)){p.head[0]-=1.5;p.head[1]+=1.5;}
   }else if(a._g){// settle back to rest after speaking
    for(const j in a._g){a._g[j][0]*=0.85;a._g[j][1]*=0.85;}
    if(!a.walk&&ACT_TALKABLE.has(a.pose))p=actAdd(p,a._g,1);
    if(Math.abs(a._g.hF[0])+Math.abs(a._g.hF[1])<0.3)a._g=null;}
   // listening: flinch back on a shout, then lean toward whoever talks
   if(a._flinch>0&&!a.walk){const k=a._flinch/14;p=lerpPose(p,p,0);p.head[0]-=4*k;p.neck[0]-=2.5*k;p.hF[0]-=3*k;p.hF[1]-=4*k;}
   // pose changes ease in (with a touch of overshoot) instead of snapping
   if(a._key!==key){if(a._last&&a._key!=null){a._from=a._last;a._bt=0;a._bd=key==='__walk'||a._key==='__walk'?7:11;}a._key=key;}
   if(a._from){a._bt++;const t=Math.min(1,a._bt/a._bd);p=lerpPose(a._from,p,key==='__walk'||a._key==='__walk'?t*t*(3-2*t):easeBack(t));if(t>=1)a._from=null;}
   // turning: a quick squash
   if(a._turnT>0)a.sq=Math.min(a.sq,1-0.08*Math.sin(a._turnT/8*Math.PI));
   a._last=lerpPose(p,p,0);
   return p;
  }catch(e){return pose;}}
// cutscene characters are drawn by drawActor2 → catch that character's body drawing and act it out
let ACT_CUR=null;
{const _d2=drawActor2;drawActor2=function(c,a){ACT_CUR={c,a};try{return _d2.apply(this,arguments);}finally{ACT_CUR=null;}};}
{const _ds=drawStick;drawStick=function(o){const A=ACT_CUR;
  if(A&&o&&o.pose&&Math.abs(o.x-A.a.x)<0.5&&!(A.a.trail&&o.pose===POSE.dash&&o.alpha!==A.a.alpha)){ACT_CUR=null;o=Object.assign({},o,{pose:actTransform(A.c,A.a,o.pose)});}
  return _ds.call(this,o);};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const N={new:'New (acting)',old:'Old'};const cyc=()=>{s.acting=(s.acting||'new')==='new'?'old':'new';saveGame();};
  const k=out.findIndex(x=>x.name==='Movement animation');const at=k<0?out.length-1:k+1;
  out.splice(at,0,{name:'Cutscene acting',label:'Cutscene acting: '+N[s.acting||'new'],value:N[s.acting||'new'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  return out;};}
SET_TIPS['Cutscene acting']='New: characters gesture while they talk, react to each other, walk properly and ease between poses. Old: the original cutscenes.';
