// Optional conversations in the house, selected from the people present.
const COMPANION_LINES={
 blue:[["I keep thinking about the first day. Everything felt enormous.","Guess we know how to get around now."],["A little patience goes a long way. I should remember that."]],
 yellow:[["I tried timing the trip here. Then I got distracted by a door.","The door won."],["There is definitely a better route through town. I can feel it."]],
 pink:[["I like this place best when everyone is home.","Even when they're arguing downstairs."],["Next time we go out, let's take the scenic route."]],
 navy:[["A good plan leaves room for a bad surprise.","And a way home."],["I checked the map twice. The third time was for peace of mind."]],
 green:[["I found a quiet corner upstairs. I'm keeping its location secret.","Unless you need it."],["The house sounds different at night. Better, I think."]],
 gold:[["A trophy is nice. The story behind it is better."],["I have been practicing the heroic entrance. The hallway is too narrow."]],
 orange:[["You should see the sky from the roof sometime.","Actually, let's ask first."],["I miss the long walks. The short ones are growing on me."]],
 cyan:[["I drew a map of the rooms. There are more doors than rooms.","I am investigating."],["The smallest details are usually the most interesting."]],
 brown:[["Everything in this house needs a new hinge.","I'll get around to it."],["I brought a spare toolkit. Somebody always needs one."]],
 guy:[["I was going to tell a joke about the staircase.","It had too many steps."],["Excellent house. Very good doors. Big fan."]]
};
{const menu=hubMenuItems;
 hubMenuItems=function(){
  const a=menu(),h=G.hub;if(!h||!Array.isArray(h.cast))return a;
  const available=h.cast.filter(c=>c.id!==h.lead&&COMPANION_LINES[c.id]);
  if(!available.length)return a;
  a.splice(1,0,{label:'Catch up with companions',act:()=>{
   h.menu=null;const n=h.__catchup||0,c=available[n%available.length];
   h.__catchup=n+1;const lines=COMPANION_LINES[c.id];
   hubSay(c.id,lines[Math.floor(n/available.length)%lines.length]);
  }});
  return a;
 };
}
