// Share game labels only. Never include player names, lobby codes or save data.
function stickActivity(){
 const run=Hollow.current;
 if(document.querySelector('iframe[title="Jet to the Top"]'))return {details:'Playing Jet to the Top',state:'House arcade'};
 if(G.state==='hollow'&&run)return {details:'Loopbreakers • Hollow Choir',state:run.mode==='refuge'?'In the refuge':'Floor '+run.floor};
 if(G.state==='hub')return {details:'Between chapters',state:'At the house'};
 if(G.state==='pause')return {details:'Taking a break',state:'Paused'};
 if(G.state==='play'||G.state==='cut'){
  if(G.course)return {details:'Traversal',state:ROUTE_COURSES[G.course.id]?.name||'Climbing'};
  if(G.training)return {details:'Training',state:'Practicing combat'};
  const details=G.rush?'Boss Rush':CHAPTERS[G.chIdx]?.name||'Story mode';
  return {details,state:G.bossStarted&&G.boss&&!G.boss.dead?'Fighting '+G.boss.name:G.state==='cut'?'Watching a cutscene':'Exploring'};
 }
 return {details:'Threads of Ink',state:'In the menus'};
}
if(window.stickApp?.discord){
 const items=settingsItems, key='stick-discord-enabled';
 let enabled=stickApp.discordReady&&localStorage.getItem(key)==='yes',last='';
 function sync(){
  if(!enabled)return;
  const data=stickActivity(),next=JSON.stringify(data);
  if(next!==last){stickApp.discord(data);last=next}
 }
 function toggle(){
  if(!stickApp.discordReady){toast('Discord application ID needed');return}
  enabled=!enabled;localStorage.setItem(key,enabled?'yes':'no');
  last='';if(enabled)sync();else stickApp.discord(null);
 }
 SET_TIPS['Discord Rich Presence']='Show your chapter, boss or mode on your Discord profile.';
 settingsItems=function(){
  const rows=items.apply(this,arguments);
  const value=!stickApp.discordReady?'Not configured':enabled?'On':'Off';
  rows.unshift({name:'Discord Rich Presence',label:'Discord Rich Presence: '+value,value,act:toggle,adj:toggle});
  return rows;
 };
 setInterval(sync,3000);
}
