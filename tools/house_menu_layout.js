// Keep the house menu readable as journals and online options are unlocked.
{const renderMenu=menuDraw;
 menuDraw=function(items,x,y,gap,size,align){
  if(G.state!=='hub'||!G.hub||!G.hub.menu||x!==W/2||y!==260)
   return renderMenu.apply(this,arguments);
  const visible=9,n=items.length,selected=G.menuSel;
  const first=Math.max(0,Math.min(n-visible,selected-Math.floor(visible/2)));
  const shown=items.slice(first,first+visible);
  G.menuSel=selected-first;
  try{renderMenu(shown,x,215,46,24,align);}
  finally{G.menuSel=selected;}
  const rects=G.menuRects;
  G.menuRects=items.map((_,i)=>rects[i-first]||{x:-10000,y:-10000,w:0,h:0});
  if(first>0)text('▲  More',W/2+250,190,15,'#f3d49b','center');
  if(first+visible<n)text('▼  More',W/2,638,15,'#f3d49b','center');
 };
}
