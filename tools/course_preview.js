// Course picker: paged options keep every entry inside the panel, with a route map beside it.
const COURSE_GUIDES=[
 'A short introduction to ledges and gaps.',
 'Follow the rooftops and use the raised landings.',
 'Read the changing heights before committing to a jump.',
 'Jump from a lift on the bright pulse for extra height.',
 'Explore the upper platforms and moving lifts.',
 'A new arrangement each UTC day. Retry the same layout to improve your time.',
 'Ride the moving ink ferries across the wide gaps.',
 'Race across storm-lit roofs, then beat the rival guarding the finish.',
 'Climb the lantern hall. The high ledges are faster but leave less room to recover.',
 'Use the pale updraft to reach the upper route, then duel the ink rival.',
 'Ride the moving ink ferries across the wide gaps.',
 'Tap Up on the foundry lifts; jumping on the bright pulse sends you higher.',
 'Follow the folded archive lifts and look above the safe path for its hidden page.'
];
const ROUTE_PAGE_SIZE=4;
function routeMenuItems(){
 const page=Math.max(0,G.routeMenuPage|0),start=page*ROUTE_PAGE_SIZE,end=Math.min(ROUTE_COURSES.length,start+ROUTE_PAGE_SIZE),items=[];
 for(let i=start;i<end;i++)items.push({label:ROUTE_COURSES[i].name+(G.save.routeRecords&&G.save.routeRecords[routeRecordKey(i)]?'  ·  '+(G.save.routeRecords[routeRecordKey(i)]/60).toFixed(2)+'s':'')+(G.save.routeSecrets&&G.save.routeSecrets[i]?'  ◆':''),course:i,act:()=>routeStart(i)});
 if(page>0)items.push({label:'← Previous courses',act:()=>{G.routeMenuPage=page-1;G.menuSel=0;}});
 if(end<ROUTE_COURSES.length)items.push({label:'More courses →',act:()=>{G.routeMenuPage=page+1;G.menuSel=0;}});
 items.push({label:'Back to the house',act:()=>{G.routeMenuPage=0;G.state='hub';G.menuSel=0;}});
 return items;
}
{const updateRoot=update;update=function(){
 if(G.state!=='routeSelect')return updateRoot.apply(this,arguments);
 G.t++;if(pressed('back')||pressed('pause')){G.routeMenuPage=0;G.state='hub';G.menuSel=0;return;}
 const items=routeMenuItems();if(G.menuSel>=items.length)G.menuSel=items.length-1;menuUpdate(items);
};}
function courseMap(def,x,y,w,h){
 const sx=w/def.w,sy=h/13,py=r=>y+(r-3)*sy;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.fillStyle='#171521';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#312b3b';ctx.lineWidth=1;
 ctx.beginPath();for(let r=4;r<16;r++){ctx.moveTo(x,py(r));ctx.lineTo(x+w,py(r));}ctx.stroke();
 for(const s of def.spec){
  if(s[0]==='g'){ctx.fillStyle='#645064';ctx.fillRect(x+s[1]*sx,py(s[3]),(s[2]-s[1])*sx,y+h-py(s[3]));ctx.fillStyle='#c49b73';ctx.fillRect(x+s[1]*sx,py(s[3]),(s[2]-s[1])*sx,2);}
  if(s[0]==='p'){ctx.fillStyle='#a5d9c9';ctx.fillRect(x+s[1]*sx,py(s[2]),s[3]*sx,3);}
  if(s[0]==='s'){ctx.fillStyle='#d98b8a';for(let c=s[1];c<s[2];c++){const xx=x+c*sx;ctx.beginPath();ctx.moveTo(xx,py(s[3]));ctx.lineTo(xx+sx*.5,py(s[3])-5);ctx.lineTo(xx+sx,py(s[3]));ctx.fill();}}
  if(s[0]==='c'){ctx.fillStyle='#f2cc86';ctx.fillRect(x+s[1]*sx,py(12),2,7);}
 }
 for(const f of def.ferries||[]){ctx.fillStyle='#85c9dd';ctx.fillRect(x+f[0]*sx,py(f[2]),3*sx,3);ctx.fillStyle='#5c8598';ctx.fillRect(x+f[0]*sx,py(f[2])+5,(f[1]-f[0]+3)*sx,1);}
 for(const [c,r] of def.lifts||[]){ctx.fillStyle='#f3d49b';ctx.fillRect(x+c*sx,py(r)-2,5*sx,3);}
 for(const f of def.gravityFields||[]){ctx.fillStyle='rgba(135,217,255,.22)';ctx.fillRect(x+f.x0*sx,py(f.y1),(f.x1-f.x0)*sx,(f.y1-f.y0)*sy);}
 const start=def.spec.find(s=>s[0]==='start');if(start){ctx.fillStyle='#aee5df';ctx.fillRect(x+start[1]*sx,py(14),2,9);}
 ctx.fillStyle='#e9bf79';ctx.fillRect(x+w-4,py(14)-2,3,11);
 const c=def.cache;ctx.fillStyle='#ffe3a1';ctx.fillRect(x+c[0]*sx,py(c[1])-4,4,4);
 ctx.restore();ctx.strokeStyle='#766279';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
}
{const render=draw;
 draw=function(){
  if(G.state!=='routeSelect')return render.apply(this,arguments);
  ctx.setTransform(1,0,0,1,0,0);drawTitleScene();ctx.fillStyle='rgba(20,15,27,.84)';ctx.fillRect(0,0,W,H);
  const panel={x:70,y:54,w:W-140,h:H-108};ctx.fillStyle='#292232';ctx.fillRect(panel.x,panel.y,panel.w,panel.h);ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(panel.x+9,panel.y+9,panel.w-18,panel.h-18);
  text('TRAVERSAL COURSES',panel.x+24,panel.y+49,32,'#f3d49b','left',FONT,'900');
  const items=routeMenuItems(),leftX=panel.x+32,listTop=panel.y+99,rowGap=Math.min(48,(panel.h-174)/Math.min(items.length,6));menuDraw(items,leftX,listTop,rowGap,22,'left');
  const rightX=panel.x+540,rightW=panel.w-572,infoY=panel.y+79;ctx.fillStyle='#1d1825';ctx.fillRect(rightX,infoY,rightW,panel.h-116);ctx.strokeStyle='#493d4b';ctx.strokeRect(rightX,infoY,rightW,panel.h-116);
  const picked=items[G.menuSel],def=picked&&picked.course!=null?ROUTE_COURSES[picked.course]:null,x=rightX+20,y=infoY+20,w=rightW-40;
  if(def){const i=picked.course;text(def.name,x,y+20,24,'#f3d49b','left',FONT,'900');wrapText(COURSE_GUIDES[i]||'Choose a path, find the hidden page and race your best time.',w,17).slice(0,2).forEach((s,n)=>text(s,x,y+48+n*21,17,'#d5c8da','left'));
   courseMap(def,x,y+102,w,Math.max(92,Math.min(148,panel.h-276)));text('Gold target  '+def.gold+'s',x,y+Math.max(218,panel.h-195),17,'#f3d49b','left',FONT,'900');text(G.save.routeSecrets&&G.save.routeSecrets[i]?'Hidden page found':'A hidden page lies along the route',x,y+Math.max(246,panel.h-166),16,'#aee5df','left');
  }else{const page=G.routeMenuPage|0;text(picked?picked.label:'Choose a traversal course',x,y+26,24,'#f3d49b','left',FONT,'900');const range=`Courses ${page*ROUTE_PAGE_SIZE+1}–${Math.min(ROUTE_COURSES.length,(page+1)*ROUTE_PAGE_SIZE)} of ${ROUTE_COURSES.length}.`;wrapText(picked&&picked.label==='Back to the house'?'Return to the house and keep your best times.':range,w,18).forEach((s,n)=>text(s,x,y+64+n*23,18,'#d5c8da','left'));text('Use ↑ / ↓ to browse · Enter to select',x,y+116,17,'#aee5df','left');}
  text(`PAGE ${(G.routeMenuPage|0)+1} / ${Math.ceil(ROUTE_COURSES.length/ROUTE_PAGE_SIZE)}   ·   Up/Down select   ·   Enter confirm   ·   Esc back`,W/2,H-24,14,'#d5c8da','center');
 };
}
