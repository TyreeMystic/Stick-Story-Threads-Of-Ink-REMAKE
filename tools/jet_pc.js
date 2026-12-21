// Jet runs only on the house PC. Its sandbox receives its own save data and sprite sheet.
{
 const pink='#e59acb',storageKey='stick-arcade-jet-v1',appName='Jet to the Top';
 let frame=null,sheet=null;
 function face(x,y,r,dir=1){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*r/12,r/12);
  const ellipse=(x,y,a,b,c,w=0)=>{
   ctx.beginPath();ctx.ellipse(x,y,a,b,-.09,0,TAU);ctx.fillStyle=c;ctx.fill();
   if(w){stroke('#170e1b',w);ctx.stroke()}
  };
  for(const side of [-1,1]){
   for(const [c,w] of [['#b979d7',3.1]]){
    stroke(c,w);line(12*side,0,18*side,0);line(16*side,-2.8,16*side,2.8);
   }
  }
  ellipse(0,0,13.6,11.2,'#d767b1');ellipse(0,-1.1,13,9.6,pink);
  for(const i of [-1,1]){
   ellipse(i*6,-2,5.1,4.9,'white');
   ellipse(i*6+.8,-2.5,2.65,2.45,'#100914');
  }
  ctx.fillStyle='#300613';ctx.beginPath();ctx.moveTo(-2.1,2);ctx.quadraticCurveTo(0,3.1,2.3,1.7);ctx.bezierCurveTo(2.4,8,-2.1,8,-2.1,2);ctx.fill();
  ellipse(.2,5.45,1.05,.57,'#f02650');ctx.restore();
 }
 function equipJet(id){
  if(!id||!G.save.jetPink||G.save.jetEquipped)return;
  const clothes=G.save.wardrobe||={},k=wdKey(id);
  (clothes[k]||={}).style='jetPink';G.save.jetEquipped=true;saveGame();
 }
 const drawPlayer=Player.prototype.draw;
 Player.prototype.draw=function(){
  if(this===G.player&&G.state==='play')equipJet(this.ch);
  return drawPlayer.apply(this,arguments);
 };
 const oldStyle=wd2Styled,oldOpts=wdOpts;
 WD_NAMES.jetPink='Jet to the Top';WD2_DESC.jetPink='Pink ink, purple ears and a big smile.';
 wdOpts=function(id,slot){
  const list=oldOpts.apply(this,arguments);
  return slot==='style'&&G.save.jetPink?list.concat('jetPink'):list;
 };
 wd2Styled=function(id,fn){
  if(wd2StyleOf(id)!=='jetPink')return oldStyle.apply(this,arguments);
  const base=drawStick;
  drawStick=function(o){
   if(!o?.pose||o.alpha!=null&&o.alpha<.65)return base.call(this,o);
   const r=base.call(this,{...o,color:o.flash?'#fff':pink,outline:null,noLine:true,glow:null});
   if(r?.head)face(...r.head,r.hr+Math.max(2,r.lw*.48),o.facing||1);
   return r;
  };
  try{return fn()}finally{drawStick=base}
 };
 function sprites(){
  if(sheet)return sheet;
  const cv=document.createElement('canvas');cv.width=960;cv.height=756;const g=cv.getContext('2d');
  withCtx(g,()=>{
   for(let i=0;i<52;i++){
    const pose=i===0?WEIGHT.rest:i===1?WEIGHT.coil:i===2?WEIGHT.low:i<27?weightStride((i-3)*6):weightJump(-15+(i-27)*1.2,(i-27)*2,100);
    const r=drawStick({x:i%8*120+60,y:Math.floor(i/8)*108+99,pose,color:pink,outline:null,noLine:true,jitter:0,facing:1});
    face(...r.head,r.hr+3);
   }
  });
  return sheet=cv.toDataURL();
 }
 const icon=pcIcon,launch=pcLaunch,step=update,render=draw;
 PC_APPS0.splice(1,0,['jetTop',appName]);
 pcIcon=function(kind,x,y,s){
  if(kind!=='jetTop')return icon.apply(this,arguments);
  ctx.save();ctx.fillStyle='#382349';ctx.beginPath();ctx.roundRect(x,y,s,s,s*.21);ctx.fill();
  face(x+s*.5,y+s*.53,s*.295);ctx.restore();
 };
 function close(){
  if(!frame)return;
  frame.remove();frame=null;PC.app=null;PC.keys=[];PC.mouseClick=false;PC.start=false;
  Input.keys={};Input.taps={};Input.click=null;Input.prev={...Input.held};
  window.focus();AU.play('s_calm');
 }
 function persist(data){
  if(!data||typeof data!=='object')return false;
  const clean={};
  for(const [k,v] of Object.entries(data))if((k.startsWith('jet-to-the-top-')||k==='actor')&&typeof v==='string'&&v.length<150000)clean[k]=v;
  try{localStorage.setItem(storageKey,JSON.stringify(clean));return true}catch{return false}
 }
 window.addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow)return;
  if(!['jet-write','jet-exit'].includes(e.data?.type))return;
  const ok=persist(e.data.data);
  if(e.data.type==='jet-exit'&&ok){close();return}
  if(!ok&&e.data.type==='jet-exit'&&confirm('Jet could not save. Return to the computer without saving?')){close();return}
  frame.contentWindow.postMessage({type:ok?'jet-saved':'jet-error'},'*');
 });
 pcLaunch=function(app){
  if(app!=='jetTop')return launch.apply(this,arguments);
  if(frame||!pcState())return;
  pcSaveNote();PC.start=false;PC.app=null;PC.keys=[];
  const first=!G.save.jetPink;if(first)G.save.jetPink=true;equipJet(G.hub.lead||G.player?.ch||'blue');
  let data={};try{data=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{}
  if(!data.actor)data.actor='stick';
  const config=JSON.stringify({data,first,sprites:sprites()}).replaceAll('<','\\u003c');
  const src=new TextDecoder().decode(Uint8Array.from(atob(JET_SOURCE),c=>c.charCodeAt(0)));
  frame=document.createElement('iframe');frame.title=appName;
  frame.setAttribute('sandbox','allow-scripts');
  frame.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:2147483647;background:#100d1b';
  frame.srcdoc=src.replace('__JET_CONFIG__',()=>config);
  AU.stop();document.body.append(frame);frame.focus();
 };
 update=function(){
  if(frame){if(!pcState()||G.state!=='hub')close();return}
  return step.apply(this,arguments);
 };
 draw=function(){if(!frame)return render.apply(this,arguments)};
 PC_PATCHNOTES.unshift([GAME_VERSION,['Jet to the Top is on the house PC. Open it to unlock the Jet art style.','Switch between Jet and an animated stick figure. Save & back returns to the desktop.','Illustrated weapon and upgrade choices in Hollow Choir.']]);
}
