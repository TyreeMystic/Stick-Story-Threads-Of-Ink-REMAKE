// ===================== v31.8: DYNAMIC CAMERA =====================
// Settings → Gameplay → "Dynamic camera: On / Off".
// The camera looks further ahead the faster you run (and eases round when you turn instead of snapping), leans in a little
// when a fight is on, punches in on heavy hits and KOs (nudged toward the hit), and pulls in hard on a boss's final blow.
function camOn(){return (G.save.set.dynCam||'on')!=='off';}
const CAM={lead:0,fz:1,nudge:0};
{const _u=updPlay;updPlay=function(){const c=G.cam,cx0=c.x;const r=_u.apply(this,arguments);
  try{if(!camOn()||G.state!=='play'||!G.player||!G.L)return r;const p=G.player,L=G.L;
   CAM.nudge*=0.9;
   if(!G.bossStarted){
    const want=p.facing*90+clamp(p.vx*15,-120,120)*(p.ground?1:0.7);
    CAM.lead+=(want-CAM.lead)*0.05;                                        // ease round on turns
    const tx=clamp(p.cx-W/2+CAM.lead+CAM.nudge,0,L.w*TILE-W);c.x=cx0+(tx-cx0)*0.1;}
   // fight framing: lean in while enemies are on you (or the boss is close)
   let near=0;for(const e of G.enemies||[])if(e&&!e.dead&&!e.ko&&e.aggro&&Math.abs(e.cx-p.cx)<280&&Math.abs(e.cy-p.cy)<200)near++;
   if(G.bossStarted&&G.boss&&!G.boss.dead&&Math.abs(G.boss.cx-p.cx)<320)near=Math.max(near,2);
   CAM.fz+=((near?1+Math.min(0.06,0.03*near):1)-CAM.fz)*0.025;
   if(CAM.fz>1.002){c.zt=Math.max(c.zt||1,CAM.fz);c.zf=Math.max(c.zf||0,1);}
  }catch(e){}return r;};}
// punch-ins
function camPunch(z,f,dir){if(!camOn())return;zoom(z,f);if(dir)CAM.nudge+=dir*28;}
{const _th=Fighter.prototype.takeHit;Fighter.prototype.takeHit=function(h){const r=_th.apply(this,arguments);
  try{if(r!==false){const d=sign(this.cx-G.player.cx)||1;if(this.ko)camPunch(1.1,16,d);else if(h&&(h.heavy||h.dmg>=2))camPunch(1.05,9,d*0.5);}}catch(e){}return r;};}
{const _bh=Boss.prototype.hurt;Boss.prototype.hurt=function(d,dir,kind){const r=_bh.apply(this,arguments);
  try{if(r){if(this.dead)camPunch(1.16,46,sign(this.cx-G.player.cx));else if(d>=2)camPunch(1.04,8);}}catch(e){}return r;};}
{const _pu=Player.prototype.update;Player.prototype.update=function(){const g=this.ground,vy=this.vy;const r=_pu.apply(this,arguments);
  try{if(camOn()&&this.ground&&!g&&vy>15)camPunch(1.025,6);}catch(e){}return r;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const cyc=()=>{s.dynCam=(s.dynCam||'on')==='on'?'off':'on';saveGame();};
  const k=out.findIndex(x=>x.name==='Screen shake');const at=k<0?out.length:k;
  out.splice(at,0,{name:'Dynamic camera',label:'Dynamic camera: '+((s.dynCam||'on')==='on'?'On':'Off (original)'),value:(s.dynCam||'on')==='on'?'On':'Off',adj:cyc,act:cyc,group:'GAMEPLAY'});
  SET_TIPS['Dynamic camera']='On: the camera looks ahead as you run, leans in during fights and punches in on big hits and KOs. Off: the original camera.';return out;};}
