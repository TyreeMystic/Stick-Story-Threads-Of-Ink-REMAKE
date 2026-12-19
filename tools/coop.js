// ---------- v38.0: online co-op, every player on their own game ----------
// The host's game is the server. Each friend runs their own copy: their own character moves instantly on their screen,
// with their own HUD and camera. Everyone sends their player to the host 30 times a second; the host runs the enemies,
// the boss, enemy shots and traps, and sends them back 20 times a second, with every player's position, so nobody drifts.
// Hits on enemies go to the host to count. Enemy hits on a friend are worked out by the host and sent to that friend.
// Friends follow the host: missions, Boss Rush, cutscenes and the hub. Progress saves to the host only.
// Swapping (Tag) only goes to a character nobody else is playing. Friendly fire (setting) works both ways.
// Fallen partners lie as ink: stand on them and HOLD Heal (uses all your ink, they get 3 health), or press Up to carry
// them on your back (piggyback), or they come back at the next checkpoint anyone reaches. Everyone down = retry.
const COOP={cos:{},kfT:0,role:null,peer:null,code:'',max:2,players:[],status:'',err:'',conn:null,typed:'',joinMode:false,slot:0,
  ghosts:{},lastSnap:null,lvl:0,lvlSeen:-1,sendT:0,snapT:0,nid:1,hostFF:false,netCall:false,saveBak:null,lastCk:null,allDownT:0};
const COOP_PFX='stickstory-tink-';
const COOP_WIRE=1;
const COOP_COLS=['#ffffff','#5ad0ff','#ff8a3a','#8aff6a'];
const COOP_BOSSNID=-7;
function coopHosting(){return COOP.role==='host';}
function coopGuest(){return COOP.role==='guest'&&COOP.conn&&COOP.conn.open;}
function coopActive(){return (COOP.role==='host'&&COOP.players.length>0)||coopGuest();}
function coopFF(){return COOP.role==='guest'?COOP.hostFF:(G.save&&G.save.set&&G.save.set.coopFF==='on');}
function coopLocalPeerClass(){// same-computer test link: behaves like a tiny PeerJS
 const bc=window.COOP_PUMP?{postMessage:m=>{(window.__coopOut=window.__coopOut||[]).push(m);},addEventListener:(t,f)=>{(window.__coopL=window.__coopL||[]).push(f);}}:new BroadcastChannel('stickstory-coop');const peers={};
 window.__coopRecv=ms=>{for(const m of ms)for(const f of window.__coopL||[])f({data:m});};
 class LConn{constructor(me,other,label){this.me=me;this.peer=other;this.label=label||'rel';this.open=false;this.h={};}on(e,f){(this.h[e]=this.h[e]||[]).push(f);}emit(e,a){for(const f of this.h[e]||[])f(a);}send(m){bc.postMessage({to:this.peer,from:this.me,lb:this.label,m:JSON.parse(JSON.stringify(m))});}close(){this.open=false;bc.postMessage({to:this.peer,from:this.me,lb:this.label,close:1});this.emit('close');}}
 const LCALLS={};
 class LCall{constructor(peer,other,stream,caller,cid,offer){this.peer=other;this.me=peer.id;this.h={};this.cid=cid||('c'+Math.random().toString(36).slice(2,8));LCALLS[this.cid]=this;this.offer=offer;
   const pc=this.peerConnection=new RTCPeerConnection({iceServers:[]});pc.onicecandidate=e=>{if(e.candidate)this.sig({sig:'ice',c:e.candidate.toJSON()});};
   pc.ontrack=e=>{if(!this.__s){this.__s=e.streams[0]||new MediaStream([e.track]);setTimeout(()=>this.emit('stream',this.__s),50);}};
   if(caller){for(const t of stream.getTracks())pc.addTrack(t,stream);pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>this.sig({sig:'offer',sdp:pc.localDescription.toJSON()}));}}
  sig(m){bc.postMessage(Object.assign({to:this.peer,from:this.me,cid:this.cid},m));}
  answer(){const pc=this.peerConnection;pc.setRemoteDescription(this.offer).then(()=>pc.createAnswer()).then(a=>pc.setLocalDescription(a)).then(()=>this.sig({sig:'answer',sdp:pc.localDescription.toJSON()}));}
  onSig(d){const pc=this.peerConnection;if(d.sig==='answer')pc.setRemoteDescription(d.sdp);if(d.sig==='ice')pc.addIceCandidate(d.c).catch(()=>{});}
  on(e,f){(this.h[e]=this.h[e]||[]).push(f);}emit(e,a){for(const f of this.h[e]||[])f(a);}close(){try{this.peerConnection.close();}catch(e){}}}
 class LPeer{constructor(id){this.id=id||('p'+Math.random().toString(36).slice(2,8));this.h={};this.conns={};peers[this.id]=this;
   bc.addEventListener('message',ev=>{const d=ev.data;if(d.to!==this.id)return;const key=d.from+'|'+(d.lb||'rel');let c=this.conns[key];
    if(d.hello&&!c){c=new LConn(this.id,d.from,d.lb);c.metadata=d.meta;this.conns[key]=c;this.emit('connection',c);c.open=true;bc.postMessage({to:d.from,from:this.id,lb:d.lb,ok:1});setTimeout(()=>c.emit('open'),0);return;}
    if(d.sig){const cl=LCALLS[d.cid];if(d.sig==='offer'&&!cl){const nc=new LCall(this,d.from,null,false,d.cid,d.sdp);this.emit('call',nc);return;}if(cl)cl.onSig(d);return;}
    if(d.ok&&c){c.open=true;c.emit('open');return;}if(d.close&&c){c.open=false;c.emit('close');return;}if(c&&d.m)c.emit('data',d.m);});
   setTimeout(()=>this.emit('open',this.id),0);}
  on(e,f){(this.h[e]=this.h[e]||[]).push(f);}emit(e,a){for(const f of this.h[e]||[])f(a);}
  call(id,stream){const c=new LCall(this,id,stream,true);return c;}
  connect(id,o){const lb=(o&&o.label)||'rel';const c=new LConn(this.id,id,lb);c.metadata=o&&o.metadata;this.conns[id+'|'+lb]=c;bc.postMessage({to:id,from:this.id,lb,hello:1,meta:o&&o.metadata});return c;}destroy(){}reconnect(){}}
 return LPeer;}
function coopLoadPeer(cb){if(window.COOP_LOCAL){if(!window.Peer||!window.Peer.__local){window.Peer=coopLocalPeerClass();window.Peer.__local=true;}return cb();}if(window.Peer)return cb();if(COOP.loading)return;COOP.loading=true;
 const tryLoad=(urls)=>{if(!urls.length){COOP.loading=false;COOP.err="Couldn't load PeerJS. Check your internet.";return;}const s=document.createElement('script');s.src=urls[0];
  s.onload=()=>{COOP.loading=false;cb();};s.onerror=()=>{s.remove();tryLoad(urls.slice(1));};document.head.appendChild(s);};
 tryLoad(['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js']);}
function coopNewCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}
function coopSend(conn,m){try{if(conn&&conn.open)conn.send(m);}catch(e){}}
function coopToHost(m){coopSend(COOP.conn,m);}
function coopBroadcast(m,except){for(const cp of COOP.players)if(cp.slot!==except)coopSend(cp.conn,m);}
// a message for one player: the host handles its own, or forwards it
function coopTo(slot,m){m.to=slot;if(COOP.role==='host'){if(slot===0)coopOnMsg(0,m);else{const cp=COOP.players.find(p=>p.slot===slot);if(cp)coopSend(cp.conn,m);}}else coopToHost(m);}

// ---------- copying objects over the network (numbers, text, true/false, and plain lists/objects of them) ----------
const COOP_SKIP={follow:1,hit:1,target:1,canvas:1,ctx:1,scarf:1,band:1,rope:1,trail:1,__rep:1,__mk:1,__L:1,__tx:1,__ty:1};
function coopSer(o,d){const r={};for(const k in o){if(COOP_SKIP[k])continue;const v=o[k];const t=typeof v;
  if(t==='number'){r[k]=isFinite(v)?Math.round(v*100)/100:0;}else if(t==='string'||t==='boolean')r[k]=v;
  else if(v===null)r[k]=null;
  else if(t==='object'&&d<2){if(Array.isArray(v)){if(v.length<=40&&v.every(x=>x==null||typeof x!=='object'||(x.constructor===Object)))r[k]=v.map(x=>x&&typeof x==='object'?coopSer(x,d+1):x);}
   else if(v.constructor===Object)r[k]=coopSer(v,d+1);}}
 return r;}
function coopApply(o,s){for(const k in s){const v=s[k];
  if(v&&v.__mv){const cur=o[k];if(cur&&cur.id===v.id&&cur.m){cur.t=v.t;cur.done=v.done;}else{const m=(typeof EM!=='undefined'&&EM[v.id])||(cur&&cur.id===v.id&&cur.m)||null;o[k]=m?{id:v.id,m,t:v.t,done:v.done}:null;}continue;}if(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&o[k].constructor===Object)coopApply(o[k],v);else o[k]=v;}}

// ---------- host ----------
function coopHost(max){coopLeave(true);COOP.role='host';COOP.max=max;COOP.code=coopNewCode();COOP.status='Connecting...';COOP.err='';COOP.slot=0;
 coopLoadPeer(()=>{if(COOP.role!=='host')return;const pr=new Peer(COOP_PFX+COOP.code,coopPeerOptions());COOP.peer=pr;
  pr.on('open',()=>{COOP.status='Waiting for players';});
  pr.on('error',e=>{if(e&&e.type==='unavailable-id'){try{pr.destroy();}catch(_){}COOP.peer=null;coopHost(max);return;}COOP.err='Co-op error: '+(e&&e.type||e);});
  pr.on('disconnected',()=>{try{pr.reconnect();}catch(_){}});
  pr.on('connection',conn=>coopOnConn(conn));});}
function coopFreeSlot(){const now=performance.now(),reserved=new Set();
 for(const [token,r] of Object.entries(COOP.resv||{})){if(r.until<=now)delete COOP.resv[token];else reserved.add(r.slot);}
 for(let s=1;s<COOP.max;s++)if(!reserved.has(s)&&!COOP.players.some(p=>p.slot===s))return s;return -1;}
function coopOnConn(conn){
 if(!conn.metadata||conn.metadata.wire!==COOP_WIRE||conn.metadata.version!==GAME_VERSION){
  conn.on('open',()=>{coopSend(conn,{t:'badver',version:GAME_VERSION});setTimeout(()=>{try{conn.close();}catch(e){}},300);});return;}
 if(conn.label==='fast'){conn.on('open',()=>{const cp=COOP.players.find(p=>p.conn.peer===conn.peer);if(cp)cp.fast=conn;else (COOP.pendFast=COOP.pendFast||{})[conn.peer]=conn;});
  conn.on('data',d=>{const cp=COOP.players.find(p=>p.conn.peer===conn.peer);if(cp&&d)coopOnMsg(cp.slot,d);});return;}
 conn.on('open',()=>{const tok=conn.metadata&&conn.metadata.token;const R=COOP.resv&&tok&&COOP.resv[tok];
  // a friend coming back gets their old slot; an older link of theirs is dropped
  if(tok)for(const o of COOP.players.slice())if(o.token===tok){o.left=true;try{o.conn.close();}catch(e){}coopDrop(o);}
  let slot=(R&&R.until>performance.now()&&!COOP.players.some(p=>p.slot===R.slot))?R.slot:coopFreeSlot();if(R)delete COOP.resv[tok];
  if(slot<0){coopSend(conn,{t:'full'});setTimeout(()=>conn.close(),500);return;}
  const cp={conn,slot,token:tok,name:'P'+(slot+1),st:null,fast:(COOP.pendFast||{})[conn.peer]||null};
  if(COOP.pendFast)delete COOP.pendFast[conn.peer];COOP.players.push(cp);COOP.kfT=999;
  setTimeout(()=>{coopSend(conn,{t:'cos',from:0,w:coopMyCos()});for(const o of COOP.players)if(o!==cp&&COOP.cos[o.slot])coopSend(conn,{t:'cos',from:o.slot,w:COOP.cos[o.slot]});},300);
  coopSend(conn,{t:'hi',slot,max:COOP.max,wire:COOP_WIRE,version:GAME_VERSION});toast(cp.name+' joined co-op',COOP_COLS[slot]);SFX.bell&&SFX.bell();
  conn.on('data',d=>{if(d)coopOnMsg(slot,d);});conn.on('close',()=>coopDrop(cp));conn.on('error',()=>coopDrop(cp));});}
function coopDrop(cp){const i=COOP.players.indexOf(cp);if(i<0)return;COOP.players.splice(i,1);
 try{if(cp.fast)cp.fast.close();}catch(e){}if(COOP.pendFast)delete COOP.pendFast[cp.conn.peer];
 if(cp.token&&!cp.left){(COOP.resv=COOP.resv||{})[cp.token]={slot:cp.slot,until:performance.now()+60000};}delete COOP.ghosts[cp.slot];toast(cp.name+' left co-op','#aaa');coopBroadcast({t:'gone',slot:cp.slot});}

// ---------- guest ----------
function coopJoin(code){coopLeave(true);COOP.lastSeq=null;COOP.kf=null;COOP.mySeq=0;code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4){COOP.err='Type the room code first.';return;}
 COOP.role='guest';COOP.code=code;COOP.status='Connecting...';COOP.err='';coopBackupSave();COOP.saveBak=true;COOP.relOpen=false;COOP.recon=null;
 COOP.token=Math.random().toString(36).slice(2,10);coopConnect(code);}
function coopConnect(code){coopLoadPeer(()=>{if(COOP.role!=='guest')return;const old=COOP.peer;if(old)setTimeout(()=>{try{old.destroy();}catch(e){}},200);
  const pr=new Peer(undefined,coopPeerOptions());COOP.peer=pr;const meta={token:COOP.token,wire:COOP_WIRE,version:GAME_VERSION};
  pr.on('error',e=>{if(COOP.peer!==pr)return;if(COOP.recon)return;coopGuestEnd((e&&e.type==='peer-unavailable')?'No room with that code.':'Co-op error: '+(e&&e.type||e));});
  pr.on('open',()=>{if(COOP.peer!==pr)return;const conn=pr.connect(COOP_PFX+code,{reliable:true,serialization:'json',label:'rel',metadata:meta});COOP.conn=conn;
   const fast=pr.connect(COOP_PFX+code,{reliable:false,serialization:'json',label:'fast',metadata:meta});COOP.fast=fast;fast.on('data',d=>{if(d&&COOP.conn===conn)coopOnMsg(-1,d);});
   conn.on('open',()=>{COOP.status='Joined!';COOP.relOpen=true;COOP.cosSent='';COOP.lastRx=performance.now();if(COOP.recon){COOP.recon=null;toast('Reconnected!','#8f8');COOP.lastSeq=null;}});
   conn.on('data',d=>{if(d)coopOnMsg(-1,d);});
   conn.on('close',()=>{if(COOP.conn!==conn||COOP.role!=='guest')return;coopReconnect();});});});}
// lost the host? keep trying for 30 seconds before giving up
function coopReconnect(){if(COOP.role!=='guest')return;if(COOP.recon)return;COOP.relOpen=false;COOP.recon={until:performance.now()+30000,next:0};toast('Lost the host. Reconnecting…','#ffd23a');}
function coopReconTick(){const R=COOP.recon;if(!R||COOP.role!=='guest')return;const now=performance.now();
 if(now>R.until){COOP.recon=null;coopGuestEnd('Lost the host.');return;}if(now>=R.next){R.next=now+3000;COOP.relOpen=false;try{COOP.conn&&COOP.conn.close();}catch(e){}COOP.conn=null;coopConnect(COOP.code);}}
function coopGuestEnd(msg){if(COOP.role!=='guest')return;coopLeave(true);if(msg){COOP.err=msg;toast(msg,'#ff8a8a');}}
function coopLeave(quiet){const wasGuest=COOP.role==='guest'&&COOP.saveBak;
 if(COOP.role==='host')for(const cp of COOP.players){coopSend(cp.conn,{t:'bye'});setTimeout(()=>{try{cp.conn.close();}catch(e){}},200);}
 if(COOP.role==='guest'&&COOP.conn){coopSend(COOP.conn,{t:'bye'});}
 COOP.players=[];try{COOP.conn&&COOP.conn.close();}catch(e){}COOP.recon=null;try{COOP.fast&&COOP.fast.close();}catch(e){}COOP.fast=null;COOP.cos={};COOP.kf=null;
 const pr=COOP.peer;if(pr)setTimeout(()=>{try{pr.destroy();}catch(e){}},300);
 Object.assign(COOP,{role:null,peer:null,conn:null,status:'',ghosts:{},lastSnap:null,lvlSeen:-1,saveBak:null});
 if(wasGuest)coopReloadOwnSave(COOP.relOpen);COOP.relOpen=false;}
// the friend who joined gets their own save back, straight from disk, and goes to the title screen
function coopReloadOwnSave(joined){coopRestoreIfNeeded();try{G.__noSave=true;loadMode(CUR_MODE);}catch(e){}finally{G.__noSave=false;}
 if(joined===false&&G.state==='hub'){try{enterHub(G.save.hubNext!=null?G.save.hubNext:Math.max(0,(G.save.unlocked|0)-1),false);G.state='hub';}catch(e){}return;}
 G.cut=null;G.hub=null;G.fade=null;G.gameOver=null;G.state='title';G.menuSel=0;try{AU.play('title');}catch(e){}}
const COOP_BAK='stickstory_coopbak';
function coopBackupSave(){try{const k=saveKey(CUR_MODE);const cur=localStorage.getItem(k)||JSON.stringify(G.save);localStorage.setItem(COOP_BAK,JSON.stringify({mode:CUR_MODE,save:cur,at:Date.now()}));}catch(e){}}
function coopRestoreIfNeeded(){try{const raw=localStorage.getItem(COOP_BAK);if(!raw)return;const b=JSON.parse(raw);const k=saveKey(b.mode);const disk=JSON.parse(localStorage.getItem(k)||'null');const bak=JSON.parse(b.save||'null');
  if(bak&&bak.unlocked&&(!disk||!disk.unlocked||(disk.unlocked|0)<(bak.unlocked|0))){if(disk&&disk.set)bak.set=disk.set;localStorage.setItem(k,JSON.stringify(bak));}
  localStorage.removeItem(COOP_BAK);}catch(e){}}
// the game closed while you were a guest last time? make sure your save is whole
try{if(localStorage.getItem(COOP_BAK)){coopRestoreIfNeeded();const s=JSON.parse(localStorage.getItem(saveKey(CUR_MODE))||'null');if(s&&s.unlocked){const set=G.save.set,binds=G.save.binds;G.save=s;if(set)G.save.set=set;if(binds)G.save.binds=binds;}}}catch(e){}
// the guest's progress isn't saved during co-op (it's the host's game); settings still are
{const _sg=saveGame;saveGame=function(){if(COOP.role==='guest'&&COOP.saveBak){try{const k=saveKey(CUR_MODE);const disk=JSON.parse(localStorage.getItem(k)||'null');if(disk&&disk.unlocked){disk.set=G.save.set;disk.binds=G.save.binds;localStorage.setItem(k,JSON.stringify(disk));}}catch(e){}return;}return _sg.apply(this,arguments);};}

// ---------- messages ----------
function coopOnMsg(from,d){const me=G.player;
 if(COOP.role==='host'&&from>0&&d.to!=null&&d.to!==0){const to=d.to;delete d.to;d.from=from;coopTo(to,d);return;}// forward to another friend
 switch(d.t){
  case 'badver':coopGuestEnd('Different game versions. Both players need the same update.');break;
  case 'hi':if(d.wire!==COOP_WIRE||d.version!==GAME_VERSION){coopGuestEnd('Different game versions. Both players need the same update.');break;}
   COOP.slot=d.slot;COOP.status='Joined as P'+(d.slot+1);break;
  case 'full':coopGuestEnd('That room is full.');break;
  case 'bye':if(COOP.role==='host'&&from>0){const cp=COOP.players.find(p=>p.slot===from);if(cp){cp.left=true;try{cp.conn.close();}catch(e){}coopDrop(cp);}break;}COOP.recon=null;coopGuestEnd('The host ended co-op.');break;
  case 'gone':delete COOP.ghosts[d.slot];break;
  case 'st':{const cp=COOP.players.find(p=>p.slot===from);if(cp)cp.st=d.s;coopGhostState(from,d.s);break;}
  case 'snap':if(COOP.role==='guest'&&!COOP.relOpen)break;if(d.seq!=null){if(COOP.lastSeq!=null&&d.seq<=COOP.lastSeq&&d.seq>COOP.lastSeq-5000)break;COOP.lastSeq=d.seq;}coopOnSnap(d);break;
  case 'kf':if(COOP.role==='guest'&&COOP.relOpen)COOP.kf=d;break;
  case 'cos':{const sl=d.from!=null?d.from:from;if(sl===COOP.slot&&COOP.role==='guest')break;COOP.cos[sl]=d.w||{};if(COOP.role==='host'&&from>0)coopBroadcast({t:'cos',from:from,w:d.w},from);break;}
  case 'hit':if(COOP.role==='host')coopNetHit(from,d);break;
  case 'hurt':if(me&&!me.down&&!me.dead&&G.state==='play')me.hurt(d.d,d.x,d.hz,d.kb||null);break;
  case 'ff':if(me&&!me.down&&!me.dead&&G.state==='play')me.hurt(1,me.cx-(d.dir||1)*40);break;
  case 'rev':if(me&&me.down)coopRevive(me);break;
  case 'ck':if(me&&me.down)coopRevive(me,d.x,d.y);if(COOP.role==='host'&&from>0)coopBroadcast(d,from);break;
  case 'carry':if(me&&me.down)me.carriedBy=d.on?d.by:null;break;
  case 'dn':coopNum(d.x,d.y,d.n,COOP_COLS[d.by]||'#fff');break;
  case 'beat':if(COOP.role==='guest')coopGuestBeat(d.ci);break;
  case 'kill':if(G.run)G.run.kills=(G.run.kills||0)+1;break;
  case 'alldown':if(me&&me.down){me.down=false;me.carriedBy=null;me.dead=true;me.deadT=3;AU.stop();}break;
  case 'fx':coopOnFx(d.from!=null?d.from:from,d);if(COOP.role==='host'&&from>0)coopBroadcast(Object.assign({},d,{from}),from);break;}}

// ---------- the other players (ghosts) ----------
const COOP_PK=['vx','vy','facing','hp','maxHp','ground','dashT','hurtT','healT','iframes','ph','t','sq','flipT','chargeT','parryT','wallDir','dead','deadT','down','ink','carriedBy'];
function coopGhost(slot,ch){let g=COOP.ghosts[slot];if(!(g instanceof Player)||g.__ch!==ch){const old=g;g=new Player(0,0,[{ch,tools:[]}],5);g.__ch=ch;g.__ghost=slot;g.coopSlot=slot;
  if(old&&old instanceof Player){g.x=old.x;g.y=old.y;g.__seen=old.__seen;}COOP.ghosts[slot]=g;}return g;}
function coopGhostState(slot,s,rx){if(!s)return;
 if(s.mode==='hub'){const g=coopGhost(slot,s.hub.ch);g.hub=s.hub;g.mode='hub';return;}
 const g=coopGhost(slot,s.ch);g.mode='play';g.lvl=s.lvl;
 if(s.seq!=null){if(g.__seq!=null&&s.seq<=g.__seq&&s.seq>g.__seq-1000)return;g.__seq=s.seq;}const tx=s.x,ty=s.y;const B=g.__buf||(g.__buf=[]);const tm=rx!=null?rx:performance.now();if(B.length&&tm<=B[B.length-1].tm){B[B.length-1].x=tx;B[B.length-1].y=ty;}else B.push({tm,x:tx,y:ty});if(B.length>16)B.shift();if(!g.__seen||Math.abs(g.x-tx)>240||Math.abs(g.y-ty)>240){g.x=tx;g.y=ty;}g.__seen=true;
 for(const k of COOP_PK)if(s[k]!==undefined)g[k]=s[k];
 g.atk=null;if(s.atk){const X=typeof PMX!=='undefined'&&PMX[g.ch];const m=(X&&X[s.atk.id])||PM[s.atk.id];if(m)g.atk={id:s.atk.id,m,t:s.atk.t,hit:new Set(),charge:0,multi:0};}
 g.power=null;if(s.pw&&TOOLS[s.pw.id])g.power=Object.assign({},s.pw,{tl:TOOLS[s.pw.id],hit:new Set()});
 g.__pr=s.pr||[];}
function coopMyState(){const p=G.player;if(G.state==='hub'&&G.hub){const h=G.hub;return {mode:'hub',hub:{x:Math.round(h.x),room:h.room,facing:h.facing,vx:h.vx,ch:h.lead,ph:h.ph}};}
 if(!p||!(G.state==='play'||G.state==='pause'))return null;
 const s={mode:'play',seq:(COOP.mySeq=(COOP.mySeq||0)+1),lvl:COOP.role==='host'?COOP.lvl:COOP.lvlSeen,ch:p.ch,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10};
 for(const k of COOP_PK)s[k]=typeof p[k]==='number'?Math.round(p[k]*100)/100:p[k];
 if(p.atk)s.atk={id:p.atk.id,t:p.atk.t};
 if(p.power){const pw={};for(const k in p.power){const v=p.power[k];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')pw[k]=v;}s.pw=pw;}
 s.pr=G.projs.filter(o=>o.owner==='p'&&!o.dead&&!o.__net).slice(0,20).map(o=>coopSer(o,1));return s;}
function coopGhostsHere(){const out=[];const lv=COOP.role==='host'?COOP.lvl:COOP.lvlSeen;for(const k in COOP.ghosts){const g=COOP.ghosts[k];if(g instanceof Player&&g.mode==='play'&&g.lvl===lv)out.push(g);}return out;}
function coopAll(){return [G.player].concat(coopGhostsHere()).filter(Boolean);}
function coopUp(q){return q&&!q.dead&&!q.down;}

// ---------- host: snapshot of the world ----------
{const _mk=makeEnemy;makeEnemy=function(o,th){const e=_mk.apply(this,arguments);try{if(e)e.__mk={o:JSON.parse(JSON.stringify(o))};}catch(_){}return e;};}
function coopNid(e){if(!e.__nid)e.__nid=COOP.nid++;return e.__nid;}
function coopRnd(k,v){if(typeof v==='number')return isFinite(v)?Math.round(v*10)/10:0;if(v instanceof Set)return undefined;if(v&&typeof v==='object'&&v.constructor!==Object&&!Array.isArray(v))return undefined;return v;}
function coopEntF(e){// what's worth sending about an enemy or boss: simple values, minus drawing caches and its fixed definition
 const r={};for(const k in e){if(k[0]==='_'||COOP_SKIP[k]||k==='D')continue;const v=e[k];const t=typeof v;
  if(v&&t==='object'&&v.m&&v.id!=null){r[k]={id:v.id,t:typeof v.t==='number'?Math.round(v.t*10)/10:v.t,done:!!v.done,__mv:1};continue;}
  if(t==='number')r[k]=isFinite(v)?Math.round(v*10)/10:0;else if(t==='string'||t==='boolean'||v===null)r[k]=v;
  else if(t==='object'){if(Array.isArray(v)){if(v.length<=24&&v.every(x=>x==null||typeof x!=='object'||x.constructor===Object))r[k]=JSON.parse(JSON.stringify(v,coopRnd));}else if(v.constructor===Object)r[k]=JSON.parse(JSON.stringify(v,coopRnd));}}
 return r;}
function coopDiff(cur,base){if(!base)return cur;const d={};for(const k in cur){const a=cur[k],b=base[k];if(a===b)continue;if(a&&typeof a==='object'&&JSON.stringify(a)===JSON.stringify(b))continue;d[k]=a;}for(const k in base)if(!(k in cur))d[k]=null;return d;}
function coopWorld(){const W={E:{},M:{},B:null,BM:null};for(const e of G.enemies){if(e.dead)continue;const id=coopNid(e);W.E[id]=coopEntF(e);if(e.__mk)W.M[id]=e.__mk;}
 const b=G.boss;if(b){b.__nid=COOP_BOSSNID;W.B=coopEntF(b);if(b.members)W.BM=b.members.map(m=>coopEntF(m));}return W;}
function coopSmall(list){return list.slice(0,40).map(o=>{o.__nid=o.__nid||('q'+(COOP.nid++));const r=JSON.parse(JSON.stringify(o,(k,v)=>k==='follow'||k==='hit'||k==='target'?undefined:coopRnd(k,v)));return r;});}
// a full copy once a second (reliable), small change-only updates 20x a second (fast)
function coopKeyframe(){const W=coopWorld();COOP.kfId=(COOP.kfId||0)+1;COOP.kfBase=W;
 const E={};for(const id in W.E)E[id]=Object.assign({__mk:W.M[id]},W.E[id]);return {t:'kf',id:COOP.kfId,lvl:COOP.lvl,ci:G.chIdx,E,B:W.B,BM:W.BM};}
function coopSnap(){const sn={t:'snap',ts:Math.round(performance.now()),seq:(COOP.seq=(COOP.seq||0)+1),kf:COOP.kfId||0,lvl:COOP.lvl,st:G.state,ci:G.chIdx,ff:coopFF()};
 if(G.state==='hub'&&G.hub){sn.hn=G.hub.next;sn.hr=G.hub.room;}
 if(G.rush)sn.rush={list:G.rush.list,k:G.rush.k};
 if((G.state==='play'||G.state==='pause')&&G.L){sn.bs=!!G.bossStarted;const W=coopWorld(),K=COOP.kfBase||{E:{},M:{}};
  sn.E={};sn.N={};for(const id in W.E){sn.E[id]=coopDiff(W.E[id],K.E[id]);if(!K.E[id]&&W.M[id])sn.N[id]=W.M[id];}
  if(W.B)sn.B=coopDiff(W.B,K.B);if(W.BM)sn.BM=W.BM.map((m,i)=>coopDiff(m,K.BM&&K.BM[i]));
  if(G.L.waves)sn.WV=G.L.waves.map(w=>[w.state,w.i|0]);if(G.L.gates)sn.GB=G.L.gates.map(g=>g.broken?1:0);
  sn.PR=coopSmall(G.projs.filter(o=>o.owner!=='p'&&!o.dead));sn.HZ=coopSmall(G.hazards.filter(h=>h.owner!=='p'));}
 sn.P={0:coopMyState()};for(const cp of COOP.players)if(cp.st)sn.P[cp.slot]=cp.st;
 return sn;}
{const _sc=startChapter;startChapter=function(){if(COOP.role==='guest'&&COOP.conn&&!COOP.netCall){toast('Only the host can start missions in co-op','#ffd23a');return;}if(COOP.role==='host')COOP.lvl++;return _sc.apply(this,arguments);};}
{const _bl=brLoad;brLoad=function(){if(COOP.role==='guest'&&COOP.conn&&!COOP.netCall){toast('Only the host can start Boss Rush in co-op','#ffd23a');return;}if(COOP.role==='host')COOP.lvl++;return _bl.apply(this,arguments);};}

// ---------- guest: follow the host and mirror the world ----------
function coopOnSnap(sn){if(COOP.role!=='guest')return;const RX=coopClock(sn);COOP.lastSnap=sn;COOP.hostFF=!!sn.ff;
 for(const k in sn.P){const sl=+k;if(sl===COOP.slot)continue;coopGhostState(sl,sn.P[k],RX);}
 for(const k in COOP.ghosts)if(!(k in sn.P))delete COOP.ghosts[k];
 // follow the host to the hub / a mission
 if(sn.st==='hub'&&G.state!=='hub'&&G.state!=='results'){G.cut=null;enterHub(sn.hn|0,false);G.state='hub';COOP.lvlSeen=-1;}
 if((sn.st==='play'||sn.st==='cut'||sn.st==='pause')&&sn.lvl!==COOP.lvlSeen&&G.state!=='results'){COOP.lvlSeen=sn.lvl;COOP.netCall=true;
  try{if(G.hub)G.hub.pc=null;G.cut=null;if(sn.rush){G.rush=sn.rush;brLoad();}else startChapter(sn.ci);}catch(e){console.error(e);}finally{COOP.netCall=false;}return;}
 if(!(G.state==='play'||G.state==='pause')||!G.L||G.chIdx!==sn.ci||!sn.E)return;
 const K=(COOP.kf&&COOP.kf.lvl===sn.lvl)?COOP.kf:{E:{}};const now=RX;
 // enemies: full = last full copy + what changed since
 const have={};for(const e of G.enemies)if(e.__nid)have[e.__nid]=e;const keep=[];
 for(const id in sn.E){const base=K.E[id];const f=Object.assign({},base||{},sn.E[id]);for(const k in sn.E[id])if(sn.E[id][k]===null&&!(base&&base[k]===null))delete f[k];
  let e=have[id];if(!e){const mk=(sn.N&&sn.N[id])||(base&&base.__mk);if(!mk)continue;try{e=makeEnemy(mk.o,G.L.theme);}catch(_){continue;}if(!e)continue;e.__rep=true;e.__nid=+id;e.x=f.x;e.y=f.y;}
  coopSetRep(e,f,now);keep.push(e);}
 for(const e of G.enemies)if(e.__rep&&keep.indexOf(e)<0&&e.__seenB){try{inkSplat(e.cx,e.cy,e.color||'#111',26);burst(e.cx,e.cy,e.color||'#111',16,7,'dot',5,22,0.3);addPart({x:e.cx,y:e.cy,type:'ring',color:'#fff',size:8,grow:60,life:12,lw:5});}catch(_){}}
 G.enemies=keep;
 // boss (and boss teams)
 if(G.boss&&(sn.B||K.B)){const b=G.boss;b.__rep=true;b.__nid=COOP_BOSSNID;const f=Object.assign({},K.B||{},sn.B||{});coopSetRep(b,f,now);
  if(b.members&&(sn.BM||K.BM))b.members.forEach((r,i)=>{const f2=Object.assign({},K.BM&&K.BM[i]||{},sn.BM&&sn.BM[i]||{});r.__rep=true;r.__nid='m'+i;coopSetRep(r,f2,now);});}
 // ambushes and gates follow the host
 coopApplyDyn(sn);
 // the boss fight starts for everyone when it starts for the host
 COOP.hostBoss=!!sn.bs;if(sn.bs&&!G.bossStarted&&G.L.arenaX){const A=G.L.arenaX*TILE;const p=G.player;if(p&&p.x<A+170){p.x=A+240;p.y=Math.min(p.y,11*TILE-p.h);p.vx=p.vy=0;}}
 // enemy shots and traps: update the ones we have, add new ones, drop finished ones (no flicker)
 G.projs=coopMerge(G.projs.filter(o=>!(o.owner==='p'&&!o.__net)),sn.PR||[]).concat(G.projs.filter(o=>o.owner==='p'&&!o.__net));
 G.hazards=coopMerge(G.hazards.filter(h=>h.__net),sn.HZ||[]).concat(G.hazards.filter(h=>!h.__net&&h.owner==='p'));}
function coopMerge(cur,list){const by={};for(const o of cur)if(o.__nid)by[o.__nid]=o;const out=[];
 for(const s of list){let o=by[s.__nid];if(o){const keepT=o.t;Object.assign(o,s);if(typeof keepT==='number'&&typeof s.t==='number'&&Math.abs(keepT-s.t)<4)o.t=keepT;}else{o=Object.assign(s,{hit:new Set(),__net:true});}out.push(o);}return out;}
function coopSetRep(e,f,now){const x=f.x,y=f.y;delete f.x;delete f.y;delete f.__mk;if(e.__predHp&&G.t-e.__predHp<20&&typeof f.hp==='number'&&f.hp>e.hp)delete f.hp;coopApply(e,f);e.__rep=true;
 if(x!=null){const B=e.__buf||(e.__buf=[]);if(B.length&&now<=B[B.length-1].tm){B[B.length-1].x=x;B[B.length-1].y=y;}else B.push({tm:now,x,y});if(B.length>16)B.shift();if(!e.__seenB||Math.abs(e.x-x)>240){e.x=x;e.y=y;e.__seenB=true;}}}
// draw others ~0.1 s in the past, blending between updates (smooth even when packets come unevenly)
let COOP_DELAY=70;const COOP_GAPS=[];
// spread updates by the host's send time, mapped onto our clock (the fastest-arriving update sets the offset)
function coopClock(sn){const now=performance.now();if(sn.ts==null)return now;const off=now-sn.ts;
 if(COOP.toff==null||off<COOP.toff)COOP.toff=off;else COOP.toff+=(off-COOP.toff)*0.003;// slowly follow if the clocks drift
 const late=off-COOP.toff;COOP_GAPS.push(late);if(COOP_GAPS.length>60)COOP_GAPS.shift();const so=COOP_GAPS.slice().sort((a,b)=>a-b);const p90=so[Math.floor(so.length*0.9)]||0;
 COOP_DELAY=clamp(p90+45,45,220);return sn.ts+COOP.toff;}
function coopGap(now){if(COOP.__lastRx){const g=now-COOP.__lastRx;if(g>0&&g<1000){COOP_GAPS.push(g);if(COOP_GAPS.length>40)COOP_GAPS.shift();const sorted=COOP_GAPS.slice().sort((a,b)=>a-b);const p90=sorted[Math.floor(sorted.length*0.9)]||40;COOP_DELAY=clamp(p90*1.25,35,160);}}COOP.__lastRx=now;}
function coopInterp(o){try{coopInterpRaw(o);}catch(e){if(!COOP.__ie){COOP.__ie=1;console.error('coop smoothing',e);}const B=o.__buf;if(B&&B.length){o.x=B[B.length-1].x;o.y=B[B.length-1].y;}}if(o.__kx){o.x+=o.__kx*0.25;o.__kx*=0.75;if(Math.abs(o.__kx)<0.5)o.__kx=0;}}
function coopInterpRaw(o){const B=o.__buf;if(!B||!B.length)return;
 if(COOP.role==='host'&&o.__ghost!=null){const L=B[B.length-1];o.x+=(L.x-o.x)*0.5;o.y+=(L.y-o.y)*0.5;return;}// the host plays against your newest position
 const rt=performance.now()-COOP_DELAY;let a=null,b=null;
 for(let i=B.length-1;i>=0;i--){if(B[i].tm<=rt){a=B[i];b=B[i+1]||null;break;}}
 if(!a){const p=B[0];o.x+=(p.x-o.x)*0.3;o.y+=(p.y-o.y)*0.3;return;}
 if(!b){// late update: keep going the way it was moving, for a short while
  const last=B[B.length-1],prev=B[B.length-2];if(prev&&last.tm-prev.tm>=20){const ah=Math.min(rt-last.tm,80);const dt=last.tm-prev.tm;const vx=clamp((last.x-prev.x)/dt,-1.2,1.2),vy=clamp((last.y-prev.y)/dt,-1.2,1.2);const tx=last.x+clamp(vx*ah,-60,60),ty=last.y+clamp(vy*ah,-60,60);o.x+=(tx-o.x)*0.5;o.y+=(ty-o.y)*0.5;}
  else{o.x+=(last.x-o.x)*0.3;o.y+=(last.y-o.y)*0.3;}return;}
 const k=clamp((rt-a.tm)/Math.max(1,b.tm-a.tm),0,1);o.x=a.x+(b.x-a.x)*k;o.y=a.y+(b.y-a.y)*k;}
// a friend's copy: enemies don't think for themselves, they glide to where the host says.
// the host's copy: enemies chase the nearest player, and kills count for whoever landed the last hit
function coopTarget(e){let best=null,bd=1e9;for(const q of coopAll()){if(!coopUp(q))continue;const d=Math.abs(q.cx-(e.cx||e.x||0))+Math.abs(q.cy-(e.cy||e.y||0))*0.5;if(d<bd){bd=d;best=q;}}return best;}
function coopWrapUpd(C){if(!C||!C.prototype||!Object.prototype.hasOwnProperty.call(C.prototype,'update'))return;const _u=C.prototype.update;
 C.prototype.update=function(){
  if(this.__rep&&COOP.role==='guest'){coopInterp(this);if(typeof this.t==='number')this.t++;if(this.flash>0)this.flash--;return;}
  if(COOP.role!=='host'||!COOP.players.length)return _u.apply(this,arguments);
  const t=coopTarget(this);const k0=G.run?G.run.kills:0;const gp=G.player;if(t&&t!==gp)G.player=t;let r;try{r=_u.apply(this,arguments);}finally{G.player=gp;}
  if(G.run&&G.run.kills>k0&&this.__lastBy>0){G.run.kills=k0;coopTo(this.__lastBy,{t:'kill'});}return r;};}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])coopWrapUpd(C);
// a friend hitting a mirrored enemy: show the hit, tell the host
function coopRepHit(self,kind,args){if(self.__nid==null)return true;COOP.hid=(COOP.hid||0)+1;
 const h=args[0]&&typeof args[0]==='object'?args[0]:null;const dmg=h?(+h.dmg||1):(+args[0]||1);const dir=h?(h.dir||1):(+args[1]||1);const kb=h?(+h.kb||4):4;
 // same blocks the host will apply (shields, guards) so the friend sees BLOCK instead of a fake hit
 if(kind==='takeHit'&&h&&!self.dead&&!self.ko){try{if(self.D&&self.D.shield&&self.state!=='hit'&&self.state!=='stun'&&!h.heavy&&h.dir===-self.facing&&h.ang<70&&h.ang>-30){SFX.clang();popText(self.cx,self.y-20,'BLOCK','#ddd',20);return false;}
   if(typeof lockBlock==='function'&&lockBlock(self,h))return false;if(typeof shieldBlock==='function'&&shieldBlock(self,h))return false;}catch(e){}}
 if(self.dead||self.ko)return false;
 if(typeof self.hp==='number'){self.hp=Math.max(0,self.hp-dmg);self.__predHp=G.t;}self.__kx=(self.__kx||0)+dir*Math.min(60,kb*5);self.flash=8;
 coopNum(self.cx||self.x,(self.y||0)-10,dmg,COOP_COLS[COOP.slot]||'#fff');const a=JSON.parse(JSON.stringify(args,(k,v)=>(v instanceof Set||(v&&typeof v==='object'&&v.constructor!==Object&&!Array.isArray(v)))?undefined:v));
 coopToHost({t:'hit',nid:self.__nid,kind,args:a,hid:COOP.hid});self.flash=Math.max(self.flash||0,6);return true;}
function coopWrapHit(C){if(!C||!C.prototype)return;for(const fn of ['takeHit','hurt']){if(!Object.prototype.hasOwnProperty.call(C.prototype,fn))continue;const _f=C.prototype[fn];
  C.prototype[fn]=function(){if(this.__rep&&COOP.role==='guest')return coopRepHit(this,fn,[...arguments]);if(COOP.role==='host'&&!COOP.inNet)this.__lastBy=0;
   const hp0=this.hp;const r=_f.apply(this,arguments);
   if(COOP.role==='host'&&COOP.players.length&&typeof hp0==='number'&&this.hp<hp0){const n=Math.round((hp0-this.hp)*10)/10,by=COOP.inNet?COOP.netFrom:0;const x=Math.round(this.cx||this.x),y=Math.round((this.y||0)-10);
    if(by===0)coopNum(x,y,n,COOP_COLS[0]);else coopNum(x,y,n,COOP_COLS[by]||'#fff');for(const cp of COOP.players)if(cp.slot!==by)coopFastTo(cp,{t:'dn',x,y,n,by});}
   return r;};}}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])coopWrapHit(C);
// host: put a friend's hit on the real enemy
function coopNetHit(from,d){if(d.hid!=null){const S=(COOP.hidSeen=COOP.hidSeen||{})[from]||(COOP.hidSeen[from]=[]);if(S.indexOf(d.hid)>=0)return;S.push(d.hid);if(S.length>300)S.shift();}
 let e=null;
 if(typeof d.nid==='string'&&d.nid[0]==='m'&&G.boss&&G.boss.members)e=G.boss.members[+d.nid.slice(1)];
 else if(d.nid===COOP_BOSSNID)e=G.boss;else e=G.enemies.find(x=>x.__nid===d.nid);
 if(!e||e.dead)return;const g=COOP.ghosts[from];const gp=G.player;
 if(g instanceof Player&&(Math.abs(g.cx-(e.cx||e.x))>1100||Math.abs(g.cy-(e.cy||e.y))>700))return;// can't hit from across the mapif(g instanceof Player)G.player=g;
 COOP.inNet=true;COOP.netFrom=from;try{e.__lastBy=from;const f=e[d.kind];if(typeof f==='function')f.apply(e,d.args||[]);}catch(err){console.error(err);}finally{G.player=gp;COOP.inNet=false;}}
// enemies hitting a friend (on the host) -> tell that friend; your own fall -> lie down if a partner is still up
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d,fromX,haz,kb){
  if(this.__ghost!=null){if(COOP.role!=='host'||this.iframes>0||this.down||this.dead)return false;this.iframes=40;coopTo(this.__ghost,{t:'hurt',d,x:fromX,hz:!!haz,kb:kb||null});return true;}
  if(this!==G.player||!coopActive())return _h.apply(this,arguments);
  const st=AU.stop,sm=G.slowmo,hp0=this.hp;let r;try{AU.stop=()=>{};r=_h.apply(this,arguments);}finally{AU.stop=st;}
  if(r&&this.hp<hp0){coopNum(this.cx,this.y-20,hp0-this.hp,'#ff3a4a',true);G.hitstop=0;G.slowmo=0;}
  if(this.dead&&!this.down){if(coopGhostsHere().some(q=>coopUp(q))){this.down=true;this.deadT=3;G.slowmo=sm;G.gameOver=null;this.__carrying=null;}else AU.stop();}
  return r;};}
{const _u=Player.prototype.update;Player.prototype.update=function(){
  if(this.__ghost!=null){coopInterp(this);return;}
  if(this.down){this.deadT=3;const c=this.carriedBy!=null?COOP.ghosts[this.carriedBy]:null;
   if(c instanceof Player&&c.mode==='play'){const f=c.facing||1;this.x=c.x-f*19;this.y=c.y-24;this.vx=this.vy=0;this.facing=f;return;}
   this.vx*=0.9;this.vy=Math.min(this.vy+0.5,10);moveBody(this);return;}
  const r=_u.apply(this,arguments);if(this===G.player&&this.__carrying!=null)this.vx*=0.85;return r;};}

// ---------- reviving, carrying, checkpoints ----------
function coopRevive(q,x,y){q.down=false;q.dead=false;q.deadT=0;q.carriedBy=null;q.hp=Math.min(q.maxHp,3);q.iframes=90;q.hurtT=0;q.vx=0;q.vy=-6;if(x!=null){q.x=x;q.y=y-q.h-2;}
 G.gameOver=null;burst(q.cx,q.cy,'#ffffff',18,7,'spark',3,16);flash('#fff',0.25);SFX.bell&&SFX.bell();}
function coopNear(a,b){return Math.abs(a.cx-b.cx)<60&&Math.abs((a.y+a.h)-(b.y+b.h))<80;}
function coopLocalHelp(){const me=G.player;if(!me||!coopUp(me))return;
 if(me.__carrying!=null){const c=COOP.ghosts[me.__carrying];if(!(c instanceof Player)||!c.down||c.mode!=='play')me.__carrying=null;}
 for(const g of coopGhostsHere()){if(!g.down)continue;const near=me.__carrying===g.coopSlot||coopNear(me,g);if(!near){g.__rev=0;continue;}
  if(Input.held.heal){Input.held.heal=false;me.healT=0;
   if(me.ink<=0){if(!(g.__msgT>0)){toast('You need some ink to revive','#ffd23a');g.__msgT=120;}}
   else if(g.__revT!==G.t){g.__revT=G.t;g.__rev=(g.__rev||0)+1;if(g.__rev>=90){g.__rev=0;me.ink=0;if(me.__carrying===g.coopSlot)me.__carrying=null;coopTo(g.coopSlot,{t:'rev'});g.down=false;}}}
  else if(G.t-(g.__revT||-99)>6)g.__rev=Math.max(0,(g.__rev||0)-2);if(g.__msgT>0)g.__msgT--;
  if(pressed('up')){if(me.__carrying==null&&g.carriedBy==null){me.__carrying=g.coopSlot;coopTo(g.coopSlot,{t:'carry',on:true,by:COOP.slot});}
   else if(me.__carrying===g.coopSlot){me.__carrying=null;coopTo(g.coopSlot,{t:'carry',on:false});}SFX.select&&SFX.select();Input.prev.up=true;}}
 if(me.__carrying!=null&&me.hurtT>0){coopTo(me.__carrying,{t:'carry',on:false});me.__carrying=null;}}
function coopCheckCk(){const ck=G.checkpoint?Math.round(G.checkpoint.x)+','+Math.round(G.checkpoint.y):'';if(ck!==COOP.lastCk){const first=COOP.lastCk==null;COOP.lastCk=ck;
  if(!first&&G.checkpoint){const m={t:'ck',x:G.checkpoint.x,y:G.checkpoint.y};if(COOP.role==='host')coopBroadcast(m);else coopToHost(m);}}}
{const _sa=spawnAll;spawnAll=function(){const r=_sa.apply(this,arguments);COOP.lastCk=null;if(G.player){G.player.down=false;G.player.carriedBy=null;G.player.__carrying=null;}
  if(COOP.role==='guest'&&coopGuest()){G.enemies=[];}return r;};}

// ---------- friendly fire (both ways) ----------
{const _t=targets;targets=function(){const out=_t.apply(this,arguments);if(!coopActive()||!coopFF()||G.state!=='play')return out;
  for(const g of coopGhostsHere()){if(!coopUp(g))continue;g.__ffRef=g.__ffRef||{takeHit:h=>{coopTo(g.coopSlot,{t:'ff',dir:h&&h.dir||1});return true;},hurt:(d,dir)=>{coopTo(g.coopSlot,{t:'ff',dir:dir||1});return true;},get cx(){return g.cx;}};
   out.push({ref:g.__ffRef,boxes:[{x:g.x,y:g.y,w:g.w,h:g.h}],cx:g.cx});}return out;};}

// ---------- Tag only to a character nobody else is playing ----------
function coopInUse(){const s=new Set();for(const g of coopGhostsHere())if(g.ch)s.add(g.ch);return s;}
{const _sc=Player.prototype.setChar;Player.prototype.setChar=function(i){
  if(this.__ghost!=null||this!==G.player||!coopActive()||!this.roster||this.roster.length<2)return _sc.apply(this,arguments);
  const used=coopInUse();const n=this.roster.length;
  for(let k=0;k<n;k++){const j=(i+k)%n;const c=this.roster[j].ch;if(!used.has(c)){if(c===this.ch&&k>0)return;return _sc.call(this,j);}}
  return;};}// everyone else has the rest: no swap
function coopFixChar(){const p=G.player;if(!p||!p.roster||p.roster.length<2)return;const used=coopInUse();if(!used.has(p.ch))return;
 if(COOP.role==='host')return;// the host keeps theirs; friends move over
 const j=p.roster.findIndex(m=>!used.has(m.ch));if(j>=0)Player.prototype.setChar.call(p,j);}

// ---------- effects: others see your slashes ----------
{const _as=addSlash;addSlash=function(o){const r=_as.apply(this,arguments);if(coopActive()&&o&&o.follow===G.player&&!COOP.fxIn){const c=Object.assign({},o);delete c.follow;const m={t:'fx',k:'slash',o:c};if(COOP.role==='host'){m.from=0;coopBroadcast(m);}else coopToHost(m);}return r;};}
function coopOnFx(sl,d){const g=COOP.ghosts[sl];if(!(g instanceof Player)||g.mode!=='play')return;if(d.k==='slash'){COOP.fxIn=true;try{addSlash(Object.assign({},d.o,{follow:g}));}finally{COOP.fxIn=false;}}}

// ---------- the main loop ----------
{const _up=updPlay;updPlay=function(){
  if(!coopActive())return _up.apply(this,arguments);
  // co-op stays live: no slow-motion or hit-freeze, and picking a power doesn't pause the world
  G.hitstop=0;G.slowmo=0;
  if(G.wheel&&G.state==='play'&&G.player){_up.apply(this,arguments);const w=G.wheel;if(w){const sh=Input.held,sp=Input.prev;G.wheel=null;Input.held={};Input.prev={};try{_up.apply(this,arguments);}finally{Input.held=sh;Input.prev=sp;if(!G.wheel)G.wheel=w;}}G.hitstop=0;G.slowmo=0;return;}
  if(G.state==='play'&&G.player){coopLocalHelp();coopFixChar();
   // a friend can't walk into the boss arena before the host starts the fight
   if(COOP.role==='guest'&&!COOP.hostBoss&&G.L&&G.L.arenaX&&!G.bossStarted){const A=G.L.arenaX*TILE;const p=G.player;if(p.x>A+150){p.x=A+150;p.vx=Math.min(0,p.vx);if(!(COOP.waitT>0)){toast('Wait for the host to start the fight','#ffd23a');COOP.waitT=180;}}}
   if(COOP.waitT>0)COOP.waitT--;}
  const cam0=G.cam?G.cam.x:0;
  const r=_up.apply(this,arguments);
  if(G.state!=='play'||!G.player)return r;
  for(const g of coopGhostsHere())try{g.update();}catch(e){}
  if(COOP.shareCam)coopShareCam(cam0);
  coopCheckCk();
  if(COOP.role==='host'){// boss health x1.5
   const b=G.boss;if(b&&!b.__coopHp&&G.bossStarted){b.__coopHp=true;if(b.members)for(const m of b.members){m.hp*=1.5;m.maxHp=(m.maxHp||m.hp/1.5)*1.5;}else{b.hp*=1.5;b.maxHp*=1.5;}}
   // everyone down -> retry
   const all=coopAll();if(all.length>1&&all.every(q=>q.down||q.dead)){if(!(COOP.allDownT>0)){COOP.allDownT=240;coopBroadcast({t:'alldown'});coopOnMsg(0,{t:'alldown'});}}if(COOP.allDownT>0)COOP.allDownT--;}
  return r;};}
// network ticks: friends send themselves 30x a second (fast channel); the host sends small updates 20x a second (fast)
// and a full copy once a second (reliable). Outfits are sent whenever they change.
function coopFastTo(cp,m){coopSend(cp.fast&&cp.fast.open?cp.fast:cp.conn,m);}
function coopMyCos(){try{return JSON.parse(JSON.stringify(G.save.wardrobe||{}));}catch(e){return {};}}
{const _pi=pollInput;pollInput=function(){_pi.apply(this,arguments);if(!COOP.role)return;
  if(COOP.role==='guest'&&COOP.conn&&COOP.conn.open){if(++COOP.sendT>=(COOP.ping>500?5:COOP.ping>250?3:2)){COOP.sendT=0;const s=coopMyState();if(s)coopSend(COOP.fast&&COOP.fast.open?COOP.fast:COOP.conn,{t:'st',s});}}
  if(COOP.role==='host'&&COOP.players.length){
   const inLvl=(G.state==='play'||G.state==='pause')&&G.L;
   if(inLvl&&(++COOP.kfT>=60||COOP.kfLvl!==COOP.lvl)){COOP.kfT=0;COOP.kfLvl=COOP.lvl;const kf=coopKeyframe();coopBroadcast(kf);}
   if(++COOP.snapT>=coopSnapshotInterval()){COOP.snapT=0;const sn=coopSnap();for(const cp of COOP.players)coopFastTo(cp,sn);}}
  if(coopActive()&&G.t%60===0){const c=JSON.stringify(coopMyCos());if(c!==COOP.cosSent){COOP.cosSent=c;const m={t:'cos',from:COOP.slot,w:JSON.parse(c)};if(COOP.role==='host')coopBroadcast(m);else coopToHost(m);}}};}
// draw someone else's character in THEIR outfit
function coopCosMap(slot,ch){const c=COOP.cos[slot];const map=Object.assign({},G.save.wardrobe||{});const k=wdKey(ch);if(c&&c[k])map[k]=c[k];else delete map[k];return map;}
function coopWithCos(slot,ch,fn){const map=coopCosMap(slot,ch);const sv=G.save.wardrobe,svc=COOP.curWD;G.save.wardrobe=map;COOP.curWD=map;try{return fn();}finally{G.save.wardrobe=sv;COOP.curWD=svc;}}
{const _bp=behindPush;behindPush=function(e){if(e&&COOP.curWD&&typeof e.fn==='function'){const map=COOP.curWD,f=e.fn;e=Object.assign({},e,{fn:function(){const sv=G.save.wardrobe,svc=COOP.curWD;G.save.wardrobe=map;COOP.curWD=map;try{return f.apply(this,arguments);}finally{G.save.wardrobe=sv;COOP.curWD=svc;}}});}return _bp.call(this,e);};}
{const _al=wdAchLocked;wdAchLocked=function(){if(COOP.curWD)return false;return _al.apply(this,arguments);};}


// ---------- drawing the others ----------
function coopTag(x,y,t,col){ctx.save();ctx.font=`900 16px ${FONT}`;const w=ctx.measureText(t).width+14;ctx.fillStyle='rgba(0,0,0,0.65)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-12,w,22,6):ctx.rect(x-w/2,y-12,w,22);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();}
function coopCarrier(q){if(q.carriedBy==null)return null;if(q.carriedBy===COOP.slot)return G.player;const c=COOP.ghosts[q.carriedBy];return c instanceof Player?c:null;}
function coopDrawCarried(q){const c=coopCarrier(q);if(!c)return false;const f=c.facing||1;try{drawStick({x:c.cx-f*19,y:c.y+c.h-24,pose:POSE_PIGGY,facing:f,color:q.color,seed:3});}catch(e){return false;}return true;}
let _coopDrawProjs=null;
function coopDrawEnts(){if(!coopActive()||G.state!=='play')return;const me=G.player;
 for(const g of coopGhostsHere()){const col=COOP_COLS[g.coopSlot]||'#fff';
  if(g.__pr&&g.__pr.length&&_coopDrawProjs){const sv=G.projs;G.projs=g.__pr.map(o=>Object.assign({},o,{hit:new Set()}));COOP.drawingGhostProjs=true;try{_coopDrawProjs();}catch(e){}finally{COOP.drawingGhostProjs=false;G.projs=sv;}}
  if(!(g.down&&coopDrawCarried(g))){ctx.save();try{coopWithCos(g.coopSlot,g.ch,()=>g.draw());}catch(err){}ctx.restore();}
  const cr=g.down?coopCarrier(g):null;const gx=cr?cr.cx:g.cx,gy=cr?cr.y-30:g.y,gb=cr?cr.y+cr.h-60:g.y+g.h;
  coopTag(gx,gy-46,'P'+(g.coopSlot+1),col);
  if(g.down){const k=(g.__rev||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(gx,gb-30,22,0,TAU);ctx.stroke();stroke(col,5);ctx.beginPath();ctx.arc(gx,gb-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();
   if(me&&coopUp(me)&&(coopNear(me,g)||me.__carrying===g.coopSlot)&&(G.t>>4)%2)text(me.__carrying===g.coopSlot?'HOLD HEAL · UP: PUT DOWN':'HOLD HEAL · UP: CARRY',gx,gb-66,12,'#fff','center',FONT,'900');}}
 if(me)coopTag(me.cx,me.y-46,'P'+(COOP.slot+1),COOP_COLS[COOP.slot]||'#fff');}
{const _dp=drawProjs;_coopDrawProjs=_dp;drawProjs=function(){if(COOP.drawingGhostProjs)return _dp.apply(this,arguments);coopDrawEnts();return _dp.apply(this,arguments);};}
{const _pd=Player.prototype.draw;Player.prototype.draw=function(){if(this===G.player&&this.down&&coopActive()&&coopDrawCarried(this))return;return _pd.apply(this,arguments);};}
{const _hud=drawHUD;drawHUD=function(){_hud.apply(this,arguments);if(!coopActive()||G.state!=='play')return;
  coopGhostsHere().forEach((g,i)=>{const x=W-200,y=26+i*44;ctx.save();ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(x-30,y-18,220,38);
   try{portrait(g.ch,x-8,y+1,15,g.down?0.4:1);}catch(err){}text('P'+(g.coopSlot+1),x+14,y-4,13,COOP_COLS[g.coopSlot],'left',FONT,'900');
   for(let k=0;k<(g.maxHp||5);k++){ctx.fillStyle=k<g.hp?'#ff3a4a':'rgba(255,255,255,0.18)';circ(x+20+k*14,y+10,5,true);}
   if(g.down)text('DOWN',x+150,y+2,13,'#ff8a8a','center',FONT,'900');ctx.restore();});
  const me=G.player;if(me&&me.down)text(me.carriedBy!=null?'Being carried — hang on':'You are down — a partner can hold Heal on you, or carry you',W/2,H-110,18,'#fff','center',FONT,'900');};}

// ---------- hub: walk around together ----------
function coopHubGhosts(){const h=G.hub;const out=[];if(!h)return out;for(const k in COOP.ghosts){const g=COOP.ghosts[k];if(g&&g.mode==='hub'&&g.hub&&g.hub.room===h.room)out.push(g);}return out;}
{const _dca=drawCharAcc;drawCharAcc=function(o){const r=_dca.apply(this,arguments);const h=G.hub;
  if(h&&G.state==='hub'&&coopActive()&&o&&h.O&&o===h.O._p){for(const g of coopHubGhosts()){const w=g.hub;g.__hx=g.__hx==null?w.x:g.__hx+(w.x-g.__hx)*0.3;const C=CHARS[w.ch]||{};const mv=Math.abs(w.vx||0)>0.4;
    const rr=drawStick({x:g.__hx,y:HUB_FLOOR,pose:mv?runPose(w.ph||0,Math.min(1,Math.abs(w.vx)/4)):idlePose(G.t+g.coopSlot*40),facing:w.facing||1,color:C.color||'#fff',outline:C.outline,scale:1.15,seed:7+g.coopSlot});
    g.__hO=g.__hO||{};try{coopWithCos(g.coopSlot,w.ch,()=>_dca(Object.assign(g.__hO,{ch:w.ch,cx:g.__hx,y:HUB_FLOOR}),rr,w.facing||1,w.vx||0));}catch(e){}}}
  return r;};}
{const _dh=drawHub;drawHub=function(){_dh.apply(this,arguments);const h=G.hub;if(!h||!coopActive()||h.pc||h.wd||h.menu)return;const R=hubRoom();const camx=clamp(h.x-W/2,0,Math.max(0,R.w-W));
  coopTag(h.x-camx,HUB_FLOOR-190,'P'+(COOP.slot+1),COOP_COLS[COOP.slot]||'#fff');
  for(const g of coopHubGhosts())coopTag((g.__hx!=null?g.__hx:g.hub.x)-camx,HUB_FLOOR-190,'P'+(g.coopSlot+1),COOP_COLS[g.coopSlot]);};}
// a friend in the hub is someone else from the next mission's party
{const _eh=enterHub;enterHub=function(){const r=_eh.apply(this,arguments);if(COOP.role==='guest'&&G.hub){try{const ch=CHAPTERS[Math.min(G.hub.next|0,CHAPTERS.length-1)];const party=partyOf(ch).map(m=>m.ch).filter(c=>c!==G.hub.lead);if(party.length)G.hub.lead=party[(COOP.slot-1)%party.length];}catch(e){}}return r;};}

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
 pcText('Play with friends online. Everyone plays on their own game; the host is the server.',X+28,Y+66,14,'#aab','left','400');
 const ff=coopFF();
 if(COOP.role==='host'){pcText('Room code',X+28,Y+112,14,'#aab');pcText(COOP.code.split('').join(' '),X+28,Y+156,48,'#7ac0ff','left','800');
  pcText(COOP.err||COOP.status,X+28,Y+200,14,COOP.err?'#ff8a8a':'#8f8','left','600');
  for(let s=0;s<COOP.max;s++){const y=Y+240+s*48,cp=COOP.players.find(p=>p.slot===s);pcRect(X+28,y,420,40,'#1f1f2a');
   pcText('P'+(s+1),X+48,y+20,16,COOP_COLS[s],'left','800');pcText(s===0?'You (host)':cp?'Connected':'Waiting...',X+100,y+20,14,s===0||cp?'#fff':'#777','left','600');}
  if(COOP.max>=4)pcText('4 players needs a fast connection. If it lags, play with 2.',X+28,Y+240+COOP.max*48+10,13,'#ffd23a','left','600');
  pcButton(X+28,Y+Hd-70,220,40,'Friendly fire: '+(ff?'On':'Off'),()=>{G.save.set.coopFF=ff?'off':'on';saveGame();});
  pcButton(X+Wd-220,Y+Hd-70,190,40,'End co-op',()=>{coopLeave();},{bold:true});}
 else if(COOP.role==='guest'){pcText(COOP.err||COOP.status||'Connecting...',X+28,Y+140,18,COOP.err?'#ff8a8a':'#8f8','left','600');
  if(coopGuest())pcText('Close the computer. You follow the host into missions.',X+28,Y+172,14,'#c4c4d4','left','400');
  pcButton(X+28,Y+210,160,40,coopGuest()?'Leave co-op':'Cancel',()=>{coopLeave();});}
 else if(COOP.joinMode){pcText('Type the room code, then press Enter',X+28,Y+112,14,'#aab');pcRect(X+28,Y+130,340,70,'#0e0e14','#7ac0ff',2);
  pcText((COOP.typed||'')+((COOP.blink=(COOP.blink||0)+1)%60<30?'_':''),X+48,Y+166,40,'#fff','left','800');
  pcButton(X+28,Y+220,150,40,'Join',()=>coopJoin(COOP.typed),{bold:true});pcButton(X+190,Y+220,150,40,'Back',()=>{COOP.joinMode=false;});
  if(COOP.err)pcText(COOP.err,X+28,Y+290,14,'#ff8a8a','left','600');}
 else{pcText('ONLINE',X+28,Y+98,12,'#7ac0ff','left','800');
  pcButton(X+28,Y+110,200,48,'Host — 2',()=>coopHost(2),{bold:true,size:16});pcButton(X+238,Y+110,200,48,'Host — 3',()=>coopHost(3),{bold:true,size:16});pcButton(X+448,Y+110,200,48,'Host — 4',()=>coopHost(4),{bold:true,size:16});
  pcText('3 or 4 players can lag on slow internet.',X+664,Y+134,13,'#ffd23a','left','600');
  pcButton(X+28,Y+168,300,48,'Join with a code',()=>{COOP.joinMode=true;COOP.typed='';COOP.err='';},{bold:true,size:16});
  pcButton(X+28,Y+226,300,40,'Friendly fire: '+(ff?'On':'Off'),()=>{G.save.set.coopFF=ff?'off':'on';saveGame();});
  if(typeof pcDrawInkSyncButtons==='function')pcDrawInkSyncButtons(X,Y,Wd,Hd);
  if(COOP.err)pcText(COOP.err,X+28,Y+384,14,'#ff8a8a','left','600');
  const ls=['• Everyone plays on their own screen with their own HUD. The host runs the enemies.','• Tag only swaps to a character nobody else is playing. Bosses have 1.5x health.',
   '• Fell? A partner stands on you and HOLDS Heal (uses all their ink): you come back with 3 health.','• Or they press Up to carry you on their back, or you come back at the next checkpoint.','• B key / Back button: switch between your own camera and one that fits everyone.'];
  ls.forEach((s,i)=>pcText(s,X+28,Y+Hd-150+i*24,13,'#c4c4d4','left','400'));}}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>s.coopFF==='on'?'On':'Off';
  const cyc=()=>{s.coopFF=s.coopFF==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Co-op friendly fire',label:'Co-op friendly fire: '+v(),value:v(),adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Co-op friendly fire']="On: in online co-op, players' attacks can hurt each other (1 damage a hit), both ways. Off: they can't. The host's setting is used.";
  return out;};}

// floating damage numbers (co-op)
const COOP_NUMS=[];
function coopNum(x,y,n,col,hurt){if(!isFinite(x)||!isFinite(y))return;COOP_NUMS.push({x:x+rand(-8,8),y,n:(hurt?'-':'')+(Math.round(n*10)/10),col,t:0,hurt:!!hurt});if(COOP_NUMS.length>40)COOP_NUMS.shift();}
{const _dp=drawProjs;drawProjs=function(){const r=_dp.apply(this,arguments);if(!COOP_NUMS.length)return r;ctx.save();
  for(const d of COOP_NUMS){d.t++;const k=d.t/50;const y=d.y-28*Math.sqrt(k);const a=Math.min(1,(1-k)*2.5);if(a<=0)continue;const sz=(d.hurt?30:24)*(d.t<6?1+(6-d.t)*0.08:1);
   ctx.globalAlpha=a;ctx.font=`900 ${sz}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,0.85)';ctx.strokeText(d.n,d.x,y);ctx.fillStyle=d.col;ctx.fillText(d.n,d.x,y);}
  ctx.restore();for(let i=COOP_NUMS.length-1;i>=0;i--)if(COOP_NUMS[i].t>50)COOP_NUMS.splice(i,1);return r;};}

// ---------- ambushes and breakable gates are the host's; everyone gets pulled in ----------
function coopApplyDyn(sn){const L=G.L,p=G.player;if(!L)return;
 if(sn.WV&&L.waves)sn.WV.forEach(([st,i],k)=>{const w=L.waves[k];if(!w)return;
  if(st==='active'&&w.state!=='active'){w.state='active';w.i=i;setWaveWalls(L,w,1);SFX.roar&&SFX.roar();shake(6);G.banner2={text:'AMBUSH!',t:0};}
  if(st==='active'&&p&&!p.down&&(p.cx<w.x0*TILE+30||p.cx>w.x1*TILE-30)){p.x=(w.x0+4)*TILE;p.y=Math.min(p.y,10*TILE);p.vx=p.vy=0;burst(p.cx,p.cy,'#fff',14,6,'spark',3,14);}
  if(st==='done'&&w.state!=='done'){w.state='done';setWaveWalls(L,w,0);if(p)p.ink=9;SFX.bell&&SFX.bell();G.banner2={text:'CLEARED!',t:0};}
  if(st==='active')w.i=i;});
 if(sn.GB&&L.gates)sn.GB.forEach((b,k)=>{const g=L.gates[k];if(b&&g&&!g.broken){g.broken=true;for(let r=0;r<g.top;r++)L.grid[r][g.c]=0;SFX.heavy&&SFX.heavy();}});}
{const _ud=updDyn;updDyn=function(){const L=G.L;if(!L||!coopActive())return _ud.apply(this,arguments);
  if(COOP.role==='guest'){const wv=L.waves;L.waves=[];try{return _ud.apply(this,arguments);}finally{L.waves=wv;}}
  // host: run it for each player too, so anyone can start an ambush or break a gate
  const r=_ud.apply(this,arguments);const gp=G.player;
  for(const g of coopGhostsHere()){if(!coopUp(g))continue;G.player=g;const ink=g.ink;try{_ud.apply(this,arguments);}catch(e){}finally{G.player=gp;g.ink=ink;}}
  // a new ambush pulls the host in too
  if(L.waves)for(const w of L.waves){if(w.state==='active'&&gp&&!gp.down&&(gp.cx<w.x0*TILE+30||gp.cx>w.x1*TILE-30)){gp.x=(w.x0+4)*TILE;gp.y=Math.min(gp.y,10*TILE);gp.vx=gp.vy=0;}}
  return r;};}

// ---------- beating a chapter together counts for everyone who hasn't beaten it ----------
{const _cd=chapterDone;chapterDone=function(ci){const i=ci==null?G.chIdx:ci;if(COOP.role==='host'&&COOP.players.length)coopBroadcast({t:'beat',ci:i});return _cd.apply(this,arguments);};}
function coopGuestBeat(i){try{const k=saveKey(CUR_MODE);const disk=JSON.parse(localStorage.getItem(k)||'null');if(!disk||!disk.unlocked)return;
  const before=disk.unlocked|0;disk.unlocked=Math.max(disk.unlocked,Math.min(NCH,i+2));if(i===NCH-1)disk.beaten=true;disk.coopBeat=(disk.coopBeat|0)+1;
  localStorage.setItem(k,JSON.stringify(disk));const b=JSON.parse(localStorage.getItem(COOP_BAK)||'null');if(b&&b.mode===CUR_MODE){const bs=JSON.parse(b.save||'null');if(bs){bs.unlocked=Math.max(bs.unlocked|0,disk.unlocked);if(disk.beaten)bs.beaten=true;b.save=JSON.stringify(bs);localStorage.setItem(COOP_BAK,JSON.stringify(b));}}
  if(disk.unlocked>before)toast('Chapter beaten with the host: it counts for your save too!','#8f8');}catch(e){}}
// ---------- camera: your own, or one that fits everyone (B key / Back-View button on a pad) ----------
function coopShareCam(cam0){const all=coopAll();if(all.length<2)return;const c=G.cam,L=G.L;if(!L)return;const xs=all.map(q=>q.cx);const mn=Math.min(...xs),mx=Math.max(...xs),span=mx-mn;
 const ZMIN=0.62;const fitZ=clamp((W-280)/Math.max(1,span),ZMIN,1);c.__cz=lerp(c.__cz||1,fitZ,0.08);c.z=Math.min(c.z,c.__cz);
 if(!G.bossStarted){const z=c.z||1,mid=(mn+mx)/2,Lw=L.w*TILE;const lo=W/(2*z)-W/2,hi=Lw-W/(2*z)-W/2;const tx=clamp(mid-W/2,Math.min(lo,hi),Math.max(lo,hi));c.x=cam0+(tx-cam0)*0.12;}}
addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&coopActive()&&G.state==='play')coopToggleCam();});
function coopToggleCam(){COOP.shareCam=!COOP.shareCam;toast(COOP.shareCam?'Shared camera: fits everyone':'Your own camera','#7ac0ff');SFX.select&&SFX.select();}
{const _pi=pollInput;pollInput=function(){_pi.apply(this,arguments);if(!coopActive()||G.state!=='play')return;let b=false;try{for(const pd of navigator.getGamepads?navigator.getGamepads():[])if(pd&&pd.buttons[8]&&pd.buttons[8].pressed)b=true;}catch(e){}
  if(b&&!COOP.camPad)coopToggleCam();COOP.camPad=b;};}
