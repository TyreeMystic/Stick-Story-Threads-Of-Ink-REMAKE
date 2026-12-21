// Three optional, hand-built traversal courses. These leave story progress alone.
const ROUTE_COURSES=[
 {name:'Paper Steps',theme:'hall',gold:8,w:48,cache:[39,10],spec:[
  ['start',3],['g',0,12,15],['g',15,25,15],['g',28,48,15],
  ['p',11,13,3],['p',23,12,4],['p',32,12,4],['p',37,10,4],['c',19],['c',32]]},
 {name:'Rooftop Relay',theme:'sky',gold:12,w:62,cache:[42,9],spec:[
  ['start',3],['g',0,10,15],['g',13,21,14],['g',25,34,15],['g',38,48,14],['g',52,62,15],
  ['p',9,12,4],['p',20,11,5],['p',32,12,5],['p',46,11,5],['p',41,9,4],['c',16],['c',41]]},
 {name:'The Folded Path',theme:'sketch',gold:16,w:72,cache:[63,8],spec:[
  ['start',3],['g',0,11,15],['g',15,24,15],['g',28,36,14],['g',40,49,15],['g',54,72,15],
  ['p',9,12,5],['p',22,11,5],['p',34,11,5],['p',46,12,6],['p',57,11,5],
  ['p',61,8,5],['c',18],['c',42],['c',56]]}
];
function routeSpawnDuels(def){
 G.enemies=(def.duels||[]).map(d=>makeEnemy({x:d.x*TILE,row:d.row==null?15:d.row,type:d.type||'b'},G.L.theme));
 G.projs=[];G.hazards=[];
}
function routeReset(){
 const c=G.course,L=G.L;if(!c||!L)return;
 routeSpawnDuels(ROUTE_COURSES[c.id]);
 const ch=CHAPTERS[Math.min(CHAPTERS.length-1,Math.max(0,(G.save.unlocked|0)-1))];
 const roster=partyOf(ch);
 G.player=new Player(L.start*TILE,L.startY,roster,ch.maxHp||6);
 if(G.hub){const k=roster.findIndex(m=>m.ch===G.hub.lead);if(k>=0)G.player.setChar(k);}
 c.ticks=0;c.done=false;c.check=0;c.pulses=0;c.perfect=0;L.checks.forEach(k=>k.on=false);
 G.checkpoint={x:L.start*TILE,y:L.startY};G.gameOver=null;G.fade=null;
 G.cam.x=0;G.cam.z=G.cam.zt=1;G.hitstop=G.slowmo=0;G.state='play';
}
function routeStart(i){
 if(COOP.role){toast('Leave co-op to enter a solo course','#ffbd78');return;}
 const def=ROUTE_COURSES[i];if(!def)return;
 const back={L:G.L,player:G.player,chIdx:G.chIdx,boss:G.boss,bossStarted:G.bossStarted};
 G.course={id:i,back,ticks:0,done:false,check:0};
 G.L=buildLevel({...def,arenaPlats:false});G.boss=null;G.bossStarted=false;
 G.enemies=[];G.projs=[];G.hazards=[];G.parts=[];G.slashes=[];G.timers=[];
 G.hub.menu=null;routeReset();AU.play(G.L.theme.song);
}
function routeLeave(){
 const c=G.course;if(!c)return;
 Object.assign(G,c.back);G.course=null;G.gameOver=null;G.fade=null;
 G.state='hub';G.hub.menu=null;G.menuSel=0;AU.play('s_calm');
}
function routeStep(){
 const c=G.course,L=G.L,p=G.player;
 if(pressed('pause')){G.state='pause';G.menuSel=0;return;}
 if(p.dead||p.y>H-20){
  const k=c.check?L.checks[c.check-1]:null;
  p.x=k?k.x-11:L.start*TILE;p.y=(k?k.y:L.startY)-p.h-2;
  p.vx=p.vy=0;p.dead=false;p.hp=p.maxHp;p.hazT=false;routeSpawnDuels(ROUTE_COURSES[c.id]);G.fade=null;G.gameOver=null;
 }
 p.update();for(const e of G.enemies)if(e&&!e.dead)e.update();updHazards();updProjs();G.enemies=G.enemies.filter(e=>e&&!e.dead);updParts();updSlashes();
 const cache=ROUTE_COURSES[c.id].cache,x=(cache[0]+.5)*TILE,y=cache[1]*TILE;
 if(Math.abs(p.cx-x)<35&&Math.abs(p.y+p.h-y)<65){
  const found=G.save.routeSecrets||(G.save.routeSecrets={});
  if(!found[c.id]){found[c.id]=true;saveGame();SFX.bell&&SFX.bell();
   toast('Hidden page discovered','#f3d49b');ring(x,y-24,'#f3d49b',6,48,18,3);}
 }
 for(let i=0;i<L.checks.length;i++){
  const k=L.checks[i];
  if(i>=c.check&&Math.abs(p.cx-k.x)<42&&Math.abs(p.y+p.h-k.y)<65){
   c.check=i+1;k.on=true;SFX.bell&&SFX.bell();
  }
 }
 c.ticks++;
 if(p.cx>=(L.arenaX-3)*TILE&&!G.enemies.some(e=>!e.dead&&!e.ko)){
  c.done=true;const records=G.save.routeRecords||(G.save.routeRecords={});
  const key=routeRecordKey(c.id);
  if(!records[key]||c.ticks<records[key]){records[key]=c.ticks;saveGame();}
  G.state='pause';G.menuSel=0;SFX.bell&&SFX.bell();return;
 }
 const tx=clamp(p.cx-W/2+p.facing*90,0,L.w*TILE-W);
 G.cam.x+=(tx-G.cam.x)*.1;
}
{const step=updPlay;updPlay=function(){return G.course?routeStep():step.apply(this,arguments);};}
{const pause=pauseItems;pauseItems=function(){
 if(!G.course)return pause.apply(this,arguments);
 const c=G.course,a=[];
 if(!c.done)a.push({label:'Resume',act:()=>{G.state='play';}});
 a.push({label:'Retry course',act:routeReset},{label:'Return to house',act:routeLeave});return a;
};}
{const menu=hubMenuItems;hubMenuItems=function(){
 const a=menu();a.splice(1,0,{label:'Traversal courses',act:()=>{G.hub.menu=null;G.state='routeSelect';G.menuSel=0;}});return a;
};}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='routeSelect')return u.apply(this,arguments);
  G.t++;
  if(pressed('back')||pressed('pause')){G.state='hub';G.menuSel=0;return;}
  menuUpdate(ROUTE_COURSES.map((c,i)=>({label:c.name,act:()=>routeStart(i)})).concat([{label:'Back',act:()=>{G.state='hub';G.menuSel=0;}}]));
 };
 draw=function(){
  if(G.state!=='routeSelect')return d.apply(this,arguments);
  ctx.setTransform(1,0,0,1,0,0);drawTitleScene();ctx.fillStyle='rgba(20,15,27,.86)';ctx.fillRect(0,0,W,H);
  text('TRAVERSAL COURSES',W/2,115,40,'#f3d49b','center',FONT,'900');
  const records=G.save.routeRecords||{};
  const a=ROUTE_COURSES.map((c,i)=>({label:c.name+(records[routeRecordKey(i)]?'   ·   '+(records[routeRecordKey(i)]/60).toFixed(2)+'s':'')+
   (G.save.routeSecrets&&G.save.routeSecrets[i]?'   ◆':'') })).concat([{label:'Back'}]);
  menuDraw(a,W/2,185,49,24,'center');
  const picked=ROUTE_COURSES[G.menuSel];
  text(picked&&picked.gravityFields?'Pale ink currents lift you through the high route. Defeat rivals to open the gate.':'Reach the finish. Defeat any rivals to open the gate; explore high paths for hidden pages.',W/2,590,19,'#d9cadb','center');
 };
}
{const dp=drawPlay;drawPlay=function(){
 const r=dp.apply(this,arguments),c=G.course;if(!c||c.id==='threadways')return r;
 const def=ROUTE_COURSES[c.id];ctx.save();ctx.fillStyle='rgba(24,19,30,.85)';ctx.fillRect(W-280,12,268,78);
 text(def.name,W-26,31,19,'#f3d49b','right',FONT,'900');
 text((c.ticks/60).toFixed(2)+'s   ·   Gold '+def.gold+'s',W-26,55,16,'#fff','right');
 text(G.enemies.some(e=>!e.dead&&!e.ko)?'Rivals remain: '+G.enemies.filter(e=>!e.dead&&!e.ko).length:'Gate open',W-26,76,13,G.enemies.some(e=>!e.dead&&!e.ko)?'#ffbd78':'#9fe8b8','right');
 if(c.done){ctx.fillStyle='rgba(24,19,30,.9)';ctx.fillRect(W/2-220,95,440,52);
  text(c.ticks/60<=def.gold?'GOLD · Course complete':'Course complete',W/2,121,24,'#f3d49b','center',FONT,'900');}
 ctx.restore();return r;
};}
{const hazards=drawHazards;drawHazards=function(){
 const r=hazards.apply(this,arguments),c=G.course;if(!c||c.id==='threadways')return r;
 const x=(G.L.arenaX-3)*TILE,y=15*TILE,t=G.t*.06;
 ctx.save();ctx.strokeStyle='#e9bf79';ctx.lineWidth=4;ctx.globalAlpha=.8;
 ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x-14,y-88);ctx.lineTo(x+14,y-88);ctx.lineTo(x+14,y);ctx.stroke();
 ctx.globalAlpha=.45+.2*Math.sin(t);ctx.fillStyle='#e9bf79';ctx.fillRect(x-10,y-83,20,10);ctx.restore();
 const cache=ROUTE_COURSES[c.id].cache,cx=(cache[0]+.5)*TILE,cy=cache[1]*TILE;
 if(!(G.save.routeSecrets&&G.save.routeSecrets[c.id])&&Math.abs(cx-G.cam.x-W/2)<W){
  ctx.save();ctx.translate(cx,cy-18+Math.sin(t*1.4)*2);ctx.rotate(-.16);
  ctx.fillStyle='#f2d59b';ctx.strokeStyle='#5b4038';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-9,-11);ctx.lineTo(5,-11);ctx.lineTo(10,-6);ctx.lineTo(10,10);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=.35+.25*Math.sin(t*1.5);ctx.strokeStyle='#fff3cd';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-13,-16);ctx.lineTo(-8,-21);ctx.moveTo(13,-10);ctx.lineTo(17,-14);ctx.stroke();ctx.restore();
 }
 return r;
};}
