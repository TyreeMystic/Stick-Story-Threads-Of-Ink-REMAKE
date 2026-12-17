// ===================== v34.5: NEW GAME+ and the THEATER (cutscene gallery) =====================
// NEW GAME+: once you've beaten the game, the title screen offers "New Game+ ★N". Replay the whole story keeping everything
// (charms, weapons, wardrobe, paintings, notes, ranks). Enemies and bosses are tougher: +50% health per NG+ level (max +150%),
// and bosses hit 1 harder. Ranks you earn in NG+ are kept separately with a star. Finishing the story ends the NG+ run.
// Settings → Gameplay → "New Game+ enemies: Harder / Normal".
// THEATER: a PC app that replays every cutscene you've seen, chapter by chapter.
function ngOn(){return !!G.save.ngpOn&&(G.save.set.ngHard||'on')!=='off';}
function ngLvl(){return Math.max(1,G.save.ngp|0);}
function ngMult(){return 1+0.5*Math.min(3,ngLvl());}
{const _ti=titleItems;titleItems=function(){const it=_ti.apply(this,arguments);const s=G.save;if(!s.beaten||s.ngpOn)return it;
  const k=Math.max(0,it.findIndex(x=>/^New Game/.test(x.label)));
  it.splice(k+1,0,{label:'New Game+  '+'★'.repeat(Math.min(5,(s.ngp|0)+1)),act:()=>{s.ngp=(s.ngp|0)+1;s.ngpOn=true;s.hubNext=null;G.goHomeNext=null;saveGame();toast('NEW GAME+ '+'★'.repeat(Math.min(5,s.ngp))+' — enemies are tougher','#ffd21a');startChapter(0);}});return it;};}
// tougher enemies + bosses
{const _me=makeEnemy;makeEnemy=function(){const e=_me.apply(this,arguments);if(e&&ngOn()){const m=ngMult();e.hp=Math.ceil(e.hp*m);e.maxHp=Math.ceil((e.maxHp||e.hp)*m);}return e;};}
{const _mb=makeBoss;makeBoss=function(){const b=_mb.apply(this,arguments);if(b&&ngOn()&&b.hp){const m=ngMult();b.hp=Math.ceil(b.hp*m);b.maxHp=Math.ceil((b.maxHp||b.hp/m)*m);}return b;};}
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d){if(ngOn()&&this===G.player&&G.bossStarted&&G.boss&&!G.boss.dead&&d>0&&!G.rush)arguments[0]=d+1;return _h.apply(this,arguments);};}
// NG+ ranks (with a star) + the run ends when the story does
{const _cd=chapterDone;chapterDone=function(ci){if(G.rush)return _cd.apply(this,arguments);const i=ci==null?G.chIdx:ci;
  if(ngOn()){try{const R=calcRank().R;const S2=G.save.ngRanks||(G.save.ngRanks={});if(rankBetter(R,S2[i]))S2[i]=R;}catch(e){}}
  if(G.save.ngpOn&&i===NCH-1){G.save.ngpOn=false;saveGame();setTimeout(()=>toast('New Game+ '+'★'.repeat(Math.min(5,ngLvl()))+' complete!','#ffd21a'),1500);}
  return _cd.apply(this,arguments);};}
// a small NG+ tag on screen while playing
{const _d=draw;draw=function(){_d.apply(this,arguments);if(G.save.ngpOn&&(G.state==='play'||G.state==='pause'||G.state==='hub')){ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const s='NG+ '+'★'.repeat(Math.min(5,ngLvl()));ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(W-150,H-36,134,26);text(s,W-83,H-22,14,ngOn()?'#ffd21a':'#999','center',FONT,'900');ctx.restore();}};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();if(!G.save.beaten)return out;const N={on:'Harder',off:'Normal'};
  const cyc=()=>{s.ngHard=(s.ngHard||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'New Game+ enemies',label:'New Game+ enemies: '+N[s.ngHard||'on'],value:N[s.ngHard||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['New Game+ enemies']='Harder: in New Game+ enemies and bosses have more health and bosses hit 1 harder. Normal: New Game+ plays like the first run.';
  return out;};}
// ===================== THEATER =====================
{const _rc=runCut;runCut=function(name){try{if(name&&S[name]&&!/^__/.test(name)){const v=G.save.seenCuts||(G.save.seenCuts={});if(!v[name]){v[name]=1;}}}catch(e){}return _rc.apply(this,arguments);};}
function thList(){const v=G.save.seenCuts||{};const done=new Set(typeof pcDone==='function'?pcDone():[]);const out=[];
 const idx=[];for(let i=0;i<CHAPTERS.length;i++)if(CH_CUTS[i])idx.push(i);idx.sort((a,b)=>dispCh(a+1)-dispCh(b+1));
 for(const i of idx){const c=CH_CUTS[i];const parts=[];[['Opening',c[0]],['Before the boss',c[1]],['Ending',c[2]]].forEach(([nm,k])=>{if(k&&Array.isArray(S[k])&&S[k].length&&(v[k]||done.has(i)))parts.push({nm,k});});
  if(parts.length)out.push({i,parts});}
 return out;}
function thPlay(k){const h=G.hub;if(!h)return;pcSaveNote&&pcSaveNote();h.pc=null;PC.app=null;const keepRoom=h.room,keepX=h.x;SFX.select();
 G.fade={t:0,dur:40,mid:()=>{runCut(k,()=>{G.state='hub';G.hub=h;h.room=keepRoom;h.x=keepX;AU.play('s_calm');pcOpen();h.pc.boot=0;PC.app='theater';});}};}
function pcDrawTheater(X,Y,Wd,Hd){const L=thList(),T=PC.th||(PC.th={sel:0,scroll:0});pcRect(X,Y,Wd,Hd,'#111318');
 pcText('THEATER',X+24,Y+30,22,'#ffd28a','left','800');pcText('Every cutscene you\'ve seen. Click one to watch it.',X+150,Y+31,13,'#9aa','left');
 if(!L.length){pcText('Nothing to watch yet.',X+Wd/2,Y+Hd/2,18,'#777','center','700');return;}
 const rows=Math.floor((Hd-70)/64);if(PC.wheel&&pcHover(X,Y,Wd,Hd)){T.scroll=clamp(T.scroll+PC.wheel,0,Math.max(0,L.length-rows));PC.wheel=0;}
 for(let r=0;r<rows&&r+T.scroll<L.length;r++){const e=L[r+T.scroll],y=Y+60+r*64,ch=CHAPTERS[e.i];
  pcRect(X+16,y,Wd-60,56,'#1c1f28');const th=ch.theme;const hue=Math.floor(hash((th||'x').length*7+(th||'').charCodeAt(0))*360);ctx.fillStyle=`hsl(${hue},45%,30%)`;ctx.fillRect(X+16,y,8,56);
  pcText('Ch. '+dispCh(e.i+1),X+40,y+18,12,'#9aa','left','700');pcText(ch.name,X+40,y+38,16,'#fff','left','700');
  e.parts.forEach((p,j)=>{const bx=X+Wd-60-(e.parts.length-j)*170,hv=pcBtn(bx,y+10,160,36,()=>thPlay(p.k));ctx.fillStyle=hv?'#ffd28a':'#2a2e3a';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,y+10,160,36,18):ctx.rect(bx,y+10,160,36);ctx.fill();
   ctx.fillStyle=hv?'#111':'#ffd28a';ctx.beginPath();ctx.moveTo(bx+18,y+20);ctx.lineTo(bx+30,y+28);ctx.lineTo(bx+18,y+36);ctx.fill();pcText(p.nm,bx+40,y+29,14,hv?'#111':'#eee','left','700');});}
 if(L.length>rows){pcButton(X+Wd-38,Y+60,26,24,'▲',()=>{T.scroll=Math.max(0,T.scroll-rows+1);});pcButton(X+Wd-38,Y+Hd-34,26,24,'▼',()=>{T.scroll=Math.min(L.length-rows,T.scroll+rows-1);});}}
// add Theater to the PC
PC_APPS0.splice(PC_APPS0.findIndex(a=>a[0]==='dash'),0,['theater','Theater']);
{const _pi=pcIcon;pcIcon=function(kind,x,y,s){if(kind!=='theater')return _pi.apply(this,arguments);ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);
  ctx.fillStyle='#8a1a2a';ctx.fillRect(2,8,44,32);ctx.fillStyle='#111';ctx.fillRect(7,13,34,22);ctx.fillStyle='#ffd28a';ctx.beginPath();ctx.moveTo(19,17);ctx.lineTo(31,24);ctx.lineTo(19,31);ctx.fill();
  ctx.fillStyle='#f4f0e4';for(let i=0;i<5;i++){ctx.fillRect(4+i*9,9,4,3);ctx.fillRect(4+i*9,36,4,3);}ctx.restore();};}
