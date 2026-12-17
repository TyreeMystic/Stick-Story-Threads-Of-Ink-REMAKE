// ===================== v31.6: EVERY CHANGE CAN GO BACK TO THE ORIGINAL =====================
function scNew(){return !(typeof G!=='undefined'&&G.save&&G.save.set&&G.save.set.scarfTie==='old');}
function lanOn(){return !(G.save&&G.save.set&&G.save.set.lanterns==='off');}
const CLASSIC_ROWS=[
 // name, save key, group, [values], labels, tip
 ['Title logo','logo','DISPLAY',['new','old'],{new:'New',old:'Old'},'New: the 3D ink logo with Blue and Yellow. Old: the original logo.'],
 ['Ending menu','endMenu','DISPLAY',['new','old'],{new:'New (storm & city)',old:'Old'},'The title screen after you finish the game.'],
 ['Scarves','scarfTie','DISPLAY',['new','old'],{new:'Wrapped, tail at the back',old:'Old'},'New: scarves wrap the neck and flow from the back of the wrap. Old: the original scarf.'],
 ['Gun look','gunLook','DISPLAY',['new','old'],{new:'Real gun',old:'Old (line)'},'How the Gunners\' (and Red\'s) guns are drawn.'],
 ['Spike hits','spikes','GAMEPLAY',['new','old'],{new:'Bounce off (1 damage)',old:'Old (back to the checkpoint)'},'New: spikes bounce you off and hurt. Old: you warp back like before.'],
 ['Ambush self-defence','selfDef','GAMEPLAY',['on','off'],{on:'On',off:'Off'},'On: if an ambush jumps you before you\'ve killed anyone, those kills don\'t count, so P rank is still possible.'],
 ['Pink\'s lanterns','lanterns','GAMEPLAY',['on','off'],{on:'On',off:'Off (original)'},'In "Carried": lanterns lift the ink off Pink, and she collapses instead of failing the chapter.']];
{const _si=settingsItems;settingsItems=function(){const s=G.save.set,out=_si();
  for(const [name,key,group,vals,labels,tip] of CLASSIC_ROWS){const cur=s[key]||vals[0];
   const cyc=()=>{const i=vals.indexOf(s[key]||vals[0]);s[key]=vals[(i+1)%vals.length];saveGame();};
   let at=-1;for(let i=out.length-1;i>=0;i--)if(out[i].group===group){at=i+1;break;}if(at<0)at=out.length;
   out.splice(at,0,{name,label:name+': '+labels[cur],value:labels[cur],adj:cyc,act:cyc,group});SET_TIPS[name]=tip;}
  return out;};}
