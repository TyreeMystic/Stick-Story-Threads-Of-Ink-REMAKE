// ===================== v31: the songs =====================
// Phrases: one array per bar of [scale degree, length in 16ths] (null = rest). Degrees are relative to the key.
const NM_SONGS={
 // EPIC — a boss theme. Choir and timpani, a driving string ostinato, horns carrying the theme, then everything.
 epicBoss:{bpm:84,key:50,scale:'hminor',loop:1,sections:[
  {name:'intro',bars:4,chords:[0,0,5,4],parts:[
   {ins:'choir',layer:'choir',v:0.7,vowel:'oh',oct:0},{ins:'bass',layer:'base',v:0.8},
   {ins:'timp',layer:'drums',pat:'x...............',v:0.8},{ins:'timp',layer:'drums',pat:'............x.x.',v:0.5,every:2},{ins:'cymbal',layer:'drums',v:0.8}]},
  {name:'A',bars:8,chords:[0,5,3,4,0,5,6,4],parts:[
   {ins:'ostinato',layer:'base',pat:'X.x.x.X.x.x.x.x.',fig:[0,1,2,1],v:0.85},{ins:'bass',layer:'base',v:0.75},{ins:'pad',layer:'base',v:0.6,oct:0},
   {ins:'taiko',layer:'drums',pat:'X.......x...x...',v:0.9},{ins:'timp',layer:'drums',pat:'X.......X.......',v:0.6},
   {ins:'melody',layer:'lead',voice:'brass',oct:0,v:0.9,phrase:[
     [[0,4],[2,2],[4,2],[5,6],[4,2]],[[3,6],[2,2],[1,4],[0,4]],[[-1,4],[0,4],[2,4],[3,4]],[[4,12],[null,4]],
     [[0,4],[2,2],[4,2],[7,6],[6,2]],[[5,6],[4,2],[3,4],[2,4]],[[3,4],[2,4],[1,4],[2,4]],[[-1,12],[null,4]]]},
   {ins:'cymbal',layer:'drums',v:0.7}]},
  {name:'B',bars:8,chords:[5,6,0,4,5,6,4,4],parts:[
   {ins:'ostinato',layer:'base',pat:'XxxxXxxxXxxxXxxx',fig:[0,1,2,1],v:0.85},{ins:'bass',layer:'base',v:0.8},
   {ins:'choir',layer:'choir',v:0.95,vowel:'ah',oct:0},{ins:'brass',layer:'brass',stab:true,pat:'X.....x.X.......',v:0.85,oct:-1},
   {ins:'taiko',layer:'drums',pat:'X..x..X.x.X.x...',v:1},{ins:'snare',layer:'drums',pat:'....x.......xxxx',v:0.6},{ins:'timp',layer:'drums',pat:'X.....X.........',v:0.8},
   {ins:'melody',layer:'lead',voice:'choir',oct:1,v:0.8,phrase:[
     [[0,8],[2,4],[4,4]],[[5,8],[4,8]],[[2,8],[4,4],[2,4]],[[1,16]],
     [[0,8],[2,4],[4,4]],[[7,8],[6,8]],[[5,4],[4,4],[3,4],[2,4]],[[-1,16]]]},
   {ins:'cymbal',layer:'drums',v:1}]}]},
 // SAD — piano alone, then a cello carrying the melody, then the strings rise and fall away.
 sadTheme:{bpm:66,key:57,scale:'minor',loop:1,sections:[
  {name:'intro',bars:4,chords:[0,5,3,4],parts:[{ins:'piano',layer:'base',pat:'x.x.x.x.x.x.x.x.',arp:[0,1,2,1,3,1,2,1],v:0.75,oct:0}]},
  {name:'A',bars:8,chords:[0,5,3,4,0,5,3,4],parts:[
   {ins:'piano',layer:'base',pat:'x.x.x.x.x.x.x.x.',arp:[0,1,2,1,3,1,2,1],v:0.65,oct:0},{ins:'pad',layer:'pad',v:0.45,oct:-1,att:1.2,bright:0.2},
   {ins:'melody',layer:'lead',voice:'cello',oct:0,v:0.9,phrase:[
     [[4,6],[3,2],[2,8]],[[0,6],[2,2],[4,8]],[[5,4],[4,4],[3,4],[2,4]],[[1,12],[null,4]],
     [[4,6],[5,2],[7,8]],[[6,6],[5,2],[4,8]],[[3,4],[2,4],[1,4],[2,4]],[[0,12],[null,4]]]}]},
  {name:'B',bars:8,chords:[3,4,0,5,3,4,0,0],parts:[
   {ins:'piano',layer:'base',pat:'x...x...x...x...',arp:[0,2,1,2],v:0.6,oct:0},{ins:'pad',layer:'pad',v:0.6,oct:0,att:1,bright:0.3},{ins:'bass',layer:'pad',v:0.4,oct:-2},
   {ins:'melody',layer:'lead',voice:'strings',oct:1,v:0.85,phrase:[
     [[2,8],[3,4],[4,4]],[[5,12],[4,4]],[[2,8],[0,8]],[[-1,16]],
     [[2,8],[3,4],[4,4]],[[7,8],[6,4],[5,4]],[[4,8],[2,8]],[[0,16]]]},
   {ins:'bell',layer:'pad',pat:'x...............',v:0.5,oct:2}]}]}
};
