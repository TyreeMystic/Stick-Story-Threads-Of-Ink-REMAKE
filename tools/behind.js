// ===================== v32.4: "behind the body" hook =====================
// Lets later patches draw things BEHIND a character (weapons on the back, Green's pole, capes, wings).
// behindPush({x,minA,fn}) right before a character is drawn: when that body's drawStick call comes through,
// its joints are worked out first (off-screen), fn(joints) draws behind it, then the body is drawn on top.
// Installed before every other patch, so it sees the final pose. Several characters can be waiting at once.
const BEH=[];const _BDUMMY=document.createElement('canvas').getContext('2d');
function behindPush(e){if(e)BEH.push(e);return e;}
function behindDrop(e){const i=BEH.indexOf(e);if(i>=0)BEH.splice(i,1);}
{const _b=drawStick;drawStick=function(o){
  if(BEH.length&&o){for(let i=BEH.length-1;i>=0;i--){const B=BEH[i];if(Math.abs(o.x-B.x)<0.5&&(o.alpha==null||o.alpha>=B.minA)){BEH.splice(i,1);let r0=null;try{withCtx(_BDUMMY,()=>{_BDUMMY.setTransform(ctx.getTransform());r0=_b(o);});if(r0)B.fn(r0,o);}catch(e){}break;}}}
  return _b.apply(this,arguments);};}
