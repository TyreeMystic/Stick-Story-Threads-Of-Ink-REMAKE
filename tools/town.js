// ===================== v32.8: THE TOWN + JUMPING INDOORS =====================
// The front door now opens onto a street. Missions leave from the MISSIONS stop at the end of the street.
// Along it: home (Blue's house), Yellow's plot (FOR SALE until Part 4 — then Yellow's house stands there and is home),
// the Ink Café (order a drink), Groove Records (a jukebox), the park (sit on the bench), and — a fair walk away — Navy's Dojo
// (the training room has moved there from the house). You can jump in the town and in every room of the house.
// Settings → Gameplay → "Town: On / Off (original)".
function townOn(){return (G.save.set.town||'on')!=='off';}
const TOWN_X={missions:260,blue:900,plot:1660,cafe:2420,records:3080,park:3760,dojo:4760};
function townPart(){return G.hub?hubPartOf(G.hub.next):0;}
function townHome(){return townPart()===3?'plot':'blue';}
function townRooms(){const p=townPart(),P4=p===3;
 const doors=[{x:TOWN_X.missions,to:'outside',kind:'stop',sign:'MISSIONS',label:'Missions'},
  P4?{x:TOWN_X.blue,to:'b_living',front:true,toX:140,house:'b',sign:'BLUE',label:'Go in'}:{x:TOWN_X.blue,to:'living',toX:330,sign:'HOME',label:'Go home'},
  P4?{x:TOWN_X.plot,to:'living',front:true,toX:90,house:'y',sign:'YELLOW',label:'Go in'}:{x:TOWN_X.plot,to:'plot',kind:'plot',label:'Look'},
  {x:TOWN_X.cafe,to:'cafe',toX:200,sign:'CAFÉ',label:'Enter'},
  {x:TOWN_X.records,to:'records',toX:200,sign:'RECORDS',label:'Enter'},
  {x:TOWN_X.park,to:'bench',kind:'bench',label:'Sit'},
  {x:TOWN_X.dojo,to:'training',sign:'DOJO',label:'Train'}];
 const sky=stageSky(G.hub?G.hub.next:0,p);
 return {town:{name:p===1?'The Street (half-drawn)':'The Street',w:5240,town:true,sky,props:[],doors},
  cafe:{name:'Ink Café',w:1400,wall:'#e8d2b0',paper:'rgba(120,70,20,0.07)',props:[['window',420,170,200,150,sky],['window',980,170,200,150,sky],['plant',90],['plant',1310],['lamp',300],['rug',760,'#6a3a1a'],['frame',700,170]],
   doors:[{x:200,to:'town',toX:TOWN_X.cafe,sign:'OUT'},{x:820,to:'order',kind:'cafecounter',label:'Order'}]},
  records:{name:'Groove Records',w:1300,wall:'#3a2a4a',paper:'rgba(255,255,255,0.04)',props:[['window',520,170,180,150,sky],['poster',1000,160,'#ff6ad0','LIVE'],['poster',330,160,'#3ad8ff','INK FM'],['rug',760,'#1a0a2a']],
   doors:[{x:200,to:'town',toX:TOWN_X.records,sign:'OUT'},{x:780,to:'jukebox',kind:'jukebox',label:'Jukebox'}]}};}
// ---- wire the rooms in ----
{const _rr=hubRoom;hubRoom=function(){const h=G.hub;if(townOn()&&h){if(h.room==='street'&&townPart()===3)h.room='town';const T=townRooms();if(T[h.room])return T[h.room];}
  const R=_rr.apply(this,arguments);if(!townOn()||!R||!R.doors||!h)return R;
  if(R.doors.some(d=>d.to==='street'))return Object.assign({},R,{doors:R.doors.map(d=>d.to==='street'?Object.assign({},d,{to:'town',toX:h.room==='b_living'?TOWN_X.blue:TOWN_X.plot}):d)});
  if(h.room!=='living')return R;
  const hx=townPart()===3?TOWN_X.plot:TOWN_X.blue;   // the front door goes outside
  return Object.assign({},R,{doors:R.doors.map(d=>d.to==='outside'?Object.assign({},d,{to:'town',toX:hx,sign:'OUTSIDE',label:'Go outside'}):d)});};}
// training moves to the dojo (the house door only comes back with the town switched off)
trDoorRoom=function(){return townOn()?'__none':'living';};
// ---- doors that aren't doors ----
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&townOn()&&!h.say&&!h.menu&&!h.wd&&!h.jb&&!h.cafe&&!(h.fade>0)){
   // jumping
   if(h.jy===undefined){h.jy=0;h.jvy=0;}
   const jp=pressed('jump');if(jp&&pressed('confirm')&&!pressed('up'))Input.prev.confirm=true;   // Space is Jump and Confirm: in the house it jumps
   if(jp&&h.jy>=0&&!h.sit){h.jvy=-11.5;SFX.jump&&SFX.jump();if(typeof wd2JumpFX==='function')wd2JumpFX(h.lead,h.x,HUB_FLOOR,false);}
   if(h.jy<0||h.jvy<0){h.jvy+=0.75;h.jy=Math.min(0,h.jy+h.jvy);if(h.jy>=0){h.jvy=0;dust(h.x,HUB_FLOOR,4);}}
   if(h.sit&&(down('left')||down('right')||pressed('jump'))){h.sit=false;}
   const nr=hubNear();if(nr&&nr.kind==='door'&&(pressed('up')||pressed('confirm')||pressed('attack'))){const d=nr.d;
    if(d.to==='plot'){hubSay(h.lead,["A plot of land, for sale.","Somebody should build something here one day."]);SFX.select();return;}
    if(d.to==='locked'){hubSay(h.lead,["The old house. The door's locked."]);SFX.select();return;}
    if(d.to==='bench'){h.sit=!h.sit;h.x=d.x;h.facing=1;SFX.select();return;}
    if(d.to==='order'){h.cafe={sel:0};SFX.select();return;}
    if(d.to==='jukebox'){h.jb={sel:Math.max(0,TOWN_SONGS().findIndex(s=>s.id===G.save.jbox))};SFX.select();return;}}}
  if(h&&h.jb){const L=TOWN_SONGS();if(pressed('up'))h.jb.sel=(h.jb.sel-1+L.length)%L.length;if(pressed('down'))h.jb.sel=(h.jb.sel+1)%L.length;
   if(pressed('confirm')||pressed('attack')){const s=L[h.jb.sel];G.save.jbox=s.id;saveGame();AU.play(s.song);SFX.select();}
   if(pressed("back")||pressed("pause")||pressed("jump")){h.jb=null;}G.t++;return;}
  if(h&&h.cafe){const n=CAFE_DRINKS.length+1;if(pressed('up'))h.cafe.sel=(h.cafe.sel-1+n)%n;if(pressed('down'))h.cafe.sel=(h.cafe.sel+1)%n;
   if(pressed('confirm')||pressed('attack')){const d=CAFE_DRINKS[h.cafe.sel];h.cafe=null;if(d){h.drink={t:0,col:d[1]};SFX.select();hubSay(h.lead,[d[2]]);}}
   else if(pressed('back')||pressed('pause')||pressed('jump'))h.cafe=null;G.t++;return;}
  if(h&&h.sit)h.vx=0;
  return _uh.apply(this,arguments);};}
// café menu (shown with the normal hub menu box)
const CAFE_DRINKS=[['Ink Latte','#4a2e18','Smooth. Tastes a bit like pens.'],['Lightning Lemonade','#f7d21a','It fizzes. Hard.'],['Petal Tea','#ff9ad8','Light and flowery.'],['Leaf Smoothie','#58d854','Very green. Very healthy.'],['Lava Cocoa','#c84a10','Careful — hot!']];
// jukebox songs: every world theme you've reached, plus home
function TOWN_SONGS(){const out=[{id:'home',name:'Home',song:'s_calm'}];const seen=new Set();const u=Math.max(G.save.unlocked||1,(G.hub&&G.hub.next)||0);
 for(let i=0;i<Math.min(NCH,u);i++){const th=CHAPTERS[i].theme,T=THEMES[th];if(!T||!T.song||seen.has(T.song))continue;seen.add(T.song);out.push({id:th,name:(T.name||th).replace(/^./,c=>c.toUpperCase()),song:T.song});}
 return out;}
// ---- drawing: the street ----
function townSkyCol(sky){return sky==='paper'?['#efe9dc','#e2dccd']:sky==='ash'?['#3a2a2a','#6a4a3a']:sky==='rain'?['#1c2436','#33415a']:['#0b1230','#26315a'];}
function townBuilding(x,w,h,wall,roof,base,opt){opt=opt||{};const paper=opt.paper,ol='#16110c';
 ctx.fillStyle=paper?'#fbfaf6':wall;ctx.fillRect(x-w/2,base-h,w,h);stroke(ol,4);ctx.strokeRect(x-w/2,base-h,w,h);
 if(roof==='tri'){ctx.fillStyle=paper?'#fbfaf6':opt.roofCol;ctx.beginPath();ctx.moveTo(x-w/2-24,base-h);ctx.lineTo(x,base-h-opt.rh);ctx.lineTo(x+w/2+24,base-h);ctx.closePath();ctx.fill();ctx.stroke();}
 else if(roof==='pagoda'){for(let k=0;k<2;k++){const yy=base-h-k*70,ww=w/2+40-k*60;ctx.fillStyle=paper?'#fbfaf6':opt.roofCol;ctx.beginPath();ctx.moveTo(x-ww-20,yy+10);ctx.quadraticCurveTo(x-ww,yy-20,x-ww+30,yy-26);ctx.lineTo(x+ww-30,yy-26);ctx.quadraticCurveTo(x+ww,yy-20,x+ww+20,yy+10);ctx.closePath();ctx.fill();ctx.stroke();
   if(k===0){ctx.fillStyle=paper?'#fbfaf6':wall;ctx.fillRect(x-ww+40,yy-70,(ww-40)*2,46);ctx.strokeRect(x-ww+40,yy-70,(ww-40)*2,46);}}}
 else if(roof==='flat'){ctx.fillStyle=paper?'#fbfaf6':shade(wall,-0.3);ctx.fillRect(x-w/2-10,base-h-16,w+20,16);ctx.strokeRect(x-w/2-10,base-h-16,w+20,16);}
 // windows
 const night=!paper;for(const [wx,wy] of opt.win||[]){ctx.fillStyle=paper?'#fff':night&&hash(wx*3+wy)>0.3?'#ffd98a':'#28304a';ctx.fillRect(x+wx-28,base-h+wy,56,50);stroke(ol,3);ctx.strokeRect(x+wx-28,base-h+wy,56,50);line(x+wx,base-h+wy,x+wx,base-h+wy+50);}
 if(opt.sign){const sw=Math.max(140,opt.sign.length*17);ctx.fillStyle=paper?'#fff':opt.signBg||'#f4f0e4';ctx.fillRect(x-sw/2,base-h+(opt.signY||14),sw,38);stroke(ol,3);ctx.strokeRect(x-sw/2,base-h+(opt.signY||14),sw,38);
  if(opt.neon&&!paper){ctx.save();ctx.shadowColor=opt.signCol;ctx.shadowBlur=14+Math.sin(G.t*0.1)*4;text(opt.sign,x,base-h+(opt.signY||14)+20,22,opt.signCol,'center',FONT,'900');ctx.restore();}
  else text(opt.sign,x,base-h+(opt.signY||14)+20,22,paper?'#111':opt.signCol||'#111','center',FONT,'900');}}
function townDraw(R,camx){const base=HUB_FLOOR,sky=R.sky,paper=sky==='paper',C=townSkyCol(sky),t=G.t;
 const g=ctx.createLinearGradient(0,0,0,base);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!paper){ctx.fillStyle='#ffe9a0';circ(W*0.78,110,26,true);ctx.fillStyle='rgba(255,255,255,0.7)';for(let i=0;i<40;i++)ctx.fillRect(hash(i)*W,hash(i*7)*base*0.55,2,2);}
 // far skyline (slow parallax)
 ctx.fillStyle=paper?'rgba(0,0,0,0.08)':'rgba(5,8,20,0.75)';for(let i=0;i<30;i++){const bx=((i*230-camx*0.25)%(W+400)+W+400)%(W+400)-200,bh=120+hash(i*5)*200;ctx.fillRect(bx,base-60-bh,150+hash(i)*80,bh+60);}
 ctx.save();ctx.translate(-camx,0);
 // ground: pavement + road
 ctx.fillStyle=paper?'#f4f1ea':'#5a5a62';ctx.fillRect(0,base,R.w,30);ctx.fillStyle=paper?'#ece7db':'#2a2a30';ctx.fillRect(0,base+30,R.w,H-base);
 stroke(paper?'#111':'#16110c',3);line(0,base,R.w,base);line(0,base+30,R.w,base+30);ctx.fillStyle=paper?'#111':'#e8d870';for(let x=40;x<R.w;x+=160)ctx.fillRect(x,base+90,80,8);
 // buildings
 const P4=townPart()===3,o={paper};
 // missions stop
 {const x=TOWN_X.missions;ctx.fillStyle=paper?'#fff':'#3a6a9a';ctx.fillRect(x-90,base-190,180,14);stroke('#16110c',3);ctx.strokeRect(x-90,base-190,180,14);line(x-80,base-176,x-80,base);line(x+80,base-176,x+80,base);
  ctx.fillStyle=paper?'#fff':'rgba(160,200,255,0.25)';ctx.fillRect(x-76,base-170,152,110);ctx.strokeRect(x-76,base-170,152,110);
  stroke('#2a2a30',7);line(x+130,base,x+130,base-230);ctx.fillStyle='#1c6a3a';ctx.beginPath();ctx.moveTo(x+60,base-250);ctx.lineTo(x+190,base-250);ctx.lineTo(x+214,base-228);ctx.lineTo(x+190,base-206);ctx.lineTo(x+60,base-206);ctx.closePath();ctx.fill();stroke('#fff',3);ctx.stroke();text('MISSIONS',x+134,base-228,17,'#fff','center',FONT,'900');}
 if(P4)townBuilding(TOWN_X.blue,500,260,'#3e4658','tri',base,Object.assign({roofCol:'#22283a',rh:100,win:[[-160,50],[160,50]],sign:"BLUE'S HIDEOUT",signBg:'#22283a',signCol:'#7fc8ff'},o));
 else townBuilding(TOWN_X.blue,520,300,'#9fb8e0','tri',base,Object.assign({roofCol:'#2a4a8a',rh:120,win:[[-170,60],[170,60],[-170,170],[170,170]],sign:"BLUE'S HOUSE"},o));
 if(P4){townBuilding(TOWN_X.plot,460,300,'#6a5878','tri',base,Object.assign({roofCol:'#3a2a4a',rh:110,win:[[-150,60],[150,60],[-150,170],[150,170]],sign:'YELLOW & VIOLET',signBg:'#3a2a4a',signCol:'#ffd21a'},o));for(let i=0;i<5;i++){ctx.fillStyle=['#c070ff','#ff6ad0','#fff'][i%3];circ(TOWN_X.plot-200+i*14,base-14-(i%2)*4,5,true);}}
 else{const x=TOWN_X.plot;ctx.fillStyle=paper?'#f4f1ea':'#3a5a2a';ctx.fillRect(x-240,base-14,480,14);stroke('#16110c',2);for(let k=-240;k<=240;k+=30){line(x+k,base,x+k,base-46);}line(x-240,base-36,x+240,base-36);
  stroke('#16110c',4);line(x+60,base,x+60,base-150);ctx.fillStyle='#f4f0e4';ctx.save();ctx.translate(x+60,base-170);ctx.rotate(-0.04);ctx.fillRect(-90,-40,180,70);stroke('#16110c',3);ctx.strokeRect(-90,-40,180,70);
  text('FOR SALE',0,-16,26,'#c8141c','center',FONT,'900');text('Plot 2 · Inkwell St',0,14,13,'#333','center',FONT,'700');ctx.restore();}
 townBuilding(TOWN_X.cafe,440,260,'#c8946a','flat',base,Object.assign({win:[[-140,110],[140,110]],sign:'INK CAFÉ',signBg:'#2a1a10',signCol:'#ffe0b0',neon:true},o));
 if(!paper){const x=TOWN_X.cafe;for(let k=0;k<8;k++){ctx.fillStyle=k%2?'#fff':'#c8141c';ctx.beginPath();ctx.moveTo(x-200+k*50,base-178);ctx.lineTo(x-150+k*50,base-178);ctx.lineTo(x-155+k*50,base-150);ctx.lineTo(x-205+k*50,base-150);ctx.fill();}}
 townBuilding(TOWN_X.records,400,280,'#4a2a6a','flat',base,Object.assign({win:[[-130,110],[130,110]],sign:'GROOVE RECORDS',signBg:'#120818',signCol:'#ff6ad0',neon:true},o));
 if(!paper){ctx.fillStyle='#111';circ(TOWN_X.records-130,base-145,20,true);ctx.fillStyle='#ff6ad0';circ(TOWN_X.records-130,base-145,6,true);}
 // park
 {const x=TOWN_X.park;for(const dx of [-200,-60,190]){ctx.fillStyle='#4a2e18';ctx.fillRect(x+dx-8,base-140,16,140);ctx.fillStyle=paper?'#fff':'#2a7a3a';circ(x+dx,base-170,70,true);stroke('#16110c',3);circ(x+dx,base-170,70);}
  ctx.fillStyle='#7a4a2a';ctx.fillRect(x-60,base-44,120,10);ctx.fillRect(x-60,base-74,120,8);ctx.fillRect(x-54,base-34,8,34);ctx.fillRect(x+46,base-34,8,34);stroke('#16110c',2);ctx.strokeRect(x-60,base-44,120,10);}
 townBuilding(TOWN_X.dojo,560,240,'#e8dcc4','pagoda',base,Object.assign({roofCol:'#1c2d8f',win:[[-190,80],[190,80]],sign:"NAVY'S DOJO",signBg:'#1c2d8f',signCol:'#fff',signY:30},o));
 // street lamps
 for(const x of [580,1280,2050,2760,3420,4180,5150]){stroke('#16110c',5);line(x,base,x,base-230);ctx.fillStyle='#16110c';ctx.fillRect(x-14,base-244,28,16);if(!paper){const gl=ctx.createRadialGradient(x,base-236,4,x,base-236,140);gl.addColorStop(0,'rgba(255,220,140,0.55)');gl.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=gl;ctx.fillRect(x-140,base-376,280,280);ctx.fillStyle='#ffe0a0';circ(x,base-232,7,true);}}
 if(sky==='rain'){stroke('rgba(180,200,240,0.35)',1.5);for(let i=0;i<120;i++){const xx=camx+hash(i*3)*W,yy=(hash(i*7)*H+t*9)%H;line(xx,yy,xx-4,yy+16);}}
 ctx.restore();}
{const _rb=roomBg;roomBg=function(R,cx){if(R&&R.town)return townDraw(R,cx);return _rb.apply(this,arguments);};}
// café counter + jukebox + the town's "doors"
{const _dd=drawDoor;drawDoor=function(d,base,near){const k=d.kind;if(!k&&!(townOn()&&G.hub&&G.hub.room==='town'))return _dd.apply(this,arguments);
  const x=d.x;ctx.save();
  if(k==='cafecounter'){ctx.fillStyle='#6a3a1a';ctx.fillRect(x-170,base-100,340,100);stroke('#16110c',4);ctx.strokeRect(x-170,base-100,340,100);ctx.fillStyle='#9a6a3a';ctx.fillRect(x-180,base-110,360,14);ctx.strokeRect(x-180,base-110,360,14);
   ctx.fillStyle='#c0c4cc';ctx.fillRect(x+60,base-170,70,60);ctx.strokeRect(x+60,base-170,70,60);ctx.fillStyle='#111';ctx.fillRect(x+72,base-150,20,14);
   ctx.fillStyle='#1a1a1a';ctx.fillRect(x-150,base-320,200,140);stroke('#8a5a2a',6);ctx.strokeRect(x-150,base-320,200,140);CAFE_DRINKS.forEach((dr,i)=>text(dr[0],x-140,base-298+i*24,13,'#f4f0e4','left',FONT,'700'));}
  else if(k==='jukebox'){ctx.fillStyle='#8a1a3a';ctx.beginPath();ctx.moveTo(x-70,base);ctx.lineTo(x-70,base-160);ctx.quadraticCurveTo(x,base-250,x+70,base-160);ctx.lineTo(x+70,base);ctx.closePath();ctx.fill();stroke('#16110c',4);ctx.stroke();
   for(let i=0;i<5;i++){ctx.fillStyle=`hsl(${(G.t*3+i*60)%360},90%,60%)`;ctx.fillRect(x-50+i*20,base-150,14,60);}ctx.fillStyle='#ffe0a0';ctx.fillRect(x-40,base-80,80,40);ctx.strokeRect(x-40,base-80,80,40);}
  else if(k==='plot'||k==='bench'){}
  else if(k==='stop'){}
  else{ctx.restore();_dd.call(this,Object.assign({},d,{sign:null}),base,near);ctx.save();                // a building's front door
   if(d.to==='living'&&!d.house&&townPart()!==3&&townPart()!==1){ctx.fillStyle='rgba(90,98,112,0.92)';ctx.fillRect(x-40,base-170,80,170);stroke('#16110c',4);ctx.strokeRect(x-40,base-170,80,170);
    stroke('rgba(0,0,0,0.35)',2);line(x-40,base-120,x+40,base-120);line(x-40,base-60,x+40,base-60);ctx.fillStyle='#9aa';for(const [a,b] of [[-32,-162],[32,-162],[-32,-8],[32,-8],[-32,-90],[32,-90]])circ(x+a,base+b,3,true);
    ctx.fillStyle='#d4a017';ctx.fillRect(x+22,base-92,10,6);if(near){ctx.globalAlpha=0.6+0.3*Math.sin(G.t*0.2);stroke('#fff',3);ctx.strokeRect(x-44,base-174,88,178);}}}
  if(near&&(k==='cafecounter'||k==='jukebox'||k==='plot'||k==='bench'||k==='stop')){ctx.globalAlpha=0.5+0.3*Math.sin(G.t*0.2);ctx.fillStyle='#fff';circ(x,base-(k==='stop'?210:k==='plot'?230:k==='bench'?100:k==='jukebox'?270:340),6,true);}
  ctx.restore();};}
// prompt text: "[↑] Sit", "[↑] Order", "[↑] Go outside"…
{const _dh=drawHub;drawHub=function(){const h=G.hub;const nr=h&&!h.say&&!h.menu&&!h.wd?hubNear():null;const lab=nr&&nr.kind==='door'&&nr.d.label;
  // jump + sit: lift the person you walk as (and their shadow)
  const oDs=drawStick;if(h&&(h.jy<0||h.sit))drawStick=function(o){if(o&&Math.abs(o.x-h.x)<0.5&&o.y===HUB_FLOOR){const air=h.jy<0;o=Object.assign({},o,{y:HUB_FLOOR+(h.jy||0)+(h.sit?-6:0),pose:h.sit?POSE.sit:air?(h.jvy<0?POSE.jump:POSE.fall):o.pose});}return oDs.call(this,o);};
  const _t=text;text=function(s){if(typeof s==='string'){if(lab&&/\] (Enter|Go out|Head out)$/.test(s))arguments[0]=s.replace(/(Enter|Go out|Head out)$/,lab);if(townOn())arguments[0]=arguments[0].replace(/(front door|street sign) to head out/,'MISSIONS stop to head out');}return _t.apply(this,arguments);};
  try{return _dh.apply(this,arguments);}finally{text=_t;drawStick=oDs;
   if(h&&h.jy<0){const camx=clamp(h.x-W/2,0,Math.max(0,hubRoom().w-W));ctx.fillStyle='rgba(0,0,0,'+(0.25*(1+h.jy/200))+')';ctx.beginPath();ctx.ellipse(h.x-camx,HUB_FLOOR+3,22,5,0,0,Math.PI*2);ctx.fill();}
   if(h&&h.drink){h.drink.t++;if(h.drink.t>120)h.drink=null;}
   if(h&&h.jb)townJukeDraw(h);if(h&&h.cafe)townCafeDraw(h);if(h&&h.drink)townDrinkDraw(h);}};}
function townCafeDraw(h){ctx.save();ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#1a1a1a';ctx.fillRect(W/2-300,90,600,480);stroke('#8a5a2a',10);ctx.strokeRect(W/2-300,90,600,480);
 brushText('INK CAFÉ',W/2,150,50,'#ffe0b0','center','#000');const L=CAFE_DRINKS.concat([['Nothing, thanks','#888','']]);
 L.forEach((d,i)=>{const y=230+i*52,on=i===h.cafe.sel;if(on){ctx.fillStyle='rgba(255,224,176,0.15)';ctx.fillRect(W/2-270,y-22,540,44);}ctx.fillStyle=d[1];circ(W/2-230,y,11,true);stroke('#fff',2);circ(W/2-230,y,11);
  text(d[0],W/2-200,y,24,on?'#fff':'#bbb','left',FONT,'900');});
 text('['+keyName('confirm')+'] order   ['+keyName('back')+'] leave',W/2,H-40,16,'#999','center',FONT,'700');ctx.restore();}
function townDrinkDraw(h){const R=hubRoom(),camx=clamp(h.x-W/2,0,Math.max(0,R.w-W)),k=h.drink.t;const x=h.x-camx+h.facing*12,y=HUB_FLOOR-62+(h.jy||0)-(k<60?k*0.2:12);
 ctx.save();ctx.fillStyle='#f4f0e4';ctx.fillRect(x-7,y-16,14,18);stroke('#111',2);ctx.strokeRect(x-7,y-16,14,18);ctx.fillStyle=h.drink.col;ctx.fillRect(x-6,y-12,12,10);
 if(k%8===0)addPart({x:x+camx,y:y-18,vx:rand(-0.3,0.3),vy:-0.8,color:'rgba(255,255,255,0.6)',type:'dot',size:3,life:30});ctx.restore();}
function townJukeDraw(h){const L=TOWN_SONGS();ctx.save();ctx.fillStyle='rgba(0,0,0,0.75)';ctx.fillRect(0,0,W,H);brushText('JUKEBOX',W/2,110,56,'#ff6ad0','center','#000');
 const top=Math.max(0,Math.min(h.jb.sel-5,L.length-11));L.slice(top,top+11).forEach((s,ii)=>{const i=top+ii,y=190+ii*42,on=i===h.jb.sel;if(on){ctx.fillStyle='rgba(255,106,208,0.2)';ctx.fillRect(W/2-260,y-20,520,40);}
  text((G.save.jbox===s.id?'♪ ':'')+s.name,W/2,y,24,on?'#fff':'#aaa','center',FONT,'900');});
 text('['+keyName('confirm')+'] play   ['+keyName('back')+'] close',W/2,H-40,16,'#999','center',FONT,'700');ctx.restore();}
// leaving a level / the dojo puts you back where you were; the house plays your jukebox pick
{const _eh=enterHub;enterHub=function(n,withCut){const r=_eh.apply(this,arguments);try{if(townOn()&&G.save.jbox&&G.save.jbox!=='home'&&!withCut){const s=TOWN_SONGS().find(x=>x.id===G.save.jbox);if(s)AU.play(s.song);}}catch(e){}return r;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off (original)'};
  const cyc=()=>{s.town=(s.town||'on')==='on'?'off':'on';saveGame();if(G.hub&&!townOn()&&['town','cafe','records'].includes(G.hub.room)){G.hub.room='living';G.hub.x=450;}};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Town',label:'Town: '+N[s.town||'on'],value:N[s.town||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Town']="The front door opens onto a street with a café, record shop, park, Yellow's plot and Navy's dojo (training). Jump anywhere. Off: the house works the original way.";
  return out;};}
