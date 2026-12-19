// Earned movement colors for the player. Trails are visual and use simulation
// samples, so their length stays consistent across display refresh rates.
const INK_TRAILS=[
 {name:'None',desc:'Keep the original movement effects.',colors:[]},
 {name:'Copper',desc:'Finish Paper Steps.',colors:['#f4c477','#bd754d'],route:0},
 {name:'Skyglass',desc:'Finish Rooftop Relay.',colors:['#a6f5e7','#54a5cd'],route:1},
 {name:'Violet Fold',desc:'Finish The Folded Path.',colors:['#e0b0ff','#8366d8'],route:2},
 {name:'Pulse',desc:'Finish Pulse Foundry.',colors:['#ffec9d','#ff7461'],route:3},
 {name:'Secret Ink',desc:'Complete a hidden room in the story.',colors:['#f6d4a4','#92e4c0'],secret:true}
];
function trailUnlocked(t){
 if(t.route!=null)return !!(G.save.routeRecords&&G.save.routeRecords[t.route]);
 if(t.secret)return Object.values(G.save.secretRooms||{}).some(Boolean);
 return true;
}
function trailChoice(){
 const t=INK_TRAILS[G.save.inkTrail|0];return t&&trailUnlocked(t)?t:INK_TRAILS[0];
}
function trailSelect(i){
 if(!INK_TRAILS[i]||!trailUnlocked(INK_TRAILS[i]))return false;
 G.save.inkTrail=i;saveGame();SFX.select();return true;
}
const TRAIL_SAMPLES=new WeakMap();
{const step=Player.prototype.update;
 Player.prototype.update=function(){
  const r=step.apply(this,arguments);
  if(this!==G.player)return r;
  let a=TRAIL_SAMPLES.get(this);if(!a){a=[];TRAIL_SAMPLES.set(this,a);}
  if(G.state!=='play'||this.dead||!trailChoice().colors.length){a.length=0;return r;}
  const last=a[0];if(last&&Math.hypot(last.x-this.cx,last.y-(this.y+this.h*.55))>100)a.length=0;
  for(const q of a)q.age++;
  while(a.length&&a[a.length-1].age>9)a.pop();
  if(this.dashT>0||(this.ground&&Math.abs(this.vx)>5.5)){
   a.unshift({x:this.cx,y:this.y+this.h*.55,age:0,dash:this.dashT>0,dir:this.facing||1});
   if(a.length>10)a.length=10;
  }
  return r;
 };
}
function drawInkSamples(a,colors){
 if(!a||!colors.length)return;
 ctx.save();
 for(let i=a.length-1;i>=0;i--){
  const q=a[i],u=q.age/10,alpha=(1-u)*(q.dash ? .55 : .25);
  if(alpha<=0)continue;
  const y=q.y+Math.sin(i*2.4)*7,x=q.x-q.dir*(4+i*1.5),len=(q.dash?12:6)*(1-u);
  ctx.globalAlpha=alpha;ctx.fillStyle=colors[i%colors.length];
  ctx.beginPath();ctx.moveTo(x,y-2);ctx.lineTo(x-q.dir*len,y+1);ctx.lineTo(x,y+2);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
{const drawPlayer=Player.prototype.draw;
 Player.prototype.draw=function(){
  if(this===G.player&&G.state==='play')drawInkSamples(TRAIL_SAMPLES.get(this),trailChoice().colors);
  return drawPlayer.apply(this,arguments);
 };
}
function trailItems(){return INK_TRAILS.map((t,i)=>({label:t.name+(trailUnlocked(t)?((G.save.inkTrail|0)===i?'  · Equipped':''):'  · Locked'),act:()=>trailSelect(i)}))
 .concat([{label:'Back',act:()=>{G.state='hub';G.menuSel=0;}}]);}
{const menu=hubMenuItems;hubMenuItems=function(){const a=menu();
 a.splice(1,0,{label:'Ink trails',act:()=>{G.hub.menu=null;G.state='inkTrails';G.menuSel=0;}});return a;};}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='inkTrails')return u.apply(this,arguments);
  G.t++;if(pressed('back')||pressed('pause')){G.state='hub';G.menuSel=0;return;}
  menuUpdate(trailItems());
 };
 draw=function(){
  if(G.state!=='inkTrails')return d.apply(this,arguments);
  ctx.setTransform(RS,0,0,RS,0,0);drawHub();ctx.fillStyle='rgba(19,14,27,.8)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292232';ctx.fillRect(95,65,W-190,H-130);ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(107,77,W-214,H-154);
  text('INK TRAILS',145,135,34,'#f3d49b','left',FONT,'900');
  menuDraw(trailItems(),170,205,56,23,'left');
  const t=INK_TRAILS[G.menuSel],x=700,y=210;
  ctx.fillStyle='#1d1825';ctx.fillRect(x,y,410,270);
  if(t){
   text(t.name,x+24,y+38,26,'#f3d49b','left',FONT,'900');
   wrapText(t.desc,355,19).forEach((s,i)=>text(s,x+24,y+78+i*26,19,'#d5c8da','left'));
   text(trailUnlocked(t)?'Confirm to equip':'Locked',x+24,y+146,18,'#aee5df','left');
   const samples=[];for(let i=0;i<9;i++)samples.push({x:x+330-i*19,y:y+213+Math.sin(G.t*.07-i*.4)*7,age:i,dir:1,dash:true});
   drawInkSamples(samples,t.colors);
  }
  text('Back to the house',W/2,H-103,16,'#d5c8da','center');
 };
}
