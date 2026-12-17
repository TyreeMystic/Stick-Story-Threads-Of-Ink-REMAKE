// ===================== v34.8: TROPHY SHELF + REMATCHES =====================
// A glass trophy cabinet at the end of the hall (Blue's hideout hall in Part 4). Every boss you beat puts a little statue
// of them on it; its base is bronze, silver or gold by your best rank in that fight's chapter (gold for S / SS).
// Walk up and look: pick any trophy to see where you fought them, your ranks and best rematch time, and REMATCH them —
// straight into the arena. Rematches don't change the story or your ranks; they keep a best time.
// Settings → Gameplay → "Trophy shelf: On / Off".
function tpOn(){return (G.save.set.trophies||'on')!=='off';}
function tpBosses(){const m=new Map();for(const i of brList()){const b=CHAPTERS[i].boss;if(!m.has(b))m.set(b,[]);m.get(b).push(i);}return [...m.entries()].map(([id,chs])=>({id,chs}));}
function tpBeaten(t){return t.chs.some(i=>chDoneCh(i));}
function tpBest(t){let best=null;for(const i of t.chs){const r=chRankOf(i);if(r&&r!=='P'&&(!best||RANKS.indexOf(r)>RANKS.indexOf(best)))best=r;}return best;}
function tpMetal(t){const r=tpBest(t);return r==='S'||r==='SS'?'gold':r==='A'?'silver':'bronze';}
const TP_MET={gold:['#ffd21a','#a8780a'],silver:['#e6ecf4','#8a96a8'],bronze:['#d08a4a','#7a4a1e']};
function tpCol(id){const C=(CHARS[id]||CAST[id]||{});return C.color||'#444';}
function tpStatue(t,x,y,s,lit){const [m1,m2]=TP_MET[tpMetal(t)];ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 // base
 ctx.fillStyle=m2;ctx.fillRect(-14,-8,28,8);ctx.fillStyle=m1;ctx.fillRect(-11,-13,22,6);
 // statue: a little stick figure of the boss, in their colour, in a fighting pose
 const col=tpCol(t.id);const dark=(()=>{const c=col.replace('#','');if(c.length<6)return true;const r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);return r*0.3+g*0.59+b*0.11<70;})();ctx.lineCap='round';
 const h=hash(t.id.length*13+t.id.charCodeAt(0));const big=['colossus','echoking','legion','tide','motherS','choir','oblivion'].includes(t.id);const k=big?1.25:1;
 const fig=()=>{ctx.beginPath();ctx.arc(0,-40*k,5.5*k,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-34*k);ctx.lineTo(0,-22*k);ctx.moveTo(0,-22*k);ctx.lineTo(-6,-13);ctx.moveTo(0,-22*k);ctx.lineTo(6,-13);ctx.moveTo(0,-30*k);ctx.lineTo(-9,-36*k+h*8);ctx.moveTo(0,-30*k);ctx.lineTo(9,-26*k-h*10);ctx.stroke();};
 if(dark){ctx.strokeStyle='rgba(255,255,255,0.55)';ctx.lineWidth=5;fig();}ctx.strokeStyle=col;ctx.lineWidth=3;fig();
 if(lit){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.35;ctx.fillStyle=m1;ctx.beginPath();ctx.arc(0,-24,20,0,TAU);ctx.fill();ctx.restore();}
 ctx.restore();}
function tpLocked(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#2a2a30';ctx.fillRect(-14,-8,28,8);ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(-11,-13,22,6);
 ctx.fillStyle='rgba(255,255,255,0.18)';ctx.font=`900 16px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,-28);ctx.restore();}
// ---- the cabinet, at the end of the hall ----
function tpRoomKey(){const h=G.hub;return h&&hubPartOf(h.next|0)===3?'b_hall':'hall';}
{const _hr=hubRoom;hubRoom=function(){let R=_hr.apply(this,arguments);const h=G.hub;if(!R||!h||!R.doors||h.room!==tpRoomKey())return R;const has=R.doors.find(d=>d.trophy);
  if(tpOn()&&!has){const mx=Math.max(...R.doors.filter(d=>!d.trophy).map(d=>d.x));const x=mx+(R.doors.some(d=>d.rush&&d.x===mx)?260:230);R.w=Math.max(R.w||1280,x+260);R.doors.push({x,trophy:true,kind:'trophy',to:'__trophy',label:'Trophies'});}
  else if(!tpOn()&&has)R.doors.splice(R.doors.indexOf(has),1);return R;};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(!d.trophy)return _dd.apply(this,arguments);const x=d.x,t=G.t;ctx.save();
  const L=tpBosses(),CW=190,CH=250,x0=x-CW/2,y0=base-CH;
  // cabinet: dark wood frame, glass front, 4 shelves
  ctx.fillStyle='#2a1a10';ctx.fillRect(x0-10,y0-18,CW+20,CH+18);ctx.fillStyle='#1a120c';ctx.fillRect(x0,y0,CW,CH-12);
  const g=ctx.createLinearGradient(0,y0,0,base);g.addColorStop(0,'rgba(255,230,170,0.18)');g.addColorStop(1,'rgba(255,230,170,0.04)');ctx.fillStyle=g;ctx.fillRect(x0,y0,CW,CH-12);
  const rows=4,per=Math.ceil(Math.min(L.length,52)/rows);let k=0;
  for(let r=0;r<rows;r++){const sy=y0+(r+1)*((CH-12)/rows);ctx.fillStyle='#4a2e1a';ctx.fillRect(x0,sy-5,CW,5);
   for(let c=0;c<per&&k<L.length;c++,k++){const tx=x0+8+(c+0.5)*((CW-16)/per),tr=L[k];if(tpBeaten(tr))tpStatue(tr,tx,sy-5,0.42,false);else tpLocked(tx,sy-5,0.42);}}
  // glass glare + frame
  ctx.save();ctx.globalAlpha=0.12;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x0+20,y0);ctx.lineTo(x0+60,y0);ctx.lineTo(x0+10,base-12);ctx.lineTo(x0,base-12);ctx.lineTo(x0,y0+30);ctx.fill();ctx.restore();
  stroke('#16110c',4);ctx.strokeRect(x0-10,y0-18,CW+20,CH+18);ctx.strokeRect(x0,y0,CW,CH-12);line(x,y0,x,base-12);
  ctx.fillStyle='#d4a017';ctx.fillRect(x-56,y0-34,112,22);stroke('#16110c',2);ctx.strokeRect(x-56,y0-34,112,22);const n=L.filter(tpBeaten).length;text('TROPHIES '+n+'/'+L.length,x,y0-23,12,'#2a1a10','center',FONT,'900');
  if(near){ctx.globalAlpha=0.5+0.3*Math.sin(t*0.2);ctx.fillStyle='#fff';circ(x,y0-48,6,true);}ctx.restore();};}
// ---- looking at the shelf ----
const TP_COLS=9,TP_ROWS=4;
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.tp){const P=h.tp;P.t++;G.t++;const L=tpBosses(),n=L.length;
   if(P.pick!=null){const tr=L[P.sel],m=tr.chs.length+1;if(pressed('left')||pressed('up'))P.pick=(P.pick-1+m)%m;if(pressed('right')||pressed('down'))P.pick=(P.pick+1)%m;
    const ck=takeClick();if(ck&&P.hits){const hi=P.hits.find(r=>ck.x>=r.x&&ck.x<=r.x+r.w&&ck.y>=r.y&&ck.y<=r.y+r.h);if(hi){if(hi.close){h.tp=null;return;}if(hi.pick!=null){P.pick=hi.pick;tpGo(tr,P.pick);return;}}}
    if(pressed('confirm')||pressed('attack')){tpGo(tr,P.pick);return;}if(pressed('back')||pressed('pause')||pressed('jump'))P.pick=null;return;}
   if(pressed('left'))P.sel=(P.sel-1+n)%n;if(pressed('right'))P.sel=(P.sel+1)%n;if(pressed('up'))P.sel=Math.max(0,P.sel-TP_COLS);if(pressed('down'))P.sel=Math.min(n-1,P.sel+TP_COLS);
   const ck=takeClick();if(ck&&P.hits){const hi=P.hits.find(r=>ck.x>=r.x&&ck.x<=r.x+r.w&&ck.y>=r.y&&ck.y<=r.y+r.h);if(hi){if(hi.close){h.tp=null;return;}if(hi.page!=null){P.sel=clamp(P.sel+hi.page*TP_COLS*TP_ROWS,0,n-1);return;}if(hi.pick!=null){P.pick=hi.pick;tpGo(L[P.sel],P.pick);return;}if(hi.i!=null){if(P.sel===hi.i&&tpBeaten(L[hi.i]))P.pick=0;else P.sel=hi.i;SFX.blip();return;}}}
   // A (jump) or Attack: straight into the latest fight with them; Enter: pick which fight
   if((pressed('jump')||pressed('attack'))&&tpBeaten(L[P.sel])){const tr=L[P.sel];let j=-1;for(let q=tr.chs.length-1;q>=0;q--)if(chDoneCh(tr.chs[q])){j=q;break;}if(j>=0){tpGo(tr,j);return;}}
   if(pressed('confirm')&&tpBeaten(L[P.sel])){P.pick=0;SFX.select();}
   if(pressed('back')||pressed('pause')){h.tp=null;SFX.blip();}return;}
  if(h&&tpOn()&&!h.say&&!h.menu&&!h.pc&&!h.charm&&!h.rushMenu&&!(h.fade>0)){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.trophy&&(pressed('up')||pressed('confirm')||pressed('attack'))){h.tp={sel:0,t:0,pick:null};SFX.select();return;}}
  return _uh.apply(this,arguments);};}
function tpGo(tr,pick){const h=G.hub;if(pick>=tr.chs.length){h.tp.pick=null;return;}const i=tr.chs[pick];if(!chDoneCh(i)){SFX.blip();return;}
 h.tp=null;G.rush={list:[i],k:0,t:0,deaths:0,splits:[],hp:null,ink:null,ret:h.next};G.hub=null;G.fade={t:0,dur:50,mid:brLoad};SFX.select();}
{const _dh=drawHub;drawHub=function(){const r=_dh.apply(this,arguments);const h=G.hub;if(h&&h.tp){ctx.save();ctx.setTransform(1,0,0,1,0,0);tpDraw(h.tp);ctx.restore();}return r;};}
function tpDraw(P){const L=tpBosses(),k=Math.min(1,P.t/12);ctx.save();ctx.globalAlpha=k;ctx.fillStyle='rgba(12,8,4,0.9)';ctx.fillRect(0,0,W,H);
 const g=ctx.createRadialGradient(W/2,H*0.4,20,W/2,H*0.4,W*0.6);g.addColorStop(0,'rgba(255,200,90,0.16)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 text('TROPHIES',W/2,52,40,'#ffd28a','center',FONT,'900');const n=L.filter(tpBeaten).length;text(n+' of '+L.length+' bosses beaten',W/2,88,16,'#b8a080','center',FONT,'700');
 P.hits=[];const per=TP_COLS*TP_ROWS,page=Math.floor(P.sel/per),pages=Math.ceil(L.length/per);
 const gx=70,gy=130,cw=74,chh=96;
 for(let j=0;j<per;j++){const i=page*per+j;if(i>=L.length)break;const c=j%TP_COLS,r=Math.floor(j/TP_COLS),x=gx+c*cw+cw/2,y=gy+r*chh+chh-14,tr=L[i],b=tpBeaten(tr);
  ctx.fillStyle=i===P.sel?'rgba(255,210,120,0.18)':'rgba(255,255,255,0.04)';ctx.fillRect(x-cw/2+4,gy+r*chh+4,cw-8,chh-8);if(i===P.sel){stroke('#ffd28a',2);ctx.strokeRect(x-cw/2+4,gy+r*chh+4,cw-8,chh-8);}
  if(b)tpStatue(tr,x,y,1.05,i===P.sel);else tpLocked(x,y,1.05);P.hits.push({x:x-cw/2+4,y:gy+r*chh+4,w:cw-8,h:chh-8,i});}
 if(pages>1){text('Page '+(page+1)+' / '+pages,gx+TP_COLS*cw/2,gy+TP_ROWS*chh+22,14,'#b8a080','center',FONT,'800');
  for(const [dx,lab,pg] of [[-150,'◀',-1],[150,'▶',1]]){const bx=gx+TP_COLS*cw/2+dx-18,by=gy+TP_ROWS*chh+8;text(lab,bx+18,by+14,20,'#ffd28a','center',FONT,'900');P.hits.push({x:bx,y:by,w:36,h:28,page:pg});}}
 // details
 const tr=L[P.sel],b=tpBeaten(tr),dx=gx+TP_COLS*cw+40,dw=W-dx-50;ctx.fillStyle='rgba(30,20,12,0.9)';ctx.fillRect(dx,120,dw,H-190);stroke('rgba(212,180,106,0.5)',2);ctx.strokeRect(dx,120,dw,H-190);
 if(b){tpStatue(tr,dx+dw/2,300,2.6,true);text(brBossName(tr.chs[0]),dx+dw/2,340,24,'#fff0c8','center',FONT,'900');
  const best=tpBest(tr);text((tpMetal(tr)).toUpperCase()+(best?'  ·  best rank '+best:''),dx+dw/2,370,14,TP_MET[tpMetal(tr)][0],'center',FONT,'900');
  const bt=(G.save.trophy||{})[tr.id];text(bt?'Best rematch: '+brFmt(bt):'No rematch yet',dx+dw/2,394,13,'#b8a080','center',FONT,'700');
  text(P.pick==null?'['+keyName('jump')+'/'+keyName('attack')+'] Fight  ['+keyName('confirm')+'] Pick a fight':'Pick a fight:',dx+dw/2,428,15,'#ffd28a','center',FONT,'900');
  const items=tr.chs.map(i=>({lab:'Chapter '+dispCh(i+1)+'  '+(chRankOf(i)?'('+chRankOf(i)+')':''),ok:chDoneCh(i)})).concat([{lab:'Back',ok:true}]);
  items.forEach((it,j)=>{const y=452+j*36;if(y>H-90)return;const on=P.pick===j;ctx.fillStyle=on?'rgba(255,210,120,0.25)':'rgba(255,255,255,0.05)';ctx.fillRect(dx+20,y,dw-40,30);if(on){stroke('#ffd28a',2);ctx.strokeRect(dx+20,y,dw-40,30);}
   text(it.lab,dx+dw/2,y+15,14,it.ok?'#fff':'#666','center',FONT,'800');P.hits.push({x:dx+20,y,w:dw-40,h:30,pick:j});});}
 else{tpLocked(dx+dw/2,300,2.6);text('???',dx+dw/2,340,24,'#777','center',FONT,'900');text('Beat this boss in the story to win its trophy.',dx+dw/2,380,13,'#9a8a70','center',FONT,'700');}
 text(keyName('back')+' to close',W-60,H-30,13,'#9a8a70','right',FONT,'700');const cl={x:W-70,y:22,w:44,h:44};P.hits.push(Object.assign({close:true},cl));text('✕',cl.x+22,cl.y+22,24,'#b8a080','center',FONT,'900');
 ctx.restore();}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.trophies=(s.trophies||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Trophy shelf',label:'Trophy shelf: '+N[s.trophies||'on'],value:N[s.trophies||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Trophy shelf']='On: a trophy cabinet at the end of the hall; every boss you beat gets a statue, and you can rematch them. Off: no cabinet.';
  return out;};}
