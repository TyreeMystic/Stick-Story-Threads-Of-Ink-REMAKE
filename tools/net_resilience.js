// Keep local input running while adapting expendable network updates to load.
function coopSnapshotInterval(){
 const now=performance.now();
 if(now>=(COOP.qualityAt||0)){
  COOP.qualityAt=now+1000;
  let worst=0;
  for(const p of COOP.players){
   const c=p.fast&&p.fast.open?p.fast:p.conn,dc=c&&(c.dataChannel||c._dc);
   const queued=dc&&dc.bufferedAmount||0;
   worst=Math.max(worst,p.ping||0,queued>16384?600:queued>8192?350:0);
  }
  const target=worst>500?6:worst>280?4:worst>150?3:2;
  const old=COOP.snapshotStep||2;
  COOP.snapshotStep=target>old?target:Math.max(target,old-1);
 }
 return COOP.snapshotStep||2;
}
// Interpolate remote actors. Brief gaps use bounded extrapolation, followed by
// a hold until a fresh packet arrives. Local player simulation stays separate.
coopInterpRaw=function(o){
 const B=o.__buf;if(!B||!B.length)return;
 const last=B[B.length-1];
 if(COOP.role==='host'&&o.__ghost!=null){
  o.x+=(last.x-o.x)*.75;o.y+=(last.y-o.y)*.75;return;
 }
 const rt=performance.now()-COOP_DELAY;
 let a=null,b=null;
 for(let i=B.length-1;i>=0;i--)if(B[i].tm<=rt){a=B[i];b=B[i+1]||null;break;}
 if(!a){o.x=B[0].x;o.y=B[0].y;return;}
 if(b){
  const u=clamp((rt-a.tm)/Math.max(1,b.tm-a.tm),0,1);
  o.x=a.x+(b.x-a.x)*u;o.y=a.y+(b.y-a.y)*u;return;
 }
 const prev=B[B.length-2];let x=last.x,y=last.y;
 if(prev){
  const dt=last.tm-prev.tm,age=clamp(rt-last.tm,0,100);
  if(dt>=15&&dt<350&&Math.hypot(last.x-prev.x,last.y-prev.y)<120){
   x+=clamp((last.x-prev.x)/dt*age,-45,45);
   y+=clamp((last.y-prev.y)/dt*age,-45,45);
  }
 }
 o.x+=(x-o.x)*.65;o.y+=(y-o.y)*.65;
};
{const dp=drawPlay;
 drawPlay=function(){
  const r=dp.apply(this,arguments);
  if(COOP.role==='guest'&&G.state==='play'){
   const age=performance.now()-(COOP.lastRx||performance.now());
   if(COOP.recon||age>1200){
    ctx.save();ctx.fillStyle='rgba(30,20,25,.85)';ctx.fillRect(W/2-150,8,300,30);
    text(COOP.recon?'Reconnecting…':'Connection delayed',W/2,24,16,'#ffcd85','center',FONT,'900');ctx.restore();
   }
  }
  return r;
 };
}
