// Route selection includes a small map of the actual course layout.
const COURSE_GUIDES=[
 'A short introduction to ledges and gaps.',
 'Follow the rooftops and use the raised landings.',
 'Read the changing heights before committing to a jump.',
 'Jump from a lift on the bright pulse for extra height.',
 'Explore the upper platforms and moving lifts.',
 'A new arrangement each UTC day. Retry the same layout to improve your time.',
 'Ride the moving ink ferries across the wide gaps.'
];
function courseMap(def,x,y,w,h){
 const sx=w/def.w,sy=h/13,py=r=>y+(r-3)*sy;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.fillStyle='#171521';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#312b3b';ctx.lineWidth=1;
 ctx.beginPath();for(let r=4;r<16;r++){ctx.moveTo(x,py(r));ctx.lineTo(x+w,py(r));}ctx.stroke();
 for(const s of def.spec){
  if(s[0]==='g'){ctx.fillStyle='#645064';ctx.fillRect(x+s[1]*sx,py(s[3]),(s[2]-s[1])*sx,y+h-py(s[3]));
   ctx.fillStyle='#c49b73';ctx.fillRect(x+s[1]*sx,py(s[3]),(s[2]-s[1])*sx,2);}
  if(s[0]==='p'){ctx.fillStyle='#a5d9c9';ctx.fillRect(x+s[1]*sx,py(s[2]),s[3]*sx,3);}
  if(s[0]==='c'){ctx.fillStyle='#f2cc86';ctx.fillRect(x+s[1]*sx,py(12),2,7);}
 }
 for(const f of def.ferries||[]){ctx.fillStyle='#85c9dd';ctx.fillRect(x+f[0]*sx,py(f[2]),3*sx,3);
  ctx.fillStyle='#5c8598';ctx.fillRect(x+f[0]*sx,py(f[2])+5,(f[1]-f[0]+3)*sx,1);}
 const c=def.cache;ctx.fillStyle='#ffe3a1';ctx.fillRect(x+c[0]*sx,py(c[1])-4,4,4);
 ctx.restore();ctx.strokeStyle='#766279';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
}
{const render=draw;
 draw=function(){
  if(G.state!=='routeSelect')return render.apply(this,arguments);
  ctx.setTransform(RS,0,0,RS,0,0);drawTitleScene();ctx.fillStyle='rgba(20,15,27,.82)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292232';ctx.fillRect(95,65,W-190,H-130);ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(107,77,W-214,H-154);
  text('TRAVERSAL COURSES',145,130,34,'#f3d49b','left',FONT,'900');
  const records=G.save.routeRecords||{},a=ROUTE_COURSES.map((c,i)=>({label:c.name+(records[routeRecordKey(i)]?'  ·  '+(records[routeRecordKey(i)]/60).toFixed(2)+'s':'')}))
   .concat([{label:'Back'}]);
  menuDraw(a,165,195,49,22,'left');
  const def=ROUTE_COURSES[G.menuSel],x=675,y=155,w=460;
  ctx.fillStyle='#1d1825';ctx.fillRect(x,y,w,390);
  if(def){
   text(def.name,x+22,y+32,24,'#f3d49b','left',FONT,'900');
   wrapText(COURSE_GUIDES[G.menuSel]||'',w-44,18).slice(0,3).forEach((s,i)=>text(s,x+22,y+66+i*23,18,'#d5c8da','left'));
   courseMap(def,x+22,y+145,w-44,135);
   text('Gold target  '+def.gold+'s',x+22,y+309,18,'#f3d49b','left',FONT,'900');
   text(G.save.routeSecrets&&G.save.routeSecrets[G.menuSel]?'Hidden page found':'A hidden page lies along the route',x+22,y+346,17,'#aee5df','left');
  }else text('Return to the house',x+22,y+40,23,'#f3d49b','left',FONT,'900');
  text('Confirm to enter   ·   Back to the house',W/2,H-110,17,'#d5c8da','center');
 };
}
