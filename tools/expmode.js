// ===================== EXPERIMENTAL MODE (experimental branch only) =====================
// This build is the experimental one, so Experimental Mode is ON out of the box (no keys to press).
// Press K five times (or Settings > Display) to turn it off; the choice is remembered between launches. It never touches the main menu: it only shows a small tag in the
// top-LEFT corner, under the mute button, plus a line in Settings > Display so it can always be switched off.
const EXPMODE={on:true,streak:0,lastT:0,t:0,saved:null};
const EXP_KEY='stickstory.experimental';
// This is the experimental build, so it is ON by default — no key presses needed. K five times (or Settings) turns it off.
(function(){try{const v=localStorage.getItem(EXP_KEY);if(v==='0')EXPMODE.on=false;}catch(e){}
  // once on, keep a separate save slot so test builds never write over the normal save
  if(EXPMODE.on){try{const raw=localStorage.getItem('stickstory.save');if(raw!=null&&EXPMODE.saved===null)EXPMODE.saved=raw;}catch(e){}}})();
function expSave(){try{localStorage.setItem(EXP_KEY,EXPMODE.on?'1':'0');}catch(e){}}
function expSet(on,quiet){
  EXPMODE.on=!!on;expSave();
  if(!quiet&&typeof toast==='function')toast(EXPMODE.on?'Experimental Mode ON — test builds, keep your save safe':'Experimental Mode off','#ffb347');
}
// K five times (quick taps) switches it; a slow, spaced K press does nothing.
addEventListener('keydown',e=>{
  if(e.code!=='KeyK'||e.repeat)return;
  const now=(typeof performance!=='undefined'?performance.now():Date.now())/1000;
  if(now-EXPMODE.lastT>1.2)EXPMODE.streak=0;
  EXPMODE.lastT=now;EXPMODE.streak++;
  if(EXPMODE.streak>=5){EXPMODE.streak=0;expSet(!EXPMODE.on,false);}
});
// the small tag: top-left, under the mute button — never over the main menu's own text
{const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);if(!EXPMODE.on)return;
  ctx.save();ctx.font='900 11px '+FONT;
  const t='EXPERIMENTAL',tw=ctx.measureText(t).width;const x=12,y=46;
  ctx.globalAlpha=0.85;ctx.fillStyle='rgba(255,179,71,0.14)';
  if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,tw+16,18,5);ctx.fill();}else ctx.fillRect(x,y,tw+16,18);
  ctx.fillStyle='#ffb347';text(t,x+8,y+13,11,'#ffb347','left',FONT,'900');
  ctx.restore();};}
// Settings > Display: a row that always turns it off (and back on) without the keys
{const _si=settingsItems;settingsItems=function(){const out=_si();
  const flip=()=>expSet(!EXPMODE.on,false);
  out.splice(0,0,{name:'Experimental Mode',label:'Experimental Mode: '+(EXPMODE.on?'ON':'off'),value:EXPMODE.on?'ON':'OFF',adj:flip,act:flip,group:'DISPLAY'});
  SET_TIPS['Experimental Mode']='Test builds of Stick Story. Turn it on or off here, or press K five times. Test builds never write over your normal save.';
  return out;};}
