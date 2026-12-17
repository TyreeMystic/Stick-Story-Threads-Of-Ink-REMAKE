// ===================== v33.8: THE HOME PC (InkOS) =====================
// A computer in Blue's house (the workshop's Index desk, or the hall before the workshop exists), and in Part 4 in Blue's hideout and the cabin workshop. It boots into a Windows-like desktop with apps:
//  Lore     — everything you've learned: the story so far, the people you've met and the places you've been (only what you've played)
//  Notepad  — .txt files to jot things down; saved with your game
//  Paint    — brushes, eraser, bucket fill, undo; save paintings to the Gallery
//  Gallery  — your paintings: hang them on the wall in the living room, hall or your room, take them down, edit, delete
// Hang a painting, go on a mission, come home: talk to someone standing near it and they'll say something about it
// (they notice the colours, how full it is, and whether you painted them or a friend).
// Mouse works everywhere; keyboard/gamepad move a cursor (arrows) and click (Enter/Space/J). Esc closes a window, then the PC.
// Settings → Gameplay → "Home PC: On / Off".
const PCF='"Segoe UI",Tahoma,Arial,sans-serif';
function pcOn(){return (G.save.set.pc||'on')!=='off';}
const PC={app:null,cx:640,cy:360,mx:-1,my:-1,mouseDown:false,mouseClick:false,keys:[],btns:[],start:false,wheel:0,
 lore:{tab:0,sel:0,scroll:0},note:{sel:0,caret:true},paint:{col:'#111111',size:6,tool:'brush',last:null,undo:[],cv:null,dirty:false,editing:null},gal:{sel:0,msg:'',msgT:0}};
function pcState(){return G.hub&&G.hub.pc;}
// ---- raw input while the PC is open ----
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();PC.mx=(e.clientX-r.left)/r.width*W;PC.my=(e.clientY-r.top)/r.height*H;if(pcState()){PC.cx=PC.mx;PC.cy=PC.my;}});
cv.addEventListener('pointerdown',e=>{if(!pcState())return;const r=cv.getBoundingClientRect();PC.cx=(e.clientX-r.left)/r.width*W;PC.cy=(e.clientY-r.top)/r.height*H;PC.mouseDown=true;PC.mouseClick=true;});
addEventListener('pointerup',()=>{PC.mouseDown=false;});
cv.addEventListener('wheel',e=>{if(pcState()){PC.wheel+=Math.sign(e.deltaY);e.preventDefault();}},{passive:false});
addEventListener('keydown',e=>{if(!pcState())return;PC.keys.push({key:e.key,code:e.code,ctrl:e.ctrlKey||e.metaKey,shift:e.shiftKey});if(PC.app==='paint'&&(e.ctrlKey||e.metaKey)&&(e.code==='KeyZ'||e.code==='KeyY'))e.preventDefault();
 if(PC.app==='notepad'&&(e.key.length===1||e.key==='Backspace'||e.key==='Enter'||e.key==='Tab'))e.preventDefault();},true);
function pcTyping(){return PC.app==='notepad'||PC.app==='dash';}
// ---- helpers ----
function pcRect(x,y,w,h,fill,line,lw){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(line){ctx.strokeStyle=line;ctx.lineWidth=lw||1;ctx.strokeRect(x+0.5,y+0.5,w-1,h-1);}}
function pcText(t,x,y,size,col,align,weight){ctx.save();ctx.font=`${weight||'400'} ${size}px ${PCF}`;ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(t,x,y);ctx.restore();}
function pcWrap(t,maxW,size,weight){ctx.save();ctx.font=`${weight||'400'} ${size}px ${PCF}`;const out=[];for(const para of String(t).split('\n')){let cur='';for(const w of para.split(' ')){const test=cur?cur+' '+w:w;if(ctx.measureText(test).width>maxW&&cur){out.push(cur);cur=w;}else cur=test;}out.push(cur);}ctx.restore();return out;}
function pcHover(x,y,w,h){return PC.cx>=x&&PC.cx<=x+w&&PC.cy>=y&&PC.cy<=y+h;}
function pcBtn(x,y,w,h,fn,opt){PC.btns.push({x,y,w,h,fn,drag:opt&&opt.drag});return pcHover(x,y,w,h);}
function pcButton(x,y,w,h,label,fn,opt){opt=opt||{};const hv=pcBtn(x,y,w,h,fn);pcRect(x,y,w,h,opt.on?'#cfe3ff':hv?'#e5f1fb':'#f3f3f3',opt.on?'#2a7de1':hv?'#2a7de1':'#adadad');pcText(label,x+w/2,y+h/2+1,opt.size||13,opt.dis?'#999':'#111','center',opt.bold?'700':'400');}
// ---- icons ----
function pcIcon(kind,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);ctx.lineJoin='round';
 if(kind==='lore'){ctx.fillStyle='#7a2e1a';ctx.fillRect(6,4,34,40);ctx.fillStyle='#f4ead4';ctx.fillRect(10,4,30,36);ctx.fillStyle='#9a3e22';ctx.fillRect(6,4,8,40);ctx.fillStyle='#d4a017';ctx.beginPath();ctx.arc(27,20,7,0,TAU);ctx.fill();ctx.fillStyle='#f4ead4';ctx.beginPath();ctx.arc(29,18,6,0,TAU);ctx.fill();stroke('#3a1a0a',2);ctx.strokeRect(6,4,34,40);}
 else if(kind==='notepad'){ctx.fillStyle='#fff';ctx.fillRect(9,6,30,38);ctx.fillStyle='#7fb2e8';ctx.fillRect(9,6,30,7);stroke('#456',2);ctx.strokeRect(9,6,30,38);stroke('#9ab',1.5);for(let i=0;i<5;i++)line(13,19+i*5,35,19+i*5);stroke('#333',3);line(30,40,42,22);}
 else if(kind==='paint'){ctx.fillStyle='#e8c89a';ctx.beginPath();ctx.ellipse(24,26,20,16,-0.3,0,TAU);ctx.fill();stroke('#6a4a2a',2);ctx.stroke();ctx.fillStyle='#fff';circ(30,33,4,true);for(const [px,py,c] of [[13,22,'#e8141c'],[20,15,'#f7d21a'],[29,15,'#1e9bff'],[35,22,'#58d854']]){ctx.fillStyle=c;circ(px,py,4.5,true);}stroke('#5a3a1a',3);line(26,30,44,4);}
 else if(kind==='gallery'){ctx.fillStyle='#b8863a';ctx.fillRect(4,8,40,32);ctx.fillStyle='#9fd0ff';ctx.fillRect(9,13,30,22);ctx.fillStyle='#3a8a3a';ctx.beginPath();ctx.moveTo(9,35);ctx.lineTo(19,22);ctx.lineTo(27,30);ctx.lineTo(32,25);ctx.lineTo(39,35);ctx.fill();ctx.fillStyle='#fff6a0';circ(32,18,3,true);stroke('#5a3a1a',2);ctx.strokeRect(4,8,40,32);}
 else if(kind==='messages'){ctx.fillStyle='#2ab04a';ctx.beginPath();ctx.roundRect?ctx.roundRect(4,6,40,30,10):ctx.rect(4,6,40,30);ctx.fill();ctx.beginPath();ctx.moveTo(12,34);ctx.lineTo(8,44);ctx.lineTo(22,35);ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<3;i++)circ(15+i*9,21,3.2,true);
  const u=pcUnread();if(u){ctx.fillStyle='#e8141c';circ(40,8,9,true);ctx.fillStyle='#fff';ctx.font='900 12px '+PCF;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.min(9,u)),40,8.5);}}
 else if(kind==='dash'){ctx.fillStyle='#1a1a2a';ctx.fillRect(2,6,44,36);ctx.fillStyle='#f7a24a';ctx.fillRect(2,32,44,10);stroke('#f7d21a',3.5);circ(18,15,4);line(18,19,18,28);line(18,28,13,34);line(18,28,24,32);line(18,22,26,19);line(18,22,11,25);ctx.fillStyle='#111';ctx.beginPath();ctx.ellipse(36,32,7,5,0,Math.PI,0);ctx.fill();}
 else if(kind==='news'){ctx.fillStyle='#f4f0e4';ctx.fillRect(4,8,40,32);ctx.fillStyle='#111';ctx.fillRect(8,12,32,6);ctx.fillStyle='#777';for(let i=0;i<3;i++)ctx.fillRect(8,22+i*5,15,2.5);ctx.fillStyle='#111';ctx.beginPath();ctx.ellipse(33,29,7,6,0,0,TAU);ctx.fill();stroke('#333',2);ctx.strokeRect(4,8,40,32);}
 else if(kind==='patch'){ctx.fillStyle='#2a3f8a';ctx.fillRect(6,6,36,36);ctx.fillStyle='#fff';ctx.font='900 13px '+PCF;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('v'+String(typeof PC_PATCHNOTES!=='undefined'&&PC_PATCHNOTES[0]?PC_PATCHNOTES[0][0]:'').split('.')[0],24,19);ctx.fillStyle='#7ac0ff';ctx.fillRect(12,28,24,3);ctx.fillRect(12,34,16,3);}
 else if(kind==='index'){ctx.fillStyle='#1c2d8f';ctx.fillRect(8,6,32,38);ctx.fillStyle='#f4ead4';ctx.fillRect(12,10,24,30);stroke('#1c2d8f',2);for(let i=0;i<4;i++)line(15,15+i*6,33,15+i*6);stroke('#f7d21a',4);circ(34,32,7);line(39,37,45,43);}
 else if(kind==='start'){ctx.fillStyle='#f7d21a';ctx.beginPath();ctx.moveTo(24,4);ctx.lineTo(44,24);ctx.lineTo(24,44);ctx.lineTo(4,24);ctx.closePath();ctx.fill();ctx.fillStyle='#1c2d8f';ctx.beginPath();ctx.moveTo(24,14);ctx.lineTo(34,24);ctx.lineTo(24,34);ctx.lineTo(14,24);ctx.closePath();ctx.fill();}
 else if(kind==='power'){stroke('#c33',4);ctx.beginPath();ctx.arc(24,26,14,-1.1,4.25);ctx.stroke();line(24,6,24,24);}
 ctx.restore();}
const PC_APPS0=[['lore','Lore'],['notepad','Notepad'],['paint','Paint'],['gallery','Gallery'],['messages','Messages'],['news','Ink News'],['dash','Ink Dash'],['patch','Patch Notes'],['index','Index']];
let PC_APPS=PC_APPS0;
function pcApps(){return PC_APPS0.filter(a=>a[0]!=='index'||(G.hub&&G.hub.room&&/workshop/.test(G.hub.room)));}
// ---- open / close ----
function pcOpen(){const h=G.hub;if(!h)return;h.pc={t:0,boot:70};PC.app=null;PC.start=false;PC.cx=W/2;PC.cy=H/2;PC.keys=[];PC.mouseClick=false;PC.lore.data=null;SFX.select();}
function pcClose(){const h=G.hub;if(!h)return;pcSaveNote();h.pc=null;PC.app=null;Input.prev=Object.assign({},Input.held);SFX.select&&SFX.select();}
function pcLaunch(app){if(app==='news')PC.news={sel:0,scroll:0};if(app==='patch')PC.patch={scroll:0};if(app==='dash')PC.dash=null;if(app==='messages')PC.msg={sel:null};if(app==='index'){const h=G.hub;pcSaveNote();h.pc=null;PC.app=null;h.idx={tab:0,sel:0,t:0};h.pcBack=true;SFX.select();return;}PC.app=app;PC.start=false;if(app==='lore')PC.lore.data=pcLore();if(app==='paint')pcPaintInit();if(app==='notepad'){pcNotes();}SFX.select();}
// ===================== LORE =====================
function pcCapOf(i){for(const nm of CH_CUTS[i]||[]){const sc=S[nm];if(!Array.isArray(sc))continue;for(const st of sc)if(st[0]==='cap'){const c=[st[1],st[2]].filter(x=>typeof x==='string'&&x&&!/^chapter\b/i.test(x)&&!/^\d/.test(x));if(c.length)return c[0].replace(/^.*—\s*/,'');}}return null;}
const PC_PLACE={night:'The City at Night',sky:'The Rooftops',hall:'The Training Hall',thunder:'Thunder Peak',lava:'The Ember Wastes',void:'The Void',sketch:'The Sketchbook',neon:'Neon District',margin:'The Margin',erase:'The Erased Lands',ash:'The Ash Kingdom',grave:'The Graveyard',clock:'The Clockwork Tower',gold:'The Golden Halls',storm:'The Stormlands',blood:'The Red Fields',bone:'The Bone Wastes',rainy:'The Rainy City',ruin:'The Ruins',shadow:'The Shadow Realm',desert:'The Desert',escort:'The Rooftop Chase',downtown:'Downtown'};
function pcPlace(i){const t=CHAPTERS[i]&&CHAPTERS[i].theme;return PC_PLACE[t]||(t?t[0].toUpperCase()+t.slice(1):null);}
function pcName(id){const K=CAST[id]||{},C=CHARS[id]||{};return C.name||K.name||null;}
function pcDone(){const n=G.hub?G.hub.next|0:0,sv=G.save,out=[];const extra=new Set([ESC_I,CONT_I,CARRY_I]);
 for(let i=0;i<Math.min(n,CHAPTERS.length);i++)if(!extra.has(i))out.push(i);
 if(sv.escortDone&&CHAPTERS[ESC_I])out.push(ESC_I);if(sv.contDone&&CHAPTERS[CONT_I])out.push(CONT_I);if(sv.carryDone&&CHAPTERS[CARRY_I])out.push(CARRY_I);
 return out.sort((a,b)=>dispCh(a+1)-dispCh(b+1));}
function pcLore(){const doneL=pcDone();const story=[],people={},places=[];const seenPlace=new Set();
 for(const i of doneL){const ch=CHAPTERS[i];const cap=pcPlace(i);const end=S[(CH_CUTS[i]||[])[2]]||[];
  const lines=end.filter(s=>s[0]==='say'&&typeof s[2]==='string').map(s=>[s[1],s[2]]);const pick=lines.length<=4?lines:[lines[0],lines[Math.floor(lines.length*0.4)],lines[Math.floor(lines.length*0.7)],lines[lines.length-1]];
  let body='Part '+(hubPartOf(i)+1)+(cap?' · '+cap:'')+'\n';const bn=ch.boss&&pcName(ch.boss);if(bn)body+='Fought: '+bn+'\n';body+='\nHow it ended:\n';
  for(const [id,t] of pick)body+='"'+t+'" — '+(pcName(id)||id)+'\n';
  story.push({title:'Ch. '+dispCh(i+1)+'  '+ch.name,body});
  if(cap&&!seenPlace.has(cap)){seenPlace.add(cap);places.push({title:cap,first:i,body:''});}
  for(const nm of CH_CUTS[i]||[]){const sc=S[nm];if(!Array.isArray(sc))continue;for(const st of sc){if((st[0]==='say'||st[0]==='a')&&typeof st[1]==='string'&&pcName(st[1])&&pcName(st[1])!=='???'){const p=people[st[1]]||(people[st[1]]={first:i,lines:0,quote:null,chs:new Set()});p.chs.add(i);
     if(st[0]==='say'&&typeof st[2]==='string'){p.lines++;if(st[2].length>18&&st[2].length<90&&(!p.quote||Math.random()<0.15))p.quote=st[2];}}}}}
 for(const pl of places){const visits=[];for(const i of doneL)if(pcPlace(i)===pl.title)visits.push(dispCh(i+1));pl.body='First visited in Chapter '+dispCh(pl.first+1)+': '+CHAPTERS[pl.first].name+'.\n'+(visits.length>1?'Chapters here: '+visits.join(', ')+'.\n':'');
  const ch=CHAPTERS[pl.first];if(ch.boss&&pcName(ch.boss))pl.body+='Who was waiting there: '+(pcName(ch.boss)==='???'?'someone you didn\'t know yet':pcName(ch.boss))+'.\n';}
 const ppl=Object.entries(people).filter(([id,p])=>p.lines>0||p.chs.size>1).sort((a,b)=>b[1].chs.size-a[1].chs.size).map(([id,p])=>{const fought=[];for(const i of doneL)if(CHAPTERS[i].boss===id)fought.push(dispCh(i+1));
  return {title:pcName(id),id,body:'First met: Chapter '+dispCh(p.first+1)+' — '+CHAPTERS[p.first].name+'\nSeen in '+p.chs.size+' chapter'+(p.chs.size>1?'s':'')+'.\n'+(fought.length?'You fought them in Chapter '+fought.join(', ')+'.\n':'')+(p.quote?'\nThey once said:\n"'+p.quote+'"':'')};});
 if(!story.length)story.push({title:'Nothing yet',body:'Finish a chapter and its story will be written here.'});
 return [['Story so far',story],['People',ppl.length?ppl:[{title:'Nobody yet',body:'...'}]],['Places',places.length?places:[{title:'Nowhere yet',body:'...'}]]];}
function pcDrawLore(X,Y,Wd,Hd){const L=PC.lore,D=L.data;
 D.forEach((tb,i)=>pcButton(X+12+i*150,Y+10,140,30,tb[0],()=>{L.tab=i;L.sel=0;L.scroll=0;},{on:L.tab===i}));
 const list=D[L.tab][1],LW=280,top=Y+52,rows=Math.floor((Hd-64)/30);L.sel=clamp(L.sel,0,list.length-1);
 if(pcHover(X+12,top,LW,Hd-64)&&PC.wheel){L.scroll=clamp(L.scroll+PC.wheel*2,0,Math.max(0,list.length-rows));PC.wheel=0;}
 pcRect(X+12,top,LW,Hd-64,'#fff','#ccc');
 for(let k=0;k<rows&&k+L.scroll<list.length;k++){const i=k+L.scroll,y=top+k*30;const on=i===L.sel;const hv=pcBtn(X+12,y,LW,30,()=>{L.sel=i;});
  if(on||hv)pcRect(X+13,y,LW-2,30,on?'#cce4f7':'#e5f1fb');const it=list[i];if(it.id&&(CAST[it.id]||CHARS[it.id])){ctx.fillStyle=(CHARS[it.id]||{}).color||CAST[it.id].color;circ(X+28,y+15,6,true);}
  pcText(it.title,X+(it.id?42:22),y+15,14,'#111','left',on?'700':'400');}
 if(list.length>rows){pcButton(X+LW-30,top+2,26,22,'▲',()=>{L.scroll=Math.max(0,L.scroll-rows+1);});pcButton(X+LW-30,top+Hd-90,26,22,'▼',()=>{L.scroll=Math.min(list.length-rows,L.scroll+rows-1);});}
 const it=list[L.sel];const px=X+LW+28,pw=Wd-LW-44;pcRect(px-6,top,pw+12,Hd-64,'#fbfaf6','#ccc');
 pcText(it.title,px+8,top+24,22,'#1a1a1a','left','700');if(it.id){const C=CHARS[it.id]||CAST[it.id];ctx.fillStyle=C.color;ctx.fillRect(px+8,top+40,60,4);}
 const lines=pcWrap(it.body,pw-20,15);lines.forEach((ln,i)=>{if(top+64+i*22<Y+Hd-14)pcText(ln,px+8,top+64+i*22,15,ln.startsWith('"')?'#3a3a6a':'#222','left',/^(How it ended|They once said|Fought|Who was)/.test(ln)?'700':'400');});}
// ===================== NOTEPAD =====================
function pcNotes(){const s=G.save;if(!Array.isArray(s.notes)||!s.notes.length)s.notes=[{name:'notes.txt',text:''}];PC.note.sel=clamp(PC.note.sel,0,s.notes.length-1);return s.notes;}
function pcSaveNote(){if(PC.note.dirty){PC.note.dirty=false;saveGame();}}
function pcNoteKeys(){const N=pcNotes(),n=N[PC.note.sel];for(const k of PC.keys){if(k.key==='Escape'){PC.app=null;pcSaveNote();continue;}
  if(k.ctrl&&k.code==='KeyS'){pcSaveNote();continue;}if(k.ctrl)continue;
  if(k.key==='Backspace')n.text=n.text.slice(0,-1);else if(k.key==='Enter')n.text+='\n';else if(k.key==='Tab')n.text+='    ';else if(k.key.length===1)n.text+=k.key;else continue;
  if(n.text.length>6000)n.text=n.text.slice(0,6000);PC.note.dirty=true;PC.note.t=G.t;}
 if(PC.note.dirty&&G.t-(PC.note.t||0)>90)pcSaveNote();}
function pcDrawNotepad(X,Y,Wd,Hd){const N=pcNotes(),nt=PC.note;
 pcRect(X,Y,Wd,26,'#fff');['File','Edit','Format','View','Help'].forEach((m,i)=>pcText(m,X+12+i*56,Y+13,13,'#111'));
 const SW=190;pcRect(X+8,Y+32,SW,Hd-40,'#f5f7fa','#ccc');pcText('Files',X+18,Y+48,12,'#666','left','700');
 N.forEach((n,i)=>{const y=Y+62+i*28;if(y>Y+Hd-80)return;const on=i===nt.sel;const hv=pcBtn(X+8,y,SW,28,()=>{pcSaveNote();nt.sel=i;});if(on||hv)pcRect(X+9,y,SW-2,28,on?'#cce4f7':'#e5f1fb');
  pcIcon('notepad',X+14,y+4,20);pcText(pcNoteName(n,i),X+40,y+14,13,'#111','left',on?'700':'400');});
 pcButton(X+14,Y+Hd-40,82,28,'+ New',()=>{pcSaveNote();N.push({name:'',text:''});nt.sel=N.length-1;nt.dirty=true;pcSaveNote();});
 pcButton(X+104,Y+Hd-40,86,28,'Delete',()=>{if(N.length>1){N.splice(nt.sel,1);nt.sel=Math.max(0,nt.sel-1);}else N[0].text='';nt.dirty=true;pcSaveNote();});
 const ex=X+SW+16,ew=Wd-SW-24,ey=Y+32,eh=Hd-40;pcRect(ex,ey,ew,eh,'#fff','#ccc');const n=N[nt.sel];
 const lines=pcWrap(n.text,ew-24,16);const maxL=Math.floor((eh-16)/22);const startL=Math.max(0,lines.length-maxL);
 for(let i=startL;i<lines.length;i++)pcText(lines[i],ex+12,ey+16+(i-startL)*22,16,'#111','left');
 if(Math.floor(G.t/30)%2===0){ctx.save();ctx.font=`400 16px ${PCF}`;const last=lines[lines.length-1]||'';const cx=ex+12+ctx.measureText(last).width+1,cy=ey+16+(lines.length-1-startL)*22;ctx.restore();ctx.fillStyle='#111';ctx.fillRect(cx,cy-9,1.5,18);}
 if(!n.text)pcText('Type here — it saves by itself.',ex+12,ey+16,16,'#aaa','left');
 pcText(n.text.length+' characters'+(nt.dirty?'':'  ·  saved'),ex+ew-8,ey+eh-12,11,'#888','right');}
function pcNoteName(n,i){const first=(n.text||'').split('\n')[0].trim();return (first?first.slice(0,18):'note'+(i+1))+'.txt';}
// ===================== PAINT =====================
const PC_PAL=['#111111','#ffffff','#8a8a8a','#e8141c','#ff8a1a','#f7d21a','#58d854','#14a032','#00d4e0','#1e9bff','#1c2d8f','#8a12f0','#ffb3e6','#7a4a24','#d4a017','#9fd0ff'];
const PC_PW=640,PC_PH=400;
function pcPaintInit(load){const P=PC.paint;if(!P.cv){P.cv=document.createElement('canvas');P.cv.width=PC_PW;P.cv.height=PC_PH;P.cx=P.cv.getContext('2d');}
 if(load){const img=new Image();img.onload=()=>{P.cx.fillStyle='#fff';P.cx.fillRect(0,0,PC_PW,PC_PH);P.cx.drawImage(img,0,0,PC_PW,PC_PH);};img.src=load.data;P.editing=load.id;P.undo=[];}
 else if(!P.started){P.cx.fillStyle='#fff';P.cx.fillRect(0,0,PC_PW,PC_PH);P.started=true;}}
function pcPaintSnap(){const P=PC.paint;P.redo=[];P.undo.push(P.cx.getImageData(0,0,PC_PW,PC_PH));if(P.undo.length>15)P.undo.shift();}
function pcFlood(x,y,hex){const P=PC.paint,id=P.cx.getImageData(0,0,PC_PW,PC_PH),d=id.data;x|=0;y|=0;const i0=(y*PC_PW+x)*4;const t=[d[i0],d[i0+1],d[i0+2]];
 const c=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];if(Math.abs(t[0]-c[0])+Math.abs(t[1]-c[1])+Math.abs(t[2]-c[2])<6)return;
 const same=i=>Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])<60;const st=[x,y];const seen=new Uint8Array(PC_PW*PC_PH);
 while(st.length){const py=st.pop(),px=st.pop();if(px<0||py<0||px>=PC_PW||py>=PC_PH)continue;const k=py*PC_PW+px;if(seen[k])continue;seen[k]=1;const i=k*4;if(!same(i))continue;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255;st.push(px+1,py,px-1,py,px,py+1,px,py-1);}
 P.cx.putImageData(id,0,0);}
function pcPaintStroke(px,py){const P=PC.paint,c=P.cx;c.lineCap='round';c.lineJoin='round';c.strokeStyle=P.tool==='eraser'?'#ffffff':P.col;c.lineWidth=P.tool==='eraser'?P.size*2.5:P.size;
 const l=P.last||[px,py];c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(px+0.01,py);c.stroke();P.last=[px,py];P.dirty=true;}
function pcAnalyse(cvs){const SW=160,SH=100,s=document.createElement('canvas');s.width=SW;s.height=SH;const c=s.getContext('2d');c.drawImage(cvs,0,0,SW,SH);const d=c.getImageData(0,0,SW,SH).data;
 let painted=0;const hist={};const ids=['blue','yellow','pink','green','cyan','navy','red','orange','brown','violet','gold','purple'];
 const cols=[];for(const id of ids)for(const hx of new Set([(CHARS[id]||{}).color,(CAST[id]||{}).color]))if(hx&&/^#[0-9a-f]{6}$/i.test(hx))cols.push([id,parseInt(hx.slice(1,3),16),parseInt(hx.slice(3,5),16),parseInt(hx.slice(5,7),16)]);
 const lab=new Int16Array(SW*SH).fill(-1);
 for(let k=0;k<SW*SH;k++){const i=k*4,r=d[i],g=d[i+1],b=d[i+2];if(!(r>235&&g>235&&b>235)){painted++;const nm=pcColName(r,g,b);hist[nm]=(hist[nm]||0)+1;}
  let best=-1,bd=90;cols.forEach((cc,j)=>{const dd=Math.abs(cc[1]-r)+Math.abs(cc[2]-g)+Math.abs(cc[3]-b);if(dd<bd){bd=dd;best=j;}});lab[k]=best;}
 // a character is drawn with lines (a stick figure), not a big filled blob like a sun: count pixels, and how many are "inside" a solid patch
 const cnt=new Array(cols.length).fill(0),inner=new Array(cols.length).fill(0);
 for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const k=y*SW+x,j=lab[k];if(j<0)continue;cnt[j]++;if(lab[k-1]===j&&lab[k+1]===j&&lab[k-SW]===j&&lab[k+SW]===j&&lab[k-SW-1]===j&&lab[k+SW+1]===j&&lab[k-SW+1]===j&&lab[k+SW-1]===j)inner[j]++;}
 const tot=SW*SH;const chars=[...new Set(cols.map((cc,j)=>[cc[0],cnt[j],inner[j]/Math.max(1,cnt[j])]).filter(e=>e[1]>tot*0.004&&e[1]<tot*0.2&&e[2]<0.4).sort((a,b)=>b[1]-a[1]).map(e=>e[0]))];
 const dom=Object.entries(hist).sort((a,b)=>b[1]-a[1]);return {cov:painted/tot,dom:dom.length?dom[0][0]:'white',n:dom.filter(e=>e[1]>tot*0.02).length,chars};}
function pcColName(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx<60)return 'black';if(mx-mn<30)return mx>200?'white':'grey';
 let h=0;const dl=mx-mn;if(mx===r)h=((g-b)/dl)%6;else if(mx===g)h=(b-r)/dl+2;else h=(r-g)/dl+4;h*=60;if(h<0)h+=360;
 if(r>200&&g<190&&b>180&&h>290)return 'pink';if(h<15||h>=340)return mx<150?'brown':'red';if(h<40)return mx<170?'brown':'orange';if(h<70)return 'yellow';if(h<165)return 'green';if(h<195)return 'cyan';if(h<250)return mx<120?'navy':'blue';if(h<290)return 'purple';return 'pink';}
function pcPaintSave(){const P=PC.paint,s=G.save;s.paintings=s.paintings||[];const t=document.createElement('canvas');t.width=320;t.height=200;t.getContext('2d').drawImage(P.cv,0,0,320,200);
 const data=t.toDataURL('image/png');const an=pcAnalyse(P.cv);const old=P.editing&&s.paintings.find(p=>p.id===P.editing);
 if(old){old.data=data;old.an=an;old.edited=G.hub.next|0;for(const hg of s.hung||[])if(hg.p===old.id){hg.at=G.hub.next|0;hg.seen={};}PC_IMG[old.id]=null;}
 else{if(s.paintings.length>=24){PC.gal.msg='Gallery is full (24). Delete one first.';PC.gal.msgT=180;return false;}const id='p'+Date.now().toString(36);s.paintings.push({id,data,an,made:G.hub.next|0});P.editing=id;}
 try{saveGame();}catch(e){}PC.gal.msg='Saved to the Gallery!';PC.gal.msgT=150;P.dirty=false;return true;}
function pcDrawPaint(X,Y,Wd,Hd){const P=PC.paint;pcPaintInit();
 const tx=X+10;let ty=Y+10;
 for(const [k,lb] of [['brush','Brush'],['eraser','Eraser'],['fill','Fill']]){pcButton(tx,ty,90,30,lb,()=>{P.tool=k;},{on:P.tool===k});ty+=36;}
 ty+=6;pcText('Size',tx,ty,12,'#555','left','700');ty+=14;for(const sz of [3,6,12,24]){const hv=pcBtn(tx+((sz===3||sz===12)?0:46),ty,44,30,()=>{P.size=sz;});const bx=tx+((sz===3||sz===12)?0:46);pcRect(bx,ty,44,30,P.size===sz?'#cfe3ff':hv?'#e5f1fb':'#f3f3f3',P.size===sz?'#2a7de1':'#adadad');ctx.fillStyle='#111';circ(bx+22,ty+15,Math.min(12,sz/2+1),true);if(sz===6||sz===24)ty+=34;}
 ty+=10;pcButton(tx,ty,90,30,'Undo (Ctrl+Z)',()=>{if(P.undo.length){P.cx.putImageData(P.undo.pop(),0,0);}},{dis:!P.undo.length});ty+=36;
 pcButton(tx,ty,90,30,'New',()=>{pcPaintSnap();P.cx.fillStyle='#fff';P.cx.fillRect(0,0,PC_PW,PC_PH);P.editing=null;P.dirty=false;});ty+=36;
 pcButton(tx,ty,90,34,'Save',()=>{pcPaintSave();},{bold:true});ty+=40;
 pcButton(tx,ty,90,30,'Gallery',()=>{PC.app='gallery';});
 // canvas
 const cx0=X+120,cy0=Y+12;ctx.drawImage(P.cv,cx0,cy0,PC_PW,PC_PH);ctx.strokeStyle='#888';ctx.lineWidth=1;ctx.strokeRect(cx0-0.5,cy0-0.5,PC_PW+1,PC_PH+1);
 P.area=[cx0,cy0];
 // palette
 PC_PAL.forEach((c,i)=>{const x=cx0+i*36,y=cy0+PC_PH+14;const hv=pcBtn(x,y,30,30,()=>{P.col=c;if(P.tool==='eraser')P.tool='brush';});ctx.fillStyle=c;ctx.fillRect(x,y,30,30);ctx.strokeStyle=P.col===c?'#2a7de1':hv?'#555':'#999';ctx.lineWidth=P.col===c?3:1;ctx.strokeRect(x,y,30,30);});
 ctx.fillStyle=P.col;ctx.fillRect(cx0+PC_PAL.length*36+12,cy0+PC_PH+10,38,38);ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.strokeRect(cx0+PC_PAL.length*36+12,cy0+PC_PH+10,38,38);
 if(PC.gal.msgT>0)pcText(PC.gal.msg,cx0+PC_PW,Y+Hd-14,13,'#1a7a2a','right','700');
 // brush preview
 if(pcHover(cx0,cy0,PC_PW,PC_PH)&&P.tool!=='fill'){stroke('rgba(0,0,0,0.5)',1);circ(PC.cx,PC.cy,(P.tool==='eraser'?P.size*2.5:P.size)/2);}}
function pcPaintUpdate(held,click){const P=PC.paint;if(!P.area)return;const [ax,ay]=P.area;const inside=PC.cx>=ax&&PC.cy>=ay&&PC.cx<ax+PC_PW&&PC.cy<ay+PC_PH;const px=PC.cx-ax,py=PC.cy-ay;
 if(inside&&P.tool==='fill'&&click){pcPaintSnap();pcFlood(px,py,P.col);P.dirty=true;return true;}
 if(inside&&held&&P.tool!=='fill'){if(!P.last)pcPaintSnap();pcPaintStroke(px,py);return true;}
 if(!held)P.last=null;return inside&&click;}
// ===================== GALLERY =====================
const PC_IMG={};
function pcImg(p){if(!p)return null;let im=PC_IMG[p.id];if(!im){im=new Image();im.src=p.data;PC_IMG[p.id]=im;}return im.complete&&im.naturalWidth?im:null;}
function pcRoomKey(){const h=G.hub;return h&&hubPartOf(h.next|0)===3?'b_hall':'hall';}
function pcRoomOK(r){const h=G.hub;if(r===h.room)return true;if(typeof clRoom==='function'){return !!clRoom(r);}return true;}
function pcHangRooms(){const h=G.hub;const own=(typeof clOwn==='function'&&clOwn({id:h.lead}))||('rm_'+h.lead);const out=[];
 for(const [r,nm] of [['living','Living room'],[pcRoomKey(),'Hall'],[own,'Your room']])if(r&&pcRoomOK(r)&&!out.some(o=>o[0]===r))out.push([r,nm]);return out;}
const PC_WALL={window:o=>(o[3]||180)/2+30,frame:()=>110,poster:()=>95,map:()=>170,board:()=>130,notes:()=>90,trophies:()=>80,shelf:()=>90,polerack:()=>60,recwall:()=>200,pendant:()=>50,lights:()=>0};
function pcFreeX(room){const h=G.hub,keep=h.room;h.room=room;let R=null;try{R=hubRoom();}catch(e){}h.room=keep;if(!R)return null;const w=R.w||1280;
 const blocks=[];for(const p of R.props||[]){const f=PC_WALL[p[0]];if(f){const r=f(p);if(r)blocks.push([p[1]-r,p[1]+r]);}}for(const d of R.doors||[])blocks.push([d.x-90,d.x+90]);
 for(const hg of G.save.hung||[])if(hg.room===room)blocks.push([hg.x-110,hg.x+110]);
 for(let x=180;x<w-150;x+=20){if(!blocks.some(b=>x+80>b[0]&&x-80<b[1]))return x;}return null;}
function pcHang(p,room){const s=G.save;s.hung=(s.hung||[]).filter(hg=>hg.p!==p.id);const x=pcFreeX(room);if(x==null){PC.gal.msg='No space left on that wall.';PC.gal.msgT=180;return;}
 s.hung.push({p:p.id,room,x,at:G.hub.next|0,seen:{}});saveGame();PC.gal.msg='Hung up! Go on a mission, then see what everyone thinks.';PC.gal.msgT=240;SFX.select();}
function pcDrawGallery(X,Y,Wd,Hd){const s=G.save,L=s.paintings||[],g=PC.gal;
 if(!L.length){pcText('No paintings yet.',X+Wd/2,Y+Hd/2-20,20,'#555','center','700');pcButton(X+Wd/2-70,Y+Hd/2+10,140,34,'Open Paint',()=>pcLaunch('paint'),{bold:true});return;}
 g.sel=clamp(g.sel,0,L.length-1);const TW=160,TH=100,cols=4;const rows=Math.ceil(L.length/cols);g.scroll=clamp(g.scroll||0,0,Math.max(0,rows-3));
 if(PC.wheel&&pcHover(X,Y,TW*cols+80,Hd)){g.scroll=clamp(g.scroll+PC.wheel,0,Math.max(0,rows-3));PC.wheel=0;}
 L.forEach((p,i)=>{const r=Math.floor(i/cols)-g.scroll,c=i%cols;if(r<0||r>=3)return;const x=X+16+c*(TW+18),y=Y+16+r*(TH+40);const hv=pcBtn(x,y,TW,TH,()=>{g.sel=i;});
  pcRect(x-4,y-4,TW+8,TH+8,g.sel===i?'#2a7de1':hv?'#9cc4ee':'#ddd');const im=pcImg(p);if(im)ctx.drawImage(im,x,y,TW,TH);else pcRect(x,y,TW,TH,'#fff');
  const hg=(s.hung||[]).find(q=>q.p===p.id);pcText(hg?'On the wall · '+((pcHangRooms().find(e=>e[0]===hg.room)||[0,hg.room])[1]):'painting '+(i+1),x+TW/2,y+TH+16,12,hg?'#1a7a2a':'#666','center',hg?'700':'400');});
 if(rows>3){pcButton(X+16+cols*(TW+18)-10,Y+16,26,22,'▲',()=>{g.scroll=Math.max(0,g.scroll-1);});pcButton(X+16+cols*(TW+18)-10,Y+Hd-70,26,22,'▼',()=>{g.scroll=Math.min(rows-3,g.scroll+1);});}
 // side panel
 const p=L[g.sel],sx=X+Wd-230,sw=214;pcRect(sx,Y+12,sw,Hd-24,'#f5f7fa','#ccc');const im=pcImg(p);if(im)ctx.drawImage(im,sx+12,Y+24,sw-24,(sw-24)*0.625);
 let y=Y+24+(sw-24)*0.625+16;pcText('Hang it in…',sx+12,y,13,'#555','left','700');y+=14;
 for(const [r,nm] of pcHangRooms()){pcButton(sx+12,y,sw-24,30,nm,()=>pcHang(p,r));y+=34;}
 const hg=(s.hung||[]).find(q=>q.p===p.id);
 y+=6;pcButton(sx+12,y,(sw-30)/2,30,'Take down',()=>{s.hung=(s.hung||[]).filter(q=>q.p!==p.id);saveGame();},{dis:!hg});pcButton(sx+18+(sw-30)/2,y,(sw-30)/2,30,'Edit',()=>{pcPaintInit(p);PC.app='paint';});y+=36;
 pcButton(sx+12,y,sw-24,30,g.confirm===p.id?'Click again to delete':'Delete',()=>{if(g.confirm===p.id){s.paintings.splice(g.sel,1);s.hung=(s.hung||[]).filter(q=>q.p!==p.id);g.confirm=null;saveGame();}else g.confirm=p.id;});
 if(g.msgT>0)pcText(g.msg,X+16,Y+Hd-14,13,'#1a7a2a','left','700');}
// ===================== DESKTOP + WINDOWS =====================
function pcWallpaper(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#10183a');g.addColorStop(0.6,'#2a3f8a');g.addColorStop(1,'#f7a24a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalAlpha=0.18;ctx.fillStyle='#000';for(let i=0;i<14;i++){const x=(hash(i*7+1)*W)|0,y=(H*0.55+hash(i*3+2)*H*0.3)|0,r=20+hash(i+9)*60;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
 ctx.globalAlpha=1;ctx.fillStyle='#0a0d1a';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=40)ctx.lineTo(x,H-60-((hash(x*0.37)*140)|0));ctx.lineTo(W,H);ctx.fill();
 ctx.globalAlpha=0.12;ctx.font=`900 120px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('STICK STORY',W/2,H*0.42);ctx.font=`900 36px ${FONT}`;ctx.fillText('THREADS OF INK',W/2,H*0.42+56);
 ctx.globalAlpha=0.9;stroke('#f7d21a',7);const sx=W*0.78,sy=H-170;circ(sx,sy-58,11);line(sx,sy-47,sx,sy-12);line(sx,sy-12,sx-10,sy+12);line(sx,sy-12,sx+10,sy+12);line(sx,sy-38,sx-14,sy-24);line(sx,sy-38,sx+14,sy-26);
 stroke('#1c2d8f',5);ctx.beginPath();ctx.moveTo(sx-6,sy-48);ctx.quadraticCurveTo(sx-30,sy-52+Math.sin(G.t*0.05)*4,sx-48,sy-44);ctx.stroke();ctx.restore();}
function pcDraw(){const h=G.hub,st=h.pc;PC.btns=[];PC_APPS=pcApps();ctx.save();
 if(st.boot>0){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const k=1-st.boot/70;pcIcon('start',W/2-36,H/2-80,72);pcText('InkOS',W/2,H/2+24,30,'#fff','center','300');
  for(let i=0;i<5;i++){ctx.globalAlpha=0.3+0.7*((Math.floor(G.t/6)-i)%5===0?1:0.2);ctx.fillStyle='#fff';circ(W/2-40+i*20,H/2+80,4,true);}ctx.restore();return;}
 pcWallpaper();
 // desktop icons
 PC_APPS.forEach(([k,nm],i)=>{const x=28+Math.floor(i/6)*104,y=22+(i%6)*100;const hv=pcBtn(x-8,y-6,96,96,()=>pcLaunch(k));if(hv){ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(x-8,y-6,96,96);ctx.strokeStyle='rgba(255,255,255,0.4)';ctx.strokeRect(x-8,y-6,96,96);}
  pcIcon(k,x+16,y,48);ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=4;pcText(nm,x+40,y+68,14,'#fff','center','600');ctx.restore();});
 // hint
 if(!PC.app){ctx.save();ctx.globalAlpha=0.85;pcRect(W-360,24,336,58,'rgba(10,14,30,0.75)');pcText('Click an app. Esc or the power button',W-192,44,13,'#fff','center');pcText('in Start closes the PC.',W-192,64,13,'#fff','center');ctx.restore();}
 // window
 if(PC.app){const nm=(PC_APPS.find(a=>a[0]===PC.app)||[0,''])[1];const X=150,Y=40,Wd=980,Hd=600;
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=30;pcRect(X,Y,Wd,Hd,'#f0f0f0');ctx.restore();pcRect(X,Y,Wd,Hd,'rgba(0,0,0,0)','#555');
  pcRect(X,Y,Wd,34,'#fff');pcIcon(PC.app,X+10,Y+7,20);pcText(nm+(PC.app==='notepad'?' — '+pcNoteName(pcNotes()[PC.note.sel],PC.note.sel):PC.app==='paint'&&PC.paint.dirty?' — unsaved':''),X+38,Y+17,13,'#111');
  const xh=pcBtn(X+Wd-46,Y,46,34,()=>{pcSaveNote();PC.app=null;});pcRect(X+Wd-46,Y,46,34,xh?'#e81123':'#fff');stroke(xh?'#fff':'#111',1.5);line(X+Wd-28,Y+12,X+Wd-18,Y+22);line(X+Wd-18,Y+12,X+Wd-28,Y+22);
  pcRect(X+Wd-92,Y,46,34,'#fff');stroke('#111',1.5);ctx.strokeRect(X+Wd-74,Y+12,10,10);pcRect(X+Wd-138,Y,46,34,'#fff');line(X+Wd-120,Y+17,X+Wd-110,Y+17);
  const cX=X+1,cY=Y+34,cW=Wd-2,cH=Hd-35;
  if(PC.app==='coop'&&typeof pcDrawCoop==='function')pcDrawCoop(cX,cY,cW,cH);else if(PC.app==='ach'&&typeof pcDrawAch==='function')pcDrawAch(cX,cY,cW,cH);else if(PC.app==='theater'&&typeof pcDrawTheater==='function')pcDrawTheater(cX,cY,cW,cH);else if(PC.app==='news')pcDrawNews(cX,cY,cW,cH);else if(PC.app==='patch')pcDrawPatch(cX,cY,cW,cH);else if(PC.app==='messages')pcDrawMsgs(cX,cY,cW,cH);else if(PC.app==='dash')pcDrawDash(cX,cY,cW,cH);else if(PC.app==='lore')pcDrawLore(cX,cY,cW,cH);else if(PC.app==='notepad')pcDrawNotepad(cX,cY,cW,cH);else if(PC.app==='paint')pcDrawPaint(cX,cY,cW,cH);else if(PC.app==='gallery')pcDrawGallery(cX,cY,cW,cH);}
 // taskbar
 const ty=H-44;pcRect(0,ty,W,44,'rgba(20,24,40,0.92)');const sh=pcBtn(0,ty,52,44,()=>{PC.start=!PC.start;});if(sh||PC.start)pcRect(0,ty,52,44,'rgba(255,255,255,0.15)');pcIcon('start',12,ty+8,28);
 PC_APPS.forEach(([k,nm],i)=>{const x=64+i*52;const hv=pcBtn(x,ty,48,44,()=>pcLaunch(k));if(hv||PC.app===k)pcRect(x,ty,48,44,'rgba(255,255,255,'+(PC.app===k?0.2:0.1)+')');if(PC.app===k)pcRect(x+10,ty+40,28,3,'#7ac0ff');pcIcon(k,x+10,ty+8,28);});
 const d=new Date();pcText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),W-20,ty+15,13,'#fff','right');pcText(d.toLocaleDateString(),W-20,ty+31,11,'#ccd','right');
 pcText('Chapter '+dispCh(hubNextIdx()+1)+' next',W-120,ty+22,12,'#9ab','right');
 // start menu
 if(PC.start){const mx=0,my=ty-330,mw=300,mh=330;pcRect(mx,my,mw,mh,'rgba(28,32,52,0.97)','#445');pcText((pcName(h.lead)||'Player'),mx+60,my+30,16,'#fff','left','700');ctx.fillStyle=(CHARS[h.lead]||CAST[h.lead]||{}).color||'#fff';circ(mx+32,my+30,14,true);
  PC_APPS.forEach(([k,nm],i)=>{const y=my+64+i*46;const hv=pcBtn(mx,y,mw,44,()=>pcLaunch(k));if(hv)pcRect(mx,y,mw,44,'rgba(255,255,255,0.12)');pcIcon(k,mx+20,y+8,28);pcText(nm,mx+62,y+22,15,'#fff');});
  const py=my+mh-54;const hv=pcBtn(mx,py,mw,48,()=>pcClose());if(hv)pcRect(mx,py,mw,48,'rgba(255,80,80,0.2)');pcIcon('power',mx+20,py+10,28);pcText('Shut down',mx+62,py+24,15,'#fff');}
 pcErrDraw();
 // cursor
 ctx.fillStyle='#fff';stroke('#000',1.5);ctx.beginPath();const X0=PC.cx,Y0=PC.cy;ctx.moveTo(X0,Y0);ctx.lineTo(X0,Y0+20);ctx.lineTo(X0+5,Y0+15);ctx.lineTo(X0+9,Y0+24);ctx.lineTo(X0+12,Y0+23);ctx.lineTo(X0+8,Y0+14);ctx.lineTo(X0+15,Y0+14);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();}
function pcUpdate(){const h=G.hub,st=h.pc;st.t++;if(PC.gal.msgT>0)PC.gal.msgT--;
 if(st.boot>0){st.boot--;PC.keys=[];PC.mouseClick=false;return;}
 const typing=pcTyping();
 if(PC.app==='notepad')pcNoteKeys();else if(PC.app==='dash')pcDashKeys();else if(PC.app==='coop'&&typeof pcCoopKeys==='function')pcCoopKeys();
 else for(const k of PC.keys){if(PC.app==='paint'&&k.ctrl&&(k.code==='KeyZ'||k.code==='KeyY')){const P=PC.paint;if(k.code==='KeyZ'&&!k.shift){if(P.undo&&P.undo.length){P.redo=P.redo||[];P.redo.push(P.cx.getImageData(0,0,PC_PW,PC_PH));P.cx.putImageData(P.undo.pop(),0,0);P.dirty=true;}}else if(P.redo&&P.redo.length){P.undo.push(P.cx.getImageData(0,0,PC_PW,PC_PH));P.cx.putImageData(P.redo.pop(),0,0);P.dirty=true;}continue;}if(k.key==='Escape'){if(PC.start)PC.start=false;else if(PC.app){PC.app=null;}else{pcClose();PC.keys=[];return;}}}
 PC.keys=[];
 // keyboard / gamepad cursor
 if(!typing){let vx=0,vy=0;if(down('left'))vx--;if(down('right'))vx++;if(down('up'))vy--;if(down('down'))vy++;if(vx||vy){st.spd=Math.min(16,(st.spd||4)+0.6);PC.cx=clamp(PC.cx+vx*st.spd,0,W-2);PC.cy=clamp(PC.cy+vy*st.spd,0,H-2);}else st.spd=4;}
 const padClick=!typing&&(pressed('confirm')||pressed('attack'));const padHeld=!typing&&(down('confirm')||down('attack'));
 if(!typing&&pressed('back')&&!Input.keys.Escape){if(PC.start)PC.start=false;else if(PC.app)PC.app=null;else{pcClose();return;}}
 const click=PC.mouseClick||padClick;PC.mouseClickWas=PC.mouseClick;PC.mouseClick=false;const held=PC.mouseDown||padHeld;
 if(PC.app==='paint'&&pcPaintUpdate(held,click))return;
 if(PC.app==='dash'){pcDashUpdate(PC.mouseClickWas);}
 pcErrTick();
 if(click){let hit=null;for(let i=PC.btns.length-1;i>=0;i--){const b=PC.btns[i];if(PC.cx>=b.x&&PC.cx<=b.x+b.w&&PC.cy>=b.y&&PC.cy<=b.y+b.h){hit=b;break;}}
  if(hit){hit.fn();SFX.blip&&SFX.blip();}else if(PC.start)PC.start=false;}
 PC.wheel=0;}
// ---- hook into the house ----
{const _uh=updHub;updHub=function(){const h=G.hub;if(h&&h.pc){G.t++;boilFrame=Math.floor(G.t/5);pcUpdate();return;}
  if(h&&h.pcBack&&!h.idx){h.pcBack=false;pcOpen();h.pc.boot=0;return;}
  if(h&&pcOn()&&!h.say&&!h.menu&&!h.idx&&!(h.fade>0)){const nr=hubNear();if(nr&&nr.kind==='door'&&(nr.d.to==='__pc'||nr.d.indexPc)&&(pressed('up')||pressed('confirm')||pressed('attack'))){pcOpen();return;}}
  const before=h&&h.cast?h.cast.map(c=>c.talk|0):null;const r=_uh.apply(this,arguments);
  if(h&&before&&h.say&&pcOn())h.cast.forEach((c,i)=>{if((c.talk|0)!==before[i])pcComment(c);});
  return r;};}
{const _dh=drawHub;drawHub=function(){const _t=text;if(pcOn())text=function(s,...a){if(typeof s==='string')s=s.replace('Open the Index','Use PC');return _t(s,...a);};let r;try{r=_dh.apply(this,arguments);}finally{text=_t;}const h=G.hub;if(h&&h.pc){ctx.save();ctx.setTransform(1,0,0,1,0,0);pcDraw();ctx.restore();}return r;};}
// (no menu entry: the PC lives in Blue's house and in the workshop, where the Index desk was)
// where the PC is: Blue's house (the base) has one — in the workshop where the Index desk was once that room exists, in the hall before that.
// In Part 4: Blue's hideout (on the desk in the living room) and the cabin workshop (where the Index was). Using the Index desk opens the PC; the Index is an app inside it.
function pcPart4(){const h=G.hub;return h&&hubPartOf(h.next|0)===3;}
function pcHasWorkshop(){return typeof clRoom==='function'&&!!clRoom('workshop');}
{const _hr=hubRoom;hubRoom=function(){let R=_hr.apply(this,arguments);const h=G.hub;if(!R||!h||!pcOn()||!R.doors)return R;
  if(h.room==='hall'&&!pcPart4()&&!R.doors.some(d=>d.indexPc)&&!pcHasWorkshop()){if(!R.doors.some(d=>d.to==='__pc')){const blocks=(R.doors||[]).map(d=>[d.x-110,d.x+110]).concat((R.props||[]).filter(p=>!['window','poster','frame','lights','map','board','notes','rug','pendant'].includes(p[0])).map(p=>[p[1]-90,p[1]+90]));let x=null;for(let t=300;t<(R.w||1280)-200;t+=20){if(!blocks.some(b=>t>b[0]&&t<b[1])){x=t;break;}}R.doors.push({x:x==null?380:x,to:'__pc',kind:'pc',label:'Use PC'});}}
  for(const d of R.doors)if(d.indexPc)d.label='Use PC';
  if(h.room==='b_living'&&pcPart4()){const dk=(R.props||[]).find(o=>o[0]==='desk');if(dk){if(!R.__pcv)R.__pcv=Object.assign({},R,{props:R.props.filter(o=>o!==dk),doors:R.doors.concat([{x:dk[1],to:'__pc',kind:'pc',label:'Use PC'}])});return R.__pcv;}}
  return R;};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(!(d.kind==='pc'||(d.indexPc&&pcOn())))return _dd.apply(this,arguments);const x=d.x;ctx.save();
  // chair
  ctx.fillStyle='#2a2a34';ctx.fillRect(x+44,base-74,40,10);ctx.fillRect(x+76,base-130,10,60);stroke('#111',3);ctx.strokeRect(x+44,base-74,40,10);ctx.strokeRect(x+76,base-130,10,60);line(x+64,base-64,x+64,base-12);line(x+48,base-6,x+80,base-6);
  // desk
  ctx.fillStyle='#8a5a32';ctx.fillRect(x-90,base-80,180,12);ctx.fillRect(x-84,base-68,12,68);ctx.fillRect(x+72,base-68,12,68);ctx.fillRect(x-84,base-68,60,44);stroke('#16110c',4);ctx.strokeRect(x-90,base-80,180,12);ctx.strokeRect(x-84,base-68,60,44);ctx.fillStyle='#d4a017';ctx.fillRect(x-58,base-48,10,4);
  // tower + monitor + keyboard
  ctx.fillStyle='#22252e';ctx.fillRect(x+48,base-130,26,50);ctx.strokeRect(x+48,base-130,26,50);ctx.fillStyle=G.t%60<40?'#4af':'#16a';circ(x+61,base-90,2.5,true);
  ctx.fillStyle='#22252e';ctx.fillRect(x-12,base-104,24,24);ctx.fillRect(x-62,base-186,124,84);ctx.strokeRect(x-62,base-186,124,84);
  const g=ctx.createLinearGradient(0,base-180,0,base-108);g.addColorStop(0,'#10183a');g.addColorStop(0.6,'#2a3f8a');g.addColorStop(1,'#f7a24a');ctx.fillStyle=g;ctx.fillRect(x-56,base-180,112,72);
  for(let i=0;i<3;i++){ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillRect(x-50,base-174+i*18,10,10);}ctx.fillStyle='rgba(20,24,40,0.9)';ctx.fillRect(x-56,base-114,112,6);
  ctx.fillStyle='#ddd';ctx.fillRect(x-40,base-88,64,7);ctx.strokeStyle='#333';ctx.lineWidth=2;ctx.strokeRect(x-40,base-88,64,7);ctx.fillStyle='#ddd';ctx.beginPath();ctx.ellipse(x+34,base-85,5,3.5,0,0,TAU);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.12+(near?0.1:0);ctx.fillStyle='#6a8aff';ctx.beginPath();ctx.ellipse(x,base-140,110,70,0,0,TAU);ctx.fill();ctx.restore();
  if(near){ctx.globalAlpha=0.5+0.3*Math.sin(G.t*0.2);ctx.fillStyle='#fff';circ(x,base-206,6,true);}
  ctx.restore();};}
// ---- paintings on the wall ----
{const _rb=roomBg;roomBg=function(R,cx){const r=_rb.apply(this,arguments);const h=G.hub;if(!h||!pcOn())return r;
  for(const hg of G.save.hung||[]){if(hg.room!==h.room)continue;const p=(G.save.paintings||[]).find(q=>q.id===hg.p);if(!p)continue;const x=hg.x-cx,y=HUB_FLOOR-300;if(x<-120||x>W+120)continue;
   ctx.save();ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(x-80+6,y-50+6,160,100);ctx.fillStyle='#6a4422';ctx.fillRect(x-84,y-54,168,108);ctx.fillStyle='#8a5a32';ctx.fillRect(x-78,y-48,156,96);
   const im=pcImg(p);if(im)ctx.drawImage(im,x-72,y-42,144,84);else{ctx.fillStyle='#fff';ctx.fillRect(x-72,y-42,144,84);}stroke('#16110c',3);ctx.strokeRect(x-84,y-54,168,108);ctx.strokeRect(x-72,y-42,144,84);
   stroke('#16110c',2);line(x-30,y-54,x,y-84);line(x+30,y-54,x,y-84);ctx.fillStyle='#d4a017';circ(x,y-84,3,true);ctx.restore();}
  return r;};}
// ---- what people say about your art ----
const PC_VOICE={blue:{me:["Is that ME? Of course it's me. Nobody else is this cool.","Okay, the lightning on me is a nice touch. Very accurate."],pal:"That's {X}! You nailed the face. Well. The circle.",empty:"Bold. Mostly empty. Very... deep, I guess?",full:"You used the WHOLE canvas. Respect.",col:"So much {C}. I'd have gone with blue. Just saying.",any:["Not bad. Not as good as me, but not bad."]},
 pink:{me:["Is that me?! Aww, you even got the bow!","You painted me... I'm keeping this forever."],pal:"Oh, that's {X}! It's so cute!",empty:"I like how calm it is. Lots of room to breathe.",full:"It's so full and colourful! I love it!",col:"All that {C}... it makes me happy just looking at it.",any:["It's beautiful. Really. You should paint more!"]},
 green:{me:["That is me. The pole is... a fair interpretation.","You painted me meditating? ...Or falling. Either way, thank you."],pal:"{X}. A good likeness. Simple and honest.",empty:"Empty space is part of the art too.",full:"Every corner filled. Like a busy mind.",col:"The {C} is calming. Hang it where the light hits.",any:["There is patience in this. I can tell."]},
 cyan:{me:["Is that me? I look... important. I like it.","Hey, that's me! Did you scan me or something?"],pal:"That's {X}, right? The proportions are... creative.",empty:"Minimalist. Saves ink. Smart.",full:"High coverage. You really went for it.",col:"Interesting choice, all that {C}.",any:["Hm. I'd frame it better, but the painting's good."]},
 navy:{me:["...You painted me. I'll allow it.","That's me. Standing straight, too. Good."],pal:"{X}. Recognisable. Acceptable work.",empty:"Restrained. Disciplined. I approve.",full:"No wasted space. Efficient.",col:"A lot of {C}. Hm.",any:["Not bad. Keep practising."]},
 brown:{me:["Is that ME? Look at that smile! Ha ha!","A portrait of the great Brown! Finally, art worth seeing!"],pal:"That's {X}! Ha! You got the silly bit right!",empty:"It's a painting of a ghost! ...Right?",full:"WOW! Colours EVERYWHERE! Like a circus!",col:"So much {C}! It's like a circus tent!",any:["Bravo! Bravo! An encore!"]},
 orange:{me:["Is that me with my guitar? This rocks!","Me! You painted ME! Can it go on an album cover?"],pal:"That's {X}! Totally an album cover.",empty:"Quiet. Like the pause before the drop.",full:"Loud painting. I like loud.",col:"That {C} has a beat to it, you know?",any:["Sick painting. Seriously."]},
 violet:{me:["Is... is that me? Oh. Oh, that's lovely.","You painted me. Thank you. Really."],pal:"That's {X}, isn't it? You see people kindly.",empty:"It's gentle. I like gentle things.",full:"It's so alive. Every inch of it.",col:"The {C} is beautiful.",any:["I love it. You have a good eye."]},
 _:{me:["Is that me? Ha, I love it!"],pal:"That's {X}! Nice.",empty:"Very... minimal.",full:"Wow, you filled the whole thing!",col:"Lots of {C}. I like it.",any:["Nice painting! Did you do that?"]}};
function pcComment(c){const h=G.hub,s=G.save;if(!s.hung||!s.hung.length)return;
 const hg=s.hung.filter(q=>q.room===c.room&&Math.abs(q.x-c.x)<340&&(h.next|0)>(q.at|0)&&!(q.seen||{})[c.id]).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x))[0];if(!hg)return;
 const p=(s.paintings||[]).find(q=>q.id===hg.p);if(!p)return;const an=p.an||{cov:0.3,dom:'grey',chars:[]};const V=PC_VOICE[c.id]||PC_VOICE._;
 const mood=typeof clMood==='function'?clMood():'cozy';let line;const pick=a=>a[Math.floor(Math.random()*a.length)];
 const others=(an.chars||[]).filter(id=>id!==c.id&&pcName(id));
 if((an.chars||[]).includes(c.id))line=pick(V.me);else if(others.length)line=V.pal.replace('{X}',pcName(others[0]));else if(an.cov<0.06)line=V.empty;else if(an.cov>0.75)line=V.full;else if(an.dom&&an.dom!=='white'&&Math.random()<0.7)line=V.col.replace('{C}',an.dom);else line=pick(V.any);
 if(mood==='grief'||mood==='sad')line=(an.chars||[]).includes(c.id)?"You painted me. ...Thank you. I needed something good today.":"...You painted this? It's nice. It helps, having something nice on the wall.";
 hg.seen=hg.seen||{};hg.seen[c.id]=true;saveGame();
 h.say.lines=[line];h.say.n=0;h.say.i=0;c.talk=Math.max(0,(c.talk|0)-1);}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.pc=(s.pc||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Home PC',label:'Home PC: '+N[s.pc||'on'],value:N[s.pc||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Home PC']='On: the Index desk becomes a PC (Lore, Notepad, Paint, Gallery, and the Index as an app). Hang paintings on the walls and people will talk about them. Off: no PC.';
  return out;};}

// ===================== MESSAGES =====================
// Texts from the people living with you, one batch per finished chapter, in the mood that chapter ended on. Reply with a tap.
const PC_MSG={cozy:["Nice work at {place} today.","Hey. {ch} went pretty well, huh?","Home safe. That's what matters.","I saved you some food. Don't tell the others.","Remind me never to go back to {place}."],
 sad:["Hey. You okay after today?","I keep thinking about {ch}. Are you alright?","No need to talk. Just... I'm here if you want.","That was a hard one. Get some rest."],
 grief:["I can't sleep. Are you awake?","I keep thinking about them.","...Hey. Just wanted to say I'm glad you're still here.","We'll get through this. I don't know how yet. But we will."],
 tense:["{next} is next. Are we ready?","I've been going over the plan for {next}. Can we talk?","Don't do anything reckless out there.","Get some sleep. Big day tomorrow."],
 hopeful:["WE DID IT!!","Best day in ages. {place} won't know what hit it.","Okay that was AMAZING.","Movie night to celebrate? Say yes."]};
const PC_REPLY={cozy:[["😄 Yeah!","Ha! Knew you'd say that."],["Thanks for having my back.","Always. That's the deal."],["Too tired. Night!","Night! Sleep well."]],
 sad:[["I'm okay. Thanks.","Okay. Come find me if that changes."],["Not really.","...Want to sit together for a bit? Couch is free."],["❤","❤"]],
 grief:[["I'm awake.","Good. I mean— not good. You know what I mean. Thanks."],["I miss them too.","...Yeah. Every second."],["We will.","Okay. I'm holding you to that."]],
 tense:[["We're ready.","Good. I believe you."],["Let's go over it.","Living room, five minutes. Bring snacks."],["I'll be careful.","You'd better."]],
 hopeful:[["YES!!!","Hahaha I knew it!"],["Movie night!","I'll make popcorn. You pick."],["I'm so proud of us.","Me too. Really."]]};
function pcFriends(){const h=G.hub;return (h&&h.cast||[]).map(c=>c.id).filter(id=>id!==h.lead&&pcName(id));}
function pcMsgs(){const done=pcDone(),fr=pcFriends();if(!fr.length)return {};const th={};const sv=G.save;sv.msgR=sv.msgR||{};
 const moodOf=i=>(typeof clGriefCh==='function'&&clGriefCh(i))?'grief':(typeof hmChapterMood==='function'?hmChapterMood(i):'cozy');
 const used={};done.slice(-10).forEach((i,k)=>{const ch=CHAPTERS[i],mood=moodOf(i),L=PC_MSG[mood]||PC_MSG.cozy;const end=S[(CH_CUTS[i]||[])[2]]||[];
  const spk=[...new Set(end.filter(s=>s[0]==='say').map(s=>s[1]))].filter(id=>fr.includes(id));const from=spk.length?spk[(i*7)%spk.length]:fr[(i*5)%fr.length];
  const nx=CHAPTERS[Math.min(i+1,CHAPTERS.length-1)];const u=used[from+mood]=(used[from+mood]|0)+1;const t=L[(i+u*2+from.length)%L.length].replace('{place}',pcPlace(i)||ch.name).replace('{ch}',ch.name).replace('{next}',nx?nx.name:'the next one');
  const key='m'+i+from;(th[from]=th[from]||[]).push({key,i,t,mood});});
 return th;}
function pcUnread(){const sv=G.save;const th=pcMsgs();let n=0;for(const id in th)for(const m of th[id])if(!(sv.msgRead||{})[m.key])n++;return n;}
function pcDrawMsgs(X,Y,Wd,Hd){const th=pcMsgs(),sv=G.save,M=PC.msg||(PC.msg={sel:null});sv.msgRead=sv.msgRead||{};sv.msgR=sv.msgR||{};const ids=Object.keys(th);
 if(!ids.length){pcText('No messages yet.',X+Wd/2,Y+Hd/2,20,'#666','center','700');return;}
 if(!M.sel||!th[M.sel])M.sel=ids.slice().sort((a,b)=>th[b][th[b].length-1].i-th[a][th[a].length-1].i)[0];
 const LW=280;pcRect(X,Y,LW,Hd,'#f3f5f7');pcRect(X+LW,Y,1,Hd,'#ccc');
 ids.sort((a,b)=>th[b][th[b].length-1].i-th[a][th[a].length-1].i).forEach((id,k)=>{const y=Y+8+k*64;if(y>Y+Hd-60)return;const on=id===M.sel;const hv=pcBtn(X,y,LW,60,()=>{M.sel=id;});if(on||hv)pcRect(X+4,y,LW-8,60,on?'#d6e8fb':'#e8eef4');
  const col=(CHARS[id]||CAST[id]||{}).color||'#888';ctx.fillStyle=col;circ(X+34,y+30,20,true);stroke('#222',2);circ(X+34,y+26,8);
  const last=th[id][th[id].length-1];const unread=th[id].filter(m=>!sv.msgRead[m.key]).length;pcText(pcName(id),X+64,y+20,15,'#111','left',unread?'700':'600');
  pcText(last.t.length>28?last.t.slice(0,27)+'…':last.t,X+64,y+42,12,unread?'#111':'#777','left',unread?'600':'400');if(unread){ctx.fillStyle='#2a7de1';circ(X+LW-22,y+30,10,true);pcText(String(unread),X+LW-22,y+31,11,'#fff','center','700');}});
 // thread
 const id=M.sel,list=th[id],cx=X+LW+1,cw=Wd-LW-1;pcRect(cx,Y,cw,50,'#fff');ctx.fillStyle=(CHARS[id]||CAST[id]||{}).color||'#888';circ(cx+30,Y+25,15,true);pcText(pcName(id),cx+54,Y+25,16,'#111','left','700');pcRect(cx,Y+50,cw,1,'#ddd');
 const rows=[];for(const m of list){sv.msgRead[m.key]=1;rows.push({who:'them',t:m.t,tag:'after Ch. '+dispCh(m.i+1)});const r=sv.msgR[m.key];const R=(PC_REPLY[m.mood]||PC_REPLY.cozy);if(r!=null&&R[r]){rows.push({who:'me',t:R[r][0]});rows.push({who:'them',t:R[r][1]});}}
 // lay out from the bottom up
 const bottom=Y+Hd-(sv.msgR[list[list.length-1].key]==null?70:14);let y=bottom;ctx.save();ctx.beginPath();ctx.rect(cx,Y+52,cw,Hd-52);ctx.clip();
 for(let k=rows.length-1;k>=0;k--){const r=rows[k];const lines=pcWrap(r.t,cw*0.55,15);const bh=lines.length*20+16;y-=bh+(r.tag?18:8);if(y<Y+40)break;
  const bw=Math.min(cw*0.6,Math.max(...lines.map(l=>{ctx.font='400 15px '+PCF;return ctx.measureText(l).width;}))+26);const bx=r.who==='me'?cx+cw-bw-16:cx+16;
  ctx.fillStyle=r.who==='me'?'#2a7de1':'#e9e9ee';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,y,bw,bh,14):ctx.rect(bx,y,bw,bh);ctx.fill();
  lines.forEach((l,j)=>pcText(l,bx+13,y+18+j*20,15,r.who==='me'?'#fff':'#111','left'));if(r.tag)pcText(r.tag,r.who==='me'?bx+bw:bx+4,y+bh+10,10,'#999',r.who==='me'?'right':'left');}
 ctx.restore();
 const last=list[list.length-1];if(sv.msgR[last.key]==null){const R=PC_REPLY[last.mood]||PC_REPLY.cozy;let bx=cx+16;for(let j=0;j<R.length;j++){ctx.font='600 14px '+PCF;const w=ctx.measureText(R[j][0]).width+30;
   const hv=pcBtn(bx,Y+Hd-56,w,40,()=>{sv.msgR[last.key]=j;saveGame();});ctx.fillStyle=hv?'#2a7de1':'#fff';ctx.strokeStyle='#2a7de1';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,Y+Hd-56,w,40,20):ctx.rect(bx,Y+Hd-56,w,40);ctx.fill();ctx.stroke();
   pcText(R[j][0],bx+w/2,Y+Hd-36,14,hv?'#fff':'#2a7de1','center','600');bx+=w+10;}}
 if(!M.saved){M.saved=true;saveGame();}}
// ===================== INK DASH (minigame) =====================
// Run as your character over ink blobs and spikes, double-jump over the tall ones, grab ink drops. Gets faster. Best score is saved.
function pcDashNew(){return {x:0,spd:6,y:0,vy:0,jumps:0,obs:[],drops:[],t:0,score:0,over:false,started:false,next:60,ph:0,parts:[]};}
function pcDashJump(){const D=PC.dash;if(!D)return;if(D.over){PC.dash=pcDashNew();PC.dash.started=true;return;}D.started=true;if(D.jumps<2){D.vy=D.jumps?-11:-13.5;D.jumps++;SFX.jump&&SFX.jump();}}
function pcDashKeys(){for(const k of PC.keys){if(k.key==='Escape'){PC.app=null;continue;}if(k.key===' '||k.code==='Space'||k.key==='Space'||k.key==='ArrowUp'||k.key==='w'||k.key==='W'||k.key==='Enter'||k.key==='z')pcDashJump();}}
function pcDashUpdate(click){const D=PC.dash||(PC.dash=pcDashNew());if(click||(typeof lastDevice!=='undefined'&&lastDevice!=='kb'&&(pressed('jump')||pressed('confirm')||pressed('attack'))))pcDashJump();
 if(!D.started||D.over)return;D.t++;D.spd=6+D.t/600;D.x+=D.spd;D.score+=D.spd/10;D.ph+=D.spd*0.06;
 D.vy+=0.62;D.y=Math.min(0,D.y+D.vy);if(D.y>=0){D.vy=0;D.jumps=0;}
 if(--D.next<=0){const r=Math.random();D.obs.push(r<0.5?{x:900,w:34,h:26,k:'blob'}:r<0.8?{x:900,w:26,h:40,k:'spike'}:{x:900,w:30,h:78,k:'tall'});if(Math.random()<0.5)D.drops.push({x:960+Math.random()*120,y:-60-Math.random()*90});D.next=Math.max(38,70-D.t/120)+Math.random()*50;}
 for(const o of D.obs){o.x-=D.spd;if(o.x<150&&o.x+o.w>118&&-D.y<o.h-4){D.over=true;G.save.inkDash=Math.max(G.save.inkDash|0,D.score|0);saveGame();SFX.hurt&&SFX.hurt();}}
 for(const d of D.drops){d.x-=D.spd;if(!d.got&&Math.abs(d.x-134)<22&&Math.abs(d.y-(D.y-40))<34){d.got=true;D.score+=25;SFX.blip&&SFX.blip();}}
 D.obs=D.obs.filter(o=>o.x>-60);D.drops=D.drops.filter(d=>d.x>-40&&!d.got);}
function pcDrawDash(X,Y,Wd,Hd){const D=PC.dash||(PC.dash=pcDashNew());const gy=Y+Hd-120,col=(CHARS[G.hub.lead]||CAST[G.hub.lead]||{}).color||'#f7d21a';
 ctx.save();ctx.beginPath();ctx.rect(X,Y,Wd,Hd);ctx.clip();const g=ctx.createLinearGradient(0,Y,0,gy);g.addColorStop(0,'#141a3a');g.addColorStop(1,'#d9844a');ctx.fillStyle=g;ctx.fillRect(X,Y,Wd,Hd);
 ctx.fillStyle='#0a0d1a';for(let i=0;i<14;i++){const bx=X+((i*97-D.x*0.3)%(Wd+120)+Wd+120)%(Wd+120)-60,bh=60+hash(i*3.1)*140;ctx.fillRect(bx,gy-bh,70,bh);}
 ctx.fillStyle='#2a1a10';ctx.fillRect(X,gy,Wd,Hd);stroke('#f7a24a',3);line(X,gy,X+Wd,gy);for(let i=0;i<20;i++){const lx=X+((i*80-D.x)%Wd+Wd)%Wd;stroke('rgba(247,162,74,0.3)',2);line(lx,gy+20,lx+30,gy+20);}
 const ox=X+50;for(const o of D.obs){const x=ox+o.x-50;ctx.fillStyle='#050505';if(o.k==='blob'){ctx.beginPath();ctx.ellipse(x+o.w/2,gy,o.w/2,o.h,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';circ(x+o.w/2-6,gy-o.h*0.55,3,true);circ(x+o.w/2+6,gy-o.h*0.55,3,true);}
  else if(o.k==='spike'){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+o.w/2,gy-o.h);ctx.lineTo(x+o.w,gy);ctx.fill();}else{ctx.fillRect(x+6,gy-o.h,o.w-12,o.h);ctx.beginPath();ctx.ellipse(x+o.w/2,gy-o.h,o.w/2,10,0,0,TAU);ctx.fill();}}
 for(const d of D.drops){const x=ox+d.x-50,y=gy+d.y;ctx.fillStyle='#1e9bff';ctx.beginPath();ctx.moveTo(x,y-12);ctx.quadraticCurveTo(x+9,y+2,x,y+8);ctx.quadraticCurveTo(x-9,y+2,x,y-12);ctx.fill();}
 // runner
 const px=ox+84,py=gy+D.y;const air=D.y<0;const pose=air?(D.vy<0?POSE.jump:POSE.fall):runPose(D.ph,1);try{drawStick({x:px,y:py,pose,facing:1,color:col,scale:1,seed:3});}catch(e){stroke(col,5);circ(px,py-60,10);line(px,py-50,px,py-25);line(px,py-25,px-8,py);line(px,py-25,px+8,py);}
 ctx.restore();
 pcText('Score '+(D.score|0),X+20,Y+26,20,'#fff','left','700');pcText('Best '+Math.max(G.save.inkDash|0,D.over?D.score|0:0),X+Wd-20,Y+26,16,'#ffd28a','right','600');
 if(!D.started)pcText('Space / click to jump  ·  jump twice for tall ones',X+Wd/2,Y+Hd/2-40,20,'#fff','center','700');
 if(D.over){pcRect(X+Wd/2-200,Y+Hd/2-90,400,120,'rgba(0,0,0,0.7)');pcText('SPLAT!',X+Wd/2,Y+Hd/2-56,34,'#fff','center','900');pcText('Score '+(D.score|0)+'  ·  jump to try again',X+Wd/2,Y+Hd/2-12,16,'#ddd','center');}}

// ===================== INK NEWS =====================
// The city's paper, written as things happen: every world you've been to makes the news (ink takes over, streets vanish, the clock stops).
// When the world is being erased, the paper — and the whole PC — starts to break.
const PC_NEWS={night:["Strange ink stains spreading on city streets","Residents report 'a blue blur' on the rooftops at night"],sky:["Rooftop chase seen from three blocks away","Skyline flicker: 'like the buildings blinked,' says witness"],
 hall:["Old training hall reopens; nobody signed the lease"],thunder:["Freak lightning storm circles Thunder Peak","Power out across the north side for the third night"],lava:["Ember Wastes heatwave: ink boiling in the cracks","Firefighters baffled by flames that burn black"],
 void:["Entire block vanishes overnight","Officials 'not sure it was ever there'"],sketch:["Buildings found half-drawn on the east side","Pencil lines appear on bridges; city denies responsibility"],neon:["Neon District blackout: signs flicker the same word","Night market closes after 'shadows that walk'"],
 margin:["Maps now end at a place called The Margin","Taxi drivers refuse fares past the edge of the page"],erase:["█████ ███ ██████ — article could not be recovered","Whole streets missing from today's map"],ash:["Ash falls on the city for a week","Ash Kingdom: 'a throne made of embers,' survivor says"],
 grave:["Lanterns seen moving through the old graveyard","Cemetery keeper quits: 'they were reading the names'"],clock:["Clock tower stops at 11:59","Every watch in town runs one minute slow"],gold:["Gold dust found in the river","Golden halls appear in the hills, then vanish"],
 storm:["Storm warning extended for the sixth day","The storm doesn't move. Meteorologists 'confused'"],blood:["Red fields bloom overnight outside the city"],bone:["Bone Wastes: expedition returns early, won't say why"],rainy:["Day 40 of rain","Umbrella shortage hits the city"],
 ruin:["Old district collapses into ruins in a single night"],shadow:["Shadows reported moving on their own","Experts: 'do not follow your shadow if it leaves'"],desert:["Desert spreading where the park used to be"],escort:["Rooftop rescue caught on camera"],downtown:["Downtown streets fill with ink; schools closed"]};
const PC_NEWS_SIDE=["Ink Café adds Lava Cocoa to the menu","Groove Records restocks vinyl — 'come dance,' says owner","Plot for sale on Canal Street, ask inside","Navy's Dojo: free classes, strict teacher","Lost cat on Canal Street. Answers to 'Ink'","Weather: cloudy, chance of ink showers"];
function pcErased(){const d=pcDone();const last=d[d.length-1];const nx=typeof hubNextIdx==='function'?hubNextIdx():null;const th=i=>CHAPTERS[i]&&CHAPTERS[i].theme;return ['erase','void'].includes(th(last))||th(nx)==='erase';}
function pcGlitch(t,seed){if(!pcErased())return t;return t.split(' ').map((w,i)=>hash(seed*13+i*7+Math.floor(G.t/40))<0.28?'█'.repeat(Math.max(2,w.length)):w).join(' ');}
function pcNewsList(){const done=pcDone();const out=[];const mood=i=>(typeof clGriefCh==='function'&&clGriefCh(i))?'grief':(typeof hmChapterMood==='function'?hmChapterMood(i):'cozy');
 for(const i of done){const L=PC_NEWS[CHAPTERS[i].theme]||["Strange events reported at "+(pcPlace(i)||'the edge of town')];out.push({h:L[(i*3)%L.length],sub:L[(i*3+1)%L.length]!==L[(i*3)%L.length]?L[(i*3+1)%L.length]:'',place:pcPlace(i),i,mood:mood(i)});}
 out.reverse();return out;}
function pcDrawNews(X,Y,Wd,Hd){const N=PC.news||(PC.news={sel:0,scroll:0});const L=pcNewsList();const er=pcErased();
 pcRect(X,Y,Wd,Hd,'#f4f0e4');ctx.save();ctx.font=`900 46px Georgia,serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#111';ctx.fillText(er?'THE DAILY I█K':'THE DAILY INK',X+Wd/2,Y+44);ctx.restore();
 pcRect(X+20,Y+74,Wd-40,2,'#111');pcText('Chapter '+dispCh(hubNextIdx()+1)+' edition  ·  '+(L.length?L.length+' stories':'no news yet'),X+Wd/2,Y+90,12,'#555','center');pcRect(X+20,Y+102,Wd-40,1,'#111');
 if(!L.length){pcText('Nothing has happened yet. Lucky you.',X+Wd/2,Y+Hd/2,18,'#555','center');return;}
 const top=L[0];const lw=Wd*0.62;ctx.save();ctx.font='900 30px Georgia,serif';ctx.restore();
 const hl=pcWrap(pcGlitch(top.h.toUpperCase(),1),lw-40,28,'800');hl.forEach((l,k)=>pcText(l,X+30,Y+136+k*34,28,'#111','left','800'));let y=Y+136+hl.length*34+6;
 if(top.sub){pcText(pcGlitch(top.sub,2),X+30,y,17,'#333','left','600');y+=30;}
 // picture
 ctx.save();ctx.fillStyle='#ddd';ctx.fillRect(X+30,y,lw-60,170);ctx.fillStyle='#222';ctx.beginPath();ctx.moveTo(X+30,y+170);for(let k=0;k<=12;k++)ctx.lineTo(X+30+k*(lw-60)/12,y+80+hash(k*3+top.i)*70);ctx.lineTo(X+lw-30,y+170);ctx.fill();
 ctx.fillStyle='#050505';for(let k=0;k<7;k++){ctx.beginPath();ctx.arc(X+60+hash(k+top.i*5)*(lw-120),y+150-hash(k*9)*40,10+hash(k*2+top.i)*26,0,TAU);ctx.fill();}
 if(er){for(let k=0;k<6;k++){ctx.fillStyle='#f4f0e4';ctx.fillRect(X+30+hash(k*7+Math.floor(G.t/30))*(lw-120),y+hash(k*5)*150,60+hash(k)*90,8+hash(k*3)*20);}}ctx.restore();
 pcText('Seen near '+(top.place||'the city')+'.',X+30,y+184,12,'#666','left');y+=206;
 const body=top.mood==='grief'?'A quiet vigil was held in the park last night. Candles stayed lit until morning. Neighbours asked that the family be given space.':top.mood==='hopeful'?'For once, good news: residents say the streets felt "lighter" this morning, and the ink stains near '+(top.place||'town')+' have started to fade.':top.mood==='tense'?'Authorities urge people to stay indoors after dark. "Something is coming," one resident told us, before closing the door.':'Witnesses describe stick figures running across the rooftops near '+(top.place||'town')+'. Nobody we spoke to could say who they were — but several said things felt safer afterwards.';
 pcWrap(pcGlitch(body,3),lw-60,15).forEach((l,k)=>{if(y+k*21<Y+Hd-20)pcText(l,X+30,y+k*21,15,'#222','left');});
 // side column
 const sx=X+lw+10,sw=Wd-lw-30;pcRect(sx-10,Y+112,1,Hd-130,'#999');pcText('MORE STORIES',sx,Y+128,13,'#111','left','800');let sy=Y+150;
 for(const n of L.slice(1,6)){const l=pcWrap(pcGlitch(n.h,n.i+9),sw-10,15,'700');l.forEach((t,k)=>pcText(t,sx,sy+k*19,15,'#111','left','700'));sy+=l.length*19+4;pcText('Ch. '+dispCh(n.i+1)+' · '+(n.place||''),sx,sy,11,'#777','left');sy+=24;if(sy>Y+Hd-150)break;}
 pcRect(sx,sy,sw-10,1,'#999');sy+=14;pcText('AROUND TOWN',sx,sy,13,'#111','left','800');sy+=20;
 for(let k=0;k<3&&sy<Y+Hd-20;k++){const t=PC_NEWS_SIDE[(k+L.length)%PC_NEWS_SIDE.length];pcWrap(pcGlitch(t,k+50),sw-10,13).forEach((l,j)=>{pcText(l,sx,sy+j*17,13,'#333','left');});sy+=40;}
 if(er){ctx.save();ctx.globalAlpha=0.15+0.1*Math.sin(G.t*0.3);ctx.fillStyle='#000';for(let k=0;k<5;k++)ctx.fillRect(X,Y+((G.t*3+k*137)%Hd),Wd,2+hash(k)*6);ctx.restore();}}
// ===================== PATCH NOTES =====================
function pcDrawPatch(X,Y,Wd,Hd){const P=PC.patch||(PC.patch={scroll:0});const L=typeof PC_PATCHNOTES!=='undefined'?PC_PATCHNOTES:[];pcRect(X,Y,Wd,Hd,'#fff');
 pcRect(X,Y,Wd,64,'#1c2d8f');pcText('Stick Story: Threads of Ink — Patch Notes',X+24,Y+24,20,'#fff','left','700');pcText('Every update to the remake, newest first.',X+24,Y+48,13,'#c8d4ff','left');
 const rows=[];for(const [v,notes] of L){rows.push({v});for(const n of notes)for(const part of n.split(/;\s+/)){pcWrap('• '+part.charAt(0).toUpperCase()+part.slice(1),Wd-90,15).forEach((l,k)=>rows.push({t:k?'   '+l:l}));}rows.push({gap:1});}
 const per=Math.floor((Hd-80)/22);if(PC.wheel&&pcHover(X,Y,Wd,Hd)){P.scroll=clamp(P.scroll+PC.wheel*3,0,Math.max(0,rows.length-per));PC.wheel=0;}
 ctx.save();ctx.beginPath();ctx.rect(X,Y+66,Wd,Hd-66);ctx.clip();let y=Y+84;
 for(let k=P.scroll;k<rows.length&&y<Y+Hd;k++){const r=rows[k];if(r.v){pcRect(X+20,y-12,110,26,k===0&&P.scroll===0?'#f7d21a':'#e8eef8');pcText('v'+r.v,X+75,y+1,15,'#111','center','700');if(r.v===(L[0]||[])[0])pcText('LATEST',X+144,y+1,11,'#2a7de1','left','700');y+=26;}
  else if(r.gap)y+=10;else{pcText(r.t,X+36,y,15,'#222','left');y+=22;}}
 ctx.restore();pcButton(X+Wd-40,Y+76,26,24,'▲',()=>{P.scroll=Math.max(0,P.scroll-per+2);});pcButton(X+Wd-40,Y+Hd-34,26,24,'▼',()=>{P.scroll=Math.min(Math.max(0,rows.length-per),P.scroll+per-2);});}
// ===================== ERRORS (when the world is being erased) =====================
const PC_ERRS=[["InkOS","memories.txt could not be found.\nIt may have been erased."],["Lore.exe","Lore.exe has stopped responding."],["Paint","Not enough colour left to complete this action."],["InkOS","A page is missing from this computer."],["Messages","Message could not be delivered.\nRecipient does not exist."],["System","Error 0x00INK: the world is being unwritten."],["Gallery","Picture not found. Was it ever painted?"]];
function pcErrTick(){const st=G.hub&&G.hub.pc;if(!st)return;PC.errs=PC.errs||[];if(!pcErased()){PC.errs.length=0;return;}
 if(PC.errs.length<2&&Math.random()<0.004){const e=PC_ERRS[Math.floor(Math.random()*PC_ERRS.length)];PC.errs.push({t:e[0],m:e[1],x:200+Math.random()*(W-660),y:120+Math.random()*(H-420)});SFX.blip&&SFX.blip();}}
function pcErrDraw(){for(const e of PC.errs||[]){const w=380,h=150;ctx.save();ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=20;pcRect(e.x,e.y,w,h,'#f0f0f0');ctx.restore();pcRect(e.x,e.y,w,h,'rgba(0,0,0,0)','#555');pcRect(e.x,e.y,w,30,'#fff');pcText(e.t,e.x+12,e.y+15,13,'#111');
  ctx.fillStyle='#e81123';circ(e.x+36,e.y+74,16,true);stroke('#fff',3);line(e.x+30,e.y+68,e.x+42,e.y+80);line(e.x+42,e.y+68,e.x+30,e.y+80);
  e.m.split('\n').forEach((l,k)=>pcText(pcGlitch(l,k+e.x),e.x+66,e.y+66+k*20,14,'#111'));pcButton(e.x+w-96,e.y+h-40,80,28,'OK',()=>{PC.errs.splice(PC.errs.indexOf(e),1);});
  if(Math.random()<0.03){ctx.save();ctx.globalAlpha=0.5;ctx.drawImage(ctx.canvas,e.x,e.y,w,h,e.x+(Math.random()-0.5)*14,e.y,w,h);ctx.restore();}}}
