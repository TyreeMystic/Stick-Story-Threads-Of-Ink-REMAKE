// Optional open-world chapter for the existing game. It reuses the campaign's
// movement, checkpoints and rivals without changing chapter order or saves.
const THREADWAYS_ID=ROUTE_COURSES.length;
const THREADWAYS_ZONES=[
 {x0:0,x1:70,name:'Drowned District',color:'#16243a',far:'#526277',near:'#26344a',light:'#86c6ce'},
 {x0:70,x1:146,name:'Paperwood',color:'#34313a',far:'#777060',near:'#465146',light:'#dfb77e'},
 {x0:146,x1:220,name:'Lantern Veil',color:'#18313e',far:'#55737a',near:'#29454c',light:'#f1c18e'}
];
ROUTE_COURSES.push({name:'Threadways · Three Worlds',theme:'sketch',gold:220,w:220,cache:[212,4],
 duels:[{x:61,type:'b'},{x:135,type:'k'},{x:207,type:'c'}],
 lifts:[[9,15],[21,15],[42,15],[61,15],[75,15],[91,15],[106,15],[121,15],[141,15],[153,15],[174,15],[191,15],[209,15]],
 gravityFields:[{x0:103,x1:123,y0:4,y1:13,pull:.72}],
 spec:[
  ['start',3],
  // Drowned District: roof gaps, low bridges and a guarded canal crossing.
  ['g',0,11,15],['g',14,24,15],['g',28,36,15],['g',39,49,15],['g',52,63,15],['g',66,70,15],
  ['s',11,14,15],['s',24,28,15],['s',36,39,15],['s',49,52,15],['s',63,66,15],
  ['p',8,13,11],['p',16,20,12],['p',18,22,9],['p',20,24,6],['p',23,27,4],['p',19,24,8],['p',30,36,10],['p',39,43,12],['p',42,46,9],['p',45,50,6],['p',44,50,7],['p',56,62,9],['p',65,70,7],
  ['c',67],['c',6],['c',18],['c',31],['c',45],['c',58],
  // Paperwood: branching root ledges and a gentle gravity current.
  ['g',70,82,15],['g',85,96,15],['g',99,109,15],['g',113,124,15],['g',128,138,15],['g',141,146,15],
  ['s',82,85,15],['s',96,99,15],['s',109,113,15],['s',124,128,15],['s',138,141,15],
  ['p',74,80,10],['p',78,82,12],['p',81,85,9],['p',84,89,6],['p',87,94,4],['p',87,94,7],['p',101,108,9],['p',112,116,12],['p',115,119,9],['p',118,123,6],['p',115,122,6],['p',130,137,8],['p',141,146,10],
  ['c',141],['c',76],['c',90],['c',104],['c',119],['c',132],
  // Lantern Veil: high floating routes, with a safer lower route beneath them.
  ['g',146,156,15],['g',160,170,15],['g',174,183,15],['g',187,198,15],['g',202,220,15],
  ['s',156,160,15],['s',170,174,15],['s',183,187,15],['s',198,202,15],
  ['p',149,155,10],['p',153,157,12],['p',156,160,9],['p',159,164,6],['p',163,169,4],['p',163,169,7],['p',176,182,9],['p',185,189,12],['p',188,192,9],['p',191,196,6],['p',189,197,6],['p',203,210,8],['p',211,218,5],
  ['c',202],['c',151],['c',165],['c',179],['c',193],['c',209]
 ]});
if(typeof COURSE_GUIDES!=='undefined')COURSE_GUIDES[THREADWAYS_ID]='Leave the House by an old paper road. Three connected regions hold hidden pages, route choices and a rival at each crossing.';

function threadPageList(){
 const s=G.save.threadwaysPages;
 return Array.isArray(s)?s:[false,false,false];
}
function threadPageCount(){return threadPageList().filter(Boolean).length;}
function threadZoneAt(x){return x<70*TILE?0:x<146*TILE?1:2;}

// Put this route directly on the house board as well as in Traversal Courses.
{const menus=hubMenuItems;hubMenuItems=function(){
 const a=menus();a.splice(Math.min(2,a.length),0,{label:'Threadways · Three Worlds',act:()=>routeStart(THREADWAYS_ID)});return a;
};}

// The world is one continuous level. Preserve found pages through retries and
// carry the short optional story beats as diegetic page pickups.
{const start=routeStart;routeStart=function(i){
 const r=start.apply(this,arguments);
 if(i===THREADWAYS_ID&&G.course){
  G.course.threadPages=threadPageList().slice(0,3);
  while(G.course.threadPages.length<3)G.course.threadPages.push(false);
  G.threadwaysZone=0;G.threadwaysNotice=0;
  toast('Threadways · Follow the folded road beyond the House','#f3d49b');
 }
 return r;
};}

const THREAD_PAGES=[
 {x:34.5,y:8,line:'A remembered voice: “Hello? Pink? Can you hear me?”'},
 {x:110.5,y:5,line:'A remembered promise: “On my back, then. Hold on tight, Pink.”'},
 {x:185.5,y:6,line:'A folded page points toward the way home.'}
];
{const step=routeStep;routeStep=function(){
 const c=G.course;if(!c||c.id!==THREADWAYS_ID)return step.apply(this,arguments);
 const before=G.state,r=step.apply(this,arguments);
 if(!G.course||G.course.id!==THREADWAYS_ID||G.state!=='play'||!G.player)return r;
 const zone=threadZoneAt(G.player.cx);
 if(zone!==G.threadwaysZone){
  G.threadwaysZone=zone;
  const z=THREADWAYS_ZONES[zone];
  toast(z.name+' · a new page of the journey','#f3d49b');
  SFX.bell&&SFX.bell();
 }
 if(!c.threadPages)c.threadPages=threadPageList().slice(0,3);
 while(c.threadPages.length<3)c.threadPages.push(false);
 for(let i=0;i<THREAD_PAGES.length;i++){
  const page=THREAD_PAGES[i],x=page.x*TILE,y=page.y*TILE;
  if(c.threadPages[i]||Math.abs(G.player.cx-x)>30||Math.abs(G.player.cy-y)>45)continue;
  c.threadPages[i]=true;
  const saved=threadPageList().slice(0,3);while(saved.length<3)saved.push(false);saved[i]=true;
  G.save.threadwaysPages=saved;saveGame();SFX.bell&&SFX.bell();
  toast(page.line,'#f3d49b');ring(x,y,'#f3d49b',9,70,24,4);
 }
 return r;
};}

function threadBackdrop(cx,t){
 const center=(cx||0)+W*.5;
 const active=threadZoneAt(center);
 for(let i=0;i<THREADWAYS_ZONES.length;i++){
  const z=THREADWAYS_ZONES[i],sx=z.x0*TILE-(cx||0),ex=z.x1*TILE-(cx||0);
  if(ex<0||sx>W)continue;
  const left=Math.max(0,sx),right=Math.min(W,ex),width=right-left;
  if(width<=0)continue;
  ctx.save();ctx.beginPath();ctx.rect(left,0,width,H);ctx.clip();
  ctx.fillStyle=i===active?z.color+'52':z.color+'34';ctx.fillRect(left,0,width,H);
  if(i===0){
   ctx.fillStyle='rgba(180,207,206,.55)';ctx.beginPath();ctx.arc(W*.72,H*.19,35,0,TAU);ctx.fill();
   ctx.fillStyle='rgba(20,28,45,.45)';ctx.beginPath();ctx.arc(W*.72+13,H*.19-8,33,0,TAU);ctx.fill();
   for(let n=0;n<14;n++){const x=left+n*58+16,h=90+(n*71%130);ctx.fillStyle=z.far;ctx.fillRect(x,H*.69-h,38,h);ctx.fillStyle='rgba(236,207,153,.25)';ctx.fillRect(x+9,H*.72-h,5,9);ctx.fillRect(x+24,H*.72-h+22,5,9);}
  }else if(i===1){
   ctx.fillStyle='rgba(231,197,141,.52)';ctx.beginPath();ctx.arc(W*.74,H*.2,29,0,TAU);ctx.fill();
   for(let n=0;n<9;n++){const x=left+38+n*82,h=90+(n*47%125);ctx.strokeStyle=z.far;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,H*.72);ctx.lineTo(x+8,H*.65-h);ctx.stroke();ctx.fillStyle=z.near;ctx.beginPath();ctx.ellipse(x+8,H*.65-h,30,45,0,0,TAU);ctx.fill();}
  }else{
   for(let n=0;n<12;n++){const x=left+22+n*64,y=H*.22+(n*61%140);ctx.strokeStyle='rgba(228,190,146,.34)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,H*.1);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='rgba(255,203,144,.55)';ctx.beginPath();ctx.ellipse(x,y+18,11,18,0,0,TAU);ctx.fill();}
   ctx.fillStyle='rgba(121,184,180,.18)';for(let n=0;n<6;n++){const x=left+n*105+18;ctx.beginPath();ctx.arc(x,H*.73,46,Math.PI,TAU);ctx.stroke();}
  }
  ctx.restore();
 }
}
if(THEMES.sketch&&typeof THEMES.sketch.bg==='function'){
 const bg=THEMES.sketch.bg;THEMES.sketch.bg=function(cx,t){const r=bg.apply(this,arguments);if(G.course&&G.course.id===THREADWAYS_ID)threadBackdrop(cx,t);return r;};
}

// Distinct threshold landmarks make the three biomes easy to read at speed.
{const hazards=drawHazards;drawHazards=function(){
 const r=hazards.apply(this,arguments),c=G.course;
 if(!c||c.id!==THREADWAYS_ID)return r;
 for(let i=1;i<THREADWAYS_ZONES.length;i++){
  const x=THREADWAYS_ZONES[i].x0*TILE,y=15*TILE;
  if(Math.abs(x-(G.cam.x+W/2))>W)continue;
  const col=THREADWAYS_ZONES[i].light,t=G.t*.035;
  ctx.save();ctx.globalAlpha=.68+.16*Math.sin(t+i);ctx.strokeStyle=col;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(x-21,y);ctx.lineTo(x-21,y-148);ctx.quadraticCurveTo(x,y-184,x+21,y-148);ctx.lineTo(x+21,y);ctx.stroke();
	  ctx.globalAlpha=.2;ctx.fillStyle=col;ctx.fillRect(x-27,y-149,54,146);ctx.restore();
 }
 for(let i=0;i<THREAD_PAGES.length;i++){
  const p=THREAD_PAGES[i],found=c.threadPages&&c.threadPages[i];if(found)continue;
  const x=p.x*TILE,y=p.y*TILE;
  if(Math.abs(x-(G.cam.x+W/2))>W*.65)continue;
  ctx.save();ctx.translate(x,y+Math.sin(G.t*.06+i)*3);ctx.rotate(-.13);
  ctx.fillStyle='#f3d9a6';ctx.strokeStyle='#533e42';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(4,-12);ctx.lineTo(11,-5);ctx.lineTo(11,12);ctx.lineTo(-10,12);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(4,-12);ctx.lineTo(4,-5);ctx.lineTo(11,-5);ctx.moveTo(-6,-2);ctx.lineTo(6,-2);ctx.moveTo(-6,3);ctx.lineTo(4,3);ctx.stroke();ctx.restore();
 }
 return r;
};}

{const draw=drawPlay;drawPlay=function(){
 const r=draw.apply(this,arguments),c=G.course;if(!c||c.id!==THREADWAYS_ID)return r;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(18,16,26,.82)';ctx.fillRect(12,12,266,70);
 const z=THREADWAYS_ZONES[G.threadwaysZone||0];
 text(z.name,25,33,18,z.light,'left',FONT,'900');
 text('Pages  '+threadPageCount()+' / 3     ·     Rivals '+G.enemies.filter(e=>!e.dead&&!e.ko).length,25,57,15,'#f4ead9','left');
 text('↑ lift   ·   '+keyName('attack')+' strike   ·   '+keyName('parry')+' parry',25,77,13,'#d5d0d2','left');
 ctx.restore();return r;
};}

