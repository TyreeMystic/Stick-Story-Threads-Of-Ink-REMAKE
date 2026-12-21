// Build a fresh script per screening. Never mutate another mode's replay.
{
 const Y='yellowF',V='violet',B='blueF',C='cyan',SOM='sombra';
 const say=(id,line)=>['say',id,line],actor=(id,x,facing=1)=>['a',id,{x,facing}];
 const out=['fade',1,32],open=['fade',0,32];
 // Title, actors, opening exchange, warning before the final battle, last words.
 KIT.violet.splice(0,KIT.violet.length,'mend');
 const routes={
 story:['The quiet road','pink','blue','Race you to the crossing.','You said your ankle hurt.','If you get hit, come straight back to me. Don’t try to hide it.','Save me the chipped cup.'],
 easy:['One step','pink','blue','That first jump looks a long way down.','Look at me. We go on three.','Stay close. I need both hands to close that cut.','One breath. Then another. Just like we practiced.'],
 main:['Borrowed light','yellow','blue','Tell me how it started. Leave nothing out.','Then walk it in my shoes, Yellow.','All those powers you copied. Do you remember who taught you each one?','When you use my light, remember the clinic, too.'],
 guy:['The spare key','guy','brown','You know I can’t shoot lightning, right?','Good. Lightning’s lousy at picking locks.','Guy found the service stairs. Keep that doorway clear.','Your spare key’s under the teapot.'],
 hard:['Fault lines','blue','pink','See that crack? One hit and this bridge folds.','Then stop jumping on it.','Yellow, that cut’s still open. Let me see it.','You can put the weight down now.'],
 true:['Two cups','yellow','violet','Why do you always set two cups out?','So you have to come back and wash yours.','Watch his hand. That’s where the spear came from when he hit Blue.','You owe me the washing up.'],
 real:['Roll call','pink','blue','If the lights go out, how do I find you?','Two knocks. Wait for two back. Nobody gets left behind.','Two knocks from the east stair. Blue’s got everyone clear.','Count again. Even him.']
 };
 function scene(bg,a,b,one,two){
  return [['bg',bg],actor(a,350),actor(b,780,-1),open,['walk',a,505,42],['cam',640,1.35],
   say(a,one),['wait',14],say(b,two),out];
 }
 const bridges={
 story:[['Still taking the quiet road?','Only if you’re walking with me.'],['How many lanterns did you see?','One more than there were doors.'],['You left your wet shoes in my clinic.','I was hoping you’d let me stay a while.']],
 easy:[['We can stop here a minute.','A minute. Then the bridge.'],['Watch the gaps between the lights.','There’s a path. I see it now.'],['Slow down. Count with me.','One. Two. I’m here.']],
 main:[['You’re doing my walk again.','Your left foot drags. I never noticed.'],['Can you copy a memory?','Only the parts that hurt.'],['Which of those voices is yours?','The one asking you to stay.']],
 guy:[['You picked a lock with a needle?','Two locks. One was on the inside.'],['Please tell me you brought the key.','I brought the door.'],['You kept the broken handle?','Only souvenir I could afford.']],
 hard:[['You’re bleeding through the bandage.','Tie it tighter. We’ve got stairs.'],['We get one shot at that bridge.','Then wait for my signal.'],['You flinch every time it rains.','Sounds like the roof giving way.']],
 true:[['I broke your cup.','Keep the pieces. I’ve got glue.'],['Your hand’s cold.','Then don’t let go.'],['What do I do while you’re healing me?','Keep your eyes on him. I’ll have my hands full.']],
 real:[['Two knocks on every door?','Every door. Even the ones we boarded up.'],['I heard someone under the street.','Knock back. I’ll find a way down.'],['How many people are in the shelter?','All of them. We need a bigger table.']]
 };
 const rescue={
 c10intro:['orange','yellow','My lantern just went dark. Can you hear me?','Two knocks. I hear you. Stay by the wall.'],
 c17post:['green','yellow','He pulled my shadow right out of me.','I’ve got your hand. Let him keep the shadow.'],
 c19intro:['yellow','blue','I can hear you, but I can’t see you.','Follow the knocking. The walls here are paper.'],
 c20intro:['pink','yellow','Green’s safe. His lantern’s still calling the others.','Leave it burning. They need a way back.'],
 c20post:['pink','blue','That rider nearly took my head off.','Duck sooner next time. Here, take my arm.'],
 c24post:['navy','blue','I can still steer. Give me the tiller.','With that wrist? You call the turns.'],
 c27post:['blue','yellow','Grim took our outlines. He thinks that’s enough.','Then keep talking. I can draw you from memory.'],
 c28intro:['yellow','green','I need a voice on the other side.','How about six? We’re coming through.'],
 f9post:[V,'orange','Ember, hold still. The blade missed your heart.','Put that in writing. Blue owes me lunch.'],
 f11pre:[B,'shadowpink','Pink answered my signal. You’re wearing a copy.','Then why are your hands shaking?'],
 f11post:[B,C,'It even knew her voice.','Listen. Two knocks. That’s the real Pink.'],
 f14intro:[Y,C,'Did Green get the kids out?','All of them. His shadow stayed behind.'],
 f14post:['green',Y,'Took your time getting my shadow back.','I liked you better without the attitude.'],
 f15pre:[Y,'motherS','You stole their shadows. I came for every last one.','Try taking mine.'],
 bluedeath:[['bg','shadow'],['rain',1],actor(B,540),actor(SOM,810,-1),actor(V,150),open,['pose',B,'kneel'],
  say(SOM,'Stay down.'),['sfx','heavy'],['wait',18],['sfx','heavy'],['dash',V,465,14],['aura',V,'#cf9aff'],
  say(V,'Two knocks. You really thought I’d miss that?'),['flash','#ebcdff',.7],['walk',B,330,44,true],
  say(B,'He’s got my shadow. Tell Yellow it isn’t me.'),out],
 f19intro:[V,Y,'Blue’s awake. He wants his shadow back.','Tell him I’m borrowing it for one more fight.'],
 f19pre:[Y,'shadowblue','Go on. Knock twice.','He never taught me how.']
 };
 function finale(mode,base,r){
  const end=base.slice(0,8);
  if(mode==='real')return end.concat([
   say(SOM,'I only wanted someone to remember me.'),say(Y,'Then live long enough to tell them your name.'),
   ['sfx','boom'],['shake',16],['cam',640,1],['aura',V,'#c899ff'],actor(B,1100,-1),
   ['dash',B,840,16],say(C,'Everyone’s out!'),say(V,r[6]),['pose',SOM,'idle'],
   ['walk',SOM,950,48,true],say(B,'Sombra. You’re coming with us. You’ve got a lot to answer for.'),out]);
  // Sombra is still alive. Keep his casting hand and the clinic pair in one shot.
  end[5]=actor(V,635,-1);
  end.push(['cam',530,1.35],['pose',Y,'hurt'],['fx','ink',540,492,'#b82a43'],
   ['pose',Y,'kneel'],say(C,'Yellow, your side!'),['walk',C,205,24,true],
   ['walk',V,603,16],['face',V,-1],['face',Y,1],['pose',V,'kneel'],say(V,'Hand here. Press down.'),
   ['aura',Y,'#cb99ff'],['wait',38],say(V,'There. Take a breath.'),
   ['pose',Y,'idle'],['aura',Y,null],['pose',SOM,'stance'],['fx','ink',725,485,'#15101c'],
   ['a','lastSpear',{x:720,y:483}],['wait',22],say(C,'His hand!'),['atk',SOM]);
  if(mode==='true')return end.concat([
   ['dash',V,375,12,true],['dash',Y,315,12,true],['tween','lastSpear',{x:490,y:535},14],
   ['clash',490,535],['del','lastSpear'],['ash',SOM],['wait',50],['cam',350,2],
   ['pose',V,'idle'],['face',V,-1],['face',Y,1],say(V,'You saw it.'),say(Y,'I was watching his hand. Just like you said.'),
   say(V,r[6]),out]);
  return end.concat([['tween','lastSpear',{x:603,y:503},12],['sfx','heavy'],['shake',12],
   ['pose',V,'hurt'],['del','lastSpear'],['fx','ink',603,503,'#741d38'],['wait',14],
   ['ash',SOM],['pose',V,'lie'],['pose',Y,'kneel'],['cam',565,2.1],
   say(Y,'Violet?'),['wait',24],say(V,'Did it close?'),say(Y,'Yeah. Look. It stopped bleeding.'),
   say(V,r[6]),say(V,'Promise you’ll still go home.'),say(Y,'I promise.'),['wait',28],say(Y,'Your turn. Tell me where to put my hands.'),
   ['wait',55],say(Y,'Violet, show me.'),['wait',85],['walk',C,485,52],
   ['pose',C,'kneel'],['wait',65],say(C,'Yellow... she’s gone.'),['wait',90],out]);
 }
 const drawActor=Cut.prototype.drawActor;
 Cut.prototype.drawActor=function(a,pose){
  if(a.id!=='lastSpear')return drawActor.apply(this,arguments);
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(-.09);
  ctx.fillStyle='#10091a';ctx.strokeStyle='#db99ef';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(40,-11);ctx.lineTo(32,-4);
  ctx.lineTo(110,-2);ctx.lineTo(110,2);ctx.lineTo(32,4);ctx.lineTo(40,11);
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 };
 function edit(name,base,mode){
  if(mode==='main'||mode==='guy'){
   const solo=soloScene(name,base,mode);
   if(solo)return solo;
  }
  const r=routes[mode]||routes.story;
  if(name==='c1intro'){const first=scene('night',...r.slice(1,5));first.splice(4,0,['cap',MODE(mode).name,r[0]]);return [['music','s_calm'],...first,['routeReset'],...base]}
  const bridge=['c7intro','c10intro','f1intro'].indexOf(name);
  if(bridge>=0){
   const pair=bridge===2?[Y,V]:r.slice(1,3);
   const original=mode==='real'&&name==='c10intro'?scene('night',...rescue.c10intro):base;
   return [...scene(['sky','night','rainy'][bridge],...pair,...(bridges[mode]||bridges.story)[bridge]),['routeReset'],...original];
  }
  if(name==='f20pre'){
   const k=base.findIndex(c=>c[0]==='cam');
   return [...base.slice(0,k),say(V,r[5]),...base.slice(k)];
  }
  if(name==='f20post'){
   const script=finale(mode,base,r);
   if(mode!=='guy'&&mode!=='main')return script;
   const lead=mode==='guy'?'guy':Y;
   return script.filter(c=>c[1]!==C||c[0]==='say').map(c=>{
    if(c[0]==='say'&&c[1]===C)return say('narr',c[2].startsWith('Yellow,')?'Blood seeps through the bandage.':c[2]==='His hand!'?'A spear forms in Sombra’s hand.':'Violet’s hand goes still.');
    const copy=c.slice();if(copy[1]===Y)copy[1]=lead;
    return copy;
   });
  }
  if(name==='__fc'&&(mode==='true'||mode==='real')){
   const ep=mode==='true'?scene('rainy',V,Y,'Two cups. One chipped. Still want that one?','Always. Slide over. I’ll dry.'):
    [['bg','sky'],...['pink',B,'orange','green',C,V,Y].map((id,i)=>actor(id,185+145*i,i>3?-1:1)),
     open,say('pink','Roll call!'),['sfx','heavy'],['wait',18],['sfx','heavy'],
     say(B,'Everybody answered.'),say(Y,'Good. Somebody help me find more chairs.'),['wait',70],out];
   return [...base.filter(c=>c[1]!=='epilogue'),['music','s_calm'],...ep];
  }
  if(mode!=='real')return base;
  if(rescue[name]){
   const v=rescue[name];return name==='bluedeath'?v:scene(base.find(c=>c[0]==='bg')?.[1]||'night',...v);
  }
  return base.map(c=>{
   if(c[0]==='ash')return ['walk',c[1],-90,72];
   if(c[0]!=='say')return c;
   if(c[2]==="...Blue would've liked it.")return say(Y,'Blue’s going to hate that name.');
   if(c[2].includes('nobody else has to die'))return say('narr','Blue draws Sombra out while Violet follows his signal.');
   if(c[2]==='Seven years, Pink.')return say(c[1],'Seven years, Pink. Still two knocks every morning.');
   if(c[2]==='Everyone says it gets easier.')return say(c[1],'You’d think I’d learn to wake up first.');
   if(c[2]==='...Everyone lies.')return say(c[1],'...Not once.');
   if(c[2].includes('buried Green'))return say(c[1],'Green is safe.');
   return c;
  });
 }
 const execute=Cut.prototype.exec;
 Cut.prototype.exec=function(step){
  if(step[0]==='routeReset'){
   this.order=[];this.actors={};
   return execute.call(this,['cam',640,1]);
  }
  return execute.apply(this,arguments);
 };
 const run=runCut;
 runCut=function(name,...args){
  const saved=S[name];
  if(!Array.isArray(saved))return run.call(this,name,...args);
  S[name]=edit(name,saved,CUR_MODE);
  try{return run.call(this,name,...args)}finally{S[name]=saved}
 };
 const credits=drawFinalCredits;
 drawFinalCredits=function(...args){
  const saved=FCRED.slice();
  try{
   if(CUR_MODE==='guy'||CUR_MODE==='main'){FCRED[17]=CUR_MODE==='guy'?'Guy':'Yellow';FCRED[18]='';FCRED[22]=FCRED[17]+' · Violet · Pink · Blue';}
   if(CUR_MODE==='true'){FCRED[14]='';FCRED[30]='Two cups. Every morning.'}
   if(CUR_MODE==='real'){FCRED[9]='EVERYONE CAME HOME';FCRED[30]='Two knocks. Two back.'}
   return credits.apply(this,args);
  }finally{FCRED.splice(0,FCRED.length,...saved)}
 };
}
