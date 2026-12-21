// The Hollow Choir. Session data stays outside story entities and campaign checkpoints.
const Hollow=(()=>{
const amber='#ffd56b',bone='#e6dfcc',red='#ff6677',ice='#88dfdb',rift=4150;
const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const label=(s,x,y,z=18,c=bone,align='left',max=1150)=>inkLabel(s,x,y,z,c,align,750,max);
const kit=['Arc cutter','Coil pistol','Phase lance'];
const upgrades=[
 ['Capacitor','Weapon damage +1'],['Field dressing','Recover 3 HP'],['Spare heart','Max HP +2, restore 2'],
 ['Quickloader','Faster attacks'],['Afterimage','Longer invulnerability'],['Cold optics','Wider torch stun'],
 ['Slipstream','Shorter dash cooldown'],['Emergency cell','One pit rescue'],['Deflector','Wider parry window'],
 ['Salvage','Recover 1 HP after each room'],['Overclock','Extra midair jump'],
 ['Razor wake','Dash through enemies to cut them'],['Hot filament','Torch ignites enemies over time'],
 ['Spare coil','Fire a second aimed projectile'],['Resonance','Parry releases a damaging pulse'],
 ['Heat sink','Burning targets take double damage'],['Kinetic cell','A hit with Razor wake resets dash'],
 ['Dark bargain','Lose 1 max HP for +2 damage'],['Black mirror','Aim reflected shots at foes for 12 damage'],
 ['Scavenger','Kills recharge torch and dash'],
 ['Barbed lens','Hits briefly stun non-boss enemies'],['Redline','Double damage at one HP'],
 ['Second wind','Deflect a shot to heal 1 HP'],['Ball lightning','Air attacks release seeking bolts'],
 ['Pale wax','Double the torch battery'],['Debt collector','Boss kills grant a pit rescue'],
 ['Wire tap','Cutting an enemy restores light'],['False floor','Longer fuse on crumbling tiles'],
 ['Quiet feet','Lower the waterline'],['Saw teeth','Every third hit deals extra damage']
];
const lore=[
 'My sleeve is wet. Where did the street go?',
 'That drip. Three drops, then a pause. I heard it upstairs.',
 'I scratched a Y in that door. How is it already here?',
 'The rooms move. The voices don’t.',
 'Something behind that mask knows my name.',
 'One voice gone. Two more and I can sing it backwards.',
 'There are footprints on the ceiling. They match my shoes.',
 'I found my own jacket. The pockets were full of teeth.',
 'That light hurts them. Good.',
 'Two voices. I can hear the rain outside.',
 'Three voices open the way back. The far door just feeds it.'
];
let roomX=636,roomDir=1,roomStep=0,page=0,screen=0,run=null,remote=false,previous,scene=0,sel=0,netTick=0,inputs={},soundTick=0,cam=0,camY=0,fx=[],buffers={};
function sound(name,pitch=0,volume=.25,music=false){
 const ac=AU.c;if(!ac||!LB_AUDIO[name])return;
 if(!buffers[name]){
  const [hz,data]=LB_AUDIO[name],raw=atob(data),b=ac.createBuffer(1,raw.length>>1,hz),v=b.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=((raw.charCodeAt(i*2)|raw.charCodeAt(i*2+1)<<8)<<16>>16)/32768;
  buffers[name]=b;
 }
 const node=ac.createBufferSource(),g=ac.createGain();node.buffer=buffers[name];node.playbackRate.value=2**(pitch/12);
 g.gain.value=volume;node.connect(g);g.connect(music?AU.musG:AU.sfxG);
 fx=fx.filter(v=>!v.done);if(fx.length>22)return;
 node.onended=()=>node.done=true;node.start();fx.push(node);
}
function score(){
 if(run.mode==='refuge'){const t=soundTick++;if(t%320===0)sound('choir',[-7,-5,-12,-9][Math.floor(t/320)%4],.16,true);if(t%430===0)sound('bow',-8,.14,true);return}
 const [base,bpm,notes,beats]=H_PARTS[(run.floor-1)%10],tick=soundTick++,step=Math.round(900/bpm);
 if(tick%step)return;
 const n=Math.floor(tick/step)%63,k=beats.indexOf(n%32);
 if(n===0||n===32)sound('hull',base-4,.37,true);
 if(n%8===0)sound('heart',-4,.3,true);
 if(n%16===6)sound('bow',base-6,.16,true);
 if(k>=0)sound('choir',base+notes[k]+(n>=32?-6:0),.32,true);
 if(n===25)sound('breath',-5,.18,true);
}
function memo(){return G.save.hollow||(G.save.hollow={best:0,runs:0,free:false})}
function book(){
 const m=memo();
 for(const k of ['seen','kills','found','bosses','notes','relics'])m[k]||={};
 for(const k of ['shards','clears','deaths','longest','victories','attempts'])m[k]||=0;
 return m;
}
function rng(){run.seed=(1664525*run.seed+1013904223)>>>0;return run.seed/4294967296}
const pick=a=>a[Math.floor(rng()*a.length)];
function actor(slot){
 return {slot,x:164,y:502,vx:0,vy:0,face:1,hp:6,max:6,inv:0,parry:0,pc:0,cd:0,atk:0,air:1,dash:0,dc:0,feet:0,on:0,torch:90,flash:0,prev:0};
}
function floor(){
 const r=run,n=r.floor,boss=n%5===0,count=boss?6:10+Math.min(12,n)+Math.floor(rng()*4);
 r.boss=boss;r.t=0;r.pads=[{x:160,y:502,w:300,type:'base'}];r.en=[];r.shots=[];r.back=false;r.note=0;r.beat=0;r.haze=pick(['#182c30','#281e34','#301d24','#162735']);
 r.rule=boss?'Vigil':pick(['Rising water','Blackout','Thin ice','Crosswind','Blood moon']);
 const slots=[0,...(coopHosting()?COOP.players.map(p=>p.slot):[])];
 r.party=slots.map(slot=>{
  const p=r.party.find(p=>p.slot===slot)||actor(slot);
  return {...actor(slot),hp:Math.min(p.max,Math.max(1,p.hp)+(r.mods[9]||0)),max:p.max};
 });
 for(let i=1;i<=count;i++){
  const prev=r.pads[i-1],end=i===count;
  const type=end||boss?'stone':pick(['slide','crack','pulse','stone',r.rule==='Thin ice'?'crack':'slide']);
  const rise=(i-1)%6<4;
  const y=boss?502:prev.y+(rise?-pick([109,126,143]):pick([87,111,145]));
  const w=end?265:boss?158:Math.floor(69+rng()*51)-Math.min(17,n);
  const x=prev.x+(prev.w+w)/2+(boss?42:105+rng()*41+Math.min(20,n));
  r.pads.push({x,y,w,type,phase:Math.floor(rng()*150),broken:0});
  if(!end&&!boss&&(i%2===1||rng()<.23)){
   const ax=pick(['x','o','s','d','q']),hp=3+Math.floor(n/3)+(ax==='q'?2:0);
   r.en.push({ax,x,y:y-29,home:x,base:y-29,hp,max:hp,cd:42+Math.floor(rng()*57),warn:0,stun:0,phase:i,flash:0});
  }
 }
 r.end=r.pads[count].x;
 if(boss){
  const id=(n/5-1)%5,hp=(38+Math.floor(n*1.85))*(1+.55*(slots.length-1));
  r.en.push({boss:true,ax:['d','q','s','x','o'][id],name:['The Witness','Mother of Teeth','The Empty Vestment','Bell Head','The Last Light'][id],
   x:r.end-230,y:374,base:370,home:r.end-265,hp,max:hp,cd:64,warn:0,stun:0,phase:0,flash:0});
 }
 r.mode=n===1?'fall':'room';cam=camY=0;scene=0;sel=0;
 const m=book();m.best=Math.max(m.best,n);m.notes[Math.min(n-1,lore.length-1)]=1;
 if(n===1){m.runs++;if(m.relics[0])for(const p of r.party)p.hp=p.max=7;if(m.relics[1])r.mods[6]++;if(m.relics[2])r.mods[7]++}
 saveGame();
}
function start(){
 for(const node of fx)try{node.stop()}catch{}fx=[];
 previous=G.state;remote=false;inputs={};sel=scene=soundTick=0;AU.stop();
 const m=book();m.fit=true;screen=page=0;roomX=636;
 run={seed:Math.floor(Math.random()*4294967296),floor:1,party:[],mods:Array(upgrades.length).fill(0),bells:0,gun:0,mode:'refuge',t:0};
 G.state='hollow';saveGame();sound('hull',-9,.5,true);
}
function leave(){
 if(!remote)saveGame();
 if(!remote&&coopHosting())coopBroadcast({t:'hollowEnd'});
 for(const n of fx)try{n.stop()}catch{}fx=[];
 run=null;remote=false;G.state=previous||'hub';if(G.hub)G.hub.vx=0;AU.play('s_calm');
}
function choices(){
 book().clears++;saveGame();const bag=upgrades.map((_,i)=>i).filter(i=>i===1||run.mods[i]<([9,10,13,15,16,18,19,20,21,22,23,24,25,26,28].includes(i)?1:4));
 if(bag.length<3)bag.push(0,2,7);
 run.offer=[];while(run.offer.length<3)run.offer.push(bag.splice(Math.floor(rng()*bag.length),1)[0]);
 run.mode='upgrade';sel=0;sound('choir',-1,.45,true);
}
function prize(i){
 book().found[i]=1;run.mods[i]++;if(i===17)run.mods[0]+=2;
 for(const p of run.party){
  if(i===2)p.max+=2;
  if(i===17)p.max=Math.max(1,p.max-1);
  p.hp=Math.min(p.max,p.hp+(i===1?3:i===2?2:0));
 }
 run.floor++;floor();
}
function px(t,n){return t.x+(t.type==='slide'?Math.sin((n+t.phase)*.041)*32:0)}
function hot(t,n){return t.type==='pulse'&&(n+t.phase)%113<37}
function hit(p,d){
 if(p.inv>0||p.dash||p.hp<=0)return;
 p.hurt=10;p.hp=Math.max(0,p.hp-d);p.inv=49+run.mods[4]*10;sound('heart',2,.6);
}
function harm(e,d){
 if(e.hp<=0)return;run.combo=(run.combo||0)+1;
 if(run.mods[29]&&run.combo%3===0)d+=run.mods[29]*3;
 if(run.mods[21]&&run.party.some(p=>p.hp===1))d*=2;
 if(run.mods[20]&&!e.boss)e.stun=Math.max(e.stun,9);
 if(e.burn&&run.mods[15])d*=2;e.hp=Math.max(0,e.hp-d);e.flash=7;
 if(!e.hp){const m=book();m.seen[e.ax]=1;m.shards+=e.boss?8:1;m.kills[e.ax]=(m.kills[e.ax]||0)+1;
 if(e.boss){m.bosses[e.name]=(m.bosses[e.name]||0)+1;if(run.mods[25])run.mods[7]++}
 if(run.mods[19])for(const p of run.party){p.torch=Math.min(100,p.torch+38);p.dc=0}sound('cry',e.boss?-12:-6,.25);if(e.boss){run.bells++;run.shots=[];run.note=150}}
}
function shot(x,y,angle,speed,good=false,dmg=1){
 run.shots.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:good?45:165,good,dmg});
}
function move(p,keys){
 if(p.hp<=0)return;
 const r=run,m=r.mods,n=r.t,edge=keys&~p.prev;p.prev=keys;
 for(const key of ['inv','dc','dash','cd','atk','follow','cancel','chain','hurt','parry','pc','flash'])if(p[key]>0)p[key]--;
 const dir=+(!!(keys&2))-+(!!(keys&1));
 if(dir&&!p.dash&&!p.swing&&!p.charge&&p.on>=0)p.face=dir;
 if(edge&4&&p.follow&&p.on>=0){p.swing=null;p.chain=45;p.follow=0;p.buf=0}
 if(edge&8&&p.cancel){p.swing=null;p.cancel=0}
 if(p.charge&&p.on<0)p.charge=0;
 if((edge&4)&&(p.on>=0||p.air>0)){if(p.on<0){p.air--;p.second=n}else{p.launch=n;p.second=-99}p.on=-1;p.vy=-13.3;sound('click',4,.13)}
 if((edge&8)&&!p.dc&&!p.swing){p.dash=8;p.dc=47-m[6]*6;sound('bolt',5,.15)}
 if((edge&32)&&!p.pc&&!p.swing){p.parry=9+m[8]*2;p.pc=32;sound('click',-4,.22)}
 if(keys&64&&p.torch>=1){p.flash=2;p.torch-=m[24]?.5:1}else p.torch=Math.min(100,p.torch+.32);
 const pad=r.pads[p.on];
 if(pad){
  p.x+=px(pad,n)-px(pad,n-1);
  if(hot(pad,n))hit(p,2);
  if(pad.type==='crack'&&!pad.broken)pad.broken=n+22+6*m[27];
 }
 const speed=p.charge?0:p.swing&&pad?(['jab1','jab2'].includes(p.swing.id)?(dir===p.face?4.6:3.1):0):6.5;
 p.vx=p.dash?p.face*14:p.vx+clamp(dir*speed-p.vx,-1.45,1.45);
 const old=p.y;
 const dx=p.vx+(r.rule==='Crosswind'&&!pad?Math.sin(n/68)*1.25:0);
 p.feet+=Math.abs(p.vx);p.vy=p.dash?0:Math.min(18,p.vy+.77);
 // Resolve both axes in short steps so a dash cannot skip an edge.
 const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(p.vy),1)/3);
 let sx=dx/steps,sy=p.vy/steps;p.on=-1;
 for(let j=0;j<steps;j++){
  let x=clamp(p.x+sx,24,r.end+106);
  for(const t of r.pads){
   if(t.broken&&n>=t.broken){if(n>t.broken+145)t.broken=0;else continue}
   if(p.y<=t.y||p.y-60>=t.y+57)continue;
   const mid=px(t,n),limit=t.w/2+9;
   if(Math.abs(x-mid)<limit){
    x=mid+(p.x<mid?-limit:limit);sx=p.vx=p.dash=0;
   }
  }
  p.x=x;let y=p.y+sy;p.on=-1;
  for(let i=0;i<r.pads.length;i++){
   const t=r.pads[i];
   if(t.broken&&n>=t.broken||Math.abs(x-px(t,n))>=t.w/2+9)continue;
   if(p.y<=t.y&&y>=t.y&&sy>=0){
    y=t.y;p.on=i;sy=p.vy=0;p.air=1+m[10];break;
   }
   if(sy<0&&p.y-60>=t.y+57&&y-60<=t.y+57){
    y=t.y+117;sy=p.vy=0;break;
   }
  }
  p.y=y;
 }
 if(p.on>=0){p.lastY=p.y;p.launch=p.second=-99}
 if(p.y>(p.lastY??502)+350||p.y>710||(r.rule==='Rising water'&&p.y>Math.max(554,690-n*(m[28]?.032:.055)))){
  if(m[7]>0){m[7]--;const t=r.pads.filter(t=>t.x<=p.x&&!t.broken).pop()||r.pads[0];p.x=px(t,n);p.y=t.y-5;p.lastY=t.y;p.vy=p.vx=0;p.inv=70}
  else p.hp=0;
 }
 if(p.on>=0&&!pad){p.touch=n;p.speed=Math.max(5,p.y-old);p.chain=0;if(p.swing&&PM[p.swing.id].air){p.swing=null;p.lag=5}}
 fight(p,keys,edge,dir);
}
// Read the same move definitions as Player. Store only serializable combat state.
function fight(p,keys,edge,dir){
 const m=run.mods,gun=run.gun,ground=p.on>=0;
 if(edge&16)p.buf=8;
 else if(p.buf)p.buf--;
 p.held=keys&16?(p.held||0)+1:0;
 if(p.lag){p.lag--;return}
 function startMove(id,charge=0){
  p.swing={id,t:0,charge,seen:[],launch:id==='jab2'&&!!(keys&128)};
  p.buf=p.dash=p.charge=0;
 }
 const old=p.swing,move=old&&PM[old.id];
 if(p.charge){
  if(!(keys&16)||++p.charge>60)startMove(keys&128?'ustrong':'fstrong',p.charge);
  else return;
 }else if(ground&&old?.id==='jab1'&&old.t>=6&&p.held>=12){
  p.swing=null;p.charge=1;return;
 }else if(p.buf&&!p.parry&&(!old||ground&&move.next&&old.t>=move.cancel)){
  startMove(old?move.next:ground?p.dash?'dashatk':keys&128?'utilt':keys&256?'dtilt':'jab1':
   keys&128?'uair':keys&256?'dair':dir===-p.face?'bair':dir?'fair':'nair');
 }
 const a=p.swing;if(!a)return;
 const def=PM[a.id],t=++a.t;
 if(def.vx&&def.vx[0]===t&&!(dir&&['jab1','jab2'].includes(a.id)))p.vx=p.face*def.vx[1]*(1+a.charge/80);
 if(t===def.slash?.[0])SFX.slash();
 if(t>=def.hit[0]&&t<=def.hit[1]){
  if(t===def.hit[0]){
   if(m[26])p.torch=Math.min(100,p.torch+6);
   if(gun===1||m[23]&&!ground){
    const target=run.en.filter(e=>e.hp>0&&(e.x-p.x)*p.face>0).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    shot(p.x,p.y-35,target?Math.atan2(target.y-p.y+35,target.x-p.x):p.face>0?0:Math.PI,13,true,2+m[0]);
    if(m[13]){const b=run.shots.at(-1);run.shots.push({...b,x:b.x-b.vx*2,y:b.y-b.vy*2+6})}
    sound('bolt',-4,.23);
   }
  }
  const [ox,oy,w,h]=a.launch?[-6,-79,104,75]:def.box;
  const width=w+(gun===2&&!def.pogo?69:0),left=p.x+(p.face>0?ox:-ox-width),top=p.y+oy;
  run.en.forEach((e,i)=>{
   if(!e.hp||a.seen.includes(i))return;
   const rad=e.boss?51:23;
   if(e.x+rad<left||e.x-rad>left+width||e.y+rad<top||e.y-rad>top+h)return;
   a.seen.push(i);
   const slam=a.id==='dair'&&p.chain>0,launch=a.launch||a.id==='utilt';
   harm(e,def.dmg+(gun===1?0:gun===2?2:1)+m[0]+(a.charge>40?2:0)+(slam?2:0));
   if(!e.boss){
    e.stun=Math.max(e.stun,launch?19:def.heavy?13:6);
    e.push=(e.x<p.x?-1:1)*(launch?1:def.kb*.57);e.lift=launch?-11:slam?13:-2;
   }
   if(launch)p.follow=15;
   if(def.air&&p.chain){p.chain=0;p.cancel=12;p.dc=0}
   if(def.pogo&&!a.pogo){p.vy=-12.5;p.air=1+m[10];p.dc=0;a.pogo=true}
   run.stop=Math.max(run.stop||0,slam||def.heavy?6:2);sound('click',def.heavy?-9:-3,.42);
  });
 }
 if(t>=Math.max(def.hit[1]+2,def.dur-2*m[3]+(gun===2?3:0)))p.swing=null;
}

function monsters(){
 const r=run,n=r.t,m=r.mods,living=r.party.filter(p=>p.hp>0);
 if(!living.length)return;
 for(const e of r.en){
  if(e.hp<=0)continue;
  if(e.push||e.lift){
   e.x=clamp(e.x+e.push,24,r.end+80);e.y=clamp(e.y+e.lift,e.base-158,e.base+54);
   e.lift*=.87;e.push*=.81;
   if(Math.abs(e.lift)+Math.abs(e.push)<.2)e.lift=e.push=0;
  }
  if(e.flash)e.flash--;if(e.stun)e.stun--;
  if(e.burn>0&&--e.burn%24===0){harm(e,m[12]);if(!e.hp)continue}
  const dist=p=>Math.hypot(p.x-e.x,p.y-35-e.y);
  const p=living.reduce((a,b)=>dist(a)<dist(b)?a:b);
  if(dist(p)<680)book().seen[e.ax]=1;
  if(dist(p)>690&&!r.back)continue;
  for(const h of living){
   if(h.dash&&m[11]&&dist(h)<67&&e.cut!==n+h.dash){
    e.cut=n+h.dash;harm(e,2+m[11]*2);if(m[16])h.dc=0;
   }
   if(h.flash&&dist(h)<228+m[5]*45&&(e.x-h.x)*h.face>0){
    if(!e.boss&&(!e.fear||n>=e.fear)){e.stun=27+m[5]*4;e.fear=n+120;sound('cry',2,.14)}
    if(m[12])e.burn=58;
   }
  }
  if(!e.hp||e.stun)continue;
  const fast=e.boss&&e.hp<e.max*.5,cycle=Math.min(23,r.floor);
  const a=Math.atan2(p.y-35-e.y,p.x-e.x);
  if(e.lunge>0){e.lunge--;e.x+=Math.cos(e.aim)*11;e.y+=Math.sin(e.aim)*11}
  else if(e.warn>0){
   if(--e.warn===0){
    const fan=e.boss?(fast?4:2):e.ax==='d'&&r.floor>=4?1:0;
    if(e.ax==='q'||e.ax==='x'||e.ax==='s'){e.lunge=e.boss?25:16;sound('cry',e.ax==='s'?-7:1,.18)}
    if(e.boss||!e.lunge){
     const count=e.boss&&e.ax==='o'?12:fan*2+1;
     for(let i=0;i<count;i++)shot(e.x,e.y,e.aim+(count===12?i*TAU/count:(i-fan)*.23),4.4+cycle*.12,false,e.boss?2:1);
     sound('bolt',-10,.18);
    }
    e.cd=(e.boss?57:85)-cycle-(fast?14:0);
   }
  }else{
   if(e.boss){
    e.phase+=.021;e.x+=clamp(p.x+Math.cos(e.phase)*205-e.x,-3.7,3.7);
    e.y+=(398+Math.sin(e.phase*2)*74-e.y)*.065;
   }else if(e.ax==='s'||e.ax==='o'||r.back){
    const speed=(e.ax==='s'?2.1:1.15)+cycle*.057;e.x+=Math.cos(a)*speed;e.y+=Math.sin(a)*speed;
   }else{
    e.x+=(e.home+Math.sin(n*.045+e.phase)*46-e.x)*.11;
    e.y+=(e.base+Math.cos(n*.055)*((e.ax==='d')?55:9)-e.y)*.09;
   }
   if(--e.cd<=0&&dist(p)<(e.boss||e.ax==='d'||e.ax==='o'?646:267)){
    e.warn=Math.max(13,32-Math.floor(cycle*.62)-(fast?4:0));e.aim=a;sound('breath',e.boss?-8:1,.24);
   }
  }
  e.x=clamp(e.x,25,r.end+95);e.y=clamp(e.y,Math.min(e.base-200,p.y-212),569);
  for(const h of living)if(dist(h)<(e.boss?61:32)){
   if(h.parry){harm(e,4+m[14]*2);e.stun=e.boss?14:37;e.lunge=0;h.inv=19;sound('click',5,.33)}
   else hit(h,e.boss||r.rule==='Blood moon'?2:1);
  }
 }
 for(const b of r.shots){
  b.x+=b.vx;b.y+=b.vy;b.life--;
  if(b.good){
   const e=r.en.find(e=>e.hp>0&&Math.hypot(e.x-b.x,e.y-b.y)<(e.boss?57:27));
   if(e){harm(e,b.dmg);b.life=0}
  }else for(const p of living){
   if(Math.hypot(p.x-b.x,p.y-33-b.y)>29)continue;
   if(p.parry){
    if(m[22])p.hp=Math.min(p.hp+1,p.max);b.good=true;b.life=70;b.dmg=m[18]?12:6;b.vx*=-1.65;b.vy*=-1.65;
    const e=r.en.filter(e=>e.hp>0).sort((u,v)=>Math.abs(u.x-p.x)-Math.abs(v.x-p.x))[0];
    if(m[18]&&e){const ang=Math.atan2(e.y-b.y,e.x-b.x);b.vx=13*Math.cos(ang);b.vy=13*Math.sin(ang)}
    if(m[14])for(const q of r.en)if(Math.abs(q.x-p.x)<240)harm(q,4*m[14]);
    sound('click',6,.43);
   }else{hit(p,b.dmg);b.life=0}
   break;
  }
 }
 r.shots=r.shots.filter(b=>b.life>0);
}
function controls(){return ['left','right','jump','dash','attack','parry','tool','up','down'].reduce((v,k,i)=>v|(down(k)?1<<i:0),0)}
function hostStep(){
 const r=run;
 if(r.mode==='refuge'){refugeStep();return}
 if(pressed('pause')&&r.mode==='room'){r.mode='pause';sel=0;return}
 if(r.mode==='fall'){if(++r.t>257||pressed('confirm')){r.t=0;r.mode='room'}return}
 if(r.mode!=='room'){
  const count=r.mode==='upgrade'?3:r.mode==='loadout'?1+(memo().best>=3)+(memo().best>=5):2;
  const click=Input.click;
  let choose=false;
  if(click?.fresh){
   click.fresh=false;
   const cards=r.mode==='upgrade'||r.mode==='loadout';
   const i=cards?Math.floor((click.x-103)/365):Math.floor((click.y-300)/89);
   if(i>=0&&i<count&&(cards?click.y>=203&&click.y<=583&&click.x-103-i*365<344:click.x>=154&&click.x<=1116&&click.y-300-i*89<72)){sel=i;choose=true}
  }
  if(pressed('up')||pressed('left'))sel=(sel+count-1)%count;
  if(pressed('down')||pressed('right'))sel=(sel+1)%count;
  if(pressed('back')||pressed('pause')){if(r.mode==='pause')r.mode='room';else if(r.mode==='upgrade')return;else{const old=previous;start();previous=old}return}
  if(choose||pressed('confirm')||pressed('jump')){
   if(r.mode==='upgrade')prize(r.offer[sel]);
   else if(r.mode==='loadout'){r.gun=sel;floor()}
   else if(sel){const old=previous;start();previous=old}
   else if(r.mode==='pause')r.mode='room';
   else{const old=previous;start();previous=old;run.mode='loadout'}
  }
  return;
 }
 if(r.stop>0){r.stop--;return}
 r.t++;if(r.note>0)r.note--;
 for(const p of r.party)move(p,p.slot?(inputs[p.slot]?.keys||0):controls());
 monsters();
 const alive=r.party.filter(p=>p.hp>0);
 if(!alive.length){r.mode='dead';book().deaths++;saveGame();sel=0;sound('cry',-11,.38);return}
 if(r.back){
  if(r.t-r.reversal>365){r.mode='dead';book().deaths++;saveGame();sel=0;return}
  if(alive.some(p=>p.x<210&&p.parry)){r.mode='free';memo().free=true;book().victories++;saveGame();sel=0;sound('choir',4,.5,true)}
  return;
 }
 if(!r.en.some(e=>e.hp>0)&&alive.some(p=>p.x>=r.end-45&&p.on===r.pads.length-1)){
  if(r.boss&&r.bells>=3&&alive.some(p=>p.x>=r.end-45&&(p.prev&256))){
   r.back=true;r.reversal=r.t;r.shots=[];sound('hull',-9,.46,true);
  }else if(alive.some(p=>p.x>=r.end-45&&(p.prev&128)))choices();
 }
 
}
function step(){
 const r=run;scene++;score();
 if(remote){
  if(!coopGuest()||++netTick>300){leave();return}
  if(pressed('back')&&!down('dash')){coopToHost({t:'hollowOut'});leave();return}
  const keys=controls();if(keys!==inputs.last||scene%5===0){coopToHost({t:'hollowKeys',keys});inputs.last=keys}
  return;
 }
 hostStep();
 if(!run)return;
 if(run.back&&run.mode==='room'&&(run.t-run.reversal)%28===0){
  const target=run.party.find(p=>p.hp>0);if(target)shot(target.x-360,target.y-30,0,7);
 }
 if(coopHosting()){
  run.party=run.party.filter(p=>!p.slot||COOP.players.some(q=>q.slot===p.slot)&&!inputs[p.slot]?.left);
  if(scene%3===0){
   const frame={t:'hollowFrame',r:{...run,library:run.mode==='refuge'||run.mode==='loadout'?book():null},sel,roomX,roomDir,screen,page,roomStep};
   for(const cp of COOP.players)if(!inputs[cp.slot]?.left)coopSend(cp.conn,frame);
  }
 }
}

const stations=['Run stats','Enemies','Forge','Start run','Upgrades','Recordings','Outfit'];
const foeNames={x:'Rattlejaw',q:'Tooth spider',d:'Sentry eye',o:'Drowned wisp',s:'The shroud'};
const hints={x:'Dash past the snap. Strike from behind.',q:'It springs along its red line.',d:'Turn the shots back with parry.',o:'Cold light. Never stand still.',s:'Hold the torch toward its face.'};
const relics=[['Stitched lining',32,'Start with one extra heart'],['Carbon soles',68,'Start with Slipstream'],['Return cell',115,'Start with one pit rescue']];
function station(){return Math.round((roomX-100)/180)}
function refugeStep(){
 const m=book();
 if(screen){
  if(pressed('back')||pressed('pause')){screen=0;return}
  if(pressed('right')||pressed('down'))page=(page+1)%pages();
  if(pressed('left')||pressed('up'))page=(page+pages()-1)%pages();
  if(pressed('confirm')||pressed('jump')){
   if(screen===3){
    const item=relics[page];if(!m.relics[page]&&m.shards>=item[1]){m.relics[page]=1;m.shards-=item[1];saveGame();sound('choir',1,.25,true)}
   }else if(screen===7){
    const key=wdKey('yellow'),outfits=G.save.wardrobe||={},w=outfits[key]||={};
    if(w.style==='loopfit')w.style=m.former||null;else{m.former=w.style||null;w.style='loopfit'}saveGame();
   }else screen=0;
  }
  return;
 }
 if(pressed('back')||pressed('pause')){leave();return}
 const v=+down('right')-+down('left');if(v){roomDir=v;roomStep+=5}
 roomX=clamp(roomX+v*5,62,1220);
 if(pressed('up')||pressed('confirm')){
  const i=station();sound('click',-4,.2);
  if(i===3){run.mode='loadout';sel=0}else{screen=i+1;page=0}
 }
}
function pages(){return [1,2,6,3,1,6,lore.length,1][screen]||1}
function glow(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,g);
}
function light(x,y,c){
 stroke('#060c11',3);line(x,0,x,y);
 box(x-11,y,22,33,'#081319');box(x-6,y+5,12,21,c);box(x-8,y+16,16,3,'#312830');
 glow(x,y+16,115,c+'48');
}
function arch(x,y,w,h,color){
 const top=y-h+w/2;box(x-w/2,top,w,y-top,color);ascDisc(x,top,w/2,color);
}
function vault(offset,calm){
 const n=scene,wall=ctx.createLinearGradient(0,0,0,H);wall.addColorStop(0,'#030609');wall.addColorStop(.56,calm?'#23353a':run.haze||'#23323c');wall.addColorStop(1,'#030609');box(0,0,W,H,wall);
 for(let i=-1;i<9;i++){
  const x=i*183-offset*.22%183;arch(x,643,164,570,'#0c141c');arch(x,643,143,555,'#060c12');
  for(let k=0;k<11;k++){box(x+73,148+k*42,36,39,k%2?'#16242a':'#111d23');box(x+73,148+k*42,3,39,'#2b3b40')}
  for(let k=0;k<7;k++)box(x-61+k*18,192,3,395,'#111f25');
  if(i%2===0)light(x,150+29*Math.cos(i*11),calm?'#ffc687':'#91cfc6');
 }
 for(let i=0;i<100;i++){
  const x=(i*193+W*8-offset*.6)%W,y=(i*i*51+n*(i%3+1))%670;
  box(x,y,1,i%2?8:2,'#a5e3ee49');
 }
 for(let i=0;i<14;i++)glow((i*193+Math.sin(n*.007+i)*78-offset*.13+W*4)%W,530+Math.cos(n*.009+i)*45,168,'#78c2c512');
}
function outfit(r,f,p={}){
 const s=r.hr/10.5,[x,y]=r.neck,[hx,hy]=r.hip;
 const segment=(a,b,col,w)=>{stroke(col,w*s);line(a[0],a[1],b[0],b[1])};
 const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
 ctx.save();
 for(const [k,c] of [[r.kB,'#485268'],[r.kF,'#697990']]){
  if(!k)continue;
  const knee=k.slice(0,2),foot=k.slice(2,4);
  segment(r.hip,knee,c,7);segment(knee,foot,c,7);
  segment(mix(knee,foot,.84),[foot[0]+f*3*s,foot[1]],'#0c0d15',6.5);
 }
 segment(r.neck,r.hip,'#2f9e6b',9);
 const length=Math.hypot(hx-x,hy-y)||1,dx=(hy-y)/length*4*s,dy=(x-hx)/length*4*s;
 const [cx,cy]=mix(r.neck,r.hip,.47);
 segment([cx-dx,cy-dy],[cx+dx,cy+dy],'#f4f0ea',2.6);
 for(const a of [r.eB,r.eF])if(a)segment(r.sh||r.neck,mix(r.sh||r.neck,a,.5),'#2f9e6b',6.7);
 const v=Math.min(1,Math.abs(p.vx||0)/7),rise=clamp((p.vy||0)*.68,-8,9);
 const tail=[x-f*s*(17+9*v),y+s*(11-12*v-rise+2*Math.sin((run?scene:G.t)*.19))];
 const knot=[x-f*13*s,y+s*(3-4*v-rise*.35)];
 segment(r.neck,knot,'#c95929',5);segment(knot,tail,'#f0883e',4.4);
 segment([x-5*s,y],[x+5*s,y+1*s],'#f0883e',5.7);
 ctx.restore();
}
function hero(p,scale=1){
 const a=p.swing,def=a&&PM[a.id],tick=run?.t||0;
 const actor={ch:'yellow',vx:p.vx,vy:p.vy,ground:p.on>=0,atk:a&&{...a,m:def},chargeT:p.charge,
  hurtT:p.hurt,parryT:p.parry,dashT:p.dash,__weight:{time:tick,distance:p.feet,touch:p.touch??-99,stop:-99,speed:p.speed||0,launch:p.launch??-99,second:p.second??-99}};
 const base=a?weightKeys(a.t,def.keys.map(([t,id])=>[t,POSE[id]||WEIGHT.brace])):p.parry?WEIGHT.brace:WEIGHT.rest;
 let pose=weightFrame(actor,base);
 if(a&&actor.ground&&['jab1','jab2'].includes(a.id)){
  const legs=lerpPose(pose,weightStride(p.feet),clamp(Math.abs(p.vx)/3,0,1));
  pose={...pose,fF:legs.fF,fB:legs.fB};
 }
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
 const r=drawStick({pose,x:0,y:0,color:p.slot?['',ice,'#ff9281','#d7afff'][p.slot]||ice:'#f7d21a',outline:'#080b10',outlineW:3,facing:p.face,jitter:.2,armDepth:!!a});
 outfit(r,p.face,p);
 if(a||p.flash){
  const hand=a?.id==='jab2'?r.eB.slice(2,4):r.hand;
  const [x,y]=hand,f=p.face;
  if(a&&def.slash){
   const [at,radius,from,to,oy,th]=def.slash,life=1-(a.t-at)/10;
   if(life>0&&life<=1){
    ctx.save();ctx.scale(f,1);
    drawSlashArc(8,oy-62,radius+(run.gun===2?46:0),from,lerp(from,to,Math.min(1,(1-life)*2.2)),(th||26)*(.5+life*.5),ice,Math.min(1,life*1.8));
    ctx.restore();
   }
  }
  if(run.gun||p.flash){stroke(ice,4);line(x,y,x+f*(run.gun===2?65:15),y-3)}
  if(p.flash)ascPoly('#d1fff52c',[x,y],[x+f*260,y-94],[x+f*260,y+84]);
 }
 if(p.parry){stroke(ice,3);ctx.beginPath();ctx.arc(0,-34,48,0,TAU);ctx.stroke()}
 ctx.restore();
}
function foe(e,scale,p){
 ctx.save();ctx.translate(e.x,e.y);ctx.scale(scale,scale);
 lbSprite({x:0,y:5,ax:e.ax,ph:e.phase||0,ch:!!e.warn,cy:e.warn?1:0,bx:0,by:5,r:0,sp:1},scene/60,e.stun>0,(p.x-e.x)/scale,(p.y-e.y-33)/scale);
 ctx.restore();
}
function refuge(){
 const m=remote&&run.library||book(),idx=station();
 vault(0,true);
 box(0,541,W,179,'#091318');
 for(let i=0;i<32;i++){box(i*41,541,39,18,'#465354');box(i*41,542,37,2,'#a1a59a')}
 for(let i=0;i<125;i++)box((i*119+Math.sin(scene*.036+i)*9)%W,565+i*41%147,11+i%47,2,'#70adbd27');
 for(let i=0;i<7;i++){
  const x=100+i*180,on=idx===i,c=on?amber:ice;
  glow(x,454,on?149:95,on?'#ffbe6739':'#7ab8df19');
  if(i===3){arch(x,541,123,226,'#344148');arch(x,541,99,213,'#010204');
   for(let j=0;j<34;j++)box(x-43+j*29%84,538-(j*j+scene*.4)%156,5,5,'#b3fcff3a');
   stroke(c,2);line(x,352,x,521);ascDisc(x,422,13,'#020507');ascDisc(x,422,4,c);
  }else{
   box(x-55,462,110,79,'#121618');box(x-60,453,120,10,'#635039');box(x-60,453,117,2,c);
   if(i===0)for(let j=0;j<7;j++)box(x-42+j*12,408+j%3*4,10,45-j%3*4,j%2?'#88544c':'#997e55');
   if(i===1){arch(x,452,69,90,'#46777855');foe({x,y:414,ax:'d'},2.5,{x:roomX,y:518})}
   if(i===2){box(x-38,426,76,26,'#4a3632');box(x-27,432,54,17,'#f0823b');glow(x,437,65,'#ff692584');stroke('#b1a186',7);line(x-20,416,x+11,384);stroke('#887869',14);line(x,375,x+24,395)}
   if(i===4)for(let k=0;k<3;k++){stroke(k===0||m.best>k*2?c:'#354047',5);line(x-36+k*25,447,x-14+k*25,386);stroke('#9b694e',5);line(x-40+k*25,430,x-17+k*25,438)}
   if(i===5){box(x-48,398,96,55,'#826a54');for(const j of [-22,22]){ascDisc(x+j,423,18,'#12141b');ascDisc(x+j+8*Math.cos(scene*.06),423+8*Math.sin(scene*.06),3,c)}}
   if(i===6){arch(x,453,80,139,'#957b56');arch(x,452,68,131,'#405862');hero({...actor(0),x,y:450,face:-roomDir},1.1)}
  }
  label(stations[i],x,285,16,on?amber:'#97adaa','center');
 }
 hero({...actor(0),x:roomX,y:541,face:roomDir,feet:roomStep,vx:down('right')||down('left')?5:0},1.32);
 label('THE STILLROOM',55,54,31);label('PART IV   /   YELLOW     •     LOOPBREAKER',56,89,14,ice);
 label('Deepest   '+m.best+'     /     Shards   '+m.shards,1225,62,19,amber,'right');
 label(['Review your runs and boss victories','Inspect creatures you encountered','Spend shards on permanent upgrades','Select a weapon and descend','Browse your discovered circuits','Read Yellow’s memories','Change Yellow’s clothes'][idx],640,595,20,amber,'center');
 label(remote?'The host is preparing the run':keyName('up')+'   '+stations[idx]+'       ·       Move to browse       ·       Back to the street',640,634,19,bone,'center');
 label('Hollow Choir     /     Music and creatures from Loopbreaker',640,680,13,'#8da4a7','center');
 if(!screen)return;
 box(0,0,W,H,'#020609d9');box(220,115,840,490,'#101e24');box(220,115,840,3,amber);
 label(stations[screen-1],272,171,32);label((page+1)+' / '+pages(),1004,171,17,ice,'right');
 const row=(s,j,c=bone)=>label(s,274,239+j*46,20,c,'left',730);
 if(screen===1){hero({...actor(0),x:850,y:452,face:-1},2.8);
  const vals=page?['Outfits     Loopbreaker','Run blueprints     '+Object.keys(m.found).length+' / '+upgrades.length,'Boss victories     '+Object.values(m.bosses).reduce((x,y)=>x+y,0),'Loop breaks     '+m.victories,'Shards held     '+m.shards]:['Runs     '+m.runs,'Deepest room     '+m.best,'Rooms cleared     '+m.clears,'Deaths     '+m.deaths,'Kills     '+Object.values(m.kills).reduce((x,y)=>x+y,0)];
  vals.forEach((v,i)=>row(v,i));
 }
 if(screen===2){
  if(page===5){row('Bosses silenced',0,amber);Object.entries(m.bosses).forEach(([k,v],i)=>row(k+'   × '+v,i+1))}
  else{const ax=Object.keys(foeNames)[page];if(!m.seen[ax])row('Something taps the inside of the glass.',1);else{
   foe({x:853,y:335,ax},8,{x:400,y:340});row(foeNames[ax],0,amber);row('Felled   '+(m.kills[ax]||0),1);row(hints[ax],4);
  }}
 }
 if(screen===3){illustration([1,3,5][page],871,307,amber,.85);const [name,cost,desc]=relics[page];row(name,0,amber);row(desc,1);row('Permanent   /   '+cost+' shards     •     You have '+m.shards,3);row(m.relics[page]?'Installed':keyName('confirm')+'   Install',4,ice)}
 if(screen===5)upgrades.slice(page*5,page*5+5).forEach(([s,t],i)=>row(m.found[page*5+i]?s+'    /    '+t:'Unrecovered schematic',i));
 if(screen===6){row('Recording '+(page+1),0,ice);row(m.notes[page]?lore[page]:'Only static.',2)}
 if(screen===7){hero({...actor(0),x:874,y:409,face:-1},2.6);row('Loopbreaker   /   Yellow',0,amber);row('Green shirt, white stripe and an orange scarf.',1);row('Always worn below. Optional outside.',2);row(keyName('confirm')+'   Equip or remove on Yellow',4,ice)}
 label('Left / Right   Browse      •      Back   Close',274,550,16,ice);
}

function world(){
 const r=run,p=r.party.find(p=>p.slot===(remote?COOP.slot:0)&&p.hp>0)||r.party.find(p=>p.hp>0)||r.party[0];
 cam+=.15*(clamp(p.x-525,0,Math.max(0,r.end-1040))-cam);vault(cam,false);
 if(r.mode==='fall'){
  const y=Math.min(525,-90+r.t*4.9);hero({...p,x:640,y,on:y>=525?0:-1,vy:6},1.6);
  box(0,524,W,196,'#07141a');glow(640,531,153,'#7ccdc64c');
  label('PART IV     /     YELLOW',640,74,17,amber,'center');
  label(r.t<116?'The pavement gave way without a sound.':'“Water? I was outside the house a second ago.”',640,614,26,bone,'center');return;
 }
 const focus=Math.min(0,Math.min(p.y+32,p.lastY??502)-442);
 camY+=(focus-camY)*.16;
 ctx.save();ctx.translate(-cam,-camY);
 for(const t of r.pads){
  const x=px(t,r.t),l=x-t.w/2,y=t.y,w=t.w;
  if(l>cam+W+40||l+w<cam-40||t.broken&&r.t>=t.broken)continue;
  box(l,y,w,57,'#15151b');box(l,y,w,8,'#978976');
  for(let i=0;i<w-12;i+=14){
   const h=11+(i*29+y)%28;box(l+i,y+5,13,h,'#574b47');box(l+i,y+2,11,6,'#c1b599');
   if(i%42===0){box(l+i+2,y+9,8,8,'#a49883');box(l+i+3,y+11,2,3,'#291e22');box(l+i+7,y+11,2,3,'#291e22');box(l+i+4,y+16,4,3,'#a49883')}
  }
  const col=t.type==='pulse'?red:t.type==='crack'?amber:t.type==='slide'?ice:bone;
  box(l,y,w,3,col);
  if(t.type==='pulse'){const height=hot(t,r.t)?23:3;for(let i=0;i<w-9;i+=10)ascPoly(red,[l+i,y],[l+i+5,y-height],[l+i+10,y])}
  if(t.type==='crack'){box(x-12,y+1,6,22,'#191215');box(x-7,y+21,11,4,'#191215')}
 }
 const gate=r.pads.at(-1),open=!r.en.some(e=>e.hp);
 arch(r.end,gate.y,82,148,'#3a3e41');arch(r.end,gate.y,68,138,'#030507');
 for(let j=0;j<6;j++)box(r.end-29+j*11,gate.y-103,4,open?12:103,open?ice:'#67434a');
 glow(r.end,gate.y-70,85,open?'#64ead556':'#e7214344');
 if(r.back){light(156,412,amber);glow(156,470,138,'#ffda693d')}
 for(const e of r.en){
  if(e.hp<=0||Math.abs(e.x-cam-640)>750)continue;
  if(e.warn){stroke('#ff61637e',2);line(e.x,e.y,e.x+Math.cos(e.aim)*355,e.y+Math.sin(e.aim)*355);glow(e.x,e.y,78,red+'50')}
  if(e.burn)glow(e.x,e.y,90,'#ff6c1f86');
  foe(e,e.boss?6.7:2.65,p);
  if(e.flash)glow(e.x,e.y,54,'#ffffffbd');
  if(!e.boss){box(e.x-23,e.y-40,46,4,'#060509');box(e.x-23,e.y-40,46*e.hp/e.max,4,red)}
 }
 for(const b of r.shots){const col=b.good?ice:red;glow(b.x,b.y,22,col+'9a');ascDisc(b.x,b.y,6,col);box(b.x-1,b.y-4,2,8,'#080c11')}
 for(const h of r.party)if(h.hp>0&&(!h.inv||scene%6<4))hero(h);
 ctx.restore();
 const water=(r.rule==='Rising water'?Math.max(554,690-r.t*(r.mods[28]?.032:.055)):670)-camY;
 box(0,water,W,H-water,'#192b35');for(let j=0;j<64;j++)box((j*97+scene*.27)%W,water+j*j%58,6+j%44,2,'#9abecc40');
 const radius=r.rule==='Blackout'?(p.flash?575:304):670;
 const shade=ctx.createRadialGradient(p.x-cam,p.y-39-camY,65,p.x-cam,p.y-39-camY,radius);
 shade.addColorStop(0,'#01030800');shade.addColorStop(1,'#010308d9');box(0,0,W,H,shade);
 box(0,0,W,82,'#060b10ee');
 label('YELLOW   /   '+p.hp+' HP',34,25,16,amber);
 for(let i=0;i<p.max;i++)box(34+i*23,44,18,9,i<p.hp?amber:'#473831');
 box(34,62,137,3,'#24363c');box(34,62,p.torch*1.37,3,ice);
 label('ROOM '+r.floor+'    /    '+r.rule.toUpperCase(),640,28,18,bone,'center');
 const boss=r.en.find(e=>e.boss&&e.hp);
 if(boss){box(452,66,376,4,'#3b1e26');box(452,66,376*boss.hp/boss.max,4,red);label(boss.name,640,51,16,red,'center')}
 else label(r.bells+' voices   •   '+r.en.filter(e=>e.hp).length+' left',640,57,15,ice,'center');
 label(kit[r.gun],1246,29,18,bone,'right');label('Dash '+(p.dc?'…':'ready')+'   /   Parry '+(p.pc?'…':'ready'),1246,57,15,ice,'right');
 let msg=keyName('attack')+'   Combo / hold to charge     '+keyName('jump')+'   Double jump     '+keyName('dash')+'   Dash     '+keyName('parry')+'   Parry     '+keyName('tool')+'   Torch';
 if(r.t<165)msg='“'+(lore[r.floor-1]||pickLine(r.floor))+'”';
 if(open)msg=r.back?'Parry beneath the FIRST lamp   /   '+((365-r.t+r.reversal)/60).toFixed(1)+' s':r.boss&&r.bells>=3?'At the gate   /   Up to descend   •   Down to reverse the choir':'Reach the gate and press Up';
 if(!open&&p.x>r.end-70)msg='The door is listening. Silence every voice.';
 box(0,657,W,63,'#04080cde');label(msg,640,688,18,bone,'center');
}
function pickLine(i){return ['I remember the way back.','The voices sound like me.','The door is breathing again.'][i%3]}
const cardTypes=[0,1,1,2,3,4,3,1,5,1,3,3,4,2,5,4,3,1,5,2,4,1,5,2,4,1,2,3,4,0];
function illustration(kind,x,y,c,size=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(-.08);
 glow(0,0,123,c+'38');
 const rim='#070d15',metal='#698286',pale='#dfeadf';
 const bar=(a,b,u,v,w,color)=>{stroke(color,w);line(a,b,u,v)};
 const disc=(x,y,r,col)=>ascDisc(x,y,r,col);
 const poly=ascPoly;
 for(let i=0;i<12;i++){const a=i*2.4+scene*.005,r=70+i%4*11;box(Math.cos(a)*r,Math.sin(a)*r*.72,3,3,c+'90')}
 ctx.rotate(-.32);
 if(kind===0||kind===6){
  const end=kind===6?93:70;
  bar(-80,0,18,0,16,rim);bar(-78,0,-24,0,9,metal);
  for(let i=-72;i< -23;i+=10)bar(i,-4,i-3,4,3,rim);
  poly(pale,[-21,-13],[end,-13],[end-21,10],[-23,14]);
  poly(c,[-20,0],[end,-13],[end-21,10],[-23,14]);
  bar(-24,-23,-24,23,9,rim);bar(-24,-20,-24,20,4,c);
  if(kind===6)bar(0,-23,104,-23,3,c);
 }else if(kind===2){
  poly(metal,[-62,-9],[-21,-9],[-38,48],[-72,42]);box(-62,-29,117,41,rim);box(-58,-26,97,20,pale);box(33,-19,41,23,metal);
  for(let i=-24;i<28;i+=13)box(i,-28,7,34,c);
  disc(-43,-9,12,rim);disc(-43,-9,6,c);bar(72,-7,98,-7,4,c);
 }else if(kind===1){
  ctx.rotate(.4);disc(-24,-17,33,c);disc(24,-17,33,c);poly(c,[-55,-7],[55,-7],[0,58]);
  box(-6,-27,12,50,rim);box(-25,-8,50,12,rim);
 }else if(kind===3){
  for(let i=-1;i<=1;i++)poly(i===0?pale:c,[i*41-36,-43],[i*41+11,0],[i*41-36,43],[i*41-12,43],[i*41+38,0],[i*41-12,-43]);
 }else if(kind===4){
  bar(-66,0,20,0,31,metal);poly(rim,[-6,-13],[26,-26],[26,26],[-6,13]);bar(27,-23,27,23,6,c);poly(c+'92',[30,-17],[91,-44],[91,44],[30,17]);
 }else{
  poly(c,[-51,-45],[0,-55],[51,-45],[42,21],[0,65],[-42,21]);
  poly(rim,[-40,-36],[0,-44],[40,-36],[32,17],[0,50],[-32,17]);bar(-19,7,-1,22,7,c);bar(-1,22,22,-21,7,c);
 }
 ctx.restore();
}
function cards(r){
 const guns=r.mode==='loadout';
 label('HOLLOW CHOIR    /    '+(guns?'ARMORY':'ROOM '+r.floor+' CLEARED'),640,62,16,ice,'center');
 label(guns?'Choose your weapon':'Choose one upgrade',640,117,42,bone,'center');
 label(guns?'Keep your Stillroom upgrades. Campaign charms stay outside.':'This upgrade lasts until the end of your run.',640,164,18,'#afc2c6','center');
 for(let i=0;i<3;i++){
  const active=sel===i,id=guns?i:r.offer[i],locked=guns&&i>0&&(r.library||memo()).best<i*2+1;
  const [name,desc]=guns?[kit[i],['Fast close-range combos','Fires at the nearest enemy ahead','Slower strikes with extra reach'][i]]:upgrades[id];
  const x=103+365*i,y=active?203:218,c=locked?'#829598':active?amber:ice;
  box(x,y,344,365,active?'#213339':'#101c24');box(x,y,344,4,c);
  ctx.strokeStyle=c+'74';ctx.lineWidth=1;ctx.strokeRect(x+7,y+8,330,350);
  const kind=guns?[0,2,6][i]:cardTypes[id];
  label(guns?['MELEE','RANGED','HEAVY'][i]:['DAMAGE','HEALTH','TECH','MOVEMENT','LIGHT','PARRY'][kind],x+23,y+31,14,c);
  if(!guns&&r.mods[id])label('×'+r.mods[id]+' → ×'+(r.mods[id]+1),x+315,y+31,14,c,'right');
  ctx.save();if(locked)ctx.globalAlpha=.43;illustration(kind,x+172,y+127+Math.sin(scene*.055+i)*3,c);ctx.restore();
  label(name,x+172,y+219,26,bone,'center',312);
  label(desc,x+172,y+257,17,'#c2d1cf','center',306);
  box(x+28,y+296,288,43,active?amber:'#1a2a32');
  label(locked?'Unlock at room '+(i*2+1):active?keyName('confirm')+(guns?'   Start run':'   Take upgrade'):'Available',x+172,y+318,16,active?'#101921':c,'center');
 }
 label(remote?'Waiting for the host':'←   →    Choose      /      '+keyName('confirm')+'   Confirm'+(guns?'      /      Back   Stillroom':''),640,636,18,ice,'center');
}
function render(){
 const r=run;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 if(r.mode==='refuge')refuge();
 else if(r.mode==='room'||r.mode==='fall')world();
 else{
  vault(0,true);box(0,0,W,H,'#02060ac9');
  if(r.mode==='loadout'||r.mode==='upgrade'){cards(r);ctx.restore();return}
  if(r.mode==='dead')foe({ax:'s',x:1020,y:159},7,{x:545,y:200});
  else hero({...actor(0),x:1024,y:225,face:-1},2.1);
  const info={
   loadout:['Take a prototype','No campaign charms. Only Stillroom gear and the circuits you find here.'],
   upgrade:['Splice a circuit','Choose one. Effects stack until this run ends.'],
   pause:['Run paused','Room '+r.floor+'    /    '+kit[r.gun]+'    /    '+r.bells+' voices'],
   dead:['Run ended   /   Room '+r.floor,'Your gear is gone. The Stillroom keeps what you found.'],
   free:['Silence','Yellow wakes on the street. The rain has stopped. For once, the house is quiet.']
  }[r.mode];
  label('LOOPBREAKER    /    THE HOLLOW CHOIR',155,98,16,ice);
  label(info[0],152,168,48,amber);label(info[1],155,225,20);
  const list=r.mode==='upgrade'?r.offer.map(i=>upgrades[i]):r.mode==='loadout'?kit.map((v,i)=>[v,['Quick melee   /   Close range','Seeks the nearest target ahead','Slow, heavy piercing thrust'][i]]):[[r.mode==='pause'?'Resume':'New run',''],['Return to the Stillroom','']];
  list.forEach(([name,desc],i)=>{
   const y=300+i*89,locked=r.mode==='loadout'&&i>0&&(r.library||memo()).best<i*2+1;
   box(154,y,962,72,i===sel?'#ddd4bc':'#182128');
   label(name,180,y+36,24,i===sel?'#111820':locked?'#67747a':bone);
   label(locked?'Reach room '+(i*2+1):desc,1080,y+36,17,i===sel?'#273540':ice,'right',548);
  });
  if(r.mode==='pause'){
   const built=upgrades.flatMap(([s],i)=>r.mods[i]?[s+' ×'+r.mods[i]]:[]);
   wrapText(built.join('   ·   ')||'No circuits yet',930,16).slice(0,5).forEach((s,i)=>label(s,159,491+i*23,16,ice));
  }
  label(remote?'Waiting for host':keyName('confirm')+'   Confirm    /    Up and Down to select',156,626,16,ice);
 }
 ctx.restore();
}

function tear(x,y,near){
 ctx.save();ctx.translate(x,y);
 glow(0,-75,near?164:117,'#160c26c9');arch(0,0,66,146,'#080910');
 for(let i=0;i<115;i++){
  const age=(i*239+G.t*(i%3+1))%184;
  const u=Math.round(Math.cos(i*3.7+age*.033)*(19+age*.17)/5)*5;
  box(u,-age,i%3*7+4,i%4*4+3,i%19===0?'#876c85':'#030406');
 }
 box(-17,-93,34,3,'#6c2e48');box(-2,-96,4,9,near?amber:'#bd6470');
 for(let i=0;i<8;i++)box(-36+i*7,3+(i%4)*5,39,2,'#060912ac');
 if(near){box(-149,-246,298,38,'#020508ed');label(COOP.role==='guest'?'Wait for the host':keyName('up')+'    Listen',0,-227,18,ice,'center')}
 ctx.restore();
}
function decorate(R,cx){
 if(!G.hub)return;
 ctx.save();
 if(R.town){
  tear(rift-cx,HUB_FLOOR,Math.abs(G.hub.x-rift)<80);
  ctx.restore();return;
 }
 if(!R.props){ctx.restore();return}
 const night=R.cabin||R.shed||G.hub.room==='records';
 const wash=ctx.createLinearGradient(0,0,0,560);
 wash.addColorStop(0,night?'#08172a5a':'#321b203a');wash.addColorStop(.65,'#fff7cf00');wash.addColorStop(1,'#27152338');box(0,0,W,560,wash);
 for(const [kind,x,y,w,h] of R.props){
  const u=x-cx;if(u< -250||u>W+250)continue;
  if(kind==='window'){
   ctx.save();ctx.beginPath();ctx.rect(u-w/2+6,y-h/2+6,w-12,h-12);ctx.clip();
   for(let j=0;j<24;j++){const xx=u-w/2+(j*71)%w,yy=y-h/2+(j*41+G.t*(1+j%3))%h;stroke('#d5f5ff70',1);line(xx,yy,xx-3,yy+11)}
   ctx.restore();
   ascPoly(night?'#87cfff10':'#fff4b120',[u-w*.4,y+h*.35],[u+w*.38,y+h*.35],[u+258,560],[u+48,560]);
   for(let j=0;j<23;j++)box(u+Math.sin(j*15+G.t*.012)*62+89,y+90+(j*17+G.t*.14)%214,2,2,'#fff6d897');
  }
  if(kind==='lamp'||kind==='fireplace')glow(u,kind==='lamp'?402:492,195+6*Math.sin(G.t*.064),'#ffbe544d');
  if(kind==='shelf'||kind==='counter'||kind==='desk'||kind==='couch'){
   const z=kind==='couch'?240:184;
   stroke('#32222d8c',2);ctx.beginPath();ctx.moveTo(u-98,z-30);ctx.quadraticCurveTo(u,z+15,u+98,z-25);ctx.stroke();
   for(let j=0;j<7;j++){const xx=u-94+j*31,yy=z-6-(j-3)**2*2.4;ascDisc(xx,yy,4,'#fff5c1');glow(xx,yy,21,'#ffcf6949')}
  }
 }
 ctx.restore();
}
const bg=roomBg,oldStep=update,oldDraw=draw,receive=coopOnMsg;
roomBg=function(R,cx){const result=bg.apply(this,arguments);decorate(R,cx||0);return result};
update=function(){
 if(run){G.t++;step();return}
 const h=G.hub;
 if(G.state==='hub'&&h?.room==='town'&&!h.say&&!h.menu&&!h.wd&&!h.fade&&Math.abs(h.x-rift)<80&&pressed('up')&&COOP.role!=='guest'){start();return}
 return oldStep.apply(this,arguments);
};
draw=function(){if(run){render();return}return oldDraw.apply(this,arguments)};
coopOnMsg=function(from,d){
 if(d?.t==='hollowKeys'&&coopHosting()&&from>0&&Number.isInteger(d.keys)){
  if(run)inputs[from]={keys:d.keys&511};return;
 }
 if(d?.t==='hollowOut'&&coopHosting()&&from>0){inputs[from]={left:true};return}
 if(from===-1&&COOP.role==='guest'){
  if(d?.t==='hollowEnd'){if(remote)leave();return}
  if(d?.t==='hollowFrame'&&d.r&&Array.isArray(d.r.party)){
   if(!remote){previous=G.state;remote=true;scene=soundTick=0;inputs={};AU.stop()}
   if(remote&&run?.mode==='room'&&d.r.mode==='room'){if(d.r.shots.length>run.shots.length)sound('bolt',-8,.18);if(d.r.en.some((e,i)=>e.warn&&!run.en[i]?.warn))sound('breath',-2,.2)}
   run=d.r;netTick=0;G.state='hollow';sel=d.sel;screen=d.screen;page=d.page;roomX=d.roomX;roomDir=d.roomDir;roomStep=d.roomStep;return;
  }
 }
 return receive.apply(this,arguments);
};
const opts=wdOpts,part=wdDrawPart;
WD_NAMES.loopfit='Loopbreaker';WD2_DESC.loopfit='Yellow’s green shirt and Loopbreaker scarf.';
wdOpts=function(k,slot){
 const a=opts.apply(this,arguments);return slot==='style'&&G.save.hollow?.fit?a.concat('loopfit'):a;
};
wdDrawPart=function(id,r,f,o,vx,alpha,behind){
 const res=part.apply(this,arguments);if(!behind&&r?.head&&r.hip&&wd2StyleOf(id)==='loopfit')outfit(r,f||1,o||{});return res;
};
// Preserve campaign equipment on disk, even when saving a run or joining a host.
const campaignCharms=chOn,campaignLoadout=chEquipped;
chOn=function(){return !run&&campaignCharms.apply(this,arguments)};
chEquipped=function(){return run?[]:campaignLoadout.apply(this,arguments)};
return {get current(){return run}};
})();
