// ===================== v34.4: BOSS RUSH =====================
// After you finish the game, an ink door appears at the far end of the hall: BOSS RUSH.
// You fight EVERY boss fight in the story, in order, straight into the arena (no levels, no cutscenes).
// It saves after each boss: quit any time (pause → Save & quit) and continue from the next boss later.
// Health carries over from fight to fight, and you get +2 health after each win. If you fall, you retry that boss
// at full health (the run goes on; deaths are counted). The clock only runs while you fight. Best full-run time is kept.
// Settings → Gameplay → "Boss Rush: On / Off".
function brOn(){return (G.save.set.bossRush||'on')!=='off';}
function brUnlocked(){return !!(G.save.beaten||(G.save.charmGive||{}).__rush);}
let BR_LIST=null;
function brList(){if(BR_LIST)return BR_LIST;const out=[];for(let i=0;i<CHAPTERS.length;i++){const ch=CHAPTERS[i];if(ch&&ch.boss&&CH_CUTS[i])out.push(i);}
 out.sort((a,b)=>dispCh(a+1)-dispCh(b+1));return BR_LIST=out;}
function brBossName(i){try{const n=bossInfo?bossInfo(CHAPTERS[i].boss):null;if(n&&n.name)return n.name;}catch(e){}const b=CHAPTERS[i].boss;return (CHARS[b]||{}).name||(CAST[b]||{}).name||b;}
function brFmt(f){const s=f/60,m=Math.floor(s/60);return m+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+String(Math.floor((s%1)*100)).padStart(2,'0');}
// ---- running a rush ----
function brL(){return (G.rush&&G.rush.list)||brList();}
function brLoad(){const R=G.rush,i=brL()[R.k];if(i==null){brFinish();return;}const ch=CHAPTERS[i];
 G.chIdx=i;G.L=buildLevel(ch);G.preSeen=true;G.ending=false;G.bossStarted=false;const A=G.L.arenaX*TILE;G.checkpoint={x:A+240,y:AR.floor};
 try{runReset();}catch(e){}spawnAll();const p=G.player;if(p){p.x=A+240;p.y=AR.floor-p.h;p.facing=1;if(R.hp!=null){p.hp=clamp(R.hp,1,p.maxHp);}if(R.ink!=null)p.ink=R.ink;}
 G.state='play';G.banner={text:brBossName(i),sub:R.list?'REMATCH  ·  Chapter '+dispCh(i+1):'BOSS RUSH  ·  '+(R.k+1)+' / '+brList().length,t:0};R.fightT=0;}
function brStart(cont){const s=G.save;const ret=G.hub?G.hub.next:(s.unlocked|0);
 if(cont&&s.rush&&s.rush.k<brList().length)G.rush=Object.assign({ret},s.rush);else{G.rush={k:0,t:0,deaths:0,hp:null,ink:null,splits:[],ret};s.rush=brSave();}
 G.hub=null;G.fade={t:0,dur:50,mid:brLoad};SFX.select();}
function brSave(){const R=G.rush;return {k:R.k,t:R.t,deaths:R.deaths,hp:R.hp,ink:R.ink,splits:(R.splits||[]).slice()};}
function brWin(){const R=G.rush,p=G.player;if(R.list){const i=R.list[R.k];const tr=G.save.trophy||(G.save.trophy={});const b=CHAPTERS[i].boss;const best=tr[b];if(!best||R.fightT<best)tr[b]=R.fightT;tr.wins=(tr.wins|0)+1;saveGame();G.rushRes={t:0,time:R.fightT||0,deaths:R.deaths,best:!best||R.fightT<best,splits:[],ret:R.ret,rematch:i};G.rush=null;G.state='rushres';AU.play('s_calm');return;}R.splits.push(R.fightT||0);R.k++;R.hp=p?Math.min(p.maxHp,p.hp+2):null;R.ink=p?p.ink:null;
 if(R.k>=brList().length){brFinish();return;}G.save.rush=brSave();saveGame();toast('Saved — next: '+brBossName(brList()[R.k]),'#ffd28a');G.fade={t:0,dur:70,mid:brLoad};}
function brFinish(){const R=G.rush,s=G.save;s.rush=null;s.rushDone=(s.rushDone|0)+1;const best=s.rushBest;const nb=!best||R.t<best.t;if(nb)s.rushBest={t:R.t,deaths:R.deaths};saveGame();
 G.rushRes={t:0,time:R.t,deaths:R.deaths,best:nb,splits:R.splits.slice(),ret:R.ret};G.rush=null;G.state='rushres';AU.play('s_title');}
function brQuit(save){const R=G.rush;if(!R)return;if(save&&!R.list){G.save.rush=brSave();saveGame();}const ret=R.ret;G.rush=null;G.state='hub';enterHub(ret,false);}
// boss down → next boss instead of the chapter ending
{const _cd=chapterDone;chapterDone=function(ci){if(G.rush){brWin();return;}return _cd.apply(this,arguments);};}
// fall → retry this boss at full health
{const _rs=respawn;respawn=function(){if(G.rush){if(G.fade)return;G.rush.deaths++;G.rush.hp=null;G.fade={t:0,dur:50,mid:brLoad};return;}return _rs.apply(this,arguments);};}
// the clock + HUD
{const _u=update;update=function(){const r=_u.apply(this,arguments);const R=G.rush;
  if(R){if(G.state==='play'&&G.bossStarted&&G.boss&&!G.boss.dead&&!G.fade){R.t++;R.fightT=(R.fightT|0)+1;}
   if(['title','chapters','hub','credits'].includes(G.state)&&!G.fade){G.rush=null;}}
  if(G.state==='rushres'){G.rushRes.t++;if(G.rushRes.t>60&&(pressed('confirm')||pressed('attack')||pressed('jump')||takeClick())){const ret=G.rushRes.ret;G.rushRes=null;G.state='hub';enterHub(ret,false);}}
  return r;};}
{const _d=draw;draw=function(){if(G.state==='rushres'){ctx.setTransform(1,0,0,1,0,0);brDrawRes();postFX&&postFX();return;}_d.apply(this,arguments);
  if(G.rush&&(G.state==='play'||G.state==='pause')){ctx.save();ctx.setTransform(1,0,0,1,0,0);const R=G.rush,n=brList().length;
   ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(W/2-150,H-46,300,36);text(R.list?'REMATCH   '+brFmt(R.fightT|0):'BOSS RUSH  '+(R.k+1)+'/'+n+'   '+brFmt(R.t),W/2,H-28,17,'#ffd28a','center',FONT,'900');ctx.restore();}};}
// pause menu in a rush
{const _pi=pauseItems;pauseItems=function(){if(!G.rush)return _pi.apply(this,arguments);
  return [{label:'Resume',act:()=>{G.state='play';}},{label:'Restart this boss',act:()=>{G.state='play';G.rush.deaths++;G.fade={t:0,dur:40,mid:brLoad};}},
   {label:'Settings',act:()=>{G.state='settings';G.menuSel=0;G.from='pause';}},{label:'Save & quit to the house',act:()=>{brQuit(true);}}];};}
function brDrawRes(){const r=G.rushRes;ctx.fillStyle='#07080f';ctx.fillRect(0,0,W,H);const k=Math.min(1,r.t/30);ctx.save();ctx.globalAlpha=k;
 const g=ctx.createRadialGradient(W/2,H*0.35,10,W/2,H*0.35,W*0.6);g.addColorStop(0,'rgba(255,200,90,0.25)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(r.rematch!=null){text('REMATCH WON',W/2,110,52,'#ffd28a','center',FONT,'900');text(brBossName(r.rematch)+'  ·  Chapter '+dispCh(r.rematch+1),W/2,160,20,'#ccc','center',FONT,'700');}else{text('BOSS RUSH COMPLETE',W/2,110,52,'#ffd28a','center',FONT,'900');text(brList().length+' bosses down',W/2,160,20,'#ccc','center',FONT,'700');}
 text(brFmt(r.time),W/2,250,72,'#fff','center',FONT,'900');text(r.deaths?r.deaths+' fall'+(r.deaths>1?'s':''):'NO FALLS!',W/2,318,22,r.deaths?'#aaa':'#7aff9a','center',FONT,'900');
 if(r.rematch!=null){const bt=(G.save.trophy||{})[CHAPTERS[r.rematch].boss];text(r.best?'NEW BEST TIME!':'Best: '+brFmt(bt||0),W/2,360,22,r.best?'#ffd21a':'#9aa','center',FONT,'900');}else text(r.best?'NEW BEST TIME!':'Best: '+brFmt(G.save.rushBest.t),W/2,360,22,r.best?'#ffd21a':'#9aa','center',FONT,'900');
 // slowest fights
 const L=brList();const sl=(r.rematch!=null?[]:r.splits).map((t,j)=>[t,j]).sort((a,b)=>b[0]-a[0]).slice(0,5);
 sl.forEach(([t,j],n)=>text(brBossName(L[j])+' (Ch. '+dispCh(L[j]+1)+')   '+brFmt(t),W/2,450+n*26,16,'#ddd','center',FONT,'700'));
 if(r.rematch==null)text('Longest fights',W/2,420,16,'#888','center',FONT,'900');if(r.t>60&&Math.floor(G.t/30)%2===0)text('['+keyName('confirm')+'] back home',W/2,H-50,18,'#fff','center',FONT,'900');ctx.restore();}
// ---- the door in the living room ----
// it stands at the far end of the hall (Blue's hideout hall in Part 4): the hall gets a little longer to fit it
function brRoomKey(){const h=G.hub;return h&&hubPartOf(h.next|0)===3?'b_hall':'hall';}
{const _hr=hubRoom;hubRoom=function(){let R=_hr.apply(this,arguments);const h=G.hub;if(!R||!h||!R.doors||h.room!==brRoomKey())return R;const has=R.doors.find(d=>d.rush);
  if(brOn()&&brUnlocked()&&!has){const mx=Math.max(...R.doors.map(d=>d.x));const x=mx+240;R.w=Math.max(R.w||1280,x+200);R.doors.push({x,rush:true,kind:'rush',to:'__rush',label:'Boss Rush'});}
  else if((!brOn()||!brUnlocked())&&has){R.doors.splice(R.doors.indexOf(has),1);}return R;};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(!d.rush)return _dd.apply(this,arguments);const x=d.x,t=G.t;ctx.save();
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,base-90,4,x,base-90,170);g.addColorStop(0,'rgba(255,170,60,'+(0.2+(near?0.12:0))+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-180,base-270,360,280);ctx.restore();
  // a doorway of dripping ink with a swirling inside
  ctx.fillStyle='#050505';ctx.beginPath();ctx.moveTo(x-48,base);ctx.lineTo(x-48,base-140);ctx.quadraticCurveTo(x,base-205,x+48,base-140);ctx.lineTo(x+48,base);ctx.closePath();ctx.fill();
  ctx.save();ctx.clip();for(let i=0;i<5;i++){ctx.strokeStyle=`rgba(255,${150+i*20},60,${0.5-i*0.08})`;ctx.lineWidth=3;ctx.beginPath();for(let a=0;a<12;a+=0.3){const rr=a*4+i*6;ctx.lineTo(x+Math.cos(a+t*0.03+i)*rr,base-90+Math.sin(a+t*0.03+i)*rr*1.2);}ctx.stroke();}ctx.restore();
  for(let i=0;i<6;i++){const dx=x-44+i*17,len=10+((t*0.5+i*37)%40);ctx.fillStyle='#050505';ctx.beginPath();ctx.ellipse(dx,base-150+Math.sin(i)*20+len*0.3,4,len*0.4,0,0,TAU);ctx.fill();}
  stroke('#16110c',4);ctx.beginPath();ctx.moveTo(x-48,base);ctx.lineTo(x-48,base-140);ctx.quadraticCurveTo(x,base-205,x+48,base-140);ctx.lineTo(x+48,base);ctx.stroke();
  // little skull-and-crown sign
  ctx.fillStyle='#2a1a10';ctx.fillRect(x-62,base-208,124,28);stroke('#d4a017',2);ctx.strokeRect(x-62,base-208,124,28);text('BOSS RUSH',x,base-193,15,'#ffd28a','center',FONT,'900');
  if(G.save.rush){text('Boss '+(G.save.rush.k+1)+'/'+brList().length,x,base+18,12,'#ffd28a','center',FONT,'800');}
  if(near){ctx.globalAlpha=0.5+0.3*Math.sin(t*0.2);ctx.fillStyle='#fff';circ(x,base-262,6,true);}ctx.restore();};}
// the menu at the door
function brMenuItems(){const s=G.save,n=brList().length,it=[];
 if(s.rush&&s.rush.k<n)it.push({label:'Continue — boss '+(s.rush.k+1)+' of '+n+'  ('+brBossName(brList()[s.rush.k])+')  '+brFmt(s.rush.t),act:()=>brStart(true)});
 it.push({label:(s.rush?'Start over':'Start')+' — fight all '+n+' bosses',act:()=>{if(s.rush&&!G.hub.rushSure){G.hub.rushSure=true;return;}brStart(false);}});
 it.push({label:'Back',act:()=>{G.hub.rushMenu=null;}});return it;}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.rushMenu){const M=h.rushMenu;M.t++;G.t++;const it=brMenuItems();if(pressed('up'))M.sel=(M.sel-1+it.length)%it.length;if(pressed('down'))M.sel=(M.sel+1)%it.length;
   const ck=takeClick();if(ck&&M.hits){const hi=M.hits.findIndex(r=>ck.x>=r.x&&ck.x<=r.x+r.w&&ck.y>=r.y&&ck.y<=r.y+r.h);if(hi>=0){M.sel=hi;it[hi].act();SFX.select();return;}}
   if(pressed('confirm')||pressed('attack')){it[M.sel].act();SFX.select();return;}if(pressed('back')||pressed('pause')){h.rushMenu=null;h.rushSure=false;}return;}
  if(h&&brOn()&&!h.say&&!h.menu&&!h.pc&&!h.charm&&!(h.fade>0)){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.rush&&(pressed('up')||pressed('confirm')||pressed('attack'))){h.rushMenu={sel:0,t:0};h.rushSure=false;SFX.select();return;}}
  return _uh.apply(this,arguments);};}
{const _dh=drawHub;drawHub=function(){const r=_dh.apply(this,arguments);const h=G.hub;if(h&&h.rushMenu){ctx.save();ctx.setTransform(1,0,0,1,0,0);const M=h.rushMenu,it=brMenuItems(),s=G.save;
   ctx.fillStyle='rgba(5,4,8,0.85)';ctx.fillRect(0,0,W,H);text('BOSS RUSH',W/2,120,58,'#ffd28a','center',FONT,'900');
   text('Every boss in the story, back to back. Saves after each one.',W/2,172,18,'#ccc','center',FONT,'700');
   text('Health carries over (+2 after each win). Fall and you retry that boss. The clock only runs while you fight.',W/2,200,15,'#999','center',FONT,'700');
   text(s.rushBest?'Best time: '+brFmt(s.rushBest.t)+(s.rushBest.deaths?'  ('+s.rushBest.deaths+' falls)':'  (no falls)'):'No full run yet',W/2,240,18,'#ffd21a','center',FONT,'900');
   M.hits=[];it.forEach((o,i)=>{const y=320+i*64,on=i===M.sel;ctx.fillStyle=on?'rgba(255,200,90,0.18)':'rgba(255,255,255,0.05)';ctx.fillRect(W/2-380,y-26,760,52);if(on){stroke('#ffd28a',2);ctx.strokeRect(W/2-380,y-26,760,52);}
    text(i===1&&h.rushSure?'Are you sure? Your saved run will be lost. (press again)':o.label,W/2,y,19,on?'#fff':'#bbb','center',FONT,'900');M.hits.push({x:W/2-380,y:y-26,w:760,h:52});});
   ctx.restore();}return r;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.bossRush=(s.bossRush||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Boss Rush',label:'Boss Rush: '+N[s.bossRush||'on'],value:N[s.bossRush||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Boss Rush']='On: after you finish the game, a Boss Rush door appears in the living room. Off: no door.';
  return out;};}
