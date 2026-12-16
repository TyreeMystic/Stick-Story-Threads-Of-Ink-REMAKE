// ===================== v30: wind — accessories flow, Blue's bag swings, debris blows past =====================
const WIND_BASE={sky:0.75,lav:0.55,escort:0.6,storm:1.35,thunder:1.25,rainy:0.9,street:0.85,downtown:0.5,desert:1.1,gold:0.45,ruin:0.6,blood:0.55,night:0.4,grave:0.55,ash:0.8,bone:0.6,city:0.5,menuStorm:1.3};
const WIND_BITS={desert:['dust','#d8b88a'],gold:['dust','#e8d090'],ash:['ash','#9a9a9a'],sky:['paper','#f2f2ea'],escort:['paper','#eeeeee'],storm:['spray','#b8c8e8'],thunder:['spray','#b8c8e8'],rainy:['spray','#a8b8d8'],street:['leaf','#6a5a3a'],ruin:['leaf','#7a6a3a'],grave:['leaf','#5a4a3a'],bone:['ash','#c8b8a8'],blood:['leaf','#6a1a1a'],night:['paper','#c8c8d0'],lav:['petal','#e8c8ff'],menuStorm:['spray','#b8c8e8']};
const WIND={now:0,key:null,dir:-1,bits:[],streaks:[]};
function windOn(){return !(G.save.set.gfx&&GFX().wind==='off');}
function windKey(){try{if(G.state==='cut'&&G.cut)return themeKey(G.cut.__th0||G.cut.theme);if(G.state==='play'&&G.L)return themeKey();if(G.state==='title'&&typeof sceneKind==='function'&&sceneKind()===4)return 'menuStorm';}catch(e){}return null;}
// smooth, flowing gusts: a steady breeze, a slow swell, and the odd strong gust that builds and fades
function windAt(t,base){const swell=0.65+0.25*Math.sin(t*0.011)+0.1*Math.sin(t*0.037+1.7);const gust=Math.pow(Math.max(0,Math.sin(t*0.0047+0.8)),6)*1.1+Math.pow(Math.max(0,Math.sin(t*0.0029+2.4)),10)*0.8;return base*(swell+gust);}
function windTick(){const k=windKey();WIND.key=k;const base=windOn()&&k?(WIND_BASE[k]||0):0;const target=base?windAt(G.t,base):0;WIND.now+= (target-WIND.now)*0.04;
 // blowing debris (screen space)
 const B=WIND_BITS[k];if(B&&base&&Math.random()<Math.min(0.5,Math.abs(WIND.now)*0.3)){const r=Math.random();WIND.bits.push({x:W+30,y:rand(0,H*0.95),vx:-rand(3,7)*Math.abs(WIND.now)-1,vy:rand(-0.6,0.6),rot:rand(0,TAU),vr:rand(-0.2,0.2),kind:B[0],col:B[1],s:rand(0.6,1.4),ph:r*10,life:400});}
 for(const b of WIND.bits){const g=Math.abs(WIND.now);b.vx+=(-(4+g*6)-b.vx)*0.02;b.vy+=Math.sin(G.t*0.05+b.ph)*0.06+(b.kind==='dust'?0:0.01);b.x+=b.vx;b.y+=b.vy;b.rot+=b.vr*(1+g);b.life--;}
 WIND.bits=WIND.bits.filter(b=>b.life>0&&b.x>-60&&b.y<H+40);if(WIND.bits.length>90)WIND.bits.splice(0,WIND.bits.length-90);
 // wind streaks on strong gusts
 if(base&&Math.abs(WIND.now)>base*1.15&&Math.random()<0.08)WIND.streaks.push({x:W+rand(0,200),y:rand(40,H*0.8),len:rand(140,320),t:0,life:50,amp:rand(6,16)});
 for(const s of WIND.streaks){s.t++;s.x-=10+Math.abs(WIND.now)*8;}WIND.streaks=WIND.streaks.filter(s=>s.t<s.life);}
{const _u=update;update=function(){_u();try{windTick();}catch(e){}};}
function drawWind(){if(!windOn())return;ctx.save();rawIdentity(ctx);ctx.scale(cv.width/W,cv.height/H);
 for(const s of WIND.streaks){const a=Math.sin(s.t/s.life*Math.PI)*0.22;ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=1.6;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=20;i++){const u=i/20,x=s.x+u*s.len,y=s.y+Math.sin(u*6+s.t*0.15)*s.amp*u;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
 for(const b of WIND.bits){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.globalAlpha=Math.min(1,b.life/40)*0.85;ctx.fillStyle=b.col;const s=b.s;
  if(b.kind==='paper'){ctx.scale(1,Math.cos(b.rot*2));ctx.fillRect(-6*s,-4*s,12*s,8*s);}
  else if(b.kind==='leaf'||b.kind==='petal'){ctx.beginPath();ctx.ellipse(0,0,6*s,2.6*s*Math.abs(Math.cos(b.rot*1.5))+0.6,0,0,TAU);ctx.fill();}
  else if(b.kind==='spray'){ctx.globalAlpha*=0.5;ctx.fillRect(-10*s,0,20*s,1.4);}
  else{ctx.globalAlpha*=0.6;ctx.beginPath();ctx.arc(0,0,1.8*s,0,TAU);ctx.fill();}
  ctx.restore();}
 ctx.restore();}
// drawn over the world but under the HUD (gameplay), and on top of cutscenes / the ending menu
{const _dh=drawHUD;drawHUD=function(...a){try{drawWind();}catch(e){}return _dh.apply(this,a);};}
{const _cd=Cut.prototype.draw;Cut.prototype.draw=function(){const r=_cd.call(this);if(this.mode!=='anim'){try{drawWind();}catch(e){}}return r;};}
{const _ms=drawMenuScene;drawMenuScene=function(t,k){const r=_ms(t,k);if(sceneKind()===4){try{drawWind();}catch(e){}}return r;};}

// ---------- every scarf, headband, bow ribbon: pushed by the wind, fluttering along its length ----------
{const _ru=Rope.prototype.update;Rope.prototype.update=function(ax,ay,wx){const w=WIND.now;if(!w||!windOn())return _ru.call(this,ax,ay,wx);
  const r=_ru.call(this,ax,ay,(wx||0)+WIND.dir*w*0.55);
  // flutter: a wave travelling down the cloth, stronger towards the free end
  const P=this.p;for(let i=1;i<P.length;i++){const u=i/(P.length-1);P[i].y+=Math.sin(G.t*0.33-i*0.9)*0.45*Math.abs(w)*u;P[i].x+=Math.cos(G.t*0.27-i*0.7)*0.18*Math.abs(w)*u;}
  return r;};}

// ---------- Blue's bag: hangs on its strap and swings ----------
const BAGS=[];
function bagState(x,y){let best=null,bd=90;for(const b of BAGS){const d=Math.hypot(b.ax-x,b.ay-y);if(d<bd&&b.seen!==G.__frameId){bd=d;best=b;}}
 if(!best){best={ax:x,ay:y,pvx:0,th:0,om:0,seen:-1};BAGS.push(best);if(BAGS.length>12)BAGS.shift();}return best;}
{let fid=0;const _d=draw;draw=function(){G.__frameId=++fid;return _d();};}
pouch=function(r,f,s){const ax=r.hip[0]-f*5*s,ay=r.hip[1]+1*s;const B=bagState(ax,ay);
 if(B.seen!==G.__frameId){// one physics step per frame
  const vx=ax-B.ax,vy=ay-B.ay,acx=vx-B.pvx;B.pvx=vx;B.ax=ax;B.ay=ay;const L=12*s;
  const acc=-0.035*Math.sin(B.th)*9.8/(L/12)-acx*0.11*Math.cos(B.th)+(windOn()?WIND.dir*WIND.now*0.018:0)+vy*0*0;
  B.om=(B.om+acc)*0.9;B.th=clamp(B.th+B.om,-1.2,1.2);B.seen=G.__frameId;}
 const L=12*s,bx=ax+Math.sin(B.th)*L,by=ay+Math.cos(B.th)*L;
 ctx.save();ctx.lineCap='round';
 stroke('#3a2a14',2*s);line(r.neck[0]+f*3*s,r.neck[1]+2*s,ax,ay);line(ax,ay,bx,by);// strap across the body, down to the bag
 ctx.translate(bx,by);ctx.rotate(-B.th*0.8);
 ctx.fillStyle='#6a4a2a';ctx.beginPath();ctx.moveTo(-7*s,0);ctx.lineTo(7*s,0);ctx.lineTo(7.5*s,11*s);ctx.quadraticCurveTo(0,13.5*s,-7.5*s,11*s);ctx.closePath();ctx.fill();stroke('#2a1a0a',1.6*s);ctx.stroke();
 ctx.fillStyle='#7a5a32';ctx.beginPath();ctx.moveTo(-7.4*s,0);ctx.lineTo(7.4*s,0);ctx.lineTo(6*s,5.5*s);ctx.lineTo(-6*s,5.5*s);ctx.closePath();ctx.fill();stroke('#2a1a0a',1.3*s);ctx.stroke();// flap
 ctx.fillStyle='#c8a050';ctx.fillRect(-1.4*s,4*s,2.8*s,2.6*s);// buckle
 ctx.restore();};

// rain leans with the gusts
{const _rl=drawRainLayer;drawRainLayer=function(t,dens,alpha,ground){if(!windOn()||!WIND.now)return _rl(t,dens,alpha,ground);const k=1+Math.abs(WIND.now)*0.35;return _rl(t,dens*Math.min(1.4,k),alpha,ground);};}

GFX_DEF.wind='on';{const i=GFX_ROWS.findIndex(r=>r[0]==='rainAmt');GFX_ROWS.splice(i+1,0,['wind','Wind',[['off','Off'],['on','On']]]);GFX_TIPS.wind='Gusts that blow scarves, bows, bags, rain and leaves. Some levels are much windier than others.';}
