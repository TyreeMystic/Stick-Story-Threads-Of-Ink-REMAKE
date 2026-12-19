// Optional conversations with choices and persistent memories.
const MEMORY_LINES={
 blue:['I keep a map of the places we have been. There are still blank spaces.',
  ['Ask about the blank spaces','Those are the places I want us to see together.'],
  ['Offer to help draw it','Good. Your handwriting is better than mine.']],
 yellow:['I can remember a move after seeing it once. People are harder to read.',
  ['Ask what helps','Give me a little time. And tell me when I am wrong.'],
  ['Suggest a break','A break sounds wonderful. Just five minutes.']],
 pink:['I found a quiet spot where you can see the whole skyline.',
  ['Ask to visit','I will show you the way when we get back.'],
  ['Ask about the view','At dusk the windows look like little stars.']],
 brown:['I repaired the loose step again. It will probably complain tomorrow.',
  ['Offer a hand','There is a spare tool in the hall. We can make it a proper job.'],
  ['Thank him','Somebody has to keep this place standing.']],
 navy:['A good route has an exit you can see before you need it.',
  ['Ask for advice','Look ahead, then look back. The return path matters too.'],
  ['Ask about training','Slow is fine. Make each step deliberate.']],
 green:['The house is quiet tonight. I like hearing everyone come home.',
  ['Share the feeling','It makes the long trips worth it.'],
  ['Ask about tomorrow','Tomorrow can wait until morning.']],
 orange:['I tried making a meal for everyone. The pan might need replacing.',
  ['Offer to taste it','A brave volunteer! I respect that.'],
  ['Suggest another try','Next time we are writing down the recipe.']],
 cyan:['I have been collecting sketches of the places we pass.',
  ['Ask to see them','The odd little details are my favorite part.'],
  ['Suggest a group sketch','Yes. Everyone gets one corner of the page.']],
 gold:['I rehearsed a heroic entrance. The doorway was too narrow.',
  ['Ask for a demonstration','All right. Stand back and prepare to be impressed.'],
  ['Laugh with him','Fine. The doorway wins this round.']]
};
function memoryList(){
 const h=G.hub;if(!h||!Array.isArray(h.cast))return [];
 return [...new Set(h.cast.map(c=>c.id))].filter(id=>id!==h.lead&&MEMORY_LINES[id]);
}
function memoryOpen(){
 G.memUI={ids:memoryList(),index:0,phase:'people',choice:0};G.state='memoryTalk';G.menuSel=0;G.hub.menu=null;
}
function memoryClose(){G.memUI=null;G.state='hub';G.menuSel=0;}
function memoryPick(i){const m=G.memUI;m.index=i;m.phase='choice';m.choice=0;G.menuSel=0;}
function memoryAnswer(i){
 const m=G.memUI,id=m.ids[m.index];m.choice=i;m.phase='reply';G.menuSel=0;
 const records=G.save.companionMemories||(G.save.companionMemories={});
 records[id]=(records[id]||0)|(1<<i);saveGame();
}
function memoryName(id){
 const name=(CHARS[id]&&CHARS[id].name)||id;
 return name+((G.save.companionMemories||{})[id]?'  ◆':'');
}
{const menu=hubMenuItems;hubMenuItems=function(){
 const a=menu();if(memoryList().length)a.splice(1,0,{label:'Spend time with companions',act:memoryOpen});return a;
};}
{const u=update,d=draw;
 update=function(){
  if(G.state!=='memoryTalk')return u.apply(this,arguments);
  G.t++;const m=G.memUI;
  if(pressed('back')||pressed('pause')){
   if(m.phase==='people')memoryClose();else{m.phase='people';G.menuSel=m.index;}return;
  }
  if(m.phase==='reply'){if(pressed('confirm')||takeClick()){m.phase='people';G.menuSel=m.index;}return;}
  const items=m.phase==='people'?m.ids.map((id,i)=>({label:memoryName(id),act:()=>memoryPick(i)})):
   MEMORY_LINES[m.ids[m.index]].slice(1).map((a,i)=>({label:a[0],act:()=>memoryAnswer(i)}));
  menuUpdate(items);
 };
 draw=function(){
  if(G.state!=='memoryTalk')return d.apply(this,arguments);
  const m=G.memUI;ctx.setTransform(RS,0,0,RS,0,0);
  drawHub();ctx.fillStyle='rgba(19,14,27,.76)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292232';ctx.fillRect(115,85,W-230,H-170);
  ctx.strokeStyle='#b89563';ctx.lineWidth=2;ctx.strokeRect(127,97,W-254,H-194);
  text('COMPANION JOURNAL',W/2,145,32,'#f3d49b','center',FONT,'900');
  if(m.phase==='people'){
   const a=m.ids.map(id=>({label:memoryName(id)}));
   menuDraw(a,W/2,210,45,24,'center');
   text('◆  A memory collected',W-155,H-110,15,'#f3d49b','right');
  }else{
   const id=m.ids[m.index],line=MEMORY_LINES[id],C=CHARS[id]||{};
   portrait(id,245,265,48);text((C.name||id).toUpperCase(),320,230,20,C.color||'#fff','left',FONT,'900');
   const msg=m.phase==='reply'?line[m.choice+1][1]:line[0];
   const rows=wrapText(msg,700,23);rows.forEach((s,i)=>text(s,320,270+i*30,23,'#fff','left'));
   if(m.phase==='choice')menuDraw(line.slice(1).map(a=>({label:a[0]})),W/2,430,65,24,'center');
   else text('Confirm to return to companions',W/2,560,20,'#d5c8da','center');
  }
  text('Back to return',W/2,H-110,16,'#d5c8da','center');
 };
}
