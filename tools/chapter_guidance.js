// Contextual goals for The Container and Carried. The chapter scripts retain
// control of all interactions and progression.
function chapterGoal(ci,ct,cr,col){
 if(ci===CONT_I){
  if(ct.act===1)return ['Follow the street','Stay low and blend in when the shadow draws near.'];
  if(ct.act===1.5)return ['The reveal','Watch the scene to continue.'];
  if(ct.act===2){
   if(!ct.gate.open)return ['Find a way past the fence','Look for the lower route, then open the latch from the far side.'];
   if(!ct.lock2)return ['Open the locked passage','Switch to Guy and hold '+keyName('up')+' at the lock.'];
   if(!ct.ladder)return ['Reach the fire escape','Switch to Brown, climb up and interact with the ladder.'];
   return ['Enter the laundromat','Follow the street to the laundry door.'];
  }
  if(ct.act===3){
   if(!ct.lockDone)return ['Find the dead dryer','Use Guy to hold '+keyName('up')+' at the dryer lock.'];
   return ['Hold the laundromat','Stay with Brown until the room is clear.'];
  }
 }
 if(ci===CARRY_I){
  if(cr.mode==='down')return ['Return to Pink','Use '+keyName('tool')+' near her to pick her up.'];
  if(col>=22&&col<27&&cr.mode==='full')return ['Cross the gap','Use '+keyName('cycle')+' to carry Pink on your back.'];
  if(col>=56&&col<61)return ['Climb the wall','Set Pink down, climb, then return to pull her up.'];
  return ['Carry Pink to the light',cr.mode==='full'?'Arms keep Pink safer. Change carry mode for short hops.':'Watch the ink meter. Change carry mode when the path allows.'];
 }
 return null;
}
{const hud=drawHUD;
 drawHUD=function(){
  const r=hud.apply(this,arguments);
  if(G.state!=='play'||G.save.set.chapterHints===false||!G.player||G.course||G.sideRoom||G.training||G.rush)return r;
  const goal=chapterGoal(G.chIdx,CT,CR,G.player.cx/TILE);if(!goal)return r;
  const x=24,y=132,w=330;ctx.save();ctx.fillStyle='rgba(24,20,31,.84)';ctx.fillRect(x,y,w,78);
  ctx.fillStyle='#d9b77c';ctx.fillRect(x,y,3,78);
  text(goal[0],x+13,y+20,17,'#f3d49b','left',FONT,'900');
  wrapText(goal[1],w-26,14).slice(0,2).forEach((s,i)=>text(s,x+13,y+43+i*17,14,'#e3d8e5','left'));
  ctx.restore();return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,toggle=()=>{s.chapterHints=s.chapterHints===false;saveGame();};
 a.splice(3,0,{name:'Chapter hints',group:'GAMEPLAY',label:'Chapter hints',value:s.chapterHints===false?'Off':'On',adj:toggle,act:toggle});
 SET_TIPS['Chapter hints']='Show contextual goals in The Container and Carried.';return a;
};}
