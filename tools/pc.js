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
addEventListener('keydown',e=>{if(!pcState())return;PC.keys.push({key:e.key,code:e.code,ctrl:e.ctrlKey||e.metaKey});
 if(PC.app==='notepad'&&(e.key.length===1||e.key==='Backspace'||e.key==='Enter'||e.key==='Tab'))e.preventDefault();},true);
function pcTyping(){return PC.app==='notepad';}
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
 else if(kind==='index'){ctx.fillStyle='#1c2d8f';ctx.fillRect(8,6,32,38);ctx.fillStyle='#f4ead4';ctx.fillRect(12,10,24,30);stroke('#1c2d8f',2);for(let i=0;i<4;i++)line(15,15+i*6,33,15+i*6);stroke('#f7d21a',4);circ(34,32,7);line(39,37,45,43);}
 else if(kind==='start'){ctx.fillStyle='#f7d21a';ctx.beginPath();ctx.moveTo(24,4);ctx.lineTo(44,24);ctx.lineTo(24,44);ctx.lineTo(4,24);ctx.closePath();ctx.fill();ctx.fillStyle='#1c2d8f';ctx.beginPath();ctx.moveTo(24,14);ctx.lineTo(34,24);ctx.lineTo(24,34);ctx.lineTo(14,24);ctx.closePath();ctx.fill();}
 else if(kind==='power'){stroke('#c33',4);ctx.beginPath();ctx.arc(24,26,14,-1.1,4.25);ctx.stroke();line(24,6,24,24);}
 ctx.restore();}
const PC_APPS0=[['lore','Lore'],['notepad','Notepad'],['paint','Paint'],['gallery','Gallery'],['index','Index']];
let PC_APPS=PC_APPS0;
function pcApps(){return PC_APPS0.filter(a=>a[0]!=='index'||(G.hub&&G.hub.room&&/workshop/.test(G.hub.room)));}
// ---- open / close ----
function pcOpen(){const h=G.hub;if(!h)return;h.pc={t:0,boot:70};PC.app=null;PC.start=false;PC.cx=W/2;PC.cy=H/2;PC.keys=[];PC.mouseClick=false;PC.lore.data=null;SFX.select();}
function pcClose(){const h=G.hub;if(!h)return;pcSaveNote();h.pc=null;PC.app=null;Input.prev=Object.assign({},Input.held);SFX.select&&SFX.select();}
function pcLaunch(app){if(app==='index'){const h=G.hub;pcSaveNote();h.pc=null;PC.app=null;h.idx={tab:0,sel:0,t:0};h.pcBack=true;SFX.select();return;}PC.app=app;PC.start=false;if(app==='lore')PC.lore.data=pcLore();if(app==='paint')pcPaintInit();if(app==='notepad'){pcNotes();}SFX.select();}
// ===================== LORE =====================
function pcCapOf(i){for(const nm of CH_CUTS[i]||[]){const sc=S[nm];if(!Array.isArray(sc))continue;for(const st of sc)if(st[0]==='cap'&&st[2])return st[2];}return null;}
function pcName(id){const K=CAST[id]||{},C=CHARS[id]||{};return C.name||K.name||null;}
function pcDone(){const n=G.hub?G.hub.next|0:0,sv=G.save,out=[];const extra=new Set([ESC_I,CONT_I,CARRY_I]);
 for(let i=0;i<Math.min(n,CHAPTERS.length);i++)if(!extra.has(i))out.push(i);
 if(sv.escortDone&&CHAPTERS[ESC_I])out.push(ESC_I);if(sv.contDone&&CHAPTERS[CONT_I])out.push(CONT_I);if(sv.carryDone&&CHAPTERS[CARRY_I])out.push(CARRY_I);
 return out.sort((a,b)=>dispCh(a+1)-dispCh(b+1));}
function pcLore(){const doneL=pcDone();const story=[],people={},places=[];const seenPlace=new Set();
 for(const i of doneL){const ch=CHAPTERS[i];const cap=pcCapOf(i);const end=S[(CH_CUTS[i]||[])[2]]||[];
  const lines=end.filter(s=>s[0]==='say'&&typeof s[2]==='string').map(s=>[s[1],s[2]]);const pick=lines.length<=4?lines:[lines[0],lines[Math.floor(lines.length*0.4)],lines[Math.floor(lines.length*0.7)],lines[lines.length-1]];
  let body='Part '+(hubPartOf(i)+1)+(cap?' · '+cap:'')+'\n';const bn=ch.boss&&pcName(ch.boss);if(bn)body+='Fought: '+bn+'\n';body+='\nHow it ended:\n';
  for(const [id,t] of pick)body+='"'+t+'" — '+(pcName(id)||id)+'\n';
  story.push({title:'Ch. '+dispCh(i+1)+'  '+ch.name,body});
  if(cap&&!seenPlace.has(cap)){seenPlace.add(cap);places.push({title:cap,first:i,body:''});}
  for(const nm of CH_CUTS[i]||[]){const sc=S[nm];if(!Array.isArray(sc))continue;for(const st of sc){if((st[0]==='say'||st[0]==='a')&&typeof st[1]==='string'&&pcName(st[1])&&pcName(st[1])!=='???'){const p=people[st[1]]||(people[st[1]]={first:i,lines:0,quote:null,chs:new Set()});p.chs.add(i);
     if(st[0]==='say'&&typeof st[2]==='string'){p.lines++;if(st[2].length>18&&st[2].length<90&&(!p.quote||Math.random()<0.15))p.quote=st[2];}}}}}
 for(const pl of places){const visits=[];for(const i of doneL)if(pcCapOf(i)===pl.title)visits.push(dispCh(i+1));pl.body='First visited in Chapter '+dispCh(pl.first+1)+': '+CHAPTERS[pl.first].name+'.\n'+(visits.length>1?'Chapters here: '+visits.join(', ')+'.\n':'');
  const ch=CHAPTERS[pl.first];if(ch.boss&&pcName(ch.boss))pl.body+='Who was waiting there: '+pcName(ch.boss)+'.\n';}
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
function pcPaintSnap(){const P=PC.paint;P.undo.push(P.cx.getImageData(0,0,PC_PW,PC_PH));if(P.undo.length>15)P.undo.shift();}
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
 ty+=10;pcButton(tx,ty,90,30,'Undo',()=>{if(P.undo.length){P.cx.putImageData(P.undo.pop(),0,0);}},{dis:!P.undo.length});ty+=36;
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
 PC_APPS.forEach(([k,nm],i)=>{const x=28,y=28+i*104;const hv=pcBtn(x-8,y-6,96,96,()=>pcLaunch(k));if(hv){ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(x-8,y-6,96,96);ctx.strokeStyle='rgba(255,255,255,0.4)';ctx.strokeRect(x-8,y-6,96,96);}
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
  if(PC.app==='lore')pcDrawLore(cX,cY,cW,cH);else if(PC.app==='notepad')pcDrawNotepad(cX,cY,cW,cH);else if(PC.app==='paint')pcDrawPaint(cX,cY,cW,cH);else if(PC.app==='gallery')pcDrawGallery(cX,cY,cW,cH);}
 // taskbar
 const ty=H-44;pcRect(0,ty,W,44,'rgba(20,24,40,0.92)');const sh=pcBtn(0,ty,52,44,()=>{PC.start=!PC.start;});if(sh||PC.start)pcRect(0,ty,52,44,'rgba(255,255,255,0.15)');pcIcon('start',12,ty+8,28);
 PC_APPS.forEach(([k,nm],i)=>{const x=64+i*52;const hv=pcBtn(x,ty,48,44,()=>pcLaunch(k));if(hv||PC.app===k)pcRect(x,ty,48,44,'rgba(255,255,255,'+(PC.app===k?0.2:0.1)+')');if(PC.app===k)pcRect(x+10,ty+40,28,3,'#7ac0ff');pcIcon(k,x+10,ty+8,28);});
 const d=new Date();pcText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),W-20,ty+15,13,'#fff','right');pcText(d.toLocaleDateString(),W-20,ty+31,11,'#ccd','right');
 pcText('Chapter '+dispCh(hubNextIdx()+1)+' next',W-120,ty+22,12,'#9ab','right');
 // start menu
 if(PC.start){const mx=0,my=ty-330,mw=300,mh=330;pcRect(mx,my,mw,mh,'rgba(28,32,52,0.97)','#445');pcText((pcName(h.lead)||'Player'),mx+60,my+30,16,'#fff','left','700');ctx.fillStyle=(CHARS[h.lead]||CAST[h.lead]||{}).color||'#fff';circ(mx+32,my+30,14,true);
  PC_APPS.forEach(([k,nm],i)=>{const y=my+64+i*46;const hv=pcBtn(mx,y,mw,44,()=>pcLaunch(k));if(hv)pcRect(mx,y,mw,44,'rgba(255,255,255,0.12)');pcIcon(k,mx+20,y+8,28);pcText(nm,mx+62,y+22,15,'#fff');});
  const py=my+mh-54;const hv=pcBtn(mx,py,mw,48,()=>pcClose());if(hv)pcRect(mx,py,mw,48,'rgba(255,80,80,0.2)');pcIcon('power',mx+20,py+10,28);pcText('Shut down',mx+62,py+24,15,'#fff');}
 // cursor
 ctx.fillStyle='#fff';stroke('#000',1.5);ctx.beginPath();const X0=PC.cx,Y0=PC.cy;ctx.moveTo(X0,Y0);ctx.lineTo(X0,Y0+20);ctx.lineTo(X0+5,Y0+15);ctx.lineTo(X0+9,Y0+24);ctx.lineTo(X0+12,Y0+23);ctx.lineTo(X0+8,Y0+14);ctx.lineTo(X0+15,Y0+14);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();}
function pcUpdate(){const h=G.hub,st=h.pc;st.t++;if(PC.gal.msgT>0)PC.gal.msgT--;
 if(st.boot>0){st.boot--;PC.keys=[];PC.mouseClick=false;return;}
 const typing=pcTyping();
 if(typing)pcNoteKeys();
 else for(const k of PC.keys){if(k.key==='Escape'){if(PC.start)PC.start=false;else if(PC.app){PC.app=null;}else{pcClose();PC.keys=[];return;}}}
 PC.keys=[];
 // keyboard / gamepad cursor
 if(!typing){let vx=0,vy=0;if(down('left'))vx--;if(down('right'))vx++;if(down('up'))vy--;if(down('down'))vy++;if(vx||vy){st.spd=Math.min(16,(st.spd||4)+0.6);PC.cx=clamp(PC.cx+vx*st.spd,0,W-2);PC.cy=clamp(PC.cy+vy*st.spd,0,H-2);}else st.spd=4;}
 const padClick=!typing&&(pressed('confirm')||pressed('attack'));const padHeld=!typing&&(down('confirm')||down('attack'));
 if(!typing&&pressed('back')&&!Input.keys.Escape){if(PC.start)PC.start=false;else if(PC.app)PC.app=null;else{pcClose();return;}}
 const click=PC.mouseClick||padClick;PC.mouseClick=false;const held=PC.mouseDown||padHeld;
 if(PC.app==='paint'&&pcPaintUpdate(held,click))return;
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
