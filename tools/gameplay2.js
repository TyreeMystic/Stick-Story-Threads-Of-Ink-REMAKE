// ===================== v30: spikes bounce you off (and hurt) instead of warping you back =====================
{const _hz=Player.prototype.hazardHit;Player.prototype.hazardHit=function(fall){if(fall)return _hz.call(this,fall);
  // stuck in a spike pit you can't climb out of? fall back to the old warp to safety
  const now=G.t;this.__spk=(this.__spk||[]).filter(t=>now-t<240);
  if(!this.__spikeT){this.__spk.push(now);if(this.__spk.length>=3){this.__spk=[];return _hz.call(this,fall);}
   this.hurt(1,this.cx+(this.vx>0?20:-20),true);if(this.dead)return;this.__spikeT=45;
   SFX.hit&&SFX.hit();shake(5);for(let i=0;i<10;i++)addPart({x:this.cx+rand(-10,10),y:this.y+this.h,vx:rand(-5,5),vy:-rand(3,9),type:'spark',color:i%2?'#fff':'#ff4a4a',size:3,life:14});}
  // the bounce: up and off, a little away from where you came from
  this.vy=-13.5;this.ground=false;this.y-=6;this.vx=clamp(-(this.vx||this.facing*2)*0.6,-6,6);this.dashT=0;if(this.atk&&!this.atk.m.air)this.atk=null;
  this.jumps=Math.max(this.jumps||0,1);this.sq=1.25;};}
{const _u=Player.prototype.update;Player.prototype.update=function(...a){if(this.__spikeT>0)this.__spikeT--;return _u.apply(this,a);};}
// Guy doesn't live in the house: no room, no door, wherever the house is built
const NO_ROOM=['guy','barista','neighbor','civ1','civ2','presence','hunter'];
function stripRooms(H){if(!H||typeof H!=='object')return H;for(const id of NO_ROOM){delete H['rm_'+id];}
 for(const k in H){const R=H[k];if(R&&Array.isArray(R.doors))R.doors=R.doors.filter(d=>!(d&&typeof d.to==='string'&&NO_ROOM.some(id=>d.to==='rm_'+id)));}return H;}
{const _bh=buildHouse;buildHouse=function(n){return stripRooms(_bh(n));};}
if(typeof finalMap==='function'){const _fm=finalMap;finalMap=function(n){return stripRooms(_fm(n));};}
{const _hc=hubCast;hubCast=function(n){const c=_hc(n);for(const m of c)if(m&&typeof m.room==='string'&&NO_ROOM.some(id=>m.room==='rm_'+id)){m.room='living';m.x=760;}return c;};}
try{if(G.save.rooms)G.save.rooms=G.save.rooms.filter(id=>!NO_ROOM.includes(id));}catch(e){}
{const _sg=saveGame;saveGame=function(...a){try{if(G.save.rooms)G.save.rooms=G.save.rooms.filter(id=>!NO_ROOM.includes(id));}catch(e){}return _sg.apply(this,a);};}
