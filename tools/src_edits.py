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
]
