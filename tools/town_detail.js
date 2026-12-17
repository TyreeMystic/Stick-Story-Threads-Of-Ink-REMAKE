// ===================== v32.9: A MORE DETAILED TOWN =====================
// Redraws the street with more going on: drifting clouds, two layers of skyline with lit windows, power lines,
// siding/brick/roof-tile textures, chimneys with smoke, curtains and flower boxes, doorsteps, mailboxes, shop displays,
// a lit OPEN sign, café tables outside, dojo lanterns, a fountain and flower beds in the park, hydrants, bins, a parked car,
// a cat on the fence, pavement tiles and puddles. The café and record shop get tables, hanging lights, record racks and speakers.
const TD_OL='#16110c';
function tdP(col){return TOWN_PAPER?'#fbfaf6':col;}
let TOWN_PAPER=false;
function tdRect(x,y,w,h,col,lw){ctx.fillStyle=tdP(col);ctx.fillRect(x,y,w,h);if(lw){stroke(TD_OL,lw);ctx.strokeRect(x,y,w,h);}}
function tdWin(x,y,w,h,lit,curtain,box){ctx.fillStyle=TOWN_PAPER?'#fff':lit?'#ffd98a':'#28304a';ctx.fillRect(x,y,w,h);
 if(lit&&!TOWN_PAPER){ctx.fillStyle='rgba(120,60,10,0.18)';ctx.fillRect(x,y+h*0.55,w,h*0.45);ctx.fillStyle='rgba(30,20,10,0.5)';ctx.fillRect(x+w*0.15,y+h*0.6,w*0.18,h*0.4);}   // a little silhouette of furniture
 if(curtain){ctx.fillStyle=tdP(curtain);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w*0.28,y+h*0.5,x+w*0.12,y+h);ctx.lineTo(x,y+h);ctx.fill();ctx.beginPath();ctx.moveTo(x+w,y);ctx.quadraticCurveTo(x+w*0.72,y+h*0.5,x+w*0.88,y+h);ctx.lineTo(x+w,y+h);ctx.fill();}
 stroke(TD_OL,3);ctx.strokeRect(x,y,w,h);line(x+w/2,y,x+w/2,y+h);line(x,y+h/2,x+w,y+h/2);
 tdRect(x-6,y+h,w+12,6,'#e8e0d0',2);
 if(box){tdRect(x-4,y+h+6,w+8,12,'#7a4a2a',2);for(let i=0;i<6;i++){ctx.fillStyle=tdP(['#ff6ad0','#ffd21a','#fff','#c070ff'][i%4]);circ(x+4+i*(w/5),y+h+3,4,true);ctx.fillStyle=tdP('#2a7a3a');circ(x+2+i*(w/5),y+h+6,3,true);}}}
function tdSiding(x,y,w,h,col){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();stroke(TOWN_PAPER?'rgba(0,0,0,0.12)':shade(col,-0.12),1.5);for(let yy=y+14;yy<y+h;yy+=14)line(x,yy,x+w,yy);ctx.restore();}
function tdBrick(x,y,w,h,col){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();stroke(TOWN_PAPER?'rgba(0,0,0,0.12)':shade(col,-0.18),1.2);
 for(let r=0,yy=y;yy<y+h;yy+=12,r++){line(x,yy,x+w,yy);for(let xx=x+(r%2?14:0);xx<x+w;xx+=28)line(xx,yy,xx,yy+12);}ctx.restore();}
function tdRoofTiles(x0,y0,apexX,apexY,x1,col){ctx.save();ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(apexX,apexY);ctx.lineTo(x1,y0);ctx.closePath();ctx.clip();stroke(TOWN_PAPER?'rgba(0,0,0,0.15)':shade(col,-0.25),1.6);
 for(let yy=y0-12;yy>apexY;yy-=14){for(let xx=x0;xx<x1;xx+=22){ctx.beginPath();ctx.arc(xx+((y0-yy)/14%2?11:0),yy,11,0,Math.PI);ctx.stroke();}}ctx.restore();}
function tdSmoke(x,y,seed){if(TOWN_PAPER)return;for(let i=0;i<6;i++){const k=((G.t*0.4+i*40+seed)%240)/240;ctx.fillStyle=`rgba(200,200,215,${0.35*(1-k)})`;circ(x+Math.sin(k*6+i)*10+k*30*(WIND.dir||-1)*-1,y-k*140,8+k*22,true);}}
function tdLantern(x,y,col){if(!TOWN_PAPER){const g=ctx.createRadialGradient(x,y,2,x,y,46);g.addColorStop(0,'rgba(255,120,80,0.45)');g.addColorStop(1,'rgba(255,120,80,0)');ctx.fillStyle=g;ctx.fillRect(x-46,y-46,92,92);}
 stroke(TD_OL,2);line(x,y-26,x,y-14);ctx.fillStyle=tdP(col);ctx.beginPath();ctx.ellipse(x,y,12,15,0,0,Math.PI*2);ctx.fill();ctx.stroke();stroke(TD_OL,1.2);line(x-12,y,x+12,y);ctx.fillStyle=TD_OL;ctx.fillRect(x-6,y-17,12,4);ctx.fillRect(x-6,y+13,12,4);}
function tdTree(x,base,s,c){tdRect(x-7*s,base-120*s,14*s,120*s,'#4a2e18',2);const cols=TOWN_PAPER?['#fff','#fff','#fff']:[shade(c,-0.25),c,shade(c,0.2)];
 for(const [dx,dy,r,k] of [[-34,-150,44,0],[30,-156,46,0],[0,-190,52,1],[-20,-140,34,1],[26,-138,32,1],[6,-176,30,2],[-26,-176,22,2]]){ctx.fillStyle=cols[k];circ(x+dx*s,base+dy*s,r*s,true);}
 stroke(TD_OL,2.5);circ(x-34*s,base-150*s,44*s);circ(x+30*s,base-156*s,46*s);circ(x,base-190*s,52*s);}
// ---------- the whole street ----------
townDraw=function(R,camx){const base=HUB_FLOOR,sky=R.sky,paper=sky==='paper',C=townSkyCol(sky),t=G.t,P4=townPart()===3;TOWN_PAPER=paper;
 const g=ctx.createLinearGradient(0,0,0,base);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!paper){// stars, moon with halo
  for(let i=0;i<70;i++){const tw=0.4+0.6*Math.abs(Math.sin(t*0.02+i));ctx.fillStyle=`rgba(255,255,255,${0.7*tw})`;ctx.fillRect(hash(i)*W,hash(i*7)*base*0.55,i%9?2:3,i%9?2:3);}
  const mx=W*0.78-camx*0.02,hl=ctx.createRadialGradient(mx,110,20,mx,110,120);hl.addColorStop(0,'rgba(255,240,190,0.35)');hl.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=hl;ctx.fillRect(mx-120,0,240,240);
  ctx.fillStyle='#fff3c8';circ(mx,110,28,true);ctx.fillStyle='rgba(200,190,150,0.5)';circ(mx-8,104,6,true);circ(mx+9,118,4,true);}
 // clouds drifting with the wind
 const cT=(WIND.cloudT||t*0.3);for(let i=0;i<7;i++){const cx=((hash(i*11)*W*1.6-cT*(0.3+i*0.05)-camx*0.08)%(W+600)+W+600)%(W+600)-300,cy=60+hash(i*5)*150;
  ctx.fillStyle=paper?'rgba(0,0,0,0.05)':sky==='ash'?'rgba(90,60,50,0.45)':'rgba(120,130,170,0.22)';ctx.beginPath();for(let k=0;k<5;k++){const px=cx+k*34,py=cy+Math.sin(k*1.7)*8,r=26+hash(i+k)*16;ctx.moveTo(px+r,py);ctx.arc(px,py,r,0,Math.PI*2);}ctx.fill();}
 // far skyline + mid skyline, both with lit windows
 const layer=(par,step,col,winA,hMin,hMax,seed)=>{const span=W+step*2;for(let i=0;i<40;i++){const bx=((i*step-camx*par)%span+span)%span-step,bw=step*0.75+hash(i*3+seed)*step*0.4,bh=hMin+hash(i*5+seed)*(hMax-hMin);
   ctx.fillStyle=paper?'rgba(0,0,0,0.06)':col;ctx.fillRect(bx,base-40-bh,bw,bh+40);if(hash(i*9+seed)>0.7){ctx.fillRect(bx+bw*0.45,base-40-bh-30,3,30);}
   if(!paper)for(let q=0;q<14;q++){const wx=bx+8+(q%4)*(bw-16)/4,wy=base-30-bh+16+Math.floor(q/4)*28;if(wy>base-50||hash(i*31+q+seed)<0.86)continue;ctx.fillStyle=`rgba(255,210,120,${winA})`;ctx.fillRect(wx,wy,7,10);}}};
 layer(0.15,170,'rgba(8,12,28,0.85)',0.18,140,300,1);layer(0.35,230,'rgba(14,20,40,0.92)',0.32,90,220,7);
 ctx.save();ctx.translate(-camx,0);
 // power lines between poles
 const poles=[120,1402,2060,2800,3480,4220,5160];stroke(TD_OL,6);for(const px of poles){line(px,base,px,base-330);line(px-30,base-310,px+30,base-310);}
 stroke(paper?'#555':'#0a0a10',1.6);for(let i=0;i<poles.length-1;i++)for(const off of [-24,24]){ctx.beginPath();ctx.moveTo(poles[i]+off,base-310);ctx.quadraticCurveTo((poles[i]+poles[i+1])/2,base-260,poles[i+1]+off,base-310);ctx.stroke();}
 if(!paper)for(let i=0;i<4;i++){const bx=poles[2]+140+i*26,by=base-283+Math.abs(Math.sin(i))*4;ctx.fillStyle='#0a0a10';circ(bx,by,4,true);ctx.beginPath();ctx.moveTo(bx-3,by);ctx.lineTo(bx+5,by-3);ctx.lineTo(bx+3,by+1);ctx.fill();}  // birds on the wire
 // ---------- buildings ----------
 // missions stop
 {const x=TOWN_X.missions;tdRect(x-90,base-190,180,14,'#3a6a9a',3);stroke(TD_OL,4);line(x-80,base-176,x-80,base);line(x+80,base-176,x+80,base);
  ctx.fillStyle=paper?'#fff':'rgba(160,200,255,0.22)';ctx.fillRect(x-76,base-170,152,110);stroke(TD_OL,3);ctx.strokeRect(x-76,base-170,152,110);
  tdRect(x-56,base-150,46,62,'#f4f0e4',2);for(let i=0;i<5;i++){stroke('#888',1.5);line(x-50,base-140+i*10,x-18,base-140+i*10);}           // timetable
  tdRect(x-60,base-44,120,8,'#7a4a2a',2);stroke(TD_OL,3);line(x-50,base-36,x-50,base);line(x+50,base-36,x+50,base);
  stroke('#2a2a30',7);line(x+130,base,x+130,base-230);ctx.fillStyle=paper?'#fff':'#1c6a3a';ctx.beginPath();ctx.moveTo(x+60,base-250);ctx.lineTo(x+190,base-250);ctx.lineTo(x+214,base-228);ctx.lineTo(x+190,base-206);ctx.lineTo(x+60,base-206);ctx.closePath();ctx.fill();stroke(paper?'#111':'#fff',3);ctx.stroke();text('MISSIONS',x+134,base-228,17,paper?'#111':'#fff','center',FONT,'900');}
 // a house (used for Blue's house / hideout and Yellow & Violet's)
 const house=(x,w,h,wall,roof,label,lab2,curtain,opts)=>{const L=x-w/2,T=base-h;tdRect(L,T,w,h,wall,4);tdSiding(L,T,w,h,wall);
  tdRect(x+w/2-110,T-130,40,90,'#7a3a2a',3);tdBrick(x+w/2-110,T-130,40,90,'#7a3a2a');tdSmoke(x+w/2-90,T-134,x);                   // chimney + smoke
  ctx.fillStyle=tdP(roof);ctx.beginPath();ctx.moveTo(L-24,T);ctx.lineTo(x,T-120);ctx.lineTo(L+w+24,T);ctx.closePath();ctx.fill();tdRoofTiles(L-24,T,x,T-120,L+w+24,roof);stroke(TD_OL,4);ctx.stroke();
  for(const [wx,wy] of [[L+40,T+40],[L+w-120,T+40],[L+40,T+150],[L+w-120,T+150]])tdWin(wx,wy,80,64,hash(wx+wy)>0.25,curtain,wy>T+100);
  tdRect(x-70,base-12,140,12,'#9a9a9a',2);tdRect(x-56,base-22,112,10,'#b0b0b0',2);                                    // doorstep
  ctx.fillStyle=paper?'#fff':'#ffe9a0';circ(x+58,base-150,6,true);if(!paper){const gl=ctx.createRadialGradient(x+58,base-150,2,x+58,base-150,40);gl.addColorStop(0,'rgba(255,230,160,0.5)');gl.addColorStop(1,'rgba(255,230,160,0)');ctx.fillStyle=gl;ctx.fillRect(x+18,base-190,80,80);}
  stroke(TD_OL,4);line(L-50,base,L-50,base-70);tdRect(L-68,base-96,36,26,opts.mail||'#c8141c',2);                          // mailbox
  if(label){const sw=Math.max(150,label.length*15);tdRect(x-sw/2,T+8,sw,30,opts.signBg||'#f4f0e4',3);text(label,x,T+24,18,paper?'#111':opts.signCol||'#111','center',FONT,'900');}
  for(let k=0;k<6;k++){ctx.fillStyle=tdP('#2a6a3a');circ(L+20+k*22,base-8,14,true);}stroke(TD_OL,1.5);for(let k=0;k<6;k++)circ(L+20+k*22,base-8,14);  // hedge
 };
 if(P4){// Blue's hideout, as it was: two lit windows and the boarded-up garage
  const hx=TOWN_X.blue,hw=460,hh=260;tdRect(hx-hw/2,base-hh,hw,hh,'#3e4658',4);ctx.fillStyle=tdP('#22283a');ctx.beginPath();ctx.moveTo(hx-hw/2-24,base-hh);ctx.lineTo(hx,base-hh-110);ctx.lineTo(hx+hw/2+24,base-hh);ctx.closePath();ctx.fill();stroke(TD_OL,4);ctx.stroke();
  ctx.fillStyle=tdP('#1e9bff');ctx.fillRect(hx-hw/2,base-hh,hw,8);for(const wx of [hx-hw/2+70,hx+hw/2-70])tdWin(wx-36,base-hh+40,72,70,true,null);
  tdRect(hx-200,base-130,120,130,'#22283a',4);stroke(TD_OL,3);for(let k=1;k<6;k++)line(hx-200,base-130+k*21,hx-80,base-130+k*21);
  text("BLUE'S HIDEOUT",hx,base-hh-122,18,paper?'#111':'#7fc8ff','center',FONT,'900');}
 else{// Blue's house, turned into the team's base: garage, shutters, dish, camera, floodlight, keypad door, sandbags
  const x=TOWN_X.blue,w=520,h=300,L=x-w/2,T=base-h;
  house(x,w,h,'#9fb8e0','#2a4a8a',null,0,'#1e5ab0',{});
  // steel shutter over one upstairs window, plywood over another
  tdRect(L+40,T+40,80,64,'#7a8290',3);stroke('rgba(0,0,0,0.35)',1.5);for(let k=1;k<6;k++)line(L+40,T+40+k*10.6,L+120,T+40+k*10.6);
  ctx.save();ctx.translate(L+w-80,T+190);ctx.rotate(0.06);tdRect(-44,-36,88,72,'#c8a060',3);stroke('rgba(90,60,20,0.5)',1.5);line(-44,-10,44,-14);line(-30,-36,-34,36);ctx.fillStyle='#555';for(const [a,b] of [[-38,-30],[38,-30],[-38,30],[38,30]])circ(a,b,2.5,true);ctx.restore();
  // the garage built onto the side
  const gx=L+w,gw=220,gh=180;tdRect(gx,base-gh,gw,gh,'#8a9ab8',4);tdBrick(gx,base-gh,gw,gh,'#8a9ab8');tdRect(gx-6,base-gh-14,gw+12,14,'#4a5a7a',3);
  tdRect(gx+24,base-140,gw-48,140,'#6a7488',3);stroke('rgba(0,0,0,0.35)',2);for(let k=1;k<8;k++)line(gx+24,base-140+k*17.5,gx+gw-24,base-140+k*17.5);
  ctx.fillStyle=tdP('#ffd21a');ctx.fillRect(gx+24,base-8,gw-48,8);ctx.fillStyle=TD_OL;for(let k=0;k<8;k++)ctx.fillRect(gx+28+k*22,base-8,10,8);              // hazard stripe
  // satellite dish + antenna on the roof
  ctx.save();ctx.translate(x-120,T-62);ctx.rotate(-0.5);ctx.fillStyle=tdP('#d8dce4');ctx.beginPath();ctx.ellipse(0,0,30,14,0,0,Math.PI*2);ctx.fill();stroke(TD_OL,3);ctx.stroke();stroke(TD_OL,2.5);line(0,0,18,-14);ctx.restore();stroke(TD_OL,3);line(x-120,T-56,x-120,T-30);
  stroke(TD_OL,3);line(x+40,T-110,x+40,T-190);line(x+28,T-170,x+52,T-170);line(x+32,T-150,x+48,T-150);if(!paper&&Math.sin(t*0.08)>0.3){ctx.fillStyle='#ff3a3a';circ(x+40,T-194,4,true);}
  // security camera + floodlight
  tdRect(L-6,T+16,10,6,'#333',1);ctx.save();ctx.translate(L-8,T+10);ctx.rotate(0.35+Math.sin(t*0.01)*0.3);tdRect(-22,-6,24,12,'#dfe3ea',2);if(!paper&&(t>>4)%2){ctx.fillStyle='#ff3a3a';circ(-18,0,2,true);}ctx.restore();
  tdRect(gx+gw-30,base-gh-34,22,16,'#333',2);if(!paper){ctx.fillStyle='rgba(255,255,230,0.12)';ctx.beginPath();ctx.moveTo(gx+gw-26,base-gh-18);ctx.lineTo(gx+gw-140,base+30);ctx.lineTo(gx+gw+60,base+30);ctx.closePath();ctx.fill();}
  // reinforced door: steel plate + keypad
  tdRect(x-36,base-170,72,170,'#5a6270',4);ctx.fillStyle='#888';for(const [a,b] of [[-28,-160],[28,-160],[-28,-10],[28,-10],[-28,-85],[28,-85]])circ(x+a,base+b,3,true);
  tdRect(x+44,base-110,18,26,'#222',2);if(!paper){ctx.fillStyle=(t>>5)%2?'#3aff6a':'#1a8a3a';circ(x+53,base-104,2.5,true);}
  // "BASE" bolted over the old house sign, team symbol sprayed on the wall
  tdRect(x-80,T+8,160,30,'#f4f0e4',3);text("BLUE'S HOUSE",x,T+23,16,'#999','center',FONT,'900');ctx.save();ctx.translate(x,T+24);ctx.rotate(-0.05);tdRect(-58,-17,116,34,'#1c2d8f',3);text('THE BASE',0,1,20,paper?'#111':'#fff','center',FONT,'900');ctx.restore();
  if(!paper){ctx.save();ctx.globalAlpha=0.8;stroke('#1e9bff',6);ctx.beginPath();ctx.moveTo(L+190,T+230);ctx.lineTo(L+176,T+258);ctx.lineTo(L+196,T+258);ctx.lineTo(L+180,T+290);ctx.stroke();stroke('#ffd21a',4);ctx.beginPath();ctx.arc(L+186,T+262,30,0,Math.PI*2);ctx.stroke();ctx.restore();}
  // sandbags by the garage, chain-link fence section
  for(let i=0;i<5;i++){ctx.fillStyle=tdP('#b8a070');ctx.beginPath();ctx.ellipse(gx+gw+26+(i%3)*28+(i>2?14:0),base-10-(i>2?18:0),16,10,0,0,Math.PI*2);ctx.fill();stroke(TD_OL,2);ctx.stroke();}
  stroke(TD_OL,3);line(L-150,base,L-150,base-110);line(L-70,base,L-70,base-110);line(L-150,base-110,L-70,base-110);stroke(paper?'rgba(0,0,0,0.3)':'rgba(180,190,200,0.5)',1.2);
  for(let k=0;k<9;k++){line(L-150+k*10,base,L-150+k*10+40,base-110);line(L-150+k*10+40,base,L-150+k*10,base-110);}}
 if(P4){// Yellow & Violet's little log cabin
  const x=TOWN_X.plot,w=330,h=200,top=base-h;
  for(let y=top,i=0;y<base;y+=25,i++){ctx.fillStyle=tdP(i%2?'#6e4a2a':'#63421f');ctx.fillRect(x-w/2,y,w,25);ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(x-w/2,y+22,w,3);
   for(const ex of [x-w/2,x+w/2]){ctx.fillStyle=tdP('#8a6038');ctx.beginPath();ctx.ellipse(ex,y+12,13,12,0,0,Math.PI*2);ctx.fill();stroke('#2a1808',2);ctx.stroke();}}
  tdRect(x+70,top-120,40,90,'#5a5a62',3);tdSmoke(x+90,top-124,x);
  ctx.fillStyle=tdP('#3a2416');ctx.beginPath();ctx.moveTo(x-w/2-34,top+6);ctx.lineTo(x,top-100);ctx.lineTo(x+w/2+34,top+6);ctx.closePath();ctx.fill();stroke(TD_OL,4);ctx.stroke();
  stroke('rgba(0,0,0,0.35)',2);for(let k=1;k<5;k++){const yy=top+6-k*21,hw=(w/2+34)*(1-k*21/106);line(x-hw,yy,x+hw,yy);}
  for(const wx of [x-100,x+100]){tdWin(wx-30,top+50,60,54,true,'#7a2a3a',true);}
  // stone foundation
  for(let k=0;k<11;k++){ctx.fillStyle=tdP(k%2?'#8a8a8a':'#9a9a96');ctx.beginPath();ctx.ellipse(x-w/2+15+k*30,base-6,15,8,0,0,Math.PI*2);ctx.fill();stroke(TD_OL,1.5);ctx.stroke();}
  // covered porch: roof, posts, rail, rocking chair, lantern, wind chimes
  ctx.fillStyle=tdP('#4a2e18');ctx.beginPath();ctx.moveTo(x-80,top+110);ctx.lineTo(x+90,top+110);ctx.lineTo(x+110,top+130);ctx.lineTo(x-100,top+130);ctx.closePath();ctx.fill();stroke(TD_OL,3);ctx.stroke();
  for(const px of [x-90,x+100]){tdRect(px-5,top+130,10,base-top-142,'#6e4a2a',2);}tdRect(x-90,base-50,190,6,'#6e4a2a',2);for(let k=0;k<7;k++){if(Math.abs(x-90+k*27-x)<45)continue;stroke(TD_OL,2);line(x-90+k*27,base-44,x-90+k*27,base-14);}
  tdRect(x-110,base-14,230,14,'#5a3a20',3);                                                                      // porch boards
  {const rk=Math.sin(t*0.04)*0.08;ctx.save();ctx.translate(x+130,base-14);ctx.rotate(rk);stroke(TD_OL,3);ctx.beginPath();ctx.arc(0,6,26,Math.PI*1.15,Math.PI*1.85);ctx.stroke();stroke('#7a4a2a',4);line(-14,-8,-14,-34);line(10,-8,10,-34);line(-16,-12,14,-12);line(-16,-34,14,-34);ctx.restore();}
  ctx.fillStyle=paper?'#fff':'#ffe0a0';circ(x+56,top+122,6,true);stroke(TD_OL,2);line(x+56,top+130,x+56,top+116);
  if(!paper){const gl=ctx.createRadialGradient(x+56,top+122,2,x+56,top+122,60);gl.addColorStop(0,'rgba(255,210,140,0.45)');gl.addColorStop(1,'rgba(255,210,140,0)');ctx.fillStyle=gl;ctx.fillRect(x-4,top+62,120,120);}
  for(let k=0;k<4;k++){const sw=Math.sin(t*0.06+k)*3*(Math.abs(WIND.now||0)+0.3);stroke('#aab',1.5);line(x-60+k*8,top+130,x-60+k*8+sw,top+150+k*4);}
  // wood pile with an axe
  for(let r=0;r<3;r++)for(let c=0;c<4-r;c++){const lx=x-w/2-70+c*22+r*11,ly=base-10-r*18;ctx.fillStyle=tdP('#7a4a2a');circ(lx,ly,10,true);stroke(TD_OL,1.5);circ(lx,ly,10);ctx.fillStyle=tdP('#c8a060');circ(lx,ly,5,true);}
  stroke('#5a3a20',4);line(x-w/2-90,base,x-w/2-76,base-60);ctx.fillStyle=tdP('#8a8a90');ctx.beginPath();ctx.moveTo(x-w/2-80,base-56);ctx.lineTo(x-w/2-62,base-70);ctx.lineTo(x-w/2-66,base-50);ctx.closePath();ctx.fill();
  // Violet's herb garden + stepping stones + mailbox
  for(let i=0;i<8;i++){const gx=x+w/2+40+i*16;stroke(tdP('#3a8a3a'),2);for(let k=-1;k<=1;k++)line(gx,base-4,gx+k*5,base-18-(i%3)*4);ctx.fillStyle=tdP(['#c070ff','#fff','#ff6ad0'][i%3]);circ(gx,base-20-(i%3)*4,3,true);}
  tdRect(x+w/2+34,base-8,140,8,'#5a3a20',2);
  for(let k=0;k<4;k++){ctx.fillStyle=tdP('#9a9a96');ctx.beginPath();ctx.ellipse(x-20+k*36-(k%2)*6,base+16+k*4,14,5,0,0,Math.PI*2);ctx.fill();}
  stroke(TD_OL,4);line(x+w/2+200,base,x+w/2+200,base-70);tdRect(x+w/2+182,base-94,36,24,'#7a4a2a',2);ctx.fillStyle=tdP('#c070ff');ctx.fillRect(x+w/2+214,base-92,4,14);
  text('YELLOW & VIOLET',x,top-118,18,paper?'#111':'#ffd21a','center',FONT,'900');
  for(let i=0;i<9;i++){ctx.fillStyle=tdP(['#c070ff','#ff6ad0','#fff'][i%3]);circ(x-210+i*14,base-14-(i%2)*4,5,true);}}
 else{const x=TOWN_X.plot;ctx.fillStyle=paper?'#f4f1ea':'#3a5a2a';ctx.fillRect(x-240,base-18,480,18);if(!paper)for(let i=0;i<60;i++){stroke(i%2?'#4a7a3a':'#2a4a1a',2);const gx=x-236+hash(i)*472;line(gx,base-16,gx+hash(i*3)*6-3,base-26-hash(i*5)*8);}
  stroke(TD_OL,2.5);for(let k=-240;k<=240;k+=30){line(x+k,base,x+k,base-46);ctx.fillStyle=tdP('#e8e0d0');ctx.beginPath();ctx.moveTo(x+k-4,base-46);ctx.lineTo(x+k,base-54);ctx.lineTo(x+k+4,base-46);ctx.fill();}line(x-240,base-36,x+240,base-36);line(x-240,base-18,x+240,base-18);
  stroke(TD_OL,4);line(x+60,base,x+60,base-150);ctx.save();ctx.translate(x+60,base-170);ctx.rotate(-0.04);tdRect(-90,-40,180,70,'#f4f0e4',3);text('FOR SALE',0,-16,26,'#c8141c','center',FONT,'900');text('Plot 2 · Inkwell St',0,14,13,'#333','center',FONT,'700');ctx.restore();
  stroke('#5a5a5a',4);line(x-120,base-18,x-104,base-80);tdRect(x-114,base-92,22,14,'#8a8a8a',2);                        // a shovel left in the dirt
  // the cat on the fence
  if(!paper){const cx=x-180,cy=base-46,bl=Math.sin(t*0.05)>0.97;ctx.fillStyle='#1a1a1a';ctx.beginPath();ctx.ellipse(cx,cy-8,14,9,0,0,Math.PI*2);ctx.fill();circ(cx+12,cy-18,7,true);ctx.beginPath();ctx.moveTo(cx+7,cy-23);ctx.lineTo(cx+9,cy-31);ctx.lineTo(cx+13,cy-24);ctx.moveTo(cx+13,cy-24);ctx.lineTo(cx+17,cy-31);ctx.lineTo(cx+18,cy-22);ctx.fill();
   stroke('#1a1a1a',3);ctx.beginPath();ctx.moveTo(cx-13,cy-8);ctx.quadraticCurveTo(cx-26,cy+4+Math.sin(t*0.08)*6,cx-22,cy+14);ctx.stroke();if(!bl){ctx.fillStyle='#ffe28a';circ(cx+10,cy-19,1.6,true);circ(cx+15,cy-19,1.6,true);}}}
 // Ink Café
 {const x=TOWN_X.cafe,w=440,h=260,L=x-w/2,T=base-h;tdRect(L,T,w,h,'#c8946a',4);tdBrick(L,T,w,h,'#c8946a');tdRect(L-10,T-16,w+20,16,'#8a5a3a',3);
  for(const wx of [L+30,L+w-150]){tdRect(wx,T+100,120,90,paper?'#fff':'#ffe0a8',3);if(!paper){for(let i=0;i<3;i++){tdRect(wx+16+i*36,T+160,20,24,'#f4f0e4',1.5);ctx.fillStyle='#6a3a1a';ctx.fillRect(wx+18+i*36,T+163,16,6);}ctx.fillStyle='rgba(255,255,255,0.25)';ctx.beginPath();ctx.moveTo(wx+10,T+104);ctx.lineTo(wx+40,T+104);ctx.lineTo(wx+12,T+186);ctx.closePath();ctx.fill();}}
  for(let k=0;k<9;k++){ctx.fillStyle=tdP(k%2?'#fff':'#c8141c');ctx.beginPath();ctx.moveTo(L+8+k*47,T+60);ctx.lineTo(L+55+k*47,T+60);ctx.lineTo(L+55+k*47,T+86);ctx.quadraticCurveTo(L+31+k*47,T+98,L+8+k*47,T+86);ctx.closePath();ctx.fill();}stroke(TD_OL,2.5);ctx.strokeRect(L+8,T+60,w-16,26);
  tdRect(x-75,T+14,150,36,'#2a1a10',3);if(!paper){ctx.save();ctx.shadowColor='#ffb060';ctx.shadowBlur=14+Math.sin(t*0.1)*4;text('INK CAFÉ',x,T+33,22,'#ffe0b0','center',FONT,'900');ctx.restore();}else text('INK CAFÉ',x,T+33,22,'#111','center',FONT,'900');
  if(!paper){const on=Math.sin(t*0.05)>-0.9;ctx.save();ctx.shadowColor='#ff3a5a';ctx.shadowBlur=on?12:0;text('OPEN',L+w-90,T+120,16,on?'#ff6a7a':'#552','center',FONT,'900');ctx.restore();}
  // tables outside + A-frame menu
  for(const tx of [x+260,x+360]){stroke(TD_OL,3);line(tx,base,tx,base-50);tdRect(tx-26,base-54,52,6,'#e8e0d0',2);stroke(TD_OL,2.5);line(tx,base-54,tx,base-120);ctx.fillStyle=tdP(tx%2?'#c8141c':'#fff');ctx.beginPath();ctx.moveTo(tx-46,base-112);ctx.quadraticCurveTo(tx,base-140,tx+46,base-112);ctx.closePath();ctx.fill();ctx.stroke();
   for(const cx of [tx-34,tx+34]){stroke(TD_OL,2.5);line(cx,base,cx,base-30);line(cx,base-30,cx+(cx<tx?-8:8),base-58);line(cx-8,base-30,cx+8,base-30);}}
  ctx.save();ctx.translate(x-260,base);stroke(TD_OL,3);ctx.fillStyle=tdP('#1a1a1a');ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(-14,-76);ctx.lineTo(14,-76);ctx.lineTo(26,0);ctx.closePath();ctx.fill();ctx.stroke();
   if(!paper){for(let i=0;i<4;i++){stroke('#f4f0e4',1.5);line(-12,-62+i*13,10,-62+i*13);}}ctx.restore();}
 // Groove Records
 {const x=TOWN_X.records,w=400,h=280,L=x-w/2,T=base-h;tdRect(L,T,w,h,'#4a2a6a',4);tdBrick(L,T,w,h,'#4a2a6a');tdRect(L-10,T-16,w+20,16,'#2a1a3a',3);
  tdRect(x-110,T+14,220,36,'#120818',3);if(!paper){ctx.save();ctx.shadowColor='#ff6ad0';ctx.shadowBlur=14+Math.sin(t*0.13)*5;text('GROOVE RECORDS',x,T+33,20,'#ff6ad0','center',FONT,'900');ctx.restore();}else text('GROOVE RECORDS',x,T+33,20,'#111','center',FONT,'900');
  for(const wx of [L+24,L+w-144]){tdRect(wx,T+96,120,96,paper?'#fff':'#2a1a3a',3);for(let i=0;i<3;i++){const c=['#ff6ad0','#3ad8ff','#ffd21a'][i];tdRect(wx+8+i*38,T+120,32,32,c,1.5);ctx.fillStyle=tdP('#111');circ(wx+24+i*38,T+136,9,true);ctx.fillStyle=tdP(c);circ(wx+24+i*38,T+136,3,true);}}
  // big vinyl on the wall, spinning
  ctx.save();ctx.translate(L+w-40,T+230);ctx.rotate(t*0.03);ctx.fillStyle=tdP('#111');circ(0,0,28,true);stroke('#333',1);for(const r of [12,18,24])circ(0,0,r);ctx.fillStyle=tdP('#ff6ad0');circ(0,0,8,true);ctx.fillStyle='#fff';ctx.fillRect(6,-2,6,3);ctx.restore();
  for(const [px,c] of [[L+40,'#3ad8ff'],[L+80,'#ffd21a']]){ctx.save();ctx.translate(px,T+230);ctx.rotate(-0.06);tdRect(-16,-24,32,44,c,2);text('♪',0,-2,20,'#111','center',FONT,'900');ctx.restore();}}
 // the park: trees, a fountain, flower beds, the bench, a bin
 {const x=TOWN_X.park;tdTree(x-230,base,1,'#2a7a3a');tdTree(x+220,base,1.1,'#2f8a40');tdTree(x-90,base,0.8,'#2a7a3a');
  // fountain
  tdRect(x+70,base-30,110,30,'#9a9a9a',3);tdRect(x+116,base-90,18,60,'#aaa',2);tdRect(x+96,base-96,58,10,'#bbb',2);
  if(!paper){ctx.fillStyle='rgba(140,200,255,0.6)';for(let i=0;i<10;i++){const k=((t*2+i*12)%60)/60;circ(x+125+Math.sin(i)*k*40,base-100+k*k*70-20*k,2.5,true);}ctx.fillStyle='rgba(120,180,240,0.5)';ctx.fillRect(x+74,base-26,102,10);}
  for(let i=0;i<10;i++){ctx.fillStyle=tdP(['#ff6ad0','#ffd21a','#fff','#c070ff','#ff7a12'][i%5]);circ(x-200+i*16,base-10-(i%2)*5,5,true);ctx.fillStyle=tdP('#2a6a3a');circ(x-200+i*16,base-4,5,true);}
  tdRect(x-60,base-44,120,10,'#7a4a2a',2);tdRect(x-60,base-74,120,8,'#7a4a2a',2);tdRect(x-54,base-34,8,34,'#3a3a3a',0);tdRect(x+46,base-34,8,34,'#3a3a3a',0);
  tdRect(x+300,base-50,30,50,'#3a5a3a',2);tdRect(x+296,base-56,38,8,'#2a4a2a',2);}
 // Navy's Dojo
 {const x=TOWN_X.dojo,w=560,h=240,L=x-w/2,T=base-h;tdRect(L,T,w,h,'#e8dcc4',4);
  stroke(paper?'rgba(0,0,0,0.25)':'#6a4a2a',8);for(let k=0;k<=4;k++)line(L+k*w/4,T,L+k*w/4,base);line(L,T+90,L+w,T+90);                    // timber frame
  for(const wx of [L+40,L+w-150]){tdRect(wx,T+110,110,80,paper?'#fff':'#ffe8b8',3);stroke(TD_OL,1.5);for(let i=1;i<4;i++){line(wx+i*27.5,T+110,wx+i*27.5,T+190);}for(let i=1;i<3;i++)line(wx,T+110+i*26.6,wx+110,T+110+i*26.6);}
  for(let k=0;k<2;k++){const yy=T-k*70,ww=w/2+40-k*60;ctx.fillStyle=tdP('#1c2d8f');ctx.beginPath();ctx.moveTo(x-ww-20,yy+10);ctx.quadraticCurveTo(x-ww,yy-20,x-ww+30,yy-26);ctx.lineTo(x+ww-30,yy-26);ctx.quadraticCurveTo(x+ww,yy-20,x+ww+20,yy+10);ctx.closePath();ctx.fill();stroke(TD_OL,4);ctx.stroke();
   stroke(paper?'rgba(0,0,0,0.2)':'#14205a',1.5);for(let xx=x-ww;xx<x+ww;xx+=14)line(xx,yy-22,xx-2,yy+6);
   if(k===0){tdRect(x-ww+40,yy-70,(ww-40)*2,46,'#e8dcc4',3);}}
  tdRect(x-90,T+30,180,38,'#1c2d8f',3);text("NAVY'S DOJO",x,T+49,22,paper?'#111':'#fff','center',FONT,'900');
  for(const lx of [L+60,L+w-60,x-120,x+120])tdLantern(lx,T+28,'#c8141c');
  for(const bx of [L-30,L+w+30]){ctx.fillStyle=tdP('#3a5a2a');for(let i=0;i<4;i++){tdRect(bx-12+i*8,base-150+i*12,5,150-i*12,'#5a8a3a',1);}}       // bamboo
  for(const sx of [L-70,L+w+70]){tdRect(sx-16,base-20,32,20,'#9a9a9a',2);tdRect(sx-6,base-60,12,40,'#aaa',2);tdRect(sx-22,base-78,44,18,'#9a9a9a',2);if(!paper){ctx.fillStyle='rgba(255,200,120,0.6)';ctx.fillRect(sx-8,base-74,16,10);}}  // stone lanterns
  // banners
  for(const bx of [L+150,L+w-150]){tdRect(bx-14,T+100,28,90,'#c8141c',2);stroke(paper?'#111':'#fff',3);line(bx-6,T+115,bx+6,T+130);line(bx,T+125,bx,T+175);line(bx-8,T+150,bx+8,T+148);}}
 // ---------- street furniture ----------
 const hydrant=hx=>{tdRect(hx-9,base-32,18,32,'#c8141c',2);tdRect(hx-12,base-38,24,8,'#c8141c',2);tdRect(hx-15,base-24,30,7,'#a81010',2);};
 const bin=bx=>{tdRect(bx-14,base-46,28,46,'#3a4a3a',2);tdRect(bx-17,base-52,34,8,'#2a3a2a',2);};
 hydrant(440);hydrant(2950);hydrant(4060);bin(1240);bin(2700);bin(3990);
 // a poster on the café wall side and the records side
 for(const [px,c,tx] of [[TOWN_X.cafe-200,'#ffd21a','LIVE MUSIC'],[TOWN_X.records+180,'#3ad8ff','LOST CAT?']]){ctx.save();ctx.translate(px,base-120);ctx.rotate(0.05);tdRect(-24,-30,48,60,c,2);text(tx.split(' ')[0],0,-12,10,'#111','center',FONT,'900');text(tx.split(' ')[1]||'',0,2,10,'#111','center',FONT,'900');ctx.restore();}
 // a parked car between the café and the record shop
 {const cx=2750;ctx.save();ctx.translate(cx,base+20);tdRect(-90,-46,180,36,'#3a6a8a',3);ctx.fillStyle=tdP('#3a6a8a');ctx.beginPath();ctx.moveTo(-60,-46);ctx.lineTo(-40,-78);ctx.lineTo(40,-78);ctx.lineTo(62,-46);ctx.closePath();ctx.fill();stroke(TD_OL,3);ctx.stroke();
  ctx.fillStyle=paper?'#fff':'rgba(180,220,255,0.6)';ctx.beginPath();ctx.moveTo(-52,-48);ctx.lineTo(-36,-72);ctx.lineTo(-4,-72);ctx.lineTo(-4,-48);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(4,-48);ctx.lineTo(4,-72);ctx.lineTo(36,-72);ctx.lineTo(54,-48);ctx.closePath();ctx.fill();
  for(const wx of [-54,54]){ctx.fillStyle=tdP('#111');circ(wx,-8,17,true);ctx.fillStyle=tdP('#888');circ(wx,-8,7,true);}if(!paper){ctx.fillStyle='#ffe9a0';ctx.fillRect(84,-40,6,8);}ctx.restore();}
 // ---------- ground ----------
 ctx.fillStyle=paper?'#f4f1ea':'#5a5a62';ctx.fillRect(0,base,R.w,30);stroke(paper?'rgba(0,0,0,0.2)':'#4a4a52',1.5);for(let x=0;x<R.w;x+=48)line(x,base,x-6,base+30);
 ctx.fillStyle=paper?'#ddd':'#7a7a82';ctx.fillRect(0,base+28,R.w,6);ctx.fillStyle=paper?'#ece7db':'#2a2a30';ctx.fillRect(0,base+34,R.w,H-base);
 stroke(TD_OL,3);line(0,base,R.w,base);line(0,base+34,R.w,base+34);ctx.fillStyle=paper?'#111':'#e8d870';for(let x=40;x<R.w;x+=160)ctx.fillRect(x,base+92,80,8);
 ctx.fillStyle=paper?'#111':'rgba(255,255,255,0.7)';for(let x=TOWN_X.cafe+120;x<TOWN_X.cafe+260;x+=24)ctx.fillRect(x,base+40,14,40);                      // zebra crossing
 if(!paper&&(sky==='rain'||sky==='night')){for(const px of [700,1900,3300,4500]){const gl=ctx.createRadialGradient(px,base+60,4,px,base+60,70);gl.addColorStop(0,sky==='rain'?'rgba(255,220,150,0.25)':'rgba(140,160,220,0.12)');gl.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.ellipse(px,base+60,80,14,0,0,Math.PI*2);ctx.fill();}}
 // street lamps
 for(const x of [500,2050,2760,3420,4180,5150]){stroke(TD_OL,5);line(x,base,x,base-230);ctx.beginPath();ctx.moveTo(x,base-230);ctx.quadraticCurveTo(x+4,base-250,x+20,base-246);ctx.stroke();ctx.fillStyle=TD_OL;ctx.fillRect(x+10,base-248,24,12);
  if(!paper){const gl=ctx.createRadialGradient(x+22,base-236,4,x+22,base-236,150);gl.addColorStop(0,'rgba(255,220,140,0.5)');gl.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=gl;ctx.fillRect(x-128,base-386,300,300);ctx.fillStyle='#ffe0a0';circ(x+22,base-234,6,true);
   ctx.fillStyle='rgba(255,220,140,0.08)';ctx.beginPath();ctx.moveTo(x+12,base-232);ctx.lineTo(x-60,base+30);ctx.lineTo(x+104,base+30);ctx.lineTo(x+32,base-232);ctx.fill();}}
 if(sky==='rain'){stroke('rgba(180,200,240,0.35)',1.5);for(let i=0;i<140;i++){const xx=camx+hash(i*3)*W,yy=(hash(i*7)*H+t*9)%H;line(xx,yy,xx-4,yy+16);}}
 ctx.restore();};
// ---------- shop interiors ----------
{const _hf=hfx;hfx=function(o,x,base){const k=o[0];
  if(k==='cafetable'){const tx=o[1];ctx.save();stroke(TD_OL,4);line(tx,base,tx,base-62);ctx.fillStyle='#e8e0d0';ctx.beginPath();ctx.ellipse(tx,base-64,48,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    tdRect(tx-14,base-84,14,16,'#f4f0e4',2);ctx.fillStyle='#6a3a1a';ctx.fillRect(tx-12,base-81,10,5);for(const cx of [tx-62,tx+62]){stroke(TD_OL,3);line(cx,base,cx,base-36);line(cx-14,base-36,cx+14,base-36);line(cx+(cx<tx?-12:12),base-36,cx+(cx<tx?-12:12),base-78);}ctx.restore();return;}
  if(k==='pendant'){const px=o[1];ctx.save();stroke(TD_OL,2);line(px,0,px,150);ctx.fillStyle='#2a2a2a';ctx.beginPath();ctx.moveTo(px-22,170);ctx.lineTo(px-12,150);ctx.lineTo(px+12,150);ctx.lineTo(px+22,170);ctx.closePath();ctx.fill();
    const gl=ctx.createRadialGradient(px,175,4,px,175,170);gl.addColorStop(0,'rgba(255,220,150,0.45)');gl.addColorStop(1,'rgba(255,220,150,0)');ctx.fillStyle=gl;ctx.fillRect(px-170,170,340,300);ctx.fillStyle='#ffe9a0';circ(px,172,6,true);ctx.restore();return;}
  if(k==='crates'){const cx=o[1];ctx.save();for(let i=0;i<3;i++){tdRect(cx-90+i*62,base-70,58,70,'#8a5a2a',3);for(let j=0;j<6;j++){ctx.fillStyle=['#ff6ad0','#3ad8ff','#ffd21a','#58d854','#fff','#c070ff'][(i*3+j)%6];ctx.fillRect(cx-86+i*62+j*9,base-92+(j%2)*4,7,24);}}ctx.restore();return;}
  if(k==='speaker'){const sx=o[1];ctx.save();tdRect(sx-36,base-150,72,150,'#1a1a1a',3);for(const [yy,r] of [[base-110,24],[base-50,16]]){ctx.fillStyle='#333';circ(sx,yy,r,true);ctx.fillStyle='#111';circ(sx,yy,r*0.45+Math.max(0,Math.sin(G.t*0.5))*3,true);}ctx.restore();return;}
  if(k==='recwall'){const rx=o[1];ctx.save();tdRect(rx-140,120,280,200,'#5a3a2a',3);for(let r=0;r<3;r++)for(let c=0;c<6;c++){const col=['#ff6ad0','#3ad8ff','#ffd21a','#58d854','#ff7a12','#c070ff'][(r+c*2)%6];tdRect(rx-130+c*45,132+r*62,38,38,col,1.5);ctx.fillStyle='#111';circ(rx-111+c*45,151+r*62,10,true);}ctx.restore();return;}
  return _hf.apply(this,arguments);};}
{const _tr=townRooms;townRooms=function(){const T=_tr.apply(this,arguments);
  T.cafe.props=T.cafe.props.concat([['pendant',520],['pendant',1100],['cafetable',420],['cafetable',1140]]);
  T.records.props=T.records.props.concat([['recwall',1080],['crates',420],['crates',1080],['speaker',1240],['speaker',560]]);
  return T;};}
