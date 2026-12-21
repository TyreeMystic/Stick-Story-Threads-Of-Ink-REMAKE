// Keep the animated opening and the desktop controls on top of the title.
{const opening=drawTitle;
 drawTitle=function(){
  if(G.state!=='title'||G.menuIntro<150)return opening.apply(this,arguments);
  inkTitle();
  if(G.mp.open)drawModePicker({big:true,k:G.mp.k,hover:G.mp.hover,sel:MODES.findIndex(m=>m.id===CUR_MODE)});
 };
}
// ===================== SAFETY NET · POLE STYLE · MUTE BUTTON =====================
// Any error inside a frame is caught: the game keeps running instead of freezing.
let SAFE_ERR=null,SAFE_N=0;
function safeReport(where,e){SAFE_N++;if(!SAFE_ERR||SAFE_N%300===1){SAFE_ERR={where,msg:String(e&&e.message||e),t:0};console.error('[Stick Story] '+where,e);}}
function safeResetCtx(){try{if(ctx.reset)ctx.reset();else{for(let i=0;i<32;i++)ctx.restore();}}catch(e){}try{_mst(RS,0,0,RS,0,0);}catch(e){}ctx=MAINCTX;}
{const _u=update;update=function(){try{_u();}catch(e){safeReport('update',e);if(G.state==='cut'&&G.cut){try{G.cut.end();}catch(e2){}}}};}
{const _d=draw;draw=function(){try{_d();}catch(e){safeResetCtx();safeReport('draw',e);}};}
// lighting hooks that must never take the game down
{const _ld=litDraw;litDraw=function(self,orig,args,isBoss){if(isBoss)return orig.apply(self,args);try{return _ld(self,orig,args,false);}catch(e){safeReport('light',e);try{ctx.filter='none';}catch(e2){}return orig.apply(self,args);}};}
{const _sa=styleAfter,_sh=styleHit;styleAfter=function(t,h){try{_sa(t,h);}catch(e){safeReport('style',e);}};styleHit=function(t,h){try{_sh(t,h);}catch(e){safeReport('style',e);}};}
{const _rt=remTick;remTick=function(){try{_rt();}catch(e){safeReport('style',e);}};}

// ---------- Future Yellow's Pole style uses Green's pole and Green's pole moves ----------
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(id,charge){
  if(this.ch==='yellowF'&&(G.save.yStyle||'normal')==='pole'&&PMX.green&&PMX.green[id]){const c=this.ch;this.ch='green';try{return _sa.call(this,id,charge);}finally{this.ch=c;}}
  return _sa.call(this,id,charge);};}
{const _dca=drawCharAcc;drawCharAcc=function(o,r,f,vx){const C=CHARS.yellowF;const pole=o&&o.ch==='yellowF'&&(G.save.yStyle||'normal')==='pole';
  if(C&&pole){const had=C.pole;C.pole=true;try{return _dca(o,r,f,vx);}finally{C.pole=had;}}return _dca(o,r,f,vx);};}

// ---------- mute button (top left of the menu) ----------
function isMuted(){return !!G.save.set.muted;}
{const _as=applySettings;applySettings=function(){_as();if(isMuted()){AU.vol.music=0;AU.vol.sfx=0;AU.setVol&&AU.setVol();}};}
function toggleMute(){G.save.set.muted=!G.save.set.muted;saveGame();applySettings();if(!isMuted())SFX.select&&SFX.select();}
applySettings();
const MUTE_R={x:14,y:12,w:40,h:36};
function drawMuteBtn(){const m=isMuted(),r=MUTE_R;ctx.save();ctx.globalAlpha=0.85;ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(r.x,r.y,r.w,r.h);stroke('rgba(255,255,255,0.35)',2);ctx.strokeRect(r.x,r.y,r.w,r.h);
 const x=r.x+10,y=r.y+r.h/2;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+6,y-5);ctx.lineTo(x+13,y-11);ctx.lineTo(x+13,y+11);ctx.lineTo(x+6,y+5);ctx.lineTo(x,y+5);ctx.closePath();ctx.fill();
 if(m){stroke('#ff5a5a',3);line(x+17,y-7,x+27,y+7);line(x+27,y-7,x+17,y+7);}else{stroke('#fff',2);ctx.beginPath();ctx.arc(x+14,y,6,-0.9,0.9);ctx.stroke();ctx.beginPath();ctx.arc(x+14,y,11,-0.9,0.9);ctx.stroke();}
 text('M',r.x+r.w/2,r.y+r.h+12,10,'rgba(255,255,255,0.55)','center',FONT,'900');ctx.restore();}
{const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);drawMuteBtn();};}
{const _u=update;update=function(){if(G.state==='title'){const c=Input.click;if(c&&c.fresh){const r=MUTE_R;if(c.x>r.x&&c.x<r.x+r.w&&c.y>r.y&&c.y<r.y+r.h+14){c.fresh=false;toggleMute();return;}}}_u();};}
window.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&G&&(G.state==='title'||G.state==='parts'||G.state==='chapters'))toggleMute();});
// draw the pole on Future Yellow himself (on his back, or in his hands while swinging it)
{const _pd=Player.prototype.draw;Player.prototype.draw=function(...a){if(this.ch!=='yellowF'||(G.save.yStyle||'normal')!=='pole'||this.dead)return _pd.apply(this,a);
  const prev=ARMMOD;ARMMOD={col:this.color,pose:{},r:null};let r;try{r=_pd.apply(this,a);}finally{const R=ARMMOD.r;ARMMOD=prev;
   try{if(R&&R.hand&&R.neck&&R.hip){const f=this.facing,m=this.atk&&this.atk.m,h=R.hand;
     if(m&&m.pole==='sweep'){const k=Math.min(1,(this.atk.t||0)/8);accPole(h[0]-f*60,h[1]+6,h[0]+f*(90+80*k),h[1]+10-20*k,1);}
     else if(m&&m.pole==='up'){accPole(h[0]-f*10,h[1]+60,h[0]+f*10,h[1]-170,1);}
     else if(this.atk&&!this.atk.m.air){accPole(h[0]-f*50,h[1]+30,h[0]+f*80,h[1]-40,1);}
     else accPole(R.neck[0]-f*22,R.neck[1]-30,R.hip[0]+f*16,R.hip[1]+26,1);}}catch(e){}}
  return r;};}
// one enemy hitting a bug must never freeze the whole world: each enemy updates on its own
const ENEMY_ERR={};
function guardEnemy(e){const P=Object.getPrototypeOf(e);if(!P||P.__guarded)return;
 let pr=P;while(pr&&pr!==Object.prototype){if(Object.prototype.hasOwnProperty.call(pr,'update')&&!pr.__guardedOwn){const _up=pr.update;pr.update=function(...a){try{return _up.apply(this,a);}catch(err){const k=(this.type||this.kind||this.constructor.name)+': '+err.message;if(!ENEMY_ERR[k]){ENEMY_ERR[k]=String(err.stack).split('\n').slice(0,4).join(' | ');console.warn('[Stick Story] enemy',k,err.stack);}
   try{if(this.vy!=null&&!this.ground)this.vy=Math.min((this.vy||0)+0.6,14);if(this.y>ROWS*TILE+200)this.dead=true;}catch(e2){}}};pr.__guardedOwn=true;}pr=Object.getPrototypeOf(pr);}
 P.__guarded=true;}
{const _up=updPlay;updPlay=function(...a){if(G.enemies)for(const e of G.enemies)if(e)guardEnemy(e);if(G.boss)guardEnemy(G.boss);return _up.apply(this,a);};}
// a fighter can never be "mid-move" with no move
{const _um=Fighter.prototype.updMove;Fighter.prototype.updMove=function(){if(!this.move||!this.move.m){this.move=null;this.state='neutral';return;}return _um.call(this);};}
