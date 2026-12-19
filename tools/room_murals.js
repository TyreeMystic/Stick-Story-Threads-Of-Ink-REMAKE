// Painted panels in the hidden rooms. Bake them with the ground so they cost
// no extra drawing work while the player moves.
const MURAL_CACHE=new Map();
function roomMural(def){
 const id=SECRET_ROOMS.indexOf(def);if(id<0)return null;
 if(MURAL_CACHE.has(id))return MURAL_CACHE.get(id);
 const c=document.createElement('canvas');c.width=64;c.height=48;
 const g=c.getContext('2d'),ink='#29233b',rim='#78617b',gold='#d6a875',pale='#f1d6a4',teal='#80b9b6';
 const box=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
 const shape=(col,pts)=>{g.fillStyle=col;g.beginPath();g.moveTo(...pts[0]);
  for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill();};
 box(ink,2,6,60,40);box(rim,5,4,54,3);box(rim,2,8,3,34);box(rim,59,8,3,34);
 box(gold,7,9,50,2);box(rim,7,40,50,3);
 for(const x of [8,54])for(const y of [13,35])box(gold,x,y,2,2);
 if(id===0){
  box(gold,30,12,4,5);shape(rim,[[23,20],[32,15],[41,20],[39,36],[25,36]]);
  box(gold,24,20,16,3);box(pale,27,24,10,10);box(gold,25,35,14,3);
  box(ink,31,23,2,12);
 }else if(id===1){
  shape(teal,[[15,23],[32,28],[48,16],[39,34],[26,35]]);
  shape(pale,[[15,23],[32,28],[27,32]]);
  shape(gold,[[32,28],[48,16],[39,29],[35,33]]);
  box(pale,46,17,3,3);box(ink,47,18,1,1);
 }else if(id===2){
  for(const [x,y] of [[20,21],[32,15],[44,23],[26,34],[39,34]]){
   box(teal,x-2,y,5,1);box(pale,x,y-2,1,5);
  }
  shape(rim,[[20,24],[26,34],[39,34],[44,26],[38,33],[27,33]]);
  box(gold,31,23,3,3);
 }else if(id===3){
  for(let j=0;j<3;j++){
   const y=16+j*8;
   shape(j===1?pale:teal,[[14,y+4],[24,y],[36,y+3],[49,y-1],[39,y+6],[26,y+3]]);
  }
 }else{
  shape(gold,[[32,12],[43,19],[43,32],[32,39],[21,32],[21,19]]);
  shape(teal,[[32,16],[40,21],[40,30],[32,35],[24,30],[24,21]]);
  shape(pale,[[27,22],[36,18],[28,31],[26,29]]);
 }
 MURAL_CACHE.set(id,c);return c;
}
function paintRoomMurals(canvas,def){
 const panel=roomMural(def);if(!panel)return canvas;
 const g=canvas.getContext('2d');g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.72;
 for(const cell of [7,20,34]){
  if(cell>=def.gate-3)continue;
  g.drawImage(panel,cell*TILE,250+(cell===20?-24:0),192,144);
 }
 g.restore();return canvas;
}
