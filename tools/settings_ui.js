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
 if(SETUI.sel===-1){if(pressed('up'))return setOpenTab(SETUI.tab-1);if(pressed('down'))return setOpenTab(SETUI.tab+1);if(pressed('right')||pressed('confirm')){SETUI.sel=setFirst(rows);SFX.blip&&SFX.blip();}}
 else{const r=rows[SETUI.sel];if(!r||r.head)SETUI.sel=setFirst(rows);
  if(pressed('up')){SETUI.sel=setMove(rows,SETUI.sel,-1);SFX.blip&&SFX.blip();}
  else if(pressed('down')){SETUI.sel=setMove(rows,SETUI.sel,1);SFX.blip&&SFX.blip();}
  const it=rows[SETUI.sel];if(it){if(pressed('left')&&it.adj){it.adj(it.num&&!it.key?-1:-1);SFX.blip&&SFX.blip();}if(pressed('right')&&it.adj){it.adj(1);SFX.blip&&SFX.blip();}
   if(pressed('confirm')||pressed('attack')){(it.act||(()=>it.adj&&it.adj(1)))();SFX.select&&SFX.select();}}}
 const ck=takeClick();if(ck){
  for(const t of SETUI.tabRects)if(ck.x>t.x&&ck.x<t.x+t.w&&ck.y>t.y&&ck.y<t.y+t.h)return setOpenTab(t.i);
  if(SETUI.back&&ck.x>SETUI.back.x&&ck.x<SETUI.back.x+SETUI.back.w&&ck.y>SETUI.back.y&&ck.y<SETUI.back.y+SETUI.back.h)return setBack();
  for(const r of SETUI.rects){if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h){SETUI.sel=r.i;const it=rows[r.i];
    if(it.num&&r.sx!=null&&ck.x>=r.sx-10){const v=Math.round(it.min+clamp((ck.x-r.sx)/r.sw,0,1)*(it.max-it.min));if(it.key){GFX()[it.key]=v;GFX().preset='custom';saveGame();}else{let guard=40;while(guard--){const cur=parseInt(setRows()[r.i].value);if(Math.abs(cur-v)<=5)break;it.adj(cur<v?1:-1);}}}
    else if(it.button||!it.adj)it.act&&it.act();else it.adj(ck.x<r.vx?-1:1);SFX.blip&&SFX.blip();}}}
 if(pressed('back')||pressed('pause')){if(SETUI.sel>=0){SETUI.sel=-1;SFX.blip&&SFX.blip();}else setBack();}}
function drawSettings2(){
 const {ink,paper,gold,blue}=INK_UI;
 ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=ink;ctx.fillRect(0,0,347,H);
 for(let i=0;i<96;i++){
  const y=i*8;ctx.fillRect(345,y,4+Math.sin(i*17)*3,10);
 }
 inkPage();
 const rows=setRows(),tab=SET_TABS[SETUI.tab],sel=SETUI.sel;
 inkLabel('Settings',56,84,47,paper,'left',800);
 inkStroke(56,122,100,7,gold);
 SETUI.tabRects=SET_TABS.map((t,i)=>{
  const y=206+i*67,active=SETUI.tab===i;
  if(active&&sel<0)inkStroke(37,y-27,274,54,gold);
  inkLabel(t.name,60,y,25,active?(sel<0?ink:gold):'#c2c7d3','left',active?800:550);
  if(active)inkLabel('›',270,y-2,32,sel<0?ink:gold);
  return {x:37,y:y-31,w:277,h:62,i};
 });
 SETUI.back={x:40,y:611,w:240,h:70};
 inkLabel('←   Back',60,648,21,paper);
 inkLabel(tab.name,417,85,36,ink,'left',800);
 inkLabel('Search   /',1187,86,19,blue,'right');
 const opening=inkCue('tab',SETUI.tab,14);
 const count=7,rh=60,top=139,x=405,w=800;
 const maxScroll=Math.max(0,rows.length-count);
 SETUI.scroll=clamp(SETUI.scroll,0,maxScroll);
 if(sel<0)SETUI.scroll=0;
 else if(sel<SETUI.scroll)SETUI.scroll=sel;
 else if(sel>=SETUI.scroll+count)SETUI.scroll=sel-count+1;
 SETUI.rects=[];
 for(let k=0;k<count;k++){
  const i=k+SETUI.scroll,it=rows[i];if(!it)break;
  const kf=clamp(opening*1.45-k*.07,0,1),y=top+rh*k+12*(1-kf)**2,cy=y+rh/2,on=i===sel;
  ctx.globalAlpha=.25+.75*kf;
  if(it.head){inkLabel(it.head.toUpperCase(),420,cy,16,blue,'left',800);continue;}
  if(on){ctx.fillStyle='#e2e5e8';ctx.fillRect(x,y+2,w,rh-4);ctx.fillStyle=blue;ctx.fillRect(x,y+2,5,(rh-4)*(.3+.7*inkCue('setting',tab.id+i,8)));}
  else{ctx.fillStyle='#d9d6cd';ctx.fillRect(420,y+rh-1,w-30,1);}
  inkLabel(it.name,425,cy,22,ink,'left',on?750:550,413);
  const r={x,y,w,h:rh,i},right=1184;
  if(it.button)inkLabel('›',right,cy-2,31,blue,'right');
  else if(it.num){
   const f=clamp((it.v-it.min)/((it.max-it.min)||1),0,1);
   r.sx=859;r.sw=225;r.vx=r.sx+f*r.sw;
   ctx.fillStyle='#c7c8c6';ctx.fillRect(r.sx,cy-2,r.sw,4);
   ctx.fillStyle=blue;ctx.fillRect(r.sx,cy-2,r.sw*f,4);
   ctx.beginPath();ctx.arc(r.vx,cy,on?9:7,0,Math.PI*2);ctx.fill();
   inkLabel(it.value,right,cy,20,blue,'right',700);
  }else{
   inkLabel(it.value,right-26,cy,20,blue,'right',700,255);r.vx=1045;
   if(on){inkLabel('‹',865,cy-2,27,blue);inkLabel('›',right,cy-2,27,blue,'right');}
  }
  SETUI.rects.push(r);
 }
 ctx.globalAlpha=1;
 if(maxScroll){
  const h=rh*count,len=h*count/rows.length;ctx.fillStyle='#d5d4cc';ctx.fillRect(1221,top,4,h);
  ctx.fillStyle=blue;ctx.fillRect(1221,top+(h-len)*SETUI.scroll/maxScroll,4,len);
 }
 const selected=rows[sel];
 let tip=selected&&selected.tip||'';
 if(selected&&selected.key==='light'&&GFX().light==='path'&&PL.tried&&!PL.ok)tip='Path tracing unavailable. Using 2D lighting.';
 if(tip){
  ctx.font='500 18px "Segoe UI",Arial,sans-serif';let line='',y=594;
  for(const word of tip.split(' ')){
   if(ctx.measureText(line+' '+word).width>765){inkLabel(line,420,y,18,'#465269','left',500);line='';y+=24;}
   line+=(line?' ':'')+word;
  }
  inkLabel(line,420,y,18,'#465269','left',500);
 }
 const ok=keyName('confirm').split(' /')[0],back=keyName('back').split(' /')[0];
 inkLabel(sel<0?'↑ ↓   Category       '+ok+'   Open': '↑ ↓   Option       ← →   Adjust       '+back+'   Categories',420,666,17,'#48536a','left',600);
}


{const _u=update;update=function(){if(G.state==='settings'){updSettings2();G.t++;if(G.shake>0){G.shake*=0.87;if(G.shake<0.4)G.shake=0;}return;}if(G.state==='graphics'){G.state='settings';SETUI.tab=2;}return _u();};}
{const _d=draw;draw=function(){if(G.state==='settings'){ctx.save();try{drawSettings2();}finally{ctx.restore();}return;}return _d();};}
// opening Settings from anywhere starts on the first tab
{let last=null;const _u=update;update=function(){if(G.state==='settings'&&last!=='settings'){SETUI.sel=-1;SETUI.scroll=0;}last=G.state;return _u();};}
