// Hold the Line: split the flat pursuit into two encounters and a safe rally point.
{
 const chapter=CHAPTERS[ESC_I];
 chapter.w=150;
 chapter.spec=chapter.spec.slice(0,chapter.spec.findIndex(o=>o[0]==='g'&&o[1]===78)).concat([
  ['g',78,150,15],['c',81],
  ['p',87,12,5],['p',95,10,6],['p',105,12,4],
  ['e','k',90],['e','f',99,7],['e','j',106],
  ['c',114],['p',120,12,5],['p',128,11,5],
  ['e','b',121],['e','u',132],['e','g',137],['c',146]
 ]);
 Object.assign(BOSSES.inkhound,{outline:'#eddbbd',aura:'#984454',
  acc:{...BOSSES.inkhound.acc,hornC:'#ff967a'}});
 const play=updPlay;
 updPlay=function(){
  const p=G.player,L=G.L;
  if(G.chIdx===ESC_I&&G.state==='play'&&p&&!p.dead&&L&&!G.ending&&!G.training&&!G.rush&&!G.course){
   const gate=L.arenaX*TILE;
   if(G.bossStarted||p.x>=gate-2*TILE){
    // Don't let a lost escort timer reset an active encounter.
    if(ESC.mode==='bolt')escReset();
    if(!G.bossStarted)L.doorLocked=false;
    let b=G.boss;
    if(!b||(!b.dead&&(!Number.isFinite(b.x+b.y+b.hp)||b.y>AR.floor+400))){
     b=G.boss=makeBoss('inkhound');
     G.bossCard=null;
    }
    if(G.bossStarted&&!b.dead&&b.state==='wait'&&(!G.bossCard||G.bossCard.t>=100))bossIntro();
   }
  }
  return play();
 };
}
