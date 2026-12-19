// Optional solo rooms branch off ordinary chapters. The original level and
// player are retained in memory and restored on return.
const SECRET_ENTRIES=new WeakMap();
const SECRET_ROOMS=[
 {name:'The Lantern Room',theme:'night',gate:34,switches:[[13,15],[25,11]],spec:[
  ['g',0,18,15],['g',21,48,15],['p',17,13,5],['p',23,11,5]]},
 {name:'The Paper Vault',theme:'sketch',gate:38,switches:[[16,14],[29,10]],spec:[
  ['g',0,13,15],['g',16,28,14],['g',31,52,15],['p',12,12,5],['p',25,12,5],['p',27,10,5]]},
 {name:'The Quiet Observatory',theme:'sky',gate:42,switches:[[17,15],[28,12],[34,9]],order:[1,0,2],spec:[
  ['g',0,11,15],['g',15,25,15],['g',29,38,15],['g',41,56,15],
  ['p',10,12,6],['p',23,12,6],['p',30,12,5],['p',32,9,5]]},
 {name:'The Wind Gallery',theme:'sky',gate:39,window:480,switches:[[15,14],[31,11]],spec:[
  ['g',0,12,15],['g',15,23,14],['g',27,35,13],['g',38,53,15],
  ['p',10,12,6],['p',21,11,7],['p',28,11,6]]},
 {name:'The Mirror Landing',theme:'hall',gate:40,switches:[[13,12],[32,10]],spec:[
  ['g',0,12,15],['g',15,25,15],['g',29,37,15],['g',40,54,15],
  ['p',10,12,6],['p',20,11,6],['p',25,12,6],['p',29,10,6]]}
];
function secretEntry(){
 const L=G.L;if(!L||G.course||G.sideRoom||G.training||G.rush||CHX[G.chIdx]||COOP.role)return null;
 if(SECRET_ENTRIES.has(L))return SECRET_ENTRIES.get(L);
 const f=fieldState();let s=null;
 if(f&&f.spots.length){
  const anchor=Math.floor(f.spots[3].x/TILE);
  for(const d of [6,7,8,9,10,5,4,3,-4,-5,-6,-7,-8]){
   const c=anchor+d;if(c<4||c>=L.arenaX-4)continue;
   for(let r=3;r<ROWS;r++){
    if(L.grid[r][c]!==1)continue;
    if([-1,0,1].every(d=>L.grid[r][c+d]===1&&L.grid[r-1][c+d]===0&&L.grid[r-2][c+d]===0)
      &&!L.checks.some(k=>Math.abs(k.x-(c+.5)*TILE)<100))s={x:(c+.5)*TILE,y:r*TILE};
    break;
   }
   if(s)break;
  }
 }
 SECRET_ENTRIES.set(L,s);return s;
}
function secretNear(p,s){return !!(p&&s&&!p.dead&&Math.abs(p.cx-s.x)<42&&Math.abs(p.y+p.h-s.y)<65);}
function secretEnter(){
 const p=G.player,def=SECRET_ROOMS[G.chIdx%SECRET_ROOMS.length];
 const keys=['L','player','boss','bossStarted','bossCard','bossChip','checkpoint','cam','enemies','projs','hazards','parts','slashes','timers','gameOver','fade','hitstop','slowmo','ending','preSeen','bubble','banner'];
 const back={};for(const k of keys)back[k]=G[k];
 const L=buildLevel({name:def.name,theme:def.theme,w:def.gate+14,arenaPlats:false,
  spec:[['start',3],...def.spec]});
 for(let r=0;r<15;r++)L.grid[r][def.gate]=1;
 L.canvas=paintRoomMurals(renderGround(L,def),def);
 const room={def,back,on:def.switches.map(()=>false),ticks:0,deadline:0};G.sideRoom=room;
 G.L=L;G.player=new Player(L.start*TILE,L.startY,p.roster,p.maxHp);
 G.player.setChar(p.pi);G.player.hp=p.hp;G.player.ink=p.ink;
 G.boss=null;G.bossStarted=false;G.bossCard=null;G.bossChip=1;
 G.checkpoint={x:L.start*TILE,y:L.startY};G.cam={x:0,z:1,zt:1,zf:0};
 G.enemies=[];G.projs=[];G.hazards=[];G.parts=[];G.slashes=[];G.timers=[];
 G.gameOver=null;G.fade=null;G.hitstop=G.slowmo=0;G.ending=false;G.bubble=null;
 G.banner={text:def.name,sub:'Hidden room',t:0};SFX.bell&&SFX.bell();
}
function secretLeave(){
 const room=G.sideRoom;if(!room)return;
 Object.assign(G,room.back);G.sideRoom=null;G.state='play';
}
function secretRecord(room){
 const found=G.save.secretRooms||(G.save.secretRooms={});
 const stories=G.save.roomStories||(G.save.roomStories={});
 found[G.chIdx]=true;stories[SECRET_ROOMS.indexOf(room.def)]=true;saveGame();
}
function secretSwitch(s){return {x:(s[0]+.5)*TILE,y:s[1]*TILE};}
function secretStep(){
 const room=G.sideRoom,p=G.player,L=G.L;
 if(pressed('pause')){G.state='pause';G.menuSel=0;return;}
 if(p.dead||p.y>H-20){
  p.x=L.start*TILE;p.y=L.startY-p.h-2;p.vx=p.vy=0;p.dead=false;p.hp=p.maxHp;
  p.hazT=false;G.fade=null;G.gameOver=null;
 }
 p.update();updParts();updSlashes();updProjs();room.ticks++;
 if(room.deadline&&room.ticks>=room.deadline&&!room.on.every(Boolean)){
  room.on.fill(false);room.deadline=0;toast('The seals have faded. Try again.','#f3d49b');
 }
 if(pressed('up')){
  for(let i=0;i<room.on.length;i++)if(!room.on[i]&&secretNear(p,secretSwitch(room.def.switches[i]))){
   const count=room.on.filter(Boolean).length,order=room.def.order;
   if(order&&order[count]!==i){SFX.blip&&SFX.blip();toast('Follow the numbered seals in order','#f3d49b');break;}
   room.on[i]=true;if(room.def.window&&!count)room.deadline=room.ticks+room.def.window;
   SFX.bell&&SFX.bell();toast('Seal '+(count+1)+'/'+room.on.length,'#aee5df');
  }
  if(room.on.every(Boolean)){
   const exit={x:(L.arenaX-3)*TILE,y:15*TILE};
   if(secretNear(p,exit)){
    secretRecord(room);secretLeave();toast('Room story added to the journal','#f3d49b');return;
   }
  }
 }
 if(room.on.every(Boolean)&&L.grid[0][room.def.gate]===1){
  for(let r=0;r<15;r++)L.grid[r][room.def.gate]=0;
  L.canvas=paintRoomMurals(renderGround(L,room.def),room.def);SFX.bell&&SFX.bell();
 }
 const tx=clamp(p.cx-W/2+p.facing*90,0,Math.max(0,L.w*TILE-W));G.cam.x+=(tx-G.cam.x)*.1;
}
{const step=updPlay;
 updPlay=function(){
  if(G.sideRoom)return secretStep();
  const r=step.apply(this,arguments),s=secretEntry();
  if(G.state==='play'&&secretNear(G.player,s)&&pressed('up'))secretEnter();
  return r;
 };
}
{const pause=pauseItems;pauseItems=function(){
 if(!G.sideRoom)return pause.apply(this,arguments);
 return [{label:'Resume',act:()=>{G.state='play';}},{label:'Return to chapter',act:secretLeave}];
};}
function secretGlyph(s,on){
 ctx.save();ctx.translate(s.x,s.y);ctx.strokeStyle=on?'#9ee5cc':'#d9b476';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-14,-58);ctx.lineTo(0,-72);ctx.lineTo(14,-58);ctx.lineTo(14,0);ctx.stroke();
 ctx.globalAlpha=.5+.2*Math.sin(G.t*.06);ctx.fillStyle=on?'#9ee5cc':'#d9b476';
 ctx.beginPath();ctx.moveTo(0,-52);ctx.lineTo(7,-40);ctx.lineTo(0,-28);ctx.lineTo(-7,-40);ctx.closePath();ctx.fill();ctx.restore();
}
{const hazards=drawHazards;drawHazards=function(){
 const r=hazards.apply(this,arguments);
 if(G.sideRoom){
  const room=G.sideRoom;
  room.def.switches.forEach((s,i)=>{
   const p=secretSwitch(s);ctx.save();ctx.fillStyle=room.on[i]?'#9ee5cc':'#d9b476';
   ctx.fillRect(p.x-10,p.y-18,20,5);ctx.restore();
   const n=room.def.order?room.def.order.indexOf(i)+1:0;
   if(n)text(String(n),p.x,p.y-31,16,'#f3d49b','center',FONT,'900');
   if(secretNear(G.player,p))text('['+keyName('up')+'] Seal'+(n?' '+n:''),p.x,p.y-52,16,'#f3d49b','center');
  });
  if(room.on.every(Boolean))secretGlyph({x:(G.L.arenaX-3)*TILE,y:15*TILE},true);
 }else{
  const s=secretEntry();if(s&&Math.abs(s.x-G.cam.x-W/2)<W){
   secretGlyph(s,false);
   if(secretNear(G.player,s))text('['+keyName('up')+'] Enter hidden room',s.x,s.y-88,16,'#f3d49b','center');
  }
 }
 return r;
};}
{const dp=drawPlay;drawPlay=function(){
 const r=dp.apply(this,arguments);if(!G.sideRoom)return r;
 const room=G.sideRoom;ctx.save();ctx.fillStyle='rgba(24,19,30,.85)';ctx.fillRect(W-260,12,248,55);
 text(room.def.name,W-24,30,18,'#f3d49b','right',FONT,'900');
  const clock=room.deadline&&!room.on.every(Boolean)?'  ·  '+Math.ceil((room.deadline-room.ticks)/60)+'s':'';
  text('Seals '+room.on.filter(Boolean).length+'/'+room.on.length+(room.def.order?'  ·  1 → 2 → 3':clock),W-24,53,15,'#fff','right');ctx.restore();return r;
};}
