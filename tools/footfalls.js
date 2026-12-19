// Quiet, material-specific footfalls follow the character's contact frames.
const FOOT_SURFACES={
 night:[850,430,105,0.75],sky:[1450,650,145,0.8],
 hall:[700,310,95,0.9],sketch:[2200,950,170,0.65],
 void:[440,220,75,0.85],lava:[950,420,85,0.7],
 default:[1000,480,110,0.75]
};
const FOOT_THEME=new Map(Object.entries(THEMES).map(([name,theme])=>[theme,name]));
const FOOT_CONTACTS=new WeakMap();
function footSurface(theme){return FOOT_SURFACES[FOOT_THEME.get(theme)]||FOOT_SURFACES.default;}
function footfall(theme,hard,side){
 if(!AU.c||AU.c.state!=='running'||G.save.set.footfalls==='off')return;
 const s=footSurface(theme),level=G.save.set.footfalls==='low' ? .45 : 1;
 const v=(hard ? .16 : .075)*level,shift=side?1.04:.94;
 AU.noise(hard ? .12 : .055,s[0]*shift,s[1]*shift,v,'bandpass',null,null,s[3]);
 AU.tone(s[2]*shift,s[2]*.68,hard ? .12 : .045,'sine',v*.55);
}
{const step=Player.prototype.update;
 Player.prototype.update=function(){
  const r=step.apply(this,arguments),m=this.__motion;
  if(this!==G.player||G.state!=='play'||this.dead||!m||m.step!==0)return r;
  const last=FOOT_CONTACTS.get(this);
  if(last!=null&&m.tick-last<5)return r;
  FOOT_CONTACTS.set(this,m.tick);
  footfall(G.L&&G.L.theme,!!m.land,m.foot);return r;
 };
}
{const items=settingsItems;settingsItems=function(){
 const a=items(),s=G.save.set,values=['off','low','normal'];
 const cycle=d=>{const i=values.indexOf(s.footfalls||'normal');
  s.footfalls=values[(Math.max(0,i)+d+values.length)%values.length];saveGame();};
 a.splice(4,0,{name:'Footfalls',group:'AUDIO',label:'Footfalls',
  value:(s.footfalls||'normal').toUpperCase(),adj:cycle,act:()=>cycle(1)});
 SET_TIPS['Footfalls']='Adjust the volume of footsteps and landings on different surfaces.';return a;
};}
