// ---------- v36.0: enemies that die to pits, spikes or lava on their own don't count as kills ----------
// A death only counts if the player hit that enemy in the last 4 seconds. Setting: Gameplay → Falls count as kills.
function fkOn(){return (G.save.set.envKills||'new')!=='old';}
for(const C of [Fighter,Flyer]){const _u=C.prototype.update;C.prototype.update=function(){const was=this.__counted;const r=_u.apply(this,arguments);
 if(!was&&this.__counted&&!this.__fell&&!this.__sdDone&&fkOn()&&G.run&&!G.bossStarted){
  const lh=this.lastHit==null?-1e9:this.lastHit;
  if(G.t-lh>240){this.__fell=true;this.__envKill=true;G.run.kills=Math.max(0,G.run.kills-1);}}
 return r;};}
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();const N={new:'Only your hits',old:'Any death (old)'};
  const cyc=()=>{s.envKills=(s.envKills||'new')==='new'?'old':'new';saveGame();};
  let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group==='GAMEPLAY'){at=i+1;break;}if(at<0)at=out.length;
  out.splice(at,0,{name:'Kills count',label:'Kills count: '+N[s.envKills||'new'],value:N[s.envKills||'new'],adj:cyc,act:cyc,group:'GAMEPLAY'});
  if(typeof SET_TIPS!=='undefined')SET_TIPS['Kills count']="Only your hits: an enemy that falls into a pit or walks into spikes or lava on its own isn't your kill, so P rank stays possible. Any death (old): every enemy death counts.";
  return out;};}
