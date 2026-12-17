// ===================== v29: MAX graphics, lit cutscenes, fights that start straight after their cutscene =====================

// ---------- MAX preset (above Ultra) ----------
PRESETS.max={light:'path',res:2,lmres:'full',rayq:'max',soft:'very',maxl:16,gi:'high',bloom:5,halo:4,ao:'high',charlight:'on',depth:'strong',rain:'better',glow:'strong',glare:'strong',grade:'subtle',cine:'on',sun:'on'};
PRESETS.ultra.ao='low';PRESETS.ultra.cine='on';PRESETS.high.ao='low';PRESETS.high.cine='on';PRESETS.medium.ao='off';PRESETS.medium.cine='on';PRESETS.low.ao='off';PRESETS.low.cine='off';
GFX_DEF.ao='low';GFX_DEF.cine='on';
{const r=gfxRow('preset');r[2].splice(r[2].findIndex(o=>o[0]==='custom'),0,['max','Max']);}
gfxRow('rayq')[2].push(['max','Max']);
{const i=GFX_ROWS.findIndex(r=>r[0]==='gi');GFX_ROWS.splice(i+1,0,['ao','Ambient occlusion',[['off','Off'],['low','Low'],['high','High']]]);
 const j=GFX_ROWS.findIndex(r=>r[0]==='sun');GFX_ROWS.splice(j,0,['cine','Cutscene lighting',[['off','Off'],['on','On']]]);}
Object.assign(GFX_TIPS,{preset:'Sets everything below at once. Max is the best the game can look — needs a strong graphics card.',
 ao:'Soft shading where walls meet floors and in corners, so the world looks solid.',cine:'Cutscenes get the same GPU lighting, bloom, moon glare and colour as gameplay.',
 rayq:'More rays per pixel = smoother, less grainy shadows. Max is the cleanest and costs the most.'});
{const _st=gfxStep;gfxStep=function(key,d){const g=GFX(),was=g.preset;_st(key,d);
  if(key==='preset'){if(g.preset==='max'){if(was!=='max')g.__resB=g.res!=null&&g.res!==2?g.res:1;}
   else if(was==='max'&&g.res===2)g.res=g.__resB||1;
   G.save.set.hires=(g.res||1)>1;try{applyRes();}catch(e){}saveGame();}};}

// ---------- cutscenes get the real lighting ----------
let CUTDRAW=null,CUTLIT=false;const CUTSCAN={t:-99,key:'',cut:null,L:[]};
function cutScanLights(C){// find small bright spots in the frame (not the sky, not the characters) and turn them into lights
 const out=[];try{const w=160,h=90;skx.drawImage(cv,0,0,cv.width,cv.height,0,0,w,h);const d=skx.getImageData(0,0,w,h).data,used=new Uint8Array(w*h);
  const gy=Math.min(h-1,Math.floor((470+70)/H*h));   // stop above the floor line
  const lum=i=>d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11;
  const near=[];for(const id of C.order){const a=C.actors[id];if(a&&a.alpha>0.05)near.push(a);}
  for(let k=0;k<6;k++){let bi=-1,bl=205;
   for(let y=1;y<gy;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(used[i])continue;const l=lum(i);if(l>bl){bl=l;bi=i;}}
   if(bi<0)break;const bx=bi%w,by=(bi/w)|0;let n=0,sx=0,sy=0,r=0,g=0,b=0;
   for(let y=Math.max(0,by-7);y<Math.min(gy,by+8);y++)for(let x=Math.max(0,bx-7);x<Math.min(w,bx+8);x++){const i=y*w+x;if(used[i])continue;const l=lum(i);if(l>bl-55){n++;sx+=x;sy+=y;r+=d[i*4];g+=d[i*4+1];b+=d[i*4+2];used[i]=1;}}
   for(let y=Math.max(0,by-9);y<Math.min(h,by+10);y++)for(let x=Math.max(0,bx-9);x<Math.min(w,bx+10);x++)used[y*w+x]=1;
   if(n<2||n>70)continue;                                    // a lamp, not a whole bright sky or window wall
   // a real light is much brighter than what is around it (a bulb in a dim room), not a pale wall
   let rs=0,rn=0;for(let y=Math.max(0,by-14);y<Math.min(gy,by+15);y++)for(let x=Math.max(0,bx-14);x<Math.min(w,bx+15);x++){if(Math.abs(x-bx)<10&&Math.abs(y-by)<10)continue;rs+=lum(y*w+x);rn++;}
   if(!rn||bl-rs/rn<75)continue;
   const X=sx/n*W/w,Y=sy/n*H/h;
   if(near.some(a=>Math.abs(X-(W/2+(a.x-((C.cam&&C.cam.x)||640))*((C.cam&&C.cam.z)||1)))<40&&Y>200))continue; // skip the characters themselves
   const hx=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');
   const m=Math.max(r,g,b)/n||1,col='#'+hx(r/n/m*255)+hx(g/n/m*255)+hx(b/n/m*255);
   out.push({x:X,y:Y,r:200+Math.sqrt(n)*22,s:0.65,col});}
 }catch(e){}return out;}
function cutLightOn(){const g=GFX();return g.light==='path'&&g.cine!=='off'&&g.preset!=='low';}
// backgrounds in cutscenes are a real place: they don't slide by on their own, they only move when the camera moves
{const _cd=Cut.prototype.draw;Cut.prototype.draw=function(){CUTDRAW=(this.mode==='anim')?null:this;CUTLIT=false;const th=this.theme;
  if(th&&th.bg){const cam=this.cam||{x:640},ob=th.bg;this.__th0=th;this.theme=Object.assign(Object.create(th),{bg:(cx,t)=>ob.call(th,cam.x-640,t)});}
  try{_cd.call(this);}finally{if(this.__th0){this.theme=this.__th0;this.__th0=null;}CUTDRAW=null;}};}
{const _dp=drawParts;drawParts=function(...a){_dp(...a);if(CUTDRAW&&!CUTLIT){CUTLIT=true;const C=CUTDRAW;try{cutLight(C);}catch(e){console.warn('cut light',e);}}};}
function cutLight(C){if(!cutLightOn())return;if(!PL.tried)plInit();if(!PL.ok)return;
 const cam=C.cam||{x:640,z:1},z=cam.z||1;const sx=x=>W/2+(x-cam.x)*z,sy=y=>470+(y-(GY-70))*z;
 const key=themeKey(C.__th0||C.theme)||'night';
 if(G.t-CEL_T>(spdOn()?90:30)||key!==CEL_K){CEL_T=G.t;CEL_K=key;celScan();}
 const lights=[],dark=[];
 for(const id of C.order){const a=C.actors[id];if(!a||a.alpha<0.05)continue;const sc=a.scale||1;
  const col=a.aura||(typeof a.glow==='string'?a.glow:null);
  if(col&&col[0]==='#')lights.push({x:sx(a.x),y:sy(a.y-55*sc),r:320*sc,s:0.85,col});
  if(id==='sombra'||id==='sombraF'||(typeof BOSSES!=='undefined'&&BOSSES[id]&&BOSSES[id].sombra))dark.push([sx(a.x),sy(a.y-55*sc)]);}
 // light sources painted in the background itself (ceiling lamps, lanterns, street lights, the moon, neon) glow and light the scene
 if(G.t-(CUTSCAN.t)>20||CUTSCAN.key!==key||CUTSCAN.cut!==C){CUTSCAN.t=G.t;CUTSCAN.key=key;CUTSCAN.cut=C;CUTSCAN.L=cutScanLights(C);}
 for(const l of CUTSCAN.L)lights.push(l);
 const occ=o=>{const fy=sy(GY);o.fillRect(0,fy/2,o.canvas.width,o.canvas.height);};
 PLCUT={key,z,occ,lights,dark};try{plRun();}finally{PLCUT=null;}}

// ---------- outside the houses (the street, at night in the rain) ----------
THEMES.street=Object.assign({},THEMES.rainy,{props:[],bg:(cx,t)=>{ctx.fillStyle='#0a0c1c';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(0,40);drawStreetBg(null,860+(G.state==='cut'?cx:0));ctx.restore();}});
AMB.street=AMB.rainy;if(AMBC.rainy)AMBC.street=AMBC.rainy;

// ---------- fights that start right after their cutscene (no run up) ----------
const INSTA_BOSS={38:true,40:true,45:true};
CONTINUES.add(44);// "Come. Let's finish the conversation." — round 2 with Sombra starts right there
CHAPTERS[40].arenaTheme='street';
S.f11pre[0]=['bg','street'];
// The Final Heroes keeps its run to the tower — the cutscene now says why you have to fight your way there
{const k=S.f20intro.findIndex(st=>st[0]==='say'&&st[2]==='...Blue would\'ve liked it.');
 S.f20intro.splice(k+1,0,['say','cyan','The old tower\'s on the far side of the city. He\'s flooded every street between here and there.'],['say','violet','Every shadow he\'s ever made... standing in our way.'],['say','yellowF','Then we don\'t go around them.'],['say','yellowF','We go through.']);}
S.f20pre.splice(S.f20pre.findIndex(st=>st[0]==='cam'),0,['say','cyan','That was the last of them. Every one he made.'],['say','violet','Then where is he?']);
{const _sc=startChapter;startChapter=function(i){const L0=G.L;_sc(i);
  if(!INSTA_BOSS[i]||G.L===L0||G.chIdx!==i)return;// went home first, or something else took over
  const L=G.L,ax=L.arenaX+6;let r=1;while(r<ROWS&&L.grid[r][ax]!==1)r++;
  G.checkpoint={x:ax*TILE,y:r*TILE};// spawning inside the arena trips the boss straight away
  G.instaBoss=i;};}
{const _sa=spawnAll;spawnAll=function(){_sa();if(G.instaBoss===G.chIdx){G.banner=null;G.enemies=[];const A=G.L.arenaX*TILE;G.cam.x=A;}};}
// indoors there's no sky: a moon painted in a window must not light the whole room
const INDOOR=new Set(['homeT','homeF','home','hall','hideout']);
{const _pr=plRun;plRun=function(){const key=PLCUT?PLCUT.key:themeKey();if(!INDOOR.has(key))return _pr();const g=GFX(),s=g.sun,gl=g.glare,cel=CEL;g.sun='off';g.glare='off';CEL=null;try{_pr();}finally{g.sun=s;g.glare=gl;CEL=cel;}};}
{const _bi=bossIntro;bossIntro=function(){if(G.instaBoss===G.chIdx)G.banner=null;return _bi();};}

// rain belongs to the world: it slides past when the camera pans instead of sticking to the screen
function rainCamX(){try{if(CUTDRAW){const c=CUTDRAW.cam||{x:640,z:1};return (c.x-640)*(c.z||1);}if(G.state==='play'&&G.cam)return G.cam.x*(G.cam.z||1);}catch(e){}return 0;}
// Pink: the whole thing happens in front of Blue's house, and Blue doesn't fight her in the cutscene — the player does
S.f11pre=S.f11pre.filter(st=>st[0]!=='fight');
S.f11post=S.f11post.map(st=>st[0]==='bg'&&st[1]==='rainy'?['bg','street']:st);
