// Ink lifts give players an optional second way through ordinary chapters.
// Course lifts also reward jumping on the pulse with extra height.
const LIFT_LAYOUTS=new WeakMap(),LIFT_CONTACT=new WeakMap();
ROUTE_COURSES.push(
 {name:'Pulse Foundry',theme:'hall',gold:14,w:72,cache:[50,8],
  lifts:[[9,15],[25,15],[43,15],[60,15]],spec:[
   ['start',3],['g',0,12,15],['g',16,29,15],['g',33,46,15],['g',50,63,15],['g',66,72,15],
   ['p',12,10,5],['p',29,9,5],['p',45,8,7],['p',63,10,4],['c',21],['c',55]]},
 {name:'The Folded Archive',theme:'sketch',gold:18,w:82,cache:[37,7],
  lifts:[[8,15],[21,14],[40,15],[57,14],[70,15]],spec:[
   ['start',3],['g',0,11,15],['g',15,25,14],['g',30,44,15],['g',48,61,14],['g',66,82,15],
   ['p',10,10,6],['p',25,9,6],['p',34,7,6],['p',44,9,5],['p',61,8,6],['p',74,9,5],
   ['c',19],['c',53],['c',73]]}
);
function liftAnchors(L){
 const spots=[],candidates=[];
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
 return spots.length===5?[spots[1],spots[3]]:[];
}
function liftLayout(){
 const L=G.L;if(!L||G.sideRoom)return [];
 if(LIFT_LAYOUTS.has(L))return LIFT_LAYOUTS.get(L);
 let pads=[];
 if(G.course){
  pads=(ROUTE_COURSES[G.course.id].lifts||[]).map(([c,r])=>({x:(c+.5)*TILE,y:r*TILE}));
 }else if(!G.training&&!G.rush&&!CHX[G.chIdx]){
  for(const anchor of liftAnchors(L)){
   const c=Math.floor(anchor.x/TILE)+3;
   for(let r=3;r<ROWS;r++){
    if(L.grid[r][c]!==1)continue;
    if([-1,0,1].every(d=>L.grid[r][c+d]===1&&L.grid[r-1][c+d]===0&&L.grid[r-2][c+d]===0)
      &&!L.checks.some(k=>Math.abs(k.x-(c+.5)*TILE)<90))
     pads.push({x:(c+.5)*TILE,y:r*TILE});
    break;
   }
  }
 }
 LIFT_LAYOUTS.set(L,pads);return pads;
}
function liftTick(){
 if(G.state!=='play'||G.gameOver||G.training||G.rush)return;
 const p=G.player;if(!p||p.dead)return;
 const pads=liftLayout();if(!pads.length)return;
 const old=LIFT_CONTACT.get(p);
 if(old&&Math.abs(p.cx-old.x)>55)LIFT_CONTACT.delete(p);
 for(const s of pads){
  if(Math.abs(p.cx-s.x)>25||Math.abs(p.y+p.h-s.y)>12||!p.ground||LIFT_CONTACT.get(p)===s)continue;
  if(!G.course&&!pressed('up'))continue;
  const beat=(G.t%48)/48,onBeat=Math.min(beat,1-beat)<.16;
  p.vy=G.course&&onBeat?-23:-19;p.ground=false;p.coyote=0;p.jumps=1;p.airDash=1;
  LIFT_CONTACT.set(p,s);
  if(G.course){G.course.pulses=(G.course.pulses||0)+1;if(onBeat)G.course.perfect=(G.course.perfect||0)+1;}
  SFX.jump();ring(s.x,s.y-6,onBeat?'#ffe6a3':'#83dfd5',6,52,16,3);break;
 }
}
{const step=updPlay;updPlay=function(){const r=step.apply(this,arguments);liftTick();return r;};}
{const dp=drawPlay;drawPlay=function(){
 const r=dp.apply(this,arguments),c=G.course;
 if(c&&c.id!=='threadways'&&ROUTE_COURSES[c.id].lifts){
  const u=(G.t%48)/48,on=Math.min(u,1-u)<.16;
  ctx.save();ctx.fillStyle=on?'#f3d49b':'#81bfb8';ctx.fillRect(W/2-60,12,120,3);
  ctx.fillStyle='rgba(24,19,30,.85)';ctx.fillRect(W/2-100,18,200,25);
  text('Perfect lifts  '+(c.perfect||0),W/2,31,15,on?'#f3d49b':'#b3fff0','center',FONT,'900');ctx.restore();
 }
 return r;
};}
{const hazards=drawHazards;drawHazards=function(){
 const r=hazards.apply(this,arguments);if(G.state!=='play'&&G.state!=='pause')return r;
 for(const s of liftLayout()){
  if(Math.abs(s.x-G.cam.x-W/2)>W)continue;
  const u=(G.t%48)/48,pulse=1-Math.min(u,1-u)*2;
  ctx.save();ctx.translate(s.x,s.y);ctx.fillStyle='#25343a';ctx.strokeStyle='#9fe5db';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(-15,-8);ctx.lineTo(15,-8);ctx.lineTo(22,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=.35+pulse*.55;ctx.strokeStyle='#b3fff0';
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*9-4,-2);ctx.lineTo(i*9,-6);ctx.lineTo(i*9+4,-2);ctx.stroke();}
  if(G.course){ctx.globalAlpha=.18+pulse*.35;ctx.beginPath();ctx.ellipse(0,-10-pulse*9,14,3,0,0,TAU);ctx.stroke();}
  ctx.restore();
  if(!G.course&&G.player&&!G.player.dead&&!G.player.down&&Math.abs(G.player.cx-s.x)<42&&Math.abs(G.player.y+G.player.h-s.y)<70)text('['+keyName('up')+'] Ink lift',s.x,s.y-35,16,'#b3fff0','center',FONT,'900');
 }
 return r;
};}
