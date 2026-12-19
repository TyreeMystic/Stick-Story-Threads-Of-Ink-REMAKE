// ---------- v39.0: online extras ----------
// • Everyone gets told when a player joins or leaves (also when someone's connection drops: 8 s with nothing heard).
// • Ping: Settings → Gameplay → Show ping shows your ping to the host (the host sees each player's) during online play.
// • When everyone else has left, the host goes straight back to single player.
// • Pause menu (and the house menu) has "Leave co-op" while you're online.
function onlineAny(){return (typeof COOP!=='undefined'&&COOP.role)||(typeof ISY!=='undefined'&&ISY.role);}
function pingOn(){return (G.save.set.showPing||'on')==='on';}
// ---- normal online: join / leave messages, pings, dropped connections ----
{const _m=coopOnMsg;coopOnMsg=function(from,d){
  if(COOP.role==='host'&&from>0){const cp=COOP.players.find(p=>p.slot===from);if(cp)cp.lastRx=performance.now();}
  if(COOP.role==='guest')COOP.lastRx=performance.now();
  if(d&&d.t==='ping'){const m={t:'pong',ts:d.ts};if(COOP.role==='host'){const cp=COOP.players.find(p=>p.slot===from);if(cp)coopSend(cp.conn,m);}else coopToHost(m);return;}
  if(d&&d.t==='pong'){const ms=performance.now()-d.ts;if(COOP.role==='host'){const cp=COOP.players.find(p=>p.slot===from);if(cp)cp.ping=ms;}else COOP.ping=ms;return;}
  if(d&&d.t==='gone'&&COOP.role==='guest'&&d.slot!==COOP.slot)toast('P'+(d.slot+1)+' left co-op','#aaa');
  if(d&&d.t==='joined'&&COOP.role==='guest'&&d.slot!==COOP.slot)toast('P'+(d.slot+1)+' joined co-op',COOP_COLS[d.slot]||'#fff');
  return _m.apply(this,arguments);};}
{const _oc=coopOnConn;coopOnConn=function(conn){_oc.apply(this,arguments);if(conn.label==='fast')return;conn.on('open',()=>setTimeout(()=>{const cp=COOP.players.find(p=>p.conn===conn);if(cp){cp.lastRx=performance.now();coopBroadcast({t:'joined',slot:cp.slot},cp.slot);}},100));};}
// last one left -> single player
{const _cd=coopDrop;coopDrop=function(cp){const had=COOP.players.length;_cd.apply(this,arguments);if(COOP.role==='host'&&had>0&&!COOP.players.length){if(cp&&cp.left){coopLeave();toast('Everyone left: back to single player','#7ac0ff');}else{COOP.soloAt=performance.now()+30000;toast(cp.name+' lost connection: waiting 30 s for them to come back','#ffd23a');}}else if(cp&&!cp.left&&COOP.role==='host')toast(cp.name+' lost connection: their spot is kept for a minute','#ffd23a');};}
{const _id=isyDrop;isyDrop=function(cp){const had=ISY.players.length;_id.apply(this,arguments);if(ISY.role==='host'&&had>0&&!ISY.players.length){isyLeave();toast('Everyone left: back to single player','#c58aff');}};}
// pings every second; a connection silent for 8 s counts as gone
{const _pi=pollInput;pollInput=function(){_pi.apply(this,arguments);const now=performance.now();
  if(now>=(COOP.nextPing||0)){COOP.nextPing=now+1000;if(COOP.role==='host')for(const cp of COOP.players)coopSend(cp.conn,{t:'ping',ts:now});else if(coopGuest())coopToHost({t:'ping',ts:now});
   if(ISY.role==='host')for(const cp of ISY.players){try{cp.conn.send({t:'ping',ts:now});}catch(e){}}else if(ISY.role==='guest'&&ISY.conn&&ISY.conn.open){try{ISY.conn.send({t:'ping',ts:now});}catch(e){}}}
  if(COOP.role==='host')for(const cp of COOP.players.slice()){if(cp.lastRx&&now-cp.lastRx>8000){try{cp.conn.close();}catch(e){}coopDrop(cp);}}
  if(COOP.role==='guest'&&COOP.relOpen&&COOP.lastRx&&now-COOP.lastRx>8000){COOP.lastRx=0;coopReconnect();}
  if(COOP.role==='guest')coopReconTick();
  if(COOP.role==='host'&&COOP.soloAt&&!COOP.players.length&&now>COOP.soloAt){COOP.soloAt=0;coopLeave();toast('Nobody came back: single player','#7ac0ff');}if(COOP.players.length)COOP.soloAt=0;
  if(ISY.role==='host')for(const cp of ISY.players.slice()){if(cp.lastRx&&now-cp.lastRx>8000){try{cp.conn.close();}catch(e){}isyDrop(cp);}}
  if(ISY.role==='guest'&&ISY.lastRx&&now-ISY.lastRx>8000){ISY.lastRx=0;isyGuestEnd('Lost the host.');}};}
// ---- ping on screen ----
function pingCol(ms){return ms<80?'#8f8':ms<160?'#ffd23a':'#ff6a5a';}
{const _d=draw;draw=function(){_d.apply(this,arguments);if(!onlineAny()||!pingOn())return;let parts=[];
  if(COOP.role==='host')parts=COOP.players.map(cp=>['P'+(cp.slot+1),cp.ping]);else if(COOP.role==='guest')parts=[['Ping',COOP.ping]];
  if(ISY.role==='host')parts=ISY.players.map(cp=>['P'+(cp.slot+1),cp.ping]);else if(ISY.role==='guest')parts=[['Ping',ISY.ping]];
  if(!parts.length)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const txt=parts.map(([n,ms])=>n+' '+(ms==null?'…':Math.round(ms)+' ms'));let x=W/2-((txt.length-1)*55);const y=14;
  ctx.font=`800 13px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
  parts.forEach(([n,ms],i)=>{const t=txt[i];const w=ctx.measureText(t).width+16;ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(x-w/2,y-10,w,20);ctx.fillStyle=ms==null?'#aaa':pingCol(ms);ctx.fillText(t,x,y+1);x+=110;});
  ctx.restore();};}
// ---- Leave co-op in the pause menu and the house menu ----
function leaveOnline(){if(COOP.role){const host=COOP.role==='host';coopLeave();toast(host?'Co-op ended: back to single player':'Left co-op','#aaa');}if(ISY.role){isyLeave();toast('Left InkSync','#aaa');}}
function leaveItem(){const host=(COOP.role==='host'||ISY.role==='host');return {label:host?'End co-op (everyone)':'Leave co-op',act:()=>{leaveOnline();if(G.state==='pause')G.state='play';if(G.hub)G.hub.menu=null;}};}
{const _pi=pauseItems;pauseItems=function(){const it=_pi.apply(this,arguments);if(onlineAny()){const i=Math.min(1,it.length);it.splice(i,0,leaveItem());}return it;};}
{const _hm=hubMenuItems;hubMenuItems=function(){const it=_hm.apply(this,arguments);if(onlineAny()){const i=Math.min(1,it.length);it.splice(i,0,leaveItem());}return it;};}
// ---- setting ----
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>pingOn()?'On':'Off';const cyc=()=>{s.showPing=pingOn()?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Show ping',label:'Show ping: '+v(),value:v(),adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Show ping']='On: during online play, your ping to the host shows at the top of the screen (the host sees every player\'s). Green is great, yellow is OK, red is laggy.';
  return out;};}
{const _h=drawHUD;drawHUD=function(){_h.apply(this,arguments);if(!(COOP.role==='guest'&&COOP.recon))return;ctx.save();ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(0,H/2-40,W,80);
  text('Host disconnected — reconnecting…',W/2,H/2-4,26,'#ffd23a','center',FONT,'900');text('Trying for '+Math.max(0,Math.ceil((COOP.recon.until-performance.now())/1000))+' more seconds',W/2,H/2+24,14,'#ddd','center',FONT,'700');ctx.restore();};}
