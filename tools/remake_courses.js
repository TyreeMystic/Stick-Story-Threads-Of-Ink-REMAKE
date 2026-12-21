// Remake pass: three optional, higher-skill routes that keep campaign chapters untouched.
// Each course uses the familiar movement kit, but gives players a real route choice:
// safer lower ground, or a faster exposed line with spikes and a hidden page.
ROUTE_COURSES.push(
 {name:'Stormglass Span',theme:'sky',gold:36,w:88,cache:[78,4],duels:[{x:81,type:'b'}],lifts:[[9,15],[28,15],[52,15],[69,15]],spec:[
  ['start',3],['g',0,10,15],['g',13,19,15],['g',24,32,15],['g',36,43,15],['g',47,56,15],['g',61,69,15],['g',74,88,15],
  ['s',10,13,15],['s',19,24,15],['s',43,47,15],['s',56,61,15],['s',69,74,15],
  ['p',8,11,11],['p',17,20,9],['p',23,27,12],['p',27,31,9],['p',31,36,6],['p',36,41,4],['p',41,46,7],['p',28,32,7],['p',38,43,9],['p',52,56,7],['p',65,69,9],['p',74,78,12],['p',78,83,8],['p',76,82,7],
  ['c',32],['c',56],['c',69]]},
 {name:'The Lantern Switchback',theme:'hall',gold:48,w:96,cache:[86,4],duels:[{x:88,type:'k'}],lifts:[[12,15],[29,15],[52,15],[79,15],[91,15]],spec:[
  ['start',3],['g',0,14,15],['g',17,25,15],['g',29,39,15],['g',43,52,15],['g',56,66,15],['g',70,79,15],['g',83,96,15],
  ['s',14,17,15],['s',25,29,15],['s',39,43,15],['s',52,56,15],['s',66,70,15],['s',79,83,15],
  ['p',10,14,11],['p',20,24,8],['p',27,31,12],['p',31,35,9],['p',35,40,6],['p',39,44,4],['p',44,49,7],['p',31,35,10],['p',37,41,6],['p',47,51,9],['p',59,63,7],['p',68,72,10],['p',75,80,12],['p',79,84,8],['p',78,82,6],['p',87,92,8],
  ['c',24],['c',52],['c',79],['c',91]]},
 {name:'Black Ink Descent',theme:'sketch',gold:58,w:108,cache:[102,4],duels:[{x:103,type:'c'}],lifts:[[10,15],[31,15],[40,15],[60,15],[82,15],[101,15]],gravityFields:[{x0:42,x1:58,y0:4,y1:13,pull:0.78}],spec:[
  ['start',3],['g',0,12,15],['g',16,23,15],['g',27,35,15],['g',39,47,15],['g',51,58,15],['g',62,72,15],['g',76,84,15],['g',88,96,15],['g',100,108,15],
  ['s',12,16,15],['s',23,27,15],['s',35,39,15],['s',47,51,15],['s',58,62,15],['s',72,76,15],['s',84,88,15],['s',96,100,15],
  ['p',10,14,10],['p',19,23,7],['p',27,31,12],['p',31,36,9],['p',35,40,6],['p',40,44,4],['p',44,48,7],['p',30,35,9],['p',42,46,6],['p',50,54,12],['p',54,58,9],['p',58,62,6],['p',66,71,6],['p',78,83,9],['p',90,95,6],['p',98,102,12],['p',102,106,8],['p',101,106,8],
  ['c',27],['c',51],['c',76],['c',96]]}
);

function remakeCourseBackdrop(cx,t){
 const id=G.course&&G.course.id;if(id<3||id>5)return;
 const time=t||G.t||0,scroll=(cx||0)*.16;
 ctx.save();ctx.lineCap='round';
 if(id===3){
  // storm-lit rooftops, pushed far behind the jumping line
  ctx.fillStyle='rgba(11,17,37,.34)';ctx.beginPath();ctx.moveTo(0,H*.42);
  for(let x=-40;x<W+80;x+=40){const y=H*(.33+.035*Math.sin((x+scroll)*.009)+.025*Math.sin((x+scroll)*.021));ctx.lineTo(x,y);}
  ctx.lineTo(W,H*.68);ctx.lineTo(0,H*.68);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(177,207,255,.16)';ctx.lineWidth=2;
  const flash=(Math.sin(time*.013)+Math.sin(time*.031+2))>1.72;
  if(flash){const x=((time*2.7-scroll*.2)%(W+120)+W+120)%(W+120)-60;ctx.beginPath();ctx.moveTo(x,H*.12);ctx.lineTo(x-9,H*.22);ctx.lineTo(x+3,H*.25);ctx.lineTo(x-7,H*.36);ctx.stroke();}
 }else if(id===4){
  // warm paper lanterns repeating through a quiet shrine corridor
  const offset=((scroll*.34)%210+210)%210;
  for(let x=-220-offset;x<W+220;x+=210){
   ctx.strokeStyle='rgba(27,20,34,.30)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,H*.14);ctx.lineTo(x,H*.39);ctx.stroke();
   ctx.fillStyle='rgba(255,202,119,.11)';ctx.beginPath();ctx.ellipse(x,H*.41,25,46,0,0,TAU);ctx.fill();
   ctx.fillStyle='rgba(255,206,131,.68)';ctx.fillRect(x-7,H*.27,14,28);
   ctx.strokeStyle='rgba(87,56,49,.55)';ctx.lineWidth=2;ctx.strokeRect(x-7,H*.27,14,28);
  }
 }else{
  // folded black-paper strata descend toward the ink basin
  for(let layer=0;layer<4;layer++){
   const base=H*(.34+layer*.095),amp=18+layer*8,phase=scroll*(.08+layer*.035)-time*(.025+layer*.012);
   ctx.fillStyle=['rgba(15,13,30,.16)','rgba(18,14,34,.21)','rgba(10,10,24,.25)','rgba(4,5,15,.28)'][layer];
   ctx.beginPath();ctx.moveTo(0,H);
   for(let x=-20;x<=W+20;x+=16)ctx.lineTo(x,base+Math.sin(x*.012+phase)*amp+Math.sin(x*.027-phase*.7)*amp*.32);
   ctx.lineTo(W,H);ctx.closePath();ctx.fill();
  }
 }
 ctx.restore();
}
for(const th of Object.values(THEMES)){
 if(!th||typeof th.bg!=='function'||th.__remakeCourseBg)continue;
 const bg=th.bg;th.__remakeCourseBg=true;
 th.bg=function(cx,t){const r=bg.apply(this,arguments);if(G.course)remakeCourseBackdrop(cx||0,t||0);return r;};
}

function remakeGravityStep(){
 const p=G.player,course=G.course,def=course&&ROUTE_COURSES[course.id];if(!p||!def)return;
 for(const field of def.gravityFields||[]){
  if(p.cx>=field.x0*TILE&&p.cx<=field.x1*TILE&&p.cy>=field.y0*TILE&&p.cy<=field.y1*TILE){
   p.vy=clamp(p.vy-field.pull,-13,16);
   if(G.t%5===0)addPart({x:p.cx+rand(-18,18),y:p.cy+rand(-18,18),vx:rand(-1,1),vy:-rand(0.5,1.8),type:'spark',color:'#a9d8ff',size:3,life:16});
  }
 }
}
{const step=routeStep;routeStep=function(){const r=step.apply(this,arguments);if(G.state==='play')remakeGravityStep();return r;};}
function remakeDrawGravityFields(){
 const course=G.course,def=course&&ROUTE_COURSES[course.id];if(!def)return;
 for(const f of def.gravityFields||[]){
  const x=f.x0*TILE,y=f.y0*TILE,w=(f.x1-f.x0)*TILE,h=(f.y1-f.y0)*TILE,t=G.t*.018;
  ctx.save();ctx.globalAlpha=.12+.04*Math.sin(t);
  const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#87d9ff');g.addColorStop(.5,'#d5f0ff');g.addColorStop(1,'#786aff');
  ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.globalAlpha=.5;ctx.strokeStyle='#d8f4ff';ctx.lineWidth=2;ctx.setLineDash([7,11]);
  for(let i=0;i<3;i++){const xx=x+w*(.22+i*.28)+Math.sin(t+i)*10;ctx.beginPath();ctx.moveTo(xx,y+h);ctx.bezierCurveTo(xx-28,y+h*.7,xx+24,y+h*.35,xx+Math.sin(t+i*2)*18,y);ctx.stroke();}
  ctx.setLineDash([]);ctx.restore();
 }
}
{const draw=drawHazards;drawHazards=function(){const r=draw.apply(this,arguments);remakeDrawGravityFields();return r;};}

