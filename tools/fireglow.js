// ---------- v36.2: softer fire glow ----------
// Fire (Orange's moves, Sombra's meteors, fire hazards) lit the screen so much the attacks were hard to read.
// Fire particles draw a bit smaller and see-through, and fire-coloured lights are dimmer. Lightning keeps full brightness.
// Setting: Display → Fire glow: Soft / Bright (old).
function fireSoftOn(){return (G.save.set.fireGlow||'soft')==='soft';}
function fireSoftA(){return fireSoftOn()?0.7:1;}
function fireSoftS(){return fireSoftOn()?0.78:1;}
const FG_HUE={};
function fgIsFire(col){if(!col||col[0]!=='#'||col.length<7)return false;if(FG_HUE[col]!=null)return FG_HUE[col];
 const r=parseInt(col.slice(1,3),16)/255,g=parseInt(col.slice(3,5),16)/255,b=parseInt(col.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);
 let h=0;if(mx===mn)h=-1;else if(mx===r)h=60*(((g-b)/(mx-mn))%6);else if(mx===g)h=60*((b-r)/(mx-mn)+2);else h=60*((r-g)/(mx-mn)+4);if(h<0&&h!==-1)h+=360;
 return FG_HUE[col]=(h>=12&&h<=58&&mx>0.5&&(mx-mn)/mx>0.45);}
const FG_BOLT=/bolt|storm|light|thun|zap|chain|spark|volt|shock/;
function fgObjFire(o){return fgIsFire(o.color||'#ff9a50')&&!FG_BOLT.test((o.kind||'')+' '+(o.style||''));}
{const _sl=sceneLights;sceneLights=function(){const fresh=LIGHTS_T!==G.t;const L=_sl.apply(this,arguments);
 if(fresh&&fireSoftOn()){const fire=[];for(const h of (G.hazards||[]).slice(0,8))fire.push(fgObjFire(h));for(const o of (G.projs||[]))if(!o.dead)fire.push(fgObjFire(o));
  // hazard + projectile lights sit right before any extra lights
  const start=L.length-(L.__extra|0)-fire.length;for(let i=0;i<fire.length;i++){const l=L[start+i];if(l&&fire[i]&&!l.src){l.s*=0.45;l.r*=0.75;}}}
 return L;};}
{const _el=typeof extraLights==='function'?extraLights:null;extraLights=function(L){const n=L.length;if(_el)_el(L);L.__extra=L.length-n;};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>(s.fireGlow||'soft')==='soft'?'Soft':'Bright (old)';
  const cyc=()=>{s.fireGlow=(s.fireGlow||'soft')==='soft'?'bright':'soft';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Fire glow',label:'Fire glow: '+v(),value:v(),adj:cyc,act:cyc,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Fire glow']="Soft: fire moves and meteors glow less so you can see the attack. Lightning stays bright. Bright (old): the old full glow.";
  return out;};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const v=()=>s.speed==='off'?'Off (old)':'On';
  const cyc=()=>{s.speed=s.speed==='off'?'on':'off';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='DISPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Speed tweaks',label:'Speed tweaks: '+v(),value:v(),adj:cyc,act:cyc,group:'DISPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Speed tweaks']="On: lighting effects are reused between frames and the screen is read back less often, so the game runs smoother. Off (old): the old way.";
  return out;};}
