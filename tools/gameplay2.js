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
