// ===================== v34.2: CHARMS + THE CHARM BENCH =====================
// Charms change how you play. Sit at a Charm Bench to equip them; each costs notches and you only have a few.
// You win them by beating bosses and by rank challenges on specific chapters (e.g. "A rank on Chapter 3").
// Notches: 3, plus 1 for every Part you finish (up to 6).
// Benches: the living room of the house, and in Part 4 the cabin's living room and the workshop.
// Settings → Gameplay → "Charms: On / Off".
function chOn(){return (G.save.set.charms||'on')!=='off';}
const CHARMS=[
 {id:'quick',  name:'Quick Mend',  cost:1,col:'#7aff9a',sym:'cross', desc:'Healing takes half as long.',                     req:['rank',0,'A']},
 {id:'swift',  name:'Swift Ink',   cost:1,col:'#7ad8ff',sym:'wing',  desc:'Run 12% faster.',                                 req:['rank',2,'A']},
 {id:'heart',  name:'Ink Heart',   cost:2,col:'#ff4a6a',sym:'heart', desc:'+1 max health.',                                  req:['boss',1]},
 {id:'siphon', name:'Ink Siphon',  cost:2,col:'#4a8aff',sym:'drop',  desc:'Hits fill twice as much ink.',                    req:['rank',3,'S']},
 {id:'steel',  name:'Steel Thread',cost:1,col:'#d8e0ee',sym:'needle',desc:'Bigger parry window.',                            req:['boss',4]},
 {id:'dash',   name:'Dashmaster',  cost:2,col:'#ffd23a',sym:'bolt',  desc:'Dash again twice as soon.',                       req:['rank',5,'S']},
 {id:'last',   name:'Last Stand',  cost:1,col:'#ff7a2a',sym:'flame', desc:'At 1 health, your attacks do double damage.',     req:['rank',7,'A']},
 {id:'heavy',  name:'Heavy Ink',   cost:3,col:'#8a4aff',sym:'fist',  desc:'Attacks do 30% more damage.',                     req:['boss',9]},
 {id:'wind',   name:'Second Wind', cost:3,col:'#ffffff',sym:'swirl', desc:'Once per chapter, a hit that would KO you leaves you at 1.',req:['rank',10,'SS']},
 {id:'spare',  name:'Spare Ink',   cost:1,col:'#1e9bff',sym:'bottle',desc:'Start every chapter (and checkpoint) with full ink.',req:['rank',12,'S']},
 {id:'reach',  name:'Long Reach',  cost:2,col:'#58d854',sym:'arrow', desc:'Attacks reach 25% further.',                      req:['boss',14]},
 {id:'mender', name:"Mender's Gift",cost:2,col:'#ffb3e6',sym:'flower',desc:'Healing gives +4 instead of +3.',                 req:['rank',16,'A']},
 {id:'sky',    name:'Sky Step',    cost:2,col:'#bfe8ff',sym:'feather',desc:'One extra dash in the air.',                     req:['boss',19]},
 {id:'longdash',name:'Long Dash',  cost:1,col:'#ffe07a',sym:'arrow', desc:'Your dash goes 40% further.',                      req:['rank',21,'A']},
 {id:'iron',   name:'Iron Skin',   cost:3,col:'#9aa4b8',sym:'shield',desc:'Big hits (2 or more) hurt 1 less.',               req:['boss',24]},
 // the strong ones: very hard to get
 {id:'storm',  name:'Ink Storm',   cost:3,col:'#2ad8ff',sym:'bolt',  desc:'Heal with only 6 ink instead of 9.',              req:['count','S',15],strong:true},
 {id:'over',   name:'Overcharge',  cost:3,col:'#ff4af0',sym:'flame', desc:'Every 10 combo adds 10% damage (up to +50%).',    req:['count','S',25],strong:true},
 {id:'quiet',  name:'Quiet Heart', cost:3,col:'#7fe8d8',sym:'heart', desc:'Get 1 health back every 15 seconds you go unhurt.',req:['pac',10],strong:true},
 {id:'crown',  name:'Ink Crown',   cost:4,col:'#ffd21a',sym:'crown', desc:'+2 max health and attacks do 25% more damage.',   req:['count','SS',10],strong:true},
 {id:'phoenix',name:'Phoenix',     cost:4,col:'#ff8a2a',sym:'phoenix',desc:'Second Wind at every checkpoint, and it heals you to full.',req:['count','SS',20],strong:true},
];
function chDoneCh(i){const R=G.save.ranks||{},sv=G.save;if(R[i]!=null)return true;if(typeof ESC_I!=='undefined'&&i===ESC_I)return !!sv.escortDone;if(typeof CONT_I!=='undefined'&&i===CONT_I)return !!sv.contDone;if(typeof CARRY_I!=='undefined'&&i===CARRY_I)return !!sv.carryDone;return i<(sv.unlocked|0)-1;}
function chRankOf(i){const v=(G.save.ranks||{})[i];return typeof v==='string'?v:(v&&v.rank)||null;}
function chRankCount(min){const R=G.save.ranks||{};let n=0;for(const k in R){const v=R[k];const r=typeof v==='string'?v:(v&&v.rank);if(r&&r!=='P'&&RANKS.indexOf(r)>=RANKS.indexOf(min))n++;}return n;}
function chPacCount(){const P=G.save.pac||{};return Object.keys(P).filter(k=>P[k]).length;}
function chProg(c){const q=c.req;if(q[0]==='count')return [chRankCount(q[1]),q[2]];if(q[0]==='pac')return [chPacCount(),q[1]];return null;}
function chHave(c){if((G.save.charmGive||{})[c.id])return true;const q=c.req;const pg=chProg(c);if(pg)return pg[0]>=pg[1];if(q[0]==='boss')return chDoneCh(q[1]);const r=chRankOf(q[1]);return !!r&&RANKS.indexOf(r)>=RANKS.indexOf(q[2]);}
function chBossName(i){const b=CHAPTERS[i]&&CHAPTERS[i].boss;const n=b&&((CHARS[b]||{}).name||(CAST[b]||{}).name);return n&&n!=='???'?n:'the boss';}
function chReqText(c){const q=c.req;const pg=chProg(c);if(q[0]==='count')return 'Get '+q[1]+(q[1]==='SS'?' rank':' rank or better')+' on '+q[2]+' different chapters  ('+Math.min(pg[0],pg[1])+' / '+pg[1]+')';if(q[0]==='pac')return 'Finish '+q[1]+' chapters as a Pacifist (P rank: spare everyone, only the boss falls)  ('+Math.min(pg[0],pg[1])+' / '+pg[1]+')';const i=q[1],ch=CHAPTERS[i];const num='Chapter '+dispCh(i+1)+(ch?' ('+ch.name+')':'');
 if(q[0]==='boss')return 'Beat '+(chDoneCh(i)?chBossName(i):'the boss')+' in '+num;return 'Get '+q[2]+' rank or better on '+num+(chRankOf(i)?'  —  best so far: '+chRankOf(i):'');}
function chNotches(){const u=Math.max(1,G.save.unlocked|0);let parts=0;try{parts=hubPartOf(u-1);}catch(e){}return Math.min(6,3+parts);}
function chEquipped(){const s=G.save;s.charmsOn=(s.charmsOn||[]).filter(id=>{const c=CHARMS.find(x=>x.id===id);return c&&chHave(c);});
 let used=0;const ok=[];for(const id of s.charmsOn){const c=CHARMS.find(x=>x.id===id);if(used+c.cost<=chNotches()){ok.push(id);used+=c.cost;}}s.charmsOn=ok;return ok;}
function chHas(id){return chOn()&&(G.save.charmsOn||[]).includes(id);}
function chUsed(){return chEquipped().reduce((a,id)=>a+CHARMS.find(c=>c.id===id).cost,0);}
// ---- what the charms do ----
{const _up=Player.prototype.update;Player.prototype.update=function(){
  if(!chOn()||this!==G.player)return _up.apply(this,arguments);
  if(!this._charmed){this._charmed=true;const add=(chHas('heart')?1:0)+(chHas('crown')?2:0);if(add){this.maxHp+=add;this.hp=Math.min(this.maxHp,this.hp+add);}if(chHas('phoenix'))this._wind=true;if(chHas('spare'))this.ink=9;this._wind=chHas('wind');}
  const C=CHARS[this.ch],o=C&&C.spd;if(C&&chHas('swift'))C.spd=(o||1)*1.12;
  const h0=this.healT|0,d0=this.dashCd|0,hp0=this.hp,combo0=G.combo?G.combo.n:0;let ink0=this.ink;const dt0=this.dashT|0;
  let stormPre=null;if(chHas('storm')&&!this.healT&&this.ink>=6&&this.ink<9&&this.hp<this.maxHp&&pressed('heal')){stormPre=this.ink;this.ink=9;}
  let r;try{r=_up.apply(this,arguments);}finally{if(C)C.spd=o;}
  if(stormPre!=null){if(this.healT>0)this.ink=stormPre-6;else this.ink=stormPre;ink0=this.ink;}
  if(chHas('longdash')&&dt0===0&&this.dashT>0)this.dashT=Math.round(this.dashT*1.4);
  if(chHas('quiet')){this._quiet=(this._quiet|0)+1;if(this.hp<hp0||this.hurtT>0)this._quiet=0;if(this._quiet>=900&&this.hp<this.maxHp&&!this.dead){this._quiet=0;this.hp++;try{popText(this.cx,this.y-20,'+1','#7fe8d8',22);ring(this.cx,this.cy,'#7fe8d8',10,60,20,5);}catch(e){}}}
  if(chHas('quick')&&h0===0&&this.healT>20)this.healT=Math.round(this.healT*0.5);
  if(chHas('mender')&&h0>0&&this.healT===0&&this.hp>hp0)this.hp=Math.min(this.maxHp,this.hp+1);
  if(chHas('dash')&&d0<=0&&this.dashCd>12)this.dashCd=Math.round(this.dashCd/2);
  if(chHas('siphon')&&G.combo&&G.combo.n>combo0&&this.ink>ink0)this.ink=Math.min(9,this.ink+(G.combo.n-combo0));
  if(chHas('sky')&&this.ground&&this.airDash<2)this.airDash=2;
  return r;};}
{const _pa=Player.prototype.parryActive;Player.prototype.parryActive=function(){if(chHas('steel')&&this===G.player)return this.parryT>0&&this.parryT<=17;return _pa.apply(this,arguments);};}
{const _sa=Player.prototype.startAtk;Player.prototype.startAtk=function(){const r=_sa.apply(this,arguments);const a=this.atk;if(!chOn()||this!==G.player||!a||!a.m)return r;
  const heavy=chHas('heavy'),last=chHas('last')&&this.hp===1,reach=chHas('reach'),crown=chHas('crown'),over=chHas('over')&&G.combo&&G.combo.n>=10;if(!heavy&&!last&&!reach&&!crown&&!over)return r;
  const m=Object.assign({},a.m);let k=1;if(heavy)k*=1.3;if(last)k*=2;if(crown)k*=1.25;if(over)k*=1+Math.min(5,Math.floor(G.combo.n/10))*0.1;if(k>1)m.dmg=Math.ceil((m.dmg||1)*k);
  if(reach&&m.box){const b=m.box.slice();const vert=b[3]>b[2]*1.3;if(vert){b[1]-=b[3]*0.25;b[3]*=1.25;}else{if(b[0]>=0)b[2]*=1.25;else{b[0]-=b[2]*0.25;b[2]*=1.25;}}m.box=b;if(m.slash){m.slash=m.slash.slice();m.slash[5]=(m.slash[5]||26)*1.2;}}
  a.m=m;if(last&&G.t%2===0)popText(this.cx,this.y-26,'LAST STAND','#ff7a2a',16);return r;};}
{const _h=Player.prototype.hurt;Player.prototype.hurt=function(d){if(chHas('iron')&&this===G.player&&d>=2)arguments[0]=d-1;const r=_h.apply(this,arguments);
  if(r&&chOn()&&this===G.player&&this._wind&&(this.dead||this.hp<=0)){const ph=chHas('phoenix');this._wind=false;this.dead=false;this.deadT=0;this.hp=ph?this.maxHp:1;this.iframes=90;this.hurtT=0;
   try{flash('#fff',0.5);ring(this.cx,this.cy,'#fff',18,120,24,8);popText(this.cx,this.y-30,ph?'PHOENIX':'SECOND WIND',ph?'#ff8a2a':'#fff',26);SFX.heal();}catch(e){}}
  return r;};}
{let lastCp=null;const _u=update;update=function(){const r=_u.apply(this,arguments);try{if(G.state==='play'&&G.player&&G.checkpoint&&chHas('phoenix')){const k=G.checkpoint.x+','+G.checkpoint.y;if(lastCp!==k){if(lastCp!=null)G.player._wind=true;lastCp=k;}}else if(G.state!=='play')lastCp=null;}catch(e){}return r;};}
// ---- new charm toast ----
function chCheckNew(){const seen=G.save.charmSeen||(G.save.charmSeen={});for(const c of CHARMS)if(!seen[c.id]&&chHave(c)){seen[c.id]=1;saveGame();if(chOn()&&typeof toast==='function')toast('Charm found: '+c.name+' — equip it at a Charm Bench',c.col);}}
{const _cd=chapterDone;chapterDone=function(){const r=_cd.apply(this,arguments);try{setTimeout(chCheckNew,2600);}catch(e){}return r;};}
// ---- drawing a charm ----
function chIcon(c,x,y,r,have){ctx.save();ctx.translate(x,y);const col=have?c.col:'#3a3a44';
 ctx.fillStyle=have?'#16131c':'#0e0e12';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.lineWidth=r*0.12;ctx.strokeStyle=have?(c.strong?'#fff0a8':'#d4b46a'):(c.strong?'#4a3a20':'#2a2a30');ctx.stroke();
 if(c.strong){ctx.save();ctx.lineWidth=r*0.06;ctx.strokeStyle=have?'rgba(255,240,168,'+(0.5+0.4*Math.sin(G.t*0.08))+')':'#3a3020';for(let i=0;i<8;i++){const a=i*TAU/8+G.t*0.004;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*1.05,Math.sin(a)*r*1.05);ctx.lineTo(Math.cos(a)*r*1.22,Math.sin(a)*r*1.22);ctx.stroke();}ctx.restore();}
 ctx.lineWidth=r*0.05;ctx.strokeStyle=have?'rgba(212,180,106,0.5)':'#222';ctx.beginPath();ctx.arc(0,0,r*0.8,0,TAU);ctx.stroke();
 if(have){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,1,0,0,r*0.9);g.addColorStop(0,c.col+'55');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*0.9,0,TAU);ctx.fill();ctx.restore();}
 const s=r*0.5;ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=r*0.13;ctx.lineCap='round';ctx.lineJoin='round';
 const L=(a,b,c2,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c2,d);ctx.stroke();};
 switch(c.sym){
  case 'heart':ctx.beginPath();ctx.moveTo(0,s*0.9);ctx.bezierCurveTo(-s*1.4,-s*0.1,-s*0.6,-s*1.1,0,-s*0.35);ctx.bezierCurveTo(s*0.6,-s*1.1,s*1.4,-s*0.1,0,s*0.9);ctx.fill();break;
  case 'drop':ctx.beginPath();ctx.moveTo(0,-s);ctx.quadraticCurveTo(s*0.9,s*0.2,0,s*0.85);ctx.quadraticCurveTo(-s*0.9,s*0.2,0,-s);ctx.fill();break;
  case 'cross':ctx.fillRect(-s*0.25,-s*0.8,s*0.5,s*1.6);ctx.fillRect(-s*0.8,-s*0.25,s*1.6,s*0.5);break;
  case 'wing':for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-s*0.8,s*0.4-i*s*0.1);ctx.quadraticCurveTo(0,-s*0.9+i*s*0.45,s*0.9,-s*0.5+i*s*0.45);ctx.stroke();}break;
  case 'needle':L(-s*0.8,s*0.8,s*0.8,-s*0.8);ctx.beginPath();ctx.arc(s*0.55,-s*0.55,s*0.18,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(s*0.6,-s*0.5);ctx.quadraticCurveTo(-s*0.6,-s*0.9,-s*0.4,s*0.2);ctx.stroke();break;
  case 'bolt':ctx.beginPath();ctx.moveTo(s*0.2,-s);ctx.lineTo(-s*0.5,s*0.1);ctx.lineTo(0,s*0.1);ctx.lineTo(-s*0.2,s);ctx.lineTo(s*0.55,-s*0.15);ctx.lineTo(0,-s*0.15);ctx.closePath();ctx.fill();break;
  case 'flame':ctx.beginPath();ctx.moveTo(0,-s);ctx.quadraticCurveTo(s*0.9,-s*0.1,s*0.5,s*0.7);ctx.quadraticCurveTo(0,s*1.05,-s*0.5,s*0.7);ctx.quadraticCurveTo(-s*0.9,-s*0.1,0,-s);ctx.fill();ctx.fillStyle='#16131c';ctx.beginPath();ctx.ellipse(0,s*0.45,s*0.25,s*0.35,0,0,TAU);ctx.fill();break;
  case 'fist':ctx.fillRect(-s*0.7,-s*0.5,s*1.4,s*1.0);ctx.fillStyle='#16131c';for(let i=0;i<3;i++)ctx.fillRect(-s*0.7+s*0.47*(i+1)-s*0.03,-s*0.5,s*0.06,s*0.45);ctx.fillStyle=col;ctx.fillRect(-s*0.4,s*0.5,s*0.8,s*0.45);break;
  case 'swirl':ctx.beginPath();for(let a=0;a<12;a+=0.2){const rr=s*0.08*a;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.stroke();break;
  case 'bottle':ctx.fillRect(-s*0.2,-s,s*0.4,s*0.4);ctx.beginPath();ctx.ellipse(0,s*0.2,s*0.65,s*0.7,0,0,TAU);ctx.fill();ctx.fillStyle='#16131c';ctx.fillRect(-s*0.5,-s*0.05,s,s*0.12);break;
  case 'arrow':L(-s*0.9,s*0.9,s*0.7,-s*0.7);ctx.beginPath();ctx.moveTo(s*0.9,-s*0.9);ctx.lineTo(s*0.15,-s*0.65);ctx.lineTo(s*0.65,-s*0.15);ctx.closePath();ctx.fill();break;
  case 'flower':for(let i=0;i<5;i++){const a=i*TAU/5;ctx.beginPath();ctx.ellipse(Math.cos(a)*s*0.5,Math.sin(a)*s*0.5,s*0.35,s*0.22,a,0,TAU);ctx.fill();}ctx.fillStyle='#ffe07a';ctx.beginPath();ctx.arc(0,0,s*0.25,0,TAU);ctx.fill();break;
  case 'shield':ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*0.85,-s*0.6);ctx.quadraticCurveTo(s*0.8,s*0.5,0,s);ctx.quadraticCurveTo(-s*0.8,s*0.5,-s*0.85,-s*0.6);ctx.closePath();ctx.fill();ctx.fillStyle='#16131c';ctx.fillRect(-s*0.08,-s*0.6,s*0.16,s*1.2);break;
  case 'crown':ctx.beginPath();ctx.moveTo(-s*0.9,s*0.5);ctx.lineTo(-s*0.9,-s*0.5);ctx.lineTo(-s*0.45,0);ctx.lineTo(0,-s*0.8);ctx.lineTo(s*0.45,0);ctx.lineTo(s*0.9,-s*0.5);ctx.lineTo(s*0.9,s*0.5);ctx.closePath();ctx.fill();ctx.fillStyle='#16131c';for(const xx of [-0.45,0,0.45])ctx.beginPath(),ctx.arc(s*xx,s*0.25,s*0.12,0,TAU),ctx.fill();break;
  case 'phoenix':ctx.beginPath();ctx.moveTo(0,s*0.9);ctx.quadraticCurveTo(-s*0.2,0,-s*1,-s*0.6);ctx.quadraticCurveTo(-s*0.3,-s*0.3,0,-s*0.1);ctx.quadraticCurveTo(s*0.3,-s*0.3,s*1,-s*0.6);ctx.quadraticCurveTo(s*0.2,0,0,s*0.9);ctx.fill();ctx.beginPath();ctx.arc(0,-s*0.45,s*0.22,0,TAU);ctx.fill();break;
  case 'feather':ctx.beginPath();ctx.moveTo(-s*0.7,s*0.9);ctx.quadraticCurveTo(-s*0.2,-s*0.2,s*0.8,-s*0.9);ctx.quadraticCurveTo(s*0.4,s*0.3,-s*0.7,s*0.9);ctx.fill();ctx.strokeStyle='#16131c';ctx.lineWidth=r*0.05;L(-s*0.7,s*0.9,s*0.5,-s*0.6);break;}
 if(!have){ctx.fillStyle='#5a5a66';ctx.font=`900 ${r*0.9}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=0.8;ctx.fillText('?',0,r*0.05);}
 ctx.restore();}
// ---- where the benches are ----
function chBenchRooms(){const h=G.hub;if(!h)return [];return hubPartOf(h.next|0)===3?['living','workshop']:['living'];}
{const _hr=hubRoom;hubRoom=function(){let R=_hr.apply(this,arguments);const h=G.hub;if(!R||!h||!R.doors)return R;
  const has=R.doors.find(d=>d.charmBench);
  if(chOn()&&chBenchRooms().includes(h.room)&&!has){
   const HW={couch:130,tv:75,counter:100,fridge:50,shelf:60,weights:55,plant:30,boxes:55,desk:85,bed:135,bigbed:140,trophies:40,fireplace:90,flowers:30,piano:90,table:80,bench:70,workbench:90,tub:80,punchbag:40,vanity:60,polerack:30,guitar:30,chess:50,mat:60,bonsai:30,sneakers:30,lavalamp:20,unicycle:40,pins:45,crates:60,speaker:40,cafetable:50};
   const blocks=R.doors.map(d=>{const m=d.kind||d.indexPc||d.styleBench?110:55;return [d.x-m,d.x+m];}).concat((R.props||[]).filter(p=>HW[p[0]]).map(p=>[p[1]-HW[p[0]],p[1]+HW[p[0]]]));
   let x=null,best=-1;for(let t=110;t<(R.w||1280)-110;t+=5){const free=!blocks.some(b=>t+76>b[0]&&t-76<b[1]);if(free){const dist=Math.min(...blocks.map(b=>Math.max(b[0]-(t+76),(t-76)-b[1],0)));if(dist>best){best=dist;x=t;}if(best>=40)break;}}
   if(x!=null)R.doors.push({x,charmBench:true,kind:'charm',to:'__charm',label:'Charms'});}
  else if(!chOn()&&has)R.doors.splice(R.doors.indexOf(has),1);
  return R;};}
{const _dd=drawDoor;drawDoor=function(d,base,near){if(!d.charmBench)return _dd.apply(this,arguments);const x=d.x,t=G.t;ctx.save();
  // glow
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,base-60,4,x,base-60,150);g.addColorStop(0,'rgba(120,170,255,'+(0.16+(near?0.1:0))+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-160,base-210,320,220);ctx.restore();
  // bench: dark wood, carved back with an ink swirl
  ctx.fillStyle='#3a2414';ctx.fillRect(x-70,base-48,140,10);ctx.fillRect(x-64,base-38,9,38);ctx.fillRect(x+55,base-38,9,38);ctx.fillRect(x-70,base-104,10,58);ctx.fillRect(x+60,base-104,10,58);
  ctx.fillStyle='#4a2e1a';ctx.fillRect(x-62,base-100,124,40);stroke('#16110c',3);ctx.strokeRect(x-70,base-48,140,10);ctx.strokeRect(x-62,base-100,124,40);ctx.strokeRect(x-64,base-38,9,38);ctx.strokeRect(x+55,base-38,9,38);
  ctx.beginPath();ctx.arc(x-70+5,base-108,7,0,TAU);ctx.arc(x+65,base-108,7,0,TAU);ctx.fillStyle='#3a2414';ctx.fill();
  stroke('#7aa8ff',3);ctx.beginPath();for(let a=0;a<9;a+=0.25){const rr=1.6*a;ctx.lineTo(x+Math.cos(a+t*0.01)*rr,base-80+Math.sin(a+t*0.01)*rr*0.8);}ctx.stroke();
  // little charms hung on the back
  const eq=chEquipped();eq.slice(0,6).forEach((id,i)=>{const c=CHARMS.find(q=>q.id===id);const cx=x-50+i*20,cy=base-62+Math.sin(t*0.04+i)*1.5;stroke('#888',1);line(cx,base-60,cx,cy);chIcon(c,cx,cy+7,7,true);});
  // lantern
  ctx.fillStyle='#222';ctx.fillRect(x+74,base-150,4,150);ctx.fillStyle='rgba(150,200,255,'+(0.75+0.2*Math.sin(t*0.07))+')';ctx.fillRect(x+66,base-168,20,22);stroke('#111',2);ctx.strokeRect(x+66,base-168,20,22);
  if(near){ctx.globalAlpha=0.5+0.3*Math.sin(t*0.2);ctx.fillStyle='#fff';circ(x,base-130,6,true);}
  ctx.restore();};}
// ---- the bench screen ----
const CB_COLS=5;
function chOpen(d){const h=G.hub;h.charm={sel:0,t:0,x:d.x};h.x=d.x;h.sit=true;h.facing=1;SFX.select();}
function chClose(){const h=G.hub;h.charm=null;h.sit=false;saveGame();Input.prev=Object.assign({},Input.held);SFX.blip();}
function chToggle(c){const s=G.save;s.charmsOn=s.charmsOn||[];const i=s.charmsOn.indexOf(c.id);
 if(i>=0){s.charmsOn.splice(i,1);SFX.blip();return;}
 if(!chHave(c)){G.hub.charm.warn={t:70,msg:'Not found yet'};SFX.blip();return;}
 if(chUsed()+c.cost>chNotches()){G.hub.charm.warn={t:70,msg:'Not enough notches'};SFX.blip();return;}
 s.charmsOn.push(c.id);G.hub.charm.pop={id:c.id,t:0};SFX.select();}
{const _uh=updHub;updHub=function(){const h=G.hub;
  if(h&&h.charm){const B=h.charm;B.t++;G.t++;const n=CHARMS.length;
   if(pressed('left'))B.sel=(B.sel-1+n)%n;if(pressed('right'))B.sel=(B.sel+1)%n;if(pressed('up'))B.sel=Math.max(0,B.sel-CB_COLS);if(pressed('down'))B.sel=Math.min(n-1,B.sel+CB_COLS);
   const ck=takeClick();if(ck&&B.hits){const hit=B.hits.find(r=>ck.x>=r.x&&ck.x<=r.x+r.w&&ck.y>=r.y&&ck.y<=r.y+r.h);if(hit){if(hit.close){chClose();return;}if(B.sel===hit.i)chToggle(CHARMS[hit.i]);else{B.sel=hit.i;SFX.blip();}}}
   if(pressed('confirm')||pressed('attack'))chToggle(CHARMS[B.sel]);
   if(pressed('back')||pressed('pause')||pressed('jump')){chClose();return;}
   if(B.warn&&--B.warn.t<=0)B.warn=null;if(B.pop&&++B.pop.t>24)B.pop=null;return;}
  if(h&&chOn()&&!h.say&&!h.menu&&!h.pc&&!(h.fade>0)){const nr=hubNear();if(nr&&nr.kind==='door'&&nr.d.charmBench&&(pressed('up')||pressed('confirm')||pressed('attack'))){chOpen(nr.d);return;}}
  return _uh.apply(this,arguments);};}
{const _dh=drawHub;drawHub=function(){const r=_dh.apply(this,arguments);const h=G.hub;if(h&&h.charm){ctx.save();ctx.setTransform(1,0,0,1,0,0);chDrawPanel(h.charm);ctx.restore();}return r;};}
function chDrawPanel(B){const k=Math.min(1,B.t/14);ctx.save();ctx.globalAlpha=k;
 ctx.fillStyle='rgba(4,6,14,0.86)';ctx.fillRect(0,0,W,H);
 const g=ctx.createRadialGradient(W/2,H*0.42,20,W/2,H*0.42,W*0.6);g.addColorStop(0,'rgba(60,90,160,0.25)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 text('CHARMS',W/2,52,40,'#e8e0c8','center',FONT,'900');stroke('rgba(212,180,106,0.6)',2);line(W/2-220,80,W/2-40,80);line(W/2+40,80,W/2+220,80);ctx.fillStyle='#d4b46a';ctx.beginPath();ctx.moveTo(W/2,72);ctx.lineTo(W/2+8,80);ctx.lineTo(W/2,88);ctx.lineTo(W/2-8,80);ctx.fill();
 B.hits=[];
 // equipped row + notches
 const eq=chEquipped();text('EQUIPPED',90,122,16,'#9aa4c0','left',FONT,'900');
 eq.forEach((id,i)=>{const c=CHARMS.find(q=>q.id===id);const pop=B.pop&&B.pop.id===id?1+0.3*Math.sin(B.pop.t/24*Math.PI):1;chIcon(c,112+i*62,168,26*pop,true);});
 if(!eq.length)text('Nothing yet — pick a charm below.',90,168,16,'#5a6480','left',FONT,'700');
 const N=chNotches(),U=chUsed();text('NOTCHES',90,222,16,'#9aa4c0','left',FONT,'900');
 for(let i=0;i<N;i++){const x=106+i*30,y=250;ctx.fillStyle=i<U?'#d4b46a':'#1a1c26';ctx.beginPath();ctx.arc(x,y,10,0,TAU);ctx.fill();stroke(i<U?'#fff2c0':'#4a5068',2);ctx.stroke();}
 text(U+' / '+N+'   (+1 for every Part you finish)',106+N*30,250,13,'#7a84a0','left',FONT,'700');
 // grid
 const gx=90,gy=290,cs=CHARMS.length>15?78:84;
 CHARMS.forEach((c,i)=>{const col=i%CB_COLS,row=Math.floor(i/CB_COLS);const x=gx+col*cs+34,y=gy+row*cs+34;const have=chHave(c),on=eq.includes(c.id);
  if(i===B.sel){ctx.save();ctx.globalAlpha=k*(0.6+0.3*Math.sin(G.t*0.12));stroke('#fff',3);ctx.beginPath();ctx.arc(x,y,36,0,TAU);ctx.stroke();ctx.restore();}
  ctx.globalAlpha=k*(on?0.35:1);chIcon(c,x,y,28,have);ctx.globalAlpha=k;
  if(have)for(let j=0;j<c.cost;j++){ctx.fillStyle='#d4b46a';circ(x-((c.cost-1)*7)+j*14,y+38,4,true);}
  B.hits.push({x:x-34,y:y-34,w:68,h:68,i});});
 // details
 const c=CHARMS[B.sel],have=chHave(c),on=eq.includes(c.id),dx=W/2+120,dw=W-dx-80;
 ctx.fillStyle='rgba(20,24,40,0.85)';ctx.fillRect(dx-20,112,dw+40,H-200);stroke('rgba(212,180,106,0.45)',2);ctx.strokeRect(dx-20,112,dw+40,H-200);
 chIcon(c,dx+dw/2,200,60,have);
 text(have?c.name:(c.strong?'??? (legendary)':'???'),dx+dw/2,296,30,have?(c.strong?'#fff0a8':'#f4ecd4'):'#6a7088','center',FONT,'900');
 text('Cost: '+c.cost+' notch'+(c.cost>1?'es':''),dx+dw/2,328,15,'#d4b46a','center',FONT,'700');
 const wrap=(s,y,size,col)=>{let line2='',yy=y;ctx.save();ctx.font=`700 ${size}px ${FONT}`;for(const w of s.split(' ')){const tst=line2?line2+' '+w:w;if(ctx.measureText(tst).width>dw&&line2){text(line2,dx+dw/2,yy,size,col,'center',FONT,'700');line2=w;yy+=size+8;}else line2=tst;}ctx.restore();text(line2,dx+dw/2,yy,size,col,'center',FONT,'700');return yy;};
 let y=wrap(have?c.desc:'You haven\'t found this charm yet.',370,18,'#dde4f4');
 y=wrap((have?'Earned: ':'How to get it: ')+chReqText(c),y+40,14,have?'#7a84a0':'#ffd28a');
 text(on?'EQUIPPED':have?'['+keyName('confirm')+'] Equip':'',dx+dw/2,H-120,18,on?'#7aff9a':'#fff','center',FONT,'900');
 if(B.warn)text(B.warn.msg,dx+dw/2,H-150,16,'#ff7a7a','center',FONT,'900');
 // close
 text(keyName('back')+' to stand up',W-90,H-40,14,'#7a84a0','right',FONT,'700');const cl={x:W-76,y:24,w:46,h:46};B.hits.push(Object.assign({close:true},cl));text('✕',cl.x+23,cl.y+24,26,'#9aa4c0','center',FONT,'900');
 ctx.restore();}
// Settings → Gameplay
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={on:'On',off:'Off'};
  const cyc=()=>{s.charms=(s.charms||'on')==='on'?'off':'on';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Charms',label:'Charms: '+N[s.charms||'on'],value:N[s.charms||'on'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Charms']='On: Charm Benches at home; equip charms you win from bosses and rank challenges. Off: no charms (none of their effects).';
  return out;};}
