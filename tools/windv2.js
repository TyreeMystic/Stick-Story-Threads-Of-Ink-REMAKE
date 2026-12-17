// ===================== v32.4: DIRECTIONAL WIND =====================
// The wind blows ONE way across the world (it no longer flips when you turn round). Every so often it swings round
// to the other side, and its strength rises and falls depending on the map and what's happening:
// stormy maps blow hard and rarely change, normal maps are mostly still with the odd light breeze.
// Cloth (scarves, capes, headbands, bows) follows the real wind and your real movement instead of always trailing "behind".
// Settings → Display → "Wind direction: Changes (new) / Always left (old)".
function wind2On(){return (G.save.set.windDir||'new')!=='old';}
const WIND2={dir:-1,dirT:-1,nextFlip:0,breeze:0,breezeT:0,nextBreeze:600,key:null,mult:1};
// how often each kind of map changes direction (frames, roughly)
function wind2FlipGap(base){return base>1.0?rand(2400,4200):base>0.4?rand(1500,3000):rand(1100,2400);}
{const _wt=windTick;windTick=function(){if(!wind2On()){WIND.dir=-1;return _wt.apply(this,arguments);}
  const k=windKey();if(k!==WIND2.key){WIND2.key=k;WIND2.nextFlip=G.t+wind2FlipGap(WIND_BASE[k]||0);WIND2.breeze=0;WIND2.nextBreeze=G.t+rand(300,900);}
  const base0=windOn()&&k?(WIND_BASE[k]||0):0;
  // normal maps: still, with a light breeze every now and then
  if(windOn()&&k&&base0<0.3){if(G.t>=WIND2.nextBreeze&&WIND2.breezeT<=0){WIND2.breezeT=rand(420,900);WIND2.breezeAmt=rand(0.1,0.24);WIND2.nextBreeze=G.t+WIND2.breezeT+rand(1500,3600);}
   if(WIND2.breezeT>0){WIND2.breezeT--;}const tgt=WIND2.breezeT>0?WIND2.breezeAmt*Math.min(1,WIND2.breezeT/90,(WIND2.breezeAmt?1:0)):0;WIND2.breeze+=(tgt-WIND2.breeze)*0.02;}
  else WIND2.breeze*=0.97;
  // what's happening: a boss fight whips it up on windy maps; cutscenes keep it gentler
  let m=1;if(G.state==='play'&&G.bossStarted&&base0>=0.3)m=1.3;if(G.state==='cut')m=0.8;WIND2.mult+=(m-WIND2.mult)*0.01;
  const base=Math.max(base0,WIND2.breeze)*WIND2.mult;
  const target=base?windAt(G.t,base):0;WIND.now+=(target-WIND.now)*0.04;
  // the direction swings round every so often (passing through calm, not snapping)
  if(G.t>=WIND2.nextFlip){WIND2.dirT=-Math.sign(WIND2.dirT||1);WIND2.nextFlip=G.t+wind2FlipGap(base0);}
  WIND.dir+=(WIND2.dirT-WIND.dir)*0.006;if(Math.abs(WIND.dir-WIND2.dirT)<0.002)WIND.dir=WIND2.dirT;
  const D=WIND.dir,g=Math.abs(WIND.now*D),sg=Math.sign(D)||-1;
  // blowing debris comes in from the side the wind comes from
  const B=WIND_BITS[k];if(B&&base&&Math.random()<Math.min(0.5,g*0.3)){WIND.bits.push({x:sg<0?W+30:-30,y:rand(0,H*0.95),vx:sg*(rand(3,7)*g+1),vy:rand(-0.6,0.6),rot:rand(0,TAU),vr:rand(-0.2,0.2),kind:B[0],col:B[1],s:rand(0.6,1.4),ph:Math.random()*10,life:400});}
  for(const b of WIND.bits){b.vx+=(D*(4+g*6)-b.vx)*0.02;b.vy+=Math.sin(G.t*0.05+b.ph)*0.06+(b.kind==='dust'?0:0.01);b.x+=b.vx;b.y+=b.vy;b.rot+=b.vr*(1+g);b.life--;}
  WIND.bits=WIND.bits.filter(b=>b.life>0&&b.x>-80&&b.x<W+80&&b.y<H+40);if(WIND.bits.length>90)WIND.bits.splice(0,WIND.bits.length-90);
  if(base&&g>base*1.15&&Math.random()<0.08)WIND.streaks.push({x:sg<0?W+rand(0,200):-rand(320,520),y:rand(40,H*0.8),len:rand(140,320),t:0,life:50,amp:rand(6,16)});
  for(const s of WIND.streaks){s.t++;s.x+=D*(10+g*8);}WIND.streaks=WIND.streaks.filter(s=>s.t<s.life);};}
// cloth: the made-up "always trail behind me" push fades out as the real wind gets stronger, replaced by real movement drag
{const _ru=Rope.prototype.update;Rope.prototype.update=function(ax,ay,wx){if(!wind2On()||!this.ok)return _ru.call(this,ax,ay,wx);
  const P=this.p;const mv=isFinite(ax)&&P[0]?ax-P[0].x:0;this._mv=(this._mv||0)*0.8+mv*0.2;
  const w=Math.abs(WIND.now*WIND.dir);const k=Math.min(1,w/0.55);
  const real=-this._mv*0.35;                                    // moving drags the cloth back the way you came
  return _ru.call(this,ax,ay,(wx||0)*(1-k)+real*k);};}
// Settings → Display
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'Changes',old:'Always left (old)'};
  const cyc=()=>{s.windDir=(s.windDir||'new')==='new'?'old':'new';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Wind direction',label:'Wind direction: '+N[s.windDir||'new'],value:N[s.windDir||'new'],adj:cyc,act:cyc,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Wind direction']='Changes: the wind blows one way across the level, swings round now and then, and gets stronger or calmer with the map. Normal levels get the odd light breeze.';
  return out;};}
// rain slants the way the wind blows (and harder in a strong wind); clouds drift with the wind, faster when it's strong
WIND.cloudT=0;
{const _wt=windTick;windTick=function(){const r=_wt.apply(this,arguments);const D=wind2On()?WIND.dir:-1,g=Math.abs(WIND.now);WIND.cloudT+=-D*(0.35+g*1.4);return r;};}
{const _rl=drawRainLayer;drawRainLayer=function(t,dens,alpha,ground){if(!wind2On())return _rl.apply(this,arguments);const w=WIND.dir*WIND.now;
  ctx.save();if(w>0){ctx.translate(W,0);ctx.scale(-1,1);}const k=Math.min(0.5,Math.abs(w)*0.22);ctx.transform(1,0,-k,1,k*H*0.5,0);
  try{return _rl.apply(this,arguments);}finally{ctx.restore();}};}
{const _dc=drawCloudLayers;drawCloudLayers=function(style,cx,t,skyH){if(!wind2On())return _dc.apply(this,arguments);return _dc.call(this,style,cx,WIND.cloudT,skyH);};}
