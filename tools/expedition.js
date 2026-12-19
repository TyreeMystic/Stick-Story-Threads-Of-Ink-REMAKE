// Optional field notes and a route trial. Placement is deterministic and stays
// on clear, static ground before the arena.
const FIELD=new WeakMap();
function fieldJournal(){
 const s=G.save;s.fieldJournal=s.fieldJournal||{};s.fieldJournal.notes=s.fieldJournal.notes||{};
 s.fieldJournal.best=s.fieldJournal.best||{};return s.fieldJournal;
}
const FIELD_LINES={
 night:['The city keeps its lights on for the lost.','From above, the streets look like lines of ink.','Someone left a light at the end of the path.'],
 sky:['The wind changes at every rooftop.','A good shortcut begins with a careful look.','The skyline is different from up here.'],
 hall:['A scuff marks the start of an old drill.','The floorboards remember every footstep.','Someone practiced this route a hundred times.'],
 sketch:['The paper is warm where the light falls.','A pencil line continues past the edge.','Even unfinished places have stories.'],
 void:['A tiny mark survives in the dark.','The silence here has a rhythm.','A folded corner points toward home.'],
 lava:['The ink dried in the heat.','A cool draft slips through the stone.','The path glows long after sundown.']
};
function fieldLine(ci,k){
 const ch=CHAPTERS[ci];return (FIELD_LINES[ch&&ch.theme]||FIELD_LINES.sketch)[k]||'A note left for the next traveler.';
}
function fieldState(){
 const L=G.L;if(!L||G.chIdx==null)return null;
 if(FIELD.has(L))return FIELD.get(L);
 const spots=[],candidates=[],ci=G.chIdx;
 for(let c=7;c<L.arenaX-5;c++){
  for(let r=3;r<ROWS;r++){
   if(L.grid[r][c]!==1)continue;
   let ok=true;
   for(let x=c-1;x<=c+1;x++){
    if(L.grid[r][x]!==1||L.grid[r-1][x]!==0||L.grid[r-2][x]!==0)ok=false;
   }
   if(ok&&!L.checks.some(k=>Math.abs(k.x-(c+.5)*TILE)<100))
    candidates.push({x:(c+.5)*TILE,y:r*TILE});
   break;
  }
 }
 const span=L.arenaX*TILE;
 for(const f of [.16,.34,.51,.68,.83]){
  const choices=candidates.filter(q=>spots.every(s=>Math.abs(s.x-q.x)>TILE*3));
  choices.sort((a,b)=>Math.abs(a.x-span*f)-Math.abs(b.x-span*f));
  if(choices.length)spots.push(choices[0]);
 }
 // Put the middle note on a reachable, static overlook when one exists.
 if(spots.length===5){
  const high=[];
  for(let c=8;c<L.arenaX-6;c++)for(let r=3;r<ROWS-2;r++){
   if(L.grid[r][c]!==2||L.grid[r][c-1]!==2||L.grid[r][c+1]!==2||
      L.grid[r-1][c]!==0||L.grid[r-2][c]!==0)continue;
   let floor=false;for(let y=r+1;y<=Math.min(ROWS-1,r+3);y++)if(L.grid[y][c]===1)floor=true;
   const x=(c+.5)*TILE;
   if(floor&&spots.every((s,i)=>i===2||Math.abs(s.x-x)>TILE*3))high.push({x,y:r*TILE,overlook:true});
  }
  high.sort((a,b)=>Math.abs(a.x-span*.51)-Math.abs(b.x-span*.51));
  if(high.length)spots[2]=high[0];
 }
 const j=fieldJournal(),mask=j.notes[ci]||0;
 const state={spots:spots.length===5?spots:[],mask,active:false,ticks:0,best:j.best[ci]||0,ci,flash:0};
 FIELD.set(L,state);return state;
}
function fieldNear(p,s){return p&&!p.dead&&!p.down&&Math.abs(p.cx-s.x)<42&&Math.abs(p.y+p.h-s.y)<70;}
function fieldStart(f){if(!f||!f.spots.length||f.active)return;f.active=true;f.ticks=0;f.flash=75;}
function fieldTick(){
 if(G.state!=='play'||!G.L||G.gameOver||G.rush||G.training||G.course||G.sideRoom)return;
 const f=fieldState();if(!f||!f.spots.length)return;
 if(f.flash>0)f.flash--;
 const p=G.player;
 if(coopGuest()){
  if(fieldNear(p,f.spots[0])&&pressed('up'))coopToHost({t:'fieldStart'});
  return;
 }
 const all=coopHosting()?coopAll():[p];
 if(p&&p.dead&&f.active){f.active=false;f.ticks=0;}
 if(fieldNear(p,f.spots[0])&&pressed('up')&&all.every(q=>fieldNear(q,f.spots[0])))fieldStart(f);
 for(let i=1;i<=3;i++)if(!(f.mask&(1<<(i-1)))&&all.some(q=>fieldNear(q,f.spots[i]))){
  f.mask|=1<<(i-1);fieldJournal().notes[f.ci]=f.mask;f.flash=75;
  saveGame();SFX.bell&&SFX.bell();ring(f.spots[i].x,f.spots[i].y-35,'#eac681',8,60,22,4);
  toast('Field note '+((f.mask&1?1:0)+(f.mask&2?1:0)+(f.mask&4?1:0))+'/3','#eac681');
 }
 if(f.active){
  f.ticks++;
  if(all.every(q=>fieldNear(q,f.spots[4]))){
   f.active=false;f.flash=90;
   if(!f.best||f.ticks<f.best){f.best=f.ticks;fieldJournal().best[f.ci]=f.best;saveGame();toast('New route record  '+(f.best/60).toFixed(2)+'s','#eac681');}
   else toast('Route complete  '+(f.ticks/60).toFixed(2)+'s','#eac681');
  }
 }
}
{const step=updPlay;updPlay=function(){const r=step.apply(this,arguments);fieldTick();return r;};}
{const msg=coopOnMsg;
 coopOnMsg=function(from,d){
  if(d&&d.t==='fieldStart'){
   if(coopHosting()&&G.state==='play'){
    const f=fieldState(),p=COOP.ghosts[from];
    if(f&&f.spots.length&&fieldNear(p,f.spots[0])&&coopAll().every(q=>fieldNear(q,f.spots[0])))fieldStart(f);
   }
   return;
  }
  return msg.apply(this,arguments);
 };
 const snap=coopSnap,receive=coopOnSnap;
 coopSnap=function(){const sn=snap.apply(this,arguments);
  if(G.state==='play'&&G.L&&!G.rush&&!G.training&&!G.course){const f=fieldState();if(f&&f.spots.length)sn.field={mask:f.mask,active:f.active,ticks:f.ticks,best:f.best};}
  return sn;
 };
 coopOnSnap=function(sn){const r=receive.apply(this,arguments);
  if(sn.field&&G.L&&G.chIdx===sn.ci){const f=fieldState();if(f){f.mask=sn.field.mask|0;f.active=!!sn.field.active;f.ticks=sn.field.ticks|0;f.best=sn.field.best|0;}}
  return r;
 };
}
function fieldDraw(){
 if(G.state!=='play'||G.rush||G.training||G.course||G.sideRoom)return;
 const f=fieldState();if(!f)return;
 for(let i=0;i<f.spots.length;i++){
  const s=f.spots[i];if(Math.abs(s.x-(G.cam.x+W/2))>W)continue;
  const done=i>0&&i<4&&(f.mask&(1<<(i-1)));
  if(done)continue;
  const t=G.t*.045+i*1.7,b=Math.sin(t)*3;
  ctx.save();ctx.translate(s.x,s.y);ctx.globalAlpha=.8;
  if(s.overlook){ctx.fillStyle='#e8bf72';for(let y=10;y<100;y+=14){ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(-8+Math.sin(y*.1)*4,y,2,0,TAU);ctx.fill();}ctx.globalAlpha=.8;}
  ctx.strokeStyle='#e8bf72';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,-2,15+Math.sin(t)*2,3,0,0,TAU);ctx.stroke();
  ctx.translate(0,-28+b);ctx.rotate(Math.sin(t*.75)*.09);
  if(i===0||i===4){
   ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,0);ctx.lineTo(0,13);ctx.lineTo(-10,0);ctx.closePath();
   ctx.fillStyle=f.active?'#80ddc4':'#d9ad62';ctx.fill();ctx.strokeStyle='#332536';ctx.stroke();
   ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(0,5);ctx.lineTo(5,0);ctx.stroke();
  }else{
   ctx.fillStyle='#f2d69b';ctx.strokeStyle='#563a36';ctx.beginPath();ctx.moveTo(-11,-13);ctx.lineTo(5,-13);
   ctx.lineTo(12,-6);ctx.lineTo(12,12);ctx.lineTo(-11,12);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(5,-13);ctx.lineTo(5,-6);ctx.lineTo(12,-6);
   for(let k=0;k<3;k++){ctx.moveTo(-6,-3+k*5);ctx.lineTo(6-k*2,-3+k*5);}ctx.stroke();
  }
  ctx.restore();
  if((i===0||i===4)&&fieldNear(G.player,s)){
   const label=i===0?(f.active?'Trial running':'['+keyName('up')+'] Start route trial'):'Finish';
   text(label,s.x,s.y-62,16,'#ffe2a6','center',FONT,'900');
  }
 }
}
{const hazards=drawHazards;drawHazards=function(){hazards.apply(this,arguments);fieldDraw();};}
{const dp=drawPlay;drawPlay=function(){dp.apply(this,arguments);
 if(G.state!=='play'||G.rush||G.training||G.course||G.sideRoom)return;const f=fieldState();if(!f||!f.spots.length)return;
 if(f.active){ctx.save();ctx.fillStyle='rgba(24,20,31,.76)';ctx.fillRect(W-165,52,150,31);
  text('Route '+(f.ticks/60).toFixed(2)+'s',W-90,68,17,'#ffe0a0','center',FONT,'900');ctx.restore();}
 };}
function fieldOpen(from){G.__fieldFrom=from;G.__fieldPage=clamp(G.chIdx||0,0,Math.min(CHAPTERS.length-1,Math.max(0,(G.save.unlocked|0)-1)));G.state='fieldJournal';}
{const pause=pauseItems,hub=hubMenuItems;
 pauseItems=function(){const a=pause();a.splice(1,0,{label:'Field journal',act:()=>fieldOpen('pause')});return a;};
 hubMenuItems=function(){const a=hub();a.splice(1,0,{label:'Field journal',act:()=>fieldOpen('hub')});return a;};
}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='fieldJournal')return u.apply(this,arguments);
  G.t++;
  if(pressed('back')||pressed('pause')||pressed('confirm')){
   G.state=G.__fieldFrom||'pause';G.menuSel=0;SFX.select();return;
  }
  const count=Math.min(CHAPTERS.length,Math.max(1,G.save.unlocked|0));
  if(pressed('left'))G.__fieldPage=(G.__fieldPage+count-1)%count;
  if(pressed('right'))G.__fieldPage=(G.__fieldPage+1)%count;
 };
 draw=function(){
  if(G.state!=='fieldJournal')return d.apply(this,arguments);
  const i=G.__fieldPage||0,j=fieldJournal(),mask=j.notes[i]||0,best=j.best[i]||0;
  ctx.setTransform(RS,0,0,RS,0,0);ctx.fillStyle='#171420';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#282232';ctx.fillRect(80,70,W-160,H-140);
  ctx.strokeStyle='#bb9258';ctx.lineWidth=2;ctx.strokeRect(94,84,W-188,H-168);
  text('FIELD JOURNAL',W/2,140,42,'#f3d49b','center',FONT,'900');
  text('Chapter '+dispCh(i+1)+'   ·   '+CHAPTERS[i].name,W/2,205,25,'#fff','center',FONT,'700');
  for(let k=0;k<3;k++){
   const found=!!(mask&(1<<k)),y=262+k*72;
   text((found?'◆':'◇')+'   Field note '+(k+1)+'   ·   '+(found?'Discovered':'Undiscovered'),W/2,y,22,found?'#f1cb83':'#a69daf','center');
   if(found)text(fieldLine(i,k),W/2,y+25,16,'#d5c8da','center');
  }
  text('Best route time   '+(best?(best/60).toFixed(2)+'s':'—'),W/2,495,23,'#f1cb83','center');
  text('Find notes along the path. Use the first marker to start a route trial.',W/2,555,18,'#d5c8da','center');
  text('Left / Right to change chapter   ·   Back to close',W/2,625,18,'#d5c8da','center');
 };
}
