// ---------- v38.5: InkSync, the streaming co-op mode (brought back from v37, faster, with your own HUD) ----------
// The host's game runs everything and streams its screen to friends; friends send their buttons. Every mode works.
// Faster than v37: low-latency video playout, higher bitrate that keeps the frame rate, buttons on a fast channel.
// Each friend sees their own health, ink and power drawn on top of the picture.
// Host opens the Co-op app on the house computer and gets a room code; friends type it in.
// The host's game runs everything. Each friend's character is a real Player driven by the buttons they press,
// and their screen is a live video of the host's game (with sound). So story, Boss Rush, cutscenes and the hub all work.
// 2 or 4 players (4 warns about lag). Bosses get 1.5x health in co-op. Progress goes to the host's save.
// Falling: you lie there as ink. A partner stands on you and HOLDS Heal: it uses all their ink and brings you back with 3 health.
// Nobody revives you? You come back at the next checkpoint. Everyone down = normal retry.
// Camera zooms out to fit everyone; past the limit, whoever is furthest behind is pulled forward.
// Friendly fire: Settings -> Gameplay -> Co-op friendly fire (off by default).
const ISY={role:null,peer:null,code:'',max:2,players:[],status:'',err:'',conn:null,call:null,stream:null,video:null,ov:null,leaveT:0,typed:'',joinMode:false,audDest:null,slotOf:{}};
const ISY_PFX='stickstory-isync-';
const ISY_COLS=['#ffffff','#5ad0ff','#ff8a3a','#8aff6a'];
function isyHosting(){return ISY.role==='host';}
function isyActive(){return ISY.role==='host'&&ISY.players.length>0;}
function isyGuest(){return ISY.role==='guest';}
function isyFF(){return G.save&&G.save.set&&G.save.set.coopFF==='on';}
function isyLoadPeer(cb){if(window.COOP_LOCAL)return coopLoadPeer(cb);if(window.Peer)return cb();if(ISY.loading)return;ISY.loading=true;
 const tryLoad=(urls)=>{if(!urls.length){ISY.loading=false;ISY.err="Couldn't load PeerJS. Check your internet.";return;}const s=document.createElement('script');s.src=urls[0];
  s.onload=()=>{ISY.loading=false;cb();};s.onerror=()=>{s.remove();tryLoad(urls.slice(1));};document.head.appendChild(s);};
 tryLoad(['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js']);}
function isyNewCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}

// ---------- the stream the host sends (game picture + game sound) ----------
function isyStream(){if(ISY.stream)return ISY.stream;if(!ISY.capCv){ISY.capCv=document.createElement('canvas');ISY.capCv.width=1280;ISY.capCv.height=720;}const cvs=ISY.capCv;const st=cvs.captureStream(60);
 try{if(AU.c&&AU.m){ISY.audDest=ISY.audDest||AU.c.createMediaStreamDestination();AU.m.connect(ISY.audDest);for(const t of ISY.audDest.stream.getAudioTracks())st.addTrack(t);}}catch(e){}
 return ISY.stream=st;}

// ---------- host ----------
function isyHost(max){if(COOP.role)coopLeave();isyLeave(true);ISY.role='host';ISY.max=max;ISY.code=isyNewCode();ISY.status='Connecting...';ISY.err='';
 isyLoadPeer(()=>{if(ISY.role!=='host')return;const pr=new Peer(ISY_PFX+ISY.code);ISY.peer=pr;
  pr.on('open',()=>{ISY.status='Waiting for players';});
  pr.on('error',e=>{if(e&&e.type==='unavailable-id'){try{pr.destroy();}catch(_){}ISY.peer=null;isyHost(max);return;}ISY.err='Co-op error: '+(e&&e.type||e);});
  pr.on('disconnected',()=>{try{pr.reconnect();}catch(_){}});
  pr.on('connection',conn=>isyOnConn(conn));});}
function isyFreeSlot(){for(let s=1;s<ISY.max;s++)if(!ISY.players.some(p=>p.slot===s))return s;return -1;}
function isyOnConn(conn){
 if(conn.label==='fast'){conn.on('data',d=>{const cp=ISY.players.find(p=>p.conn.peer===conn.peer);if(!cp||!d||d.t!=='in')return;if(d.s!=null){if(cp.inSeq!=null&&d.s<=cp.inSeq&&d.s>cp.inSeq-5000)return;cp.inSeq=d.s;}cp.held=d.h||{};for(const k in cp.held)if(cp.held[k])cp.acc[k]=true;});return;}
 conn.on('open',()=>{const slot=isyFreeSlot();
  if(slot<0){conn.send({t:'full'});setTimeout(()=>conn.close(),500);return;}
  const cp={conn,slot,held:{},acc:{},prev:{},name:'P'+(slot+1),ent:null,hw:null,joinT:G.t};ISY.players.push(cp);
  conn.send({t:'hi',slot,max:ISY.max});toast(cp.name+' joined co-op',ISY_COLS[slot]);SFX.bell&&SFX.bell();
  try{const call=ISY.peer.call(conn.peer,isyStream());cp.call=call;setTimeout(()=>isyTuneSender(call),800);setTimeout(()=>isyTuneSender(call),3000);}catch(e){}
  conn.on('data',d=>{if(!d)return;cp.lastRx=performance.now();if(d.t==='pong'){cp.ping=performance.now()-d.ts;return;}if(d.t==='ping'){try{conn.send({t:'pong',ts:d.ts});}catch(e){}return;}if(d.t==='in'){cp.held=d.h||{};for(const k in cp.held)if(cp.held[k])cp.acc[k]=true;}});
  conn.on('close',()=>isyDrop(cp));conn.on('error',()=>isyDrop(cp));});}
function isyDrop(cp){const i=ISY.players.indexOf(cp);if(i<0)return;ISY.players.splice(i,1);toast(cp.name+' left co-op','#aaa');}

// ---------- guest ----------
function isyJoin(code){if(COOP.role)coopLeave();isyLeave(true);code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4){ISY.err='Type the room code first.';return;}
 ISY.role='guest';ISY.code=code;ISY.status='Connecting...';ISY.err='';
 isyLoadPeer(()=>{if(ISY.role!=='guest')return;const pr=new Peer();ISY.peer=pr;
  pr.on('error',e=>{ISY.err=(e&&e.type==='peer-unavailable')?'No room with that code.':'Co-op error: '+(e&&e.type||e);isyGuestEnd(ISY.err);});
  pr.on('call',call=>{ISY.call=call;call.answer();call.on('stream',s=>{isyShowVideo(s);isyTuneReceiver(call);setTimeout(()=>isyTuneReceiver(call),1500);});});
  pr.on('open',()=>{const conn=pr.connect(ISY_PFX+code,{reliable:true,serialization:'json',label:'rel'});ISY.conn=conn;ISY.fast=pr.connect(ISY_PFX+code,{reliable:false,serialization:'json',label:'fast'});
   conn.on('open',()=>{ISY.status='Joined! Waiting for the picture...';});
   conn.on('data',d=>{if(!d)return;ISY.lastRx=performance.now();if(d.t==='ping'){try{conn.send({t:'pong',ts:d.ts});}catch(e){}return;}if(d.t==='pong'){ISY.ping=performance.now()-d.ts;return;}if(d.t==='hud'){ISY.hud=d;return;}if(d.t==='full')isyGuestEnd('That room is full.');if(d.t==='hi'){ISY.slot=d.slot;ISY.status='Joined as P'+(d.slot+1);}if(d.t==='bye')isyGuestEnd('The host ended co-op.');});
   conn.on('close',()=>isyGuestEnd('Lost the host.'));});});}
function isyShowVideo(s){if(!ISY.ov){const ov=document.createElement('div');ov.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;background:#000;z-index:50;display:flex;align-items:center;justify-content:center';
  const v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.style.cssText='max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;background:#000';
  const tip=document.createElement('div');tip.style.cssText='position:absolute;left:12px;bottom:10px;color:#fff;font:600 13px sans-serif;opacity:0.6;text-shadow:0 0 4px #000';
  ov.appendChild(v);ov.appendChild(tip);document.body.appendChild(ov);ISY.ov=ov;ISY.video=v;ISY.tip=tip;}
 // the picture starts muted (browsers always allow that); the sound plays on its own element and starts on the first key/click if it has to
 const v=ISY.video;v.muted=true;v.srcObject=new MediaStream(s.getVideoTracks());const tryV=()=>v.play().catch(()=>{});tryV();
 const at=s.getAudioTracks();if(at.length){if(!ISY.aud){ISY.aud=document.createElement('audio');ISY.aud.autoplay=true;ISY.ov.appendChild(ISY.aud);}ISY.aud.srcObject=new MediaStream(at);
  const tryA=()=>ISY.aud&&ISY.aud.play().then(()=>{removeEventListener('keydown',tryA);removeEventListener('pointerdown',tryA);}).catch(()=>{});tryA();addEventListener('keydown',tryA);addEventListener('pointerdown',tryA);}
 if(!ISY.vWatch)ISY.vWatch=setInterval(()=>{if(!ISY.video){clearInterval(ISY.vWatch);ISY.vWatch=null;return;}if(ISY.video.paused)tryV();},1000);try{if(AU.m)AU.m.gain.value=0;}catch(e){}}
function isyGuestEnd(msg){if(ISY.role!=='guest')return;isyLeave(true);if(msg){ISY.err=msg;toast(msg,'#ff8a8a');}}
function isyLeave(quiet){
 if(ISY.role==='host'){for(const cp of ISY.players){try{cp.conn.send({t:'bye'});}catch(e){}setTimeout(()=>{try{cp.conn.close();}catch(e){}},200);}ISY.players=[];}
 try{ISY.call&&ISY.call.close();}catch(e){}try{ISY.conn&&ISY.conn.close();}catch(e){}try{ISY.fast&&ISY.fast.close();}catch(e){}ISY.fast=null;ISY.hud=null;ISY.hudCv=null;
 const pr=ISY.peer;if(pr)setTimeout(()=>{try{pr.destroy();}catch(e){}},300);
 if(ISY.ov){ISY.ov.remove();ISY.ov=null;ISY.video=null;ISY.aud=null;}
 if(ISY.stream){for(const t of ISY.stream.getVideoTracks())t.stop();ISY.stream=null;}
 if(ISY.role==='guest'){try{if(AU.m)AU.m.gain.value=0.7;}catch(e){}}
 Object.assign(ISY,{role:null,peer:null,conn:null,call:null,status:'',code:quiet?ISY.code:''});}

// guest: send our buttons to the host instead of playing our own game
{const _pi=pollInput;pollInput=function(){_pi();if(!isyGuest())return;const h=Input.held;
  if(ISY.conn&&ISY.conn.open){const send={};for(const a of ACTIONS)if(h[a])send[a]=1;delete send.pause;delete send.back;
   const key=JSON.stringify(send);if(true){ISY.lastSent=key;try{(ISY.fast&&ISY.fast.open?ISY.fast:ISY.conn).send({t:'in',h:send,s:(ISY.inSeq=(ISY.inSeq||0)+1)});}catch(e){}}}
  // hold Esc / Start for 1 second to leave
  if(h.pause||h.back){ISY.leaveT++;if(ISY.leaveT>60){ISY.leaveT=0;isyLeave();toast('Left co-op','#aaa');}}else ISY.leaveT=0;
  if(ISY.tip)ISY.tip.textContent=(ISY.ov&&ISY.video&&ISY.video.srcObject?'Co-op P'+((ISY.slot|0)+1)+' — ':'')+(ISY.leaveT>0?'Leaving... keep holding':'Hold Esc to leave');
  Input.held={};Input.prev={};};}
{const _dr=draw;draw=function(){if(isyGuest()&&ISY.ov)return;return _dr.apply(this,arguments);};}

// ---------- which character each friend plays ----------
function isyRoster(slot){const p=G.player;if(!p)return null;const opts=p.roster.filter(m=>m.ch!==p.ch);const list=opts.length?opts:[p.roster.find(m=>m.ch===p.ch)||p.roster[0]];
 const m=list[(slot-1)%list.length];return [{ch:m.ch,tools:(m.tools||[]).slice()}];}
function isyHubChar(slot){const h=G.hub;try{const ch=CHAPTERS[Math.min(h.next|0,CHAPTERS.length-1)];const party=partyOf(ch).map(m=>m.ch).filter(c=>c!==h.lead);if(party.length)return party[(slot-1)%party.length];}catch(e){}return h.lead;}
function isyEnts(){return ISY.players.map(cp=>cp.ent).filter(Boolean);}
function isyAll(){return [G.player].concat(isyEnts()).filter(Boolean);}
function isyUp(q){return q&&!q.dead&&!q.down;}

// make / reset everyone's characters when a level starts or you respawn
{const _sa=spawnAll;spawnAll=function(){_sa.apply(this,arguments);for(const cp of ISY.players)cp.ent=null;};}
function isyEnsure(){const p=G.player;if(!p||!G.L)return;
 for(const cp of ISY.players){if(cp.ent&&cp.ent.__L===G.L)continue;const r=isyRoster(cp.slot);if(!r)continue;
  const e=new Player(p.x-50*cp.slot,p.y+p.h,r,p.maxHp);e.coop=cp;e.__L=G.L;e.ink=0;e.iframes=60;cp.ent=e;burst(e.cx,e.cy,ISY_COLS[cp.slot],14,6,'spark',3,14);}}

// ---------- falling, reviving ----------
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d,fromX,haz,kb){
  const co=isyActive()&&(this.coop||this===G.player);if(!co)return _h.apply(this,arguments);
  const st=AU.stop,sm=G.slowmo;let r;try{AU.stop=()=>{};r=_h.apply(this,arguments);}finally{AU.stop=st;}
  if(this.dead&&!this.down){const others=isyAll().filter(q=>q!==this&&isyUp(q));
   if(others.length){this.down=true;this.deadT=3;this.revT=0;G.slowmo=sm;toast((this.coop?this.coop.name:'P1')+' is down — stand on them and hold Heal','#ff8a8a');}
   else{// everyone is down: normal retry
    if(this.coop){// the last one standing was a friend: P1's normal death starts the retry
     this.down=true;const p=G.player;p.down=false;p.dead=true;p.deadT=3;}else for(const q of isyEnts())q.down=true;AU.stop();}}
  return r;};}
{const _u=Player.prototype.update;Player.prototype.update=function(){if(this.down){this.deadT=3;this.vx*=0.9;this.vy=Math.min(this.vy+0.5,10);moveBody(this);return;}return _u.apply(this,arguments);};}
function isyRevive(q,x,y){q.down=false;q.dead=false;q.deadT=0;q.hp=Math.min(q.maxHp,3);q.iframes=90;q.hurtT=0;q.vx=0;q.vy=-6;if(x!=null){q.x=x;q.y=y-q.h-2;}
 burst(q.cx,q.cy,'#ffffff',18,7,'spark',3,16);flash('#fff',0.25);SFX.bell&&SFX.bell();}
function isyHeldOf(q){return q===G.player?Input.held:(q.coop?q.coop.use||{}:{});}
// before the frame: anyone standing on a downed partner and holding Heal revives instead of healing
function isyRevivePre(){for(const D of isyAll()){if(!D.down)continue;let helper=null;
  for(const R of isyAll()){if(R===D||!isyUp(R))continue;if(Math.abs(R.cx-D.cx)<56&&Math.abs((R.y+R.h)-(D.y+D.h))<70){const hd=isyHeldOf(R);if(hd.heal){hd.heal=false;R.healT=0;if(D.revStamp!==G.t){helper=R;}}}}
  D.revStamp=G.t;
  if(helper)D.revLast=G.t;if(!helper&&G.t-(D.revLast||-99)<=6)continue;
  if(helper){if(helper.ink<=0){if(!(D.revMsgT>0)){toast('You need some ink to revive','#ffd23a');D.revMsgT=120;}}else{D.revT=(D.revT||0)+1;if(D.revT>=90){helper.ink=0;D.revT=0;isyRevive(D);}}}
  else D.revT=Math.max(0,(D.revT||0)-2);if(D.revMsgT>0)D.revMsgT--;}
 // reaching a new checkpoint brings downed players back there
 const ck=G.checkpoint?G.checkpoint.x+','+G.checkpoint.y:'';if(ck!==ISY.lastCk){const first=ISY.lastCk==null;ISY.lastCk=ck;if(!first)for(const D of isyAll())if(D.down)isyRevive(D,G.checkpoint.x,G.checkpoint.y);}}

// ---------- enemies chase the nearest player ----------
function isyTarget(e){if(!isyActive())return null;let best=null,bd=1e9;for(const q of isyAll()){if(!isyUp(q))continue;const d=Math.abs(q.cx-(e.cx||e.x||0))+Math.abs(q.cy-(e.cy||e.y||0))*0.5;if(d<bd){bd=d;best=q;}}return best;}
function isyWrapUpd(C){if(!C||!C.prototype||!Object.prototype.hasOwnProperty.call(C.prototype,'update'))return;const _u=C.prototype.update;
 C.prototype.update=function(){const t=isyTarget(this);if(!t||t===G.player)return _u.apply(this,arguments);const gp=G.player;G.player=t;try{return _u.apply(this,arguments);}finally{G.player=gp;}};}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])isyWrapUpd(C);

// enemy shots and hazards hit friends too
function isyHits(q){if(!isyUp(q))return;
 for(const o of G.projs){if(o.dead||o.owner!=='e')continue;if(Math.hypot(q.cx-o.x,q.cy-o.y)<o.r+16){
   if(q.parryActive&&q.parryActive()){o.owner='p';o.vx*=-1.5;o.vy*=-1.2;o.hit=new Set();o.dmg=2;o.ang=30;o.kb=7;o.gr=0.05;o.homing=0;o.life=120;continue;}
   if(q.hurt(o.dmg,o.x)!==false&&o.kind!=='flame')o.dead=true;}}
 for(const h of G.hazards){if(h.owner==='p')continue;const active=h.t>h.delay&&h.t<=h.delay+h.life;if(!active||(h.noHurt&&h.t>h.delay+h.noHurt))continue;
  if(overlap({x:h.x,y:h.y,w:h.w,h:h.h},q))q.hurt(h.dmg,h.x+h.w/2,false,h.kb?{ang:h.kbAng||60,kb:h.kb,dir:sign(q.cx-(h.x+h.w/2))||1}:null);}}

// friendly fire (setting)
{const _t=targets;targets=function(){const out=_t.apply(this,arguments);if(!isyActive()||!isyFF())return out;
  for(const q of isyAll()){if(q===G.player||!isyUp(q))continue;q.__ffRef=q.__ffRef||{takeHit:h=>q.hurt(1,q.cx-(h&&h.dir||1)*40),hurt:(d,dir)=>q.hurt(1,q.cx-(dir||1)*40),get cx(){return q.cx;}};
   out.push({ref:q.__ffRef,boxes:[{x:q.x,y:q.y,w:q.w,h:q.h}],cx:q.cx});}return out;};}

// ---------- run the friends each frame ----------
{const _up=updPlay;updPlay=function(){if(isyActive()){G.hitstop=0;G.slowmo=0;}
  if(!isyActive()||G.state!=='play'){return _up.apply(this,arguments);}
  isyEnsure();for(const cp of ISY.players){const u={};for(const k in cp.held)if(cp.held[k])u[k]=1;for(const k in cp.acc)u[k]=1;delete u.pause;delete u.back;delete u.confirm;cp.use=u;cp.acc={};}
  isyRevivePre();
  const cam0=G.cam?G.cam.x:0;
  _up.apply(this,arguments);
  if(G.state!=='play'||G.cut||G.paused||!G.player)return;
  // boss health x1.5
  const b=G.boss;if(b&&!b.__coopHp&&G.bossStarted){b.__coopHp=true;if(b.members)for(const m of b.members){m.hp*=1.5;m.maxHp=(m.maxHp||m.hp/1.5)*1.5;}else{b.hp*=1.5;b.maxHp*=1.5;}}
  for(const cp of ISY.players){const e=cp.ent;if(!e)continue;
   const sh=Input.held,sp=Input.prev,gp=G.player,gf=G.fade,ghs=G.hitstop,gck=G.checkpoint;Input.held=cp.use;Input.prev=cp.prev||{};G.player=e;
   try{if(!e.down)e.update();else Player.prototype.update.call(e);}catch(err){console.error(err);}finally{Input.held=sh;Input.prev=sp;G.player=gp;G.fade=gf;G.hitstop=Math.max(ghs,0);G.checkpoint=gck;}
   cp.prev=cp.use;isyHits(e);
   if(e.y>ROWS*TILE+150||!isFinite(e.x)){const p=G.player;e.x=p.x-40;e.y=p.y-20;e.vx=e.vy=0;if(!e.down)e.hurt(1,e.cx,true);}}
  // camera: zoom out to fit everyone, then pull whoever is furthest behind
  const all=isyAll();const xs=all.map(q=>q.cx);let mn=Math.min(...xs),mx=Math.max(...xs);const span=mx-mn;const c=G.cam;const L=G.L,Lw=L.w*TILE;
  const ZMIN=0.72;const fitZ=clamp((W-260)/Math.max(1,span),ZMIN,1);c.__cz=lerp(c.__cz||1,fitZ,0.06);c.z=Math.min(c.z,c.__cz);
  if(!G.bossStarted){const z=c.z||1,mid=(mn+mx)/2;const lo=W/(2*z)-W/2,hi=Lw-W/(2*z)-W/2;const tx=clamp(mid-W/2,Math.min(lo,hi),Math.max(lo,hi));c.x=cam0+(tx-cam0)*0.1;}
  if(span>W/ZMIN-140){const lead=all.reduce((a,q)=>q.cx>a.cx?q:a,all[0]);const back=all.reduce((a,q)=>q.cx<a.cx?q:a,all[0]);
   if(back!==lead&&!back.down){back.x=lead.x-60;back.y=lead.y-10;back.vx=back.vy=0;burst(back.cx,back.cy,'#fff',12,6,'spark',3,12);}}};}

// ---------- draw friends, name tags, revive rings ----------
function isyDrawEnts(){if(!isyActive()||G.state!=='play')return;
 for(const cp of ISY.players){const e=cp.ent;if(!e)continue;ctx.save();try{e.draw();}catch(err){}ctx.restore();
  const col=ISY_COLS[cp.slot];isyTag(e.cx,e.y-28,cp.name,col);
  if(e.down){const k=(e.revT||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(e.cx,e.y+e.h-30,22,0,TAU);ctx.stroke();stroke(col,5);ctx.beginPath();ctx.arc(e.cx,e.y+e.h-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();
   if((G.t>>4)%2)text('HOLD HEAL',e.cx,e.y+e.h-62,12,'#fff','center',FONT,'900');}}
 const p=G.player;if(p&&p.down){const k=(p.revT||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(p.cx,p.y+p.h-30,22,0,TAU);ctx.stroke();stroke('#fff',5);ctx.beginPath();ctx.arc(p.cx,p.y+p.h-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();}
 if(p)isyTag(p.cx,p.y-28,'P1','#ffffff');}
{const _dp=drawProjs;drawProjs=function(){isyDrawEnts();return _dp.apply(this,arguments);};}
{const _hud=drawHUD;drawHUD=function(){_hud.apply(this,arguments);if(!isyActive()||G.state!=='play')return;
  ISY.players.forEach((cp,i)=>{const e=cp.ent;if(!e)return;const x=W-200,y=26+i*44;ctx.save();ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(x-30,y-18,220,38);
   try{portrait(e.ch,x-8,y+1,15,e.down?0.4:1);}catch(err){}text(cp.name,x+14,y-4,13,ISY_COLS[cp.slot],'left',FONT,'900');
   for(let k=0;k<e.maxHp;k++){ctx.fillStyle=k<e.hp?'#ff3a4a':'rgba(255,255,255,0.18)';circ(x+20+k*14,y+10,5,true);}
   if(e.down)text('DOWN',x+150,y+2,13,'#ff8a8a','center',FONT,'900');ctx.restore();});
  if(G.player&&G.player.down){text('You are down — a partner can hold Heal on you',W/2,H-60,18,'#fff','center',FONT,'900');}};}

// ---------- hub: walk around together ----------
{const _uh=updHub;updHub=function(){_uh.apply(this,arguments);const h=G.hub;if(!isyActive()||!h||G.state!=='hub')return;
  for(const cp of ISY.players){const u=cp.held||{};let w=cp.hw;if(!w||w.room!==h.room){w=cp.hw={x:h.x-60*cp.slot*(h.facing||1),facing:h.facing||1,vx:0,ph:0,room:h.room,ch:isyHubChar(cp.slot),O:{}};}
   let mv=0;if(u.left)mv-=1;if(u.right)mv+=1;if(mv)w.facing=mv;w.vx=lerp(w.vx,mv*4.2,0.25);w.x=clamp(w.x+w.vx,60,hubRoom().w-60);w.ph+=Math.abs(w.vx)*0.075;
   if(Math.abs(w.x-h.x)>W*0.8){w.x=h.x-60*cp.slot*(h.facing||1);w.vx=0;}}};}
{const _dca=drawCharAcc;drawCharAcc=function(o){const r=_dca.apply(this,arguments);const h=G.hub;
  if(h&&G.state==='hub'&&isyActive()&&o&&h.O&&o===h.O._p){for(const cp of ISY.players){const w=cp.hw;if(!w||w.room!==h.room)continue;const C=CHARS[w.ch]||{};const mv=Math.abs(w.vx)>0.4;
    const rr=drawStick({x:w.x,y:HUB_FLOOR,pose:mv?runPose(w.ph,Math.min(1,Math.abs(w.vx)/4)):idlePose(G.t+cp.slot*40),facing:w.facing,color:C.color||'#fff',outline:C.outline,scale:1.15,seed:7+cp.slot});
    try{_dca(Object.assign(w.O,{ch:w.ch,cx:w.x,y:HUB_FLOOR}),rr,w.facing,w.vx);}catch(e){}}}
  return r;};}

{const _dh=drawHub;drawHub=function(){_dh.apply(this,arguments);const h=G.hub;if(!h||!isyActive()||h.pc||h.wd||h.menu)return;const R=hubRoom();const camx=clamp(h.x-W/2,0,Math.max(0,R.w-W));
  ctx.save();isyTag(h.x-camx,HUB_FLOOR-190,'P1','#ffffff');
  for(const cp of ISY.players){const w=cp.hw;if(w&&w.room===h.room)isyTag(w.x-camx,HUB_FLOOR-190,cp.name,ISY_COLS[cp.slot]);}ctx.restore();};}
function isyTag(x,y,t,col){ctx.save();ctx.font=`900 16px ${FONT}`;const w=ctx.measureText(t).width+14;ctx.fillStyle='rgba(0,0,0,0.65)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-12,w,22,6):ctx.rect(x-w/2,y-12,w,22);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();}

function isyTuneSender(call){try{const pc=call&&call.peerConnection;if(!pc)return;for(const sd of pc.getSenders()){const t=sd.track;if(!t||t.kind!=='video')continue;try{t.contentHint='motion';}catch(e){}
  const pr=sd.getParameters();pr.degradationPreference='balanced';pr.encodings=pr.encodings&&pr.encodings.length?pr.encodings:[{}];pr.encodings[0].maxBitrate=ISY.players.length>=2?5000000:8000000;pr.encodings[0].maxFramerate=60;pr.encodings[0].scaleResolutionDownBy=1;sd.setParameters(pr).catch(()=>{});}}catch(e){}}
function isyTuneReceiver(call){try{const pc=call&&call.peerConnection;if(!pc)return;for(const r of pc.getReceivers()){try{r.playoutDelayHint=0;}catch(e){}try{r.jitterBufferTarget=0;}catch(e){}}}catch(e){}}

// ---------- each friend's own HUD, on top of the picture ----------
{const _pi=pollInput;pollInput=function(){_pi.apply(this,arguments);
  if(ISY.role==='host'&&ISY.players.length&&G.t%5===0)for(const cp of ISY.players){const e=cp.ent;let m;
   if(e&&G.state==='play'){const T=e.tools&&TOOLS[e.tools[e.toolIdx]];m={t:'hud',on:1,ch:e.ch,hp:e.hp,maxHp:e.maxHp,ink:e.ink,tool:T?T.name:'',tcol:T?T.color:'#fff',down:!!e.down,rev:(e.revT||0)/90,slot:cp.slot};}else m={t:'hud',on:0,slot:cp.slot};
   try{cp.conn.send(m);}catch(err){}}
  if(ISY.role==='guest'&&ISY.ov)isyDrawHud();};}
function isyDrawHud(){let c=ISY.hudCv;if(!c){c=document.createElement('canvas');c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';ISY.ov.appendChild(c);ISY.hudCv=c;}
 const w=ISY.ov.clientWidth,h=ISY.ov.clientHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const x=c.getContext('2d');x.clearRect(0,0,w,h);const d=ISY.hud;if(!d||!d.on)return;
 const v=ISY.video;const vr=v&&v.videoWidth?v.videoWidth/v.videoHeight:16/9;const sc=Math.min(w/vr,h);const vw=sc*vr,vh=sc;const ox=(w-vw)/2,oy=(h-vh)/2,k=vw/1280;
 x.save();x.translate(ox,oy);x.scale(k,k);const C=(CHARS[d.ch]||{}),col=C.color||'#fff',pc=ISY_COLS[d.slot]||'#fff';
 const X=24,Y=H-118;x.fillStyle='rgba(0,0,0,0.55)';x.beginPath();x.roundRect?x.roundRect(X,Y,360,96,14):x.rect(X,Y,360,96);x.fill();x.strokeStyle=pc;x.lineWidth=3;x.stroke();
 x.fillStyle=col;x.beginPath();x.arc(X+46,Y+48,30,0,TAU);x.fill();x.strokeStyle=C.outline||'#000';x.lineWidth=3;x.stroke();
 x.fillStyle=pc;x.font=`900 15px ${FONT}`;x.textAlign='left';x.textBaseline='middle';x.fillText('P'+((d.slot|0)+1)+' · '+((C.name||d.ch||'').toUpperCase()),X+88,Y+20);
 for(let i=0;i<d.maxHp;i++){x.fillStyle=i<d.hp?'#ff3a4a':'rgba(255,255,255,0.18)';x.beginPath();x.arc(X+96+i*18,Y+46,7,0,TAU);x.fill();}
 for(let i=0;i<9;i++){x.fillStyle=i<d.ink?col:'rgba(255,255,255,0.15)';x.fillRect(X+90+i*16,Y+66,12,8);}
 if(d.tool){x.fillStyle=d.tcol||'#fff';x.font=`700 13px ${FONT}`;x.fillText(d.tool,X+90+9*16+10,Y+70);}
 if(d.down){x.fillStyle='rgba(0,0,0,0.6)';x.fillRect(0,H/2-34,1280,68);x.fillStyle='#fff';x.font=`900 24px ${FONT}`;x.textAlign='center';x.fillText(d.rev>0?'Reviving... '+Math.round(d.rev*100)+'%':'You are down — a partner can hold Heal on you',640,H/2);}
 x.restore();}
// ---------- the Co-op app: InkSync buttons and status ----------
function pcDrawInkSyncButtons(X,Y,Wd,Hd){pcText('INKSYNC · streams the host\'s screen, works everywhere, needs fast internet',X+28,Y+284,12,'#c58aff','left','800');
 pcButton(X+28,Y+296,140,40,'InkSync — 2',()=>isyHost(2),{bold:true});pcButton(X+176,Y+296,140,40,'InkSync — 3',()=>isyHost(3),{bold:true});pcButton(X+324,Y+296,140,40,'InkSync — 4',()=>isyHost(4),{bold:true});
 pcButton(X+472,Y+296,170,40,'Join InkSync',()=>{COOP.joinMode=true;COOP.joinKind='isy';COOP.typed='';COOP.err='';},{bold:true});}
{const _pd=pcDrawCoop;pcDrawCoop=function(X,Y,Wd,Hd){if(!ISY.role)return _pd.apply(this,arguments);
  pcRect(X,Y,Wd,Hd,'#15151c');pcText('InkSync',X+28,Y+34,26,'#c58aff','left','700');pcText('Streams the host\'s screen to friends. Friends see their own HUD on top.',X+28,Y+66,14,'#aab','left','400');
  if(ISY.role==='host'){pcText('Room code',X+28,Y+112,14,'#aab');pcText(ISY.code.split('').join(' '),X+28,Y+156,48,'#c58aff','left','800');pcText(ISY.err||ISY.status,X+28,Y+200,14,ISY.err?'#ff8a8a':'#8f8','left','600');
   for(let s=0;s<ISY.max;s++){const y=Y+240+s*48,cp=ISY.players.find(p=>p.slot===s);pcRect(X+28,y,420,40,'#1f1f2a');pcText('P'+(s+1),X+48,y+20,16,ISY_COLS[s],'left','800');pcText(s===0?'You (host)':cp?'Connected':'Waiting...',X+100,y+20,14,s===0||cp?'#fff':'#777','left','600');}
   pcButton(X+Wd-220,Y+Hd-70,190,40,'End InkSync',()=>isyLeave(),{bold:true});}
  else{pcText(ISY.err||ISY.status||'Connecting...',X+28,Y+140,18,ISY.err?'#ff8a8a':'#8f8','left','600');pcButton(X+28,Y+190,160,40,'Cancel',()=>isyLeave());}};}
{const _ck=pcCoopKeys;pcCoopKeys=function(){if(COOP.joinMode&&COOP.joinKind==='isy'){for(const k of PC.keys)if(k.key==='Enter'){PC.keys=PC.keys.filter(q=>q!==k);COOP.joinMode=false;COOP.joinKind=null;isyJoin(COOP.typed);break;}}return _ck.apply(this,arguments);};}
{const _ch=coopHost;coopHost=function(){if(ISY.role)isyLeave();return _ch.apply(this,arguments);};}
{const _cj=coopJoin;coopJoin=function(c){if(COOP.joinKind==='isy'){COOP.joinKind=null;COOP.joinMode=false;return isyJoin(c);}if(ISY.role)isyLeave();return _cj.apply(this,arguments);};}

// the host sends a 1280x720 copy of the screen (much cheaper to encode than a full-size window, so it stays sharp and smooth)
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(ISY.role==='host'&&ISY.capCv&&ISY.players.length){try{const c=ISY.capCv.getContext('2d');c.drawImage(document.getElementById('c'),0,0,1280,720);}catch(e){}}return r;};}
