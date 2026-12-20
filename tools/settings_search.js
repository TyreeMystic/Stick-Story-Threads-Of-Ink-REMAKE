// Search every settings tab, including the graphics options.
function settingsIndex(){
 const old=SETUI.tab,out=[];
 try{for(let tab=0;tab<SET_TABS.length;tab++){
  SETUI.tab=tab;setRows().forEach((row,index)=>{if(!row.head&&row.name)out.push({tab,index,name:row.name,tip:row.tip||''});});
 }}finally{SETUI.tab=old;}
 return out;
}
function settingsGoTo(item){
 if(!item)return;
 SETUI.tab=item.tab;SETUI.sel=item.index;SETUI.scroll=Math.max(0,item.index-3);
}
function settingsSearchOpen(){
 if(document.getElementById('stick-settings-search'))return;
 const entries=settingsIndex(),d=document.createElement('dialog'),input=document.createElement('input'),list=document.createElement('div');
 d.id='stick-settings-search';d.style.cssText='box-sizing:border-box;width:min(560px,90vw);max-height:80vh;background:#101421;color:#fff;border:1px solid #757f99;border-radius:12px;padding:22px;font:16px system-ui;box-shadow:0 12px 50px #0009';
 const title=document.createElement('h2');title.textContent='Find a setting';title.style.cssText='margin:0 0 14px;color:#fff';d.appendChild(title);
 input.type='search';input.placeholder='Search settings';input.setAttribute('aria-label','Search settings');
 input.style.cssText='box-sizing:border-box;width:100%;padding:11px;background:#0a0d18;color:white;border:1px solid #796b81;border-radius:6px;font:inherit';d.appendChild(input);
 list.style.cssText='max-height:45vh;overflow:auto;margin:12px 0';d.appendChild(list);
 let matches=[],focus=-1;
 const choose=i=>{if(matches[i]){settingsGoTo(matches[i]);d.close();}};
 const paint=()=>{
  const q=input.value.trim().toLowerCase();matches=entries.filter(e=>(e.name+' '+e.tip+' '+SET_TABS[e.tab].name).toLowerCase().includes(q));
  if(q){
   const score=e=>{const name=e.name.toLowerCase();
    return name===q?0:name.startsWith(q)?1:name.includes(q)?2:3;};
   matches.sort((a,b)=>score(a)-score(b));
  }
  focus=-1;list.replaceChildren();
  if(!matches.length){const empty=document.createElement('p');empty.textContent='No matching settings';list.appendChild(empty);return;}
  matches.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.textContent=e.name+'  ·  '+SET_TABS[e.tab].name;
   b.style.cssText='display:block;width:100%;text-align:left;margin:3px 0;padding:9px;background:#202637;color:#eee;border:1px solid #51445a;border-radius:5px;font:inherit;cursor:pointer';
   b.onclick=()=>choose(i);list.appendChild(b);});
 };
 input.addEventListener('input',paint);
 input.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();focus=clamp(focus+(e.key==='ArrowDown'?1:-1),0,matches.length-1);
   [...list.children].forEach((b,i)=>b.style.background=i===focus?'#51405b':'#202637');if(list.children[focus])list.children[focus].scrollIntoView({block:'nearest'});}
  if(e.key==='Enter'){e.preventDefault();choose(focus<0?0:focus);}
 });
 const close=document.createElement('button');close.textContent='Close';close.style.cssText='padding:8px 14px;background:#44374d;color:white;border:1px solid #796b81;border-radius:5px;cursor:pointer';
 close.onclick=()=>d.close();d.appendChild(close);
 d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('keyup',e=>e.stopPropagation());
 d.addEventListener('close',()=>{d.remove();Input.keys={};Input.taps={};Input.held={};Input.prev={};},{once:true});
 document.body.appendChild(d);paint();d.showModal();input.focus();
}
{const updateSettings=updSettings2;
 updSettings2=function(){
  const c=Input.click;if(c&&c.fresh&&c.x>=1060&&c.x<=1200&&c.y>=55&&c.y<=110){c.fresh=false;settingsSearchOpen();return;}
  return updateSettings.apply(this,arguments);
 };
}
addEventListener('keydown',e=>{
 if(G.state==='settings'&&e.key==='/'&&!document.getElementById('stick-settings-search')){
  e.preventDefault();Input.keys={};Input.taps={};settingsSearchOpen();
 }
});
