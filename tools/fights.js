// ===================== v31.3: CUTSCENE FIGHTS — more moves, no repeats, real boss finales =====================
// The scripted 'fight' step used to draw 4–5 exchanges from 8. Now there are 18, picked so recent ones aren't reused,
// with new body moves (kicks, sweeps, uppercuts, grabs and throws, juggles, ground-pounds, cross-dashes, beam clashes, teleports).
// Big fights get 8 exchanges with an opener, a power clash and a slow-motion finisher; the final bosses get 10.
// ---- new attack poses (local: x = facing) ----
Object.assign(POSE,{
 fkA:{hip:[0,-31],neck:[-4,-54],head:[-6,-66],hF:[-6,-44],hB:[-16,-40],fF:[10,-28],fB:[-2,0]},
 fkB:{hip:[-2,-32],neck:[-9,-53],head:[-12,-64],hF:[-14,-46],hB:[-20,-40],fF:[36,-42],fB:[-4,0]},
 rhA:{hip:[0,-32],neck:[-7,-53],head:[-10,-64],hF:[-12,-50],hB:[8,-44],fF:[6,-34],fB:[-2,0]},
 rhB:{hip:[-3,-33],neck:[-14,-50],head:[-19,-59],hF:[-22,-44],hB:[-6,-58],fF:[36,-58],fB:[-4,0]},
 swA:{hip:[0,-20],neck:[7,-40],head:[10,-51],hF:[12,-26],hB:[-10,-12],fF:[12,-4],fB:[-10,0]},
 swB:{hip:[0,-15],neck:[6,-33],head:[9,-44],hF:[10,-16],hB:[-12,-2],fF:[38,-2],fB:[-9,0]},
 ucA:{hip:[0,-25],neck:[7,-45],head:[10,-56],hF:[14,-26],hB:[-10,-40],fF:[12,0],fB:[-12,0]},
 ucB:{hip:[2,-35],neck:[5,-59],head:[7,-71],hF:[13,-86],hB:[-12,-48],fF:[8,-4],fB:[-10,0]},
 pA:{hip:[0,-31],neck:[3,-54],head:[5,-66],hF:[8,-46],hB:[2,-48],fF:[10,0],fB:[-10,0]},
 pB:{hip:[2,-31],neck:[8,-53],head:[11,-65],hF:[32,-50],hB:[0,-46],fF:[13,0],fB:[-12,0]},
 knA:{hip:[0,-32],neck:[5,-55],head:[8,-67],hF:[22,-50],hB:[24,-46],fF:[8,-6],fB:[-8,0]},
 knB:{hip:[2,-34],neck:[7,-55],head:[10,-67],hF:[22,-52],hB:[24,-48],fF:[18,-36],fB:[-6,0]},
 thA:{hip:[0,-30],neck:[-5,-52],head:[-8,-64],hF:[-4,-72],hB:[4,-74],fF:[12,0],fB:[-12,0]},
 thB:{hip:[3,-30],neck:[12,-50],head:[16,-61],hF:[32,-34],hB:[28,-28],fF:[14,0],fB:[-14,-2]},
 stA:{hip:[0,-36],neck:[2,-58],head:[4,-70],hF:[10,-74],hB:[-8,-72],fF:[10,-20],fB:[-8,-14]},
 stB:{hip:[0,-14],neck:[8,-30],head:[10,-41],hF:[16,0],hB:[-12,-20],fF:[14,0],fB:[-14,-2]}});
Object.assign(ACTP,{kick:['fkA','fkB'],rh:['rhA','rhB'],sweep:['swA','swB'],uc:['ucA','ucB'],punch:['pA','pB'],knee:['knA','knB'],
 grab:['knA','knA'],throw:['thA','thB'],stA:['stA','stA'],stB:['stB','stB']});
// starting at t=4 skips the automatic sword arc, so body moves get their own effects
function mv(a,p){a.act2={p,t:4};a.fought=true;SFX.slash&&SFX.slash();}
function footFx(a,hi){const s=a.scale||1,f=a.facing,y=a.y-(hi?46:4)*s;addPart({type:'line',x:a.x+f*8*s,y,x2:a.x+f*52*s,y2:y-(hi?6:0),color:slashCol(a),size:6*s,life:8});addPart({type:'line',x:a.x+f*8*s,y,x2:a.x+f*52*s,y2:y-(hi?6:0),color:'#fff',size:2*s,life:8});}
const giant=a=>(a.scale||1)>1.6;
const FT_FINAL=new Set(['sombra','sombraF','shadowblue','motherS','shadowy','grim']);
FT.kick=(c,A,B,win)=>{approach(A,B,gapOf(A,B)*1.1,7);c.tl(4,()=>mv(A,'kick'));c.tl(7,()=>{footFx(A,true);win?hitFx(c,A,B,1,{vx:6*dirTo(A,B),vy:-5}):blockFx(c,A,B);});
 if(win)return 34;c.tl(15,()=>{faceEach(B,A);mv(B,'rh');});c.tl(18,()=>{footFx(B,true);blockFx(c,B,A);A.slide=-dirTo(A,B)*7;});return 40;};
FT.sweep=(c,A,B,win)=>{approach(A,B,gapOf(A,B)*1.05,7);c.tl(3,()=>{A.act2={p:'slash',t:5};});c.tl(5,()=>{B.act2={p:'guard',t:4};});   // feint high…
 c.tl(12,()=>mv(A,'sweep'));c.tl(15,()=>{footFx(A,false);dust(B.x,GY,6);                                                        // …then go low
  if(win){B.kn={vx:dirTo(A,B)*2,vy:-6,down:true,t0:c.t};SFX.hit();shake(6);inkSplat(B.x,GY-10,'#c8101a',10);}
  else{const d=dirTo(A,B);B.jumpTo={x0:B.x,x1:clamp(B.x+d*30,70,W-70),t:0,d:16,h:70};SFX.jump();}});return 42;};
FT.counter=(c,A,B,win)=>{approach(A,B,gapOf(A,B),8);c.tl(4,()=>swing(A,'thrust'));
 if(win){c.tl(7,()=>hitFx(c,A,B,1));return 30;}
 c.tl(6,()=>{B.act2={p:'guard',t:4};const d=dirTo(A,B),mx=B.x-d*14,my=chestY(B);burst(mx,my,'#fff',14,10,'streak',3,12);SFX.clang();c.freeze=5;G.impact=2;A.slide=-d*3;});
 c.tl(12,()=>{faceEach(B,A);mv(B,'uc');});c.tl(15,()=>{giant(A)?hitFx(c,B,A,2):hitFx(c,B,A,2,{vx:dirTo(B,A)*1.5,vy:-12});});return 50;};
FT.flurry=(c,A,B,win)=>{approach(A,B,gapOf(A,B)*0.95,6);const seq=['punch','slash','kick','punch','slash2','punch','uc'];
 seq.forEach((p,i)=>{const X=i%2?B:A,Y=i%2?A:B,f=5+i*6;c.tl(f,()=>{faceEach(X,Y);(p==='slash'||p==='slash2')?swing(X,p):mv(X,p);});
  c.tl(f+3,()=>{if(i===seq.length-1&&win)hitFx(c,A,B,2,{vx:dirTo(A,B)*3,vy:giant(B)?0:-9});else{blockFx(c,X,Y);if(p==='kick')footFx(X,true);}});});
 c.tl(5+seq.length*6+4,()=>{if(!win){const d=dirTo(A,B),mx=(A.x+B.x)/2,my=chestY(A);ring(mx,my,'#fff',10,130,16,7);SFX.heavy();shake(9);A.slide=-d*11;B.slide=d*11;}});
 return 5+seq.length*6+22;};
FT.grab=(c,A,B,win)=>{if(giant(B)||giant(A))return FT.kick(c,A,B,win);const d=dirTo(A,B),g=gapOf(A,B);approach(A,B,g*0.62,7);c.tl(6,()=>mv(A,'grab'));
 if(!win){c.tl(8,()=>{B.jumpTo={x0:B.x,x1:clamp(B.x+d*110,70,W-70),t:0,d:18,h:90};B.facing=-d;SFX.jump();});return 34;}
 c.tl(9,()=>{mv(A,'knee');B.act2={p:'guard',t:20};});c.tl(12,()=>{hitFx(c,A,B,1,{vx:0,vy:0});});
 c.tl(19,()=>{mv(A,'throw');const x1=clamp(A.x-d*g*1.3,70,W-70);B.jumpTo={x0:B.x,x1,xm:A.x,t:0,d:20,h:130};SFX.jump();});
 c.tl(26,()=>{A.facing=-d;});c.tl(39,()=>{hitFx(c,A,B,2,{vx:-d*2,vy:2,down:true,bounce:true,dir:-d});ring(B.x,GY,'#fff',8,90,14,6);dust(B.x,GY,10);shake(11);});return 62;};
FT.juggle=(c,A,B,win)=>{if(!win||giant(B))return FT.counter(c,A,B,win);const d=dirTo(A,B);approach(A,B,gapOf(A,B)*0.8,7);
 c.tl(4,()=>mv(A,'uc'));c.tl(7,()=>hitFx(c,A,B,1,{vx:d*0.6,vy:-15}));
 c.tl(10,()=>{A.jumpTo={x0:A.x,x1:clamp(B.x-d*22,70,W-70),t:0,d:24,h:165,noSpin:true};A.facing=d;SFX.jump();});
 c.tl(17,()=>{swing(A,'slash');burst(B.x,chestY(B),slashCol(A),8,8,'spark',3,10);SFX.hit();if(B.kn)B.kn.vy=Math.min(B.kn.vy,-5);});
 c.tl(22,()=>{mv(A,'kick');footFx(A,true);burst(B.x,chestY(B),'#fff',8,8,'spark',3,10);SFX.hit();if(B.kn)B.kn.vy=Math.min(B.kn.vy,-4);});
 c.tl(28,()=>{swing(A,'down');c.slowT=30;});c.tl(31,()=>{hitFx(c,A,B,3,{vx:d*3,vy:15,bounce:true,dir:d});});
 c.tl(36,()=>{ring(B.x,GY,'#fff',10,170,18,8);dust(B.x,GY,14);shake(14);flash('#fff',0.35);});return 70;};
FT.pound=(c,A,B,win)=>{const d=dirTo(A,B),g=gapOf(A,B),x1=clamp(B.x-d*g*0.35,70,W-70);
 A.jumpTo={x0:A.x,x1,t:0,d:28,h:210,noSpin:true};A.facing=d;SFX.jump();c.tl(12,()=>mv(A,'stA'));
 if(!win)c.tl(16,()=>{B.jumpTo={x0:B.x,x1:clamp(B.x+d*130,70,W-70),t:0,d:18,h:85};B.facing=-d;SFX.jump();});
 c.tl(28,()=>{mv(A,'stB');A.act2.t=10;ring(A.x,GY,slashCol(A),12,220,22,10);ring(A.x,GY,'#fff',8,150,16,6);dust(A.x-30,GY,10);dust(A.x+30,GY,10);shake(16);SFX.heavy();G.impact=3;c.freeze=5;
  if(win)hitFx(c,A,B,2,{vx:d*7,vy:-9});});return 58;};
FT.cross=(c,A,B,win)=>{const d=dirTo(A,B),g=gapOf(A,B),xa=clamp(B.x+d*g*1.7,90,W-90),xb=clamp(A.x-d*g*1.7,90,W-90);
 if(Math.abs(xa-xb)<g*1.2)return FT.through(c,A,B,win);
 c.tl(6,()=>{const ya=chestY(A),yb=chestY(B),x0=A.x,x1=B.x;swing(A,'thrust');swing(B,'thrust');A.dashTo={x0:A.x,x1:xa,t:0,d:8};B.dashTo={x0:B.x,x1:xb,t:0,d:8};SFX.dash();G.speedT=14;
  addPart({type:'line',x:x0,y:ya,x2:xa,y2:ya,color:slashCol(A),size:7,life:20});addPart({type:'line',x:x1,y:yb,x2:xb,y2:yb,color:slashCol(B),size:7,life:20});flash('#fff',0.3);SFX.clang();});
 c.tl(15,()=>{c.slowT=34;});                                                   // the held beat after they pass…
 c.tl(42,()=>{const L=win?B:A,Wn=win?A:B;hitFx(c,Wn,L,2,{dir:-dirTo(L,Wn),down:true});faceEach(A,B);});   // …and then one of them drops
 return 66;};
FT.beam=(c,A,B,win)=>{faceEach(A,B);swing(A,'cast');swing(B,'cast');const d=dirTo(A,B),sa=chestY(A),sb=chestY(B);let m=0.5;
 for(let f=8;f<58;f+=2)c.tl(f,()=>{m+=(win?1:-1)*0.012+Math.sin(f*0.5)*0.01;m=clamp(m,0.2,0.8);const ax=A.x+d*28*(A.scale||1),bx=B.x-d*28*(B.scale||1),mx=lerp(ax,bx,m),my=lerp(sa,sb,m);
  A.act2={p:'cast',t:10};B.act2={p:'cast',t:10};
  addPart({type:'line',x:ax,y:sa,x2:mx,y2:my,color:slashCol(A),size:12,life:3});addPart({type:'line',x:ax,y:sa,x2:mx,y2:my,color:'#fff',size:4,life:3});
  addPart({type:'line',x:bx,y:sb,x2:mx,y2:my,color:slashCol(B),size:12,life:3});addPart({type:'line',x:bx,y:sb,x2:mx,y2:my,color:'#fff',size:4,life:3});
  burst(mx,my,f%4?slashCol(A):slashCol(B),4,8,'spark',3,10);shake(2);if(f%6===0)SFX.blip&&SFX.blip();A.slide=-d*0.6;B.slide=d*0.6;});
 c.tl(60,()=>{const L=win?B:A,Wn=win?A:B;ring(L.x,chestY(L),'#fff',14,200,22,10);flash('#fff',0.6);SFX.heavy();shake(16);c.freeze=7;G.impact=3;
  hitFx(c,Wn,L,3,{vx:dirTo(Wn,L)*(giant(L)?2:9),vy:giant(L)?0:-8,dir:dirTo(Wn,L)});A.act2=null;B.act2=null;});return 80;};
FT.tele=(c,A,B,win)=>{const d=dirTo(A,B),g=gapOf(A,B);
 for(let i=0;i<10;i++)addPart({x:A.x+rand(-20,20),y:A.y-rand(0,90)*(A.scale||1),vx:rand(-2,2),vy:-rand(0,2),type:'smoke',color:'#1a0a24',size:16,life:22});
 A._alpha0=A.alpha==null?1:A.alpha;A.alpha=0;SFX.dash();
 c.tl(10,()=>{A.x=clamp(B.x+d*g*0.95,70,W-70);A.facing=-d;A.alpha=A._alpha0;for(let i=0;i<10;i++)addPart({x:A.x+rand(-20,20),y:A.y-rand(0,90)*(A.scale||1),vx:rand(-2,2),vy:-rand(0,2),type:'smoke',color:'#1a0a24',size:14,life:18});});
 c.tl(12,()=>{if(!win)B.facing=d;});c.tl(13,()=>swing(A,'slash2'));c.tl(16,()=>win?hitFx(c,A,B,2,{dir:-d}):blockFx(c,A,B));return 42;};
// ---- picking the exchanges: wide pool, nothing recent repeated, real shape for big and final fights ----
const FT_HIST=[];
function ftPick(pool,used){let best=null,bw=-1;for(const k of pool){if(used.includes(k))continue;const h=FT_HIST.lastIndexOf(k),age=h<0?99:FT_HIST.length-h;
  const w=Math.random()*(age>12?1:0.15+age*0.06);if(w>bw){bw=w;best=k;}}
 best=best||pool[(Math.random()*pool.length)|0];used.push(best);FT_HIST.push(best);if(FT_HIST.length>40)FT_HIST.shift();return best;}
const _genFightOld=genFight;
genFight=function(c,A,B,big){if(typeof actOn==='function'&&!actOn())return _genFightOld(c,A,B,big);
 const gi=giant(A)||giant(B),el=elemOf(A),shadowy=el==='death'||el==='ink'||FT_FINAL.has(A.id);
 const body=['trade','combo','dodge','through','lock','air','kick','sweep','counter','flurry'].concat(gi?[]:['launch','grab','juggle']).concat(['pound','cross']);
 const final=FT_FINAL.has(B.id)||FT_FINAL.has(A.id);const n=big?(final?10:8):4;const used=[],beats=[];let hitsA=0;
 for(let i=0;i<n;i++){let k;
  if(big&&i===0)k=ftPick(['lock','cross','flurry'],used);                                // opener: a statement
  else if(big&&i===n-2)k=ftPick(['beam','power'],used);                                   // the power clash near the end
  else if(big&&i===n-1)k=ftPick(gi?['pound','through','cross']:['juggle','pound','grab','cross'],used);   // finisher
  else k=ftPick(body.concat(shadowy?['tele']:[]).concat(big?['power']:[]),used);
  const aFirst=(big&&i>=n-2)?true:(i%2===0?Math.random()<0.65:Math.random()<0.35),X=aFirst?A:B,Y=aFirst?B:A;
  let win=Math.random()<0.45;if(big&&i>=n-2)win=true;if(win&&aFirst)hitsA++;
  beats.push(cc=>{const r=FT[k](cc,X,Y,win);if(big&&i===n-1)cc.slowT=Math.max(cc.slowT||0,24);return r;});}
 beats.push(cc=>FT.reset(cc,A,B));return beats;};
// slow motion: the cutscene steps every other frame for a moment (finishers, the beat after a cross-dash)
{const _u=Cut.prototype.update;Cut.prototype.update=function(){if(this.slowT>0){this.slowT--;if(this.slowT%2)return;}return _u.apply(this,arguments);};}
// keep the fight away from everyone else: anyone standing in the fight's space walks out of it (to whichever side is
// closer, or the other side if they're against a wall) and turns to watch. Fighters never shove bystanders around.
{const _u2=Cut.prototype.update;Cut.prototype.update=function(){const r=_u2.apply(this,arguments);
  try{if(typeof actOn==='function'&&!actOn())return r;const F=this.mode==='fight'&&this.fightS;
   for(const id of this.order){const o=this.actors[id];if(!o)continue;
    if(F&&o!==F.A&&o!==F.B&&cVis(o)&&!o.kn&&!o.jumpTo&&!o.dashTo&&Math.abs(o.y-GY)<3){
     const ax=F.A.dashTo?F.A.dashTo.x1:F.A.x,bx=F.B.dashTo?F.B.dashTo.x1:F.B.x,pad=150*Math.max(F.A.scale||1,F.B.scale||1,1)**0.5;
     const lo=Math.min(ax,bx,F.A.x,F.B.x)-pad,hi=Math.max(ax,bx,F.A.x,F.B.x)+pad,mid=(lo+hi)/2;
     if(o.x>lo&&o.x<hi){let tx=o.x<mid?lo-10:hi+10;if(tx<70||tx>W-70)tx=o.x<mid?hi+10:lo-10;if(tx>=70&&tx<=W-70)o._clr=tx;}}
    if(o._clr!=null){const d=o._clr-o.x;if(Math.abs(d)<2.5||!F){o._clr=null;o._step=false;if(F)o.facing=sign(((F.A.x+F.B.x)/2)-o.x)||o.facing;}
     else{o.x+=sign(d)*Math.min(3.4,Math.abs(d));o.facing=sign(d);o._step=true;o.ph=(o.ph||0)+0.24;}}}
  }catch(e){}return r;};}
