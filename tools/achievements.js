// ===================== v34.9: ACHIEVEMENTS =====================
// 50 achievements across the story, ranks, fighting, collecting, home life and challenges. When you earn one, a banner
// slides in at the bottom right with a chime. The PC has an Achievements app with everything (progress bars where it counts;
// secret ones stay hidden until you get them). Earning them works backwards too: things you already did count straight away.
// Settings → Gameplay → "Achievement pop-ups: On / Off" (they're still earned and listed when off).
const AST=()=>G.save.stats||(G.save.stats={});
function achRanks(min){return typeof chRankCount==='function'?chRankCount(min):0;}
function achCharms(f){return typeof CHARMS!=='undefined'?CHARMS.filter(c=>(!f||f(c))&&chHave(c)).length:0;}
function achTrophies(){return typeof tpBosses==='function'?tpBosses().filter(tpBeaten).length:0;}
function achPart(){const u=Math.max(1,G.save.unlocked|0);let p=0;try{p=hubPartOf(u-1);}catch(e){}return G.save.beaten?4:p;}
const ACH=[
 // story
 ['first','First Steps','Finish Chapter 1.','story',()=>(G.save.unlocked|0)>=2],
 ['part1','Threads of Ink','Finish Part 1.','story',()=>achPart()>=1],
 ['part2','Erased','Finish Part 2.','story',()=>achPart()>=2],
 ['part3','Ash and Ink','Finish Part 3.','story',()=>achPart()>=3],
 ['beaten','The Final Heroes','Finish the story.','story',()=>!!G.save.beaten],
 // ranks
 ['rankA','Good Form','Get an A rank.','rank',()=>achRanks('A')>=1],
 ['rankS','Flawless','Get an S rank.','rank',()=>achRanks('S')>=1],
 ['rankSS','Stick Story Rank','Get an SS rank.','rank',()=>achRanks('SS')>=1],
 ['rankP','Pacifist','Finish a chapter sparing everyone (P rank).','rank',()=>(typeof chPacCount==='function'?chPacCount():0)>=1],
 ['s10','Sharp','Get S or better on 10 chapters.','rank',()=>achRanks('S')>=10,()=>[achRanks('S'),10]],
 ['ss10','Untouchable','Get SS on 10 chapters.','rank',()=>achRanks('SS')>=10,()=>[achRanks('SS'),10]],
 ['ss25','Living Legend','Get SS on 25 chapters.','rank',()=>achRanks('SS')>=25,()=>[achRanks('SS'),25]],
 ['p5','Gentle Soul','Finish 5 chapters as a Pacifist.','rank',()=>(typeof chPacCount==='function'?chPacCount():0)>=5,()=>[chPacCount(),5]],
 // fighting
 ['ko100','Brawler','Knock out 100 enemies.','fight',()=>(G.save.koTotal|0)>=100,()=>[G.save.koTotal|0,100]],
 ['ko1000','One-Stick Army','Knock out 1,000 enemies.','fight',()=>(G.save.koTotal|0)>=1000,()=>[G.save.koTotal|0,1000]],
 ['combo25','Combo Artist','Land a 25-hit combo.','fight',()=>(AST().maxCombo|0)>=25,()=>[AST().maxCombo|0,25]],
 ['combo50','Ink Storm','Land a 50-hit combo.','fight',()=>(AST().maxCombo|0)>=50,()=>[AST().maxCombo|0,50]],
 ['parry1','Not Today','Parry an attack.','fight',()=>(AST().parries|0)>=1],
 ['parry100','Perfect Guard','Parry 100 attacks.','fight',()=>(AST().parries|0)>=100,()=>[AST().parries|0,100]],
 ['heal50','Patched Up','Heal 50 times.','fight',()=>(AST().heals|0)>=50,()=>[AST().heals|0,50]],
 ['clutch','Clutch','Beat a boss with 1 health left.','fight',()=>!!AST().clutch],
 // collecting
 ['charm1','Lucky Charm','Earn your first charm.','collect',()=>achCharms()>=1],
 ['charm10','Charm Collector','Earn 10 charms.','collect',()=>achCharms()>=10,()=>[achCharms(),10]],
 ['legend','Legendary','Earn a legendary charm.','collect',()=>achCharms(c=>c.strong)>=1],
 ['charmall','Every Charm','Earn every charm.','collect',()=>typeof CHARMS!=='undefined'&&achCharms()>=CHARMS.length,()=>[achCharms(),typeof CHARMS!=='undefined'?CHARMS.length:20]],
 ['weapon','Armed','Unlock a wardrobe weapon.','collect',()=>typeof WP!=='undefined'&&Object.keys(WP).some(wpUnlocked)],
 ['arsenal','Arsenal','Unlock every wardrobe weapon.','collect',()=>typeof WP!=='undefined'&&Object.keys(WP).every(wpUnlocked)],
 ['dressed','Dressed Up','Wear something from a wardrobe.','collect',()=>Object.values(G.save.wardrobe||{}).some(w=>w&&Object.values(w).some(v=>v&&v!=='bare'))],
 ['troph10','Trophy Hunter','Win 10 boss trophies.','collect',()=>achTrophies()>=10,()=>[achTrophies(),10]],
 ['trophall','Hall of Fame','Win every boss trophy.','collect',()=>typeof tpBosses==='function'&&achTrophies()>=tpBosses().length,()=>[achTrophies(),typeof tpBosses==='function'?tpBosses().length:51]],
 // home
 ['paint','Artist','Save a painting.','home',()=>(G.save.paintings||[]).length>=1],
 ['hang','Gallery Opening','Hang a painting on the wall.','home',()=>(G.save.hung||[]).length>=1],
 ['critic','Everyone\'s a Critic','Have someone talk about your painting.','home',()=>(G.save.hung||[]).some(h=>h.seen&&Object.keys(h.seen).length)],
 ['paint5','Prolific','Save 5 paintings.','home',()=>(G.save.paintings||[]).length>=5,()=>[(G.save.paintings||[]).length,5]],
 ['note','Dear Diary','Write something in Notepad.','home',()=>(G.save.notes||[]).some(n=>(n.text||'').trim().length>=10)],
 ['reply','Keeping in Touch','Reply to 10 messages.','home',()=>Object.keys(G.save.msgR||{}).length>=10,()=>[Object.keys(G.save.msgR||{}).length,10]],
 ['dash500','Runner','Score 500 in Ink Dash.','home',()=>(G.save.inkDash|0)>=500,()=>[G.save.inkDash|0,500]],
 ['dash2000','Marathon','Score 2,000 in Ink Dash.','home',()=>(G.save.inkDash|0)>=2000,()=>[G.save.inkDash|0,2000]],
 ['theater','Encore','Rewatch a cutscene in the Theater.','home',()=>(AST().theater|0)>=1],
 ['cafe','Regular','Order a drink at the Ink Café.','home',()=>(AST().drinks|0)>=1],
 ['bench','Take a Seat','Sit on the park bench.','home',()=>!!AST().bench],
 ['jukebox','DJ','Pick a song on the jukebox.','home',()=>G.save.jbox!=null],
 ['train','Practice Makes Perfect','Use the training room.','home',()=>!!AST().trained],
 // challenges
 ['rush','Gauntlet','Finish the Boss Rush.','challenge',()=>(G.save.rushDone|0)>=1],
 ['rushclean','Iron Will','Finish the Boss Rush without falling once.','challenge',()=>!!(G.save.rushBest&&G.save.rushBest.deaths===0)],
 ['rematch','Run It Back','Win a trophy rematch.','challenge',()=>((G.save.trophy||{}).wins|0)>=1],
 ['ngp','Again!','Start New Game+.','challenge',()=>(G.save.ngp|0)>=1],
 ['ngpdone','Plus Ultra','Finish New Game+.','challenge',()=>(G.save.ngpDone|0)>=1],
 // secrets
 ['owl','Night Owl','Use the PC after midnight (your time).','secret',()=>!!AST().owl,null,true],
 ['nofight','Pen Pal','Reply to every message you have.','secret',()=>{try{const th=pcMsgs();let n=0,r=0;for(const id in th)for(const m of th[id]){n++;if((G.save.msgR||{})[m.key]!=null)r++;}return n>=5&&r>=n;}catch(e){return false;}},null,true],
 ['hoarder','Hoarder','Fill the Gallery (24 paintings).','secret',()=>(G.save.paintings||[]).length>=24,null,true],
].map(a=>({id:a[0],name:a[1],desc:a[2],cat:a[3],check:a[4],prog:a[5]||null,hidden:!!a[6]}));
const ACH_CAT={story:['Story','#ffd28a'],rank:['Ranks','#c070ff'],fight:['Fighting','#ff6a5a'],collect:['Collecting','#58d8a0'],home:['Home','#7ac0ff'],challenge:['Challenges','#ffb347'],secret:['Secret','#aaa']};
function achGot(id){return !!(G.save.ach||{})[id];}
const ACHQ=[];
function achScan(quiet){const A=G.save.ach||(G.save.ach={});let changed=false;for(const a of ACH){if(A[a.id])continue;let ok=false;try{ok=!!a.check();}catch(e){}if(ok){A[a.id]=Date.now();changed=true;if(!quiet)ACHQ.push({a,t:0});}}if(changed)saveGame();}
function achPopOn(){return (G.save.set.achPop||'on')!=='off';}
// ---- counters the checks need ----
{const _ps=Player.prototype.parrySuccess;Player.prototype.parrySuccess=function(){if(this===G.player){AST().parries=(AST().parries|0)+1;}return _ps.apply(this,arguments);};}
{const _up=Player.prototype.update;Player.prototype.update=function(){const h0=this.healT|0;const r=_up.apply(this,arguments);if(this===G.player){if(!h0&&this.healT>0)AST().heals=(AST().heals|0)+1;if(G.combo&&G.combo.n>(AST().maxCombo|0))AST().maxCombo=G.combo.n;}return r;};}
{const _cd=chapterDone;chapterDone=function(ci){const i=ci==null?G.chIdx:ci;try{const p=G.player;if(G.boss&&G.boss.dead&&p&&p.hp===1)AST().clutch=1;if(G.save.ngpOn&&i===NCH-1&&!G.rush)G.save.ngpDone=(G.save.ngpDone|0)+1;}catch(e){}return _cd.apply(this,arguments);};}
{const _br=typeof brWin==='function'?brWin:null;if(_br){brWin=function(){try{const p=G.player;if(p&&p.hp===1)AST().clutch=1;}catch(e){}return _br.apply(this,arguments);};}}
{const _tp=typeof thPlay==='function'?thPlay:null;if(_tp){thPlay=function(){AST().theater=(AST().theater|0)+1;return _tp.apply(this,arguments);};}}
{const _uh=updHub;updHub=function(){const h=G.hub;const d0=h&&h.drink,s0=h&&h.sit;const r=_uh.apply(this,arguments);
  if(h){if(h.drink&&h.drink!==d0)AST().drinks=(AST().drinks|0)+1;if(h.sit&&!s0&&h.room==='town')AST().bench=1;if(h.pc&&!AST().owl){const hr=new Date().getHours();if(hr<4)AST().owl=1;}}return r;};}
{const _ts=typeof trStart==='function'?trStart:null;if(_ts){trStart=function(){AST().trained=1;return _ts.apply(this,arguments);};}}
// ---- scan regularly; earn quietly the first time (things done before this update) ----
let ACH_INIT=false;
{const _u=update;update=function(){const r=_u.apply(this,arguments);try{if(G.save){if(!ACH_INIT){ACH_INIT=true;achScan(true);}else if(G.t%45===0&&G.state!=='splash')achScan(false);}}catch(e){}
  if(ACHQ.length){const q=ACHQ[0];q.t++;if(q.t===1&&achPopOn()){try{achChime();}catch(e){}}if(q.t>260||!achPopOn())ACHQ.shift();}return r;};}
function achChime(){const c=AU.c;if(!c)return;const t=c.currentTime;[[784,0],[1047,0.09],[1319,0.18]].forEach(([f,d])=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(0.16*AU.vol.sfx,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+d+0.6);o.connect(g);g.connect(AU.m);o.start(t+d);o.stop(t+d+0.7);});}
function achIcon(a,x,y,r,got){const col=got?ACH_CAT[a.cat][1]:'#3a3a44';ctx.save();ctx.translate(x,y);ctx.fillStyle=got?'#1a1620':'#121216';ctx.beginPath();for(let i=0;i<6;i++){const an=i*TAU/6-Math.PI/2;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r);}ctx.closePath();ctx.fill();
 ctx.strokeStyle=col;ctx.lineWidth=r*0.12;ctx.stroke();ctx.fillStyle=col;ctx.font=`900 ${r*0.9}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(got||!a.hidden?({story:'★',rank:'S',fight:'✊',collect:'◆',home:'⌂',challenge:'⚑',secret:'?'})[a.cat]:'?',0,r*0.05);ctx.restore();}
{const _d=draw;draw=function(){_d.apply(this,arguments);if(!ACHQ.length||!achPopOn())return;const q=ACHQ[0],a=q.a;ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const k=q.t<20?q.t/20:q.t>230?(260-q.t)/30:1,e=1-Math.pow(1-clamp(k,0,1),3);const w=380,h=78,x=W-w-24+(1-e)*(w+40),y=H-h-60;
  ctx.globalAlpha=clamp(k,0,1);ctx.fillStyle='rgba(14,12,20,0.94)';ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,14):ctx.rect(x,y,w,h);ctx.fill();ctx.strokeStyle=ACH_CAT[a.cat][1];ctx.lineWidth=2;ctx.stroke();
  achIcon(a,x+42,y+h/2,24,true);text('ACHIEVEMENT UNLOCKED',x+80,y+22,11,ACH_CAT[a.cat][1],'left',FONT,'900');text(a.name,x+80,y+44,20,'#fff','left',FONT,'900');text(a.desc,x+80,y+64,12,'#aaa','left',FONT,'700');
  if(q.t<40){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-q.t/40)*0.5;ctx.fillStyle=ACH_CAT[a.cat][1];ctx.fillRect(x,y,w,h);}ctx.restore();};}
// ---- PC app ----
function pcDrawAch(X,Y,Wd,Hd){const P=PC.ach||(PC.ach={cat:null,scroll:0});const L=ACH.filter(a=>!P.cat||a.cat===P.cat);const got=ACH.filter(a=>achGot(a.id)).length;
 pcRect(X,Y,Wd,Hd,'#15141c');pcText('ACHIEVEMENTS',X+24,Y+30,22,'#ffd28a','left','800');pcText(got+' / '+ACH.length+' unlocked',X+220,Y+31,14,'#bbb','left','600');
 pcRect(X+Wd-324,Y+22,300,12,'#2a2a34');pcRect(X+Wd-324,Y+22,300*got/ACH.length,12,'#ffd28a');
 let bx=X+20;for(const c of [null,...Object.keys(ACH_CAT)]){const lab=c?ACH_CAT[c][0]:'All';ctx.font='600 13px '+PCF;const w=ctx.measureText(lab).width+24;const on=P.cat===c,hv=pcBtn(bx,Y+52,w,28,()=>{P.cat=c;P.scroll=0;});
  ctx.fillStyle=on?(c?ACH_CAT[c][1]:'#ffd28a'):hv?'#2e2e3a':'#22222c';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,Y+52,w,28,14):ctx.rect(bx,Y+52,w,28);ctx.fill();pcText(lab,bx+w/2,Y+66,13,on?'#111':'#ddd','center','600');bx+=w+8;}
 const cols=2,rh=74,cw=(Wd-60)/cols,rows=Math.floor((Hd-100)/rh),per=rows*cols,maxS=Math.max(0,Math.ceil(L.length/cols)-rows);
 if(PC.wheel&&pcHover(X,Y,Wd,Hd)){P.scroll=clamp(P.scroll+PC.wheel,0,maxS);PC.wheel=0;}
 L.slice(P.scroll*cols,P.scroll*cols+per).forEach((a,j)=>{const c=j%cols,r=Math.floor(j/cols),x=X+20+c*(cw+20),y=Y+92+r*rh,g=achGot(a.id),hid=a.hidden&&!g;
  pcRect(x,y,cw,rh-8,g?'#1f1c28':'#191920');achIcon(a,x+34,y+(rh-8)/2,22,g);
  pcText(hid?'Secret achievement':a.name,x+66,y+20,15,g?'#fff':'#888','left','700');pcText(hid?'Keep playing to find it.':a.desc,x+66,y+40,12,g?'#bbb':'#666','left','400');
  if(g){const d=new Date(G.save.ach[a.id]);pcText(d.toLocaleDateString(),x+cw-12,y+20,11,ACH_CAT[a.cat][1],'right','600');}
  else if(a.prog&&!hid){let pr=[0,1];try{pr=a.prog();}catch(e){}const f=clamp(pr[0]/pr[1],0,1);pcRect(x+66,y+52,cw-150,6,'#2a2a34');pcRect(x+66,y+52,(cw-150)*f,6,ACH_CAT[a.cat][1]);pcText(Math.min(pr[0],pr[1])+' / '+pr[1],x+cw-12,y+55,11,'#888','right','600');}});
 if(maxS>0){pcButton(X+Wd-38,Y+92,26,24,'▲',()=>{P.scroll=Math.max(0,P.scroll-rows+1);});pcButton(X+Wd-38,Y+Hd-34,26,24,'▼',()=>{P.scroll=Math.min(maxS,P.scroll+rows-1);});}}
PC_APPS0.splice(PC_APPS0.findIndex(a=>a[0]==='dash'),0,['ach','Achievements']);
{const _pi=pcIcon;pcIcon=function(kind,x,y,s){if(kind!=='ach')return _pi.apply(this,arguments);ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);
  ctx.fillStyle='#ffd21a';ctx.beginPath();ctx.moveTo(10,8);ctx.lineTo(38,8);ctx.lineTo(36,22);ctx.quadraticCurveTo(24,34,12,22);ctx.closePath();ctx.fill();stroke('#a8780a',2);ctx.stroke();
  ctx.fillStyle='#d4a017';ctx.fillRect(21,28,6,8);ctx.fillRect(14,36,20,6);stroke('#ffd21a',3);ctx.beginPath();ctx.arc(10,15,6,Math.PI*0.5,Math.PI*1.5);ctx.stroke();ctx.beginPath();ctx.arc(38,15,6,-Math.PI*0.5,Math.PI*0.5);ctx.stroke();ctx.restore();};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.achPop=(s.achPop||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Achievement pop-ups',label:'Achievement pop-ups: '+N[s.achPop||'on'],value:N[s.achPop||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Achievement pop-ups']='On: a banner and chime when you earn an achievement. Off: no banner (you still earn them; see the Achievements app on the PC).';
  return out;};}
