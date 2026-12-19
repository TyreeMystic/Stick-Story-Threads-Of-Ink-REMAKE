// Small dialogue edits keep the original events and speaker order intact.
const SCENE_LINES={
 ct_intro:{
  'I LIKE predictable.':'Predictable is underrated.',
  'Nope. Nope nope nope.':'Nope. I am leaving. Right now.'
 },
 ct_reveal:{
  '*pant* ...Storeroom. Dead end. Great. GREAT.':'*pant* A storeroom. One door. Of course.',
  "Relax. Wasn't me chasing you. I was chasing IT. ...You're quick, for a guy with no powers.":
   "Easy. I was chasing the thing behind you. You're quick, though. No powers at all?",
  'What do you want?':'Then what do you want from me?',
  'Deal. Cross my heart.':'Deal. You have my word.',
  '(He did not cross his heart.)':'(He did not look especially sincere.)'
 },
 ct_post:{
  '...It didn\'t do that when I touched it.':'It never reached for me like that.',
  'What IS that thing? Why did it move to you?':'What is it? Why did it reach for you?',
  'Bye, Guy!':'Take care, Guy. Get that lock fixed.'
 },
 cr_intro:{
  'Hello? ...Anyone?':'Hello? Pink? Can you hear me?',
  'Don\'t talk. Save it. I\'ve got you.':'Easy. You can save your breath. I have you.',
  'Yeah, well. It\'s cold in here.':'Yeah. It is cold in here. Just hold on.'
 },
 cr_post:{
  '...There. Right there. Pink. That\'s the way out.':'There. See the light, Pink? That is the way out.',
  'Not without you. Never without you.':'I am not leaving you here. Not after all this.',
  'He got us out. ...No. I got us out. Yellow— help me. She\'s not waking up.':
   'He got us out. No. I got us out. Yellow, help me. She is not waking up.',
  '...Blue carried me. The whole way.':'Blue carried me. I thought he would have to put me down. He never did.',
  'Told you. Never without you.':'I told you I would stay.'
 }
};
for(const [id,lines] of Object.entries(SCENE_LINES)){
 const scene=S[id];if(!Array.isArray(scene))continue;
 for(const step of scene)if(Array.isArray(step)&&step[0]==='say'&&Object.hasOwn(lines,step[2]))step[2]=lines[step[2]];
}
