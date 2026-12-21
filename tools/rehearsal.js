// Local rehearsal only. Hit test the animated gold Y, not the whole logo.
{
 let hits=0,box=null,practice=false;
 const logo=newLogo;
 newLogo=function(cx,cy,scale,t,a){
  const result=logo.apply(this,arguments),y=NL.lastS2?.[4],s=scale*1.05;
  if(G.state==='title'&&y&&a>0){
   box={x:cx+(y.x-500)*s,y:cy+(y.top-270)*s+Math.sin(t*.04)*3,
    w:y.w*s,h:(y.base-y.top)*s};
  }
  return result;
 };
 const screen=document.getElementById('c');
 function panel(){
  const d=document.createElement('dialog');
  d.id='stick-admin';
  d.style.cssText='color:#fff7de;background:#15121d;border:1px solid #fed375;border-radius:16px;padding:24px;width:min(410px,82vw);font:16px Segoe UI';
  d.innerHTML='<style>#stick-admin::backdrop{background:#060513bb}#stick-admin button,#stick-admin select{background:#302a40;color:white;border:0;border-radius:7px;padding:11px;margin:4px;font:inherit}#stick-admin button:hover,#stick-admin button:focus{background:#ffe290;color:#251e18}#stick-admin select{width:97%}#stick-admin button:disabled{opacity:.4}</style><strong style="color:#ffda75">ADMIN / REHEARSAL</strong><p>Offline practice. Progress will not be saved.</p><select aria-label="Story mode"></select><select aria-label="Chapter"></select><p>Play</p>';
  const [mode,chapter]=d.querySelectorAll('select');
  for(const m of MODES)mode.add(new Option(m.name,m.id));
  mode.value=CUR_MODE;
  CHAPTERS.map((c,i)=>i).filter(i=>CHAPTERS[i]&&CH_CUTS[i]).sort((a,b)=>dispCh(a+1)-dispCh(b+1))
   .forEach(i=>chapter.add(new Option(dispCh(i+1)+'   '+CHAPTERS[i].name,i)));
  function button(label,fn){
   const el=document.createElement('button');el.textContent=label;el.onclick=fn;d.append(el);return el;
  }
  const returnHome=()=>location.reload();
  function start(kind){
   const i=Number(chapter.value);
   if(coopActive()||G.state!=='title')return d.close();
   practice=true;saveGame=()=>{};G.__noSave=true;G.save=structuredClone(G.save);
   CUR_MODE=mode.value;G.chIdx=i;G.pickDirect=true;G.fade=null;d.close();
   const exit=document.createElement('button');
   exit.textContent='Exit practice';exit.style.cssText='position:fixed;right:10px;bottom:8px;padding:7px 12px;border-radius:8px;background:#241c32;color:#ffda75;border:1px solid #ffda75;z-index:9999';
   exit.onclick=returnHome;document.body.append(exit);
   if(kind==='level')startChapter(i);
   else if(kind==='boss'){G.rush={k:0,t:0,deaths:0,splits:[],list:[i],ret:0};brLoad()}
   else if(kind==='ending'){
    G.chIdx=49;runCut('f20post',()=>{S.__fc=[['anim','epilogue',560]];runCut('__fc',returnHome)});
   }else runCut(CH_CUTS[i][kind],returnHome);
  }
  button('Chapter',()=>start('level'));
  const boss=button('Boss practice',()=>start('boss'));
  button('Intro',()=>start(0));button('Aftermath',()=>start(2));button('Final ending',()=>start('ending'));
  chapter.onchange=()=>{const i=Number(chapter.value);boss.disabled=[CONT_I,CARRY_I].includes(i)||CHAPTERS[i].boss==='sombraX'};
  chapter.onchange();button('Close',()=>d.close());
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }
 window.addEventListener('pointerdown',e=>{
  if(G.state!=='title'||practice||coopActive()||G.mp?.open||!box||e.target!==screen||e.button!==0){hits=0;return}
  const r=screen.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  if(x<box.x-3||x>box.x+box.w+3||y<box.y-4||y>box.y+box.h+7){hits=0;return}
  e.stopImmediatePropagation();e.preventDefault();
  if(++hits===10){hits=0;panel()}
 },true);
 const updateGame=update;
 update=function(){
  if(document.getElementById('stick-admin'))return;
  if(G.state!=='title')hits=0;
  if(practice&&['title','hub','storyend','rushres'].includes(G.state)){location.reload();return}
  return updateGame.apply(this,arguments);
 };
}
