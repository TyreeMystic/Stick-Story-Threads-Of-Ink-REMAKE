// Part V uses the movement and combat engine but has no chapter index or course record.
const Threadways=(()=>{
const THREADWAYS_ID='threadways';
const THREADWAYS_ZONES=[
 {x0:0,x1:70,name:'Drowned District',color:'#16243a',far:'#526277',near:'#26344a',light:'#86c6ce'},
 {x0:70,x1:146,name:'Paperwood',color:'#34313a',far:'#777060',near:'#465146',light:'#dfb77e'},
 {x0:146,x1:220,name:'Lantern Veil',color:'#18313e',far:'#55737a',near:'#29454c',light:'#f1c18e'}
];
const road={name:'Threadways',theme:'sketch',gold:220,w:343,cache:[212,4],
 duels:[{x:61,type:'b'},{x:135,type:'k'},{x:207,type:'c'}],
 lifts:[[9,15],[21,15],[42,15],[61,15],[75,15],[91,15],[106,15],[121,15],[141,15],[153,15],[174,15],[191,15],[209,15]],
 gravityFields:[{x0:103,x1:123,y0:4,y1:13,pull:.72}],
 spec:[
  ['start',3],
  // Drowned District: roof gaps, low bridges and a guarded canal crossing.
  ['g',0,11,15],['g',14,24,15],['g',28,36,15],['g',39,49,15],['g',52,63,15],['g',66,70,15],
  ['s',11,14,15],['s',24,28,15],['s',36,39,15],['s',49,52,15],['s',63,66,15],
  ['p',8,13,11],['p',16,20,12],['p',18,22,9],['p',20,24,6],['p',23,27,4],['p',19,24,8],['p',30,36,10],['p',39,43,12],['p',42,46,9],['p',45,50,6],['p',44,50,7],['p',56,62,9],['p',65,70,7],
  
  // Paperwood: branching root ledges and a gentle gravity current.
  ['g',70,82,15],['g',85,96,15],['g',99,109,15],['g',113,124,15],['g',128,138,15],['g',141,146,15],
  ['s',82,85,15],['s',96,99,15],['s',109,113,15],['s',124,128,15],['s',138,141,15],
  ['p',74,80,10],['p',78,82,12],['p',81,85,9],['p',84,89,6],['p',87,94,4],['p',87,94,7],['p',101,108,9],['p',112,116,12],['p',115,119,9],['p',118,123,6],['p',115,122,6],['p',130,137,8],['p',141,146,10],
  
  // Lantern Veil: high floating routes, with a safer lower route beneath them.
  ['g',146,156,15],['g',160,170,15],['g',174,183,15],['g',187,198,15],['g',202,220,15],
  ['s',156,160,15],['s',170,174,15],['s',183,187,15],['s',198,202,15],
  ['p',149,155,10],['p',153,157,12],['p',156,160,9],['p',159,164,6],['p',163,169,4],['p',163,169,7],['p',176,182,9],['p',185,189,12],['p',188,192,9],['p',191,196,6],['p',189,197,6],['p',203,210,8],['p',211,218,5],
  
 ]};

// The first preview wrote platform endpoints in the width slot.
for(const s of road.spec)if(s[0]==='p'){const end=s[2];s[2]=s[3];s[3]=end-s[1]}
road.spec.push(['b',220,0,1,16],['b',342,0,1,16],
 ['p',27,11,3],['p',34,7,3],['p',46,4,4],['p',65,12,5],
 ['p',94,8,5],['p',100,12,4],['p',109,7,4],['p',132,11,5],
 ['p',171,11,5],['p',181,6,5],['p',198,10,5],['p',209,11,4]);
const vaults=[
 {x:224,name:'The Tide Clock',door:[38,40],exit:[102,15],page:[245,5]},
 {x:264,name:'The Bindery',door:[116,40],exit:[178,15],page:[283,4]},
 {x:304,name:'Last Post',door:[189,40],exit:[32,15],page:[326,5]}];
for(const [i,v] of vaults.entries()){
 const x=v.x;
 road.spec.push(['b',x-1,0,1,16],['b',x+37,0,1,16],['g',x,x+7,15],['s',x+7,x+31,15],['g',x+31,x+37,15]);
 const paths=[
 [[5,12],[10,9],[15,12],[17,8],[20,5],[25,9],[30,12]],
 [[5,12],[9,9],[13,6],[18,4],[21,10],[26,7],[31,11]],
 [[5,11],[10,8],[14,5],[17,10],[21,5],[25,8],[30,12]]];
 for(const [dx,y] of paths[i])road.spec.push(['p',x+dx,y,4]);
 road.lifts.push([x+4,15]);
}
road.gravityFields.push({x0:319,x1:328,y0:3,y1:14,pull:.68});
ROUTE_COURSES[THREADWAYS_ID]=road;
const active=()=>G.course?.id===THREADWAYS_ID;

// Two traversable galleries above street level, flood tunnels underneath.
// These rows belong to this world only. The normal body solver still handles all movement.
const ledges=[],cells=new Map(),shafts=[26,97,172],spires=[23,89,165];
function floor(x,y,w,solid=false){
 ledges.push([x,y,w,solid]);
 for(let c=x;c<x+w;c++)cells.set(y*512+c,solid?1:2);
}
for(const [i,x] of spires.entries()){
 for(let n=0;n<10;n++)floor(x+(n%2?0:-4),1-n*3,5);
 floor(x-4,-29,10);
 // Secondary approaches allow climbing from either end of a district.
 const q=[45,118,193][i];
 for(let n=0;n<7;n++)floor(q+(n%2?0:-5),3-3*n,5);
}
for(let x=13;x<207;x+=9)floor(x,-12+[0,-2,0,2][Math.floor(x/9)%4],6);
for(let x=33;x<164;x+=10)floor(x,-27+Math.round(Math.sin(x)*2),6);
for(const x of shafts){
 for(let n=0;n<8;n++)floor(x+(n%2?0:-5),18+n*3,6);
 floor(x-5,42,12,true);
}
for(let x=6;x<212;x+=9)floor(x,35+Math.round(Math.cos(x*.13)*2),6);
floor(0,44,220,true);
for(let i=0;i<3;i++)floor([38,116,189][i]-3,40,7);
const tile=tileAt;
tileAt=function(c,r){
 if(active()){
  if(c<0||c>=342||c===220)return 1;
  if(r<0&&c>220)return 0;
  if(c<220){
   if(r>=15&&r<18&&shafts.some(x=>c>=x-1&&c<=x+1))return 0;
   if(cells.has(r*512+c))return cells.get(r*512+c);
   if(r<0||r>=18)return cells.get(r*512+c)||0;
  }
 }
 return tile(c,r);
};
function height(){
 const p=G.player;
 return p.cx>=220*TILE?0:clamp(p.cy-H*.56,-43*TILE,27*TILE);
}
function tierArt(){
 const c=G.course,y=c.scroll||0,left=G.cam.x;
 if(G.player.cx>220*TILE)return;
 ctx.save();
 for(const [x,row,w,solid] of ledges){
  const sx=x*TILE,sy=row*TILE;
  if(sx>left+W+100||sx+w*TILE<left-100||sy<y-60||sy>y+H+60)continue;
  const color=row<0?'#aac8c6':'#8cb5ce';
  ctx.fillStyle=solid?'#101721':'#293342';ctx.fillRect(sx,sy,w*TILE,solid?90:12);
  ctx.fillStyle=color;ctx.fillRect(sx,sy,w*TILE,3);
  for(let j=0;j<w;j++){ctx.fillStyle='#151c27';ctx.fillRect(sx+j*TILE,sy+3,3,10)}
  if(!solid){ctx.strokeStyle='#536276';ctx.lineWidth=2;for(const a of [8,w*TILE-8]){
   ctx.beginPath();ctx.moveTo(sx+a,sy+12);ctx.lineTo(sx+a,sy+24+(x%4)*4);ctx.stroke();
  }}
 }
 for(const x of shafts){
  ctx.fillStyle='#101921';ctx.fillRect((x-1)*TILE,15*TILE,3*TILE,3*TILE);
  for(let j=0;j<3;j++){
   const dx=(x+.5)*TILE,dy=15*TILE+20+j*22;
   ctx.strokeStyle='#95d9dc';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(dx-10,dy);ctx.lineTo(dx,dy+6);ctx.lineTo(dx+10,dy);ctx.stroke();
  }
 }
 ctx.restore();
}

const zone=x=>x>=221?clamp(Math.floor((x-224)/40),0,2):x<70?0:x<146?1:2;
const threadZoneAt=x=>zone(x/TILE);
const stations=[5,73,150],names=['The Ferryman','The Bookbinder','The Wick Keeper'];
const count=a=>a.filter(Boolean).length;
const Y='yellowF',L='twLark',O='twOrr';
CAST[L]={name:'Lark',color:'#fa997f',nameColor:'#ffb598',band:true};
CAST[O]={name:'Orr',color:'#85c9cb',nameColor:'#bfeef0'};
let state=null,prior=null,focus=null;
function talk(id,lines,done){
 const z=zone(G.player.cx/TILE),alone=!id;
 S.__tw=[['bg',['rainy','sketch','night'][z]],['a',Y,{x:470}],
  ...(alone?[]:[['a',id,{x:860,facing:-1}]]),['fade',0,24],['walk',Y,555,44],['cam',675,1.45]];
 for(const line of lines)S.__tw.push(typeof line==='string'?['say',line[0]==='>'?Y:id||'narr',line.replace(/^>/,'')]:line);
 S.__tw.push(['fade',1,28]);
 runCut('__tw',()=>{G.state='play';G.player.iframes=65;if(done)done()});
}
function mark(){G.save.threadwaysV=state;saveGame()}
function warp(x,y=15){
 const p=G.player;
 p.x=(x+.5)*TILE-p.w/2;p.y=y*TILE-p.h-1;p.vx=p.vy=0;p.iframes=70;p.ground=false;p.atk=null;
 G.cam.x=clamp(p.cx-W/2,0,road.w*TILE-W);G.cam.z=G.cam.zt=1;
 G.enemies=[];G.projs=[];G.hazards=[];G.parts=[];G.timers=[];G.slashes=[];focus=null;
 G.course.scroll=height();G.course.zone=-1;G.course.duel=-1;
}
function rest(){
 const p=G.player=new Player(120,600,[{ch:Y,tools:KIT.yellowF.slice()}],9+count(state.pages));
 p.hp=p.maxHp;G.gameOver=null;G.fade=null;G.hitstop=G.slowmo=0;G.state='play';
 warp(state.camp);
}
function enter(){
 if(COOP.role){toast('Part V is a solo journey');return}
 if(active())return;
 prior={};for(const k of ['state','L','player','chIdx','hub','run','boss','bossStarted','gameOver','ally','ending','banner','checkpoint','bossCard','bubble','combo','cam','course','timers','enemies','hazards','parts','projs','slashes'])prior[k]=G[k];
 state=G.save.threadwaysV||{camp:73,seals:[false,false,false],pages:[0,1,2].map(i=>!!G.save.threadwaysPages?.[i]),found:[],met:0};
 G.course={id:THREADWAYS_ID,ticks:0,done:false,zone:-1};G.cam={...G.cam};G.hub=null;G.run=null;G.chIdx=49;
 G.boss=G.ally=G.banner=G.bossCard=G.bubble=null;G.ending=G.bossStarted=false;G.combo={n:0,t:0};
 G.L=buildLevel({...road,arenaPlats:false});G.checkpoint={x:state.camp*TILE,y:600};
 rest();G.menuSel=0;AU.play('s_calm');
 if(!state.started)talk(L,[
  ['cap','PART V','Threadways'],['rain',1],
  'You missed the last ferry.','>I walked.','Across the reservoir?',['wait',32],
  '>That mark. On your rope.','Black thread. We cut it every night. Every morning it’s back.',
  '>Sombra.','You knew him?','>I need to know he’s gone.',
  'Three keepers tie the line. West by the floodgate, here in the wood, east under the lamps.',
  'I’m Lark. If you need somewhere to sleep, my place is...','>Which way’s west?',
  ['wait',32],'Left. You can take the skiff either way.'
 ],()=>{state.started=true;mark()});
}
function leave(){
 mark();Object.assign(G,prior);prior=null;state=null;G.menuSel=0;G.fade=null;G.gameOver=null;G.hitstop=G.slowmo=0;
 if(G.hub)G.hub.menu=null;AU.play(G.state==='title'?'s_title':'s_calm');
}
function meet(){
 const beats=[
 ['I kept the seat beside me free.','>For your bag?',['wait',36],'Sure. For the bag.'],
 ['Orr says you haven’t slept since the floodgate.','>He talks.','I could sit with you. I’m good at quiet.',['wait',55],'>You’re still talking.','Right. Sorry.'],
 ['I wore my good coat today. In case you came back.','>It’s raining.','I know.',['wait',30],'>Take the dry one.'],
 ['When you find the end of the line, where will you go?','>Home.','Is there room for one more on that walk?',['wait',45],'>The path’s wide.','Oh, Yellow.']
 ];
 talk(L,beats[Math.min(state.met,3)],()=>{state.met++;mark()});
}
const letters=[
 ['The tide ledger has a child’s drawing in the margin. A ferry. Two people. One of them rubbed out.','>That’s his hand.'],
 ['Each name is stitched to a sound. The hinge on the clinic door. A kettle beginning to whistle.','>I know that room.'],
 ['An unsent note, signed Sombra. “If they remember me, why am I still alone?”',['wait',36],'>I remember.']
];
function finish(){
 if(count(state.seals)<3)return talk(null,['Three threads run into the stone. '+(3-count(state.seals))+' still pull tight.','>Not yet.']);
 const full=count(state.pages)===3;
 talk(null,[['rain',1],'The last knot opens. A kettle whistles somewhere under the water.',
  ['wait',55],'>Violet?',['wait',60],'The sound starts again. Exactly the same. Even the little cough at the end.',
  '>It’s a recording.',['pose',Y,'kneel'],['wait',48],
  ...(full?['Three pages fit together. The keepers were winding a clock. Not a heart.','>He was scared of being forgotten.']:['No breath. No pulse. Just thread pulled through an empty spool.']),
  '>He’s gone.',['atk',Y],['sfx','heavy'],['flash','#f5d588',.5],['wait',65],'For the first time in seven years, the water is quiet.'
 ],()=>talk(L,['Did you find what you wanted?',['wait',45],'>Yes.','Then why are you crying?', ['wait',60],
  ...(full?['>I wanted to hear it again.','I’ll walk with you.',['walk',L,660,50],'>All right.']:['I’ll leave the lamp on.',['wait',40],'>Thank you.']),
  ['cap','THREADWAYS',full?'The walk home':'Still water']
 ],()=>{state.ended=true;state.full=full;mark();leave()}));
}
function sites(){
 const list=[],add=(x,y,label,act,kind)=>list.push({x,y,label,act,kind});
 stations.forEach((x,i)=>{
  add(x,15,'Rest • save at '+THREADWAYS_ZONES[i].name,()=>{state.camp=x;G.player.hp=G.player.maxHp;mark();SFX.bell();toast('Rested • '+THREADWAYS_ZONES[i].name)},'bench');
  const dest=(i+1)%3;
  add(x+3,15,'Skiff to '+THREADWAYS_ZONES[dest].name,()=>{warp(stations[dest]);SFX.bell()},'gate');
  add(spires[i],-29,state.bells?.[i]?'Ride the high line':'Ring the sky bell',()=>{
   if(!state.bells)state.bells=[false,false,false];
   if(state.bells[i])return warp(spires[(i+1)%3],-29);
   state.bells[i]=true;mark();SFX.bell();
   talk(null,[
    ['A wet ticket flutters out. Two journeys paid for. Only one punched.','>Lark.'],
    ['There’s a name carved inside the bell. Orr. Under it, a much smaller hand.','>I won’t ring it twice.'],
    ['The lanterns all go out except one. Far below, Lark is still waiting.','>She’ll catch cold.']
   ][i]);
  },'bell');
  const v=vaults[i];
  add(...v.door,state.found[i]?v.name:'Listen behind the paper',()=>{state.found[i]=true;mark();warp(v.x+2)},'secret');
  add(v.x+2,15,'Return to '+THREADWAYS_ZONES[i].name,()=>warp(...v.door),'gate');
  if(!state.pages[i])add(...v.page,'Read the lost page',()=>talk(null,letters[i],()=>{
   state.pages[i]=true;G.player.maxHp++;G.player.hp=G.player.maxHp;mark();SFX.bell();toast('Lost page • +1 health');
  }),'page');
  add(v.x+34,15,'Unbolt the passage',()=>{state['link'+i]=true;mark();warp(...v.exit)},'gate');
  if(state['link'+i])add(...v.exit,v.name,()=>warp(v.x+34),'gate');
 });
 add(79,15,'Talk to Lark',meet,L);
 add(19,15,'Talk to Orr',()=>talk(O,['I used to set the tide clock. Then it started saying my daughter’s name.','>Did you answer?','Every night for a year.','>Where?','Below the canal. Drop through the blue arrows. There’s a room like it in each district.']),O);
 add(215,15,'The last knot • '+count(state.seals)+'/3',finish,'knot');
 return list;
}
function spawn(i){
 const d=road.duels[i],e=makeEnemy({x:d.x*TILE,row:15,type:d.type},G.L.theme);
 e.hp=e.maxHp=Math.max(24,e.maxHp*2);e.D={...e.D,name:names[i],sight:900};e.aggro=true;
 e.outline=THREADWAYS_ZONES[i].light;G.enemies=[e];G.course.duel=i;
 if(!state['seen'+i])talk(null,[
  ['cap',THREADWAYS_ZONES[i].name,names[i]],
  ['A voice from the mask. “Leave the clock alone. I can still hear my boy.”','The keeper presses a page to its chest. “If I let go, the words will wash off.”','“I can give you one more minute with her.”'][i],
  ['>That isn’t him.','>I’ll keep the page.','>Don’t use her voice.'][i]
 ],()=>{state['seen'+i]=true;mark()});
}
function step(){
 const p=G.player,c=G.course;
 if(pressed('pause')){G.state='pause';G.menuSel=0;return}
 if(p.dead||p.y>(p.cx>220*TILE?H-25:46*TILE)||G.gameOver){rest();return}
 if(G.hitstop>0){G.hitstop--;return}
 if(G.slowmo>0&&--G.slowmo%2)return;
 if(G.combo.t>0)G.combo.t--;
 if(G.bubble&&--G.bubble.life<=0)G.bubble=null;
 c.scroll+=(height()-c.scroll)*.19;c.ticks++;updTimers();p.update();remakeGravityStep();
 for(const e of G.enemies)if(!e.dead)e.update();
 updHazards();updProjs();updParts();updSlashes();
 if(p.dead||G.gameOver||p.y>(p.cx>220*TILE?H-25:46*TILE)){rest();return}
 const x=p.cx/TILE,z=zone(x),vault=x>220;
 if(c.zone!==z+(vault?3:0)){
  c.zone=z+(vault?3:0);AU.play(['s_calm','s_l2','s_c2'][z]);
  
 }
 const start=vault?vaults[z].x:0,limit=vault?start+37:220;
 G.cam.x+=(clamp(p.cx-W/2+p.facing*64,start*TILE,limit*TILE-W)-G.cam.x)*.12;
 G.cam.z+=(1-G.cam.z)*.1;
 if(c.duel>=0){
  const e=G.enemies[0],i=c.duel,home=road.duels[i].x;
  if(e&&(e.dead||e.ko||e.hp<=0)){
   state.seals[i]=true;mark();G.enemies=[];c.duel=-1;SFX.bell();toast(names[i]+' released • '+count(state.seals)+'/3');
  }else if(!e||p.y<200||p.y>680||Math.abs(x-home)>16){G.enemies=[];c.duel=-1}
  else if(e.y>620||Math.abs(e.cx/TILE-home)>9){e.x=home*TILE;e.y=600-e.h;e.vx=e.vy=0}
 }else if(!vault){
  const i=road.duels.findIndex((d,i)=>!state.seals[i]&&Math.abs(x-d.x)<9);
  if(i>=0&&p.y>300&&p.y<610){spawn(i);return}
 }
 focus=sites().find(s=>Math.abs(x-s.x-.5)<1.17&&Math.abs(p.y+p.h-s.y*TILE)<55);
 if(focus&&pressed('up'))focus.act();
}
const oldStep=routeStep;
routeStep=function(){if(active())return step();return oldStep.apply(this,arguments)};
const title=titleItems,house=hubMenuItems,pause=pauseItems;
function entry(){return {label:'Part V • Threadways',detail:G.save.threadwaysV?.started?'Resume':'Solo',act:enter}}
titleItems=function(){const a=title.apply(this,arguments);if(!G.inkExtras)a.splice(1,0,entry());return a};
hubMenuItems=function(){const a=house.apply(this,arguments);a.splice(1,0,entry());return a};
pauseItems=function(){
 if(!active())return pause.apply(this,arguments);
 return [{label:'Resume',act:()=>G.state='play'},{label:'Return to last bench',act:rest},{label:'Save and leave Part V',act:leave}];
};
function threadBackdrop(cx,t){
 if(cx>=220*TILE){
  const z=THREADWAYS_ZONES[zone((cx+W/2)/TILE)];ctx.fillStyle=z.color;ctx.fillRect(0,0,W,H);
  for(let i=0;i<26;i++){
   const x=i*68-(cx*.15)%68,y=240+Math.cos(i*11)*130;
   ctx.fillStyle=z.near;ctx.fillRect(x,0,36,y);ctx.strokeStyle=z.far;ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(x+18,y);ctx.lineTo(x+18,H);ctx.stroke();
  }
  ctx.fillStyle=z.light;for(let j=0;j<52;j++)ctx.fillRect((j*139+t*.2)%W,(j*93+Math.sin(j+t*.02)*13)%H,2,3);
  return;
 }
 const scroll=G.course.scroll||0;
 if(scroll>150||scroll<-300){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,scroll>0?'#08121e':'#101931');g.addColorStop(1,scroll>0?'#1b3843':'#754e56');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(scroll<0){
   const x=865+Math.sin(cx*.0005)*160;
   const halo=ctx.createRadialGradient(x,180,30,x,180,230);
   halo.addColorStop(0,'#f6afa359');halo.addColorStop(1,'#fd937100');ctx.fillStyle=halo;ctx.fillRect(x-230,-50,460,460);
   ctx.fillStyle='#ffdeb0';ctx.beginPath();ctx.arc(x,180,68,0,TAU);ctx.fill();
   for(let i=0;i<7;i++){
    const xx=i*270-cx*.075%270,yy=220+Math.sin(i*62)*70;
    ctx.fillStyle='#362844';ctx.fillRect(xx,yy,44,H-yy);ctx.beginPath();ctx.moveTo(xx-11,yy);ctx.lineTo(xx+22,yy-85);ctx.lineTo(xx+55,yy);ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#34253e';ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+110,yy+170,xx+290,220+Math.sin((i+1)*62)*70);ctx.stroke();
    for(let j=0;j<4;j++){ctx.fillStyle='#d88a72';ctx.fillRect(xx+12,yy+22+j*50,6,12)}
   }
  }else{
   for(let i=0;i<7;i++){
    const xx=i*278-cx*.15%278;ctx.lineWidth=52;ctx.strokeStyle='#142939';
    ctx.beginPath();ctx.moveTo(xx,H);ctx.lineTo(xx,302);ctx.arc(xx+138,302,138,Math.PI,TAU);ctx.lineTo(xx+276,H);ctx.stroke();
    ctx.fillStyle='#81adc3';ctx.fillRect(xx+132,0,2,319);
    ctx.fillStyle='#ffc681';ctx.fillRect(xx+126,318,14,28);
   }
  }
  for(let n=0;n<38;n++){
   const x=n*51-cx*.16%51,h=150+Math.sin(n*22)*130;
   ctx.fillStyle=scroll>0?'#0a1b26':'#182438';ctx.fillRect(x,H-h,30,h);
   ctx.fillStyle='#d5b89e';ctx.fillRect(x+8,H-h+15,4,6);
   ctx.fillStyle='#eabf7799';ctx.fillRect((n*113+G.t*.18)%W,(n*173+Math.sin(G.t*.02+n)*12)%H,3,3);
  }
  return;
 }
 const center=(cx||0)+W*.5;
 const active=threadZoneAt(center);
 for(let i=0;i<THREADWAYS_ZONES.length;i++){
  const z=THREADWAYS_ZONES[i],sx=z.x0*TILE-(cx||0),ex=z.x1*TILE-(cx||0);
  if(ex<0||sx>W)continue;
  const left=Math.max(0,sx),right=Math.min(W,ex),width=right-left;
  if(width<=0)continue;
  ctx.save();ctx.beginPath();ctx.rect(left,0,width,H);ctx.clip();
  ctx.fillStyle=z.color+'f2';ctx.fillRect(left,0,width,H);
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


const hazards=drawHazards;
drawHazards=function(){
 const r=hazards.apply(this,arguments);if(!active())return r;tierArt();
 for(const site of sites()){
  const x=(site.x+.5)*TILE,y=site.y*TILE,t=G.t/38;
  if(Math.abs(x-G.cam.x-W/2)>W*.58)continue;
  const k=site.kind,col=THREADWAYS_ZONES[zone(x/TILE)].light;
  ctx.save();ctx.translate(x,y);
  ctx.strokeStyle=col;ctx.lineWidth=3;ctx.fillStyle='#111524';
  if(k===L||k===O){
   drawStick({x:0,y:0,pose:idlePose(G.t),facing:G.player.cx<x?-1:1,color:CAST[k].color,scale:1.05,jitter:.1});
   ctx.fillStyle=CAST[k].color;
   if(k===L){ctx.beginPath();ctx.moveTo(-4,-50);ctx.lineTo(-37,-45+Math.sin(t)*6);ctx.lineTo(-22,-39);ctx.fill()}
   else ctx.fillRect(-22,-78,44,5);
  }else if(k==='bell'){
   ctx.strokeStyle='#282337';ctx.lineWidth=9;
   ctx.beginPath();ctx.moveTo(-70,0);ctx.lineTo(-70,-155);ctx.lineTo(0,-194);ctx.lineTo(70,-155);ctx.lineTo(70,0);ctx.stroke();
   ctx.lineWidth=4;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(-91,-147);ctx.lineTo(0,-201);ctx.lineTo(91,-147);ctx.stroke();
   ctx.translate(0,-177);ctx.rotate(.12*Math.sin(t));
   ctx.fillStyle='#d49750';ctx.fillRect(-3,0,6,44);ctx.beginPath();ctx.moveTo(-36,85);
   ctx.bezierCurveTo(-12,73,-33,31,0,31);ctx.bezierCurveTo(33,31,12,73,36,85);ctx.closePath();ctx.fill();
   ctx.fillStyle='#ffe4a0';ctx.fillRect(-37,82,74,5);ctx.beginPath();ctx.arc(0,90,6,0,TAU);ctx.fill();
  }else if(k==='bench'){
   ctx.fillRect(-35,-31,70,10);ctx.strokeRect(-35,-31,70,10);
   for(const a of [-27,27])ctx.fillRect(a,-20,6,20);
   ctx.fillStyle=state.camp===site.x?'#ffe8a3':col;ctx.fillRect(-4,-64,8,12);
  }else if(k==='page'||k==='secret'){
   ctx.fillStyle='#ffe1a1';
   if(k==='page'){ctx.rotate(-.14);ctx.fillRect(-10,-57+Math.sin(t)*4,20,26)}
   for(let j=0;j<5;j++)ctx.fillRect(Math.cos(t+j*19)*28,-57+Math.sin(2*t+j*5)*23,5,3);
  }else{
   ctx.beginPath();ctx.moveTo(-29,0);ctx.lineTo(-29,-71);ctx.arc(0,-71,29,Math.PI,TAU);ctx.lineTo(29,0);ctx.fill();ctx.stroke();
   for(let j=0;j<3;j++){
    ctx.strokeStyle=k==='knot'&&!state.seals[j]?'#e65b78':col;
    ctx.beginPath();ctx.ellipse(0,-51,11,23,j*1.05+t*.28,0,TAU);ctx.stroke();
   }
  }
  ctx.restore();
 }
 return r;
};
const render=drawPlay;
drawPlay=function(){
 const r=render.apply(this,arguments);if(!active())return r;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const c=G.course,z=zone(G.player.cx/TILE),color=THREADWAYS_ZONES[z].light;
 function label(s,x,y,size=16,col='#f7eae0'){text(s,x,y,size,col,'center',FONT,'800')}
 ctx.fillStyle='#10101cf2';ctx.fillRect(W/2-185,10,370,48);
 label('V    /    '+(c.zone>=3?vaults[z].name:G.player.y<0?'Sky line':G.player.y>680?'Flood tunnels':THREADWAYS_ZONES[z].name),W/2,25,17,color);
 label('Knots '+count(state.seals)+'/3      Pages '+count(state.pages)+'/3      Pause for map',W/2,46,13);
 if(focus){
  ctx.fillStyle='#10101cf0';ctx.fillRect(W/2-248,H-95,496,40);
  label('['+keyName('up')+']   '+focus.label,W/2,H-74,18,color);
 }
 const e=G.enemies[0];
 if(e&&c.duel>=0)meter(W/2-150,98,300,names[c.duel],e.hp/e.maxHp,color);
 ctx.restore();return r;
};
const pauseDraw=drawPause;
drawPause=function(){
 const r=pauseDraw.apply(this,arguments);if(!active())return r;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#0c131efa';ctx.fillRect(502,66,750,582);
 function label(s,x,y,size,col){text(s,x,y,size,col,'center',FONT,'800')}
 label('V    /    THREADWAYS',878,104,22,'#ffdea4');
 label(count(state.seals)===3?'Cut the last knot at the east lantern.':'Release all three keepers. The skiffs travel in a loop.',878,136,16,'#d4dae0');
 const X=x=>548+x*3,Ym=y=>318+y*4.6;
 function path(points,color,w){
  ctx.beginPath();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=w;
  points.forEach(([x,y],j)=>j?ctx.lineTo(X(x),Ym(y)):ctx.moveTo(X(x),Ym(y)));ctx.stroke();
 }
 for(const [y,l,h] of [[-27,23,166],[-12,13,210],[13,3,215],[36,6,212],[44,0,219]]){
  path([[l,y],[h,y]],'#526475',6);
 }
 for(let i=0;i<3;i++){
  const z=THREADWAYS_ZONES[i],a=spires[i],b=shafts[i],q=[45,118,193][i],v=vaults[i];
  path([[a,-29],[a,13],[q,13],[q,-12]],z.far,7);
  path([[b,13],[b,44]],z.light,6);
  path([[z.x0+2,13],[z.x1-2,13]],z.light,10);
  label(z.name,X((z.x0+z.x1)/2),348,16,z.light);
  label(state.seals[i]?'✓': '◆',X(road.duels[i].x),Ym(13),21,state.seals[i]?'#ecffef':'#fd875f');
  label(state.bells?.[i]?'✦':'◇',X(a),Ym(-29),19,'#ffda8f');
  const h=v.door[0];path([[h,40],[h,50]],z.far,5);
  ctx.fillStyle=z.near;ctx.fillRect(X(h)-78,548,156,36);
  label(state.found[i]?v.name:'?   ?   ?',X(h),566,15,z.light);
  if(state.pages[i])label('✦',X(h)+66,566,13,'#ffdf93');
  if(state['link'+i])label('↗',X(v.exit[0]),400,20,'#ffdf93');
 }
 const p=G.player,x=p.cx/TILE,z=zone(x),v=vaults[z];
 const px=x>220?X(v.door[0])+(x-v.x-18)*3:X(x),py=x>220?544:Ym((p.y+p.h)/TILE);
 ctx.fillStyle='#ffc938';ctx.strokeStyle='#141826';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,7,0,TAU);ctx.fill();ctx.stroke();
 label('●  Yellow      ◆  Keeper      ◇  Sky bell      ↓  Flood tunnels      ✦  Lost page',878,617,15,'#ebd9bb');
 ctx.restore();return r;
};
const activity=stickActivity;
stickActivity=function(){return active()?{details:'Part V • Threadways',state:THREADWAYS_ZONES[zone(G.player.cx/TILE)].name}:activity()};
return {active,enter,leave,warp,sites,rest};
})();
