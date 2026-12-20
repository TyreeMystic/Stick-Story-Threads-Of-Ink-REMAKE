// Main menu, pause and setup share a painted selection mark and hit geometry.
const INK_UI={paper:'#f5f1e5',ink:'#101523',dim:'#a9b1c4',gold:'#ffda38',blue:'#245cb4'};
function inkLabel(s,x,y,size,color,align='left',weight=650,width=1000){
 ctx.save();ctx.font=weight+' '+size+'px "Segoe UI",Arial,sans-serif';ctx.textBaseline='middle';
 ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(s),x,y,width);ctx.restore();
}
function inkStroke(x,y,w,h,color){
 ctx.save();ctx.translate(x,y);ctx.scale(w/300,h/48);ctx.fillStyle=color;
 ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(125,2,297,0);
 for(const [a,b] of [[280,5],[300,5],[289,12],[296,13],[282,33],[292,34],[268,39],[282,42],[0,48],[6,41],[1,41],[7,30],[2,31],[9,9]])ctx.lineTo(a,b);
 ctx.closePath();ctx.fill();ctx.restore();
}
function inkPanel(edge){
 const g=ctx.createLinearGradient(0,0,edge+150,0);
 g.addColorStop(0,'#090d19');g.addColorStop(.59,'rgba(9,13,25,.95)');g.addColorStop(1,'rgba(9,13,25,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,edge+150,H);
}
function inkList(items,x,top,w,gap,limit=8){
 const n=items.length,sel=clamp(G.menuSel|0,0,n-1),first=clamp(sel-Math.floor(limit/2),0,Math.max(0,n-limit));
 G.menuRects=items.map(()=>null);MENU_HIT={state:G.state,count:n};
 for(let i=first;i<Math.min(n,first+limit);i++){
  const it=items[i],y=top+(i-first)*gap,active=i===sel;
  G.menuRects[i]={x:x-12,y:y-gap/2,w:w+20,h:gap};
  const k=active?inkMark(x-14,y-gap*.41,w+18,gap*.82,it.label):1;
  const color=it.dis?'#838997':active?INK_UI.ink:INK_UI.paper;
  inkLabel(it.label,x+10+7*(1-k),y,active?27:24,color,'left',active?800:600,w-45);
 }
 if(first>0)inkLabel('↑',x+w,top,20,INK_UI.dim);
 if(first+limit<n)inkLabel('↓',x+w,top+(limit-1)*gap,20,INK_UI.dim);
}
function inkModeOpen(){
 Object.assign(G.mp,{open:true,focus:false,first:false,k:0,hover:Math.max(0,MODES.findIndex(m=>m.id===CUR_MODE))});
}
function inkTitle(){
 ctx.save();
 if(CUR_MODE==='story')drawMenuScene(G.t,easeK());else drawModeBg(CUR_MODE,G.t);
 inkPanel(405);
 drawLogoNew(855,249,.68,G.t,1);
 const items=titleItems(),y=355-(items.length-1)*29;
 inkLabel(G.inkExtras?'EXTRAS':MODE(CUR_MODE).name.toUpperCase().replace(/ MODE$/,'')+' MODE',86,y-60,16,INK_UI.gold,'left',750);
 inkList(items,78,y,328,58);
 if(items[0]?.detail)inkLabel(items[0].detail,394,y-60,16,INK_UI.paper,'right',600,177);
 ctx.restore();
}
function inkPause(){
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle='rgba(5,8,19,.60)';ctx.fillRect(0,0,W,H);inkPanel(490);
 const ch=CHAPTERS[G.chIdx],course=G.course;
 const label=course?ROUTE_COURSES[course.id].name:G.rush?'Boss Rush':ch?ch.name:'';
 inkLabel('PAUSED',88,110,18,INK_UI.gold,'left',800);
 inkLabel(label,85,166,42,INK_UI.paper,'left',800,430);
 inkList(pauseItems(),82,246,370,54,8);ctx.restore();
}
function inkSetup(){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(CUR_MODE==='story')drawMenuScene(G.t,1);else drawModeBg(CUR_MODE,G.t);
 ctx.fillStyle='rgba(7,10,20,.5)';ctx.fillRect(0,0,W,H);inkPanel(580);
 const items=ngItems(),mode=MODE(CUR_MODE);
 inkLabel('New game',82,115,52,INK_UI.paper,'left',800);
 inkLabel(mode.name.toUpperCase(),86,176,18,INK_UI.gold,'left',750);
 inkLabel(ONE_LIFE()?'Starting over replaces this mode’s current run.':CUR_MODE==='story'?"Begin with Blue’s Origins.":mode.desc,86,210,19,INK_UI.paper,'left',550,540);
 inkList(items,82,300,360,65);
 drawLogoNew(900,300,.54,G.t,1);ctx.restore();
}

// Animated ink cursor. Pose and scarf are sampled from the simulation clock.
const inkCues=new Map();
function inkCue(key,value,duration){
 const now=G.t;
 let c=inkCues.get(key);
 if(!c||c.value!==value||now<c.start){
  c={value,start:now,previous:c?c.value:value};inkCues.set(key,c);
 }
 return G.save.set.comfort||G.save.set.worldMotion===false?1:clamp((now-c.start)/duration,0,1);
}
function inkFriend(x,y,scale,flight=0){
 const t=G.save.set.comfort||G.save.set.worldMotion===false?0:G.t;
 const bob=1.5*Math.sin(t*.095),rise=flight*5;
 ctx.save();ctx.translate(x,y-rise);ctx.scale(scale,scale);
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#69ccff';ctx.lineWidth=4;
 function path(...p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();}
 const h=-8+bob,d=flight*8;
 path(-4,6,-9-d,12,-13-d,20-d*.45);
 path(-4,6,4+d,11-d,8,20-d);
 path(-4,6,1,h);
 path(0,h+2,-9,h+5,-15,h+10-d);
 path(0,h+2,8,h+7-d,17,h+5-d);
 ctx.beginPath();ctx.arc(4,h-9,7,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle=INK_UI.gold;ctx.lineWidth=3;
 const wave=Math.sin(t*.14)*3;
 path(4,h,-3,h-1,-11,h-4-wave,-20,h-3-d,-27,h-6+wave-d);
 ctx.restore();
}
function inkMark(x,y,w,h,id){
 const k=inkCue('list',G.state+':'+id+':'+y,13),e=1-(1-k)**3;
 inkStroke(x,y,w*(.75+.25*e),h,INK_UI.gold);
 const jump=Math.sin(k*Math.PI);
 inkFriend(x-22-jump*6,y+h/2,.89,jump);
 return e;
}
function inkPage(){
 const {ink,paper,blue}=INK_UI;
 // A hand-drawn corner fold and an animated margin sketch.
 ctx.fillStyle='#dfdbcf';ctx.beginPath();ctx.moveTo(W-55,0);ctx.lineTo(W-54,58);ctx.lineTo(W,55);ctx.fill();
 ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(W-55,0);ctx.lineTo(W,55);ctx.lineTo(W,0);ctx.fill();
 const t=G.save.set.comfort||G.save.set.worldMotion===false?0:G.t;
 ctx.save();ctx.translate(1110,89);
 ctx.lineWidth=2;ctx.strokeStyle=blue;ctx.beginPath();ctx.arc(-41,-4,9,0,Math.PI*2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(-35,3);ctx.lineTo(-28,10);ctx.stroke();ctx.restore();
 ctx.save();ctx.translate(0,1);
 ctx.fillStyle='#202c43';
 for(let i=0;i<22;i++){
  const h=30+Math.floor(35*(1+Math.sin(23*i))*.5),x=i*16;
  ctx.fillRect(x,604-h,15,h);
  for(let j=0;j<3;j++){
   ctx.fillStyle=Math.sin(i*14+j*7+t*.012)>.45?'#826c32':'#33425b';
   ctx.fillRect(x+5,611-h+j*9,3,4);
  }
  ctx.fillStyle='#202c43';
 }
 ctx.fillStyle='#101523';ctx.fillRect(0,604,347,10);
 ctx.restore();
 inkFriend(257,571,1.52,Math.sin(inkCue('sketch',SETUI.tab,21)*Math.PI)*2);
 inkStroke(213,601,100,5,'#689ac8');
}
// Let the existing title state own input, including the original device bindings.
{
 const original=titleItems;
 titleItems=function(){
  const items=original(),extras=items.filter(it=>['Controls','Ranks'].includes(it.label));
  if(G.inkExtras)return extras.concat([{label:'Back',act:inkBack}]);
  const main=items.filter(it=>!extras.includes(it)).map(it=>{
   if(/^Continue/.test(it.label))return {...it,label:'Continue',detail:it.label.split(' — ')[1]};
   if(it.label==='Back to House')return {...it,label:'House'};
   return it;
  });
  const settings=main.findIndex(it=>it.label==='Settings');
  main.splice(settings<0?main.length:settings,0,{label:'Game mode',act:inkModeOpen},
   {label:'Extras',act:()=>{G.inkExtras=true;G.menuSel=0;}});
  return main;
 };
 function inkBack(){G.inkExtras=false;G.menuSel=Math.max(0,titleItems().findIndex(i=>i.label==='Extras'));}
 const oldUpdate=update;
 update=function(){
  if(G.state==='title'&&!G.mp.open&&G.inkExtras&&pressed('back')){inkBack();return;}
  return oldUpdate.apply(this,arguments);
 };
 const setup=ngItems;
 ngItems=function(){
  const all=setup(),start=all.find(i=>i.start),back=all[all.length-1];
  return [{...start,label:ONE_LIFE()?'Start new run':'Start story'},
    {label:'Change mode',act:()=>{G.state='title';G.menuSel=0;inkModeOpen();}},
    {label:'Settings',act:()=>{G.from='newgame';G.state='settings';G.menuSel=0;}},back];
 };
 const originalDraw=draw;
 draw=function(){
  if(G.state==='newgame')return inkSetup();
  if(G.state==='quickSetup')return inkProfiles();
  return originalDraw.apply(this,arguments);
 };
 const pause=drawPause;
 drawPause=function(){if(G.training)return pause.apply(this,arguments);inkPause();};
}

function inkProfiles(){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=INK_UI.ink;ctx.fillRect(0,0,W,H);
 inkLabel('Quick setup',86,109,46,INK_UI.paper,'left',800);
 inkList(quickItems(),85,228,380,60);
 const p=QUICK_PROFILES[G.menuSel];
 inkLabel(p?p.name:G.menuSel===4?'Undo':'Settings',580,258,32,INK_UI.gold);
 const desc=p?p.desc:G.menuSel===4?'Restore your previous display settings.':'Return to display settings.';
 inkLabel(desc,580,315,20,INK_UI.paper,'left',500,600);
 ctx.restore();
}
cv.addEventListener('wheel',e=>{
 if(G.state!=='settings'||document.querySelector('dialog[open]')||!e.deltaY)return;
 e.preventDefault();
 const rows=setRows(),dir=Math.sign(e.deltaY);
 SETUI.sel=SETUI.sel<0?setFirst(rows):setMove(rows,SETUI.sel,dir);
},{passive:false});

