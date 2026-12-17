// ===================== REMASTER: Graphics tab · ray-traced lighting · better rain · subtle depth · accessory physics ·
// =====================            Yellow & Violet's cabin · workshop (Index + style bench) · Future Yellow styles (Part IV)
// Everything here sits on top of the original game; nothing above is changed.

// ---------- graphics settings ----------
const GFX_DEF={res:null,light:'ray',shadows:'med',glow:'subtle',rain:'better',rainAmt:'normal',depth:'subtle',accphys:'full'};
function GFX(){const s=G.save.set;s.gfx=Object.assign({},GFX_DEF,s.gfx||{});return s.gfx;}
const GFX_ROWS=[
 ['res','Resolution',[[0.75,'Low'],[1,'Standard'],[1.5,'High'],[2,'Ultra']]],
 ['light','Lighting',[['off','Off'],['classic','Classic'],['ray','Ray-traced']]],
 ['shadows','Shadow detail',[['low','Low'],['med','Medium'],['high','High']]],
 ['glow','Light glow',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['rain','Rain',[['off','Off'],['classic','Classic'],['better','Better']]],
 ['rainAmt','Rain amount',[['light','Light'],['normal','Normal'],['heavy','Heavy']]],
 ['depth','Depth & parallax',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['accphys','Accessory physics',[['full','Full'],['calm','Calm']]]];
function gfxResNow(){const g=GFX();if(g.res!=null)return g.res;return G.save.set.hires===false?1:Math.min(2,Math.max(1.5,(window.devicePixelRatio||1)));}
applyRes=function(){RS=gfxResNow();cv.width=Math.round(W*RS);cv.height=Math.round(H*RS);_mst(RS,0,0,RS,0,0);};
applyRes();
function gfxVal(key){const r=GFX_ROWS.find(x=>x[0]===key),g=GFX();let v=g[key];if(key==='res'&&v==null)v=gfxResNow();
 const i=r[2].findIndex(o=>o[0]===v);return i<0?(key==='res'?r[2].reduce((b,o,k)=>Math.abs(o[0]-v)<Math.abs(r[2][b][0]-v)?k:b,0):0):i;}
function gfxStep(key,d){const r=GFX_ROWS.find(x=>x[0]===key),g=GFX();const i=(gfxVal(key)+d+r[2].length)%r[2].length;g[key]=r[2][i][0];
 if(key==='res'){G.save.set.hires=g.res>1;applyRes();}saveGame();SFX.blip&&SFX.blip();}
const GFXUI={sel:0,from:'settings'};
// Settings: the Display "Resolution" row becomes "Graphics…" (resolution lives in the Graphics tab now)
{const _si=settingsItems;settingsItems=function(){const it=_si();const k=it.findIndex(x=>x.name==='Resolution');
  const row={name:'Graphics…',label:'Graphics…',value:'Resolution, lighting…',group:k>=0?it[k].group:'DISPLAY',
   act:()=>{GFXUI.sel=0;GFXUI.from=G.state;GFXUI.back=G.menuSel;G.state='graphics';SFX.select&&SFX.select();}};
  if(k>=0)it.splice(k,1,row);else it.splice(Math.max(0,it.length-3),0,row);return it;};}
function gfxItems(){return GFX_ROWS.map(r=>({name:r[1],value:r[2][gfxVal(r[0])][1],key:r[0]})).concat([{name:'Back',back:true}]);}
function updGraphics(){const its=gfxItems(),n=its.length;let s=GFXUI.sel;
 if(pressed('up'))s=(s-1+n)%n;if(pressed('down'))s=(s+1)%n;if(s!==GFXUI.sel){GFXUI.sel=s;SFX.blip&&SFX.blip();}
 const it=its[GFXUI.sel];
 if(it.key&&pressed('left'))gfxStep(it.key,-1);if(it.key&&pressed('right'))gfxStep(it.key,1);
 const ck=takeClick();if(ck&&GFXUI.rects){GFXUI.rects.forEach((r,i)=>{if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h){GFXUI.sel=i;const t=its[i];t.back?gfxBack():gfxStep(t.key,ck.x<r.x+r.w*0.55?-1:1);}});}
 if(pressed('confirm')||pressed('attack')){it.back?gfxBack():gfxStep(it.key,1);}
 if(pressed('back')||pressed('pause'))gfxBack();}
function gfxBack(){G.state=GFXUI.from||'settings';G.menuSel=GFXUI.back||0;SFX.blip&&SFX.blip();}
function drawGraphics(){if(G.from==='pause'&&typeof drawPlay==='function'&&G.L)drawPlay();else drawTitleScene();ctx.fillStyle='rgba(4,4,12,0.72)';ctx.fillRect(0,0,W,H);
 brushText('GRAPHICS',W/2,62,46,'#fff','center','#000');
 const its=gfxItems(),PX=W/2-330,PW=660,row=34,fs=18;let y=112;const rects=[];
 ctx.fillStyle='rgba(255,255,255,0.05)';ctx.fillRect(PX-20,90,PW+40,H-160);stroke('rgba(255,255,255,0.15)',2);ctx.strokeRect(PX-20,90,PW+40,H-160);
 its.forEach((it,i)=>{if(it.back)y+=14;const sel=i===GFXUI.sel,cy=y+row/2;
  if(sel){ctx.fillStyle='rgba(247,210,26,0.16)';ctx.fillRect(PX-10,y,PW+20,row);ctx.fillStyle='#f7d21a';ctx.fillRect(PX-10,y,4,row);}
  text(it.name,PX+8,cy+6,fs,sel?'#fff':'#cfcfd8','left',FONT,'700');
  if(it.value){const vx=PX+PW-8;text(it.value,vx-22,cy+6,fs,sel?'#f7d21a':'#9aa0b4','right',FONT,'700');
   if(sel){ctx.font=`700 ${fs}px ${FONT}`;text('◀',vx-22-ctx.measureText(it.value).width-14,cy+6,14,'#f7d21a','center',FONT,'900');text('▶',vx-6,cy+6,14,'#f7d21a','center',FONT,'900');}}
  rects.push({x:PX-10,y,w:PW+20,h:row});y+=row;});
 GFXUI.rects=rects;
 const tips={res:'How sharp the game is drawn. Lower = faster on old PCs.',light:'Ray-traced: light is blocked by walls and floors and casts real shadows.',shadows:'More rays = smoother shadow edges.',
  glow:'Coloured glow from lights onto the world.',rain:'Better: three depths of rain, splashes and mist.',rainAmt:'How hard it rains.',depth:'Soft haze and drifting dust between the background layers.',accphys:'Scarves, headbands and bows swing with the wind and your moves.'};
 const t=its[GFXUI.sel];if(t.key)text(tips[t.key]||'',W/2,H-52,15,'#9aa0b4','center',FONT,'700');
 text('↑ ↓ choose   ◀ ▶ change   '+keyName('back')+' back',W/2,H-16,14,'#8a8fa0','center',FONT,'700');}
{const _u=update;update=function(){REM_TICK++;if(G.state==='graphics'){updGraphics();G.t++;return;}_u();remTick();};}
{const _d=draw;draw=function(){if(G.state==='graphics'){ctx.save();try{drawGraphics();}finally{ctx.restore();}return;}_d();};}
var REM_TICK=REM_TICK||0;

// ---------- accessory physics: always on, always attached ----------
// The ropes used to step once per *drawn* frame, so on 120/144Hz screens scarves flew around and
// after a respawn/cut they stretched across the screen. Now: one physics step per game tick, and the
// whole rope moves with its owner when they teleport. Rope length follows the character's size.
{const _ru=Rope.prototype.update;Rope.prototype.update=function(ax,ay,wx){
  if(!isFinite(ax)||!isFinite(ay))return;
  if(this.ok){const P=this.p,dx=ax-P[0].x,dy=ay-P[0].y;
   if(P.some(q=>!isFinite(q.x)||!isFinite(q.y))){this.p=[];this.ok=false;}
   else if(dx*dx+dy*dy>80*80||this._tk===REM_TICK){for(const q of P){q.x+=dx;q.y+=dy;q.px+=dx;q.py+=dy;}if(this._tk===REM_TICK)return;}}
  this._tk=REM_TICK;const g=GFX();_ru.call(this,ax,ay,g.accphys==='calm'?wx*0.5:wx);};}
{const _ar=accRope;accRope=function(o,key,n,len){const r=_ar(o,key,n,len);r.len=len;return r;};}

// ---------- rain: three depths, splashes, mist ----------
const _rainOld=drawRainLayer;
drawRainLayer=function(t,dens,alpha,ground){const g=GFX();if(g.rain==='off')return;const amt={light:0.6,normal:1,heavy:1.6}[g.rainAmt]||1;
 if(g.rain==='classic')return _rainOld(t,dens*amt,alpha,ground);
 ctx.save();ctx.lineCap='round';const wind=0.22;const RX=typeof rainCamX==='function'?rainCamX():0;
 const L3=[[150,9,10,0.7,'150,165,200',0.22],[110,15,18,1.1,'170,190,225',0.38],[34,26,34,2.2,'205,222,250',0.6]];
 L3.forEach(([n0,sp,len,w,c,a],L)=>{const n=Math.round(n0*dens*amt);stroke(`rgba(${c},${a*alpha})`,w);ctx.beginPath();
  for(let i=0;i<n;i++){const ph=hash(i*7+L*999),y=((ph*H*2+t*sp)%(H+80))-40,x=((hash(i*13+L*17)*(W+300)-t*sp*wind-RX*[0.45,0.75,1][L])%(W+300)+W+300)%(W+300)-150-y*wind;ctx.moveTo(x,y);ctx.lineTo(x-len*wind,y+len);}ctx.stroke();
  if(L===2){ctx.fillStyle=`rgba(235,245,255,${0.55*alpha})`;for(let i=0;i<n;i+=3){const ph=hash(i*7+L*999),y=((ph*H*2+t*sp)%(H+80))-40,x=((hash(i*13+L*17)*(W+300)-t*sp*wind-RX*[0.45,0.75,1][L])%(W+300)+W+300)%(W+300)-150-y*wind;ctx.fillRect(x-len*wind-1,y+len-1,2,2);}}});
 // mist hanging low
 const mg=ctx.createLinearGradient(0,H*0.55,0,H);mg.addColorStop(0,'rgba(170,185,215,0)');mg.addColorStop(1,`rgba(170,185,215,${0.12*alpha*Math.min(1.4,amt)})`);ctx.fillStyle=mg;ctx.fillRect(0,H*0.55,W,H*0.45);
 if(ground!=null){stroke(`rgba(200,218,245,${0.55*alpha})`,1.2);const ns=Math.round(30*amt);for(let i=0;i<ns;i++){const ph=(t*0.9+i*17)%26,x=(hash(i*31+((t/26)|0)*7)*W)|0;
   if(ph<10){const r=ph*1.3;ctx.beginPath();ctx.ellipse(x,ground+2,r*1.7,r*0.4,0,0,TAU);ctx.stroke();if(ph<4){ctx.fillStyle=`rgba(220,235,255,${0.6*alpha})`;ctx.fillRect(x-3-ph,ground-ph*2.5,2,2);ctx.fillRect(x+2+ph,ground-ph*2.2,2,2);}}}}
 ctx.restore();};

// ---------- subtle depth: haze between background layers + slow drifting dust ----------
for(const k in THEMES){const th=THEMES[k];if(!th||typeof th.bg!=='function'||th.__depth)continue;const _bg=th.bg;th.__depth=true;
 th.bg=function(cx,t){_bg.apply(this,arguments);try{depthPass(this,cx,t);}catch(e){}};}
function depthPass(th,cx,t){const g=GFX();if(g.depth==='off')return;const k=g.depth==='strong'?1.8:1;const dark=!!th.dark;
 ctx.save();const c=dark?'150,160,200':'255,250,240';
 const hz=ctx.createLinearGradient(0,H*0.3,0,H*0.86);hz.addColorStop(0,`rgba(${c},0)`);hz.addColorStop(0.7,`rgba(${c},${0.07*k})`);hz.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=hz;ctx.fillRect(0,H*0.3,W,H*0.56);
 for(let L=0;L<2;L++){const sp=L?0.35:0.15,n=L?18:26;ctx.fillStyle=`rgba(${dark?'210,220,255':'255,255,255'},${(L?0.28:0.16)*k})`;
  for(let i=0;i<n;i++){const x=((hash(i*5+L*77)*(W+200)-cx*sp-t*(0.1+L*0.15))%(W+200)+W+200)%(W+200)-100,y=H*0.15+hash(i*9+L*31)*H*0.6+Math.sin(t*0.01+i)*10;ctx.beginPath();ctx.arc(x,y,L?1.8:1.1,0,TAU);ctx.fill();}}
 ctx.restore();}

// ---------- ray-traced lighting ----------
// Each light shoots rays through the tile grid; walls and floors stop them, so light has real shadows.
const LT=document.createElement('canvas');LT.width=W/2;LT.height=H/2;const lt=LT.getContext('2d');
const LG2=document.createElement('canvas');LG2.width=W/2;LG2.height=H/2;const lg2=LG2.getContext('2d');
function rayPoly(x0,y0,R,N){const pts=[];const c0=Math.floor(x0/TILE),r0=Math.floor(y0/TILE);
 for(let i=0;i<N;i++){const a=i/N*TAU,dx=Math.cos(a),dy=Math.sin(a);let c=c0,r=r0;const sx=dx>0?1:-1,sy=dy>0?1:-1;
  const tdx=Math.abs(TILE/(dx||1e-9)),tdy=Math.abs(TILE/(dy||1e-9));let tmx=dx>0?((c+1)*TILE-x0)/dx:dx<0?(c*TILE-x0)/dx:1e9,tmy=dy>0?((r+1)*TILE-y0)/dy:dy<0?(r*TILE-y0)/dy:1e9;
  let d=0,hit=false;for(let k=0;k<40&&d<R;k++){if(tmx<tmy){d=tmx;tmx+=tdx;c+=sx;}else{d=tmy;tmy+=tdy;r+=sy;}if(d>=R)break;if(tileAt(c,r)===1){hit=true;break;}}
  const dd=Math.min(R,hit?d+5:R);pts.push([x0+dx*dd,y0+dy*dd]);}
 return pts;}
function rayLight(ctx2,x,y,R,s,col){if(!isFinite(x)||!isFinite(y))return;const [sx,sy]=w2s(x,y),z=G.cam.z||1;const X=sx/2,Y=sy/2,RR=R*z/2;
 if(X<-RR||X>LT.width+RR||Y<-RR||Y>LT.height+RR)return;
 const N={low:72,med:140,high:260}[GFX().shadows]||140;
 // light starts a little inside the body so it isn't buried in the floor tile
 let ox=x,oy=y;if(tileAt(Math.floor(ox/TILE),Math.floor(oy/TILE))===1)oy-=TILE*0.6;
 const P=rayPoly(ox,oy,R,N);const gr=ctx2.createRadialGradient(X,Y,0,X,Y,RR);gr.addColorStop(0,col||`rgba(0,0,0,${s})`);gr.addColorStop(col?1:0.55,col?'rgba(0,0,0,0)':`rgba(0,0,0,${s*0.7})`);if(!col)gr.addColorStop(1,'rgba(0,0,0,0)');
 ctx2.fillStyle=gr;ctx2.beginPath();P.forEach((p,i)=>{const [qx,qy]=w2s(p[0],p[1]);i?ctx2.lineTo(qx/2,qy/2):ctx2.moveTo(qx/2,qy/2);});ctx2.closePath();ctx2.fill();}
function hexA(c,a){if(!c||c[0]!=='#')return `rgba(255,255,255,${a})`;let h=c.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h.slice(0,6),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
const _drawLight0=drawLighting;
drawLighting=function(){const g=GFX();if(g.light==='off')return;if(g.light==='classic'||!G.L||!G.player||!G.L.grid)return _drawLight0();
 const key=themeKey();const amb=AMB[key]!=null?AMB[key]:0.15;
 // keep the original fog bands
 ctx.save();const fogC=G.L.theme.dark?'rgba(160,170,200,':'rgba(255,255,255,';for(let i=0;i<3;i++){const sp=0.4+i*0.35,y=H*0.5+i*70,off=-(G.cam.x*sp+G.t*(0.2+i*0.1))%(W*1.5);
  ctx.globalAlpha=0.05+i*0.02;ctx.fillStyle=fogC+'1)';for(let k=-1;k<3;k++){ctx.beginPath();ctx.ellipse(off+k*W*1.5+W*0.4,y,W*0.55,30+i*10,0,0,TAU);ctx.fill();}}ctx.restore();
 const p=G.player;
 if(amb<0.05){ // bright places: no darkness, just a soft contact shadow under everyone
  ctx.save();ctx.fillStyle='rgba(0,0,0,0.18)';const sh=(e)=>{if(!e||e.dead)return;const [sx,sy]=w2s(e.cx,e.y+e.h);ctx.beginPath();ctx.ellipse(sx,sy,18*(G.cam.z||1),4*(G.cam.z||1),0,0,TAU);ctx.fill();};
  sh(p);for(const e of G.enemies)sh(e);ctx.restore();return;}
 // darkness
 lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.filter='none';lc.clearRect(0,0,LC.width,LC.height);lc.fillStyle=`rgba(${AMBC[key]||'0,0,12'},${amb})`;lc.fillRect(0,0,LC.width,LC.height);
 // light shapes, traced against the level
 lt.setTransform(1,0,0,1,0,0);lt.globalCompositeOperation='source-over';lt.clearRect(0,0,LT.width,LT.height);lt.globalCompositeOperation='lighter';
 rayLight(lt,p.cx,p.cy-6,p.power?430:340,0.95);
 if(G.boss&&G.bossStarted)rayLight(lt,G.boss.cx,G.boss.cy,280,0.6);
 for(const k of G.L.checks)rayLight(lt,k.x*TILE,(k.y||13)*TILE-20,220,0.8);
 let nh=0;for(const h of G.hazards){if(nh++>6)break;rayLight(lt,h.x+(h.w||0)/2,h.y+(h.h||0)/2,170,0.7);}
 for(const o of G.projs)if(!o.dead)rayLight(lt,o.x,o.y,120,0.8);
 lc.globalCompositeOperation='destination-out';lc.filter='blur(3px)';lc.drawImage(LT,0,0);lc.filter='none';
 // small sparks, fire and slashes still punch little holes (cheap)
 const hole=(x,y,r,s)=>{const [sx,sy]=w2s(x,y);const X=sx/2,Y=sy/2,R=r*(G.cam.z||1)/2;if(!isFinite(X)||!isFinite(Y)||R<=0)return;if(X<-R||X>LC.width+R||Y<-R||Y>LC.height+R)return;const gr=lc.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,`rgba(0,0,0,${s})`);gr.addColorStop(1,'rgba(0,0,0,0)');lc.fillStyle=gr;lc.fillRect(X-R,Y-R,R*2,R*2);};
 let n=0;for(const q of G.parts){if(n>40)break;if(q.type==='fire'||q.type==='spark'||q.type==='star'||q.type==='boltp'){hole(q.x,q.y2||q.y,q.type==='boltp'?260:(q.type==='fire'&&typeof fireSoftOn==='function'&&fireSoftOn()?68:90),q.type==='fire'&&typeof fireSoftOn==='function'&&fireSoftOn()?0.48:0.6);n++;}}
 for(const s of G.slashes)hole(s.x||p.cx,s.y||p.cy,140,0.5);
 ctx.drawImage(LC,0,0,W,H);
 // coloured glow that the walls also block
 if(g.glow!=='off'){const gs=g.glow==='strong'?0.34:0.17;lg2.setTransform(1,0,0,1,0,0);lg2.globalCompositeOperation='source-over';lg2.clearRect(0,0,LG2.width,LG2.height);lg2.globalCompositeOperation='lighter';
  rayLight(lg2,p.cx,p.cy-6,260,1,hexA(p.color,gs*amb/0.4));
  if(G.boss&&G.bossStarted)rayLight(lg2,G.boss.cx,G.boss.cy,240,1,hexA(G.boss.aura||G.boss.color,gs*0.8*amb/0.4));
  for(const o of G.projs)if(!o.dead)rayLight(lg2,o.x,o.y,110,1,hexA(o.color||'#ffffff',gs*amb/0.4));
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.filter='blur(4px)';ctx.drawImage(LG2,0,0,W,H);ctx.filter='none';ctx.restore();}};

// ---------- Future Yellow's styles (Part IV, picked at the workshop bench) ----------
const YSTYLES=[
 {id:'normal',name:'Classic',col:'#f7d21a',desc:'Yellow as he always fought.'},
 {id:'fire',name:'Ember',col:'#ff6a1a',desc:'Hits set enemies burning for a few seconds.'},
 {id:'ice',name:'Frost',col:'#8fe0ff',desc:'Hits freeze enemies slow. (Bosses shrug it off.)'},
 {id:'electric',name:'Storm',col:'#fff36a',desc:'Every hit sparks to the nearest other enemy.'},
 {id:'pole',name:'Pole',col:'#3ad84a',desc:'Green taught him: hits knock enemies further and higher.'}];
function yStyle(){const p=G.player;if(!p||p.ch!=='yellowF')return null;const id=G.save.yStyle||'normal';return id==='normal'?null:YSTYLES.find(s=>s.id===id);}
function styleHit(t,h){const st=yStyle();if(!st||!h||h.zap||h.burn)return;
 if(st.id==='pole'){h.kb=(h.kb||4)*1.4;h.ang=Math.min(80,(h.ang||20)+12);}}
function styleAfter(t,h){const st=yStyle();if(!st||!h||h.zap||h.burn||!t)return;const x=t.cx,y=t.cy;
 if(st.id==='fire'){t._burn=120;for(let k=0;k<6;k++)addPart({x:x+rand(-12,12),y:y+rand(-20,10),vx:rand(-1.5,1.5),vy:-rand(1,4),color:k%2?'#ff6a1a':'#ffd84a',type:'spark',size:4,life:18});}
 else if(st.id==='ice'){if('slowT' in t||t instanceof Fighter||t instanceof Flyer)t.slowT=Math.max(t.slowT||0,90);for(let k=0;k<6;k++)addPart({x:x+rand(-14,14),y:y+rand(-20,10),vx:rand(-1,1),vy:rand(-2,1),color:k%2?'#ffffff':'#8fe0ff',type:'spark',size:3,life:20});}
 else if(st.id==='electric'){let best=null,bd=240;const all=G.enemies.concat(G.boss&&G.bossStarted?[G.boss]:[]);for(const e of all){if(!e||e===t||e.dead||e.ko)continue;const d=Math.hypot(e.cx-x,e.cy-y);if(d<bd){bd=d;best=e;}}
  if(best){const ok=best.takeHit?best.takeHit({dmg:1,ang:30,kb:3,gr:0.03,dir:sign(best.cx-x)||1,zap:true}):best.hurt&&best.hurt(1,sign(best.cx-x)||1,'tool');
   let px=x,py=y;for(let k=1;k<=5;k++){const qx=lerp(x,best.cx,k/5)+(k<5?rand(-10,10):0),qy=lerp(y,best.cy,k/5)+(k<5?rand(-10,10):0);addPart({type:'line',x:px,y:py,x2:qx,y2:qy,color:k%2?'#fff':'#fff36a',size:3,life:9});px=qx;py=qy;}}}}
for(const C of [Fighter,Flyer,Boss,BossX,Red,Purple,Navy,Green,Black,Magenta,Blanks,Eraser,Static]){if(!C||!C.prototype)continue;
 for(const m of ['takeHit']){if(!Object.prototype.hasOwnProperty.call(C.prototype,m))continue;const _f=C.prototype[m];if(_f.__ys)continue;
  const w=function(h){const fromP=h&&h.from&&h.from===G.player;if(fromP)styleHit(this,h);const r=_f.call(this,h);if(fromP&&r!==false)styleAfter(this,h);return r;};w.__ys=true;C.prototype[m]=w;}}
function remTick(){if(G.state!=='play'||!G.player)return;const st=yStyle();
 // burning enemies
 const all=G.enemies.concat(G.boss&&G.bossStarted?[G.boss]:[]);
 for(const e of all){if(!e||!(e._burn>0))continue;e._burn--;if(e.dead||e.ko){e._burn=0;continue;}
  if(REM_TICK%5===0)addPart({x:e.cx+rand(-10,10),y:e.cy+rand(-16,10),vx:rand(-0.5,0.5),vy:-rand(1,2.5),color:REM_TICK%10?'#ff6a1a':'#ffd84a',type:'spark',size:3,life:16});
  if(e._burn%40===0&&e.takeHit)e.takeHit({dmg:1,ang:0,kb:0.5,gr:0,dir:1,burn:true});}
 // a little of the style around Yellow himself
 if(st&&REM_TICK%7===0){const p=G.player;addPart({x:p.cx+rand(-12,12),y:p.cy+rand(-24,20),vx:rand(-0.4,0.4),vy:st.id==='ice'?rand(0.2,0.8):-rand(0.5,1.5),color:st.col,type:'spark',size:2.5,life:22});}}

// ---------- Yellow & Violet's house becomes a small cabin (Part IV) ----------
function cabinRooms(){return {
 living:{name:"The Cabin",cabin:true,w:1280,wall:'#6b4a2e',floor:'#5a3b22',props:[['window',300,190,150,120,'rain'],['fireplace',640],['rug',640,'#7a2a3a'],['couch',930,'#6a4a8a'],['flowers',470],['shelf',1080],['lamp',190]],
  doors:[{x:90,to:'street',front:true,sign:'OUT',toX:560,label:'Go out'},{x:780,to:'loft',stairs:true,sign:'LOFT',toX:120},{x:1200,to:'workshop',sign:'WORKSHOP',toX:110}]},
 loft:{name:"The Loft",cabin:true,loft:true,w:1280,wall:'#6b4a2e',floor:'#5a3b22',props:[['window',860,170,130,110,'rain'],['bigbed',560],['plant',250],['guitar',1100]],
  doors:[{x:120,to:'living',stairs:true,sign:'DOWN',toX:780}]},
 workshop:{name:"Yellow's Workshop",cabin:true,shed:true,w:1280,wall:'#5a4a3a',floor:'#4a3a2a',props:[['window',520,180,150,120,'rain'],['boxes',1060],['shelf',1180]],
  doors:[{x:110,to:'living',sign:'CABIN',toX:1200},{x:380,indexPc:true,sign:'INDEX',label:'Use'},{x:760,styleBench:true,sign:'STYLES',label:'Use'}]}};}
{const _fm=finalMap;finalMap=function(n){const M=_fm(n);if(M.__cabin)return M;const C=cabinRooms();
  for(const k of ['hall','rm_home','rm_violet','clinic'])delete M[k];Object.assign(M,C);
  if(M.street)M.street.doors=M.street.doors.map(d=>d.house==='y'?Object.assign({},d,{toX:90}):d);M.__cabin=true;return M;};}
{const _hc=hubCast;hubCast=function(n){const out=_hc(n);if(hubPartOf(n)!==3)return out;const M=finalMap(n);
  const re={rm_violet:'loft',rm_home:'loft',clinic:'living',hall:'living'};
  for(const c of out){if(re[c.room])c.room=re[c.room];const R=M[c.room];if(R)c.x=clamp(c.x,170,R.w-170);
   // don't stand on a door or the bench
   if(R)for(const d of R.doors)if(Math.abs(d.x-c.x)<80)c.x=clamp(d.x+(d.x<R.w/2?120:-120),170,R.w-170);}
  return out;};}
// log walls, beams and a plank floor
function cabinBg(R,cx){const base=HUB_FLOOR,t=G.t;ctx.fillStyle=R.wall;ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(-cx,0);
 for(let y=-10,i=0;y<base;y+=34,i++){const c=i%2?'#76512f':'#6b4a2e';ctx.fillStyle=R.shed?(i%2?'#64523e':'#5a4a3a'):c;ctx.fillRect(0,y,R.w,34);
  ctx.fillStyle='rgba(255,220,170,0.07)';ctx.fillRect(0,y+3,R.w,5);ctx.fillStyle='rgba(0,0,0,0.28)';ctx.fillRect(0,y+30,R.w,4);
  for(let x=(i*97)%180;x<R.w;x+=180+((x*7+i*13)%60)){ctx.fillStyle='rgba(40,24,10,0.35)';ctx.beginPath();ctx.ellipse(x,y+17,6,4,0,0,TAU);ctx.fill();}}
 // log ends at the corners and beams
 for(const x of [0,R.w]){for(let y=-10;y<base;y+=34){ctx.fillStyle='#8a6038';ctx.beginPath();ctx.ellipse(x,y+17,16,16,0,0,TAU);ctx.fill();stroke('#3a2410',2);ctx.stroke();stroke('rgba(58,36,16,0.5)',1);ctx.beginPath();ctx.arc(x,y+17,8,0,TAU);ctx.stroke();}}
 ctx.fillStyle='#3e2814';for(let x=160;x<R.w;x+=420){ctx.fillRect(x-14,0,28,base);}ctx.fillRect(0,0,R.w,28);
 if(R.loft){ctx.fillStyle='#3e2814';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R.w*0.25,0);ctx.lineTo(0,150);ctx.fill();ctx.beginPath();ctx.moveTo(R.w,0);ctx.lineTo(R.w*0.75,0);ctx.lineTo(R.w,150);ctx.fill();}
 for(const o of R.props||[])if(o[0]==='window'||o[0]==='poster'||o[0]==='frame')hfx(o,0,base);
 for(const o of R.props||[])if(o[0]==='rug')hfx(o,0,base);
 for(const o of R.props||[])if(!['window','poster','frame','rug'].includes(o[0]))hfx(o,0,base);
 ctx.fillStyle=R.floor;ctx.fillRect(0,base,R.w,H-base);ctx.fillStyle='rgba(0,0,0,0.22)';for(let y=base+18;y<H;y+=22)ctx.fillRect(0,y,R.w,2);
 stroke('rgba(0,0,0,0.25)',2);for(let y=base,i=0;y<H;y+=22,i++)for(let x=(i%2)*90;x<R.w;x+=180)line(x,y,x,y+22);line(0,base,R.w,base);
 ctx.fillStyle='rgba(0,0,0,0.12)';ctx.fillRect(0,base,R.w,14);
 // warm firelight
 const fp=(R.props||[]).find(o=>o[0]==='fireplace');if(fp){ctx.globalCompositeOperation='lighter';const fl=0.16+0.04*Math.sin(t*0.3)+0.03*Math.sin(t*0.71);const gr=ctx.createRadialGradient(fp[1],base-60,10,fp[1],base-60,520);gr.addColorStop(0,`rgba(255,150,60,${fl})`);gr.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=gr;ctx.fillRect(fp[1]-520,0,1040,H);ctx.globalCompositeOperation='source-over';}
 ctx.restore();}
{const _rb=roomBg;roomBg=function(R,cx){if(R&&R.cabin)return cabinBg(R,cx);return _rb(R,cx);};}
{const _hf=hfx;hfx=function(o,x,base){if(o[0]==='bigbed')return bigBed(o[1],base);if(o[0]!=='fireplace')return _hf(o,x,base);const cx=o[1],t=G.t;ctx.save();
  ctx.fillStyle='#6a6a70';ctx.fillRect(cx-110,base-190,220,190);stroke('#16110c',4);ctx.strokeRect(cx-110,base-190,220,190);
  ctx.fillStyle='rgba(0,0,0,0.18)';for(let y=base-190;y<base;y+=26)for(let x=cx-110+((y/26|0)%2)*22;x<cx+110;x+=44)ctx.fillRect(x,y,2,26);for(let y=base-190;y<base;y+=26)ctx.fillRect(cx-110,y,220,2);
  ctx.fillStyle='#4a2e18';ctx.fillRect(cx-130,base-200,260,18);ctx.strokeRect(cx-130,base-200,260,18);
  ctx.fillStyle='#120a06';ctx.beginPath();ctx.moveTo(cx-70,base);ctx.lineTo(cx-70,base-90);ctx.quadraticCurveTo(cx,base-140,cx+70,base-90);ctx.lineTo(cx+70,base);ctx.fill();
  stroke('#3a2410',6);line(cx-45,base-8,cx+40,base-18);line(cx-38,base-18,cx+46,base-6);
  for(let k=0;k<7;k++){const ph=(t*0.12+k*0.9)%1,fx=cx-36+k*12+Math.sin(t*0.2+k)*3,fh=40+Math.sin(t*0.25+k*1.7)*14;ctx.fillStyle=k%2?'rgba(255,120,30,0.9)':'rgba(255,200,60,0.9)';
   ctx.beginPath();ctx.moveTo(fx-9,base-12);ctx.quadraticCurveTo(fx-6,base-12-fh*0.6,fx+Math.sin(t*0.3+k)*4,base-12-fh);ctx.quadraticCurveTo(fx+6,base-12-fh*0.6,fx+9,base-12);ctx.fill();
   if(ph<0.5){ctx.fillStyle=`rgba(255,200,90,${1-ph*2})`;ctx.fillRect(fx,base-60-ph*120,2,2);}}
  ctx.restore();};}

// Yellow & Violet's one big shared bed
function bigBed(cx,base){ctx.save();const ol='#16110c';
 ctx.fillStyle='#5a3a22';ctx.fillRect(cx-200,base-150,26,150);ctx.fillRect(cx+174,base-100,26,100);stroke(ol,4);ctx.strokeRect(cx-200,base-150,26,150);ctx.strokeRect(cx+174,base-100,26,100);
 ctx.fillStyle='#6a4a2a';ctx.beginPath();ctx.moveTo(cx-200,base-150);ctx.quadraticCurveTo(cx-187,base-170,cx-174,base-150);ctx.fill();
 ctx.fillStyle='#4a2e18';ctx.fillRect(cx-174,base-40,348,22);ctx.strokeRect(cx-174,base-40,348,22);
 ctx.fillStyle='#f4f0e4';ctx.fillRect(cx-172,base-62,346,24);ctx.strokeRect(cx-172,base-62,346,24);
 // two pillows: yellow and violet
 ctx.fillStyle='#c9a8ff';ctx.beginPath();ctx.ellipse(cx-118,base-78,32,13,0.05,0,TAU);ctx.fill();stroke(ol,3);ctx.stroke();
 ctx.fillStyle='#ffe38a';ctx.beginPath();ctx.ellipse(cx-146,base-72,32,13,-0.06,0,TAU);ctx.fill();ctx.stroke();
 // patchwork quilt, yellow and violet squares
 const qx=cx-100,qw=272,qy=base-72,qh=36;for(let i=0;i<8;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?'#e8b20a':'#8a5ad8';ctx.fillRect(qx+i*qw/8,qy+j*qh/2,qw/8,qh/2);}
 stroke(ol,3);ctx.strokeRect(qx,qy,qw,qh);stroke('rgba(255,255,255,0.35)',1);for(let i=1;i<8;i++)line(qx+i*qw/8,qy,qx+i*qw/8,qy+qh);
 ctx.restore();}
// ---------- workshop: the Index computer and the style bench ----------
// Parts I–III: the computer on the workshop desk opens the Index too.
{const _hr=hubRoom;hubRoom=function(){const R=_hr();const h=G.hub;if(!R||!h||R.cabin||R.__idxDone)return R;
  if(h.room==='workshop'&&(R.props||[]).some(o=>o[0]==='desk'&&o[2]==='pc')){const d=(R.props.find(o=>o[0]==='desk'&&o[2]==='pc'))[1];
   if(!R.__idx)R.__idx=Object.assign({},R,{props:R.props.filter(o=>!(o[0]==='desk'&&o[2]==='pc')),doors:R.doors.concat([{x:d,indexPc:true,sign:'INDEX',label:'Use'}]),__idxDone:true});return R.__idx;}
  return R;};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(!d.indexPc&&!d.styleBench)return _dd(d,base,near);const x=d.x,t=G.t;ctx.save();
  if(d.indexPc){ctx.fillStyle='#7a5232';ctx.fillRect(x-80,base-80,160,12);stroke('#16110c',4);ctx.strokeRect(x-80,base-80,160,12);line(x-68,base-68,x-68,base);line(x+68,base-68,x+68,base);
   ctx.fillStyle='#1a1a22';ctx.fillRect(x-52,base-170,104,74);ctx.strokeRect(x-52,base-170,104,74);ctx.fillRect(x-8,base-96,16,16);
   ctx.fillStyle='#0c1a30';ctx.fillRect(x-46,base-164,92,62);ctx.fillStyle='#5fc8ff';text('INDEX',x,base-138,14,'#5fc8ff','center',FONT,'900');
   for(let k=0;k<3;k++){ctx.fillStyle=`rgba(95,200,255,${0.4+0.3*Math.sin(t*0.1+k)})`;ctx.fillRect(x-36,base-126+k*8,40+((k*23+(t>>4))%30),3);}
   ctx.fillStyle='#2a2a32';ctx.fillRect(x-40,base-94,80,10);}
  else{ // the workbench: anvil, tools, five glowing style jars
   ctx.fillStyle='#5a4a3a';ctx.fillRect(x-130,base-96,260,18);stroke('#16110c',4);ctx.strokeRect(x-130,base-96,260,18);line(x-118,base-78,x-118,base);line(x+118,base-78,x+118,base);line(x-118,base-30,x+118,base-30);
   ctx.fillStyle='#3a3a42';ctx.fillRect(x-60,base-124,60,22);ctx.fillRect(x-48,base-104,36,8);ctx.strokeRect(x-60,base-124,60,22);
   stroke('#8a8a92',4);line(x+30,base-100,x+70,base-130);ctx.fillStyle='#8a8a92';ctx.fillRect(x+62,base-140,22,14);
   YSTYLES.forEach((s,i)=>{const jx=x-110+i*30,jy=base-100;if(i>=2&&i<=3)return;const gl=0.5+0.4*Math.sin(t*0.08+i);ctx.fillStyle=hexA(s.col,0.25*gl);ctx.beginPath();ctx.arc(jx+8,jy-14,16,0,TAU);ctx.fill();
    ctx.fillStyle=s.col;ctx.fillRect(jx,jy-24,16,22);stroke('#16110c',2);ctx.strokeRect(jx,jy-24,16,22);});
   [[x+90,0],[x+108,1],[x+126,4]].forEach(([jx,i])=>{const s=YSTYLES[i];ctx.fillStyle=s.col;ctx.fillRect(jx-6,base-124,12,20);stroke('#16110c',2);ctx.strokeRect(jx-6,base-124,12,20);});
   const cur=YSTYLES.find(s=>s.id===(G.save.yStyle||'normal'))||YSTYLES[0];ctx.fillStyle='#f4f0e4';ctx.fillRect(x-60,base-190,120,30);stroke('#16110c',2);ctx.strokeRect(x-60,base-190,120,30);
   text('STYLE: '+cur.name.toUpperCase(),x,base-170,12,'#111','center',FONT,'900');}
  if(near){ctx.globalAlpha=0.6+0.3*Math.sin(t*0.2);stroke('#fff',3);ctx.strokeRect(x-(d.styleBench?136:86),base-(d.styleBench?196:176),d.styleBench?272:172,d.styleBench?200:180);}
  ctx.restore();};}
// Index: everyone you've played as, every boss you've beaten, and the lore so far
function idxData(){const s=G.save,u=Math.max(1,s.unlocked||1);const chars=[],seen=new Set(),bosses=[],bseen=new Set(),lore=[];
 for(let i=0;i<Math.min(u,NCH);i++){const c=CHAPTERS[i];if(!c)continue;try{for(const m of partyOf(c)){const nm=idxName(m.ch);if(!seen.has(nm)&&(CHARS[m.ch]||CAST[m.ch])){seen.add(nm);chars.push(m.ch);}}}catch(e){}
  if(i<u-1&&c.boss&&!bseen.has(c.boss)){bseen.add(c.boss);bosses.push({id:c.boss,ch:i});}
  if(typeof LORE!=='undefined'&&LORE[i])lore.push({ch:i,text:LORE[i]});}
 return {chars,bosses,lore};}
function idxName(id){if(id==='yellowF')return 'Future Yellow';if(id==='blueF')return 'Future Blue';if(id==='yellowS')return 'Yellow';const C=CHARS[id]||{},K=CAST[id]||{};return C.name||K.name||id;}
const IDX_TABS=['CHARACTERS','BOSSES','LORE'];
function idxList(tab){const D=idxData();return tab===0?D.chars:tab===1?D.bosses:D.lore;}
function bossInfo(id){const B=(typeof BOSSES!=='undefined'&&BOSSES[id])||null,K=CAST[id]||CHARS[id]||{};return {name:(B&&B.name)||(K.name||id).toUpperCase(),sub:(B&&B.sub)||'',color:(B&&B.color)||K.color||'#888',acc:B&&B.acc,scale:B&&B.scale};}
// ---- style bench + index input
{const _uh=updHub;updHub=function(){const h=G.hub;if(!h||G.state!=='hub')return _uh();
  if(h.idx){const I=h.idx,L=idxList(I.tab);G.t++;I.t++;
   if(pressed('left')){I.tab=(I.tab+2)%3;I.sel=0;SFX.blip();}if(pressed('right')){I.tab=(I.tab+1)%3;I.sel=0;SFX.blip();}
   if(pressed('up'))I.sel=Math.max(0,I.sel-1);if(pressed('down'))I.sel=Math.min(Math.max(0,L.length-1),I.sel+1);
   const ck=takeClick();if(ck&&I.rects)I.rects.forEach(r=>{if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h){if(r.tab!=null){I.tab=r.tab;I.sel=0;}else I.sel=r.i;SFX.blip();}});
   if(ck&&I.close&&ck.x>I.close.x&&ck.x<I.close.x+I.close.w&&ck.y>I.close.y&&ck.y<I.close.y+I.close.h){h.idx=null;SFX.blip();return;}
   if(pressed('back')||pressed('pause')){h.idx=null;SFX.blip();}return;}
  if(h.bench){const B=h.bench;G.t++;B.t++;const can=h.lead==='yellowF';
   if(pressed('left')||pressed('up'))B.sel=(B.sel+YSTYLES.length-1)%YSTYLES.length;if(pressed('right')||pressed('down'))B.sel=(B.sel+1)%YSTYLES.length;
   const ck=takeClick();let hit=null;if(ck&&B.rects)B.rects.forEach((r,i)=>{if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h)hit=i;});
   if(ck&&B.close&&ck.x>B.close.x&&ck.x<B.close.x+B.close.w&&ck.y>B.close.y&&ck.y<B.close.y+B.close.h){h.bench=null;SFX.blip();return;}
   if(hit!=null)B.sel=hit;
   if(pressed('confirm')||pressed('attack')||hit!=null){if(!can){B.warn=80;SFX.blip();}else{G.save.yStyle=YSTYLES[B.sel].id;saveGame();SFX.select();B.pop=0;}}
   if(B.warn>0)B.warn--;if(B.pop!=null)B.pop++;
   if(pressed('back')||pressed('pause')){h.bench=null;SFX.blip();}return;}
  if(!h.say&&!h.menu&&!(h.fade>0)&&!h.ward){const nr=hubNear();if(nr&&nr.kind==='door'&&(nr.d.indexPc||nr.d.styleBench)&&(pressed('up')||pressed('confirm')||pressed('attack'))){
    if(nr.d.indexPc)h.idx={tab:0,sel:0,t:0};else{const i=YSTYLES.findIndex(s=>s.id===(G.save.yStyle||'normal'));h.bench={sel:Math.max(0,i),t:0};}SFX.select();return;}}
  _uh();};}
// ---- drawing the two panels
function panelFrame(title,sub,col){const PX=130,PY=60,PW=W-260,PH=H-110;ctx.fillStyle='rgba(6,6,10,0.8)';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#2a2018';ctx.fillRect(PX-12,PY-12,PW+24,PH+24);ctx.fillStyle='#f3e6c8';ctx.fillRect(PX,PY,PW,PH);stroke('#16110c',4);ctx.strokeRect(PX,PY,PW,PH);
 brushText(title,PX+30,PY+46,36,col,'left','#fff');if(sub)text(sub,PX+32,PY+76,15,'#5a4630','left',FONT,'700');
 const cl={x:PX+PW-46,y:PY+14,w:32,h:32};ctx.fillStyle='#1c2d8f';ctx.fillRect(cl.x,cl.y,cl.w,cl.h);text('✕',cl.x+16,cl.y+23,18,'#fff','center',FONT,'900');
 text(keyName('back')+' to close',PX+PW-56,PY+PH-12,13,'#7a6a50','right',FONT,'700');return {PX,PY,PW,PH,cl};}
{const _dh=drawHub;drawHub=function(){const h0=G.hub;let nr0=null;if(h0&&!h0.idx&&!h0.bench)nr0=hubNear();
  if(nr0&&nr0.kind==='door'&&(nr0.d.indexPc||nr0.d.styleBench)){const _t=text;const lab=nr0.d.indexPc?'Open the Index':'Pick a style';text=function(s,...a){if(typeof s==='string')s=s.replace('] Enter','] '+lab);return _t(s,...a);};try{_dh();}finally{text=_t;}}else _dh();
  const h=G.hub;if(!h)return;const t=G.t;
  if(h.idx){const I=h.idx;ctx.save();ctx.setTransform(1,0,0,1,0,0);const F=panelFrame('THE INDEX','Everyone you\'ve played as, every boss you\'ve beaten, and what you\'ve learned.','#1c2d8f');I.close=F.cl;I.rects=[];
   IDX_TABS.forEach((tb,i)=>{const x=F.PX+30+i*170,y=F.PY+92,on=i===I.tab;ctx.fillStyle=on?'#1c2d8f':'#d8ccb0';ctx.fillRect(x,y,160,32);stroke('#16110c',2);ctx.strokeRect(x,y,160,32);text(tb,x+80,y+22,15,on?'#fff':'#5a4630','center',FONT,'900');I.rects.push({x,y,w:160,h:32,tab:i});});
   text('◀ ▶ switch',F.PX+30+3*170+8,F.PY+113,13,'#7a6a50','left',FONT,'700');
   const L=idxList(I.tab),lx=F.PX+30,ly=F.PY+140,lw=330,rh=34,maxR=Math.floor((F.PH-170)/rh);const r0=Math.max(0,Math.min(I.sel-maxR+1,L.length-maxR));
   if(!L.length)text(I.tab===1?'No bosses beaten yet.':'Nothing here yet.',lx,ly+24,16,'#7a6a50','left',FONT,'700');
   L.forEach((e,i)=>{const r=i-r0;if(r<0||r>=maxR)return;const y=ly+r*rh,on=i===I.sel;let nm='',col='#111';
    if(I.tab===0){const C=CHARS[e]||{},K=CAST[e]||{};nm=idxName(e);col=C.color||K.color||'#111';}
    else if(I.tab===1){const b=bossInfo(e.id);nm=b.name;col=b.color;}else{nm='Ch. '+(e.ch+1)+' — '+(CHAPTERS[e.ch].name||'');col='#5a4630';}
    if(on){ctx.fillStyle='rgba(28,45,143,0.15)';ctx.fillRect(lx-6,y,lw+12,rh-4);ctx.fillStyle='#1c2d8f';ctx.fillRect(lx-6,y,4,rh-4);}
    ctx.fillStyle=col;ctx.fillRect(lx+4,y+9,14,14);stroke('#16110c',1.5);ctx.strokeRect(lx+4,y+9,14,14);
    ctx.save();ctx.font=`900 15px ${FONT}`;while(ctx.measureText(nm).width>lw-40&&nm.length>4)nm=nm.slice(0,-2)+'…';ctx.restore();
    text(nm,lx+28,y+22,15,on?'#111':'#3a3020','left',FONT,'900');I.rects.push({x:lx-6,y,w:lw+12,h:rh-4,i});});
   // detail card
   const dx=F.PX+400,dy=F.PY+140,dw=F.PW-430,dh=F.PH-180;ctx.fillStyle='#fffaf0';ctx.fillRect(dx,dy,dw,dh);stroke('#16110c',3);ctx.strokeRect(dx,dy,dw,dh);
   const e=L[I.sel];if(e){if(I.tab===0){const C=CHARS[e]||{},K=CAST[e]||{};ctx.fillStyle='#e8dcc0';ctx.fillRect(dx,dy+dh-60,dw,60);
      try{posterChar(dx+dw*0.3,dy+dh-60,idlePose(t),1,e,2.6);}catch(er){drawStick({x:dx+dw*0.3,y:dy+dh-60,pose:idlePose(t),facing:1,color:C.color||K.color||'#111',scale:2.6});}
      brushText(idxName(e),dx+dw*0.56,dy+60,34,C.color||K.color||'#111','left','#000');
      const tools=(()=>{for(let i=Math.min((G.save.unlocked||1),NCH)-1;i>=0;i--){try{const m=partyOf(CHAPTERS[i]).find(m=>m.ch===e);if(m)return m.tools||[];}catch(er){}}return [];})();
      text('POWERS',dx+dw*0.56,dy+100,13,'#7a6a50','left',FONT,'900');tools.slice(0,8).forEach((tl,k)=>{const T=TOOLS[tl];if(T)text('• '+T.name,dx+dw*0.56,dy+124+k*22,15,'#3a3020','left',FONT,'700');});
      if(e==='yellowF'){const cur=YSTYLES.find(s=>s.id===(G.save.yStyle||'normal'))||YSTYLES[0];text('STYLE: '+cur.name,dx+dw*0.56,dy+dh-80,15,cur.col==='#f7d21a'?'#b8860b':cur.col,'left',FONT,'900');}}
     else if(I.tab===1){const b=bossInfo(e.id);ctx.fillStyle='#2a2420';ctx.fillRect(dx,dy+dh-60,dw,60);
      const sc=Math.min(2.4,(b.scale||1.2)*1.4),r=drawStick({x:dx+dw*0.3,y:dy+dh-60,pose:idlePose(t),facing:1,color:b.color,scale:sc,outline:'#000',outlineW:2,jitter:0});
      try{if(b.acc)drawAcc({facing:1,vx:0},r,b.acc,sc,b.color);}catch(er){}
      brushText(b.name,dx+dw*0.56,dy+60,30,b.color==='#050505'||b.color==='#151515'?'#444':b.color,'left','#000');if(b.sub)text(b.sub,dx+dw*0.56,dy+92,15,'#5a4630','left',FONT,'700');
      text('Beaten in Chapter '+(e.ch+1)+' — '+(CHAPTERS[e.ch].name||''),dx+dw*0.56,dy+124,14,'#7a6a50','left',FONT,'700');}
     else{brushText('Chapter '+(e.ch+1),dx+26,dy+54,30,'#1c2d8f','left','#fff');text(CHAPTERS[e.ch].name||'',dx+26,dy+84,16,'#5a4630','left',FONT,'900');
      const words=String(e.text).split(' ');let line0='',yy=dy+130;ctx.font=`700 17px ${FONT}`;for(const w of words){const tl=line0?line0+' '+w:w;if(ctx.measureText(tl).width>dw-52){text(line0,dx+26,yy,17,'#2a2018','left',FONT,'700');yy+=26;line0=w;}else line0=tl;}if(line0)text(line0,dx+26,yy,17,'#2a2018','left',FONT,'700');}}
   ctx.restore();}
  if(h.bench){const B=h.bench,can=h.lead==='yellowF';ctx.save();ctx.setTransform(1,0,0,1,0,0);
   const F=panelFrame('STYLE BENCH',can?'Pick how Yellow fights on the next mission. Only Yellow can use the bench.':'Only Yellow can use the bench.','#b8860b');B.close=F.cl;B.rects=[];
   const cur=G.save.yStyle||'normal',cw=(F.PW-60-4*16)/5,cy=F.PY+110,ch=F.PH-190;
   YSTYLES.forEach((s,i)=>{const x=F.PX+30+i*(cw+16),on=i===B.sel,isCur=s.id===cur;B.rects.push({x,y:cy,w:cw,h:ch});
    let sc=1;if(isCur&&B.pop!=null&&B.pop<12)sc=1+Math.sin(B.pop/12*Math.PI)*0.06;ctx.save();ctx.translate(x+cw/2,cy+ch/2);ctx.scale(sc,sc);ctx.translate(-cw/2,-ch/2);
    ctx.fillStyle=isCur?'#2a2018':'#e8dcc0';ctx.fillRect(0,0,cw,ch);stroke(on?'#f7d21a':'#16110c',on?5:2);ctx.strokeRect(0,0,cw,ch);
    const gl=ctx.createRadialGradient(cw/2,ch*0.45,6,cw/2,ch*0.45,cw*0.7);gl.addColorStop(0,hexA(s.col,0.55));gl.addColorStop(1,hexA(s.col,0));ctx.fillStyle=gl;ctx.fillRect(0,0,cw,ch*0.8);
    try{posterChar(cw/2,ch*0.62,i%2?POSE.stance:idlePose(t+i*20),1,'yellowF',1.7);}catch(er){drawStick({x:cw/2,y:ch*0.62,pose:POSE.stance,facing:1,color:'#e8b20a',scale:1.7});}
    for(let k=0;k<5;k++){const ph=((t*0.02+k*0.2+i*0.13)%1);ctx.fillStyle=hexA(s.col,1-ph);const px=cw/2+Math.sin(k*2.1+i)*30,py=ch*0.6-ph*120;ctx.beginPath();ctx.arc(px,py,2.5,0,TAU);ctx.fill();}
    text(s.name.toUpperCase(),cw/2,ch*0.72,20,isCur?'#fff':'#111','center',FONT,'900');
    const words=s.desc.split(' ');let l0='',yy=ch*0.72+26;ctx.font=`700 13px ${FONT}`;for(const w of words){const tl=l0?l0+' '+w:w;if(ctx.measureText(tl).width>cw-20){text(l0,cw/2,yy,13,isCur?'#d8ccb0':'#5a4630','center',FONT,'700');yy+=17;l0=w;}else l0=tl;}if(l0)text(l0,cw/2,yy,13,isCur?'#d8ccb0':'#5a4630','center',FONT,'700');
    if(isCur){ctx.fillStyle='#f7d21a';ctx.fillRect(cw/2-44,8,88,22);text('EQUIPPED',cw/2,24,12,'#111','center',FONT,'900');}
    ctx.restore();});
   if(B.warn>0){ctx.globalAlpha=Math.min(1,B.warn/20);ctx.fillStyle='#c8101a';ctx.fillRect(W/2-200,F.PY+F.PH-56,400,34);text('Only Yellow can use the bench.',W/2,F.PY+F.PH-33,16,'#fff','center',FONT,'900');ctx.globalAlpha=1;}
   ctx.restore();}};}

// ---------- the street: Yellow & Violet live in a small log cabin now ----------
drawStreetBg=function(R,cx){const t=G.t,base=HUB_FLOOR;const g=ctx.createLinearGradient(0,0,0,base);g.addColorStop(0,'#0a0c1c');g.addColorStop(1,'#2a2440');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#14142a';for(let i=0;i<22;i++){const bx=((i*140-cx*0.3)%(W+200)+W+200)%(W+200)-100,bh=120+hash(i*13)*200;ctx.fillRect(bx,base-60-bh,110,bh);
  ctx.fillStyle='rgba(255,210,120,0.25)';for(let q=0;q<6;q++)if(hash(i*7+q)>0.5)ctx.fillRect(bx+12+(q%3)*32,base-40-bh+20+Math.floor(q/3)*30,10,12);ctx.fillStyle='#14142a';}
 try{depthPass({dark:true},cx,t);}catch(e){}
 ctx.save();ctx.translate(-cx,0);
 // the cabin
 const x=560,w=330,h=200,top=base-h;
 for(let y=top,i=0;y<base;y+=25,i++){ctx.fillStyle=i%2?'#6e4a2a':'#63421f';ctx.fillRect(x-w/2,y,w,25);ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(x-w/2,y+22,w,3);
  for(const ex of [x-w/2,x+w/2]){ctx.fillStyle='#8a6038';ctx.beginPath();ctx.ellipse(ex,y+12,13,12,0,0,TAU);ctx.fill();stroke('#2a1808',2);ctx.stroke();}}
 // chimney + smoke
 ctx.fillStyle='#5a5a62';ctx.fillRect(x+70,top-120,40,90);stroke('#0b0b10',3);ctx.strokeRect(x+70,top-120,40,90);
 for(let k=0;k<6;k++){const ph=(t*0.006+k/6)%1;ctx.fillStyle=`rgba(190,190,210,${0.25*(1-ph)})`;ctx.beginPath();ctx.arc(x+90+Math.sin(ph*6+k)*14+ph*40,top-130-ph*160,10+ph*26,0,TAU);ctx.fill();}
 // roof with shingles
 ctx.fillStyle='#3a2416';ctx.beginPath();ctx.moveTo(x-w/2-34,top+6);ctx.lineTo(x,top-100);ctx.lineTo(x+w/2+34,top+6);ctx.closePath();ctx.fill();stroke('#0b0b10',4);ctx.stroke();
 stroke('rgba(0,0,0,0.35)',2);for(let k=1;k<5;k++){const yy=top+6-k*21,hw=(w/2+34)*(1-k*21/106);line(x-hw,yy,x+hw,yy);}
 // windows glowing, porch lantern, steps
 for(const wx of [x-100,x+100]){ctx.fillStyle='#ffcf7a';ctx.fillRect(wx-30,top+50,60,54);ctx.globalCompositeOperation='lighter';glowDot(wx,top+77,80,'rgba(255,190,100,0.28)');ctx.globalCompositeOperation='source-over';
  stroke('#2a1808',5);ctx.strokeRect(wx-30,top+50,60,54);line(wx,top+50,wx,top+104);line(wx-30,top+77,wx+30,top+77);ctx.fillStyle='#7a2a3a';ctx.fillRect(wx-36,top+104,72,10);}
 ctx.fillStyle='#4a3020';ctx.fillRect(x-70,base-12,140,12);stroke('#0b0b10',3);ctx.strokeRect(x-70,base-12,140,12);
 const fl=0.8+0.2*Math.sin(t*0.3);ctx.fillStyle='#ffe0a0';circ(x+56,top+70,6,true);ctx.globalCompositeOperation='lighter';glowDot(x+56,top+70,60,`rgba(255,210,140,${0.3*fl})`);ctx.globalCompositeOperation='source-over';
 // Blue's hideout stays as it was
 const house=(hx,hw,hh,wall,roof,trim)=>{ctx.fillStyle=wall;ctx.fillRect(hx-hw/2,base-hh,hw,hh);ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(hx-hw/2-24,base-hh);ctx.lineTo(hx,base-hh-110);ctx.lineTo(hx+hw/2+24,base-hh);ctx.closePath();ctx.fill();
  stroke('#0b0b10',4);ctx.strokeRect(hx-hw/2,base-hh,hw,hh);ctx.fillStyle=trim;ctx.fillRect(hx-hw/2,base-hh,hw,8);
  for(const wx of [hx-hw/2+70,hx+hw/2-70]){ctx.fillStyle='#ffd88a';ctx.fillRect(wx-36,base-hh+40,72,70);ctx.globalCompositeOperation='lighter';glowDot(wx,base-hh+75,70,'rgba(255,200,110,0.25)');ctx.globalCompositeOperation='source-over';stroke('#0b0b10',4);ctx.strokeRect(wx-36,base-hh+40,72,70);line(wx,base-hh+40,wx,base-hh+110);}};
 house(1500,460,260,'#3e4658','#22283a','#1e9bff');ctx.fillStyle='#22283a';ctx.fillRect(1300,base-130,120,130);stroke('#0b0b10',4);ctx.strokeRect(1300,base-130,120,130);for(let k=1;k<6;k++)line(1300,base-130+k*21,1420,base-130+k*21);
 text("YELLOW & VIOLET",x,top-118,18,'#ffd21a','center',FONT,'900');text("BLUE'S HIDEOUT",1500,base-278,18,'#7fc8ff','center',FONT,'900');
 for(let i=0;i<5;i++){ctx.fillStyle=['#c070ff','#ff6ad0','#fff'][i%3];circ(380+i*14,base-14-(i%2)*4,5,true);}
 for(const lx of [1020,1950]){stroke('#1a1a22',6);line(lx,base,lx,base-230);ctx.fillStyle='#ffe8a8';circ(lx,base-236,9,true);ctx.globalCompositeOperation='lighter';glowDot(lx,base-236,110,'rgba(255,220,150,0.28)');ctx.globalCompositeOperation='source-over';}
 ctx.restore();
 ctx.fillStyle='#2a2a34';ctx.fillRect(0,base,W,26);ctx.fillStyle='#16182a';ctx.fillRect(0,base+26,W,H-base);
 ctx.fillStyle='rgba(120,140,220,0.18)';for(let i=0;i<30;i++){const wx=((i*97-cx*0.9+t*0.4)%(W+100)+W+100)%(W+100)-50;ctx.fillRect(wx,base+40+(i%5)*24,40+hash(i)*60,2);}
 stroke('#3a3a48',3);line(0,base+26,W,base+26);
 drawRainLayer(t,0.8,0.75,base+2);};
