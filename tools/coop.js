// ---------- v38.0: online co-op, every player on their own game ----------
// The host's game is the server. Each friend runs their own copy: their own character moves instantly on their screen,
// with their own HUD and camera. Everyone sends their player to the host 30 times a second; the host runs the enemies,
// the boss, enemy shots and traps, and sends them back 20 times a second, with every player's position, so nobody drifts.
// Hits on enemies go to the host to count. Enemy hits on a friend are worked out by the host and sent to that friend.
// Friends follow the host: missions, Boss Rush, cutscenes and the hub. Progress saves to the host only.
// Swapping (Tag) only goes to a character nobody else is playing. Friendly fire (setting) works both ways.
// Fallen partners lie as ink: stand on them and HOLD Heal (uses all your ink, they get 3 health), or press Up to carry
// them on your back (piggyback), or they come back at the next checkpoint anyone reaches. Everyone down = retry.
const COOP={role:null,peer:null,code:'',max:2,players:[],status:'',err:'',conn:null,typed:'',joinMode:false,slot:0,
  ghosts:{},lastSnap:null,lvl:0,lvlSeen:-1,sendT:0,snapT:0,nid:1,hostFF:false,netCall:false,saveBak:null,lastCk:null,allDownT:0};
const COOP_PFX='stickstory-tink-';
const COOP_COLS=['#ffffff','#5ad0ff','#ff8a3a','#8aff6a'];
const COOP_BOSSNID=-7;
function coopHosting(){return COOP.role==='host';}
function coopGuest(){return COOP.role==='guest'&&COOP.conn&&COOP.conn.open;}
function coopActive(){return (COOP.role==='host'&&COOP.players.length>0)||coopGuest();}
function coopFF(){return COOP.role==='guest'?COOP.hostFF:(G.save&&G.save.set&&G.save.set.coopFF==='on');}
function coopLocalPeerClass(){// same-computer test link: behaves like a tiny PeerJS
 const bc=window.COOP_PUMP?{postMessage:m=>{(window.__coopOut=window.__coopOut||[]).push(m);},addEventListener:(t,f)=>{(window.__coopL=window.__coopL||[]).push(f);}}:new BroadcastChannel('stickstory-coop');const peers={};
 window.__coopRecv=ms=>{for(const m of ms)for(const f of window.__coopL||[])f({data:m});};
 class LConn{constructor(me,other){this.me=me;this.peer=other;this.open=false;this.h={};}on(e,f){(this.h[e]=this.h[e]||[]).push(f);}emit(e,a){for(const f of this.h[e]||[])f(a);}send(m){bc.postMessage({to:this.peer,from:this.me,m:JSON.parse(JSON.stringify(m))});}close(){this.open=false;bc.postMessage({to:this.peer,from:this.me,close:1});this.emit('close');}}
 class LPeer{constructor(id){this.id=id||('p'+Math.random().toString(36).slice(2,8));this.h={};this.conns={};peers[this.id]=this;
   bc.addEventListener('message',ev=>{const d=ev.data;if(d.to!==this.id)return;let c=this.conns[d.from];
    if(d.hello&&!c){c=new LConn(this.id,d.from);this.conns[d.from]=c;this.emit('connection',c);c.open=true;bc.postMessage({to:d.from,from:this.id,ok:1});setTimeout(()=>c.emit('open'),0);return;}
    if(d.ok&&c){c.open=true;c.emit('open');return;}if(d.close&&c){c.open=false;c.emit('close');return;}if(c&&d.m)c.emit('data',d.m);});
   setTimeout(()=>this.emit('open',this.id),0);}
  on(e,f){(this.h[e]=this.h[e]||[]).push(f);}emit(e,a){for(const f of this.h[e]||[])f(a);}
  connect(id){const c=new LConn(this.id,id);this.conns[id]=c;bc.postMessage({to:id,from:this.id,hello:1});return c;}destroy(){}reconnect(){}}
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
function coopApply(o,s){for(const k in s){const v=s[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object'&&o[k].constructor===Object)coopApply(o[k],v);else o[k]=v;}}

// ---------- host ----------
function coopHost(max){coopLeave(true);COOP.role='host';COOP.max=max;COOP.code=coopNewCode();COOP.status='Connecting...';COOP.err='';COOP.slot=0;
 coopLoadPeer(()=>{if(COOP.role!=='host')return;const pr=new Peer(COOP_PFX+COOP.code);COOP.peer=pr;
  pr.on('open',()=>{COOP.status='Waiting for players';});
  pr.on('error',e=>{if(e&&e.type==='unavailable-id'){try{pr.destroy();}catch(_){}COOP.peer=null;coopHost(max);return;}COOP.err='Co-op error: '+(e&&e.type||e);});
  pr.on('disconnected',()=>{try{pr.reconnect();}catch(_){}});
  pr.on('connection',conn=>coopOnConn(conn));});}
function coopFreeSlot(){for(let s=1;s<COOP.max;s++)if(!COOP.players.some(p=>p.slot===s))return s;return -1;}
function coopOnConn(conn){conn.on('open',()=>{const slot=coopFreeSlot();
  if(slot<0){coopSend(conn,{t:'full'});setTimeout(()=>conn.close(),500);return;}
  const cp={conn,slot,name:'P'+(slot+1),st:null};COOP.players.push(cp);
  coopSend(conn,{t:'hi',slot,max:COOP.max});toast(cp.name+' joined co-op',COOP_COLS[slot]);SFX.bell&&SFX.bell();
  conn.on('data',d=>{if(d)coopOnMsg(slot,d);});conn.on('close',()=>coopDrop(cp));conn.on('error',()=>coopDrop(cp));});}
function coopDrop(cp){const i=COOP.players.indexOf(cp);if(i<0)return;COOP.players.splice(i,1);delete COOP.ghosts[cp.slot];toast(cp.name+' left co-op','#aaa');coopBroadcast({t:'gone',slot:cp.slot});}

// ---------- guest ----------
function coopJoin(code){coopLeave(true);code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<4){COOP.err='Type the room code first.';return;}
 COOP.role='guest';COOP.code=code;COOP.status='Connecting...';COOP.err='';
 coopLoadPeer(()=>{if(COOP.role!=='guest')return;const pr=new Peer();COOP.peer=pr;
  pr.on('error',e=>{coopGuestEnd((e&&e.type==='peer-unavailable')?'No room with that code.':'Co-op error: '+(e&&e.type||e));});
  pr.on('open',()=>{const conn=pr.connect(COOP_PFX+code,{reliable:true,serialization:'json'});COOP.conn=conn;
   conn.on('open',()=>{COOP.status='Joined!';COOP.saveBak=JSON.stringify(G.save);});
   conn.on('data',d=>{if(d)coopOnMsg(-1,d);});
   conn.on('close',()=>coopGuestEnd('Lost the host.'));});});}
function coopGuestEnd(msg){if(COOP.role!=='guest')return;coopLeave(true);if(msg){COOP.err=msg;toast(msg,'#ff8a8a');}}
function coopLeave(quiet){const wasGuest=COOP.role==='guest'&&COOP.saveBak;
 if(COOP.role==='host')for(const cp of COOP.players){coopSend(cp.conn,{t:'bye'});setTimeout(()=>{try{cp.conn.close();}catch(e){}},200);}
 COOP.players=[];try{COOP.conn&&COOP.conn.close();}catch(e){}const pr=COOP.peer;if(pr)setTimeout(()=>{try{pr.destroy();}catch(e){}},300);
 const bak=COOP.saveBak;Object.assign(COOP,{role:null,peer:null,conn:null,status:'',ghosts:{},lastSnap:null,lvlSeen:-1,saveBak:null});
 if(wasGuest){// put the guest's own save back (keep their settings)
  try{const set=G.save.set;G.save=JSON.parse(bak);G.save.set=set;}catch(e){}saveGame();
  if(G.state==='play'||G.state==='cut'||G.state==='pause'||G.state==='results'){G.cut=null;G.state='title';G.menuSel=0;}}}
// the guest's progress isn't saved during co-op (it's the host's game); settings still are
{const _sg=saveGame;saveGame=function(){if(COOP.role==='guest'&&COOP.saveBak){let b;try{b=JSON.parse(COOP.saveBak);b.set=G.save.set;COOP.saveBak=JSON.stringify(b);}catch(e){return;}const real=G.save;G.save=b;try{_sg.apply(this,arguments);}finally{G.save=real;}return;}return _sg.apply(this,arguments);};}

// ---------- messages ----------
function coopOnMsg(from,d){const me=G.player;
 if(COOP.role==='host'&&from>0&&d.to!=null&&d.to!==0){const to=d.to;delete d.to;d.from=from;coopTo(to,d);return;}// forward to another friend
 switch(d.t){
  case 'hi':COOP.slot=d.slot;COOP.status='Joined as P'+(d.slot+1);break;
  case 'full':coopGuestEnd('That room is full.');break;
  case 'bye':coopGuestEnd('The host ended co-op.');break;
  case 'gone':delete COOP.ghosts[d.slot];break;
  case 'st':{const cp=COOP.players.find(p=>p.slot===from);if(cp)cp.st=d.s;coopGhostState(from,d.s);break;}
  case 'snap':coopOnSnap(d);break;
  case 'hit':if(COOP.role==='host')coopNetHit(from,d);break;
  case 'hurt':if(me&&!me.down&&!me.dead&&G.state==='play')me.hurt(d.d,d.x,d.hz,d.kb||null);break;
  case 'ff':if(me&&!me.down&&!me.dead&&G.state==='play')me.hurt(1,me.cx-(d.dir||1)*40);break;
  case 'rev':if(me&&me.down)coopRevive(me);break;
  case 'ck':if(me&&me.down)coopRevive(me,d.x,d.y);if(COOP.role==='host'&&from>0)coopBroadcast(d,from);break;
  case 'carry':if(me&&me.down)me.carriedBy=d.on?d.by:null;break;
  case 'kill':if(G.run)G.run.kills=(G.run.kills||0)+1;break;
  case 'alldown':if(me&&me.down){me.down=false;me.carriedBy=null;me.dead=true;me.deadT=3;AU.stop();}break;
  case 'fx':coopOnFx(d.from!=null?d.from:from,d);if(COOP.role==='host'&&from>0)coopBroadcast(Object.assign({},d,{from}),from);break;}}

// ---------- the other players (ghosts) ----------
const COOP_PK=['vx','vy','facing','hp','maxHp','ground','dashT','hurtT','healT','iframes','ph','t','sq','flipT','chargeT','parryT','wallDir','dead','deadT','down','ink','carriedBy'];
function coopGhost(slot,ch){let g=COOP.ghosts[slot];if(!(g instanceof Player)||g.__ch!==ch){const old=g;g=new Player(0,0,[{ch,tools:[]}],5);g.__ch=ch;g.__ghost=slot;g.coopSlot=slot;
  if(old&&old instanceof Player){g.x=old.x;g.y=old.y;g.__seen=old.__seen;}COOP.ghosts[slot]=g;}return g;}
function coopGhostState(slot,s){if(!s)return;
 if(s.mode==='hub'){const g=coopGhost(slot,s.hub.ch);g.hub=s.hub;g.mode='hub';return;}
 const g=coopGhost(slot,s.ch);g.mode='play';g.lvl=s.lvl;
 const tx=s.x,ty=s.y;const far=!g.__seen||Math.abs(g.x-tx)>200||Math.abs(g.y-ty)>200;g.__seen=true;g.__tx=tx;g.__ty=ty;if(far){g.x=tx;g.y=ty;}
 for(const k of COOP_PK)if(s[k]!==undefined)g[k]=s[k];
 g.atk=null;if(s.atk){const X=typeof PMX!=='undefined'&&PMX[g.ch];const m=(X&&X[s.atk.id])||PM[s.atk.id];if(m)g.atk={id:s.atk.id,m,t:s.atk.t,hit:new Set(),charge:0,multi:0};}
 g.power=null;if(s.pw&&TOOLS[s.pw.id])g.power=Object.assign({},s.pw,{tl:TOOLS[s.pw.id],hit:new Set()});
 g.__pr=s.pr||[];}
function coopMyState(){const p=G.player;if(G.state==='hub'&&G.hub){const h=G.hub;return {mode:'hub',hub:{x:Math.round(h.x),room:h.room,facing:h.facing,vx:h.vx,ch:h.lead,ph:h.ph}};}
 if(!p||!(G.state==='play'||G.state==='pause'))return null;
 const s={mode:'play',lvl:COOP.role==='host'?COOP.lvl:COOP.lvlSeen,ch:p.ch,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10};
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
function coopSnap(){const sn={t:'snap',lvl:COOP.lvl,st:G.state,ci:G.chIdx,ff:coopFF()};
 if(G.state==='hub'&&G.hub){sn.hn=G.hub.next;sn.hr=G.hub.room;}
 if(G.rush)sn.rush=JSON.parse(JSON.stringify(G.rush));
 if((G.state==='play'||G.state==='pause')&&G.L){sn.bs=!!G.bossStarted;
  sn.en=G.enemies.filter(e=>!e.dead).map(e=>{const s=coopSer(e,0);s.__nid=coopNid(e);if(e.__mk)s.__mk=e.__mk;return s;});
  const b=G.boss;if(b){b.__nid=COOP_BOSSNID;sn.b=coopSer(b,0);if(b.members)sn.bm=b.members.map(m=>coopSer(m,0));}
  sn.pr=G.projs.filter(o=>o.owner!=='p'&&!o.dead).slice(0,60).map(o=>coopSer(o,1));
  sn.hz=G.hazards.filter(h=>h.owner!=='p').slice(0,40).map(h=>coopSer(h,1));}
 sn.P={0:coopMyState()};for(const cp of COOP.players)if(cp.st)sn.P[cp.slot]=cp.st;
 return sn;}
{const _sc=startChapter;startChapter=function(){if(COOP.role==='guest'&&COOP.conn&&!COOP.netCall){toast('Only the host can start missions in co-op','#ffd23a');return;}if(COOP.role==='host')COOP.lvl++;return _sc.apply(this,arguments);};}
{const _bl=brLoad;brLoad=function(){if(COOP.role==='guest'&&COOP.conn&&!COOP.netCall){toast('Only the host can start Boss Rush in co-op','#ffd23a');return;}if(COOP.role==='host')COOP.lvl++;return _bl.apply(this,arguments);};}

// ---------- guest: follow the host and mirror the world ----------
function coopOnSnap(sn){if(COOP.role!=='guest')return;COOP.lastSnap=sn;COOP.hostFF=!!sn.ff;
 for(const k in sn.P){const sl=+k;if(sl===COOP.slot)continue;coopGhostState(sl,sn.P[k]);}
 for(const k in COOP.ghosts)if(!(k in sn.P))delete COOP.ghosts[k];
 // follow the host to the hub / a mission
 if(sn.st==='hub'&&G.state!=='hub'&&G.state!=='results'){G.cut=null;enterHub(sn.hn|0,false);G.state='hub';COOP.lvlSeen=-1;}
 if(sn.st==='hub'&&G.state==='hub'&&G.hub&&sn.hr&&G.hub.room!==sn.hr&&!G.hub.pc&&!G.hub.menu&&!G.hub.fade){G.hub.room=sn.hr;G.hub.x=clamp(G.hub.x,60,hubRoom().w-60);}
 if((sn.st==='play'||sn.st==='cut'||sn.st==='pause')&&sn.lvl!==COOP.lvlSeen&&G.state!=='results'){COOP.lvlSeen=sn.lvl;COOP.netCall=true;
  try{if(G.hub)G.hub.pc=null;G.cut=null;if(sn.rush){G.rush=sn.rush;brLoad();}else startChapter(sn.ci);}catch(e){console.error(e);}finally{COOP.netCall=false;}return;}
 if(!(G.state==='play'||G.state==='pause')||!G.L||G.chIdx!==sn.ci||!sn.en)return;
 // enemies
 const have={};for(const e of G.enemies)if(e.__nid)have[e.__nid]=e;const keep=[];
 for(const s of sn.en){let e=have[s.__nid];if(!e){if(!s.__mk)continue;try{e=makeEnemy(s.__mk.o,G.L.theme);}catch(_){continue;}if(!e)continue;e.__rep=true;e.__nid=s.__nid;e.x=s.x;e.y=s.y;}
  const tx=s.x,ty=s.y;delete s.x;delete s.y;delete s.__mk;coopApply(e,s);e.__rep=true;e.__tx=tx;e.__ty=ty;if(Math.abs(e.x-tx)>160||Math.abs(e.y-ty)>160){e.x=tx;e.y=ty;}keep.push(e);}
 G.enemies=keep;
 // boss
 if(sn.b&&G.boss){const b=G.boss;b.__rep=true;b.__nid=COOP_BOSSNID;const tx=sn.b.x,ty=sn.b.y;delete sn.b.x;delete sn.b.y;delete sn.b.__nid;coopApply(b,sn.b);b.__tx=tx;b.__ty=ty;if(!b.__seen||Math.abs(b.x-tx)>200){b.x=tx;b.y=ty;b.__seen=true;}
  if(sn.bm&&b.members)sn.bm.forEach((m,i)=>{const r=b.members[i];if(!r)return;r.__rep=true;r.__nid='m'+i;const mx=m.x,my=m.y;delete m.x;delete m.y;coopApply(r,m);r.__tx=mx;r.__ty=my;if(Math.abs(r.x-mx)>160){r.x=mx;r.y=my;}});}
 // the boss fight starts for everyone when it starts for the host
 COOP.hostBoss=!!sn.bs;if(sn.bs&&!G.bossStarted&&G.L.arenaX){const A=G.L.arenaX*TILE;const p=G.player;if(p&&p.x<A+170){p.x=A+240;p.y=Math.min(p.y,11*TILE-p.h);p.vx=p.vy=0;}}
 // enemy shots and traps (your own stay yours)
 const mine=G.projs.filter(o=>o.owner==='p'&&!o.__net);G.projs=mine.concat((sn.pr||[]).map(o=>Object.assign(o,{hit:new Set(),__net:true})));
 const myH=G.hazards.filter(h=>h.owner==='p');G.hazards=myH.concat((sn.hz||[]).map(h=>Object.assign(h,{hit:new Set(),__net:true})));}
// a friend's copy: enemies don't think for themselves, they glide to where the host says.
// the host's copy: enemies chase the nearest player, and kills count for whoever landed the last hit
function coopTarget(e){let best=null,bd=1e9;for(const q of coopAll()){if(!coopUp(q))continue;const d=Math.abs(q.cx-(e.cx||e.x||0))+Math.abs(q.cy-(e.cy||e.y||0))*0.5;if(d<bd){bd=d;best=q;}}return best;}
function coopWrapUpd(C){if(!C||!C.prototype||!Object.prototype.hasOwnProperty.call(C.prototype,'update'))return;const _u=C.prototype.update;
 C.prototype.update=function(){
  if(this.__rep&&COOP.role==='guest'){if(this.__tx!=null){this.x+=(this.__tx-this.x)*0.35;this.y+=(this.__ty-this.y)*0.35;}if(typeof this.t==='number')this.t++;if(this.flash>0)this.flash--;return;}
  if(COOP.role!=='host'||!COOP.players.length)return _u.apply(this,arguments);
  const t=coopTarget(this);const k0=G.run?G.run.kills:0;const gp=G.player;if(t&&t!==gp)G.player=t;let r;try{r=_u.apply(this,arguments);}finally{G.player=gp;}
  if(G.run&&G.run.kills>k0&&this.__lastBy>0){G.run.kills=k0;coopTo(this.__lastBy,{t:'kill'});}return r;};}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])coopWrapUpd(C);
// a friend hitting a mirrored enemy: show the hit, tell the host
function coopRepHit(self,kind,args){if(self.__nid==null)return true;const a=JSON.parse(JSON.stringify(args,(k,v)=>(v instanceof Set||(v&&typeof v==='object'&&v.constructor!==Object&&!Array.isArray(v)))?undefined:v));
 coopToHost({t:'hit',nid:self.__nid,kind,args:a});self.flash=Math.max(self.flash||0,6);return true;}
function coopWrapHit(C){if(!C||!C.prototype)return;for(const fn of ['takeHit','hurt']){if(!Object.prototype.hasOwnProperty.call(C.prototype,fn))continue;const _f=C.prototype[fn];
  C.prototype[fn]=function(){if(this.__rep&&COOP.role==='guest')return coopRepHit(this,fn,[...arguments]);if(COOP.role==='host'&&!COOP.inNet)this.__lastBy=0;return _f.apply(this,arguments);};}}
for(const C of [Fighter,Flyer,Boss,Red,Purple,Navy,Static,Magenta,Black,Blanks,Green,Eraser,BossX])coopWrapHit(C);
// host: put a friend's hit on the real enemy
function coopNetHit(from,d){let e=null;
 if(typeof d.nid==='string'&&d.nid[0]==='m'&&G.boss&&G.boss.members)e=G.boss.members[+d.nid.slice(1)];
 else if(d.nid===COOP_BOSSNID)e=G.boss;else e=G.enemies.find(x=>x.__nid===d.nid);
 if(!e||e.dead)return;const g=COOP.ghosts[from];const gp=G.player;if(g instanceof Player)G.player=g;
 COOP.inNet=true;try{e.__lastBy=from;const f=e[d.kind];if(typeof f==='function')f.apply(e,d.args||[]);}catch(err){console.error(err);}finally{G.player=gp;COOP.inNet=false;}}
// enemies hitting a friend (on the host) -> tell that friend; your own fall -> lie down if a partner is still up
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d,fromX,haz,kb){
  if(this.__ghost!=null){if(COOP.role!=='host'||this.iframes>0||this.down||this.dead)return false;this.iframes=40;coopTo(this.__ghost,{t:'hurt',d,x:fromX,hz:!!haz,kb:kb||null});return true;}
  if(this!==G.player||!coopActive())return _h.apply(this,arguments);
  const st=AU.stop,sm=G.slowmo;let r;try{AU.stop=()=>{};r=_h.apply(this,arguments);}finally{AU.stop=st;}
  if(this.dead&&!this.down){if(coopGhostsHere().some(q=>coopUp(q))){this.down=true;this.deadT=3;G.slowmo=sm;G.gameOver=null;this.__carrying=null;}else AU.stop();}
  return r;};}
{const _u=Player.prototype.update;Player.prototype.update=function(){
  if(this.__ghost!=null){if(this.__tx!=null){this.x+=(this.__tx-this.x)*0.4;this.y+=(this.__ty-this.y)*0.4;}return;}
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
  if(G.state==='play'&&G.player){coopLocalHelp();coopFixChar();
   // a friend can't walk into the boss arena before the host starts the fight
   if(COOP.role==='guest'&&!COOP.hostBoss&&G.L&&G.L.arenaX&&!G.bossStarted){const A=G.L.arenaX*TILE;const p=G.player;if(p.x>A+150){p.x=A+150;p.vx=Math.min(0,p.vx);if(!(COOP.waitT>0)){toast('Wait for the host to start the fight','#ffd23a');COOP.waitT=180;}}}
   if(COOP.waitT>0)COOP.waitT--;}
  const r=_up.apply(this,arguments);
  if(G.state!=='play'||!G.player)return r;
  for(const g of coopGhostsHere())try{g.update();}catch(e){}
  coopCheckCk();
  if(COOP.role==='host'){// boss health x1.5
   const b=G.boss;if(b&&!b.__coopHp&&G.bossStarted){b.__coopHp=true;if(b.members)for(const m of b.members){m.hp*=1.5;m.maxHp=(m.maxHp||m.hp/1.5)*1.5;}else{b.hp*=1.5;b.maxHp*=1.5;}}
   // everyone down -> retry
   const all=coopAll();if(all.length>1&&all.every(q=>q.down||q.dead)){if(!(COOP.allDownT>0)){COOP.allDownT=240;coopBroadcast({t:'alldown'});coopOnMsg(0,{t:'alldown'});}}if(COOP.allDownT>0)COOP.allDownT--;}
  return r;};}
// network ticks: friends send themselves 30x a second, the host sends the world 20x a second
{const _pi=pollInput;pollInput=function(){_pi.apply(this,arguments);if(!COOP.role)return;
  if(COOP.role==='guest'&&COOP.conn&&COOP.conn.open){if(++COOP.sendT>=2){COOP.sendT=0;const s=coopMyState();if(s)coopToHost({t:'st',s});}}
  if(COOP.role==='host'&&COOP.players.length){if(++COOP.snapT>=3){COOP.snapT=0;coopBroadcast(coopSnap());}}};}

// ---------- drawing the others ----------
function coopTag(x,y,t,col){ctx.save();ctx.font=`900 16px ${FONT}`;const w=ctx.measureText(t).width+14;ctx.fillStyle='rgba(0,0,0,0.65)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-12,w,22,6):ctx.rect(x-w/2,y-12,w,22);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();}
function coopCarrier(q){if(q.carriedBy==null)return null;if(q.carriedBy===COOP.slot)return G.player;const c=COOP.ghosts[q.carriedBy];return c instanceof Player?c:null;}
function coopDrawCarried(q){const c=coopCarrier(q);if(!c)return false;const f=c.facing||1;try{drawStick({x:c.cx-f*19,y:c.y+c.h-24,pose:POSE_PIGGY,facing:f,color:q.color,seed:3});}catch(e){return false;}return true;}
let _coopDrawProjs=null;
function coopDrawEnts(){if(!coopActive()||G.state!=='play')return;const me=G.player;
 for(const g of coopGhostsHere()){const col=COOP_COLS[g.coopSlot]||'#fff';
  if(g.__pr&&g.__pr.length&&_coopDrawProjs){const sv=G.projs;G.projs=g.__pr.map(o=>Object.assign({},o,{hit:new Set()}));COOP.drawingGhostProjs=true;try{_coopDrawProjs();}catch(e){}finally{COOP.drawingGhostProjs=false;G.projs=sv;}}
  if(!(g.down&&coopDrawCarried(g))){ctx.save();try{g.draw();}catch(err){}ctx.restore();}
  const cr=g.down?coopCarrier(g):null;const gx=cr?cr.cx:g.cx,gy=cr?cr.y-30:g.y,gb=cr?cr.y+cr.h-60:g.y+g.h;
  coopTag(gx,gy-28,'P'+(g.coopSlot+1),col);
  if(g.down){const k=(g.__rev||0)/90;ctx.save();stroke('rgba(0,0,0,0.5)',6);ctx.beginPath();ctx.arc(gx,gb-30,22,0,TAU);ctx.stroke();stroke(col,5);ctx.beginPath();ctx.arc(gx,gb-30,22,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();ctx.restore();
   if(me&&coopUp(me)&&(coopNear(me,g)||me.__carrying===g.coopSlot)&&(G.t>>4)%2)text(me.__carrying===g.coopSlot?'HOLD HEAL · UP: PUT DOWN':'HOLD HEAL · UP: CARRY',gx,gb-66,12,'#fff','center',FONT,'900');}}
 if(me)coopTag(me.cx,me.y-28,'P'+(COOP.slot+1),COOP_COLS[COOP.slot]||'#fff');}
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
    g.__hO=g.__hO||{};try{_dca(Object.assign(g.__hO,{ch:w.ch,cx:g.__hx,y:HUB_FLOOR}),rr,w.facing||1,w.vx||0);}catch(e){}}}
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
 else{pcButton(X+28,Y+110,300,52,'Host — 2 players',()=>coopHost(2),{bold:true,size:16});pcButton(X+28,Y+174,300,52,'Host — 4 players',()=>coopHost(4),{bold:true,size:16});
  pcText('4 players can lag on slow internet.',X+346,Y+200,13,'#ffd23a','left','600');
  pcButton(X+28,Y+238,300,52,'Join with a code',()=>{COOP.joinMode=true;COOP.typed='';COOP.err='';},{bold:true,size:16});
  pcButton(X+28,Y+318,300,40,'Friendly fire: '+(ff?'On':'Off'),()=>{G.save.set.coopFF=ff?'off':'on';saveGame();});
  if(COOP.err)pcText(COOP.err,X+28,Y+384,14,'#ff8a8a','left','600');
  const ls=['• Everyone plays on their own screen with their own HUD. The host runs the enemies.','• Tag only swaps to a character nobody else is playing. Bosses have 1.5x health.',
   '• Fell? A partner stands on you and HOLDS Heal (uses all their ink): you come back with 3 health.','• Or they press Up to carry you on their back, or you come back at the next checkpoint.','• Progress saves to the host. Friendly fire hurts both ways.'];
  ls.forEach((s,i)=>pcText(s,X+28,Y+Hd-150+i*24,13,'#c4c4d4','left','400'));}}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>s.coopFF==='on'?'On':'Off';
  const cyc=()=>{s.coopFF=s.coopFF==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Co-op friendly fire',label:'Co-op friendly fire: '+v(),value:v(),adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Co-op friendly fire']="On: in online co-op, players' attacks can hurt each other (1 damage a hit), both ways. Off: they can't. The host's setting is used.";
  return out;};}
