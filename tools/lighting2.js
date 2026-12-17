// ===================== LIGHTING 2: characters are lit, not just darkened =====================
// Every fighter (you, enemies, bosses) gets a rim of light on the side facing the nearest light and a soft
// shadow thrown away from it. With no light nearby, the moon (night) or sun (day) does the same, softer.
// Bright places also get sun shafts and a warm/cool colour grade.
GFX_DEF.charlight='on';
GFX_ROWS.splice(3,0,['charlight','Character lighting',[['off','Off'],['on','On']]]);
const OFFL=document.createElement('canvas');OFFL.width=8;OFFL.height=8;const ofl=OFFL.getContext('2d');
let LIGHTS_T=-1,LIGHTS=[];
function sceneLights(){if(LIGHTS_T===G.t)return LIGHTS;LIGHTS_T=G.t;const L=[];const p=G.player;
 if(p&&!p.dead)L.push({x:p.cx,y:p.cy-10,col:p.color||'#ffffff',r:300,s:0.75,src:p});
 if(G.boss&&G.bossStarted&&!G.boss.dead)L.push({x:G.boss.cx,y:G.boss.cy,col:G.boss.aura||G.boss.color||'#ffffff',r:340,s:0.8,src:G.boss});
 if(G.L)for(const k of G.L.checks)L.push({x:k.x,y:k.y-40,col:'#ffd890',r:k.on?320:240,s:k.on?1:0.7});
 for(const h of (G.hazards||[]).slice(0,8))L.push({x:h.x+(h.w||0)/2,y:h.y+(h.h||0)/2,col:h.color||'#ff9a50',r:220,s:0.8});
 for(const o of (G.projs||[]))if(!o.dead)L.push({x:o.x,y:o.y,col:o.color||'#ffffff',r:170,s:0.8});
 if(typeof extraLights==='function')extraLights(L);
 LIGHTS=L;return L;}
function keyLight(){const key=typeof themeKey==='function'?themeKey():'';const amb=AMB[key]!=null?AMB[key]:0.15;const day=amb<0.15;
 return day?{ux:-0.55,uy:-0.83,col:'rgba(255,240,205,0.85)',k:0.55,day}:{ux:-0.6,uy:-0.8,col:'rgba(170,195,255,0.75)',k:0.45,day};}
function litParams(self){const cx=self.cx,cy=self.cy;let best=null,bk=0;
 for(const l of sceneLights()){if(l.src===self)continue;const d=Math.hypot(l.x-cx,l.y-cy);if(d>=l.r)continue;const k=l.s*(1-d/l.r);if(k>bk){bk=k;best=l;}}
 const K=keyLight();
 if(best&&bk>0.12){const dx=best.x-cx,dy=best.y-cy,d=Math.hypot(dx,dy)||1;return {ux:dx/d,uy:dy/d,col:hexA(best.col,Math.min(1,0.55+bk)),k:Math.min(1,bk*1.4),day:K.day};}
 return {ux:K.ux,uy:K.uy,col:K.col,k:K.k,day:K.day};}
function rawIdentity(c){if(c===MAINCTX)_mst(1,0,0,1,0,0);else c.setTransform(1,0,0,1,0,0);}
function litDraw(self,orig,args,isBoss){const g=GFX();
 if(g.charlight==='off'||(G.state!=='play'&&G.state!=='pause')||self.giant||!isFinite(self.cx)||!isFinite(self.cy))return orig.apply(self,args);
 const M=ctx.getTransform();const sc=Math.hypot(M.a,M.b);const P=M.transformPoint(new DOMPoint(self.cx,self.cy));
 let S,ox,oy;
 if(isBoss){S=0;ox=0;oy=0;if(OFFL.width!==cv.width||OFFL.height!==cv.height){OFFL.width=cv.width;OFFL.height=cv.height;}}
 else{const base=Math.max(self.w||30,self.h||60)*(self.scale||1);S=Math.ceil(clamp(base*4.2,260,700)*sc);if(OFFL.width<S||OFFL.height<S){OFFL.width=Math.max(OFFL.width,S);OFFL.height=Math.max(OFFL.height,S);}ox=P.x-S/2;oy=P.y-S/2;
  if(P.x<-S||P.y<-S||P.x>cv.width+S||P.y>cv.height+S)return orig.apply(self,args);}
 const Wd=isBoss?OFFL.width:S,Hd=isBoss?OFFL.height:S;
 ofl.setTransform(1,0,0,1,0,0);ofl.globalAlpha=1;ofl.globalCompositeOperation='source-over';ofl.filter='none';ofl.clearRect(0,0,Wd,Hd);
 ofl.setTransform(M.a,M.b,M.c,M.d,M.e-ox,M.f-oy);ofl.globalAlpha=ctx.globalAlpha;
 let r;withCtx(ofl,()=>{r=orig.apply(self,args);});
 const L=litParams(self);const z=sc;
 const QF=spdOn(),rx=QF?(Math.round(L.ux*4.4*z)/2).toFixed(1):(L.ux*2.2*z).toFixed(1),ry=QF?(Math.round(L.uy*4.4*z)/2).toFixed(1):(L.uy*2.2*z).toFixed(1);
 const sx=(-L.ux*(L.day?12:9)*z).toFixed(1),sy=((-L.uy*4+3)*z).toFixed(1),sa=L.noShadow?0:(L.day?0.32:0.42)*Math.max(0.5,L.k);
 ctx.save();rawIdentity(ctx);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;ctx.shadowColor='rgba(0,0,0,0)';
 // contact shadow on the floor
 if(self.ground!==false&&!isBoss){const F=M.transformPoint(new DOMPoint(self.cx,self.y+(self.h||60)));ctx.fillStyle=`rgba(0,0,0,${0.22})`;ctx.beginPath();ctx.ellipse(F.x,F.y-1*z,(self.w||24)*0.9*z,4*z,0,0,TAU);ctx.fill();}
 // the character's own shadow: their exact stickman pose, stretched away from the light, standing on their feet
 if(!isBoss&&self.ground!==false&&typeof stickShadow==='function')stickShadow(self,M,ox,oy,Wd,Hd,z);
 ctx.filter=`drop-shadow(${rx}px ${ry}px 0px ${QF?spdCol(L.col):L.col})`;
 ctx.drawImage(OFFL,0,0,Wd,Hd,ox,oy,Wd,Hd);ctx.filter='none';ctx.restore();
 return r;}
{const _pd=Player.prototype.draw;Player.prototype.draw=function(...a){if(this.isAlly||this!==G.player)return litDraw(this,_pd,a,false);return litDraw(this,_pd,a,false);};}
for(const C of [Fighter,Flyer]){if(!C||!Object.prototype.hasOwnProperty.call(C.prototype,'draw'))continue;const _d=C.prototype.draw;C.prototype.draw=function(...a){return litDraw(this,_d,a,false);};}
for(const C of [Boss,BossX,Red,Purple,Navy,Green,Black,Magenta,Blanks,Eraser,Static]){if(!C||!Object.prototype.hasOwnProperty.call(C.prototype,'draw'))continue;const _d=C.prototype.draw;C.prototype.draw=function(...a){return litDraw(this,_d,a,true);};}
// ---------- bright places: sun shafts + colour grade (light adds, not just darkens) ----------
{const _dl=drawLighting;drawLighting=function(){_dl();const g=GFX();if(g.light==='off'||!G.L)return;const key=themeKey();const amb=AMB[key]!=null?AMB[key]:0.15;
  ctx.save();
  if(amb<0.05){ // day: warm light from the top-left, cool in the shadows
   ctx.globalCompositeOperation='soft-light';const gr=ctx.createLinearGradient(0,0,W*0.6,H);gr.addColorStop(0,'rgba(255,220,160,0.45)');gr.addColorStop(1,'rgba(40,60,120,0.35)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
   ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x0=((i*310-G.cam.x*0.15+G.t*0.15)%(W+600)+W+600)%(W+600)-300,a=0.035+0.02*Math.sin(G.t*0.01+i*1.7);
    const sg=ctx.createLinearGradient(x0,0,x0+260,H);sg.addColorStop(0,`rgba(255,240,200,${a})`);sg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+70,0);ctx.lineTo(x0+430,H);ctx.lineTo(x0+260,H);ctx.closePath();ctx.fill();}}
  else{ // night: cool grade, lights keep their warmth
   ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(60,80,150,0.28)';ctx.fillRect(0,0,W,H);}
  ctx.restore();};}
