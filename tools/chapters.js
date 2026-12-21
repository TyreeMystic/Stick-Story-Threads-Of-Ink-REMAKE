// ===================== NEW PART I CHAPTERS =====================
//  7. The Container — Guy's ordinary day, the thing that follows him, Brown, the laundromat   (after The Storm Breaks)
// 10. Carried       — Blue carries Pink through Black's void, "a few minutes earlier"         (right after The Void)
// Part I order: 1 Blue's Origins · 2 Inside the Ink · 3 Above the City · 4 Hold the Line · 5 Training · 6 The Storm Breaks ·
//               7 The Container · 8 Ember Wastes · 9 The Void · 10 Carried     (Part II starts at 11)

// ---------- shared bits ----------
{const _ex=Cut.prototype.exec;Cut.prototype.exec=function(st){if(st[0]==='js'){try{st[1](this);}catch(e){}return false;}return _ex.call(this,st);};}
TOOLS.nopower={name:'No powers',cost:0,color:'#8a8a92'};TOOLS.carryact={name:'Set her down',cost:0,color:'#ff6ad0'};
{const _dti=drawToolIcon;drawToolIcon=function(id,x,y){if(id==='nopower'){stroke('#8a8a92',3);line(x-6,y-6,x+6,y+6);line(x+6,y-6,x-6,y+6);return;}if(id==='carryact'){ctx.fillStyle='#ff6ad0';circ(x,y-3,5,true);ctx.fillRect(x-1.5,y+1,3,7);return;}return _dti(id,x,y);};}
{const _ut=Player.prototype.useTool;Player.prototype.useTool=function(){const id=this.tools&&this.tools[this.toolIdx];if(!id||id==='nopower'||id==='carryact'||!TOOLS[id])return;return _ut.apply(this,arguments);};}
Object.assign(CAST,{
 guy:{name:'Guy',color:'#c4c4ca',nameColor:'#e4e4ea'},barista:{name:'Mo',color:'#b07a4a',nameColor:'#e0a874'},neighbor:{name:'Mrs. Hale',color:'#9a8ab0',nameColor:'#c8b8e0'},
 civ1:{name:'Stranger',color:'#8a9098'},civ2:{name:'Stranger',color:'#a08878'},presence:{name:'???',color:'#050505',nameColor:'#555'},hunter:{name:'Masked man',color:'#3a3a40',nameColor:'#9a9aa0'}});
if(!CHARS.guy)CHARS.guy={name:'Guy',color:'#c4c4ca',slash:'#ffffff'};
function inCh(i){return G.chIdx===i&&(G.state==='play'||G.state==='pause');}
// in-play speech box (top of the screen)
const SAY2={q:[],cur:null};
function say2(who,text,d){SAY2.q.push({who,text,d:d||Math.max(150,text.length*4.2),t:0});}
function say2Now(who,text,d){SAY2.q=[];SAY2.cur={who,text,d:d||Math.max(150,text.length*4.2),t:0};}
function updSay2(){if(!SAY2.cur&&SAY2.q.length)SAY2.cur=SAY2.q.shift();if(SAY2.cur&&++SAY2.cur.t>SAY2.cur.d)SAY2.cur=null;}
function drawSay2(){const s=SAY2.cur;if(!s)return;const c=CAST[s.who]||CHARS[s.who]||{name:s.who,color:'#fff'};const a=Math.min(1,s.t/8,(s.d-s.t)/10);
 ctx.save();ctx.globalAlpha=a;const w=Math.min(860,60+s.text.length*9.5),x=W/2-w/2,y=H-150;ctx.fillStyle='rgba(6,6,12,0.82)';ctx.fillRect(x,y,w,s.who==='narr'?56:70);stroke(c.nameColor||c.color||'#fff',2);ctx.strokeRect(x,y,w,s.who==='narr'?56:70);
 if(s.who!=='narr')text(c.name||s.who,x+16,y+22,15,c.nameColor||c.color||'#fff','left',FONT,'900');
 text(s.text,s.who==='narr'?W/2:x+16,y+(s.who==='narr'?34:50),17,s.who==='narr'?'#cfcfe0':'#fff',s.who==='narr'?'center':'left',FONT,s.who==='narr'?'700':'700');ctx.restore();}
function promptAt(x,y,label){const [sx,sy]=[x,y];ctx.save();ctx.font=`900 14px ${FONT}`;const w=ctx.measureText(label).width+40;ctx.fillStyle='rgba(0,0,0,0.75)';ctx.fillRect(sx-w/2,sy-14,w,26);
 text('['+keyName('up').replace(/ \/.*/,'')+'] '+label,sx,sy+4,14,'#fff','center',FONT,'900');ctx.restore();}
function fadeTo(fn,dur){G.fade={t:0,dur:dur||32,mid:fn};}
function meter(x,y,w,label,v,col,warn){ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(x-4,y-20,w+8,36);text(label,x,y-6,12,'#cfcfe0','left',FONT,'900');
 ctx.fillStyle='#1a1a22';ctx.fillRect(x,y,w,9);ctx.fillStyle=warn&&(G.t>>3)%2?'#ffffff':col;ctx.fillRect(x,y,w*clamp(v,0,1),9);stroke('#000',2);ctx.strokeRect(x,y,w,9);}
// hooks every chapter-specific bit plugs into
const CHX={};
{const _dh=drawHazards;drawHazards=function(){_dh();const h=CHX[G.chIdx];if(h&&h.world)try{h.world();}catch(e){}};}
{const _hud=drawHUD;drawHUD=function(){const h=CHX[G.chIdx];if(h&&h.under&&(G.state==='play'||G.state==='pause'))try{h.under();}catch(e){}_hud();if(h&&h.hud&&(G.state==='play'||G.state==='pause'))try{h.hud();}catch(e){}if(G.state==='play'||G.state==='pause')drawSay2();};}
{const _up=updPlay;updPlay=function(){const h=CHX[G.chIdx];if(h&&h.pre&&!G.gameOver)try{if(h.pre()===false)return;}catch(e){}_up();updSay2();if(h&&h.post&&G.state==='play'&&!G.gameOver)try{h.post();}catch(e){}};}
{const _pu=Player.prototype.update;Player.prototype.update=function(){const h=CHX[G.chIdx];if(this===G.player&&h&&h.pupd&&G.state==='play'){h.pupd(this,0);const r=_pu.apply(this,arguments);h.pupd(this,1);return r;}return _pu.apply(this,arguments);};}
{const _sa=spawnAll;spawnAll=function(){const h=CHX[G.chIdx];if(h&&h.prespawn)h.prespawn();_sa();SAY2.q=[];SAY2.cur=null;if(h&&h.spawn)h.spawn();};}
// held-arms poses while carrying, and grabbing the body's joints so things can be attached to it
let ARMMOD=null;
{const _ds=drawStick;drawStick=function(o){if(ARMMOD&&o&&o.color===ARMMOD.col&&(o.alpha==null||o.alpha>=1)&&o.pose&&!o.__skip){const P=Object.assign({},o.pose,ARMMOD.pose);const r=_ds(Object.assign({},o,{pose:P}));ARMMOD.r=r;ARMMOD.o=o;return r;}return _ds(o);};}
function extraLights(L){const h=CHX[G.chIdx];if(h&&h.lights)try{h.lights(L);}catch(e){}}
AMB.downtown=0;AMBC.downtown='10,10,30';

// ---------- chapter order ----------
const CONT_I=CHAPTERS.length;
CHAPTERS.push({name:'The Container',theme:'downtown',char:'guy',maxHp:5,tools:['nopower'],boss:'red',w:172,noExtend:true,party:[{ch:'guy',tools:['nopower']}],spec:[]});
const CARRY_I=CHAPTERS.length;
CHAPTERS.push({name:'Carried',theme:'void',char:'blue',maxHp:5,tools:['nopower'],boss:'black',w:150,party:[{ch:'blue',tools:['carryact']}],spec:[]});
CH_CUTS[CONT_I]=['ct_intro','ct_none','ct_post'];CH_CUTS[CARRY_I]=['cr_intro','ct_none','cr_post'];S.ct_none=[];
{const _po=partOfIdx;partOfIdx=function(i){return (i===CONT_I||i===CARRY_I)?0:_po(i);};}
dispCh=function(old){old=+old;if(old===ESC_I+1)return 4;if(old===CONT_I+1)return 7;if(old===CARRY_I+1)return 10;if(old<=1)return old;
 return {2:3,3:5,4:6,5:8,6:9}[old]||old+4;};
{const _ci=chapterItems;chapterItems=function(){const it=_ci();if(G.partSel!==0)return it;
  const add=(after,n,name,ci,open)=>{const k=it.findIndex(x=>x.ci===after);if(k<0)return;it.splice(k+1,0,{label:open?n+'. '+name:n+'. ???',ci,act:()=>{if(!open){SFX.blip&&SFX.blip();return;}G.pickDirect=true;startChapter(ci);}});};
  add(3,7,'The Container',CONT_I,G.save.contDone||G.save.unlocked>=5);add(5,10,'Carried',CARRY_I,G.save.carryDone||G.save.unlocked>=7);return it;};}
// The Storm Breaks → home → The Container → home → Ember Wastes
{const _cd=chapterDone;chapterDone=function(ci){const i=ci==null?G.chIdx:ci;
  if(i===CONT_I){G.save.contDone=true;G.save.contPending=false;G.save.unlocked=Math.max(G.save.unlocked,5);saveGame();if(G.run&&!G.run.done)try{finishRank();}catch(e){}
   runCut('ct_post',()=>{G.goHomeNext=4;startChapter(4);});return;}
  if(i===CARRY_I){G.save.carryDone=true;G.save.unlocked=Math.max(G.save.unlocked,7);saveGame();if(G.run&&!G.run.done)try{finishRank();}catch(e){}
   runCut('cr_post',()=>runCut('erasecine',()=>startChapter(6)));return;}
  if(i===3&&!G.save.contDone){G.save.contPending=true;saveGame();}
  if(i===5&&!G.save.carryDone)G.carryNext=true;
  _cd(ci);};}
{const _rc=runCut;runCut=function(name,done){if(name==='erasecine'&&G.carryNext){G.carryNext=false;return _rc('cr_earlier',()=>{G.pickDirect=true;startChapter(CARRY_I);});}return _rc(name,done);};}
{const _sc=startChapter;startChapter=function(n){if(n===4&&G.save.contPending&&!G.pickDirect){G.goHomeNext=null;_sc(CONT_I);return;}_sc(n);};}
{const _hn=hubNextIdx;hubNextIdx=function(){const h=G.hub;if(h&&h.next===4&&G.save.contPending)return CONT_I;return _hn();};}
{const _dh=drawHub;drawHub=function(){const h=G.hub;if(!h||h.menu||!(h.next===4&&G.save.contPending))return _dh();const keep=CHAPTERS[4],nm=keep.name,_t=text;keep.name=CHAPTERS[CONT_I].name;
  text=(s,...a)=>_t(typeof s==='string'&&s.startsWith('NEXT: Chapter ')?NOSHIFT+s.replace(/Chapter \d+/,'Chapter 7'):s,...a);try{_dh();}finally{keep.name=nm;text=_t;}};}

// Pink stays weak for the next couple of chapters
{const _sa=spawnAll;spawnAll=function(){_sa();const p=G.player;if(p&&(G.chIdx===6||G.chIdx===7)&&p.ch==='pink'){p.maxHp=Math.max(3,p.maxHp-2);p.hp=Math.min(p.hp,p.maxHp);}};}
if(HOMECUTS[6])HOMECUTS[6]=HOMECUTS[6].concat([['pink',"...I'm okay. My hands just won't stop shaking."],['blue',"You carried me once. My turn to fuss."]]);
if(HOMECUTS[7])HOMECUTS[7]=HOMECUTS[7].concat([['pink',"Give me a few more days. The ink still feels cold."]]);

// =====================================================================================================
// 7. THE CONTAINER
// =====================================================================================================
const CT={};
function bgDowntown(cx,t){const sus=CT.sus||0,dim=Math.min(1,(CT.shadowT||0)/60)*0.5+sus*0.35;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7cc4f0');g.addColorStop(0.65,'#cfe6f2');g.addColorStop(1,'#f2e2c8');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // sun (a shadow slides over it)
 const sx=980-cx*0.02,sy=120;ctx.fillStyle='#fff6c8';circ(sx,sy,46,true);ctx.globalCompositeOperation='lighter';glowDot(sx,sy,180,'rgba(255,240,190,0.35)');ctx.globalCompositeOperation='source-over';
 if(CT.shadowT>0){ctx.fillStyle=`rgba(10,10,20,${Math.min(0.85,CT.shadowT/60)})`;circ(sx-40+Math.min(40,CT.shadowT),sy,50,true);}
 // far skyline
 ctx.fillStyle='#9ab2c8';for(let i=0;i<30;i++){const bx=((i*120-cx*0.15)%(W+240)+W+240)%(W+240)-120,bh=140+hash(i*9)*220;ctx.fillRect(bx,H*0.62-bh,100,bh);}
 // shop fronts
 const shops=['COFFEE','BOOKS','BAKERY','LAUNDRY','HARDWARE','PHARMACY','DELI','NEWS'];const cols=['#d8a070','#9ab0c8','#e0b8a0','#b8c8a0','#c8b090','#a8b8d0','#d0a8a8','#c0c0a0'];
 for(let i=-1;i<Math.ceil(W/260)+2;i++){const k=Math.floor(cx*0.6/260)+i,bx=k*260-cx*0.6,bc=cols[((k%8)+8)%8];
  ctx.fillStyle=bc;ctx.fillRect(bx,170,250,400);stroke('#2a2a30',3);ctx.strokeRect(bx,170,250,400);
  ctx.fillStyle='#e8f0f4';for(let r=0;r<3;r++)for(let c=0;c<3;c++)ctx.fillRect(bx+22+c*76,200+r*80,50,56);
  ctx.fillStyle=['#c84a3a','#3a7ac8','#3aa86a','#c8a03a'][((k%4)+4)%4];ctx.beginPath();ctx.moveTo(bx+10,440);ctx.lineTo(bx+240,440);ctx.lineTo(bx+250,476);ctx.lineTo(bx,476);ctx.fill();
  for(let q=0;q<6;q++){ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(bx+12+q*40,440,20,36);}
  text(shops[((k%8)+8)%8],bx+125,432,18,'#2a2a30','center',FONT,'900');ctx.fillStyle='#3a4450';ctx.fillRect(bx+60,480,130,90);}
 // indoor rooms (Act 1 shop backroom, corridor, storeroom) and the laundromat
 const room=(c0,c1,col,deco)=>{const x0=c0*TILE-cx,x1=c1*TILE-cx;if(x1<0||x0>W)return;ctx.fillStyle=col;ctx.fillRect(x0,0,x1-x0,H);ctx.fillStyle='rgba(0,0,0,0.18)';for(let y=40;y<560;y+=46)ctx.fillRect(x0,y,x1-x0,3);deco&&deco(x0,x1);};
 room(43,52,'#5a4636',(a,b)=>{for(let x=a+40;x<b-40;x+=120){ctx.fillStyle='#3a2a1e';ctx.fillRect(x,300,90,8);ctx.fillRect(x,380,90,8);for(let q=0;q<4;q++){ctx.fillStyle=['#c8a070','#e0d0b0','#8a6a4a'][q%3];ctx.fillRect(x+6+q*20,270,16,30);}}ctx.fillStyle='rgba(255,230,160,0.12)';ctx.fillRect(a,0,b-a,560);});
 room(53,63,'#3e4044',(a,b)=>{for(let x=a+60;x<b;x+=160){stroke('#2a2a2e',6);line(x,0,x,560);}ctx.fillStyle='#ffe8a8';for(let x=a+80;x<b;x+=200){ctx.fillRect(x,40,60,6);}});
 room(63,71,'#2e2a28',(a,b)=>{for(let x=a+30;x<b-30;x+=70){ctx.fillStyle='#4a3a2a';ctx.fillRect(x,470,56,90);stroke('#1a1410',2);ctx.strokeRect(x,470,56,90);}});
 room(141,215,'#d8e4e8',(a,b)=>{ctx.fillStyle='#b8c8d0';ctx.fillRect(a,0,b-a,90);for(let x=a+30;x<b-20;x+=110){const dead=Math.abs(x-(160*TILE-cx))<60;ctx.fillStyle='#e8eef0';ctx.fillRect(x,430,90,130);stroke('#3a4450',3);ctx.strokeRect(x,430,90,130);
   ctx.fillStyle=dead?'#1a1a1a':'#8ab4cc';circ(x+45,495,30,true);stroke('#3a4450',3);ctx.beginPath();ctx.arc(x+45,495,30,0,TAU);ctx.stroke();if(!dead&&(t>>4)%3===((x/110)|0)%3){ctx.fillStyle='rgba(255,255,255,0.5)';circ(x+45+Math.sin(t*0.3)*8,495,8,true);}}
  for(let x=a+60;x<b;x+=240){const fl=(hash(x+((t/6)|0))>0.93)?0.2:1;ctx.fillStyle=`rgba(240,250,255,${fl})`;ctx.fillRect(x,96,120,8);}
  // ink residue everywhere
  ctx.fillStyle='rgba(5,5,5,0.55)';for(let i=0;i<14;i++){const x=a+hash(i*7)*(b-a),y=150+hash(i*3)*380;ctx.beginPath();ctx.ellipse(x,y,10+hash(i)*20,6+hash(i*5)*10,hash(i*9)*3,0,TAU);ctx.fill();ctx.fillRect(x-1,y,3,20+hash(i*11)*40);}
  text('SUDS & SPIN',(a+b)/2,60,30,'#3a4450','center',FONT,'900');});
 // day dims as the thing gets close
 if(dim>0){ctx.fillStyle=`rgba(20,16,40,${dim})`;ctx.fillRect(0,0,W,H);}}
THEMES.downtown=Object.assign({},THEMES.escort,{bg:bgDowntown,song:'sky',dark:false,fg:null});

// level: Act 1 cols 0–71 · Act 2 cols 76–140 · Act 3 (laundromat) cols 142–170
CHAPTERS[CONT_I].spec=[['start',3],['c',2],['g',0,72,14],
 ['p',13,11,4],['p',17,8,4],['b',22,8,1,6],          // rooftop route over the fence (fast, but it notices)
 ['c',36],['b',42,7,1,7],['b',52,7,1,7],['b',62,7,1,7],['b',71,0,1,14],['b',43,0,9,2],['b',53,0,9,2],['b',63,0,8,2],
 ['g',72,141,14],['b',75,0,1,14],['c',77],
 ['p',86,12,3],['p',89,11,2],['b',92,10,12,1],                    // Guy's "shortcut" up to 5th St (a dead end)
 ['b',104,0,1,10],
 ['e','g',105],['e','u',106],['c',112],
 ['g',116,141,9],                                                  // the climb (Brown only) — then the street above
 ['e','b',124],['e','g',129],['e','u',134],
 ['b',141,0,1,14],['g',141,172,14],['c',144],['b',171,0,1,14]];
const CT_DOORS=[
 {x:20,kind:'door',to:26,label:'Back alley door',ct:1},
 {x:41,kind:'door',to:45,label:'Into the coffee shop',ct:1},
 {x:47,kind:'key',label:'Take the service key',ct:1},
 {x:51,kind:'locked',to:55,label:'Service entrance',ct:1,needKey:true},
 {x:61,kind:'door',to:65,label:'Storeroom',ct:1},
 {x:138,kind:'door',to:145,label:'SUDS & SPIN',ct:2,laundry:true}];
const CT_COVER=[[11,21,'crowd'],[23,35,'alley'],[43,71,'inside']];
const CT_SIGNS=[{x:9,text:'BUS 14 — DOWNTOWN'},{x:39,text:"MO'S COFFEE — OPEN"},{x:49,text:'STAFF ONLY'},{x:82,text:'MERCER ST ↓    5TH ST ↑'},{x:103,text:'5TH ST LAUNDRY — CLOSED FOR GOOD'},{x:133,text:'SUDS & SPIN  →'}];
const CT_TALK=[{x:79,col:'#a08878',guy:"The laundromat? On Mercer. Under the overpass, past the fence.",brown:'(They look straight through Brown and walk faster.)'},
 {x:110,col:'#8a9098',guy:"Saw masked guys poking round the dryers on Mercer. Not my business.",brown:'(She clutches her bag and looks away from the powered man.)'}];
function ctReset(){Object.assign(CT,{act:1,sus:0,runT:0,lastDir:1,prints:[],stepT:0,key:false,shadowT:60,doors:{},gate:{open:false},ladder:false,lockP:0,laundry:false,
  ambush:0,wave:0,said:{},caughtT:0,lock2:false,done:false});}
ctReset();
function ctParty(){return CT.act>=2?[{ch:'brown',tools:['brownrush','haymaker','groundpound']},{ch:'guy',tools:['nopower']}]:[{ch:'guy',tools:['nopower']}];}
function ctBase(c){const L=G.L;if(!L)return 14*TILE;for(let r=0;r<ROWS;r++){const t=L.grid[r][c];if(t===1||t===2)return r*TILE;}return 14*TILE;}
function ctNear(x){const p=G.player;return Math.abs(p.cx-(x*TILE+20))<46&&Math.abs(p.y+p.h-ctBase(x))<90;}
CHX[CONT_I]={
 prespawn(){if(isMode('main','guy')&&CT.act>=2)CT.ladder=true;CHAPTERS[CONT_I].party=ctParty();CT.sus=Math.min(CT.sus,0.2);CT.prints=[];},
 spawn(){const L=G.L;
  // gate on the lower route only opens from the far side (Guy squeezes under), the climb only Brown can make
  for(let r=11;r<14;r++)L.grid[r][95]=CT.gate.open?0:1;
  if(CT.ladder)for(const [c,r] of [[114,12],[115,10]])L.grid[r][c]=2;
  for(let r=0;r<14;r++)L.grid[r][108]=CT.lock2?0:1;
  if(CT.act>=3&&!CT.done&&CT.wave>0){CT.wave=0;CT.ambush=1;}},
 lights(L){if(CT.act>=3)L.push({x:160*TILE,y:300,col:'#e8f4ff',r:520,s:0.6});},
 pupd(p,ph){const guy=p.ch==='guy';
  if(ph===0){p.dashCd=guy?999:p.dashCd;p.spd=guy?(CT.act===1?(down('dash')?1.0:0.62):0.95):1.05;
   // the gate: solid for Brown, Guy fits under it
   const L=G.L;if(!CT.gate.open)for(let r=11;r<14;r++)L.grid[r][95]=(guy||isMode('main'))&&r>=12?0:1;
   // can't swap to someone who isn't on this side yet
   const beyond=(!CT.gate.open&&p.cx>95*TILE+20&&p.cx<104*TILE)||(!CT.ladder&&p.y+p.h<=9*TILE+6&&p.cx>116*TILE&&p.cx<141*TILE);
   if(p.roster.length>1&&pressed('swap')&&beyond){p.swapCd=4;say2Now(guy?'guy':'brown',guy?"Open the gate first — Brown can't fit under it.":"Kick the ladder down first. Guy can't climb this.",150);}
   if(CT.act===1&&p.roster.length>1)p.swapCd=4;}
  else{if(guy){p.jumps=0;p.airDash=0;}}},
 pre(){const p=G.player;if(!p||p.dead)return;
  // ---------- Act 1: something follows Guy ----------
  if(CT.act===1){if(CT.shadowT>0)CT.shadowT--;
   const col=p.cx/TILE;const cover=CT_COVER.find(z=>col>=z[0]&&col<z[1]);const fast=Math.abs(p.vx)>4.2&&p.ground;const roof=p.y+p.h<12*TILE;
   if(Math.abs(p.vx)>0.5)CT.lastDir=Math.sign(p.vx);
   CT.runT=fast?CT.runT+1:Math.max(0,CT.runT-3);
   let d=0;if(fast)d+=cover?0.001:0.0032;if(CT.runT>90)d+=0.004;if(roof)d+=0.0065;if(!p.ground&&p.vy<-10&&p.t%2===0)d+=0.002;if(p.wallLock>8)d+=0.01;if(p.atk&&p.atk.t===1)d+=0.03;
   if(!fast&&!roof)d-=cover?0.0045:0.0012;if(cover&&Math.abs(p.vx)<0.5)d-=0.003;
   CT.sus=clamp(CT.sus+d,0,1);
   if(CT.sus>0.35&&G.t%70===0&&CT.prints.length<9){const wx=p.cx+rand(-500,500);CT.prints.push({x:wx,y:rand(330,520),a:1,r:rand(-0.5,0.5)});}
   if(CT.sus>0.25&&Math.abs(p.vx)>0.5){CT.stepT++;if(CT.stepT%26===13)AU.noise(0.09,260,140,0.05+CT.sus*0.06,'lowpass');}
   if(CT.sus>=1&&!CT.caughtT){CT.caughtT=1;flash('#000',1);shake(10);SFX.boom&&SFX.boom();say2Now('narr','It found you.',100);
    G.deaths=(G.deaths||0)+1;if(G.run)G.run.deaths++;fadeTo(()=>{CT.sus=0.2;CT.caughtT=0;spawnAll();},40);}
   if(p.cx>66*TILE&&!CT.said.reveal){CT.said.reveal=true;CT.act=1.5;runCut('ct_reveal',()=>{CT.act=2;CT.sus=0;G.checkpoint={x:77*TILE,y:14*TILE};spawnAll();G.state='play';AU.play('sky');
     if(isMode('main','guy'))return;say2('brown',"Lead the way, quick guy. You fit where I don't. You read signs, you talk to people. I hit things.");say2('narr','Swap between Guy and Brown with the Tag button. Guy picks locks, squeezes through gaps, reads signs and talks to people. Brown fights and climbs.');});return;}}
  // ---------- Act 2 ----------
  if(CT.act===2){const col=p.cx/TILE;
   if(col>85&&col<88&&!CT.said.fork){CT.said.fork=true;say2('guy',"Laundromat's up this way. Pretty sure. Shortcut.");}
   if(p.ch==='brown'&&col>84&&col<100&&!CT.said.trace){CT.said.trace=true;say2('brown',"(The ink runs DOWN, under the fence. He's taking us the long way.)");say2('brown',"(...Let him think I didn't notice.)");}
   if(col>100&&col<104&&p.cy<11*TILE&&!CT.said.dead){CT.said.dead=true;say2('guy',"Huh. Closed. Must be... the other one.");say2('brown','Must be.');}
   if(col>96&&!CT.said.hunt&&G.enemies.some(e=>Math.abs(e.cx-p.cx)<500)){CT.said.hunt=true;say2('hunter',"That container's OURS. Walk away.");}
   if(col>111&&col<116&&p.ground&&p.y+p.h>12*TILE&&!CT.said.climb){CT.said.climb=true;say2('brown',"Wall. I'll go up — I'll kick the fire escape down for you.");}}
  // ---------- Act 3: the laundromat ----------
  if(CT.act===3){if(!CT.said.l3){CT.said.l3=true;if(isMode('main','guy'))say2(p.ch,'Last dryer. Hold the lock steady.');else {say2('guy',"The dead dryer. At the back. That's where I— that's where it is.");say2('brown','Ink everywhere. Nice place you picked.');}}
   if(CT.ambush===1){
    // Only this sealed room counts toward the ambush.
    G.enemies=G.enemies.filter(e=>e.cx>=142*TILE&&e.cx<171*TILE);
    CT.ambush=2;CT.wave=1;const sp=[['g',149],['b',166],['u',152],['g',164]];for(const [ty,c] of sp)G.enemies.push(makeEnemy({type:ty,x:c*TILE+8,row:14,fly:false},G.L.theme));
    if(p.ch!=='brown'){const i=p.roster.findIndex(m=>m.ch==='brown');if(i>=0)p.setChar(i);}flash('#fff',0.4);shake(8);isMode('main','guy')?say2Now(p.ch,'Four of them. Watch the exits.',100):say2Now('brown',"Company. Stay behind me.",120);}
   if(CT.ambush===2&&CT.wave===2){
    const chief=G.enemies.find(e=>e.type==='k'&&!e.dead&&!e.ko);
    if(chief&&!chief.enraged&&chief.hp<=chief.maxHp/2){
     chief.enraged=true;chief.D={...chief.D,spd:2.7,cd:30};chief.outline='#ff6644';
     shake(5);say2Now('hunter','Hand it over!',70);
    }
   }
   if(CT.ambush===2&&G.enemies.every(e=>e.dead||e.ko||e.hp<=0)){if(CT.wave===1){
     CT.wave=2;
     const chief=makeEnemy({type:'k',x:(p.cx<156*TILE?166:146)*TILE,row:14,fly:false},G.L.theme);
     chief.D={...chief.D,name:'Hunter Captain',sight:1400,spd:2.2,cd:40};
     chief.hp=chief.maxHp=Math.max(32,chief.maxHp*2);chief.aggro=true;
     chief.color='#542036';chief.outline='#ffcb80';
     G.enemies.push(chief);shake(7);SFX.boom();say2Now('hunter','That container stays here.',105);}
    else if(!CT.done){CT.done=true;CT.ambush=3;const ci=CONT_I;setTimeout(()=>{},0);fadeTo(()=>chapterDone(ci),60);}}}
  // ---------- interact (doors, key, locks, signs, people, gate, ladder) ----------
  if(pressed('up')||(down('up')&&CT.picking)){const guy=p.ch==='guy'||isMode('main');
   for(const d of CT_DOORS){if(!ctNear(d.x)||(d.ct===1&&CT.act!==1)||(d.ct===2&&CT.act!==2))continue;
    if(d.kind==='key'&&!CT.key&&pressed('up')){CT.key=true;SFX.bell&&SFX.bell();toast('Found the service key','#ffd23a');return;}
    if(d.kind==='locked'&&!CT.key){if(pressed('up'))say2Now('guy',"Locked. There's always a key somewhere back here...",120);return;}
    if((d.kind==='door'||d.kind==='locked')&&pressed('up')){SFX.select&&SFX.select();const to=d.to;fadeTo(()=>{p.x=to*TILE+10;p.y=ctBase(to)-p.h-1;p.vx=0;p.vy=0;if(d.laundry){CT.act=3;G.checkpoint={x:145*TILE,y:14*TILE};}if(CT.act===1)CT.sus=Math.max(0,CT.sus-0.25);});return;}}
   if(CT.act===2||CT.act===3){
    for(const s of CT_SIGNS)if(ctNear(s.x)&&pressed('up')){say2Now(guy?'guy':'brown',guy?'"'+s.text+'"':"(Brown squints. It's just scribbles to him.)",150);return;}
    for(const n of CT_TALK)if(ctNear(n.x)&&pressed('up')){say2Now(guy?'civ1':'narr',guy?n.guy:n.brown,170);return;}
    if(!CT.gate.open&&Math.abs(p.cx-(96*TILE+20))<40&&p.cx>95*TILE+20&&pressed('up')){CT.gate.open=true;for(let r=11;r<14;r++)G.L.grid[r][95]=0;SFX.bell&&SFX.bell();say2Now('guy','Gate latch. Got it.',90);return;}
    if(!CT.ladder&&p.ch==='brown'&&p.y+p.h<=9*TILE+6&&Math.abs(p.cx-(117*TILE))<70&&pressed('up')){CT.ladder=true;for(const [c,r] of [[114,12],[115,10]])G.L.grid[r][c]=2;G.L.canvas=renderGround(G.L,CHAPTERS[CONT_I]);shake(4);SFX.heavy&&SFX.heavy();say2Now('brown','Ladder\'s down. Up you come.',100);return;}
    // locks: only Guy can pick them (hold up)
    const lk=(!CT.lock2&&ctNear(107)&&CT.act===2)?'door':(CT.act===3&&!CT.lockDone&&ctNear(160))?'dryer':null;
    if(lk){if(!guy){if(pressed('up'))say2Now('brown',"Locked. Guy — you're up.",90);return;}
     if(!down('up')){CT.picking=false;CT.lockP=Math.max(0,CT.lockP-0.02);return;}
     CT.picking=true;CT.lockP+=1/70;if(G.t%9===0)SFX.blip&&SFX.blip();
     if(CT.lockP>=1){CT.lockP=0;CT.picking=false;SFX.bell&&SFX.bell();if(lk==='door'){CT.lock2=true;for(let r=0;r<14;r++)G.L.grid[r][108]=0;say2Now('guy','Click. ...What? I had a misspent youth.',120);}
      else{CT.lockDone=true;CT.ambush=1;}}return;}}}
  if(!down('up')){CT.picking=false;CT.lockP=Math.max(0,CT.lockP-0.02);}},
 world(){const p=G.player;if(!p)return;const t=G.t;
  // doors + key
  for(const d of CT_DOORS){if((d.ct===1&&CT.act!==1)||(d.ct===2&&CT.act!==2))continue;const x=d.x*TILE+20,base=ctBase(d.x);
   if(d.kind==='key'){if(CT.key)continue;ctx.fillStyle='#ffd23a';circ(x,base-70+Math.sin(t*0.1)*3,7,true);ctx.fillRect(x-2,base-64,4,18);ctx.fillRect(x,base-54,8,3);continue;}
   ctx.fillStyle=d.kind==='locked'?'#5a5a62':'#6a4a2e';ctx.fillRect(x-24,base-96,48,96);stroke('#16110c',3);ctx.strokeRect(x-24,base-96,48,96);ctx.fillStyle='#ffd23a';circ(x+14,base-48,3,true);
   if(d.kind==='locked'&&!CT.key){ctx.fillStyle='#c8101a';ctx.fillRect(x-6,base-60,12,10);}
   if(ctNear(d.x))promptAt(x,base-118,d.label);}
  // signs, people
  for(const s of CT_SIGNS){const x=s.x*TILE+20,y=ctBase(s.x)-150;ctx.fillStyle='#f4f0e4';ctx.fillRect(x-60,y-18,120,30);stroke('#2a2a30',3);ctx.strokeRect(x-60,y-18,120,30);ctx.fillRect(x-3,y+12,6,140-12);
   const readable=p.ch==='guy'||CT.act===1||isMode('main');ctx.save();ctx.font=`900 11px ${FONT}`;let tx=s.text;while(ctx.measureText(tx).width>110&&tx.length>4)tx=tx.slice(0,-2);ctx.restore();
   text(readable?tx:'~~ ~~~ ~ ~~~',x,y+2,11,'#2a2a30','center',FONT,'900');if(CT.act>=2&&ctNear(s.x))promptAt(x,y-34,'Read');}
  for(const n of CT_TALK){if(CT.act<2)continue;const x=n.x*TILE+20;drawStick({x,y:ctBase(n.x),pose:idlePose(t+n.x*9),facing:p.cx<x?-1:1,color:n.col,jitter:0.3});if(ctNear(n.x))promptAt(x,14*TILE-100,'Talk');}
  // crowd at the bus stop (Act 1 cover)
  if(CT.act===1)for(let i=0;i<6;i++){const x=(11.5+i*1.6)*TILE+Math.sin(t*0.01+i)*12;drawStick({x,y:14*TILE,pose:Math.abs(Math.sin(t*0.02+i))>0.7?runPose(t*0.1+i,0.2):idlePose(t+i*30),facing:i%2?1:-1,color:['#8a9098','#a08878','#7a8aa0','#b0a080','#908098','#88a088'][i],jitter:0.3});}
  // the gate on the lower route, the fire escape, the locked door, the dead dryer
  if(CT.act>=2){const gx=95*TILE;if(!CT.gate.open){stroke('#4a4a52',4);for(let k=0;k<6;k++)line(gx+4+k*6,11*TILE,gx+4+k*6,12*TILE+10);line(gx,11*TILE,gx+TILE,11*TILE);line(gx,12*TILE+10,gx+TILE,12*TILE+10);ctx.fillStyle='#ffd23a';ctx.fillRect(gx+TILE+8,12*TILE,10,10);
    if(p.cx>gx+TILE&&p.cx<gx+TILE*2.5)promptAt(gx+TILE+14,11*TILE-20,'Open latch');}
   if(!CT.lock2){const lx=108*TILE;ctx.fillStyle='#3a3a42';ctx.fillRect(lx,0,TILE,14*TILE);stroke('#16110c',3);ctx.strokeRect(lx,0,TILE,14*TILE);ctx.fillStyle='#c8a03a';ctx.fillRect(lx+12,12*TILE,16,20);if(ctNear(107))promptAt(lx+20,11*TILE,(p.ch==='guy'||isMode('main'))?'Hold to pick lock':'Locked');}
   const ex=117*TILE;stroke('#2a2a30',4);if(!CT.ladder){line(ex,6*TILE,ex,9*TILE);line(ex+24,6*TILE,ex+24,9*TILE);for(let y=6*TILE;y<9*TILE;y+=14)line(ex,y,ex+24,y);if(p.ch==='brown'&&p.y+p.h<=9*TILE+6&&Math.abs(p.cx-ex)<70)promptAt(ex+12,6*TILE-20,'Kick the ladder down');}
   else{line(114*TILE,14*TILE,116*TILE,9*TILE);line(114*TILE+24,14*TILE,116*TILE+24,9*TILE);for(let k=1;k<8;k++){const q=k/8;line(114*TILE+q*80,14*TILE-q*200,114*TILE+24+q*80,14*TILE-q*200);}}
   // the ink trail only Brown can see
   if(p.ch==='brown'&&CT.act===2){ctx.fillStyle='rgba(10,10,10,0.75)';for(let i=0;i<18;i++){const x=(84+i*1.3)*TILE+hash(i)*20,y=14*TILE-3-hash(i*3)*4;ctx.beginPath();ctx.ellipse(x,y,6+hash(i*5)*8,3,0,0,TAU);ctx.fill();}
    for(let i=0;i<6;i++){const ph=(t*0.01+i/6)%1;ctx.fillStyle=`rgba(0,0,0,${0.5*(1-ph)})`;circ((88+i*2)*TILE,14*TILE-10-ph*30,3,true);}}}
  if(CT.act>=3){const dx=160*TILE+20;if(!CT.lockDone){ctx.fillStyle='#c8a03a';ctx.fillRect(dx-10,14*TILE-120,20,24);stroke('#3a3a42',4);line(dx-40,14*TILE-108,dx+40,14*TILE-108);if(ctNear(160))promptAt(dx,14*TILE-150,(p.ch==='guy'||isMode('main'))?'Hold to pick the last lock':'Locked');}
   else if(!CT.done){const pul=0.5+0.5*Math.sin(t*0.15);ctx.fillStyle=`rgba(0,0,0,${0.6+0.3*pul})`;circ(dx,14*TILE-65,18+pul*4,true);}}
  // lock-picking progress
  if(CT.picking&&CT.lockP>0){ctx.save();stroke('#ffd23a',5);ctx.beginPath();ctx.arc(p.cx,p.y-26,14,-Math.PI/2,-Math.PI/2+TAU*CT.lockP);ctx.stroke();ctx.restore();}
  // handprints, and the thing that follows (never clearly seen)
  if(CT.act===1){for(const h of CT.prints){h.a=Math.max(0,h.a-0.0015);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.r);ctx.fillStyle=`rgba(5,5,5,${0.75*h.a})`;circ(0,0,13,true);for(let k=0;k<5;k++){const a=-2.2+k*0.42;ctx.save();ctx.rotate(a+Math.PI/2);ctx.fillRect(-3,-30,6,20);ctx.restore();}ctx.fillRect(-4,8,8,30*h.a);ctx.restore();}
   CT.prints=CT.prints.filter(h=>h.a>0.05);
   if(CT.sus>0.08){const dist=560-CT.sus*430,x=p.cx-CT.lastDir*dist,a=0.18+CT.sus*0.55;
    for(let k=0;k<4;k++){drawStick({x:x-CT.lastDir*k*14,y:14*TILE,pose:runPose(t*0.12-k,0.5),facing:CT.lastDir,color:'#050505',alpha:a*(1-k*0.24),jitter:2.5,__skip:true});}
    ctx.fillStyle=`rgba(0,0,0,${a*0.5})`;for(let k=0;k<6;k++)ctx.fillRect(x-CT.lastDir*(20+k*16),14*TILE-60+k*7,18,3);}}},
 under(){if(CT.act===1&&CT.sus>0.05){const a=CT.sus;const vg=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.9);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${a*0.75})`);ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}},
 hud(){if(CT.act===1){const x=W/2-130,y=74;meter(x,y,260,CT.sus>0.66?'IT KNOWS YOU\'RE HERE':CT.sus>0.33?'SOMETHING IS FOLLOWING':'BLEND IN',CT.sus,CT.sus>0.66?'#c8101a':'#e8e8f0',CT.sus>0.8);
   text('Walk normally. Hold '+keyName('dash').replace(/ \/.*/,'')+' to run (it notices).  Rooftops and running draw it in. Crowds, alleys and back doors lose it.',W/2,H-14,12,'rgba(255,255,255,0.75)','center',FONT,'700');}
  if(CT.act===3&&!CT.done){
   const live=G.enemies.filter(e=>!e.dead&&!e.ko&&e.hp>0);
   if(!CT.lockDone)text((isMode('main','guy')?'Hold ':'Guy: hold ')+keyName('up')+' at the broken dryer',W/2,78,17,'#ffdfaa','center',FONT,'900');
   else if(CT.wave===1)meter(W/2-140,78,280,'AMBUSH  /  '+live.length+' LEFT',live.length/4,'#ffcb80');
   else if(CT.wave===2){
    const chief=live.find(e=>e.type==='k');
    if(chief)meter(W/2-160,78,320,'HUNTER CAPTAIN',chief.hp/chief.maxHp,chief.hp<=chief.maxHp/2?'#ff6644':'#ffcb80');
   }
  }
  if(CT.act===2||CT.act===3){const p=G.player;const other=p.roster.find((m,i)=>i!==p.pi);text(isMode('main','guy')?(CT.act===2?'Pick the lock and climb the ladder to the laundry.':'Secure the container.'):(p.ch==='guy'?'GUY — picks locks · fits through gaps · reads signs · talks to people':'BROWN — fights · climbs · sees ink')+(other?'   ['+keyName('swap').replace(/ \/.*/,'')+'] swap':''),W/2,H-14,13,'rgba(255,255,255,0.8)','center',FONT,'900');}}};
// ---------- the cutscenes ----------
const CT_SUN=n=>['js',()=>{CT.shadowT=n;}];
S.ct_intro=[['js',()=>{ctReset();CT.shadowT=0;}],['bg','downtown'],['music','s_calm'],['a','barista',{x:900,facing:-1}],['a','guy',{x:-40}],['fade',0,30],
 ['cap',NOSHIFT+'Chapter 7','The Container'],
 ['walk','guy',780,80],['say','barista',"Morning, Guy. Large black, two sugars, no lid 'cause you always spill it anyway?"],['say','guy',"You know me too well, Mo."],
 ['say','barista',"Three years, same order, same time. You're the most predictable man on this street."],['say','guy','I LIKE predictable.'],
 ['a','neighbor',{x:1400,facing:-1}],['walk','neighbor',1060,60],['say','neighbor',"Guy! Bins go out THURSDAY. Not Wednesday."],['say','guy','Thursday. Got it, Mrs. Hale.'],['face','neighbor',1],['walk','neighbor',1500,70,true],
 ['a','kid',{x:-60,y:520,scale:0.75}],['glow','kid','#7fd0ff'],['walk','kid',1450,150,true],['say','narr','A kid floats past the bakery, a foot off the ground. Nobody even looks up.'],['wait',40],
 ['js',()=>{CT.shadowT=1;const f=()=>{if(CT.shadowT>0&&CT.shadowT<60){CT.shadowT++;setTimeout(f,16);}};f();}],['wait',70],
 ['say','narr','The street noise thins out. A shadow slides over the sun.'],
 ['a','presence',{x:700,alpha:0,facing:1}],['tween','presence',{alpha:0.35},20],['face','guy',-1],['say','guy','...'],['tween','presence',{alpha:0},10],['del','presence'],
 ['say','narr','In the window, his reflection has someone standing one step behind it.'],['fx','ink',980,420,'#050505'],['shake',4],['sfx','heavy'],
 ['say','narr','A black handprint smears down the wall.'],['face','guy',1],['say','guy',"Nope. Nope nope nope."],['walk','guy',1400,40],['fade',1,20]];
S.ct_reveal=[['bg','downtown'],['music','s_calm'],['a','guy',{x:520,pose:'stance'}],['a','brown',{x:900,facing:-1,alpha:0}],['fade',0,20],
 ['say','guy','*pant* ...Storeroom. Dead end. Great. GREAT.'],['fx','ink',900,520,'#050505'],['tween','brown',{alpha:1},30],['sfx','heavy'],
 ['say','narr',"Brown doesn't come through the door. He steps out of the shadow the thing was hiding in."],
 ['say','brown',"Relax. Wasn't me chasing you. I was chasing IT. ...You're quick, for a guy with no powers."],
 ['say','guy','What do you want?'],['say','brown',"You were there when the bookstore owner disappeared. I saw you. And you took something with you."],
 ['say','brown',"Little container. Hums when you hold it. Moves when you're not looking. The seal's going thin, isn't it?"],
 ['say','narr',"He describes it exactly. He's seen this ink before."],['say','guy','...If I take you to it, you let me go. After. That\'s the deal.'],
 ['say','brown','Deal. Cross my heart.'],['say','guy','(He did not cross his heart.)'],['fade',1,20]];
S.ct_post=[['bg','downtown'],['music','s_calm'],['js',()=>{CT.shadowT=40;}],['a','guy',{x:430}],['a','brown',{x:700,facing:-1}],['fade',0,30],
 ['say','narr','The dead dryer. Guy opens the last lock.'],['fx','ring',820,500,'#050505'],['fx','ink',820,500,'#050505'],
 ['say','narr','The ink inside reacts before anyone touches it. The seal thins. The hum drops low.'],['shake',4],['sfx','heavy'],
 ['fx','ink',780,480,'#050505'],['fx','ink',740,470,'#050505'],['wait',20],['say','narr','It drifts toward Brown\'s hand.'],['say','guy','...It didn\'t do that when I touched it.'],
 ['wait',30],['say','narr','For the first time all day, Brown stops smiling.'],['wait',20],['say','brown','...Huh.'],
 ['pose','brown','point'],['say','brown',"Well! Thanks for the tour. You're free to go, like I said. Go home. Buy a lock that isn't a joke."],
 ['say','guy','What IS that thing? Why did it move to you?'],['say','brown','Static electricity. Very common with dryers.'],['say','guy','Brown.'],['say','brown','Bye, Guy!'],
 ['walk','brown',1400,70,true],['say','narr','Brown leaves with the container, joking all the way out the door.'],
 ['say','narr',"A thin thread of ink is already creeping up his wrist. He doesn't notice."],['fade',1,50]];

// =====================================================================================================
// 10. CARRIED — Blue carries Pink through Black's void
// =====================================================================================================
const CR={};
function crReset(){Object.assign(CR,{mode:'full',last:'full',pink:0.18,blue:0.08,px:0,py:0,jostle:0,cough:0,splats:[],said:{},flood:false,ck:{pink:0.18,blue:0.08},fail:'',fT:0,end:false,bounce:0});}
crReset();
CHAPTERS[CARRY_I].spec=[['start',6],['c',4],['g',0,24,14],['g',26,44,14],['e','i',34],['e','i',39],['c',28],['g',44,60,14],['e','n',51],['e','s',56],
 ['b',60,11,6,3],['g',60,80,11],['c',66],['g',82,100,11],['e','n',88],['e','i',92],['e','i',95],['c',96],['g',100,146,14],['e','s',112],['e','n',121],['c',116],['b',146,0,1,14]];
const CR_EXIT=140*TILE;
function crCarrying(){return CR.mode!=='down';}
function crModes(){const m=['full','fire'];if(CR.pink>=0.75)m.push('drag');return m;}
const CR_NAME={full:'In his arms',fire:'On his back',drag:'Dragging her',down:'Set down'};
const CR_ARMS={full:{hF:[17,-40],hB:[11,-44]},fire:{hF:[-7,-29],hB:[-13,-31],neck:[4,-54],head:[7,-67]},drag:{hB:[-28,-30],neck:[9,-52],head:[13,-64]}};
function crFail(msg){if(CR.fT)return;CR.fT=1;CR.fail=msg;const p=G.player;if(p&&!p.dead){p.iframes=0;p.hurtT=0;p.hp=1;p.hurt(99,p.cx,false,{ang:40,kb:2,dir:-p.facing});}}
CHX[CARRY_I]={
 prespawn(){CHAPTERS[CARRY_I].party=[{ch:'blue',tools:['carryact']}];},
 spawn(){CR.mode=CR.last==='down'?'full':CR.last;if(CR.mode==='drag'&&CR.pink<0.75)CR.mode='full';CR.pink=CR.ck.pink;CR.blue=CR.ck.blue;CR.fT=0;CR.fail='';CR.splats=[];
  const p=G.player;CR.px=p.cx;CR.py=p.y+p.h;},
 lights(L){const p=G.player;if(!p)return;const x=crCarrying()?p.cx:CR.px,y=crCarrying()?p.cy:CR.py-30;L.push({x,y,col:'#ff6ad0',r:80+170*(1-CR.pink),s:0.35+0.45*(1-CR.pink)});
  L.push({x:CR_EXIT+80,y:9*TILE,col:'#fffbe8',r:900,s:1});},
 pupd(p,ph){const m=CR.mode,ex=CR.blue;
  if(ph===0){p.dashCd=999;p.spd=({full:0.52,fire:0.84,drag:0.27,down:0.92})[m]*(1-0.35*ex);
   if(m==='full'||m==='drag'){p.buffer=0;p.atkBuf=0;p.chargeT=0;p.atk=null;}
   if(m!=='down'){p.parryT=0;}
   CR.wasAir=!p.ground;}
  else{p.jumps=0;p.airDash=0;if(m==='fire'){if(p.vy<-9.2)p.vy=-9.2;if(p.atk&&!['jab1','jab2','nair','fair'].includes(p.atk.id))p.atk=null;if(CR.wasAir&&p.ground&&p.landV>3){CR.pink+=0.018;CR.bounce=10;}}
   if(m!=='down'&&p.wallDir){p.wallDir=0;}
   if(m==='full'||m==='drag')p.vy=Math.max(p.vy,-1);}},
 pre(){const p=G.player;if(!p)return;if(CR.fT){if(!p.dead)CR.fT=0;return;}
  const m=CR.mode,mov=Math.abs(p.vx)>0.6,fast=Math.abs(p.vx)>3.6;
  // the void wears on both of them
  let dp=0,db=0;
  if(m==='full'){dp=0.00005;db=mov?0.00042:0.00012;}
  else if(m==='fire'){dp=fast?0.00075:0.00022;db=mov?0.00016:0.00008;if(fast&&p.ground){CR.jostle=(CR.jostle+1)%40;}}
  else if(m==='drag'){dp=0.00008;db=mov?0.0013:0.0004;}
  else{const enemyNear=G.enemies.some(e=>!e.dead&&!e.ko&&Math.abs(e.cx-CR.px)<90&&Math.abs((e.y+e.h)-CR.py)<80);dp=0.00048+(enemyNear?0.0032:0);db=0.00014;
   if(enemyNear&&G.t%30===0)burst(CR.px,CR.py-30,'#050505',6,4,'dot',4,16);}
  CR.pink=clamp(CR.pink+dp,0,1);CR.blue=clamp(CR.blue+db,0,1);
  if(p.hurtT===35)CR.blue=Math.min(1,CR.blue+0.05);
  // checkpoints are small pockets of light
  for(const k of G.L.checks)if(k.on&&!k.__cr){for(const o of G.L.checks)o.__cr=false;k.__cr=true;CR.pink=Math.max(0.05,CR.pink-0.12);CR.blue=Math.max(0.05,CR.blue-0.12);CR.ck={pink:CR.pink,blue:CR.blue};CR.last=CR.mode;say2('narr','A pocket of light. For a moment the ink stops climbing.');}
  // coughing ink
  if(crCarrying()&&CR.pink>0.42&&Math.random()<(m==='fire'?(fast?1/90:1/200):1/420)){CR.cough=40;for(let k=0;k<(m==='fire'?3:1);k++)CR.splats.push({x:rand(120,W-120),y:rand(110,H-160),r:rand(26,64),a:1,s:hash(G.t+k)});
   AU.noise(0.18,900,300,0.06,'lowpass');popText(p.cx,p.y-50,'*cough*','#ff9ad8',18);}
  if(CR.cough>0)CR.cough--;if(CR.bounce>0)CR.bounce--;
  for(const s of CR.splats)s.a-=0.004;CR.splats=CR.splats.filter(s=>s.a>0);
  // set down / pick up / pull her up a ledge
  if(pressed('tool')){
   if(crCarrying()){if(p.ground){CR.last=m;CR.mode='down';CR.px=p.cx-p.facing*26;CR.py=p.y+p.h;SFX.select&&SFX.select();if(!CR.said.down){CR.said.down=true;say2('blue',"I'll be right back. I promise. ...Don't you dare go anywhere.");}}}
   else{const dx=Math.abs(p.cx-CR.px),dy=(p.y+p.h)-CR.py;
    if(dx<60&&Math.abs(dy)<50){CR.mode=CR.last==='down'?'full':CR.last;if(CR.mode==='drag'&&CR.pink<0.75)CR.mode='full';SFX.select&&SFX.select();}
    else if(dx<140&&dy<-60&&dy>-240&&p.ground){CR.px=p.cx;CR.py=p.y+p.h;CR.mode='full';CR.blue=Math.min(1,CR.blue+0.06);shake(3);SFX.heavy&&SFX.heavy();say2Now('blue','Hhh— got you. Up we go.',90);}
    else say2Now('blue',"I need to get back to her first.",80);}}
  if(pressed('cycle')&&crCarrying()){const ms=crModes();CR.mode=ms[(ms.indexOf(CR.mode)+1)%ms.length];CR.last=CR.mode;SFX.blip&&SFX.blip();
   if(CR.mode==='fire'&&!CR.said.fire){CR.said.fire=true;say2('pink','...hh. Blue... too fast... it hurts...');}
   if(CR.mode==='drag'&&!CR.said.drag){CR.said.drag=true;say2('blue',"Sorry. Sorry, sorry. I can't lift you any more. Just— hold on to my hand.");}}
  // story beats
  const col=p.cx/TILE;
  if(col>8&&!CR.said.t1){CR.said.t1=true;say2('narr',keyName('cycle').replace(/ \/.*/,'')+': carry her in your arms (slow, she\'s safe, Blue tires) or on your back like Yellow carries Violet (faster, short hops, the ink climbs her faster).');say2('narr',keyName('tool').replace(/ \/.*/,'')+': set her down to fight or climb — and come back for her.');}
  if(col>22&&col<26&&!CR.said.gap&&CR.mode==='full'){CR.said.gap=true;say2('blue',"Can't jump holding her like this. ...On my back, then. Hold on tight, Pink.");}
  if(col>56&&col<60&&!CR.said.wall){CR.said.wall=true;say2('blue',"Too high. I'll have to put you down... climb up... then pull you up after me.");}
  if(col>100&&!CR.flood){CR.flood=true;CR.pink=Math.max(CR.pink,0.8);shake(10);flash('#000',0.8);SFX.boom&&SFX.boom();say2Now('narr','The void floods. The ink is at her chest now.',140);say2('pink','Blue... I can\'t see your face anymore.');say2('blue',"Then listen to my voice. Hold on, Pink. HOLD ON.");}
  if(col>128&&!CR.said.light){CR.said.light=true;say2('blue','...Light. Pink. Pink, look. LIGHT.');}
  if(p.cx>CR_EXIT&&!CR.end){if(!crCarrying()){if(!CR.said.back||G.t%200===0){CR.said.back=true;say2Now('blue',"Not without her.",80);}}else{CR.end=true;const ci=CARRY_I;fadeTo(()=>chapterDone(ci),70);}}
  if(CR.pink>=1)crFail('Pink\'s light went out.');else if(CR.blue>=1)crFail(isMode('main','guy')?'You collapsed in the dark.':'Blue collapsed in the dark.');},
 world(){const p=G.player;if(!p)return;const t=G.t;
  // ink pools on the floor
  ctx.fillStyle='rgba(0,0,0,0.85)';for(let i=0;i<30;i++){const x=(i*5.3+2)*TILE,y=(x/TILE>60&&x/TILE<100?11:14)*TILE+2;ctx.beginPath();ctx.ellipse(x,y,30+hash(i)*30,5,0,0,TAU);ctx.fill();}
  // the light at the end
  const lx=CR_EXIT+80;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(lx,9*TILE,10,lx,9*TILE,420);g.addColorStop(0,'rgba(255,250,230,0.9)');g.addColorStop(0.3,'rgba(255,240,210,0.35)');g.addColorStop(1,'rgba(255,240,210,0)');ctx.fillStyle=g;ctx.fillRect(lx-420,9*TILE-420,840,840);ctx.restore();
  // Pink, sitting alone in the dark
  if(!crCarrying()){drawPink(CR.px,CR.py,POSE.sit,p.cx<CR.px?-1:1,0,true);const dx=p.cx-CR.px;if(Math.abs(dx)<60)promptAt(CR.px,CR.py-90,'Pick her up');else if(Math.abs(dx)<140&&(p.y+p.h)-CR.py<-60)promptAt(p.cx,p.y-30,'Pull her up');}},
 under(){const v=Math.max(CR.mode==='drag'?0.8:0,CR.blue>0.6?(CR.blue-0.6)*1.6:0);if(v>0){const vg=ctx.createRadialGradient(W/2,H/2,H*(0.4-v*0.25),W/2,H/2,H*0.85);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${Math.min(0.95,0.35+v*0.6)})`);ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}
  // ink she coughed onto the screen
  for(const s of CR.splats){ctx.fillStyle=`rgba(4,4,6,${Math.min(0.9,s.a)})`;ctx.beginPath();ctx.ellipse(s.x,s.y,s.r,s.r*0.8,s.s*3,0,TAU);ctx.fill();for(let k=0;k<5;k++){const a=s.s*20+k*1.3;circ(s.x+Math.cos(a)*s.r*1.2,s.y+Math.sin(a)*s.r*1.1,s.r*0.22,true);}ctx.fillRect(s.x-3,s.y,6,s.r*(1.6-s.a));}},
 hud(){const x=W/2-250,y=74;meter(x,y,220,'INK ON PINK',CR.pink,'#ff6ad0',CR.pink>0.8);meter(x+280,y,220,(isMode('guy')?'GUY':isMode('main')?'YELLOW':'BLUE')+" — EXPOSURE",CR.blue,'#1e9bff',CR.blue>0.8);
  text(CR_NAME[CR.mode]+(crCarrying()?'   ·   ['+keyName('cycle').replace(/ \/.*/,'')+'] change carry   ['+keyName('tool').replace(/ \/.*/,'')+'] set her down':'   ·   ['+keyName('tool').replace(/ \/.*/,'')+'] pick her up'),W/2,y+30,13,'rgba(255,255,255,0.85)','center',FONT,'900');
  if(CR.pink>=0.75&&CR.mode!=='drag'&&crCarrying())text('She\'s nearly gone. You can drag her — last resort.',W/2,y+48,12,'#ff9ad8','center',FONT,'700');
  if(!crCarrying()){const p=G.player;const [sx]=w2s(CR.px,CR.py);if(sx<20||sx>W-20){const ax=clamp(sx,30,W-30);text(sx<20?'◀ PINK':'PINK ▶',ax,H/2,18,'#ff6ad0',sx<20?'left':'right',FONT,'900');}}
  if(CR.fT&&CR.fail)text(CR.fail,W/2,H/2-60,28,'#fff','center',FONT,'900');}};
function drawPink(x,y,pose,f,rot,alone){const k=CR.pink,col=mixHex('#ff6ad0','#2a1e26',k*0.75);
 ctx.save();ctx.globalCompositeOperation='lighter';glowDot(x,y-(alone?30:10),40+70*(1-k),`rgba(255,106,208,${0.28*(1-k)})`);ctx.restore();
 const r=drawStick({x,y,pose,facing:f,color:col,rot:rot||0,jitter:0.4,__skip:true,thin:true});
 // ink climbing her body (darkens from the feet up)
 ctx.save();if(alone){ctx.beginPath();ctx.rect(x-60,y-80*k,120,80*k+4);ctx.clip();drawStick({x,y,pose,facing:f,color:'#050505',rot:rot||0,jitter:0.6,__skip:true,thin:true});}
 else{drawStick({x,y,pose,facing:f,color:'#050505',alpha:k*0.8,rot:rot||0,jitter:0.6,__skip:true,thin:true});}ctx.restore();
 // her bow
 if(r&&r.head){ctx.fillStyle=mixHex('#ff3ab0','#2a1e26',k*0.7);const hx=r.head[0],hy=r.head[1]-9;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-9,hy-6);ctx.lineTo(hx-9,hy+5);ctx.fill();ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+9,hy-6);ctx.lineTo(hx+9,hy+5);ctx.fill();}
 return r;}
const POSE_PIGGY={hip:[0,-18],neck:[8,-42],head:[14,-54],hF:[27,-40],hB:[22,-36],fF:[19,-8],fB:[14,-4]};
function mixHex(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const m=(s)=>Math.round(((pa>>s)&255)*(1-k)+((pb>>s)&255)*k);return '#'+((1<<24)+(m(16)<<16)+(m(8)<<8)+m(0)).toString(16).slice(1);}
// Blue's arms hold her; Pink is drawn on him
{const _pd=Player.prototype.draw;Player.prototype.draw=function(...a){if(G.chIdx!==CARRY_I||this!==G.player||G.state==='cut'||!crCarrying()||this.dead){return _pd.apply(this,a);}
  const m=CR.mode,f=this.facing;ARMMOD={col:this.color,pose:CR_ARMS[m]||{},r:null};
  // Blue's colour drains as the void wears on him
  const feet0=this.y+this.h,b0=(CR.bounce>0?Math.sin(CR.bounce*0.9)*4:0)+(m==='fire'&&Math.abs(this.vx)>3.6?Math.abs(Math.sin(G.t*0.4))*3:0);
  if(m==='fire')drawPink(this.cx-f*19,feet0-24-b0,POSE_PIGGY,f,0,false);
  const c0=this.color;this.color=mixHex(CHARS.blue.color,'#3a4a5a',CR.blue*0.7);ARMMOD.col=this.color;let r;try{r=_pd.apply(this,a);}finally{this.color=c0;}
  const R=ARMMOD.r;ARMMOD=null;const feet=this.y+this.h,b=(CR.bounce>0?Math.sin(CR.bounce*0.9)*4:0)+(m==='fire'&&Math.abs(this.vx)>3.6?Math.abs(Math.sin(G.t*0.4))*3:0);
  if(m==='full')drawPink(this.cx+f*14,feet-34-b,POSE.dead,-f,0,false);
  else if(m==='drag'){const px=this.cx-f*62;drawPink(px,feet,POSE.dead,-f,0,false);if(R&&R.hr){stroke(mixHex('#ff6ad0','#2a1e26',CR.pink*0.7),5);line(R.hr[0],R.hr[1],px+f*20,feet-4);}}
  return r;};}
// ---------- the cutscenes ----------
S.cr_earlier=[['fade',1,1],['cap','A few minutes earlier...','Inside Black\'s ink'],['wait',20]];
S.cr_intro=[['js',()=>crReset()],['bg','void'],['music','s_calm'],['a','pink',{x:780,y:600,pose:'dead',alpha:0.75}],['a','blue',{x:-40}],['fade',0,50],
 ['cap',NOSHIFT+'Chapter 10','Carried'],
 ['say','narr','After Black\'s ink swallowed him, Blue has been walking. No up. No down. No way out.'],['walk','blue',420,110],
 ['say','blue','Hello? ...Anyone?'],['wait',30],['say','narr','Something faint and pink, half sunk in the ink.'],['walk','blue',700,50],
 ['say','blue','...Pink? PINK!'],['pose','blue','kneel'],['shake',3],
 ['say','narr','Her glow is almost out.'],['say','pink','...Blue...? I can\'t... I can\'t feel my legs. It\'s so cold.'],
 ['say','blue','Don\'t talk. Save it. I\'ve got you.'],['say','pink','You\'re... shaking.'],['say','blue','Yeah, well. It\'s cold in here.'],
 ['say','narr','Every way out costs something. Go fast, and the ink climbs her. Go slow, and it takes him.'],
 ['pose','blue','idle'],['tween','pink',{alpha:0},10],['del','pink'],['fade',1,20]];
S.cr_post=[['bg','void'],['music','s_calm'],['a','blue',{x:400,pose:'kneel'}],['a','pink',{x:340,pose:'dead',y:560}],['fade',0,40],
 ['say','narr','Blue can barely stand. Pink is barely breathing.'],['say','blue','...There. Right there. Pink. That\'s the way out.'],['say','pink','...'],
 ['say','blue','Not without you. Never without you.'],['pose','blue','idle'],['walk','blue',820,120,true],['tween','pink',{x:760},120],
 ['flash','#fff',1],['sfx','bell'],['wait',30],
 // the end of The Void, from the other side
 ['del','blue'],['del','pink'],['a','yellow',{x:520,pose:'kneel'}],['a','inkpool',{x:820,y:562,alpha:0,scale:0.3}],['tween','inkpool',{alpha:1,scale:1},30],
 ['a','blue',{x:770,facing:-1,alpha:0,y:640}],['a','pink',{x:880,facing:-1,alpha:0,y:640,pose:'dead'}],
 ['tween','blue',{alpha:1,y:560},50,true],['tween','pink',{alpha:1,y:560},50],['pose','blue','kneel'],
 ['say','yellow','...Blue? PINK?!'],['say','blue','He got us out. ...No. I got us out. Yellow— help me. She\'s not waking up.'],
 ['walk','yellow',700,30],['say','narr','Pink coughs up a mouthful of ink — and breathes.'],['pose','pink','kneel'],['say','pink','...Blue carried me. The whole way.'],
 ['say','blue','Told you. Never without you.'],['tween','inkpool',{alpha:0,scale:0.3},40,true],['del','inkpool'],['fade',1,60],['cap','But the ink never settles for long...','']];
