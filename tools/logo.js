// ===================== v30: the logo follows the story =====================
// The subtitle is the name of the part you're in, big, stretched from the S of STICK to the Y of STORY.
// Blue and Yellow get proper poses on the letters. (Rewrites the original logo routine in place.)
function logoPart(){try{const k=sceneKind();return PARTS[Math.min(k,PARTS.length-1)]||PARTS[0];}catch(e){return {name:'Threads of Ink',col:'#f7d21a'};}}
function logoSub(){return logoPart().name.toUpperCase();}
function logoSubCol(k,st){const words=st.split(' ');let i=0,w=0;for(;w<words.length;w++){if(k<i+words[w].length)break;i+=words[w].length+1;}
 const word=words[Math.min(w,words.length-1)];if(word==='OF'||word==='&'||word==='THE')return '#9fb4ff';return w===words.length-1?(logoPart().col||'#f7d21a'):'#ffffff';}
const LOGO_POSE={
 blueLand:{hip:[0,-15],neck:[9,-33],head:[13,-46],hF:[15,0],hB:[-16,-30],fF:[11,0],fB:[-13,-1]},// superhero landing, fist on the letter
 yellowStand:{hip:[0,-31],neck:[-1,-55],head:[-1,-68],hF:[6,-30],hB:[-5,-30],fF:[9,0],fB:[-9,0]}};

// cooler poses on the letters, breathing a little
function logoBluePose(t){const b=Math.sin(t*0.05)*1.2;return {hip:[-2,-25+b*0.3],neck:[7,-47+b],head:[11,-60+b],hF:[31,-42+b*0.6],hB:[-19,-36+b*0.5],fF:[14,0],fB:[-16,0]};}
function logoYellowPose(t){const b=Math.sin(t*0.045+1)*1;return {hip:[2,-18+b*0.3],neck:[10,-37+b],head:[14,-50+b],hF:[18,0],hB:[-11,-31+b*0.5],fF:[10,0],fB:[-14,-2]};}
// lightning crackling in Blue's fist
function logoSpark(r,t){if(!r||!r.hand)return;const [hx,hy]=r.hand;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(hx,hy,22,'rgba(120,220,255,0.55)');
 for(let i=0;i<3;i++){if(hash(((t>>2)+i*7)*3)<0.35)continue;const a=hash((t>>2)*5+i*13)*TAU,l=14+hash(i*9+(t>>2))*16;try{bolt(hx,hy,hx+Math.cos(a)*l,hy+Math.sin(a)*l,'#9fe6ff',2,i+(t>>2));}catch(e){}}ctx.restore();}
// the subtitle sits on a rough stroke of ink
function logoSwash(c,X0,X1,yb,t,se){if(se<=0)return;const x0=X0-40,x1=X0-40+(X1-X0+90)*se,cy=yb-38,h=58;c.save();
 {const pc=logoPart().col||'#f7d21a';const g=c.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,'rgba(10,12,28,0.95)');g.addColorStop(1,hexA(pc,0.35));c.fillStyle=g;}c.beginPath();c.moveTo(x0,cy-h*0.42);
 for(let x=x0;x<=x1;x+=14){c.lineTo(x,cy-h*0.5+hash(x*0.7)*9-4+Math.sin(x*0.02)*3);}
 c.lineTo(x1+18,cy-h*0.1);c.lineTo(x1+4,cy+h*0.3);
 for(let x=x1;x>=x0;x-=14){c.lineTo(x,cy+h*0.5-hash(x*1.3)*9+4+Math.sin(x*0.025+1)*3);}
 c.lineTo(x0-16,cy+h*0.1);c.closePath();c.fill();
 // dry-brush streaks and the part-coloured edge
 c.strokeStyle='rgba(6,8,20,0.6)';c.lineWidth=2;for(let i=0;i<6;i++){const y=cy-h*0.5+i*h/5;c.beginPath();c.moveTo(x1-hash(i)*60,y);c.lineTo(x1+20+hash(i*3)*40,y+2);c.stroke();}
 c.strokeStyle=logoPart().col||'#f7d21a';c.lineWidth=3;c.beginPath();for(let x=x0;x<=x1;x+=14){const y=cy+h*0.5-hash(x*1.3)*9+4+Math.sin(x*0.025+1)*3;x===x0?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();
 c.restore();}
