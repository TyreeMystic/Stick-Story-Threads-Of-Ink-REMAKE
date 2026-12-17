// ---------- v36.2: speed tweaks ----------
// Character rim-light filters used a slightly different number every frame, so the browser rebuilt the filter each time.
// They now snap to half-pixels and 5% alpha steps (looks the same, gets reused). The sky scan that reads the screen back
// runs every 1.5 s instead of every 0.5 s. Setting: Graphics → Speed tweaks: On / Off (old).
function spdOn(){return !(G.save&&G.save.set&&G.save.set.speed==='off');}
const SPD_COL=new Map();
function spdCol(c){let r=SPD_COL.get(c);if(r)return r;
 r=c.replace(/rgba\(([^,]+),([^,]+),([^,]+),([^)]+)\)/,(m,a,b,d,al)=>`rgba(${Math.round(+a)},${Math.round(+b)},${Math.round(+d)},${(Math.round(+al*20)/20).toFixed(2)})`);
 if(SPD_COL.size>4000)SPD_COL.clear();SPD_COL.set(c,r);return r;}
