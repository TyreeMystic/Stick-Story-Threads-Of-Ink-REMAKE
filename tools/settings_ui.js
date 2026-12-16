// ===================== SETTINGS: one screen, tabs along the top, options on the left, details on the right =====================
const SETUI={tab:0,sel:-1,scroll:0,t:0,rects:[],tabRects:[],back:null};
const SET_TABS=[
 {id:'AUDIO',name:'Audio',icon:'♪'},
 {id:'DISPLAY',name:'Display',icon:'▣'},
 {id:'GRAPHICS',name:'Graphics',icon:'✦'},
 {id:'GAMEPLAY',name:'Gameplay',icon:'➤'},
 {id:'SYSTEM',name:'System',icon:'⚙'}];
const SET_TIPS={'Music':'How loud the music is.','Sound effects':'How loud hits, jumps and everything else are.','Max FPS':'Caps the frame rate. Unlimited is smoothest.',
 'Show FPS':'Shows frames per second in the corner.','Fullscreen':'Fill the whole screen. Also F11 or Alt+Enter.','Pixel mode':'Chunky retro pixels.','Film grain & vignette':'A filmic grain and dark edges.',
 'Art style':'How the characters are drawn.','HUD style':'How the health and power display looks.','Game feel':'Normal, Floaty (slow drifty jumps) or Heavy (snappy, Hollow Knight style).',
 'Attack step forward':'The little step your first hits take forward.','Running attack slide':'How far you slide when you attack while running.','Attack push-back':'How far enemies get pushed when you hit them.',
 'Screen shake':'How much the screen shakes on big hits.','Power select':'Tap to switch powers, or hold to open the power wheel.','Hints':'Little reminders that pop up while you play.',
 'Export save':'Copies your save and downloads it as StickStory-save.txt.','Import save':'Loads a save from a file or from your clipboard. Replaces the saves here.',
 'Controls…':'See and change every key and controller button.','Reset save data…':'Deletes all progress. You will be asked first.'};
function setRows(){const tab=SET_TABS[SETUI.tab].id;
 if(tab==='GRAPHICS'){const g=GFX();return GFX_ROWS.filter(r=>r[0]!=='#'||true).map(r=>{if(r[0]==='#')return {head:r[1]};const key=r[0],num=!Array.isArray(r[2]);
   return {name:r[1],key,num,min:num?r[2].min:0,max:num?r[2].max:0,v:num?+g[key]:0,value:num?String(g[key]):r[2][gfxVal(key)][1],adj:d=>gfxStep(key,d),act:()=>gfxStep(key,1),tip:GFX_TIPS[key]||''};});}
 const all=settingsItems().filter(x=>x.label!=='Back'&&x.name!=='Graphics…'&&x.name!=='Updates');
 const sys=new Set(['Export save','Import save','Controls…','Reset save data…']);
 return all.filter(x=>tab==='SYSTEM'?(sys.has(x.name||x.label)||(!x.group&&!['AUDIO','DISPLAY','GAMEPLAY'].includes(x.group))):x.group===tab&&!sys.has(x.name||x.label))
  .map(x=>{const nm=x.name||String(x.label).split(':')[0];const pct=/^\d+%$/.test(String(x.value||''));return Object.assign({},x,{name:nm,num:pct,v:pct?parseInt(x.value):0,min:0,max:100,tip:SET_TIPS[nm]||'',button:!x.adj});});}
function setFirst(rows){return rows.findIndex(r=>!r.head);}
function setMove(rows,s,d){const n=rows.length;let k=s;for(let i=0;i<n;i++){k+=d;if(k<0)return -1;if(k>=n)return s;if(!rows[k].head)return k;}return s;}
function setOpenTab(i){SETUI.tab=(i+SET_TABS.length)%SET_TABS.length;SETUI.sel=-1;SETUI.scroll=0;SFX.blip&&SFX.blip();}
function setBack(){G.state=G.from||'title';G.menuSel=0;SFX.blip&&SFX.blip();}
function updSettings2(){SETUI.t++;const rows=setRows();
 if(pressed('cycle'))return setOpenTab(SETUI.tab+1);if(pressed('heal'))return setOpenTab(SETUI.tab-1);
 if(SETUI.sel===-1){if(pressed('left'))return setOpenTab(SETUI.tab-1);if(pressed('right'))return setOpenTab(SETUI.tab+1);if(pressed('down')||pressed('confirm')){SETUI.sel=setFirst(rows);SFX.blip&&SFX.blip();}}
 else{const r=rows[SETUI.sel];if(!r||r.head)SETUI.sel=setFirst(rows);
  if(pressed('up')){SETUI.sel=setMove(rows,SETUI.sel,-1);SFX.blip&&SFX.blip();}
  else if(pressed('down')){SETUI.sel=setMove(rows,SETUI.sel,1);SFX.blip&&SFX.blip();}
  const it=rows[SETUI.sel];if(it){if(pressed('left')&&it.adj){it.adj(it.num&&!it.key?-1:-1);SFX.blip&&SFX.blip();}if(pressed('right')&&it.adj){it.adj(1);SFX.blip&&SFX.blip();}
   if(pressed('confirm')||pressed('attack')){(it.act||(()=>it.adj&&it.adj(1)))();SFX.select&&SFX.select();}}}
 const ck=takeClick();if(ck){
  for(const t of SETUI.tabRects)if(ck.x>t.x&&ck.x<t.x+t.w&&ck.y>t.y&&ck.y<t.y+t.h)return setOpenTab(t.i);
  if(SETUI.back&&ck.x>SETUI.back.x&&ck.x<SETUI.back.x+SETUI.back.w&&ck.y>SETUI.back.y&&ck.y<SETUI.back.y+SETUI.back.h)return setBack();
  for(const r of SETUI.rects){if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h){SETUI.sel=r.i;const it=rows[r.i];
    if(it.num&&r.sx!=null&&ck.x>=r.sx-10){const v=Math.round(it.min+clamp((ck.x-r.sx)/r.sw,0,1)*(it.max-it.min));if(it.key){GFX()[it.key]=v;GFX().preset='custom';saveGame();}else{let guard=40;while(guard--){const cur=parseInt(setRows()[r.i].value);if(Math.abs(cur-v)<5)break;it.adj(cur<v?1:-1);}}}
    else if(it.button||!it.adj)it.act&&it.act();else it.adj(ck.x<r.vx?-1:1);SFX.blip&&SFX.blip();}}}
 if(pressed('back')||pressed('pause')){if(SETUI.sel>=0){SETUI.sel=-1;SFX.blip&&SFX.blip();}else setBack();}}
function drawSettings2(){if(G.from==='pause'&&G.L&&G.player)drawPlay();else drawTitleScene();
 const bg=ctx.createLinearGradient(0,0,W,0);bg.addColorStop(0,'rgba(6,6,14,0.93)');bg.addColorStop(1,'rgba(6,6,14,0.8)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const X0=80,X1=W-80;brushText('SETTINGS',X0,74,44,'#fff','left','#000');
 // back button
 const bb={x:X1-120,y:40,w:120,h:40};SETUI.back=bb;ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(bb.x,bb.y,bb.w,bb.h);stroke('rgba(255,255,255,0.3)',2);ctx.strokeRect(bb.x,bb.y,bb.w,bb.h);text('✕  Back',bb.x+bb.w/2,bb.y+26,16,'#fff','center',FONT,'900');
 text(keyName('back').replace(/ \/.*/,''),bb.x+bb.w/2,bb.y+bb.h+16,11,'#8a8fa0','center',FONT,'700');
 // tabs
 const ty=104,th=44;let tx=X0;SETUI.tabRects=[];ctx.font=`900 16px ${FONT}`;
 text(keyName('heal').replace(/ \/.*/,'')+' ◀',tx,ty+28,12,'#8a8fa0','left',FONT,'900');tx+=48;
 SET_TABS.forEach((t,i)=>{const lab=t.icon+'  '+t.name.toUpperCase();ctx.font=`900 16px ${FONT}`;const w=ctx.measureText(lab).width+40,on=i===SETUI.tab,foc=on&&SETUI.sel===-1;
  ctx.fillStyle=on?'#f7d21a':'rgba(255,255,255,0.06)';ctx.beginPath();ctx.moveTo(tx+8,ty);ctx.lineTo(tx+w,ty);ctx.lineTo(tx+w-8,ty+th);ctx.lineTo(tx,ty+th);ctx.closePath();ctx.fill();
  if(foc){stroke('#fff',3);ctx.stroke();}text(lab,tx+w/2,ty+28,16,on?'#111':'#cfcfd8','center',FONT,'900');SETUI.tabRects.push({x:tx,y:ty,w,h:th,i});tx+=w+10;});
 text('▶ '+keyName('cycle').replace(/ \/.*/,''),tx+4,ty+28,12,'#8a8fa0','left',FONT,'900');
 stroke('rgba(247,210,26,0.6)',2);line(X0,ty+th+10,X1,ty+th+10);
 // options list
 const rows=setRows(),LX=X0,LW=700,RH=40,top=ty+th+26,vis=Math.floor((H-top-60)/RH);
 if(SETUI.sel>=0){if(SETUI.sel<SETUI.scroll+1)SETUI.scroll=Math.max(0,SETUI.sel-1);if(SETUI.sel>SETUI.scroll+vis-2)SETUI.scroll=Math.min(Math.max(0,rows.length-vis),SETUI.sel-vis+2);}else SETUI.scroll=0;
 SETUI.rects=[];for(let k=0;k<vis;k++){const i=SETUI.scroll+k,it=rows[i];if(!it)break;const y=top+k*RH,cy=y+RH/2;
  if(it.head){text(it.head,LX+4,cy+6,13,'#f7d21a','left',FONT,'900');stroke('rgba(247,210,26,0.25)',1);line(LX+130,cy+1,LX+LW,cy+1);continue;}
  const sel=i===SETUI.sel;ctx.fillStyle=sel?'rgba(247,210,26,0.14)':(k%2?'rgba(255,255,255,0.02)':'rgba(255,255,255,0.045)');ctx.fillRect(LX,y+2,LW,RH-4);if(sel){ctx.fillStyle='#f7d21a';ctx.fillRect(LX,y+2,4,RH-4);}
  text(it.name,LX+18,cy+6,17,sel?'#fff':'#d8d8e2','left',FONT,'700');const R={x:LX,y,w:LW,h:RH,i};const cx1=LX+LW-14;
  if(it.button){text('›',cx1,cy+7,22,sel?'#f7d21a':'#9aa0b4','right',FONT,'900');}
  else if(it.num){const sw=220,sx=cx1-56-sw,f=(it.v-it.min)/((it.max-it.min)||1);ctx.fillStyle='rgba(255,255,255,0.14)';ctx.fillRect(sx,cy-3,sw,6);ctx.fillStyle=sel?'#f7d21a':'#8a90a8';ctx.fillRect(sx,cy-3,sw*f,6);
   ctx.fillStyle='#fff';circ(sx+sw*f,cy,sel?8:6,true);text(it.value,cx1,cy+6,16,sel?'#f7d21a':'#c0c4d4','right',FONT,'900');R.sx=sx;R.sw=sw;R.vx=sx+sw*f;}
  else{ctx.font=`700 16px ${FONT}`;const vw=Math.max(120,ctx.measureText(it.value).width+64),vx=cx1-vw;ctx.fillStyle=sel?'rgba(247,210,26,0.18)':'rgba(255,255,255,0.06)';ctx.fillRect(vx,y+7,vw,RH-14);
   text(it.value,vx+vw/2,cy+6,16,sel?'#fff':'#c0c4d4','center',FONT,'700');text('◀',vx+12,cy+6,12,sel?'#f7d21a':'#6a6e80','center',FONT,'900');text('▶',vx+vw-12,cy+6,12,sel?'#f7d21a':'#6a6e80','center',FONT,'900');R.vx=vx+vw/2;}
  SETUI.rects.push(R);}
 if(rows.length>vis){const h=vis*RH,bh=Math.max(30,h*vis/rows.length),by=top+(h-bh)*(SETUI.scroll/Math.max(1,rows.length-vis));ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(LX+LW+8,top,4,h);ctx.fillStyle='rgba(247,210,26,0.7)';ctx.fillRect(LX+LW+8,by,4,bh);}
 // details card
 const DX=LX+LW+40,DW=X1-DX,DY=top,DH=Math.min(vis*RH,360);ctx.fillStyle='rgba(255,255,255,0.05)';ctx.fillRect(DX,DY,DW,DH);stroke('rgba(255,255,255,0.12)',2);ctx.strokeRect(DX,DY,DW,DH);
 const tab=SET_TABS[SETUI.tab];text(tab.icon,DX+DW/2,DY+86,64,'rgba(247,210,26,0.85)','center',FONT,'900');
 const it=rows[SETUI.sel];const title=it&&!it.head?it.name:tab.name;const tip=it&&!it.head?(it.tip||''):({AUDIO:'Music and sound volume.',DISPLAY:'Screen, frame rate and how the game is drawn.',GRAPHICS:'Lighting, shadows, effects and weather. Pick a preset or tweak everything.',GAMEPLAY:'How the game plays and feels.',SYSTEM:'Controls and your save data.'})[tab.id];
 text(title,DX+DW/2,DY+140,20,'#fff','center',FONT,'900');
 ctx.font=`700 15px ${FONT}`;const words=String(tip).split(' ');let l0='',yy=DY+176;for(const w of words){const t2=l0?l0+' '+w:w;if(ctx.measureText(t2).width>DW-40){text(l0,DX+DW/2,yy,15,'#b8bccc','center',FONT,'700');yy+=22;l0=w;}else l0=t2;}if(l0)text(l0,DX+DW/2,yy,15,'#b8bccc','center',FONT,'700');
 if(SETUI.tab===2&&GFX().light==='path'&&PL.tried&&!PL.ok)text("Your graphics card can't do path tracing — using 2D.",DX+DW/2,DY+DH-20,13,'#ff8a5a','center',FONT,'700');
 // footer
 text((SETUI.sel<0?'◀ ▶ tabs   ↓ options':'↑ ↓ choose   ◀ ▶ change   '+keyName('confirm').replace(/ \/.*/,'')+' select')+'   '+keyName('back').replace(/ \/.*/,'')+' back',W/2,H-20,13,'#8a8fa0','center',FONT,'700');}
{const _u=update;update=function(){if(G.state==='settings'){updSettings2();G.t++;if(G.shake>0){G.shake*=0.87;if(G.shake<0.4)G.shake=0;}return;}if(G.state==='graphics'){G.state='settings';SETUI.tab=2;}return _u();};}
{const _d=draw;draw=function(){if(G.state==='settings'){ctx.save();try{drawSettings2();}finally{ctx.restore();}return;}return _d();};}
// opening Settings from anywhere starts on the first tab
{let last=null;const _u=update;update=function(){if(G.state==='settings'&&last!=='settings'){SETUI.sel=-1;SETUI.scroll=0;}last=G.state;return _u();};}
