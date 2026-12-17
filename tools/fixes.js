// ===================== FIXES: parry energy · restart = death · falls aren't kills · edge-aware enemies · attack step setting ·
// =====================        Heavy feel like Hollow Knight · save export / import

// ---------- parry: 2 energy (1 in Hard Mode and The Real Story) ----------
{const _ps=Player.prototype.parrySuccess;Player.prototype.parrySuccess=function(src){const i0=this.ink||0;const r=_ps.call(this,src);
  if(this===G.player||this.isAlly!==true)this.ink=Math.min(9,i0+(DOUBLE()?1:2));return r;};}

// ---------- "Restart at checkpoint" counts as a death ----------
{const _pi=pauseItems;pauseItems=function(){return _pi().map(it=>{if(it.label!=='Restart at checkpoint')return it;
  return Object.assign({},it,{act:()=>{G.deaths=(G.deaths||0)+1;if(G.run)G.run.deaths++;
   const p=G.player;if(ONE_LIFE()&&p&&!p.dead){G.state='play';p.iframes=0;p.hurtT=0;p.hp=1;if(G.run)G.run.deaths--;G.deaths--;p.hurt(99,p.cx,false,{ang:60,kb:4,dir:-p.facing});return;}
   it.act();}});});};}

// ---------- enemies that fall off the map don't count as kills ----------
{const _hz=Fighter.prototype.hazards;Fighter.prototype.hazards=function(){if(this.y>H+80&&!this.dead&&!this.ko){this.__counted=true;this.__fell=true;}return _hz.apply(this,arguments);};}
// ---------- …and they don't walk off ledges or into spikes any more ----------
function pitAhead(x,feetY){const c=Math.floor(x/TILE);const r0=Math.floor((feetY+4)/TILE);
 for(let r=r0;r<ROWS;r++){const t=tileAt(c,r);if(t===3)return true;if(t===1||t===2)return r-r0>3;}return true;}
for(const C of [Fighter]){const _u=C.prototype.update;C.prototype.update=function(){const x0=this.x;const r=_u.apply(this,arguments);
  if(!this.dead&&!this.ko&&this.ground&&this.state!=='hit'&&this.state!=='stun'&&!this.giant&&G.L&&G.L.grid){const dx=this.x-x0;
   if(Math.abs(dx)>0.05){const ahead=this.x+this.w/2+Math.sign(dx)*(this.w/2+6);if(pitAhead(ahead,this.y+this.h)){this.x=x0;this.vx=0;this.edgeT=(this.edgeT||0)+1;
     if(this.move&&this.move.m&&this.move.m.vx){this.move=null;this.state='neutral';}}else this.edgeT=0;}}
  return r;};}

// ---------- setting: the little forward step on attacks ----------
G.save.set.atkStep=G.save.set.atkStep||'on';
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(id,charge){const r=_sa.call(this,id,charge);const st=G.save.set.atkStep||'on';
  const off=(st==='first'&&id==='jab1')||(st==='off'&&(id==='jab1'||id==='jab2'||id==='jab3'));
  if(off&&this.atk&&this.atk.m&&this.atk.m.vx){this.atk.m=Object.assign({},this.atk.m,{vx:null});if(this.ground)this.vx=0;}return r;};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,ORD=['on','first','off'],NM={on:'On',first:'Off for the first hit',off:'Off for the whole combo'};
  const cyc=d=>{s.atkStep=ORD[(ORD.indexOf(s.atkStep||'on')+(d||1)+3)%3];saveGame();};
  const it={name:'Attack step forward',label:'Attack step forward: '+NM[s.atkStep||'on'],value:NM[s.atkStep||'on'],adj:cyc,act:()=>cyc(1),group:'GAMEPLAY'};
  const out=_si();const k=out.findIndex(x=>x.name==='Game feel');out.splice(k<0?out.length-1:k+1,0,it);return out;};}

// ---------- Heavy = Hollow Knight feel ----------
// instant run and stop, full air control, short hop / full jump on how long you hold, fast falls,
// you can walk while slashing, hits knock YOU back a little, down-slash bounces off enemies, getting hit freezes the screen.
FEEL.heavy={g:1.38,jump:1.2,djump:1.12,cap:17,fric:1,hit:1,shake:1.1};
{const _u=Player.prototype.update;Player.prototype.update=function(){if(G.save.set.feel!=='heavy'||this.dead||this.isAlly||this!==G.player)return _u.apply(this,arguments);
  const jh=this.jumpHeld;const r=_u.apply(this,arguments);if(this.dead)return r;
  // releasing jump stops the rise almost at once
  if(jh&&!this.jumpHeld&&this.vy<0&&!down('jump'))this.vy*=0.3;
  const mx=(down('right')?1:0)-(down('left')?1:0);const free=!this.dashT&&!(this.hurtT>0)&&!this.healT&&!this.power&&!(this.parryT>0)&&!(this.chargeT>0)&&!(this.wallLock>0)&&!(this.landLag>0);
  if(free){const sp=6.3*(this.spd||1);const a=this.atk;
   if(!a){this.vx=mx*sp;if(mx)this.facing=mx;}
   else if(!a.m.strong&&!a.m.slide){this.vx=mx*sp*0.85;}}
  return r;};}
{const _h=Player.prototype.updAttack;Player.prototype.updAttack=function(){const a=this.atk,n0=a&&a.hit?a.hit.size:0;const r=_h.call(this);
  if(G.save.set.feel==='heavy'&&this===G.player&&a&&a.hit&&a.hit.size>n0){
   if(a.id==='dair'){this.vy=-11.5;this.jumps=Math.max(this.jumps,1);this.airDash=Math.max(this.airDash||0,1);this.atk=null;SFX.jump&&SFX.jump();}
   else if(a.id==='uair'||a.id==='utilt'){}
   else{this.vx=-this.facing*(this.ground?5:3.5);}
   G.hitstop=Math.max(G.hitstop||0,3);}
  return r;};}
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d,fx,hz,kb){const r=_h.call(this,d,fx,hz,kb);
  if(r&&G.save.set.feel==='heavy'&&this===G.player&&!this.dead){G.hitstop=Math.max(G.hitstop||0,14);flash('#ffffff',0.35);shake(7);}return r;};}

// ---------- save export / import (moves your browser save into the app) ----------
function saveExportCode(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('stickstory')&&k!=='stickstory_backups'&&k!=='stickstory_coopbak')o[k]=localStorage.getItem(k);}
 return 'SS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
function saveImportCode(code){code=String(code||'').trim();const i=code.indexOf('SS1:');if(i<0)return false;
 let o;try{o=JSON.parse(decodeURIComponent(escape(atob(code.slice(i+4).split(/\s/)[0]))));}catch(e){return false;}
 const keys=Object.keys(o).filter(k=>k.startsWith('stickstory'));if(!keys.length)return false;
 for(let j=localStorage.length-1;j>=0;j--){const k=localStorage.key(j);if(k&&k.startsWith('stickstory'))localStorage.removeItem(k);}
 for(const k of keys)localStorage.setItem(k,o[k]);return true;}
function saveExport(){const code=saveExportCode();try{navigator.clipboard&&navigator.clipboard.writeText(code);}catch(e){}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='StickStory-save.txt';document.body.appendChild(a);a.click();a.remove();}catch(e){}
 toast('Save copied and downloaded (StickStory-save.txt)','#2fd36b');}
function saveImportFinish(code){if(!code||code.indexOf('SS1:')<0){toast('That isn\'t a Stick Story save','#ff8a5a');return;}
 if(!confirm('Replace the saves on this game with the imported one?'))return;
 if(saveImportCode(code)){toast('Save imported — restarting…','#2fd36b');setTimeout(()=>location.reload(),700);}else toast('Couldn\'t read that save','#ff8a5a');}
function saveImport(){const pick=()=>{const inp=document.createElement('input');inp.type='file';inp.accept='.txt,.json,text/plain';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;f.text().then(saveImportFinish);};inp.click();};
 try{if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(t=>{if(t&&t.indexOf('SS1:')>=0)saveImportFinish(t);else pick();}).catch(pick);return;}}catch(e){}
 pick();}
{const _si=settingsItems;settingsItems=function(){const it=_si();const k=it.findIndex(x=>x.name==='Controls…'||x.label==='Controls…');const g=k>=0?it[k].group:undefined;
  it.splice(k<0?it.length-1:k,0,{name:'Export save',label:'Export save',value:'copy + file',group:g,act:saveExport},
   {name:'Import save',label:'Import save',value:'from file or clipboard',group:g,act:saveImport});return it;};}

// ---------- setting: the running attack slide ----------
// Running + attack normally does a dash attack that launches you forward and slides a long way.
G.save.set.runSlide=G.save.set.runSlide||'on';
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(id,charge){const st=G.save.set.runSlide||'on';
  if(id==='dashatk'&&this===G.player&&st==='off'){const r=_sa.call(this,'jab1',charge);if(this.ground)this.vx=0;if(this.atk&&this.atk.m&&this.atk.m.vx)this.atk.m=Object.assign({},this.atk.m,{vx:null});return r;}
  const r=_sa.call(this,id,charge);
  if(id==='dashatk'&&this===G.player&&st==='short'&&this.atk&&this.atk.m){this.atk.m=Object.assign({},this.atk.m,{vx:[1,5],slide:false});this.atk.slide=false;if(this.ground)this.vx=this.facing*5;}
  return r;};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,ORD=['on','short','off'],NM={on:'On',short:'Short',off:'Off'};
  const cyc=d=>{s.runSlide=ORD[(ORD.indexOf(s.runSlide||'on')+(d||1)+3)%3];saveGame();};
  const it={name:'Running attack slide',label:'Running attack slide: '+NM[s.runSlide||'on'],value:NM[s.runSlide||'on'],adj:cyc,act:()=>cyc(1),group:'GAMEPLAY'};
  const out=_si();const k=out.findIndex(x=>x.name==='Attack step forward');out.splice(k<0?out.length-1:k+1,0,it);return out;};}
