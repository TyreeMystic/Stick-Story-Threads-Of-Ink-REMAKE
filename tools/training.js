// ===================== v32.0: TRAINING ROOM =====================
// A door upstairs in the house ("TRAINING") opens a dojo floor with practice dummies.
// You can play as ANY character you have played as before: tag-swap cycles through all of them,
// and Pause → "Switch character" picks one directly. Dummies never fight back and get back up after a KO.
// Settings → Gameplay → "Training room: On / Off (original)".
function trOn(){return (G.save.set.training||'on')!=='off';}
const TR_NAMES={yellowS:'Yellow (scarf)',blueF:'Blue (final)',yellowF:'Yellow (final)'};
function trName(id){return TR_NAMES[id]||(CHARS[id]&&CHARS[id].name)||id;}
// ---- who have you played as? remembered with the moves they had ----
function trRecord(ch){if(!ch)return;const P=G.save.played||(G.save.played={});let any=false;
 for(const m of partyOf(ch)){if(!m||!m.ch||!CHARS[m.ch])continue;const old=P[m.ch]||[];const t=(m.tools||[]).slice();
  const merged=old.concat(t.filter(x=>!old.includes(x)));if(!P[m.ch]||merged.length!==old.length){P[m.ch]=merged;any=true;}}
 return any;}
function trBackfill(){const u=G.save.unlocked||1;let any=false;for(let i=0;i<Math.min(NCH,u-1);i++)if(trRecord(CHAPTERS[i]))any=true;
 if(G.save.hubNext)for(let i=0;i<Math.min(NCH,G.save.hubNext);i++)if(trRecord(CHAPTERS[i]))any=true;if(any)try{saveGame();}catch(e){}}
try{trBackfill();}catch(e){}
{const _sa=spawnAll;spawnAll=function(){const r=_sa.apply(this,arguments);try{if(!G.training&&trRecord(CHAPTERS[G.chIdx]))saveGame();}catch(e){}return r;};}
function trRoster(){const P=G.save.played||{};const ids=Object.keys(P).filter(id=>CHARS[id]);if(!ids.length)ids.push('blue');
 return ids.map(id=>({ch:id,tools:(P[id]&&P[id].length?P[id]:['needle']).slice()}));}
// ---- the door ----
function trDoorRoom(){return 'living';}
function trSpot(R){const xs=R.doors.map(d=>d.x);const big=['couch','tv','counter','fridge','shelf','bed','desk','table','piano','bench','tub','workbench'];
 const px=(R.props||[]).filter(o=>big.includes(o[0])).map(o=>o[1]);
 const ok=(x,gap)=>xs.every(d=>Math.abs(d-x)>=150)&&px.every(q=>Math.abs(q-x)>=gap);
 const fr=(R.doors.find(d=>d.front)||{}).x;const order=[];for(let x=160;x<=R.w-160;x+=10)order.push(x);
 if(fr!=null)order.sort((p,q)=>Math.abs(p-fr)-Math.abs(q-fr));                    // as close to the front door as it fits
 for(const gap of [130,90,0])for(const x of order)if(ok(x,gap))return x;return null;}
{const _rr=hubRoom;hubRoom=function(){const R=_rr.apply(this,arguments);const h=G.hub;
  if(!R||!R.doors||!trOn()||!h||h.room!==trDoorRoom()||R.doors.some(d=>d.to==='training'))return R;
  if(R._trX===undefined)R._trX=trSpot(R);if(R._trX==null)return R;
  return Object.assign({},R,{doors:R.doors.concat([{x:R._trX,to:'training',sign:'TRAINING',toX:R._trX}])});};}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&!h.say&&!h.menu&&!(h.fade>0)&&trOn()){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.to==='training'&&(pressed('up')||pressed('confirm')||pressed('attack'))){SFX.select();trStart();return;}}
  return _uh.apply(this,arguments);};}
// ---- the dojo ----
const TR_W=46;
function trChapter(){return {name:'Training Room',theme:'hall',char:'blue',maxHp:9,tools:['needle'],boss:null,w:TR_W,arenaPlats:false,
 spec:[['start',5],['g',0,TR_W,15],['b',TR_W-1,0,1,15],['p',14,11,5],['p',27,11,5],['b',21,13,3,2]]};}
function trDummy(type,col){const L=G.L;const e=makeEnemy({type,x:col*TILE+8,row:15},L.theme);e.dummy=true;e.home=e.x;e.facing=-1;
 const up=e.update;e.update=function(){
  if(this.state==='neutral'||this.state==='move'||this.state==='stun'){this.move=null;this.state='neutral';this.stun=0;this.t++;if(this.flash>0)this.flash--;this.sq=lerp(this.sq,1,0.2);
   this.vy=Math.min(this.vy+0.7,16);this.vx*=0.8;if(Math.abs(this.home-this.x)>8&&this.ground)this.vx+=sign(this.home-this.x)*0.35;moveBody(this);
   const p=G.player;if(p)this.facing=sign(p.cx-this.cx)||this.facing;if(G.t-this.lastHit>150){this.pct=Math.max(0,this.pct-1);this.hp=this.maxHp;}return;}
  return up.call(this);};
 const th=e.takeHit;e.takeHit=function(h){const ok=th.call(this,h);if(ok){TR.dmg+=h.dmg;TR.hits++;TR.lastT=G.t;popText(this.cx+rand(-14,14),this.y-34,String(h.dmg),'#ffe28a',20);}return ok;};
 return e;}
const TR={dmg:0,hits:0,lastT:-999,back:null,respawn:[]};
const TR_SPOTS=[['g',24],['k',33],['g',40]];
function trStart(){const h=G.hub;try{trBackfill();}catch(e){}TR.back={room:h.room,x:h.x,chIdx:G.chIdx};
 G.fade={t:0,dur:40,mid:()=>{
  G.training=true;G.chIdx=G.chIdx||0;const ch=trChapter();G.L=buildLevel(ch);G.L.arenaX=TR_W+40;G.preSeen=true;G.ending=false;
  G.checkpoint={x:G.L.start*TILE,y:G.L.startY};
  const ros=trRoster();const want=G.save.trainAs;G.player=new Player(G.checkpoint.x,G.checkpoint.y,ros,9);
  const wi=ros.findIndex(m=>m.ch===want);if(wi>0)G.player.setChar(wi);else if(wi<0){const li=ros.findIndex(m=>m.ch===h.lead);if(li>0)G.player.setChar(li);}
  if(typeof resetDyn==='function')resetDyn(G.L);
  G.enemies=TR_SPOTS.map(s=>trDummy(s[0],s[1]));TR.respawn=[];G.projs=[];G.hazards=[];G.parts=[];G.slashes=[];G.timers=[];
  G.boss=null;G.bossStarted=false;G.bossCard=null;G.bubble=null;G.slowmo=0;G.hitstop=0;G.gameOver=null;G.combo={n:0,t:0};G.bossChip=1;
  G.cam.x=0;G.cam.z=1;G.cam.zt=1;G.L.checks=[];TR.dmg=0;TR.hits=0;
  G.state='play';G.banner={text:'Training Room',sub:ros.length>1?'Tag-swap or Pause to switch character':'Practice on the dummies',t:0};
  AU.play((G.L.theme&&G.L.theme.song)||'s_calm');}};}
function trLeave(){G.fade={t:0,dur:40,mid:()=>{G.training=false;const b=TR.back||{};G.chIdx=b.chIdx;G.enemies=[];G.boss=null;
  if(G.hub){G.hub.room=b.room||'living';G.hub.x=b.x||400;G.hub.vx=0;G.state='hub';}else G.state='title';AU.play('s_calm');}};G.state='play';}
// dummies come back after a KO; you can't really lose in here
{const _up=updPlay;updPlay=function(){if(!G.training)return _up.apply(this,arguments);
  const p=G.player;if(p){p.hp=Math.max(p.hp,1);if(p.dead){p.dead=false;p.deadT=0;p.hp=p.maxHp;}if(p.y>H+100){p.x=G.checkpoint.x;p.y=G.checkpoint.y-62;p.vx=p.vy=0;}}
  G.gameOver=null;
  for(let k=0;k<G.enemies.length;k++){const e=G.enemies[k];if(e.dead&&!e._re){e._re=G.t+90;}if(e._re&&G.t>=e._re){const s=TR_SPOTS[k%TR_SPOTS.length];const n=trDummy(s[0],s[1]);n.y-=200;G.enemies[k]=n;burst(n.cx,n.cy,'#fff',12,6,'dot',4,14);}}
  if(G.t-TR.lastT>180){TR.dmg=0;TR.hits=0;}
  return _up.apply(this,arguments);};}
// combo / damage counter
{const _dh=drawHUD;drawHUD=function(){const r=_dh.apply(this,arguments);if(!G.training)return r;
  ctx.save();const a=Math.max(0,Math.min(1,1-(G.t-TR.lastT-120)/60));if(TR.hits>0&&a>0){ctx.globalAlpha=a;ctx.fillStyle='rgba(10,10,16,0.7)';ctx.fillRect(W-170,70,146,74);
   text('DAMAGE',W-36,92,15,'#bbb','right',FONT,'900');text(String(TR.dmg),W-36,124,30,'#ffe28a','right',FONT,'900');}
  ctx.globalAlpha=1;const P=G.player;if(P)text(trName(P.ch).toUpperCase(),W-36,H-30,18,'rgba(255,255,255,0.8)','right',FONT,'900');ctx.restore();return r;};}
// pause menu in training: a short list, plus a character picker panel on the right
TR.sel=0;
function trSwitch(i){const p=G.player;if(!p||!p.roster[i])return;if(i!==p.pi){p.setChar(i);flash(p.color,0.25);SFX.tool();ring(p.cx,p.cy,p.color,10,90,18,6);}G.save.trainAs=p.roster[i].ch;saveGame();}
{const _pi=pauseItems;pauseItems=function(){if(!G.training)return _pi.apply(this,arguments);const p=G.player,n=p.roster.length;
  const cyc=d=>{TR.sel=(TR.sel+(d||1)+n)%n;SFX.blip();};
  return [{label:'Resume',act:()=>{G.state='play';}},
   {label:'◀  '+trName(p.roster[TR.sel%n].ch)+'  ▶',adj:cyc,act:()=>{trSwitch(TR.sel%n);G.state='play';}},
   {label:'Reset dummies',act:()=>{G.enemies=TR_SPOTS.map(s=>trDummy(s[0],s[1]));TR.dmg=0;TR.hits=0;G.state='play';}},
   {label:'Settings',act:()=>{G.state='settings';G.menuSel=0;G.from='pause';}},
   {label:'Leave training',act:()=>{trLeave();}}];};}
{const _up=updPlay;updPlay=function(){if(G.training&&G.player&&pressed('pause'))TR.sel=G.player.pi;return _up.apply(this,arguments);};}
{const _dp=drawPause;drawPause=function(){if(!G.training||!G.player)return _dp.apply(this,arguments);const p=G.player,n=p.roster.length,sel=TR.sel%n;
  ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(380,H/2);ctx.rotate(-0.02);ctx.fillStyle='#fbfaf6';ctx.fillRect(-260,-200,520,400);stroke('#111',5);ctx.strokeRect(-260,-200,520,400);ctx.restore();
  brushText('TRAINING',380,190,56,'#111','center',null);menuDraw(pauseItems(),380,270,58,28);
  const X=700,Y=110,PW=500,PH=500;ctx.fillStyle='rgba(0,0,0,0.82)';ctx.fillRect(X,Y,PW,PH);stroke('#fff',3);ctx.strokeRect(X,Y,PW,PH);
  text('CHARACTERS YOU HAVE PLAYED AS',X+20,Y+28,15,'#aaa','left',FONT,'900');
  const cols=6,cw=(PW-40)/cols;p.roster.forEach((m,i)=>{const cx=X+20+cw*(i%cols)+cw/2,cy=Y+80+Math.floor(i/cols)*84;portrait(m.ch,cx,cy,28,i===sel?1:0.55);
   stroke(i===sel?'#fff':i===p.pi?'#888':'#444',i===sel?5:3);circ(cx,cy,28);if(i===p.pi){ctx.fillStyle='#fff';text('NOW',cx,cy+42,11,'#bbb','center',FONT,'900');}});
  const m=p.roster[sel],C=CHARS[m.ch]||{},ty=Y+80+Math.ceil(n/cols)*84+10;stroke('rgba(255,255,255,0.2)',2);line(X+20,ty-20,X+PW-20,ty-20);
  brushText(trName(m.ch),X+24,ty+18,36,C.color||'#fff','left','#000');
  const two=m.tools.length>5;m.tools.slice(0,12).forEach((tid,j)=>{const cx2=two&&j>=Math.ceil(m.tools.length/2)?230:0,jj=two&&cx2?j-Math.ceil(m.tools.length/2):j,yy=ty+62+jj*30,T=(typeof TOOLS!=='undefined'&&TOOLS[tid])||{};ctx.save();ctx.translate(X+40+cx2,yy);try{drawToolIcon(tid,0,0);}catch(e){}ctx.restore();text(T.name||tid,X+66+cx2,yy,two?15:17,T.color||'#ddd','left',FONT,'900');});
  text(sel===p.pi?'Playing as this character':'['+keyName('left')+'/'+keyName('right')+'] choose   ['+keyName('confirm')+'] switch',X+PW-20,Y+PH-22,14,'#999','right',FONT,'700');};}
// remember who you picked with tag-swap too
{const _sc=Player.prototype.setChar;Player.prototype.setChar=function(i){const r=_sc.apply(this,arguments);if(G.training&&this.roster[i]){G.save.trainAs=this.roster[i].ch;TR.sel=i;}return r;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off (original)'};
  const cyc=()=>{s.training=(s.training||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Training room',label:'Training room: '+N[s.training||'on'],value:N[s.training||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Training room']='A door upstairs in the house. Practise on dummies as any character you have played as.';
  return out;};}
