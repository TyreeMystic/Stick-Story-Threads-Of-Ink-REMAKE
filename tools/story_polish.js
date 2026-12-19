// Chapter replay and retry fixes for The Container and Carried.
{const reset=ctReset;ctReset=function(){const r=reset.apply(this,arguments);
 CT.lockDone=false;CT.picking=false;CT.laundry=false;return r;};}
{const spawn=CHX[CONT_I].spawn;CHX[CONT_I].spawn=function(){
 // A retry during the exit fade must leave a route to finish the chapter.
 if(CT.ambush===3||CT.done){CT.done=false;CT.ambush=1;CT.wave=0;}
 return spawn.apply(this,arguments);
 };}
{const spawn=CHX[CARRY_I].spawn;CHX[CARRY_I].spawn=function(){
 // A new attempt must be allowed to trigger the exit again.
 CR.end=false;return spawn.apply(this,arguments);
 };}
// Keep tutorial cues reachable even when a player crosses a narrow trigger fast.
// The existing one-time flags still govern the actual dialogue.
{const pre=CHX[CARRY_I].pre;CHX[CARRY_I].pre=function(){
 const p=G.player;
 if(p&&!coopActive()&&CR.mode==='full'&&!CR.said.gap&&p.cx/TILE>=26&&p.cx/TILE<44){
  CR.said.gap=true;say2('blue',"On my back, then. Hold on tight, Pink.");
 }
 return pre.apply(this,arguments);
 };}

// The pendant is carried in Red's free hand during the opening scene.
{const entry=S.c1intro.find(s=>s[0]==='a'&&s[1]==='red');
 if(entry)entry[2].openingPendant=true;}
let pendantActor=null;
{const actor=drawActor2;drawActor2=function(c,a){const old=pendantActor;
 pendantActor=a&&a.openingPendant?a:null;
 try{return actor.apply(this,arguments);}finally{pendantActor=old;}
 };}
function drawOpeningPendant(r,a){
 if(!r||!r.eB||a.alpha<0.02)return;
 const x=r.eB[2],y=r.eB[3],s=a.scale||1,t=G.cut?G.cut.t:0;
 const swing=Math.sin(t*0.09)*2*s;
 ctx.save();ctx.globalAlpha=a.alpha==null?1:a.alpha;ctx.translate(x,y);ctx.scale(s,s);
 stroke('#291b12',3.5);line(-3,1,-3+swing/s,11);line(3,1,1+swing/s,11);
 stroke('#d7ad58',1.6);line(-3,1,-3+swing/s,11);line(3,1,1+swing/s,11);
 ctx.translate(swing/s-1,12);ctx.fillStyle='#251337';ctx.beginPath();ctx.moveTo(0,-4);
 ctx.lineTo(7,2);ctx.lineTo(0,13);ctx.lineTo(-7,2);ctx.closePath();ctx.fill();
 stroke('#e5bc69',2);ctx.stroke();ctx.fillStyle='#9853cf';ctx.beginPath();ctx.moveTo(0,-2);
 ctx.lineTo(4,2);ctx.lineTo(0,9);ctx.lineTo(-4,2);ctx.closePath();ctx.fill();
 ctx.fillStyle='#dfb9ff';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,3);ctx.lineTo(-4,2);ctx.fill();
 ctx.restore();
}
{const stick=drawStick;drawStick=function(o){const r=stick.apply(this,arguments),a=pendantActor;
 if(a&&o&&Math.abs(o.x-a.x)<0.5&&Math.abs(o.y-(a.y-(a.horse?50:0)))<1)drawOpeningPendant(r,a);
 return r;};}
