// Revised lines keep the plot beats and speaker order intact.
const DIALOGUE_PASS={
 blue:{
  "Too quiet. Feels like someone's watching us.":"You hear that? Even the streetlights stopped buzzing.",
  "...I'll find him. Whatever it takes.":"I don't know where he went. But I'll find him. I have to.",
  "You took Pink from me.":"You didn't even look back when she fell.",
  "Who is the leader?":"Tell me who gave you the order.",
  "Then I go up. Somewhere I can see the whole city.":"Then I'll find a roof high enough to see the whole city.",
  "Who are you two?":"You know my name. I don't know either of yours.",
  "Then that's where I'm going.":"The old tower, then. If he's there, I'm going in.",
  "You... you're the leader.":"All this time... it was you?",
  "Come on. The Eraser's close. I can feel the page thinning out.":"Stay close. The page is thinning here. One more step and we'll be at the edge.",
  "There. The edge of the page.":"There. That's where the ink stops."
 },
 pink:{
  "Long day. At least the road's quiet tonight.":"Long day. Come on, let's take the quiet road home.",
  "Don't jinx it.":"You said it out loud. Now we've got trouble.",
  "Every grave here is new.":"None of these graves have weathered. They were all dug recently.",
  "It's empty. He's not here.":"Nothing here. We missed him again.",
  "You haven't lost me.":"Yellow, listen to me. I'm still here."
 },
 red:{
  "You followed me? Brave. Stupid, but brave.":"You followed me all this way? I almost admire that.",
  "Then come and take her back.":"You want her back? Then get past me.",
  "Heh... you're stronger than you look.":"Heh. You're stronger than I gave you credit for.",
  "You'll meet him... when HE decides.":"He'll find you when he wants you. That's how this works."
 },
 yellow:{
  "Hey! You're the one who beat Red?":"Wait, you're Blue? The one who brought Red down?",
  "Yellow. That's Brown. We're hunting the same guy.":"I'm Yellow. That's Brown. We're looking for the same man you are.",
  "How can I be like you if you keep helping me?":"How am I supposed to learn if you keep catching me?",
  "I don't know... but it must be some kind of copy ability.":"I felt the move before you finished it. Then my body just... knew.",
  "Everyone who goes with me gets hurt.":"Every time someone stands beside me, they get hurt.",
  "I'M SICK OF EVERYONE DYING!":"I can't keep watching people die for me!",
  "Crossed out. Like we didn't count.":"Crossed out. Like we were never here."
 },
 brown:{
  "Whole city's talking about it.":"News travels fast when a tower shakes.",
  "Word is the leader keeps a giant at the old tower.":"The word is there's a giant guarding the old tower."
 },
 navy:{
  "You ready, Yellow?":"Ready to try again, Yellow?",
  "Then stop holding back. Get through the course. I'll be waiting at the end.":"Then find your own way through the course. I'll meet you at the end.",
  "What was that? You used my own move against me.":"That move was mine. How did you do it?",
  "It has been told that HE has unimaginable power. The leader. Black.":"They call him Black. Every story about his power ends the same way."
 },
 orange:{
  "I don't know what's wrong with you... running in alone like that.":"What were you thinking, going in alone? We were right behind you.",
  "We're with you. Whether you like it or not.":"Then let us stand beside you. That's our choice.",
  "A whole week and NOTHING tried to kill us. New record!":"A whole week without an emergency. I'm calling that a record."
 },
 cyan:{
  "Listen. He feels the pain that they feel. So if we beat them, he and they get weaker.":"They share his pain, and he shares theirs. If we weaken them, we weaken him too.",
  "One day. Then the three days are up.":"One day left. That's all we have before the deadline."
 },
 green:{
  "Those doodles... they look like US.":"Those drawings... that's us. Who put us on the page?",
  "I'll hold the margin. You two finish this.":"I'll keep the margin open. You two go on.",
  "There's too many. Go. I'll hold them here.":"There are too many. Keep moving. I'll buy you time."
 },
 magenta:{
  "That copy trick. It was MINE first.":"That copy trick? It was mine before it was yours.",
  "Heh... keep it. You'll need it where you're going.":"Keep it. You'll need every trick you have down there."
 }
};
for(const script of Object.values(S)){
 if(!Array.isArray(script))continue;
 for(const line of script){
  if(!Array.isArray(line)||line[0]!=='say')continue;
  const revised=DIALOGUE_PASS[line[1]]&&DIALOGUE_PASS[line[1]][line[2]];
  if(revised)line[2]=revised;
 }
}
