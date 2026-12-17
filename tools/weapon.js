// ===================== v32.5: WARDROBE WEAPONS =====================
// A 4th wardrobe row: WEAPON. Each one changes how that character fights, with a catch, and each is hard to unlock.
//  Katana  — hits much harder, but you take 1 extra damage from every hit.       Unlock: S rank or better on 10 chapters.
//  Staff   — Green's long pole reach on every attack, but you move slower.       Unlock: SS rank on 3 chapters.
//  Blaster — every attack shoots, but shots do less damage.                      Unlock: knock out 500 enemies.
// Carried on the back (blaster at the hip), held in the hand while attacking.
// Settings → Gameplay → "Wardrobe weapons: On / Off (original)".
function wpOn(){return (G.save.set.weapons||'on')!=='off'&&wdOn();}
G.save.koTotal=G.save.koTotal||0;
function wpRankCount(min){const R=G.save.ranks||{};let n=0;for(const k in R){const v=R[k];const r=typeof v==='string'?v:(v&&v.rank);if(RANKS.indexOf(r)>=RANKS.indexOf(min))n++;}return n;}
const WP={
 katana:{name:'Katana',up:'Hits much harder',down:'You take +1 damage from every hit',need:()=>({have:wpRankCount('S'),need:10,what:'S rank or better on 10 chapters'})},
 staff:{name:'Staff',up:"Green's long pole reach",down:'You move slower',need:()=>({have:wpRankCount('SS'),need:3,what:'SS rank on 3 chapters'})},
 blaster:{name:'Blaster',up:'Every attack shoots',down:'Shots do less damage',need:()=>({have:G.save.koTotal||0,need:500,what:'Knock out 500 enemies'})},
};
function wpUnlocked(id){if(!WP[id])return false;const q=WP[id].need();return q.have>=q.need||(G.save.wpUnlock||{})[id];}
function wpOf(ch){if(!wpOn()||!ch)return null;const k=wdKey(ch);const w=(G.save.wardrobe||{})[k];const id=w&&w.weapon;if(!id||!wpUnlocked(id))return null;if(id==='staff'&&k==='green')return null;return id;}
// lifetime knockouts (for the blaster), and a one-time "unlocked!" toast
{let last=null;const _u=update;update=function(){const r=_u.apply(this,arguments);try{if(G.state==='play'&&typeof G.kos==='number'){if(last!=null&&G.kos>last){G.save.koTotal=(G.save.koTotal||0)+(G.kos-last);wpCheckNew();}last=G.kos;}else last=null;}catch(e){}return r;};}
function wpCheckNew(){const seen=G.save.wpSeen||(G.save.wpSeen={});for(const id in WP)if(!seen[id]&&wpUnlocked(id)){seen[id]=1;saveGame();if(typeof toast==='function')toast('Weapon unlocked: '+WP[id].name+' — find it in any wardrobe','#ffe28a');}}
{const _cd=chapterDone;chapterDone=function(){const r=_cd.apply(this,arguments);try{wpCheckNew();}catch(e){}return r;};}
// ---- attacks ----
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(id,charge){const r=_sa.apply(this,arguments);const w=wpOf(this.ch),a=this.atk;if(!w||!a||!a.m)return r;
  const m=Object.assign({},a.m);a.wpn=w;
  if(w==='katana'){m.dmg=Math.ceil((m.dmg||1)*1.6);if(m.slash){m.slash=m.slash.slice();m.slash[5]=(m.slash[5]||26)*1.25;}}
  else if(w==='staff'&&m.box){const b=m.box.slice();const vert=b[3]>b[2]*1.3;
   if(vert){b[1]-=b[3]*0.7;b[3]*=1.7;m.pole='up';}else{b[0]=Math.min(b[0],-30);b[2]=b[2]*1.85+30;m.pole='sweep';}m.box=b;
   if(m.slash){m.slash=m.slash.slice();m.slash[1]*=1.55;}}
  else if(w==='blaster'&&m.hit){a.shotAt=Math.max(1,m.hit[0]);a.shotDmg=Math.max(1,Math.floor((m.dmg||1)/2));a.shotUp=m.box&&m.box[3]>m.box[2]*1.3&&m.box[1]<-90;a.shotDown=(id==='dair');m.hit=null;m.slash=null;}
  a.m=m;return r;};}
{const _ua=Player.prototype.updAttack;Player.prototype.updAttack=function(){const a=this.atk;if(a&&a.wpn==='blaster'&&a.t+1===a.shotAt){const f=this.facing;
   const vx=a.shotUp||a.shotDown?0:f*17,vy=a.shotUp?-17:a.shotDown?17:0,x=this.cx+(vx?f*34:6*f),y=this.cy-(a.shotUp?40:a.shotDown?-30:8);
   G.projs.push({kind:'bullet',once:true,owner:'p',x,y,vx,vy,r:6,dmg:a.shotDmg,ang:20,kb:3,gr:0.02,life:70,hit:new Set(),color:this.slashColor});
   addPart({x,y,vx:0,vy:0,type:'ring',color:'#fff',size:12,life:8});burst(x,y,'#ffe28a',5,5,'streak',3,8);SFX.shoot?SFX.shoot():SFX.tool();this.vx-=f*1.5;}
  return _ua.apply(this,arguments);};}
// ---- the catch ----
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d){if(wpOf(this.ch)==='katana'&&d>0&&!(this.iframes>0)){arguments[0]=d+1;}return _h.apply(this,arguments);};}
{const _up=Player.prototype.update;Player.prototype.update=function(){const C=CHARS[this.ch];if(C){const base=C.spd||1;this.spd=wpOf(this.ch)==='staff'?base*0.85:base;}return _up.apply(this,arguments);};}
// ---- how it looks ----
function wpShoulder(r){return [r.neck[0],r.neck[1]+3];}
function wpDrawHeld(p,r,f){const w=wpOf(p.ch);const a=p.atk;if(!w||!r)return;const sh=wpShoulder(r),hx=r.hand[0],hy=r.hand[1];const dx=hx-sh[0],dy=hy-sh[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 ctx.save();ctx.lineCap='round';
 if(a&&a.t>=2){
  if(w==='katana'){stroke('#111',6);line(hx-ux*10,hy-uy*10,hx+ux*62,hy+uy*62);stroke('#e8eef8',4);line(hx+ux*6,hy+uy*6,hx+ux*62,hy+uy*62);stroke('#d4a017',5);line(hx+ux*4-uy*6,hy+uy*4+ux*6,hx+ux*4+uy*6,hy+uy*4-ux*6);stroke('#2a1a10',5);line(hx-ux*10,hy-uy*10,hx+ux*3,hy+uy*3);}
  else if(w==='staff'){if(a.m.pole==='up')accPole(hx-f*6,hy+60,hx+f*8,hy-140,1.1);else accPole(hx-f*60,hy-8,hx+f*130,hy+14,1.1);}
  else if(w==='blaster'){const up=a.shotUp,dn=a.shotDown;const e=up?[hx,hy+20,hx,hy-4]:dn?[hx,hy-20,hx,hy+4]:[hx-f*20,hy,hx,hy];drawGun(e,1.15,7);}}
 else if(w==='blaster'){const x=r.hip[0]+f*6,y=r.hip[1]+4;drawGun([x,y-14,x+f*2,y],0.8,6);}        // holstered at the hip
 ctx.restore();}
function wpDrawBack(ch,r,f,s){const w=wpOf(ch);if(!w)return;s=s||1;const nx=r.neck[0],ny=r.neck[1],hx=r.hip[0],hy=r.hip[1];ctx.save();ctx.lineCap='round';
 if(w==='katana'){const bx=(nx+hx)/2-f*8*s,by=(ny+hy)/2,a=(f>0?-2.25:-0.89),dx=Math.cos(a),dy=Math.sin(a);stroke('#111',5.5*s);line(bx-dx*28*s,by-dy*28*s,bx+dx*30*s,by+dy*30*s);stroke('#2a2a32',4*s);line(bx-dx*27*s,by-dy*27*s,bx+dx*14*s,by+dy*14*s);
  stroke('#d4a017',4*s);line(bx+dx*14*s-dy*5*s,by+dy*14*s+dx*5*s,bx+dx*14*s+dy*5*s,by+dy*14*s-dx*5*s);stroke('#c8141c',3.4*s);line(bx+dx*16*s,by+dy*16*s,bx+dx*30*s,by+dy*30*s);}
 else if(w==='staff')accPole(nx-f*22*s,ny-24*s,hx+f*6*s,hy+12*s,s);
 ctx.restore();}
// levels: weapon on the back (behind the body) when not attacking, in the hand when attacking
{const _pd=Player.prototype.draw;Player.prototype.draw=function(){const me=this,w=wpOf(this.ch);
  const E=(w&&w!=='blaster'&&!this.atk&&!this.dead)?behindPush({x:this.cx,minA:0.95,fn:(r)=>wpDrawBack(me.ch,r,me.facing,1)}):null;
  try{return _pd.apply(this,arguments);}finally{behindDrop(E);if(w&&!this.dead&&this._wr)wpDrawHeld(this,this._wr,this._wf);}};}
{const _dc=drawCharAcc;drawCharAcc=function(o,r,f,vx){if(o instanceof Player){o._wr=r;o._wf=f;}return _dc.apply(this,arguments);};}
// house + cutscenes: on the back
{const _wb=wdDrawBehind;wdDrawBehind=function(id,r,f,o,vx,alpha){_wb.apply(this,arguments);try{if(wpOf(id)){ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;wpDrawBack(id,r,f,r.hr/10.5);ctx.restore();}}catch(e){}};}
{const _wd=wdWorn;wdWorn=function(id){const w=_wd.apply(this,arguments);if(w)return w;return wpOf(id)?{}:null;};}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off (original)'};
  const cyc=()=>{s.weapons=(s.weapons||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Wardrobe weapons',label:'Wardrobe weapons: '+N[s.weapons||'on'],value:N[s.weapons||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Wardrobe weapons']='Katana, Staff and Blaster from the wardrobe change how a character fights. Off: everyone fights the original way.';
  return out;};}
// a blaster shot stops at the first thing it hits
{const _up=updProjs;updProjs=function(){const r=_up.apply(this,arguments);for(const o of G.projs)if(o.once&&o.hit&&o.hit.size&&!o.dead){o.dead=true;burst(o.x,o.y,'#ffe28a',6,4,'dot',3,8);}G.projs=G.projs.filter(o=>!o.dead);return r;};}
