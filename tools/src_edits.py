# Exact text edits made to the original game when building (each must match exactly once).
EDITS = [
 ("const x0=150,x1=x0+700*se,yb=455;", "const X0=S1[0].x,X1=S2[4].x+S2[4].w;const x0=X0,x1=x0+(X1+30-x0)*se,yb=462;logoSwash(c,X0,X1,yb,t,se);"),
 ("c.font=`900 40px ${FONT}`;c.textAlign='left';c.lineWidth=10;c.strokeStyle='#06081a';const st='THREADS OF INK';let x=x0+40;",
  "const st=logoSub();let fs=64;c.font=`900 ${fs}px ${FONT}`;let tw=0;for(const ch of st)tw+=c.measureText(ch).width;let SP=(X1-X0-tw)/Math.max(1,st.length-1);if(SP<4){fs=Math.floor(fs*(X1-X0-4*(st.length-1))/tw);c.font=`900 ${fs}px ${FONT}`;tw=0;for(const ch of st)tw+=c.measureText(ch).width;SP=(X1-X0-tw)/Math.max(1,st.length-1);}SP=Math.min(SP,13);c.textAlign='left';c.lineWidth=12;c.strokeStyle='#06081a';let x=X0+Math.max(0,(X1-X0)-(tw+SP*(st.length-1)))/2;"),
 ("c.fillStyle=k<7?'#ffffff':k<10?'#9fb4ff':'#f7d21a';c.fillText(ch,x,y);x+=w+6;", "c.fillStyle=logoSubCol(k,st);c.fillText(ch,x,y);x+=w+SP;"),
 ("y:96+drop(4,0).y,pose:idlePose(t),facing:-1,color:'#1e9bff',scale:0.8,jitter:0.2,outline:'#02040c',outlineW:3});accScarf(LOGOP.b||(LOGOP.b={}),rb,-1,'#7fd0ff',3,false,0.8);", "y:94+drop(4,0).y,pose:logoBluePose(t),facing:1,color:'#1e9bff',scale:1.25,jitter:0.2,outline:'#02040c',outlineW:4});accScarf(LOGOP.b||(LOGOP.b={}),rb,1,'#7fd0ff',5,true,1.25);logoSpark(rb,t);"),
 ("const ry=drawStick({x:Yl.x+Yl.w*0.62,y:278+drop(4,22).y,pose:POSE.sit,facing:1,color:'#f7d21a',scale:0.8,", "const ry=drawStick({x:Yl.x+Yl.w*0.72,y:274+drop(4,22).y,pose:logoYellowPose(t),facing:-1,color:'#f7d21a',scale:1.25,"),
 ("accHeadband(LOGOP.y||(LOGOP.y={}),ry,1,'#1c2d8f',-2,0.8);", "accHeadband(LOGOP.y||(LOGOP.y={}),ry,-1,'#1c2d8f',4,1.25);"),
 ("c.beginPath();c.rect(x0-20,yb-60,x1-x0+20,120);c.clip();", "c.beginPath();c.rect(x0-90,yb-90,x1-x0+90,150);c.clip();"),
 ("if(d>0){const dx=W+320-d*660;", "if(d>0){const dx=138*TILE+940-cx;"),
 ("function drawLogoNew(cx,cy,sc,t,alpha){const a=alpha==null?1:alpha;if(a<=0)return;", "function drawLogoNew(cx,cy,sc,t,alpha){const a=alpha==null?1:alpha;if(a<=0)return;if(typeof newLogo==='function'&&G.save.set.logo!=='old')return newLogo(cx,cy,sc,t,a);"),
]

# No one is called "Gold" in this game: it's Yellow, and Future Yellow (the house room is Yellow's bedroom in Blue's house)
EDITS += [
 ("Gold's Guardian", "Future Yellow's Guardian"),
 ("A Memory From Gold", "A Memory From Future Yellow"),
 ("Navy · Gold", "Navy · Future Yellow"),
 ("the one they called Gold", "Future Yellow"),
 ("Gold went quiet", "Future Yellow went quiet"),
 ("'Gold, eat something", "'Yellow, eat something"),
 ("Gold's room", "Yellow's room"),
 ("['gold','Gold']", "['gold','Yellow']"),
 ("Gold Rising", "Future Rising"),
 ("'Future Blue':'Navy',gd=(k===2&&done>=GOLD_REVEAL)?'Future Yellow':'Gold'", "'Future Blue':'Navy',gd='Future Yellow'"),
]
# v31.1: the scarf wraps around the neck and its tail flows from the BACK of that wrap
EDITS.append(("o.scarf.update(r.neck[0]-f*3,r.neck[1]+3,",
              "o.scarf.update(r.neck[0]-f*(scNew()?7:3),r.neck[1]+3,"))
EDITS.append(("if(C.scarfLen>8){stroke(C.scarf,9);line(r.neck[0]-7,r.neck[1]+3,r.neck[0]+7,r.neck[1]+5);}",
              "if(scNew()){stroke(C.scarf,C.scarfLen>8?9:7);line(r.neck[0]-f*7,r.neck[1]+3,r.neck[0]+f*6,r.neck[1]+5);}else if(C.scarfLen>8){stroke(C.scarf,9);line(r.neck[0]-7,r.neck[1]+3,r.neck[0]+7,r.neck[1]+5);}"))
EDITS.append(("a.scarf.update(a.band?r.head[0]-a.facing*r.hr*0.9:r.neck[0],",
              "a.scarf.update(a.band?r.head[0]-a.facing*r.hr*0.9:r.neck[0]-a.facing*(scNew()?7:0),"))
EDITS.append(("a.scarf.draw(a.band||'#7fd0ff',a.band?5:7);}",
              "a.scarf.draw(a.band||'#7fd0ff',a.band?5:7);if(!a.band&&scNew()){stroke('#7fd0ff',7);line(r.neck[0]-a.facing*7,r.neck[1]+3,r.neck[0]+a.facing*6,r.neck[1]+5);}}"))
EDITS.append(("ax=a.band?r.head[0]-a.facing*r.hr*0.9:r.neck[0],",
              "ax=a.band?r.head[0]-a.facing*r.hr*0.9:r.neck[0]-a.facing*(scNew()?7:0),"))
EDITS.append(("a.scarf.draw(col,a.scarfC?9:a.band?5:7);if(a.scarfC){stroke(col,9);line(r.neck[0]-7,r.neck[1]+3,r.neck[0]+7,r.neck[1]+5);}",
              "a.scarf.draw(col,a.scarfC?9:a.band?5:7);if(!a.band&&scNew()){stroke(col,a.scarfC?9:7);line(r.neck[0]-a.facing*7,r.neck[1]+3,r.neck[0]+a.facing*6,r.neck[1]+5);}else if(a.scarfC){stroke(col,9);line(r.neck[0]-7,r.neck[1]+3,r.neck[0]+7,r.neck[1]+5);}"))
# v31.5: guns look like guns (slide, barrel, grip, trigger guard), not a grey stick
EDITS.append(("if(o.weapon==='gun'){stroke('#3a3a3a',lw*0.9);const dx=eF[2]-eF[0],dy=eF[3]-eF[1],d=Math.hypot(dx,dy)||1;line(eF[2],eF[3],eF[2]+dx/d*16*s,eF[3]+dy/d*16*s);}",
              "if(o.weapon==='gun'){if(typeof drawGun==='function'&&!(G.save&&G.save.set.gunLook==='old'))drawGun(eF,s,lw);else{stroke('#3a3a3a',lw*0.9);const dx=eF[2]-eF[0],dy=eF[3]-eF[1],d=Math.hypot(dx,dy)||1;line(eF[2],eF[3],eF[2]+dx/d*16*s,eF[3]+dy/d*16*s);}}"))
# v32.6: drawStick also hands back elbows, knees, back limbs, shoulder and line width (for wardrobe arms/legs/feet items)
EDITS.append(("return {head,hand:[eF[2],eF[3]],neck,hip,hr,foot:[kF[2],kF[3]]};",
              "return {head,hand:[eF[2],eF[3]],neck,hip,hr,foot:[kF[2],kF[3]],eF,eB,kF,kB,sh,lw,f,s};"))
# v36.2: fire particles can be softened (Display -> Fire glow)
EDITS.append(("ctx.fillStyle=c;ctx.globalAlpha=Math.min(1,k*2);circ(p.x,p.y,p.size*(k>0.8?(1-k)*5:k*1.2),true);break;}",
              "ctx.fillStyle=c;ctx.globalAlpha=Math.min(1,k*2)*(typeof fireSoftA==='function'?fireSoftA():1);circ(p.x,p.y,p.size*(k>0.8?(1-k)*5:k*1.2)*(typeof fireSoftS==='function'?fireSoftS():1),true);break;}"))
EDITS.append(("case 'meteor':ctx.save();ctx.shadowColor=o.color;ctx.shadowBlur=30;",
              "case 'meteor':ctx.save();ctx.shadowColor=o.color;ctx.shadowBlur=(typeof fireSoftOn==='function'&&fireSoftOn())?20:30;"))
EDITS.append(("circ(o.x,o.y,o.r,true);ctx.fillStyle='#fff';circ(o.x,o.y,o.r*0.5,true);ctx.restore();fireP(o.x+rand(-10,10),o.y-o.r,0,-2,16);break;",
              "{const SF=typeof fireSoftOn==='function'&&fireSoftOn();if(SF)ctx.globalAlpha*=0.92;circ(o.x,o.y,SF?o.r*0.93:o.r,true);ctx.fillStyle=SF?'#ffeccc':'#fff';circ(o.x,o.y,o.r*(SF?0.45:0.5),true);}ctx.restore();fireP(o.x+rand(-10,10),o.y-o.r,0,-2,16);break;"))

# Keep keyboard focus and the highlighted mode in sync on first launch.
EDITS.extend([
 ("mp.first=true;mp.k=0;mp.hover=null;", "mp.first=true;mp.k=0;mp.hover=Math.max(0,MODES.findIndex(m=>m.id===CUR_MODE));"),
 ("if(hb!=null&&hb!==mp.hover)", "if(Input.mouse.moved===G.t-1&&hb!=null&&hb!==mp.hover)"),
 ("mp.hover!=null&&mp.k>0.7", "mp.hover!=null"),
 ("function bigBubblePos(i){const pw=760,ph=250,px=W-pw-30,py=H-ph-84;return {x:px+80+i*Math.min(120,600/Math.max(1,MODES.length-1)),y:py+150,r:46};}",
  "function bigBubblePos(i){const gap=Math.min(126,840/MODES.length);return {x:W/2+(i-(MODES.length-1)/2)*gap,y:H/2-10,r:Math.min(50,gap*.46)};}"),
])

EDITS.extend([
 ("if(G.modeFirst&&G.menuIntro>150&&!mp.open){mp.open=true;mp.first=true;mp.k=0;mp.hover=Math.max(0,MODES.findIndex(m=>m.id===CUR_MODE));G.modeFirst=false;}", ""),
 ("drawHUD();\n if(G.banner2)", "if(G.state==='pause')return;\n drawHUD();\n if(G.banner2)"),
 ("function hitBubble(big){const m=", "function hitBubble(big){if(!big)return null;const m="),
 ("mp.focus=true;mp.hover=Math.max(0,MODES.findIndex(m=>m.id===CUR_MODE));SFX.blip();return;", "inkModeOpen();SFX.blip();return;"),
])


EDITS.extend([
 ("Math.abs(this.vx)>5.2||this.dashT>0", "this.dashT>0||(!combatSolo(this)&&Math.abs(this.vx)>5.2)"),
 ("else if(lockMove){this.vx*=this.atk.m.slide?0.94:0.82;}", "else if(lockMove&&mobileJab(this)&&mx){const goal=mx*(mx===this.facing?4.6:3.1)*this.spd;this.vx+=clamp(goal-this.vx,-1.4,1.4);}else if(lockMove){this.vx*=this.atk.m.slide?0.94:0.82;}"),
])

EDITS.append(("poly([sh,[eB[0],eB[1]],[eB[2],eB[3]]]);poly([hip,", "poly([sh,[eB[0],eB[1]],[eB[2],eB[3]]]);if(o.armDepth&&col===o.color&&!o.flash){ctx.save();ctx.shadowBlur=0;stroke('rgba(6,14,36,.43)',w);poly([sh,[eB[0],eB[1]],[eB[2],eB[3]]]);ctx.restore();}poly([hip,"))
