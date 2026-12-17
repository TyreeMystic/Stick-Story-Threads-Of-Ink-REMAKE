// ===================== v35.3: FUTURE YELLOW'S "POLE" STYLE BECOMES "INK" (Part IV workshop bench) =====================
// Ink: every hit stains the enemy with ink (they drip and slow down a little). The third hit on a stained enemy bursts the ink:
// a heavy extra hit on them and a splash that hits everyone close by. Settings → Gameplay → "Workshop 5th style: Ink / Pole (old)".
function inkStyleOn(){return (G.save.set.inkStyle||'ink')!=='pole';}
{const i=YSTYLES.findIndex(s=>s.id==='pole');YSTYLES._pole=YSTYLES[i];YSTYLES._ink={id:'ink',name:'Ink',col:'#9a7aff',desc:'Hits stain enemies with ink. The 3rd hit on a stained enemy bursts it, splashing everyone nearby.'};YSTYLES._i=i;}
function inkSyncStyles(){const i=YSTYLES._i;YSTYLES[i]=inkStyleOn()?YSTYLES._ink:YSTYLES._pole;const s=G.save;if(inkStyleOn()&&s.yStyle==='pole')s.yStyle='ink';if(!inkStyleOn()&&s.yStyle==='ink')s.yStyle='pole';}
{const _ys=yStyle;yStyle=function(){inkSyncStyles();return _ys.apply(this,arguments);};}
function inkSplat(x,y,n,big){for(let k=0;k<n;k++){const a=rand(0,TAU),sp=rand(1,big?7:4);addPart({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,color:k%4===0?'#6a4aff':'#0a0a12',type:'dot',size:rand(2.5,big?7:4.5),life:rand(18,34),grav:0.25});}}
{const _sa=styleAfter;styleAfter=function(t,h){const st=yStyle();if(!st||st.id!=='ink'||!t||!h||h.zap||h.burn)return _sa.apply(this,arguments);
  const x=t.cx,y=t.cy;t._ink=(t._ink||0)+1;t._inkT=300;if('slowT' in t||t instanceof Fighter||t instanceof Flyer)t.slowT=Math.max(t.slowT||0,30);inkSplat(x,y,7,false);
  if(t._ink>=3){t._ink=0;const dir=sign(t.cx-G.player.cx)||1;
   try{t.takeHit?t.takeHit({dmg:2,ang:40,kb:7,gr:0.04,dir,zap:true}):t.hurt&&t.hurt(2,dir,'tool');}catch(e){}
   const all=G.enemies.concat(G.boss&&G.bossStarted?[G.boss]:[]);for(const e of all){if(!e||e===t||e.dead||e.ko)continue;if(Math.hypot(e.cx-x,e.cy-y)<150){const d2=sign(e.cx-x)||1;try{e.takeHit?e.takeHit({dmg:1,ang:35,kb:5,gr:0.03,dir:d2,zap:true}):e.hurt&&e.hurt(1,d2,'tool');}catch(er){}e._ink=(e._ink||0)+1;e._inkT=300;}}
   inkSplat(x,y,26,true);try{ring(x,y,'#6a4aff',14,150,20,8);shake(6);G.hitstop=Math.max(G.hitstop,6);SFX.boom&&SFX.boom();}catch(e){}}};}
// stained enemies drip; stains fade
{const _u=update;update=function(){const r=_u.apply(this,arguments);if(G.state!=='play')return r;const all=(G.enemies||[]).concat(G.boss&&G.bossStarted?[G.boss]:[]);
  for(const e of all){if(!e||!(e._inkT>0))continue;e._inkT--;if(e._inkT<=0)e._ink=0;if(e.dead||e.ko){e._inkT=0;continue;}
   if(G.t%(e._ink>=2?4:9)===0)addPart({x:e.cx+rand(-12,12),y:e.cy+rand(-10,14),vx:rand(-0.3,0.3),vy:rand(0.5,1.5),color:'#0a0a12',type:'dot',size:rand(2,3.5),life:24,grav:0.15});}
  return r;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={ink:'Ink',pole:'Pole (old)'};
  const cyc=()=>{s.inkStyle=(s.inkStyle||'ink')==='ink'?'pole':'ink';inkSyncStyles();saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Workshop 5th style',label:'Workshop 5th style: '+N[s.inkStyle||'ink'],value:N[s.inkStyle||'ink'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Workshop 5th style']="Future Yellow's fifth style at the workshop bench. Ink: hits stain enemies and every third hit bursts in a splash. Pole (old): Green's pole knockback.";
  return out;};}
try{inkSyncStyles();}catch(e){}
