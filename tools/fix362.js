// ---------- v36.4: steady shadows + The Container can be finished ----------
// Shadows: each character's shadow used to snap to whichever light was strongest that frame, so it flickered when two
// lights were close or a fire flickered. Now the direction and strength ease over a few frames. Setting: Graphics → Steady shadows.
// The Container: the laundromat fight only ended when EVERY enemy in the level was down, including the street enemies
// you're meant to sneak past, so it could never finish. Now only the laundromat counts. Setting: Gameplay → Container fix.
function shSteady(){return (G.save.set.shSteady||'on')==='on';}
{const _sl=shadowLight;shadowLight=function(self){const T=_sl.apply(this,arguments);if(!shSteady()||!self)return T;
  const d=Math.hypot(T.x,T.y)||1,tx=T.x/d,ty=T.y/d;let S=self.__shL;
  if(!S||Math.abs(G.t-S.t)>20){S=self.__shL={x:tx,y:ty,k:T.k,t:G.t};}
  else if(S.t!==G.t){const a=0.12;S.x+=(tx-S.x)*a;S.y+=(ty-S.y)*a;S.k+=(T.k-S.k)*a;S.t=G.t;}
  const m=Math.hypot(S.x,S.y)||1;return {x:S.x/m*d,y:S.y/m*d,k:S.k};};}
{const _lp=litParams;litParams=function(self){const T=_lp.apply(this,arguments);if(!shSteady()||!self)return T;let S=self.__litS;
  if(!S||Math.abs(G.t-S.t)>20){S=self.__litS={ux:T.ux,uy:T.uy,t:G.t};}
  else if(S.t!==G.t){S.ux+=(T.ux-S.ux)*0.15;S.uy+=(T.uy-S.uy)*0.15;S.t=G.t;}
  const m=Math.hypot(S.ux,S.uy)||1;return Object.assign({},T,{ux:S.ux/m,uy:S.uy/m});};}
function ctFixOn(){return (G.save.set.ctFix||'on')==='on';}
{const X=CHX[CONT_I],_pre=X.pre;X.pre=function(){
  if(ctFixOn()&&CT.act===3)for(const e of G.enemies)if(!e.dead&&e.cx<141*TILE){e.dead=true;e.__counted=true;e.__fell=true;e.hp=0;}
  return _pre.apply(this,arguments);};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  const c1=()=>{s.shSteady=(s.shSteady||'on')==='on'?'off':'on';saveGame();},c2=()=>{s.ctFix=(s.ctFix||'on')==='on'?'off':'on';saveGame();};
  const v1=(s.shSteady||'on')==='on'?'On':'Off (old)',v2=(s.ctFix||'on')==='on'?'On':'Off (old)';
  const put=(grp,it)=>{let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group===grp){at=i+1;break;}if(at<0)at=out.length;out.splice(at,0,it);};
  put('DISPLAY',{name:'Steady shadows',label:'Steady shadows: '+v1,value:v1,adj:c1,act:c1,group:'DISPLAY'});
  put('GAMEPLAY',{name:'Container fix',label:'Container fix: '+v2,value:v2,adj:c2,act:c2,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined'){SET_TIPS['Steady shadows']="On: character shadows and rim light turn smoothly when the nearest light changes, instead of flickering. Off (old): they snap.";
   SET_TIPS['Container fix']="On: in The Container, the laundromat fight ends when the laundromat enemies are down, even if you snuck past the street ones. Off (old): every enemy in the level had to be down.";}
  return out;};}
