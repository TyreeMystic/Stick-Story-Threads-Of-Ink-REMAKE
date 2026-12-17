// ===================== v30: spikes bounce you off (and hurt) instead of warping you back =====================
{const _hz=Player.prototype.hazardHit;Player.prototype.hazardHit=function(fall){if(fall||G.save.set.spikes==='old')return _hz.call(this,fall);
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
// ---------- self-defence: an ambush you didn't start doesn't cost you the Pacifist (P) rank ----------
// If nothing has been killed yet when an ambush springs, the enemies in it don't count as kills.
{const _ud=updDyn;updDyn=function(){const L=G.L;const before=L&&L.waves?L.waves.map(w=>w.state):[];_ud();if(!L||!L.waves||!G.run)return;
  L.waves.forEach((w,i)=>{if(before[i]==='idle'&&w.state==='active')w.selfDef=G.run.kills===0&&G.save.set.selfDef!=='off';
   if(w.selfDef&&w.alive)for(const e of w.alive)if(e)e.__selfDef=true;});};}
for(const C of [Fighter,Flyer]){const _u=C.prototype.update;C.prototype.update=function(){const was=this.__counted;const r=_u.apply(this,arguments);
  if(!was&&this.__counted&&this.__selfDef&&!this.__sdDone&&G.run){this.__sdDone=true;if(!G.bossStarted)G.run.kills=Math.max(0,G.run.kills-1);
   popText(this.cx,this.y-30,'SELF-DEFENCE','#7fe8d8',26);}return r;};}
// ---------- Carried: light is the cure ----------
// Lanterns along the void. Near one, the ink slowly lifts off Pink (and Blue).
// If Pink fills with ink she collapses instead of dying: drag her to a lantern to bring her back.
// Hit a lantern to grab some light, then press Heal to splash it onto her ink.
const CR_LAN_COLS=[18,40,66,90,114];CR.lan=null;CR.charges=0;CR.collapsed=false;
function crGroundY(col){for(let r=0;r<ROWS;r++)if(tileAt(col,r)===1)return r*TILE;return 14*TILE;}
function crLanterns(){if(!CR.lan||CR.lanCh!==G.L){CR.lanCh=G.L;CR.lan=CR_LAN_COLS.map(c=>({x:c*TILE+20,y:crGroundY(c),cd:0}));}return CR.lan;}
function crPinkPos(){const p=G.player;return crCarrying()?[p.cx,p.y+p.h]:[CR.px,CR.py];}
{const _cf=crFail;crFail=function(msg){if(lanOn()&&G.chIdx===CARRY_I&&/Pink/.test(msg)){if(!CR.collapsed){CR.collapsed=true;CR.pink=1;if(crCarrying())CR.mode='drag';shake(6);say2Now('blue',"Pink? PINK. No— no no no. The light. I just have to get you to the light.",150);}return;}return _cf(msg);};}
{const _cm=crModes;crModes=function(){return CR.collapsed&&lanOn()?['drag']:_cm();};}
{const H=CHX[CARRY_I];
 const _pre=H.pre;H.pre=function(){const r=_pre.apply(this,arguments);const p=G.player;if(!p||CR.fT||!lanOn())return r;const L=crLanterns();
  if(CR.collapsed){if(crCarrying()&&CR.mode!=="drag")CR.mode="drag";}
  for(const l of L){if(l.cd>0)l.cd--;}
  // standing in a lantern's light lifts the ink
  const [qx,qy]=crPinkPos();const near=L.find(l=>l.cd<=0&&Math.hypot(qx-l.x,(qy-30)-(l.y-50))<130);
  if(near){CR.pink=Math.max(0,CR.pink-(CR.collapsed?0.0035:0.0022));if(Math.abs(p.cx-near.x)<130)CR.blue=Math.max(0,CR.blue-0.0012);
   if(G.t%10===0)addPart({x:qx+rand(-14,14),y:qy-rand(10,60),vx:rand(-0.4,0.4),vy:-rand(0.6,1.4),type:'dot',color:'#050505',size:3,life:30});
   if(CR.collapsed&&CR.pink<0.7){CR.collapsed=false;say2Now('pink','...hh. Blue? ...It\'s warm.',120);}
   if(!CR.said.lan){CR.said.lan=true;say2('blue','The light... it\'s pulling the ink off her. Stay close to it, Pink.');}}
  // grab light from a lantern
  const grab=L.find(l=>l.cd<=0&&Math.abs(p.cx-l.x)<70&&Math.abs((p.y+p.h)-l.y)<90);
  if(grab&&pressed('attack')&&CR.charges<3){CR.charges++;grab.cd=360;SFX.select&&SFX.select();burst(grab.x,grab.y-60,'#fff2c8',14,5,'spark',3,20);if(!CR.said.grab){CR.said.grab=true;say2('blue','I can hold it... like lightning. Let\'s see.');}}
  // splash it onto her ink
  if(CR.charges>0&&pressed('heal')&&Math.hypot(p.cx-qx,(p.y+p.h)-qy)<110){CR.charges--;CR.pink=Math.max(0,CR.pink-0.22);CR.splats.splice(0,Math.ceil(CR.splats.length/2));flash('#fff6dc',0.35);burst(qx,qy-40,'#fff2c8',20,7,'spark',4,24);SFX.bell&&SFX.bell();
   if(CR.collapsed&&CR.pink<0.7){CR.collapsed=false;say2Now('pink','...Blue. You\'re glowing.',120);}}
  return r;};
 const _w=H.world;H.world=function(){_w.apply(this,arguments);const p=G.player;if(!p||!lanOn())return;const t=G.t;
  for(const l of crLanterns()){const on=l.cd<=0,k=on?1:1-l.cd/360;ctx.save();stroke('#2a2a33',4);line(l.x,l.y,l.x,l.y-56);ctx.fillStyle='#1a1a22';ctx.fillRect(l.x-10,l.y-74,20,22);
   ctx.globalCompositeOperation='lighter';glowDot(l.x,l.y-63,on?70:30*k,`rgba(255,240,200,${on?0.9:0.3*k})`);if(on){const g=ctx.createRadialGradient(l.x,l.y-50,10,l.x,l.y-50,140);g.addColorStop(0,'rgba(255,245,215,0.22)');g.addColorStop(1,'rgba(255,245,215,0)');ctx.fillStyle=g;ctx.fillRect(l.x-140,l.y-190,280,280);}ctx.restore();
   if(on&&Math.abs(p.cx-l.x)<70&&CR.charges<3)promptAt(l.x,l.y-100,keyName('attack').replace(/ \/.*/,'')+': grab the light');}
  // light held in Blue's hand
  for(let i=0;i<CR.charges;i++){const a=t*0.08+i*TAU/3;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(p.cx+Math.cos(a)*16,p.y+20+Math.sin(a)*8,14,'rgba(255,240,200,0.9)');ctx.restore();}
  const [qx,qy]=crPinkPos();if(CR.charges>0&&Math.hypot(p.cx-qx,(p.y+p.h)-qy)<110&&CR.pink>0.05)promptAt(p.cx,p.y-60,keyName('heal').replace(/ \/.*/,'')+': light on her ink');
  if(CR.collapsed&&!crCarrying())promptAt(CR.px,CR.py-110,'She collapsed — drag her to the light');};
 const _li=H.lights;H.lights=function(L){_li&&_li.apply(this,arguments);if(lanOn())for(const l of crLanterns())if(l.cd<=0)L.push({x:l.x,y:l.y-63,col:'#fff2c8',r:260,s:0.9});};
 const _hud=H.hud;H.hud=function(){_hud.apply(this,arguments);if(!lanOn())return;if(CR.charges>0)text('LIGHT  '+'●'.repeat(CR.charges),W/2,124,18,'#fff2c8','center',FONT,'900');if(CR.collapsed)text('PINK HAS COLLAPSED — GET HER TO THE LIGHT',W/2,148,18,'#ff6ad0','center',FONT,'900');};
 const _sp=H.spawn;H.spawn=function(){_sp.apply(this,arguments);CR.lan=null;CR.charges=0;CR.collapsed=false;};}
