// Keep long house and pause menus inside their panels, with matching hit areas.
let MENU_HIT=null;
function panelMenu(items,kind,selected){
 const house=kind==='house',limit=9,n=items.length;
 const first=Math.max(0,Math.min(n-limit,selected-Math.floor(limit/2)));
 const x=house?W/2-245:145,w=house?490:470,top=house?210:205,rh=house?44:40;
 G.menuRects=items.map(()=>({x:-10000,y:-10000,w:0,h:0}));
 ctx.save();
 for(let k=0;k<Math.min(limit,n);k++){
  const i=first+k,y=top+k*rh,on=i===selected,it=items[i];
  G.menuRects[i]={x,y,w,h:rh-3};
  ctx.fillStyle=on?'#27212f':house?'rgba(31,25,40,.82)':'rgba(35,29,43,.06)';
  ctx.fillRect(x,y,w,rh-3);
  if(on){ctx.fillStyle='#f7d21a';ctx.fillRect(x,y,4,rh-3);}
  ctx.font='900 22px '+FONT;
  let label=it.label,sz=22;
  while(ctx.measureText(label).width>w-32&&sz>17){sz--;ctx.font='900 '+sz+'px '+FONT;}
  if(ctx.measureText(label).width>w-32){
   while(label.length&&ctx.measureText(label+'…').width>w-32)label=label.slice(0,-1);
   label+='…';
  }
  text(label,x+w/2,y+(rh-3)/2,sz,it.dis?'#999':on||house?'#fff':'#25212b','center',FONT,'900');
 }
 if(first>0)text('▲',x+w+12,top+10,15,house?'#f7d21a':'#51445a','center');
 if(first+limit<n)text('▼',x+w+12,top+Math.min(limit,n)*rh-12,15,house?'#f7d21a':'#51445a','center');
 ctx.restore();
}
{const render=menuDraw;
 menuDraw=function(items,x,y,gap,size,align){
  const selected=clamp(G.menuSel|0,0,Math.max(0,items.length-1));
  if((G.state==='hub'&&G.hub&&G.hub.menu&&x===W/2&&y===260)||
     (G.state==='pause'&&x===380&&y===240)){
   panelMenu(items,G.state==='hub'?'house':'pause',selected);
  }else render.apply(this,arguments);
  MENU_HIT={state:G.state,count:items.length};
 };
}
menuUpdate=function(items){
 const n=items.length;if(!n){G.menuSel=0;return;}
 G.menuSel=clamp(G.menuSel|0,0,n-1);
 if(pressed('up')){G.menuSel=(G.menuSel-1+n)%n;SFX.blip();G.menuPop=0;}
 if(pressed('down')){G.menuSel=(G.menuSel+1)%n;SFX.blip();G.menuPop=0;}
 const it=items[G.menuSel];
 if(it&&it.adj){if(pressed('left'))it.adj(-1);if(pressed('right'))it.adj(1);}
 const click=takeClick();let hit=false;
 if(click&&MENU_HIT&&MENU_HIT.state===G.state&&MENU_HIT.count===n&&G.menuRects){
  G.menuRects.forEach((r,i)=>{if(r&&click.x>r.x&&click.x<r.x+r.w&&click.y>r.y&&click.y<r.y+r.h){
   G.menuSel=i;hit=true;
  }});
 }
 if(pressed('confirm')||hit){const next=items[G.menuSel];if(next&&!next.dis){SFX.select();if(next.act)next.act();}}
};
// The house has its own chapter-card renderer. Replace its fixed-height list
// with a scrolling list, keeping the chapter card and every option clickable.
{const render=drawHub;
 drawHub=function(){
  const h=G.hub;if(G.state!=='hub'||!h||!h.menu)return render.apply(this,arguments);
  const mode=h.menu;h.menu=null;
  try{render.apply(this,arguments);}finally{h.menu=mode;}
  const items=hubMenuItems(),selected=clamp(G.menuSel|0,0,Math.max(0,items.length-1));
  const big=items.findIndex(i=>i.big),other=items.map((_,i)=>i).filter(i=>i!==big);
  const limit=8,pos=other.indexOf(selected),first=Math.max(0,Math.min(other.length-limit,pos-Math.floor(limit/2)));
  ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='rgba(12,10,20,.98)';ctx.fillRect(0,0,W,H);
  text(mode==='door'?'HEAD OUT?':'HOUSE',W/2,88,40,'#fff','center',FONT,'900');
  ctx.fillStyle='#292232';ctx.fillRect(85,150,610,450);
  ctx.strokeStyle=big===selected?'#f7d21a':'#796b81';ctx.lineWidth=big===selected?4:2;ctx.strokeRect(85,150,610,450);
  if(big>=0){
   const ci=hubNextIdx(),ch=CHAPTERS[ci];
   if(ch){
    const th=THEMES[ch.theme]||THEMES.night;
    ctx.save();ctx.beginPath();ctx.rect(89,154,602,270);ctx.clip();
    ctx.translate(89,154);ctx.scale(602/W,270/H);
    try{th.bg(G.t*2,G.t);}catch(e){}ctx.restore();
    text('NEXT CHAPTER',110,452,16,'#f3d49b','left',FONT,'900');
    const name=ch.name;ctx.save();ctx.font='900 26px '+FONT;
    text(name,110,486,26,'#fff','left',FONT,'900');ctx.restore();
    text('▶  Play',110,552,22,big===selected?'#f7d21a':'#d5c8da','left',FONT,'900');
   }
  }else{
   text('House journal and settings',110,220,26,'#f3d49b','left',FONT,'900');
   text('Choose an option from the list.',110,260,20,'#d5c8da','left');
  }
  G.menuRects=items.map(()=>({x:-10000,y:-10000,w:0,h:0}));
  if(big>=0)G.menuRects[big]={x:85,y:150,w:610,h:450};
  for(let k=0;k<Math.min(limit,other.length);k++){
   const i=other[first+k],y=155+k*55,on=i===selected,x=750,w=445;
   ctx.fillStyle=on?'#44374d':'#292232';ctx.fillRect(x,y,w,50);
   if(on){ctx.fillStyle='#f7d21a';ctx.fillRect(x,y,4,50);}
   let label=items[i].label,sz=21;ctx.font='700 '+sz+'px '+FONT;
   while(ctx.measureText(label).width>w-36&&sz>15){sz--;ctx.font='700 '+sz+'px '+FONT;}
   text(label,x+18,y+25,sz,on?'#fff':'#d5c8da','left',FONT,'700');
   G.menuRects[i]={x,y,w,h:50};
  }
  if(first>0)text('▲',W-60,165,16,'#f7d21a','center');
  if(first+limit<other.length)text('▼',W-60,588,16,'#f7d21a','center');
  text('↑ ↓ choose   ·   '+keyName('confirm')+' select   ·   '+keyName('back')+' back',W/2,660,17,'#d5c8da','center');
  MENU_HIT={state:'hub',count:items.length};ctx.restore();
 };
}
