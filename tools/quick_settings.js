// A reversible graphics setup for players who want a quick starting point.
const QUICK_PROFILES=[
 {name:'Smooth',desc:'Lower visual load and a 120 FPS cap.',fps:120,gfx:{res:1,light:'classic',shadows:'low',glow:'off',rain:'classic'},motion:false},
 {name:'Balanced',desc:'A balanced picture with a 60 FPS cap.',fps:60,gfx:{res:1.5,light:'ray',shadows:'med',glow:'subtle',rain:'better'},motion:true},
 {name:'Cinematic',desc:'Higher resolution and detailed lighting.',fps:60,gfx:{res:2,light:'ray',shadows:'high',glow:'strong',rain:'better'},motion:true},
 {name:'High refresh',desc:'A 240 FPS cap with moderate visual detail.',fps:240,gfx:{res:1,light:'classic',shadows:'med',glow:'subtle',rain:'classic'},motion:true}
];
function quickApply(p){
 const s=G.save.set;
 G.__quickBackup={fps:s.fps,gfx:Object.assign({},GFX()),worldMotion:s.worldMotion,adaptiveRes:s.adaptiveRes,hires:s.hires};
 Object.assign(GFX(),p.gfx);s.fps=p.fps;s.worldMotion=p.motion;s.adaptiveRes=false;s.hires=p.gfx.res>1;
 if(typeof applyRes==='function')applyRes();saveGame();
}
function quickUndo(){
 const b=G.__quickBackup;if(!b)return;
 const s=G.save.set;Object.assign(s,{fps:b.fps,gfx:b.gfx,worldMotion:b.worldMotion,adaptiveRes:b.adaptiveRes,hires:b.hires});
 if(typeof applyRes==='function')applyRes();G.__quickBackup=null;saveGame();
}
{const items=settingsItems;settingsItems=function(){
 const a=items();a.splice(0,0,{name:'Quick setup',group:'DISPLAY',label:'Quick setup',value:'Profiles',
  act:()=>{G.state='quickSetup';G.menuSel=0;}});return a;
};}
function quickItems(){
 return QUICK_PROFILES.map(p=>({label:p.name,act:()=>{quickApply(p);toast(p.name+' settings applied','#aee5df');}}))
  .concat([{label:'Undo last change',dis:!G.__quickBackup,act:quickUndo},
   {label:'Back',act:()=>{G.state='settings';G.menuSel=0;}}]);
}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='quickSetup')return u.apply(this,arguments);
  G.t++;if(pressed('back')||pressed('pause')){G.state='settings';G.menuSel=0;return;}
  menuUpdate(quickItems());
 };
 draw=function(){
  if(G.state!=='quickSetup')return d.apply(this,arguments);
  ctx.setTransform(RS,0,0,RS,0,0);drawTitleScene();
  ctx.fillStyle='rgba(20,15,29,.84)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292232';ctx.fillRect(95,70,W-190,H-140);
  ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(107,82,W-214,H-164);
  text('QUICK SETUP',145,140,36,'#f3d49b','left',FONT,'900');
  text('Choose a starting point. Every setting can still be adjusted individually.',145,176,18,'#d5c8da','left');
  const a=quickItems();menuDraw(a,180,245,55,24,'left');
  const p=QUICK_PROFILES[G.menuSel],x=690,y=220;
  ctx.fillStyle='#1d1825';ctx.fillRect(x,y,420,285);
  text(p?p.name:'Setup',x+24,y+45,26,'#f3d49b','left',FONT,'900');
  const desc=p?p.desc:G.menuSel===4?'Restore the settings from before the last profile.':'Return to settings.';
  wrapText(desc,370,19).forEach((s,i)=>text(s,x+24,y+90+i*27,19,'#d5c8da','left'));
  if(p)text('Frame cap  '+p.fps+' FPS',x+24,y+205,19,'#aee5df','left');
  text('Confirm to apply   ·   Back to settings',W/2,H-110,16,'#d5c8da','center');
 };
}
