// Sample remote positions at render time. Simulation positions are restored
// immediately after drawing and remain authoritative for collisions.
function coopRenderPoint(o,now,delay){
 const b=o&&o.__buf;if(!b||!b.length)return null;
 const last=b[b.length-1];
 if(!Number.isFinite(last.x)||!Number.isFinite(last.y)||now-last.tm>500)return null;
 const t=now-delay;
 for(let i=b.length-1;i>0;i--){
  const a=b[i-1],z=b[i];if(t<a.tm)continue;
  const dt=z.tm-a.tm;
  if(dt<=0||Math.hypot(z.x-a.x,z.y-a.y)>160)return {x:z.x,y:z.y};
  const u=clamp((t-a.tm)/dt,0,1);
  return {x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u};
 }
 const first=b[0];
 return t<first.tm?{x:first.x,y:first.y}:{x:last.x,y:last.y};
}
{const render=draw;
 draw=function(){
  if(G.state!=='play'||!COOP.role)return render.apply(this,arguments);
  const now=performance.now(),delay=COOP.role==='host'?25:COOP_DELAY,restore=[];
  const sample=o=>{
   if(restore.some(q=>q[0]===o))return;
   const p=coopRenderPoint(o,now,delay);if(!p)return;
   restore.push([o,o.x,o.y]);o.x=p.x;o.y=p.y;
  };
  try{
   for(const o of Object.values(COOP.ghosts||{}))if(o&&o.mode==='play'&&o.__ghost!=null)sample(o);
   if(COOP.role==='guest'){
    for(const o of G.enemies||[])if(o&&o.__rep)sample(o);
    if(G.boss&&G.boss.__rep){sample(G.boss);for(const o of G.boss.members||[])if(o.__rep)sample(o);}
   }
   return render.apply(this,arguments);
  }finally{for(const [o,x,y] of restore){o.x=x;o.y=y;}}
 };
}
