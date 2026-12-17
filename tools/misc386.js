// ---------- v38.6: small things ----------
// • Hold Down (stick or key) for a moment on a thin platform to drop through it. Setting: Controls → Hold down to drop.
// • Online achievement "Better Together" (finish a chapter in online co-op) unlocks Nerd glasses, which always face the camera.
// • Locked gear you tried on in the wardrobe comes off when you leave, so nothing suddenly appears on you later.
//   When gear unlocks, a small note slides in at the bottom-left instead.
// • Achievement pop-ups (and unlock notes) wait until a cutscene is over, so cutscenes stay clear.

// ---- hold down to drop through platforms ----
function dropHoldOn(){return (G.save.set.dropHold||'on')==='on';}
{const _u=Player.prototype.update;Player.prototype.update=function(){
  if(this===G.player&&this.__ghost==null&&dropHoldOn()&&G.state==='play'){
   if(this.ground&&down('down')&&!down('left')&&!down('right')&&!this.atk){this.__dh=(this.__dh|0)+1;
    if(this.__dh===14){const r=Math.floor((this.y+this.h+2)/TILE),c=Math.floor(this.cx/TILE);if(tileAt(c,r)===2){this.drop=10;this.vy=2;this.buffer=0;this.ground=false;}}}
   else this.__dh=0;}
  return _u.apply(this,arguments);};}

// ---- online achievement + nerd glasses ----
ACH.push({id:'online',name:'Better Together',desc:'Finish a chapter in online co-op.',cat:'challenge',check:()=>(G.save.coopBeat|0)>0,prog:null,hidden:false});
WD_ACH.nerd='online';WD_NAMES.nerd='Nerd glasses';
WD_EXTRA.face=(WD_EXTRA.face||[]).concat([['nerd','#151515']]);
{const _ch=chapterDone;chapterDone=function(){if(typeof COOP!=='undefined'&&COOP.role==='host'&&COOP.players.length)G.save.coopBeat=(G.save.coopBeat|0)+1;
  if(typeof ISY!=='undefined'&&ISY.role==='host'&&ISY.players.length)G.save.coopBeat=(G.save.coopBeat|0)+1;return _ch.apply(this,arguments);};}
// the friend who joined gets it on their own save
{const _gb=coopGuestBeat;coopGuestBeat=function(i){_gb.apply(this,arguments);try{const k=saveKey(CUR_MODE);const d=JSON.parse(localStorage.getItem(k)||'null');if(d){d.ach=d.ach||{};if(!d.ach.online){d.ach.online=Date.now();localStorage.setItem(k,JSON.stringify(d));
   const a=ACH.find(x=>x.id==='online');if(a&&typeof ACHQ!=='undefined')ACHQ.push({a,t:0});}}}catch(e){}};}
// glasses that face the camera: both lenses always show, whichever way you face
{const _wf=wdFace;wdFace=function(n,col,r,f,s){if(n!=='nerd')return _wf.apply(this,arguments);const X=r.head[0]+f*r.hr*0.08,Y=r.head[1],hr=r.hr,ey=Y-hr*0.05;
  const L=hr*0.34;ctx.save();ctx.fillStyle='rgba(200,230,255,0.28)';circ(X-hr*0.42,ey,L,true);circ(X+hr*0.42,ey,L,true);
  stroke(col,3.2*s);ctx.beginPath();ctx.arc(X-hr*0.42,ey,L,0,TAU);ctx.stroke();ctx.beginPath();ctx.arc(X+hr*0.42,ey,L,0,TAU);ctx.stroke();
  stroke(col,2.4*s);line(X-hr*0.1,ey-hr*0.04,X+hr*0.1,ey-hr*0.04);line(X-hr*0.76,ey-hr*0.06,X-hr*1.0,ey-hr*0.14);line(X+hr*0.76,ey-hr*0.06,X+hr*1.0,ey-hr*0.14);
  ctx.fillStyle='#f4f0e4';ctx.fillRect(X-hr*0.12,ey-hr*0.14,hr*0.24,hr*0.2);stroke('#b8b0a0',1*s);ctx.strokeRect(X-hr*0.12,ey-hr*0.14,hr*0.24,hr*0.2);
  ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fillRect(X-hr*0.6,ey-hr*0.2,hr*0.1,hr*0.07);ctx.fillRect(X+hr*0.24,ey-hr*0.2,hr*0.1,hr*0.07);ctx.restore();};}

// ---- the wardrobe: locked gear comes off when you leave ----
function wdStripLocked(){const S=G.save.wardrobe;if(!S)return;for(const k in S){const w=S[k];if(!w||typeof w!=='object')continue;for(const sl in w){if(sl==='weapon'||sl[0]==='_')continue;if(w[sl]&&wdAchLocked(k,w[sl]))w[sl]=null;}}}
{const _uh=updHub;updHub=function(){const was=!!(G.hub&&G.hub.wd);const r=_uh.apply(this,arguments);if(was&&!(G.hub&&G.hub.wd)){wdStripLocked();saveGame();}return r;};}

// ---- a small note when gear unlocks ----
const WD_NOTES=[];
function wdItemsFor(achId){const out=[];for(const it in WD_ACH)if(WD_ACH[it]===achId)out.push(WD_NAMES[it]||it);return out;}
{const _as=achScan;achScan=function(quiet){const before=Object.assign({},G.save.ach||{});const r=_as.apply(this,arguments);if(quiet)return r;
  for(const id in (G.save.ach||{}))if(!before[id]){const it=wdItemsFor(id);if(it.length)WD_NOTES.push({names:it,t:0});}return r;};}
function inCutscene(){return G.state==='cut'||!!G.cut||!!(typeof CUTDRAW!=='undefined'&&CUTDRAW&&G.state!=='play'&&G.state!=='hub');}
{const _u=update;update=function(){
  // hold pop-ups while a cutscene plays
  const hold=inCutscene()&&typeof ACHQ!=='undefined'&&ACHQ.length;let sv=null;if(hold){sv=ACHQ.splice(0);}
  try{return _u.apply(this,arguments);}finally{if(sv)ACHQ.unshift(...sv);
   if(WD_NOTES.length&&!inCutscene()){const n=WD_NOTES[0];n.t++;if(n.t>200)WD_NOTES.shift();}}};}
{const _d=draw;draw=function(){const hold=inCutscene()&&typeof ACHQ!=='undefined'&&ACHQ.length;let sv=null;if(hold)sv=ACHQ.splice(0);
  try{_d.apply(this,arguments);}finally{if(sv)ACHQ.unshift(...sv);}
  if(!WD_NOTES.length||inCutscene())return;const n=WD_NOTES[0];const k=n.t<18?n.t/18:n.t>180?(200-n.t)/20:1,e=1-Math.pow(1-clamp(k,0,1),3);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const w=300,h=52,x=24-(1-e)*(w+40),y=H-h-24;ctx.globalAlpha=clamp(k,0,1);
  ctx.fillStyle='rgba(14,12,20,0.9)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,12):ctx.rect(x,y,w,h);ctx.fill();ctx.strokeStyle='#58d8a0';ctx.lineWidth=2;ctx.stroke();
  // a little hanger
  stroke('#58d8a0',3);ctx.beginPath();ctx.arc(x+28,y+16,4,Math.PI,TAU*0.9);ctx.stroke();line(x+28,y+20,x+14,y+34);line(x+28,y+20,x+42,y+34);line(x+14,y+34,x+42,y+34);
  text('NEW IN THE WARDROBE',x+56,y+17,10,'#58d8a0','left',FONT,'900');text(n.names.join(', '),x+56,y+36,16,'#fff','left',FONT,'900');ctx.restore();};}

// ---- settings ----
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>dropHoldOn()?'On':'Off';const cyc=()=>{s.dropHold=dropHoldOn()?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='CONTROLS'||out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;const grp=out.some(o=>o.group==='CONTROLS')?'CONTROLS':'GAMEPLAY';
  out.splice(at,0,{name:'Hold down to drop',label:'Hold down to drop: '+v(),value:v(),adj:cyc,act:cyc,group:grp});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Hold down to drop']="On: hold Down (stick or key) for a moment on a thin platform to drop through it. Down + Jump still works too. Off: only Down + Jump.";
  return out;};}
