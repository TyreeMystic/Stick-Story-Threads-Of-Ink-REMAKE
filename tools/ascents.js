// Ascents use their own coordinates (height is positive up). The story map stays intact.
ROUTE_COURSES.push({name:'Spiral Observatory',theme:'sky',w:42,cache:[7,15],gold:170,spec:[['start',3],['g',0,42,15]]});
const ASCENTS=[
 ['Paper Steps','Crane','Glide','#ffbd80','#de5552','#42234d',0, '++-++--+++--++-+'],
 ['Rooftop Relay','Voltage','Burst','#61fff2','#2178ff','#10234b',2,'-++-+--++-++--+-++'],
 ['The Folded Path','Foxfire','Katana','#ffcc6f','#fa553d','#30172d',1,'+++--++---++-+++--+'],
 ['Pulse Foundry','Kiln','Burst','#ffec89','#ff6836','#401c36',0,'++--+++---++++--++--++'],
 ['The Folded Archive','Oracle','Glide','#d6ffde','#27c59f','#193552',1,'--+++--++---++++--++-'],
 ['Daily Fold','Eclipse','', '#fff2b0','#a080ff','#261c4c',2,'++-+--++--+-+--++-++'],
 ['Ink Ferry Crossing','Undertow','Staff','#63faff','#156eff','#08284d',1,'++--+++--++---+++-++--+'],
 ['Stormglass Span','Tempest','Glide','#e1f6ff','#775aff','#212046',2,'--++-++-+--++-+-++--+-++'],
 ['The Lantern Switchback','Ember','Katana','#ffe898','#ff425d','#351632',0,'+++---++++----+++--+++---+'],
 ['Black Ink Descent','Void','Burst','#ff98dd','#8d49e6','#170f2b',2,'++-+---++--+++-++---++-++-++'],
 ['Spiral Observatory','Zenith','Glide','#98ffef','#337bfa','#18284c',3,'++--++--++--++--']
];
function ascDef(i){
 const route=ROUTE_COURSES[i],k=ASCENTS.findIndex(a=>route.name.startsWith(a[0]));
 const [name,skin,power,light,accent,sky,view,pattern]=ASCENTS[k];
 return {i,k,name:route.name,skin,power,light,accent,sky,view,pattern,key:'peak10-'+routeRecordKey(i),style:'peak'+k};
}
function ascStyle(ch){
 const id=wd2StyleOf(ch);
 if(!id||!id.startsWith('peak'))return null;
 const i=ROUTE_COURSES.findIndex(r=>r.name.startsWith(ASCENTS[+id.slice(4)]?.[0]||'!'));
 return i>=0&&G.save.peaks?.[id]?ascDef(i):null;
}
function ascMap(d){
 const a=[{x:0,y:0,z:0,w:210,b:175,flag:false}],deep=d.view>=2;
 let seed=[...d.name].reduce((v,x)=>v*31+x.charCodeAt(0)|0,17);
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const span=d.pattern.length;
 for(let j=1;j<=span*10;j++){
  const tier=Math.floor((j-1)/span),q=(j-1)%span,last=j===span*10,t=a[j-1];
  const flag=last;
  let sign=(d.k===5?rand()>.5:d.pattern[(q+tier*3)%span]==='+')?1:-1;
  if(tier%2)sign*=-1;
  if(Math.abs(t.x)> (deep?176:980))sign=-Math.sign(t.x);
  const phase=(q+2*tier+d.k)%9;
  const long=!flag&&q>1&&phase===5&&t.kind!=='slide';
  const kind=flag||!q||long?'':phase===2||phase===6?'pulse':
    phase===3||phase===7||d.k===6&&phase===0?'slide':phase===4||phase===0?'crack':'';
  const dx=deep?(long?0:82+rand()*57):long?324+tier:183+rand()*31+tier*1.3;
  const x=t.x+sign*dx,y=t.y+(long?126:Math.round(130+rand()*21+tier*3));
  const z=deep?t.z+(long?324+tier:157+rand()*30+tier):0;
  if(d.view===3){
   const dir=Math.floor((j-1)/4)%4;
   const len=191+(j%3)*12;
   const px=t.x+[0,len,0,-len][dir],pz=t.z+[len,0,-len,0][dir];
   const width=flag?165:112-tier*4;
   a.push({x:px,y:t.y+104+4*tier,z:pz,w:width,b:width,flag,last,tier,
    kind:flag||q===0?'':phase===6?'pulse':phase===3?'slide':phase===4?'crack':'',
    speed:.033+tier*.002,limit:21-tier,period:104-tier*3});
   continue;
  }
  const w=flag?142:long?58:Math.round(79-tier*3-d.k-rand()*11);
  a.push({x,y,z,w,b:flag?128:deep?w+6:88,kind,flag,last,long,tier,
   speed:.042+tier*.002,limit:19-tier,period:106-tier*3});
 }
 return a;
}
function ascX(t,n){return t.x+(t.kind==='slide'?Math.sin(n*t.speed+t.y)*(35+t.tier):0)}
function ascHot(t,n){return t.kind==='pulse'&&(n+t.y)%t.period<t.period*.42}
function ascReset(c){
 const d=ascDef(c.id),map=ascMap(d);
 c.peak={d,map,x:0,y:0,z:0,vx:0,vy:0,vz:0,on:0,high:0,air:1,face:1,dist:0,
  yaw:0,pitch:.54,cx:0,cy:0,cz:0,fall:0,age:0,track:[],ghost:G.save.peakGhosts?.[d.key],dash:0,spent:false};
 c.ticks=0;c.done=false;G.state='play';
}
function ascFinish(c,a){
 const d=a.d,records=G.save.routeRecords||={};
 (G.save.peaks||={})[d.style]=true;
 if(!records[d.key]||records[d.key]>c.ticks){
  records[d.key]=c.ticks;
  const ghosts=G.save.peakGhosts||={};
  if(a.track.length<4800)ghosts[d.key]=a.track;else delete ghosts[d.key];
  for(const key of Object.keys(ghosts))if(key.startsWith('peak10-daily-')&&key!==d.key)delete ghosts[key];
 }
 c.done=true;saveGame();G.state='pause';G.menuSel=0;SFX.bell?.();
}
function ascTick(c){
 const a=c.peak,{map,d}=a,deep=d.view>=2;
 if(pressed('pause')){G.state='pause';G.menuSel=0;return}
 const n=++c.ticks;
 if(n%8===1&&a.track.length<4800)a.track.push([Math.round(a.x),Math.round(a.y),Math.round(a.z)]);
 let sx=+down('right')-+down('left'),sz=deep?+down('up')-+down('down'):0;
 const axes=typeof padRumble!=='undefined'&&padRumble?.axes;
 const dead=v=>Math.abs(v||0)<.19?0:Math.sign(v)*(Math.abs(v)-.19)/.81;
 if(axes&&lastDevice==='pad'&&(dead(axes[0])||deep&&dead(axes[1]))){
  sx=dead(axes[0]);sz=deep?-dead(axes[1]):0;
 }
 if(d.view===3){
  const turn=dead(axes?.[2])||(+down('attack')-+down('parry'));
  a.yaw+=turn*.049;a.pitch=clamp(a.pitch+dead(axes?.[3])*.021,.22,.92);
 }
 const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw);
 const dx=sx*cs+sz*sn,dz=sz*cs-sx*sn;
 const len=Math.max(1,Math.hypot(dx,dz)),j=pressed('jump');
 if(Math.abs(sx)>.1)a.face=Math.sign(sx);
 const pad=map[a.on];
 if(pad){
  a.age++;a.x+=ascX(pad,n)-ascX(pad,n-1);
  if((pad.kind==='crack'&&a.age>pad.limit)||ascHot(pad,n)){a.on=-1;a.broken=pad;a.vy=-2}
 }
 if(j&&(a.on>=0||a.air>0)){
  if(a.on<0)a.air--;
  a.on=-1;a.vy=12.9;a.jump=n;a.broken=null;SFX.jump?.();
 }
 if(pressed('dash')&&!a.spent){
  a.spent=true;a.dash=d.power==='Burst'?10:7;
  const mag=Math.hypot(dx,dz);
  a.bx=mag?dx/mag:deep?sn:a.face;a.bz=mag?dz/mag:deep?cs:0;
 }
 if(a.dash>0){a.vx=a.bx*10;a.vz=a.bz*10;a.dash--}
 else{
  a.vx+=clamp(dx/len*6.6-a.vx,-1.6,1.6);
  a.vz+=clamp(dz/len*6.6-a.vz,-1.6,1.6);
 }
 a.x+=a.vx;a.z+=a.vz;a.dist+=Math.hypot(a.vx,a.vz);
 if(a.on>=0&&(Math.abs(a.x-ascX(pad,n))>pad.w/2+3||Math.abs(a.z-pad.z)>pad.b/2+3))a.on=-1;
 if(a.on<0){
  const prev=a.y;a.vy-=.78;
  if(d.power==='Glide'&&down('jump')&&a.vy< -3)a.vy=-3;
  a.y+=a.vy;
  if(a.vy<=0)for(let i=Math.min(map.length-1,a.high+2);i>=Math.max(0,a.high-3);i--){
   const t=map[i];if(t===a.broken||prev<t.y||a.y>t.y||Math.abs(a.x-ascX(t,n))>t.w/2+3||Math.abs(a.z-t.z)>t.b/2+3)continue;
   if(ascHot(t,n)){a.broken=t;break}
   a.on=i;a.y=t.y;a.vy=0;a.spent=false;a.dash=0;a.air=1;a.age=0;a.broken=null;
   a.high=i;

   if(t.last)return ascFinish(c,a);
   break;
  }
 }
 if(a.y<map[a.high].y-245){
  const falls=a.fall+1;ascReset(c);c.peak.fall=falls;return;
 }
 a.cx+=(a.x-a.cx)*.13;a.cy+=(a.y-a.cy)*.14;a.cz+=(a.z-a.cz)*.14;
}

function ascPoly(color,...pts){
 ctx.beginPath();for(const p of pts)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function ascDisc(x,y,r,col){
 ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function ascSky(d,n,x,y){
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#0a0e24');g.addColorStop(.42,d.sky);g.addColorStop(.85,d.accent);g.addColorStop(1,d.light);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const sun=890+135*Math.sin(d.k)-x*.06,top=215+30*Math.cos(d.k)+y*.025;
 ctx.save();ctx.shadowColor=d.accent;ctx.shadowBlur=50;ascDisc(sun,top,101,d.light);ctx.restore();
 if(d.k===5||d.k===9)ascDisc(sun-16,top-12,94,d.sky);
 for(let i=0;i<86;i++){
  const u=(i*317+n*.11+W*4-x*.11)%W,v=(i*i*61+y*.16+H*2)%H;
  ctx.fillStyle=i%3?'#ffffff80':d.light;ctx.fillRect(u,v,i%4===0?3:1.5,1.5);
 }
 for(let l=0;l<3;l++){
  const ink=['#18183851','#11152c97','#0c1226dc'][l];
  for(let i=-2;i<17;i++){
   const u=i*102-(x*(.09+l*.09))%102,h=368+l*101+Math.sin(i*79+l+d.k)*95+Math.sin(y*.003+i)*19;
   if(d.k%3===1){
    ctx.fillStyle=ink;ctx.fillRect(u,h,98,H);ctx.fillRect(u+21,h-33,42,34);ctx.fillRect(u+36,h-84,3,63);
    ctx.fillStyle=d.light+'50';for(let q=0;q<22;q++)if((i+q*q)%5)ctx.fillRect(u+9+q%5*17,h+12+Math.floor(q/5)*20,7,4);
   }else{
    ascPoly(ink,[u-70,H],[u-26,h+85],[u+7,h+51],[u+24,h],[u+53,h+61],[u+109,h+93],[u+170,H]);
    ascPoly('#ffffff15',[u+24,h],[u+33,h+78],[u+98,h+167],[u+53,h+61]);
   }
  }
 }
 for(let i=0;i<17;i++){
  const u=(i*353+W*4-x*.26+n*.32)%W,v=(i*153+y*.38+H*3-n*.45%H)%H;
  ctx.save();ctx.translate(u,v);ctx.rotate(n*.018+i);ctx.fillStyle=d.light+'99';ctx.fillRect(-5,-2,10,4);ctx.restore();
 }
}
// Simulate in body space so camera motion never pulls on the gear.
const ascRigs=new WeakMap();
function ascBack(d,r,f,t,o,course){
 const {light:L,accent:A,k}=d,s=r.hr/10.5;
 const x=course?(o.x||0)+r.neck[0]:r.neck[0]/s;
 const y=course?r.neck[1]-(o.y||0):r.neck[1]/s;
 let q=ascRigs.get(o);
 if(!q||q.id!==k||t<q.t||t-q.t>8||Math.hypot(x-q.x,y-q.y)>120){
  q={id:k,t:t-1,x,y,lift:0,v:0,tail:Array.from({length:7},(_,i)=>({x:-f*(i+1)*7,y:0,u:0,v:0}))};
  ascRigs.set(o,q);
 }
 const dt=t-q.t;
 if(dt>0){
  const dx=clamp((x-q.x)/dt,-14,14),dy=clamp((y-q.y)/dt,-16,16);
  for(let h=0;h<dt;h++){
   q.v=(q.v+(-dy*.62-q.lift)*.21)*.76;q.lift+=q.v;
   let ax=0,ay=0;
   for(const p of q.tail){
    const tx=p.x+p.u*.84-dx-f*2.1-(o.vx||0)*.12,ty=p.y+p.v*.84-dy+.83+Math.sin((q.t+h)*.19+p.x*.08)*.24;
    const len=Math.hypot(tx-ax,ty-ay)||1;
    ax+=7*(tx-ax)/len;ay+=7*(ty-ay)/len;
    p.u=clamp(ax-p.x+dx,-12,12);p.v=clamp(ay-p.y+dy,-12,12);
    p.x=ax;p.y=ay;
   }
  }
  q.t=t;q.x=x;q.y=y;
 }
 const lean=Math.atan2(r.hip[0]-r.neck[0],r.hip[1]-r.neck[1]);
 ctx.save();ctx.translate(...r.neck);ctx.scale(s,s);
 if(d.power==='Glide'||k===5){
  for(const side of [-1,1]){
   ctx.save();ctx.rotate(-lean*.55);ctx.scale(side,1);ctx.rotate(q.lift*.049);
   ascPoly(A,[0,1],[16,-9],[38,-18+q.lift*.5],[22,13],[8,24]);
   ascPoly(L,[0,1],[38,-18+q.lift*.5],[20,3],[16,13]);
   ascPoly('#101326',[0,1],[22,13],[8,24]);ctx.restore();
  }
 }else{
  const count=d.power==='Burst'?3:1;
  for(let j=0;j<count;j++){
   let px=0,py=0;
   q.tail.forEach((p,i)=>{
    const v=p.y+(j-(count-1)*.5)*(i+1)*1.9;
    stroke(j===1?L:A,(count===1?8:6)-i*.75);line(px,py,p.x,v);px=p.x;py=v;
   });
  }
 }
 if(course&&(k===6||k===8||k===2)){
  ctx.rotate(-lean);ctx.scale(f,1);stroke('#101326',5);line(-22,38,17,-9);
  stroke(L,2);line(-22,38,17,-9);stroke(A,4);line(-1,-2,11,10);
 }
 ctx.restore();
}
function ascGear(d,r,f,t,o,rear=false){
 const {light:L,accent:A,k}=d,B='#101326',s=r.hr/10.5,poly=ascPoly;
 const wave=(ascRigs.get(o)?.lift||0)*.65+Math.sin(t*.14)*1.5;
 ctx.save();ctx.translate(...r.neck);ctx.scale(s*f,s);
 stroke(A,6);line(-6,0,9,1);stroke(L,2);line(-4,-1,7,0);ctx.restore();
 ctx.save();ctx.translate(...r.head);
 const tilt=clamp(Math.atan2(r.head[0]-r.neck[0],r.neck[1]-r.head[1]),-.75,.75);
 ctx.rotate(rear?0:tilt*.55);ctx.scale(s*f,s);ctx.translate(-4,12);
 ascDisc(4,-12,12,B);stroke(A,2);ctx.beginPath();ctx.arc(4,-12,12,0,TAU);ctx.stroke();
 switch(k){
 case 0:poly(L,[-10,-14],[-21,-30],[4,-21],[21,-16],[7,-12]);break;
 case 1:poly(L,[-5,-14],[-18,-32],[1,-24],[0,-33],[13,-21]);break;
 case 2:case 9:
  poly(k===2?L:A,[-8,-5],[-12,-31],[3,-20],[17,-33],[15,-7],[5,0]);
  poly(B,[-6,-16],[4,-12],[14,-17],[6,-7]);break;
 case 3:case 8:
  poly(A,[-9,-14],[-4,-32],[2,-24],[10,-38+wave],[15,-13]);poly(L,[1,-13],[9,-27],[10,-13]);break;
 case 4:case 5:
  stroke(L,2);ctx.beginPath();ctx.ellipse(3,-30+wave*.4,19,5,0,0,TAU);ctx.stroke();
  if(k===5)ascDisc(3,-30+wave*.4,4,A);break;
 case 6:poly(A,[-5,-14],[-25,-19],[-12,-12],[-23,-7],[-3,-5]);break;
 case 10:stroke(L,2);ctx.beginPath();ctx.ellipse(4,-14,23,6,-.52,0,TAU);ctx.stroke();ascDisc(18,-22,4,A);break;
 case 7:poly(L,[-12,-10],[-16,-29],[-4,-21],[5,-35],[9,-21],[17,-29],[15,-12]);break;
 }
 if(rear){ascDisc(4,-12,10,B);stroke(A,3);line(-6,-12,14,-12)}
 else poly(k===2?A:L,[-3,-13],[16,-16],[13,-10],[3,-9]);
 ctx.restore();
}
function ascHero(d,x,y,s,pose,face,n,rear=false){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 if(rear){
  const k=Math.sin(n*.34),run=pose!==WEIGHT.rest;
  pose={hip:[0,-29],neck:[0,-51],head:[0,-64],
   hF:[run?19:11,-29+(run?9*k:0)],hB:[run?-19:-11,-29-(run?9*k:0)],
   fF:[10,run?-9-9*k:0],fB:[-10,run?-9+9*k:0]};
 }
 const actor=G.state==='routeSelect'?ascHero:G.course.peak;
 const hook=behindPush({x:0,minA:.9,fn:r=>ascBack(d,r,face,n,actor,true)});
 let r;try{r=drawStick({x:0,y:0,pose,facing:face,color:d.light,outline:'#0b1125',outlineW:4,jitter:.25,seed:2});
 }finally{behindDrop(hook)}
 ascGear(d,r,face,n,actor,rear);
 ctx.restore();
}
const ASC_VIEWS=['SIDE CLIMB','OBLIQUE','CHASE','3D ORBIT'];
function ascDraw(c){
 const a=c.peak,{d,map,cx,cy,cz}=a,n=c.ticks,orbit=d.view===3,deep=d.view>=2,angle=d.view===1;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 ascSky(d,n,cx+Math.sin(a.yaw)*600,cy%2400);
 function proj(x,y,z){
  const u=x-cx,v=y-cy,w=z-cz;
  if(orbit){
   const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw),h=v-112;
   const front=u*sn+w*cs,right=u*cs-w*sn,sp=Math.sin(a.pitch),cp=Math.cos(a.pitch);
   const depth=645+front*cp-h*sp,k=745/Math.max(65,depth);
   return [640+right*k,360-(h*cp+front*sp)*k,k,depth];
  }
  const scale=deep?800/Math.max(260,660+w*.83-v*.32):angle?970/Math.max(600,970+w*.7+u*.26):1.19;
  return [640+scale*(angle?u*.80-w*.64:u),492-scale*(v+(deep?.56*w:angle?.36*w+.23*u:.11*w)),scale];
 }
 if(orbit){
  // Faceted observatory spire, with rings at fixed world heights.
  const bands=[],base=Math.floor(cy/90)*90;
  for(let j=-10;j<13;j++)for(let i=0;i<12;i++){
   const at=(k,h,r)=>proj(425+r*Math.sin(k*TAU/12),base+h*90,425+r*Math.cos(k*TAU/12));
   const rad=h=>((base/90+h)%4===0?134:98);
   const pts=[at(i,j,rad(j)),at(i+1,j,rad(j)),at(i+1,j+1,rad(j+1)),at(i,j+1,rad(j+1))];
   if(pts.some(p=>p[3]<120))continue;
   bands.push({pts,i,j,z:pts.reduce((sum,p)=>sum+p[3],0)/4});
  }
  for(const {pts,i,j,z} of bands.sort((a,b)=>b.z-a.z)){
   ctx.globalAlpha=clamp((z-425)/190,.09,1);
   ascPoly(['#102046','#142855','#203972','#214787','#34569f','#426abe'][i%6],...pts);
   stroke((base/90+j)%4===0?d.light:'#3e5f92',1.6);line(...pts[0].slice(0,2),...pts[1].slice(0,2));
  }
  ctx.globalAlpha=1;
 }
 const end=map.length-1;
 for(let i=Math.min(end,a.high+5);i>=Math.max(0,a.high-3);i--){
  const t=map[i],x=ascX(t,n),[u,v,s]=proj(x,t.y,t.z);
  if(v< -140||v>H+140||a.broken===t)continue;
  const hot=ascHot(t,n),active=a.on===i;
  const col=hot?'#ff375f':t.flag?'#ffe691':t.kind==='crack'?'#ff945f':t.kind==='pulse'?'#ff87ae':d.light;
  const corner=(h,l,b=0)=>proj(x+h*t.w/2,t.y-b,t.z+l*t.b/2);
  const F=corner(-1,-1),R=corner(1,-1),B=corner(1,1),L=corner(-1,1);
  if(orbit){
   const corners=[F,R,B,L],low=[corner(-1,-1,32),corner(1,-1,32),corner(1,1,32),corner(-1,1,32)];
   if(corners.some(p=>p[3]<95))continue;
   for(const j of [0,1,2,3].sort((a,b)=>corners[b][3]+corners[(b+1)%4][3]-corners[a][3]-corners[(a+1)%4][3])){
    const k=(j+1)%4;ascPoly(j%2?'#263254':'#101932',corners[j],corners[k],low[k],low[j]);
   }
  }else{
  ascPoly('#090f20',F,R,corner(1,-1,23),corner(-1,-1,23));
  ascPoly('#1b2340',F,L,corner(-1,1,23),corner(-1,-1,23));
  ascPoly('#18223a',R,B,corner(1,1,23),corner(1,-1,23));
  }
  ascPoly(hot?'#ac234a':'#36435b',F,R,B,L);
  stroke(col,2);ctx.stroke();stroke(col,4);line(...F.slice(0,2),...R.slice(0,2));
  for(let j=0;j<3;j++){const m=corner(-.78+j*.15,-1,8),o=corner(-.9+j*.15,-1,16);stroke(col,2);line(m[0],m[1],o[0],o[1])}
  if(t.kind==='pulse'){
   ctx.fillStyle=col;ctx.fillRect(u-31*s,v-17*s,62*s*(1-(n+t.y)%t.period/t.period),4*s);
  }
  if(t.kind==='crack'){stroke(col,2);line(u-9*s,v-5,u+4*s,v+2);line(u+4*s,v+2,u,v+14)}
  if(t.flag){
   stroke(col,3);line(u+46*s,v,u+46*s,v-77*s);
   ascPoly(col,[u+46*s,v-77*s],[u+86*s,v-69*s+Math.sin(n*.12)*4],[u+46*s,v-56*s]);
  }
  if(i===a.high+1){
   if(deep){
    const [tx,ty]=proj(x,t.y,t.z);
    const [px,py]=proj(a.x,t.y,a.z);
    ctx.save();ctx.setLineDash([5,8]);stroke('#fff9',2);line(tx,ty,px,py);ctx.restore();
    stroke('#fff',2);ctx.beginPath();ctx.ellipse(px,py,10*s,5*s,0,0,TAU);ctx.stroke();
   }
   const h=v-30*s+4*Math.sin(n*.11);
   ascPoly('#ffffff',[u-9,h-8],[u,h],[u+9,h-8],[u,h+7]);
  }
  if(Math.abs(a.x-x)<t.w/2+4&&Math.abs(a.z-t.z)<t.b/2+4&&a.y>=t.y){
   const [px,py]=proj(a.x,t.y,a.z);
   ctx.fillStyle='#0a102ac9';ctx.beginPath();ctx.ellipse(px,py,19*s,5*s,0,0,TAU);ctx.fill();
   if(!active){stroke('#fff',2);ctx.stroke()}
  }
 }
 if(G.save.set.courseGhost!==false&&a.ghost){
  const q=a.ghost[Math.floor(n/8)];if(q){const [x,y,s]=proj(...q);drawStick({x,y,scale:s,pose:WEIGHT.leap,color:d.light,alpha:.24})}
 }
 const [x,y,s]=proj(a.x,a.y,a.z);
 const pose=a.dash?WEIGHT.drive:a.on>=0?(Math.hypot(a.vx,a.vz)>1?weightStride(a.dist):WEIGHT.rest):a.vy>4?WEIGHT.spring:a.vy< -4?WEIGHT.drop:WEIGHT.hang;
 ascHero(d,x,y,s,pose,a.face,n,deep&&(a.vz*Math.cos(a.yaw)+a.vx*Math.sin(a.yaw))>Math.abs(a.vx*Math.cos(a.yaw)-a.vz*Math.sin(a.yaw)));
 ctx.fillStyle='#0a102ad9';ctx.fillRect(0,0,W,78);
 inkLabel(d.name,32,28,23,'#fff');inkLabel(ASC_VIEWS[d.view]+'   /   '+d.skin.toUpperCase(),32,57,14,d.light);
 inkLabel(a.high+'  /  '+end,640,26,19,'#fff','center');
 for(let i=0;i<10;i++){ctx.fillStyle='#45516b';ctx.fillRect(438+i*41,49,37,7);ctx.fillStyle=d.light;ctx.fillRect(438+i*41,49,37*clamp(a.high*10/end-i,0,1),7)}
 inkLabel((n/60).toFixed(2)+' s',1246,28,25,'#fff','right');inkLabel(a.fall+' FALLS',1246,56,14,d.light,'right');
 const next=map[a.high+1];
 if(next){
  const tip=orbit?(lastDevice==='pad'?'Left stick   Move     /     Right stick   Look':'Rotate   '+keyName('parry')+'  /  '+keyName('attack')+'     •     Arrows to move'):next.long?'Long gap   /   Dash after your second jump':next.kind==='pulse'?'Wait for the red flash to pass':next.kind==='crack'?'Crumbles in '+(next.limit/60).toFixed(2)+' s':next.kind==='slide'?'Moving ledge':deep?'Up moves forward   /   Left and right steer':'Jump twice to climb';
  ctx.fillStyle='#090e20dc';ctx.fillRect(425,656,430,41);inkLabel(tip,640,677,17,'#fff','center');
 }
 ctx.restore();
}

function ascMenu(){
 const items=routeMenuItems(),item=items[G.menuSel]||items[0],d=ascDef(item.course??items[0].course);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ascSky(d,G.t,0,0);
 ctx.fillStyle='#090f20e8';ctx.fillRect(0,0,608,H);
 inkLabel('TRAVERSAL   /   '+((G.routeMenuPage|0)+1)+' OF '+Math.ceil(ROUTE_COURSES.length/4),64,70,17,d.light);
 inkLabel('The climbs',62,130,52,'#fff','left',900);
 inkList(items,60,225,480,54,8);
 inkLabel('↑ ↓   Browse       Enter   Select       Esc   Back',65,662,17,'#eee');
 ascHero(d,930,411,3.3,WEIGHT.brace,1,G.t);
 ctx.fillStyle='#0b1023ef';ctx.fillRect(655,420,580,244);
 const bonus={Glide:'Hold jump to glide',Burst:'Extended air dash',Katana:'Katana with its damage tradeoff',Staff:'Long reach with slower movement'};
 inkLabel((G.save.peaks?.[d.style]?'UNLOCKED':'FINISH TO UNLOCK')+'    /    '+ASC_VIEWS[d.view],690,456,16,d.light);
 inkLabel(d.skin,689,505,40,'#fff','left',900);
 inkLabel(bonus[d.power]||'Cosmetic outfit',690,548,19,d.light);
 inkLabel((d.pattern.length*10)+' landings   •   Double jump   •   Dash',690,595,17,'#fff');
 inkLabel(d.view===3?'Left stick to move   /   Right stick to orbit':d.view===2?'Up / Down for depth, Left / Right to steer':'Left / Right to steer, follow the white marker',690,628,16,'#c6cfec');
 ctx.restore();
}
{
 const menu=routeMenuItems,reset=routeReset,step=update,render=draw,play=drawPlay,pause=drawPause;
 routeMenuItems=function(){
  const items=menu();
  for(const item of items)if(item.course!=null){
   const d=ascDef(item.course),best=G.save.routeRecords?.[d.key];
   item.label=d.name+(best?'    '+(best/60).toFixed(2)+'s':'');
   item.act=()=>{routeStart(d.i);if(G.course)ascReset(G.course)};
  }
  return items;
 };
 routeReset=function(){const c=G.course;if(c?.peak)return ascReset(c);return reset.apply(this,arguments)};
 update=function(){
  const c=G.course;
  if(c?.peak&&G.state==='play'){G.t++;ascTick(c);return}
  if(c?.peak&&c.done&&G.state==='pause'&&(pressed('pause')||pressed('back'))){routeLeave();return}
  return step.apply(this,arguments);
 };
 draw=function(){if(G.state==='routeSelect')return ascMenu();return render.apply(this,arguments)};
 drawPlay=function(){if(G.course?.peak)return ascDraw(G.course);return play.apply(this,arguments)};
 drawPause=function(){
  if(!G.course?.peak||!G.course.done)return pause.apply(this,arguments);
  const c=G.course,d=c.peak.d;
  ctx.save();ctx.fillStyle='#090f20ee';ctx.fillRect(0,0,615,H);
  inkLabel('SUMMIT   /   '+(c.ticks/60).toFixed(2)+' s',68,128,19,d.light);
  inkLabel(d.skin+' unlocked',68,195,42,'#fff','left',900);
  inkLabel('Wardrobe   /   Art style',68,248,20,d.light);
  inkList(pauseItems(),64,358,470,60);ctx.restore();
 };
 const stick=drawStick;
 drawStick=function(o){
  const p=motionActor;
  if(p&&o?.pose&&Math.abs(o.x-p.cx)<1&&Math.abs(o.y-p.y-p.h)<1&&!o.flash){
   const d=ascStyle(p.ch);
   if(d)o={...o,color:d.light,outline:'#101326',outlineW:3};
  }
  return stick.call(this,o);
 };
 const opts=wdOpts,part=wdDrawPart,cape=hasCape,weapon=wpOf,playerStep=Player.prototype.update;
 for(let k=0;k<ASCENTS.length;k++){
  const id='peak'+k;WD_NAMES[id]=ASCENTS[k][1];WD2_DESC[id]=ASCENTS[k][2]||'Summit outfit';
 }
 wdOpts=function(ch,slot){
  const a=opts.apply(this,arguments);
  return slot==='style'?a.concat(ASCENTS.map((_,k)=>'peak'+k).filter(id=>G.save.peaks?.[id])):a;
 };
 wdDrawPart=function(id,r,f,o,vx,alpha,behind){
  const out=part.apply(this,arguments),d=ascStyle(id);
  if(d&&r?.head&&r.neck&&r.hip){
   ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;
   if(behind)ascBack(d,r,f||1,G.t,o||ascHero,false);
   else ascGear(d,r,f||1,G.t,o||ascHero);
   ctx.restore();
  }
  return out;
 };
 hasCape=function(ch){return cape(ch)||ascStyle(ch)?.power==='Glide'};
 wpOf=function(ch){
  const own=weapon(ch);if(own||!ch||!wpOn())return own;
  const power=ascStyle(ch)?.power;
  return power==='Katana'?'katana':power==='Staff'&&wdKey(ch)!=='green'?'staff':null;
 };
 Player.prototype.update=function(){
  const before=this.dashT,r=playerStep.apply(this,arguments);
  if(!before&&this.dashT>0&&!this.ground&&ascStyle(this.ch)?.power==='Burst')this.dashT+=3;
  return r;
 };
}

// Only ordinary spawns pass through this factory. Keep boss phase thresholds intact.
{
 const spawn=makeEnemy;
 makeEnemy=function(){
  const e=spawn.apply(this,arguments);
  if(e&&Number.isFinite(e.hp)&&e.hp>0){
   e.hp=Math.ceil(e.hp*1.5);
   e.maxHp=e.hp;
  }
  return e;
 };
}
