// ---------- v37.0: online co-op (PeerJS) ----------
// Host opens the Co-op app on the house computer and gets a room code; friends type it in.
// The host's game runs everything. Each friend's character is a real Player driven by the buttons they press,
// and their screen is a live video of the host's game (with sound). So story, Boss Rush, cutscenes and the hub all work.
// 2 or 4 players (4 warns about lag). Bosses get 1.5x health in co-op. Progress goes to the host's save.
// Falling: you lie there as ink. A partner stands on you and HOLDS Heal: it uses all their ink and brings you back with 3 health.
// Nobody revives you? You come back at the next checkpoint. Everyone down = normal retry.
// Camera zooms out to fit everyone; past the limit, whoever is furthest behind is pulled forward.
// Friendly fire: Settings -> Gameplay -> Co-op friendly fire (off by default).
const COOP={role:null,peer:null,code:'',max:2,players:[],status:'',err:'',conn:null,call:null,stream:null,video:null,ov:null,leaveT:0,typed:'',joinMode:false,audDest:null,slotOf:{}};
const COOP_PFX='stickstory-tink-';
const COOP_COLS=['#ffffff','#5ad0ff','#ff8a3a','#8aff6a'];
function coopHosting(){return COOP.role==='host';}
function coopActive(){return COOP.role==='host'&&COOP.players.length>0;}
function coopGuest(){return COOP.role==='guest';}
function coopFF(){return G.save&&G.save.set&&G.save.set.coopFF==='on';}
function coopLoadPeer(cb){if(window.Peer)return cb();if(COOP.loading)return;COOP.loading=true;
 const tryLoad=(urls)=>{if(!urls.length){COOP.loading=false;COOP.err="Couldn't load PeerJS. Check your internet.";return;}const s=document.createElement('script');s.src=urls[0];
  s.onload=()=>{COOP.loading=false;cb();};s.onerror=()=>{s.remove();tryLoad(urls.slice(1));};document.head.appendChild(s);};
 tryLoad(['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js']);}
function coopNewCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}

// ---------- the stream the host sends (game picture + game sound) ----------
function coopStream(){if(COOP.stream)return COOP.stream;const cvs=document.getElementById('c');const st=cvs.captureStream(60);
 try{if(AU.c&&AU.m){COOP.audDest=COOP.audDest||AU.c.createMediaStreamDestination();AU.m.connect(COOP.audDest);for(const t of COOP.audDest.stream.getAudioTracks())st.addTrack(t);}}catch(e){}
 return COOP.stream=st;}

// ---------- host ----------
function coopHost(max){coopLeave(true);COOP.role='host';COOP.max=max;COOP.code=coopNewCode();COOP.status='Connecting...';COOP.err='';
 coopLoadPeer(()=>{if(COOP.role!=='host')return;const pr=new Peer(COOP_PFX+COOP.code);COOP.peer=pr;
  pr.on('open',()=>{COOP.status='Waiting for players';});
  pr.on('error',e=>{if(e&&e.type==='unavailable-id'){try{pr.destroy();}catch(_){}COOP.peer=null;coopHost(max);return;}COOP.err='Co-op error: '+(e&&e.type||e);});
  pr.on('disconnected',()=>{try{pr.reconnect();}catch(_){}});
  pr.on('connection',conn=>coopOnConn(conn));});}
function coopFreeSlot(){for(let s=1;s<COOP.max;s++)if(!COOP.players.some(p=>p.slot===s))return s;return -1;}
function coopOnConn(conn){conn.on('open',()=>{const slot=coopFreeSlot();
  if(slot<0){conn.send({t:'full'});setTimeout(()=>conn.close(),500);return;}
  const cp={conn,slot,held:{},acc:{},prev:{},name:'P'+(slot+1),ent:null,hw:null,joinT:G.t};COOP.players.push(cp);
  conn.send({t:'hi',slot,max:COOP.max});toast(cp.name+' joined co-op',COOP_COLS[slot]);SFX.bell&&SFX.bell();
  try{COOP.peer.call(conn.peer,coopStream());}catch(e){}
  conn.on('data',d=>{if(!d)return;if(d.t==='in'){cp.held=d.h||{};for(const k in cp.held)if(cp.held[k])cp.acc[k]=true;}});
  conn.on('close',()=>coopDrop(cp));conn.on('error',()=>coopDrop(cp));});}
function coopDrop(cp){const i=COOP.players.indexOf(cp);if(i<0)return;COOP.players.splice(i,1);toast(cp.name+' left co-op','#aaa');}

// ---------- guest ----------
function coopJoin(code){coopLeave(true);code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4){COOP.err='Type the room code first.';return;}
 COOP.role='guest';COOP.code=code;COOP.status='Connecting...';COOP.err='';
 coopLoadPeer(()=>{if(COOP.role!=='guest')return;const pr=new Peer();COOP.peer=pr;
  pr.on('error',e=>{COOP.err=(e&&e.type==='peer-unavailable')?'No room with that code.':'Co-op error: '+(e&&e.type||e);coopGuestEnd(COOP.err);});
  pr.on('call',call=>{COOP.call=call;call.answer();call.on('stream',s=>coopShowVideo(s));});
  pr.on('open',()=>{const conn=pr.connect(COOP_PFX+code,{reliable:true});COOP.conn=conn;
   conn.on('open',()=>{COOP.status='Joined! Waiting for the picture...';});
   conn.on('data',d=>{if(!d)return;if(d.t==='full')coopGuestEnd('That room is full.');if(d.t==='hi'){COOP.slot=d.slot;COOP.status='Joined as P'+(d.slot+1);}if(d.t==='bye')coopGuestEnd('The host ended co-op.');});
   conn.on('close',()=>coopGuestEnd('Lost the host.'));});});}
function coopShowVideo(s){if(!COOP.ov){const ov=document.createElement('div');ov.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;background:#000;z-index:50;display:flex;align-items:center;justify-content:center';
  const v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.style.cssText='max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;background:#000';
  const tip=document.createElement('div');tip.style.cssText='position:absolute;left:12px;bottom:10px;color:#fff;font:600 13px sans-serif;opacity:0.6;text-shadow:0 0 4px #000';
  ov.appendChild(v);ov.appendChild(tip);document.body.appendChild(ov);COOP.ov=ov;COOP.video=v;COOP.tip=tip;}
 COOP.video.srcObject=s;COOP.video.play().catch(()=>{});try{if(AU.m)AU.m.gain.value=0;}catch(e){}}
function coopGuestEnd(msg){if(COOP.role!=='guest')return;coopLeave(true);if(msg){COOP.err=msg;toast(msg,'#ff8a8a');}}
function coopLeave(quiet){
 if(COOP.role==='host'){for(const cp of COOP.players){try{cp.conn.send({t:'bye'});}catch(e){}setTimeout(()=>{try{cp.conn.close();}catch(e){}},200);}COOP.players=[];}
 try{COOP.call&&COOP.call.close();}catch(e){}try{COOP.conn&&COOP.conn.close();}catch(e){}
 const pr=COOP.peer;if(pr)setTimeout(()=>{try{pr.destroy();}catch(e){}},300);
 if(COOP.ov){COOP.ov.remove();COOP.ov=null;COOP.video=null;}
 if(COOP.stream){for(const t of COOP.stream.getVideoTracks())t.stop();COOP.stream=null;}
 if(COOP.role==='guest'){try{if(AU.m)AU.m.gain.value=0.7;}catch(e){}}
 Object.assign(COOP,{role:null,peer:null,conn:null,call:null,status:'',code:quiet?COOP.code:''});}

// guest: send our buttons to the host instead of playing our own game
{const _pi=pollInput;pollInput=function(){_pi();if(!coopGuest())return;const h=Input.held;
  if(COOP.conn&&COOP.conn.open){const send={};for(const a of ACTIONS)if(h[a])send[a]=1;delete send.pause;delete send.back;
   const key=JSON.stringify(send);if(key!==COOP.lastSent||G.t%10===0){COOP.lastSent=key;try{COOP.conn.send({t:'in',h:send});}catch(e){}}}
  // hold Esc / Start for 1 second to leave
  if(h.pause||h.back){COOP.leaveT++;if(COOP.leaveT>60){COOP.leaveT=0;coopLeave();toast('Left co-op','#aaa');}}else COOP.leaveT=0;
  if(COOP.tip)COOP.tip.textContent=(COOP.ov&&COOP.video&&COOP.video.srcObject?'Co-op P'+((COOP.slot|0)+1)+' — ':'')+(COOP.leaveT>0?'Leaving... keep holding':'Hold Esc to leave');
  Input.held={};Input.prev={};};}
{const _dr=draw;draw=function(){if(coopGuest()&&COOP.ov)return;return _dr.apply(this,arguments);};}

// ---------- which character each friend plays ----------
function coopRoster(slot){const p=G.player;if(!p)return null;const opts=p.roster.filter(m=>m.ch!==p.ch);const list=opts.length?opts:[p.roster.find(m=>m.ch===p.ch)||p.roster[0]];
 const m=list[(slot-1)%list.length];return [{ch:m.ch,tools:(m.tools||[]).slice()}];}
function coopHubChar(slot){const h=G.hub;try{const ch=CHAPTERS[Math.min(h.next|0,CHAPTERS.length-1)];const party=partyOf(ch).map(m=>m.ch).filter(c=>c!==h.lead);if(party.length)return party[(slot-1)%party.length];}catch(e){}return h.lead;}
function coopEnts(){return COOP.players.map(cp=>cp.ent).filter(Boolean);}
function coopAll(){return [G.player].concat(coopEnts()).filter(Boolean);}
function coopUp(q){return q&&!q.dead&&!q.down;}

// make / reset everyone's characters when a level starts or you respawn
{const _sa=spawnAll;spawnAll=function(){_sa.apply(this,arguments);for(const cp of COOP.players)cp.ent=null;};}
function coopEnsure(){const p=G.player;if(!p||!G.L)return;
 for(const cp of COOP.players){if(cp.ent&&cp.ent.__L===G.L)continue;const r=coopRoster(cp.slot);if(!r)continue;
  const e=new Player(p.x-50*cp.slot,p.y+p.h,r,p.maxHp);e.coop=cp;e.__L=G.L;e.ink=0;e.iframes=60;cp.ent=e;burst(e.cx,e.cy,COOP_COLS[cp.slot],14,6,'spark',3,14);}}

// ---------- falling, reviving ----------
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d,fromX,haz,kb){
  const co=coopActive()&&(this.coop||this===G.player);if(!co)return _h.apply(this,arguments);
  const st=AU.stop,sm=G.slowmo;let r;try{AU.stop=()=>{};r=_h.apply(this,arguments);}finally{AU.stop=st;}
  if(this.dead&&!this.down){const others=coopAll().filter(q=>q!==this&&coopUp(q));
   if(others.length){this.down=true;this.deadT=3;this.revT=0;G.slowmo=sm;toast((this.coop?this.coop.name:'P1')+' is down — stand on them and hold Heal','#ff8a8a');}
   else{// everyone is down: normal retry
    if(this.coop){// the last one standing was a friend: P1's normal death starts the retry
     this.down=true;const p=G.player;p.down=false;p.dead=true;p.deadT=3;}else for(const q of coopEnts())q.down=true;AU.stop();}}
  return r;};}
{const _u=Player.prototype.update;Player.prototype.update=function(){if(this.down){this.deadT=3;this.vx*=0.9;this.vy=Math.min(this.vy+0.5,10);moveBody(this);return;}return _u.apply(this,arguments);};}
function coopRevive(q,x,y){q.down=false;q.dead=false;q.deadT=0;q.hp=Math.min(q.maxHp,3);q.iframes=90;q.hurtT=0;q.vx=0;q.vy=-6;if(x!=null){q.x=x;q.y=y-q.h-2;}
 burst(q.cx,q.cy,'#ffffff',18,7,'spark',3,16);flash('#fff',0.25);SFX.bell&&SFX.bell();}
function coopHeldOf(q){return q===G.player?Input.held:(q.coop?q.coop.use||{}:{});}
// before the frame: anyone standing on a downed partner and holding Heal revives instead of healing
function coopRevivePre(){for(const D of coopAll()){if(!D.down)continue;let helper=null;
  for(const R of coopAll()){if(R===D||!coopUp(R))continue;if(Math.abs(R.cx-D.cx)<56&&Math.abs((R.y+R.h)-(D.y+D.h))<70){const hd=coopHeldOf(R);if(hd.heal){hd.heal=false;R.healT=0;if(D.revStamp!==G.t){helper=R;}}}}
  D.revStamp=G.t;
  if(helper)D.revLast=G.t;if(!helper&&G.t-(D.revLast||-99)<=6)continue;
  if(helper){if(helper.ink<=0){if(!(D.revMsgT>0)){toast('You need some ink to revive','#ffd23a');D.revMsgT=120;}}else{D.revT=(D.revT||0)+1;if(D.revT>=90){helper.ink=0;D.revT=0;coopRevive(D);}}}
  else D.revT=Math.max(0,(D.revT||0)-2);if(D.revMsgT>0)D.revMsgT--;}
 // reaching a new checkpoint brings downed players back there
 const ck=G.checkpoint?G.checkpoint.x+','+G.checkpoint.y:'';if(ck!==COOP.lastCk){const first=COOP.lastCk==null;COOP.lastCk=ck;if(!first)for(const D of coopAll())if(D.down)coopRevive(D,G.checkpoint.x,G.checkpoint.y);}}

// ---------- enemies chase the nearest player ----------
function coopTarget(e){if(!coopActive())return null;let best=null,bd=1e9;for(const q of coopAll()){if(!coopUp(q))continue;const d=Math.abs(q.cx-(e.cx||e.x||0))+Math.abs(q.cy-(e.cy||e.y||0))*0.5;if(d<bd){bd=d;best=q;}}return best;}
function coopWrapUpd(C){if(!C||!C.prototype||!Object.prototype.hasOwnProperty.call(C.prototype,'update'))return;const _u=C.prototype.update;
 C.prototype.update=function(){const t=coopTarget(this);if(!t||t===G.player)return _u.apply(this,arguments);const gp=G.player;G.player=t;try{return _u.apply(this,arguments);}finally{G.player=gp;}};}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])coopWrapUpd(C);

// enemy shots and hazards hit friends too
function coopHits(q){if(!coopUp(q))return;
 for(const o of G.projs){if(o.dead||o.owner!=='e')continue;if(Math.hypot(q.cx-o.x,q.cy-o.y)<o.r+16){
   if(q.parryActive&&q.parryActive()){o.owner='p';o.vx*=-1.5;o.vy*=-1.2;o.hit=new Set();o.dmg=2;o.ang=30;o.kb=7;o.gr=0.05;o.homing=0;o.life=120;continue;}
   if(q.hurt(o.dmg,o.x)!==false&&o.kind!=='flame')o.dead=true;}}
 for(const h of G.hazards){if(h.owner==='p')continue;const active=h.t>h.delay&&h.t<=h.delay+h.life;if(!active||(h.noHurt&&h.t>h.delay+h.noHurt))continue;
  if(overlap({x:h.x,y:h.y,w:h.w,h:h.h},q))q.hurt(h.dmg,h.x+h.w/2,false,h.kb?{ang:h.kbAng||60,kb:h.kb,dir:sign(q.cx-(h.x+h.w/2))||1}:null);}}

// friendly fire (setting)
{const _t=targets;targets=function(){const out=_t.apply(this,arguments);if(!coopActive()||!coopFF())return out;
  for(const q of coopAll()){if(q===G.player||!coopUp(q))continue;q.__ffRef=q.__ffRef||{takeHit:h=>q.hurt(1,q.cx-(h&&h.dir||1)*40),hurt:(d,dir)=>q.hurt(1,q.cx-(dir||1)*40),get cx(){return q.cx;}};
   out.push({ref:q.__ffRef,boxes:[{x:q.x,y:q.y,w:q.w,h:q.h}],cx:q.cx});}return out;};}

// ---------- run the friends each frame ----------
{const _up=updPlay;updPlay=function(){
  if(!coopActive()||G.state!=='play'){return _up.apply(this,arguments);}
  coopEnsure();for(const cp of COOP.players){const u={};for(const k in cp.held)if(cp.held[k])u[k]=1;for(const k in cp.acc)u[k]=1;delete u.pause;delete u.back;delete u.confirm;cp.use=u;cp.acc={};}
  coopRevivePre();
  const cam0=G.cam?G.cam.x:0;
  _up.apply(this,arguments);
  if(G.state!=='play'||G.cut||G.paused||!G.player)return;
  // boss health x1.5
  const b=G.boss;if(b&&!b.__coopHp&&G.bossStarted){b.__coopHp=true;if(b.members)for(const m of b.members){m.hp*=1.5;m.maxHp=(m.maxHp||m.hp/1.5)*1.5;}else{b.hp*=1.5;b.maxHp*=1.5;}}
  for(const cp of COOP.players){const e=cp.ent;if(!e)continue;
   const sh=Input.held,sp=Input.prev,gp=G.player,gf=G.fade,ghs=G.hitstop,gck=G.checkpoint;Input.held=cp.use;Input.prev=cp.prev||{};G.player=e;
   try{if(!e.down)e.update();else Player.prototype.update.call(e);}catch(err){console.error(err);}finally{Input.held=sh;Input.prev=sp;G.player=gp;G.fade=gf;G.hitstop=Math.max(ghs,0);G.checkpoint=gck;}
   cp.prev=cp.use;coopHits(e);
   if(e.y>ROWS*TILE+150||!isFinite(e.x)){const p=G.player;e.x=p.x-40;e.y=p.y-20;e.vx=e.vy=0;if(!e.down)e.hurt(1,e.cx,true);}}
  // camera: zoom out to fit everyone, then pull whoever is furthest behind
  const all=coopAll();const xs=all.map(q=>q.cx);let mn=Math.min(...xs),mx=Math.max(...xs);const span=mx-mn;const c=G.cam;const L=G.L,Lw=L.w*TILE;
  const ZMIN=0.72;const fitZ=clamp((W-260)/Math.max(1,span),ZMIN,1);c.__cz=lerp(c.__cz||1,fitZ,0.06);c.z=Math.min(c.z,c.__cz);
  if(!G.bossStarted){const z=c.z||1,mid=(mn+mx)/2;const lo=W/(2*z)-W/2,hi=Lw-W/(2*z)-W/2;const tx=clamp(mid-W/2,Math.min(lo,hi),Math.max(lo,hi));c.x=cam0+(tx-cam0)*0.1;}
  if(span>W/ZMIN-140){const lead=all.reduce((a,q)=>q.cx>a.cx?q:a,all[0]);const back=all.reduce((a,q)=>q.cx<a.cx?q:a,all[0]);
   if(back!==lead&&!back.down){back.x=lead.x-60;back.y=lead.y-10;back.vx=back.vy=0;burst(back.cx,back.cy,'#fff',12,6,'spark',3,12);}}};}

// ---------- draw friends, name tags, revive rings ----------
function coopDrawEnts(){if(!coopActive()||G.state!=='play')return;
 for(const cp of COOP.players){const e=cp.ent;if(!e)continue;ctx.save();try{e.draw();}catch(err){}ctx.restore();
  const col=COOP_COLS[cp.slot];coopTag(e.cx,e.y-28,cp.name,col);
  if(e.down){const k=(e.revT||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(e.cx,e.y+e.h-30,22,0,TAU);ctx.stroke();stroke(col,5);ctx.beginPath();ctx.arc(e.cx,e.y+e.h-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();
   if((G.t>>4)%2)text('HOLD HEAL',e.cx,e.y+e.h-62,12,'#fff','center',FONT,'900');}}
 const p=G.player;if(p&&p.down){const k=(p.revT||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(p.cx,p.y+p.h-30,22,0,TAU);ctx.stroke();stroke('#fff',5);ctx.beginPath();ctx.arc(p.cx,p.y+p.h-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();}
 if(p)coopTag(p.cx,p.y-28,'P1','#ffffff');}
{const _dp=drawProjs;drawProjs=function(){coopDrawEnts();return _dp.apply(this,arguments);};}
{const _hud=drawHUD;drawHUD=function(){_hud.apply(this,arguments);if(!coopActive()||G.state!=='play')return;
  COOP.players.forEach((cp,i)=>{const e=cp.ent;if(!e)return;const x=W-200,y=26+i*44;ctx.save();ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(x-30,y-18,220,38);
   try{portrait(e.ch,x-8,y+1,15,e.down?0.4:1);}catch(err){}text(cp.name,x+14,y-4,13,COOP_COLS[cp.slot],'left',FONT,'900');
   for(let k=0;k<e.maxHp;k++){ctx.fillStyle=k<e.hp?'#ff3a4a':'rgba(255,255,255,0.18)';circ(x+20+k*14,y+10,5,true);}
   if(e.down)text('DOWN',x+150,y+2,13,'#ff8a8a','center',FONT,'900');ctx.restore();});
  if(G.player&&G.player.down){text('You are down — a partner can hold Heal on you',W/2,H-60,18,'#fff','center',FONT,'900');}};}

// ---------- hub: walk around together ----------
{const _uh=updHub;updHub=function(){_uh.apply(this,arguments);const h=G.hub;if(!coopActive()||!h||G.state!=='hub')return;
  for(const cp of COOP.players){const u=cp.held||{};let w=cp.hw;if(!w||w.room!==h.room){w=cp.hw={x:h.x-60*cp.slot*(h.facing||1),facing:h.facing||1,vx:0,ph:0,room:h.room,ch:coopHubChar(cp.slot),O:{}};}
   let mv=0;if(u.left)mv-=1;if(u.right)mv+=1;if(mv)w.facing=mv;w.vx=lerp(w.vx,mv*4.2,0.25);w.x=clamp(w.x+w.vx,60,hubRoom().w-60);w.ph+=Math.abs(w.vx)*0.075;
   if(Math.abs(w.x-h.x)>W*0.8){w.x=h.x-60*cp.slot*(h.facing||1);w.vx=0;}}};}
{const _dca=drawCharAcc;drawCharAcc=function(o){const r=_dca.apply(this,arguments);const h=G.hub;
  if(h&&G.state==='hub'&&coopActive()&&o&&h.O&&o===h.O._p){for(const cp of COOP.players){const w=cp.hw;if(!w||w.room!==h.room)continue;const C=CHARS[w.ch]||{};const mv=Math.abs(w.vx)>0.4;
    const rr=drawStick({x:w.x,y:HUB_FLOOR,pose:mv?runPose(w.ph,Math.min(1,Math.abs(w.vx)/4)):idlePose(G.t+cp.slot*40),facing:w.facing,color:C.color||'#fff',outline:C.outline,scale:1.15,seed:7+cp.slot});
    try{_dca(Object.assign(w.O,{ch:w.ch,cx:w.x,y:HUB_FLOOR}),rr,w.facing,w.vx);}catch(e){}}}
  return r;};}

// ---------- the Co-op app on the house computer ----------
PC_APPS0.splice(PC_APPS0.findIndex(a=>a[0]==='dash'),0,['coop','Co-op']);
{const _pi=pcIcon;pcIcon=function(kind,x,y,s){if(kind!=='coop')return _pi.apply(this,arguments);ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);
  const man=(cx,col)=>{ctx.fillStyle=col;circ(cx,12,7,true);ctx.fillRect(cx-3,19,6,16);ctx.fillRect(cx-9,22,18,4);ctx.fillRect(cx-5,34,4,10);ctx.fillRect(cx+1,34,4,10);};
  man(16,'#f7d21a');man(32,'#5ad0ff');ctx.strokeStyle='#7ac0ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(24,8,5,Math.PI*1.1,Math.PI*1.9);ctx.stroke();ctx.beginPath();ctx.arc(24,8,10,Math.PI*1.15,Math.PI*1.85);ctx.stroke();ctx.restore();};}
{const _pt=pcTyping;pcTyping=function(){return (PC.app==='coop'&&COOP.joinMode)||_pt.apply(this,arguments);};}
function pcCoopKeys(){for(const k of PC.keys){if(k.key==='Escape'){if(COOP.joinMode)COOP.joinMode=false;else PC.app=null;continue;}
  if(!COOP.joinMode)continue;if(k.key==='Backspace'){COOP.typed=COOP.typed.slice(0,-1);continue;}if(k.key==='Enter'){coopJoin(COOP.typed);continue;}
  if(/^[a-zA-Z0-9]$/.test(k.key)&&COOP.typed.length<5)COOP.typed+=k.key.toUpperCase();}}
function pcDrawCoop(X,Y,Wd,Hd){pcRect(X,Y,Wd,Hd,'#15151c');pcText('Co-op',X+28,Y+34,26,'#fff','left','700');
 pcText('Play with friends online. They type your room code on their own copy of the game.',X+28,Y+66,14,'#aab','left','400');
 const ff=coopFF();
 if(COOP.role==='host'){pcText('Room code',X+28,Y+112,14,'#aab');pcText(COOP.code.split('').join(' '),X+28,Y+156,48,'#7ac0ff','left','800');
  pcText(COOP.err||COOP.status,X+28,Y+200,14,COOP.err?'#ff8a8a':'#8f8','left','600');
  for(let s=0;s<COOP.max;s++){const y=Y+240+s*48,cp=COOP.players.find(p=>p.slot===s);pcRect(X+28,y,420,40,'#1f1f2a');
   pcText('P'+(s+1),X+48,y+20,16,COOP_COLS[s],'left','800');pcText(s===0?'You (host)':cp?'Connected':'Waiting...',X+100,y+20,14,s===0||cp?'#fff':'#777','left','600');}
  if(COOP.max>=4)pcText('4 players needs a fast connection. If it lags, play with 2.',X+28,Y+240+COOP.max*48+10,13,'#ffd23a','left','600');
  pcButton(X+Wd-220,Y+Hd-70,190,40,'End co-op',()=>{coopLeave();},{bold:true});}
 else if(COOP.role==='guest'){pcText(COOP.err||COOP.status||'Connecting...',X+28,Y+140,18,COOP.err?'#ff8a8a':'#8f8','left','600');pcButton(X+28,Y+190,160,40,'Cancel',()=>{coopLeave();});}
 else if(COOP.joinMode){pcText('Type the room code, then press Enter',X+28,Y+112,14,'#aab');pcRect(X+28,Y+130,340,70,'#0e0e14','#7ac0ff',2);
  pcText((COOP.typed||'')+((COOP.blink=(COOP.blink||0)+1)%60<30?'_':''),X+48,Y+166,40,'#fff','left','800');
  pcButton(X+28,Y+220,150,40,'Join',()=>coopJoin(COOP.typed),{bold:true});pcButton(X+190,Y+220,150,40,'Back',()=>{COOP.joinMode=false;});
  if(COOP.err)pcText(COOP.err,X+28,Y+290,14,'#ff8a8a','left','600');}
 else{pcButton(X+28,Y+110,300,52,'Host — 2 players',()=>coopHost(2),{bold:true,size:16});pcButton(X+28,Y+174,300,52,'Host — 4 players',()=>coopHost(4),{bold:true,size:16});
  pcText('4 players can lag on slow internet.',X+346,Y+200,13,'#ffd23a','left','600');
  pcButton(X+28,Y+238,300,52,'Join with a code',()=>{COOP.joinMode=true;COOP.typed='';COOP.err='';},{bold:true,size:16});
  pcButton(X+28,Y+318,300,40,'Friendly fire: '+(ff?'On':'Off'),()=>{G.save.set.coopFF=ff?'off':'on';saveGame();});
  if(COOP.err)pcText(COOP.err,X+28,Y+384,14,'#ff8a8a','left','600');
  const ls=['• Friends play another character from the chapter (or a copy if there is only one).','• Bosses have 1.5x health. Progress saves to the host.',
   '• Fell? A partner stands on you and HOLDS Heal (uses all their ink) — you come back with 3 health.','• Or you come back at the next checkpoint.','• Friends hold Esc for a second to leave.'];
  ls.forEach((s,i)=>pcText(s,X+28,Y+Hd-150+i*24,13,'#c4c4d4','left','400'));}}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>s.coopFF==='on'?'On':'Off';
  const cyc=()=>{s.coopFF=s.coopFF==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Co-op friendly fire',label:'Co-op friendly fire: '+v(),value:v(),adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Co-op friendly fire']="On: in online co-op, your attacks can hurt your partners (1 damage a hit). Off: they can't.";
  return out;};}
{const _dh=drawHub;drawHub=function(){_dh.apply(this,arguments);const h=G.hub;if(!h||!coopActive()||h.pc||h.wd||h.menu)return;const R=hubRoom();const camx=clamp(h.x-W/2,0,Math.max(0,R.w-W));
  ctx.save();coopTag(h.x-camx,HUB_FLOOR-190,'P1','#ffffff');
  for(const cp of COOP.players){const w=cp.hw;if(w&&w.room===h.room)coopTag(w.x-camx,HUB_FLOOR-190,cp.name,COOP_COLS[cp.slot]);}ctx.restore();};}
function coopTag(x,y,t,col){ctx.save();ctx.font=`900 16px ${FONT}`;const w=ctx.measureText(t).width+14;ctx.fillStyle='rgba(0,0,0,0.65)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-12,w,22,6):ctx.rect(x-w/2,y-12,w,22);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();}
