// ---------- v36.1: ending fixes ----------
// The last fight isn't in a tower, and Yellow never left Violet, so two lines change.
// The closing scene matches the final title menu (Yellow sitting in the rain) instead of the old desert sunset.
// Setting: Display → Ending scene: New / Old.
function end2On(){return (G.save.set.end2||'new')!=='old';}
const END2_OLD=S.f20post.map(c=>c.slice());
function end2Sync(){S.f20post.length=0;for(const c of END2_OLD){const n=c.slice();
  if(end2On()&&n[0]==='say'){
   if(n[2]==="The tower— it's coming down!")n[2]="This whole place is coming apart!";
   else if(n[2]==='...You came back.')n[2]="...Hey. You're shaking.";
   else if(n[2]==='I always come back. Stay awake— Violet, stay awake—')n[2]="I'm right here. Stay awake— Violet, stay awake—";}
  S.f20post.push(n);}}
end2Sync();
{const _da=drawAnim;drawAnim=function(n,t,d){
 if(n==='epilogue'&&end2On()){drawMenuScene(400+t,1);
  const k=Math.min(1,t/120);ctx.fillStyle=`rgba(0,0,0,${1-k})`;ctx.fillRect(0,0,W,H);
  if(t>200){ctx.save();ctx.globalAlpha=Math.min(1,(t-200)/60)*(t>d-60?Math.max(0,(d-t)/60):1);{const g=ctx.createLinearGradient(0,70,0,200);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.5,'rgba(4,6,14,0.6)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,70,W,130);}ctx.shadowColor='rgba(0,0,0,0.9)';ctx.shadowBlur=12;
   text('He kept his promise.',W/2,120,26,'#f2ead8','center');text('Mostly.',W/2,156,20,'#c8bfa8','center');ctx.restore();}
  return;}
 return _da.apply(this,arguments);};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'New',old:'Old'};
  const cyc=()=>{s.end2=(s.end2||'new')==='new'?'old':'new';end2Sync();saveGame();};
  const c2=()=>{s.fhBanner=(s.fhBanner||'blue')==='blue'?'red':'blue';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Ending scene',label:'Ending scene: '+N[s.end2||'new'],value:N[s.end2||'new'],adj:cyc,act:cyc,group:'DISPLAY'},
   {name:'Final Heroes banner',label:'Final Heroes banner: '+((s.fhBanner||'blue')==='blue'?'Blue':'Red (old)'),value:(s.fhBanner||'blue')==='blue'?'Blue':'Red (old)',adj:c2,act:c2,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined'){SET_TIPS['Ending scene']="New: the last scene shows Yellow sitting in the rain like the final menu, and the final fight's lines fit (no tower, Yellow never left). Old: the desert sunset and the old lines.";
   SET_TIPS['Final Heroes banner']="Colour of the Part IV title banner. Blue matches Yellow's scarf.";}
  return out;};}
