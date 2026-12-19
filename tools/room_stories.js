// Small discoveries from the hidden rooms, kept in the hub journal.
const ROOM_STORIES=[
 {title:'The Lantern Room',line:'Someone kept the lanterns burning long after the street went dark. On the wall, a small hand had drawn a sun beside every door.'},
 {title:'The Paper Vault',line:'The shelves held pages folded into birds. One still carried a note in Red’s handwriting. “If you find this, save me a seat.”'},
 {title:'The Quiet Observatory',line:'Three seals turn beneath a painted sky. The last observer marked a single bright point and wrote, “We were here together.”'},
 {title:'The Wind Gallery',line:'Wind moves the hanging strips of paper in a slow wave. Each strip bears the name of a traveler who found the way home.'},
 {title:'The Mirror Landing',line:'The glass reflects the room a moment late. In that quiet delay, the outlines of old footsteps cross the floor beside yours.'}
];
function roomStoryItems(){
 const found=G.save.roomStories||{};
 return ROOM_STORIES.map((s,i)=>({label:found[i]?s.title:'Unmapped room '+(i+1)}));
}
function roomStoryOpen(){G.state='roomStories';G.menuSel=0;G.hub.menu=null;}
{const menu=hubMenuItems;hubMenuItems=function(){
 const a=menu();a.splice(1,0,{label:'Hidden room journal',act:roomStoryOpen});return a;
};}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='roomStories')return u.apply(this,arguments);
  G.t++;
  if(pressed('back')||pressed('pause')||pressed('confirm')){
   G.state='hub';G.menuSel=0;return;
  }
  const click=takeClick();
  if(click&&G.menuRects)G.menuRects.forEach((r,i)=>{
   if(click.x>r.x&&click.x<r.x+r.w&&click.y>r.y&&click.y<r.y+r.h)G.menuSel=i;
  });
  if(pressed('up'))G.menuSel=(G.menuSel+ROOM_STORIES.length-1)%ROOM_STORIES.length;
  if(pressed('down'))G.menuSel=(G.menuSel+1)%ROOM_STORIES.length;
 };
 draw=function(){
  if(G.state!=='roomStories')return d.apply(this,arguments);
  ctx.setTransform(RS,0,0,RS,0,0);drawHub();
  ctx.fillStyle='rgba(19,14,27,.78)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292232';ctx.fillRect(95,80,W-190,H-160);
  ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(107,92,W-214,H-184);
  text('HIDDEN ROOM JOURNAL',W/2,140,30,'#f3d49b','center',FONT,'900');
  const count=ROOM_STORIES.filter((_,n)=>(G.save.roomStories||{})[n]).length;
  text(count+' / '+ROOM_STORIES.length+' discoveries',W-145,165,15,'#d5c8da','right');
  menuDraw(roomStoryItems(),145,220,53,20,'left');
  const i=G.menuSel,s=ROOM_STORIES[i],found=(G.save.roomStories||{})[i];
  const x=660;ctx.fillStyle='#352c3c';ctx.fillRect(x-22,190,W-x-105,350);
  text(found?s.title:'Unmapped room',x,230,22,'#f3d49b','left',FONT,'900');
  wrapText(found?s.line:'Complete this hidden room during the story to reveal its entry.',W-x-155,21)
   .forEach((line,n)=>text(line,x,275+n*29,21,'#fff','left'));
  if(found){
   const art=roomMural(SECRET_ROOMS[i]);
   if(art){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(art,x+130,410,128,96);ctx.restore();}
  }
  text('Up / Down or click to read   •   Confirm or Back to return',W/2,H-110,17,'#d5c8da','center');
 };
}
