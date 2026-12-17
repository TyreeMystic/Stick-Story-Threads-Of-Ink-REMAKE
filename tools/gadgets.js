// ===================== v32.7: GRAPPLING HOOK + CAPE GLIDE =====================
// GRAPPLING HOOK (wardrobe WEAPON row): in the air, Attack + Up fires the hook at the nearest wall/ceiling/platform in range
//   and reels you in. Jump lets go early with a boost. Catch: your hits do 25% less damage and it replaces your up-air attack.
//   Unlock: A rank or better on 15 chapters.
// CAPE GLIDE (any cape on the BACK row): hold Jump while falling to glide. Catch: a heavy cape makes your jumps a little lower.
// Settings → Gameplay → "Cape glide: On / Off".
WP.grapple={name:'Grappling hook',up:'Air: Attack + Up hooks walls and ceilings and pulls you in',down:'Hits do 25% less damage; no up-air attack',
 need:()=>({have:wpRankCount('A'),need:15,what:'A rank or better on 15 chapters'})};
Object.assign(WD2_DESC,{cape:'Hold Jump while falling to glide. Heavy: your jumps are a little lower.'});
if(WD_SETS.pink&&!WD_SETS.pink.back.some(a=>a[0]==='cape'))WD_SETS.pink.back.push(['cape','#b0207a']);
function glideOn(){return (G.save.set.glide||'on')!=='off';}
function hasCape(ch){const w=wdWorn(ch);return !!(w&&w.back==='cape');}
// ---- hook ----
function grFind(p){const f=p.facing,dirs=[[f*0.55,-1],[f*0.9,-0.6],[f*0.25,-1],[f,-0.25]];const x0=p.cx,y0=p.cy-16;
 for(const d of dirs){const n=Math.hypot(d[0],d[1]),ux=d[0]/n,uy=d[1]/n;for(let k=40;k<=400;k+=8){const x=x0+ux*k,y=y0+uy*k;const t=tileAt(Math.floor(x/TILE),Math.floor(y/TILE));if(t&&t!==3)return {x,y,len:k};if(y<0)break;}}
 return null;}
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(id,charge){const w=wpOf(this.ch);
  if(w==='grapple'&&id==='uair'&&!this.ground){if((this._grCd||0)>0)return;const A=grFind(this);this._grCd=28;SFX.tool();
   if(A){this._gr={x:A.x,y:A.y,t:0,len:A.len};}else{this._grMiss={t:0,ux:this.facing*0.55,uy:-1};}return;}
  const r=_sa.apply(this,arguments);if(w==='grapple'&&this.atk&&this.atk.m){this.atk.m=Object.assign({},this.atk.m,{dmg:Math.max(1,Math.floor((this.atk.m.dmg||1)*0.75))});}return r;};}
{const _u=Player.prototype.update;Player.prototype.update=function(){const g0=this.ground,vy0=this.vy;
  if(this._grCd>0)this._grCd--;if(this._grMiss){this._grMiss.t++;if(this._grMiss.t>10)this._grMiss=null;}
  const r=_u.apply(this,arguments);
  // reel in
  const g=this._gr;if(g){g.t++;if(this.dead||this.hurtT>0||wpOf(this.ch)!=='grapple'){this._gr=null;}
   else if(g.t>4){const dx=g.x-this.cx,dy=g.y-(this.cy-10),d=Math.hypot(dx,dy)||1;
    if(pressed('jump')){this.vy=Math.min(this.vy,-9);this.vx+=sign(dx)*2;this._gr=null;this.jumps=1;SFX.jump();}
    else if(d<46||g.t>60){this.vy=Math.min(this.vy,-6);this._gr=null;this.jumps=1;}
    else{this.vx+=dx/d*1.7;this.vy+=dy/d*1.7-0.55;const sp=Math.hypot(this.vx,this.vy);if(sp>15){this.vx*=15/sp;this.vy*=15/sp;}this.facing=sign(dx)||this.facing;}}}
  // glide
  this._glide=false;
  if(glideOn()&&hasCape(this.ch)&&!this.dead){
   if(g0&&!this.ground&&this.vy<-6)this.vy*=0.9;                                   // heavy cape: lower jumps
   if(!this.ground&&!this.atk&&!this._gr&&this.vy>1.5&&down('jump')&&!(this.hurtT>0)){this.vy=Math.min(this.vy,1.6);this._glide=true;if(this.t%6===0)addPart({x:this.cx-this.facing*10,y:this.cy+6,vx:-this.facing*1.5,vy:0.3,color:'rgba(255,255,255,0.5)',type:'dot',size:2,life:16});}}
  return r;};}
// ---- looks ----
const GLIDE_POSE={hip:[0,-30],neck:[11,-49],head:[16,-59],hF:[-12,-58],hB:[-22,-40],fF:[-16,-8],fB:[-25,-14]};
{const _d=Player.prototype.draw;Player.prototype.draw=function(){const self=this;
  if(this._glide){const oF=POSE.fall,oT=POSE.tuck,oJ=POSE.jump;POSE.fall=POSE.tuck=POSE.jump=GLIDE_POSE;try{_d.apply(this,arguments);}finally{POSE.fall=oF;POSE.tuck=oT;POSE.jump=oJ;}}else _d.apply(this,arguments);
  const R=this._wr;if(!R)return;const hx=R.hand[0],hy=R.hand[1];
  const rope=(x2,y2)=>{ctx.save();ctx.lineCap='round';stroke('#2a1a10',3.5);line(hx,hy,x2,y2);stroke('#c8a060',1.6);line(hx,hy,x2,y2);ctx.fillStyle='#8a8fa0';circ(x2,y2,4.5,true);stroke('#111',1.5);circ(x2,y2,4.5);ctx.restore();};
  if(this._gr){const g=this._gr,k=Math.min(1,g.t/4);rope(hx+(g.x-hx)*k,hy+(g.y-hy)*k);if(g.t===4){burst(g.x,g.y,'#fff',6,4,'dot',3,8);SFX.hit&&SFX.hit();}}
  else if(this._grMiss){const m=this._grMiss,k=Math.sin(Math.min(1,m.t/10)*Math.PI)*220;rope(hx+m.ux*k,hy+m.uy*k);}
  if(wpOf(this.ch)==='grapple'&&!this.dead){const x=R.hip[0]+this._wf*6,y=R.hip[1]+4;ctx.save();if(this._gr||this._grMiss)drawGun([hx-this._wf*14,hy,hx,hy],1,6);else drawGun([x,y-14,x+this._wf*2,y],0.8,6);ctx.restore();}};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.glide=(s.glide||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Cape glide',label:'Cape glide: '+N[s.glide||'on'],value:N[s.glide||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Cape glide']='Wearing a cape: hold Jump while falling to glide (jumps are a little lower). Off: capes are just for looks.';
  return out;};}
