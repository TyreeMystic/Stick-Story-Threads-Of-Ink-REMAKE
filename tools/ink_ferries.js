// Moving, one-way platforms for a solo traversal course.
ROUTE_COURSES.push({name:'Ink Ferry Crossing',theme:'sky',gold:20,w:76,cache:[69,10],
 ferries:[[10,17,13,180,0],[27,35,12,210,65],[47,55,13,190,20]],
 spec:[['start',3],['g',0,12,15],['g',19,29,15],['g',38,49,15],['g',58,76,15],
  ['p',66,10,5],['c',23],['c',43],['c',63]]});
function ferryPoint(f,t){
 const u=(1-Math.cos((t+f[4])*TAU/f[3]))*.5;
 return {x:(f[0]+(f[1]-f[0])*u)*TILE,y:f[2]*TILE,w:3*TILE};
}
function ferryList(t){
 const c=G.course,def=c&&ROUTE_COURSES[c.id];
 return def&&def.ferries?def.ferries.map(f=>ferryPoint(f,t)):[];
}
{const move=moveBody;
 moveBody=function(b){
  const c=G.course;if(!c||b!==G.player||!ROUTE_COURSES[c.id].ferries)return move.apply(this,arguments);
  const now=ferryList(c.ticks),prev=ferryList(Math.max(0,c.ticks-1));
  const bottom=b.y+b.h,vy=b.vy;
  if(b.__ferryCarry!==c.ticks){
   for(let i=0;i<prev.length;i++){
    const f=prev[i];if(Math.abs(bottom-f.y)>2||b.x+b.w<=f.x||b.x>=f.x+f.w)continue;
    const dx=now[i].x-f.x,nx=b.x+dx,edge=dx>0?nx+b.w-1:nx+1;
    if(!solidAt(edge,b.y+2)&&!solidAt(edge,b.y+b.h-2))b.x=nx;
    b.__ferryCarry=c.ticks;break;
   }
  }
  const r=move.apply(this,arguments);
  if(vy>0&&!(b.drop>0)){
   let land=null;
   for(const f of now)if(bottom<=f.y+2&&b.y+b.h>=f.y&&b.x+b.w>f.x&&b.x<f.x+f.w&&(!land||f.y<land.y))land=f;
   if(land){b.y=land.y-b.h;b.landV=vy;b.vy=0;b.ground=true;}
  }
  return r;
 };
}
{const hazards=drawHazards;
 drawHazards=function(){
  const r=hazards.apply(this,arguments),c=G.course;if(!c)return r;
  for(const f of ferryList(c.ticks)){
   if(f.x+f.w<G.cam.x-W||f.x>G.cam.x+W*2)continue;
   ctx.save();ctx.translate(f.x,f.y);ctx.fillStyle='#303443';ctx.strokeStyle='#a8e5d9';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(f.w,0);ctx.lineTo(f.w-12,10);ctx.lineTo(12,10);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='#72b9c0';ctx.beginPath();
   for(let x=15;x<f.w-8;x+=15){ctx.moveTo(x,3);ctx.lineTo(x+5,7);ctx.lineTo(x+10,3);}ctx.stroke();
   ctx.globalAlpha=.4;ctx.beginPath();ctx.moveTo(12,15);ctx.lineTo(f.w-12,15);ctx.stroke();ctx.restore();
  }
  return r;
 };
}
