// ---------- v39.2: The Container and Carried work online ----------
// The host's game owns each level's story state and sends it to friends with every update (field CX).
// The Container: host is Guy, the friend is Brown from the start. Brown-only and Guy-only jobs work for whoever has them;
//   things a friend does (key, ladder, laundromat door) are sent to the host. Only Guy fills the "something follows you" meter.
//   A friend waits at the reveal for Guy; going into the laundromat brings everyone in.
// Carried: host is Blue, the friend is Pink, walking. Her ink climbs on its own (faster with enemies near her); lanterns and
//   pockets of light still help. If her light goes out she collapses: Blue carries her (Up) or holds Heal on her.
//   The level ends when both reach the light.
function coopSpecial(){return coopActive()&&(G.chIdx===CONT_I||G.chIdx===CARRY_I);}
function coopPinkSlot(){if(COOP.role==='guest')return COOP.slot;const g=coopGhostsHere()[0];return g?g.coopSlot:null;}
function coopPinkBody(){if(COOP.role==='guest')return G.player;const g=coopGhostsHere().find(q=>q.ch==='pink');return g||null;}
// ---- who plays whom ----
{const X=CHX[CONT_I],_ps=X.prespawn;X.prespawn=function(){const r=_ps.apply(this,arguments);if(COOP.role==='guest'&&coopGuest())CHAPTERS[CONT_I].party=[{ch:'brown',tools:['brownrush','haymaker','groundpound']}];return r;};}
{const X=CHX[CARRY_I],_ps=X.prespawn;X.prespawn=function(){const r=_ps.apply(this,arguments);if(COOP.role==='guest'&&coopGuest())CHAPTERS[CARRY_I].party=[{ch:'pink',tools:['heartshot']}];return r;};}
// in co-op the Container's party for the host never includes Brown (the friend has him)
{const _cp=ctParty;ctParty=function(){const r=_cp.apply(this,arguments);if(COOP.role==='host'&&COOP.players.length)return r.filter(m=>m.ch!=='brown').length?r.filter(m=>m.ch!=='brown'):r;return r;};}

// ---- the host sends the level's state ----
function coopCXOut(){if(G.chIdx===CONT_I)return {k:'ct',act:CT.act,sus:Math.round(CT.sus*1000)/1000,key:!!CT.key,gate:!!(CT.gate&&CT.gate.open),ladder:!!CT.ladder,lock2:!!CT.lock2,lockDone:!!CT.lockDone,ambush:CT.ambush|0,wave:CT.wave|0,done:!!CT.done,said:CT.said};
 if(G.chIdx===CARRY_I)return {k:'cr',pink:Math.round(CR.pink*1000)/1000,blue:Math.round(CR.blue*1000)/1000,flood:!!CR.flood,end:!!CR.end,said:CR.said};return null;}
{const _s=coopSnap;coopSnap=function(){const sn=_s.apply(this,arguments);if(coopSpecial()&&(G.state==='play'||G.state==='pause'))sn.CX=coopCXOut();return sn;};}
// ---- friends apply it ----
function ctApplyGrid(){const L=G.L;if(!L)return;if(CT.gate.open)for(let r=11;r<14;r++)L.grid[r][95]=0;
 if(CT.ladder){let ch=false;for(const [c,r] of [[114,12],[115,10]])if(L.grid[r][c]!==2){L.grid[r][c]=2;ch=true;}if(ch)try{L.canvas=renderGround(L,CHAPTERS[CONT_I]);}catch(e){}}
 if(CT.lock2)for(let r=0;r<14;r++)L.grid[r][108]=0;}
{const _o=coopOnSnap;coopOnSnap=function(sn){const r=_o.apply(this,arguments);const X=sn&&sn.CX;if(!X||!G.L||G.state!=='play')return r;const p=G.player;
  if(X.k==='ct'&&G.chIdx===CONT_I){const was=CT.act;CT.sus=X.sus;CT.key=CT.key||X.key;CT.gate.open=CT.gate.open||X.gate;CT.ladder=CT.ladder||X.ladder;CT.lock2=CT.lock2||X.lock2;CT.lockDone=CT.lockDone||X.lockDone;
   CT.ambush=X.ambush;CT.wave=X.wave;CT.done=CT.done||X.done;Object.assign(CT.said,X.said||{});ctApplyGrid();
   if(X.act>=2&&was<2){CT.act=2;CT.sus=0;G.checkpoint={x:77*TILE,y:14*TILE};if(p){p.x=78*TILE;p.y=13*TILE-p.h;p.vx=p.vy=0;}say2('brown',"Got your back, quick guy.");}
   else if(X.act>=3&&was<3){CT.act=3;G.checkpoint={x:145*TILE,y:14*TILE};if(p){p.x=146*TILE;p.y=13*TILE-p.h;p.vx=p.vy=0;}}
   else if(X.act>CT.act)CT.act=X.act;}
  if(X.k==='cr'&&G.chIdx===CARRY_I){CR.pink=X.pink;CR.blue=X.blue;CR.flood=X.flood;CR.end=CR.end||X.end;Object.assign(CR.said,X.said||{});}
  return r;};}
// ---- friend actions that change the level go to the host ----
{const _m=coopOnMsg;coopOnMsg=function(from,d){if(d&&d.t==='ctx'&&COOP.role==='host'&&G.chIdx===CONT_I&&G.state==='play'){const p=G.player;
   if(d.key)CT.key=true;if(d.ladder&&!CT.ladder){CT.ladder=true;ctApplyGrid();}
   if(d.act>=3&&CT.act<3){CT.act=3;G.checkpoint={x:145*TILE,y:14*TILE};if(p){p.x=146*TILE;p.y=13*TILE-p.h;p.vx=p.vy=0;}}return;}
  if(d&&d.t==='forcedown'){const me=G.player;if(me&&!me.down&&!me.dead){me.iframes=0;me.hurtT=0;me.hurt(99,me.cx);}return;}
  return _m.apply(this,arguments);};}

// ---- The Container: the script runs for each player, but the host's state wins ----
{const X=CHX[CONT_I],_pre=X.pre;X.pre=function(){
  if(!coopActive())return _pre.apply(this,arguments);
  const p=G.player;
  if(COOP.role==='guest'){// a friend never trips Guy's meter, never plays the reveal, never starts the ambush on their own
   if(CT.act===1&&p&&p.cx>65*TILE){p.x=Math.min(p.x,65*TILE);p.vx=Math.min(0,p.vx);if(!(COOP.ctWait>0)){toast('Wait for Guy','#c98a5a');COOP.ctWait=200;}}if(COOP.ctWait>0)COOP.ctWait--;
   const b={key:CT.key,ladder:CT.ladder,act:CT.act,sus:CT.sus,amb:CT.ambush,wave:CT.wave,n:G.enemies.length};CT.caughtT=1;CT.said.reveal=true;
   try{_pre.apply(this,arguments);}finally{CT.caughtT=0;CT.sus=b.sus;}
   if(CT.ambush!==b.amb||CT.wave!==b.wave){CT.ambush=b.amb;CT.wave=b.wave;G.enemies=G.enemies.filter(e=>e.__rep);}// the ambush is the host's
   const out={t:'ctx'};let any=false;if(CT.key&&!b.key){out.key=1;any=true;}if(CT.ladder&&!b.ladder){out.ladder=1;any=true;}if(CT.act>=3&&b.act<3){out.act=3;any=true;}
   if(any)coopToHost(out);return;}
  // host: only Guy fills the meter (the friend is Brown)
  return _pre.apply(this,arguments);};}

// ---- Carried: Pink walks on her own (the friend), Blue protects her ----
{const _cc=crCarrying;crCarrying=function(){if(coopActive()&&G.chIdx===CARRY_I)return false;return _cc.apply(this,arguments);};}
{const _dp=drawPink;drawPink=function(){if(coopActive()&&G.chIdx===CARRY_I)return;return _dp.apply(this,arguments);};}
if(typeof crPinkPos==='function'){const _pp=crPinkPos;crPinkPos=function(){if(coopActive()&&G.chIdx===CARRY_I){const b=coopPinkBody();if(b)return [b.cx,b.y+b.h];}return _pp.apply(this,arguments);};}
{const X=CHX[CARRY_I],_pre=X.pre;X.pre=function(){
  if(!coopActive())return _pre.apply(this,arguments);
  if(COOP.role==='guest')return;// Pink's state comes from the host
  const b=coopPinkBody();if(b){CR.px=b.cx;CR.py=b.y+b.h;}CR.mode='down';CR.last='full';
  const sh=Input.held;Input.held=Object.assign({},sh,{tool:false,cycle:false});
  try{_pre.apply(this,arguments);}finally{Input.held=sh;CR.mode='down';}
  // both have to reach the light
  const p=G.player;if(p&&b&&!CR.end&&p.cx>CR_EXIT&&b.cx>CR_EXIT-60&&!b.down){CR.end=true;const ci=CARRY_I;fadeTo(()=>chapterDone(ci),70);}};}
// her light going out makes her collapse (Blue carries her or holds Heal); Blue collapsing goes down like anyone
{const _cf=crFail;crFail=function(msg){if(!coopActive()||G.chIdx!==CARRY_I)return _cf.apply(this,arguments);
  if(/Pink/.test(msg)){CR.pink=0.9;const sl=coopPinkSlot();if(sl!=null)coopTo(sl,{t:'forcedown'});say2Now('blue','PINK! Stay with me—',90);return;}
  CR.blue=0.6;const p=G.player;if(p&&!p.dead){p.iframes=0;p.hurtT=0;p.hurt(99,p.cx);}};}
// Pink's speed doesn't depend on being carried; Blue isn't slowed by carrying her
{const X=CHX[CARRY_I],_pu=X.pupd;X.pupd=function(p,ph){if(coopActive()){if(ph===0&&p===G.player){p.dashCd=p.ch==='pink'?p.dashCd:999;p.spd=(p.ch==='pink'?0.85:0.92)*(1-0.3*CR.blue);}return;}return _pu.apply(this,arguments);};}

// ---------- the right level, always ----------
// Some chapters take a detour depending on your own save (the ink intro, part intros). A friend now checks they ended up
// on the host's chapter and, if not, loads it directly.
{const _o=coopOnSnap;coopOnSnap=function(sn){const r=_o.apply(this,arguments);
  if(COOP.role==='guest'&&sn&&(sn.st==='play'||sn.st==='pause')&&G.state==='play'&&sn.ci!=null&&G.chIdx!==sn.ci&&!G.cut){
   COOP.fixT=(COOP.fixT|0)+1;if(COOP.fixT>20&&(COOP.fixN|0)<3){COOP.fixT=0;COOP.fixN=(COOP.fixN|0)+1;COOP.netCall=true;
    try{G.save.inkSeen=true;G.inkNext=false;if(sn.rush){G.rush=sn.rush;brLoad();}else startChapter(sn.ci);}catch(e){}finally{COOP.netCall=false;}}}
  else{COOP.fixT=0;if(G.chIdx===sn.ci)COOP.fixN=0;}return r;};}

// ---------- wait for everyone after cutscenes and deaths ----------
// While anyone is still watching a cutscene (or is dead and coming back), the others hold with "Waiting for other players…".
function coopBusy(){return G.state==='cut'||!!G.cut||!!G.gameOver||(G.player&&G.player.dead&&!G.player.down)||G.state==='results';}
{const _ms=coopMyState;coopMyState=function(){const s=_ms.apply(this,arguments);const lv=COOP.role==='host'?COOP.lvl:COOP.lvlSeen;
  if(!s&&coopBusy()&&lv>=0&&G.state!=='hub'&&G.state!=='title')return {mode:'busy',lvl:lv,seq:(COOP.mySeq=(COOP.mySeq||0)+1)};
  if(s&&s.mode==='play'&&coopBusy())s.busy=1;return s;};}
{const _gs=coopGhostState;coopGhostState=function(slot,s,rx){(COOP.busyOf=COOP.busyOf||{})[slot]=!!(s&&(s.mode==='busy'||s.busy))?(s.lvl):null;if(s&&s.mode==='busy')return;return _gs.apply(this,arguments);};}
function coopOthersBusy(){const lv=COOP.role==='host'?COOP.lvl:COOP.lvlSeen;const B=COOP.busyOf||{};
 for(const k in B){if(+k===COOP.slot)continue;if(B[k]!=null&&B[k]===lv)return true;}
 if(COOP.role==='guest'&&COOP.lastSnap&&COOP.lastSnap.lvl===lv&&(COOP.lastSnap.st==='cut'))return true;return false;}
{const _u=updPlay;updPlay=function(){
  if(coopActive()&&G.state==='play'&&G.player&&!coopBusy()&&coopOthersBusy()){COOP.waitT=(COOP.waitT|0)+1;if(COOP.waitT<60*45){COOP.waiting=true;return;}}
  COOP.waitT=0;COOP.waiting=false;return _u.apply(this,arguments);};}
{const _h=drawHUD;drawHUD=function(){_h.apply(this,arguments);if(!COOP.waiting||G.state!=='play')return;ctx.save();ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(0,H/2-40,W,80);
  text('Waiting for other players…',W/2,H/2-4,28,'#fff','center',FONT,'900');text('Someone is still watching a cutscene or coming back',W/2,H/2+24,14,'#bbb','center',FONT,'700');ctx.restore();};}
// the busy slot for whoever left is cleared
{const _m=coopOnMsg;coopOnMsg=function(from,d){if(d&&d.t==='gone'&&COOP.busyOf)delete COOP.busyOf[d.slot];return _m.apply(this,arguments);};}
{const _dr=coopDrop;coopDrop=function(cp){if(COOP.busyOf)delete COOP.busyOf[cp.slot];return _dr.apply(this,arguments);};}
