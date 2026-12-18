// ===================== EXPERIMENTAL MODE (experimental branch only) =====================
// This build is the experimental one, so Experimental Mode is ON out of the box (no keys to press).
// Press K five times (or Settings > Display) to turn it off; the choice is remembered between launches.
// It only shows a small tag in the top-LEFT corner, under the mute button, plus a line in Settings > Display.
//
// SAVES: the experimental build gets its OWN namespace, completely separate from the normal game.
//  - Experimental ON  -> every save key is prefixed "exp.", so the normal save is never read or written.
//                        It starts (and stays) at a FULL 100% save: everything unlocked.
//  - Experimental off -> normal keys ("stickstory_save", ...), exactly as before.
const EXPMODE={on:true,streak:0,lastT:0,t:0,saved:null};
const EXP_KEY='stickstory.experimental';
// everything experimental lives under this prefix, e.g. 'exp.stickstory_save'. The separator is a dot,
// NOT an underscore, so a normal key can never be confused with an experimental one.
const EXP_PREFIX='exp.';
// Remembers whether Experimental Mode was left on. This key is never namespaced, so it survives switching.
(function(){try{const v=localStorage.getItem(EXP_KEY);if(v==='0')EXPMODE.on=false;}catch(e){}})();

// ---- save namespace: every save key is routed through here ----
function expKey(k){
  if(!EXPMODE.on)return k;
  if(typeof k!=='string'||k.indexOf('stickstory')!==0)return k;
  if(k.indexOf(EXP_PREFIX)===0)return k;
  if(k==='stickstory.experimental')return k;
  return EXP_PREFIX+k;
}
// ---- HARD LOCK: experimental mode can never read, write or erase a normal save ----
// window.localStorage is replaced with a small object that does all its work on the REAL Storage
// prototype methods, so nothing can slip past it to the real store (a Proxy cannot do this: its
// traps do not apply to window.localStorage in Chrome). Normal keys are invisible while
// Experimental Mode is ON, so the experimental build cannot damage them even if it tries.
const _STORAGE_PROTO=Object.getPrototypeOf(window.localStorage);
const _lsGet=_STORAGE_PROTO.getItem, _lsSet=_STORAGE_PROTO.setItem,
      _lsDel=_STORAGE_PROTO.removeItem, _lsKey=_STORAGE_PROTO.key;
const _realLS=window.localStorage;
// the real, unwrapped store — used only by expSeed() to write the experimental slot
function _rawSet(k,v){return _lsSet.call(_realLS,k,v);}
function _rawGet(k){return _lsGet.call(_realLS,k);}
const EXP_STORE={
  getItem(k){const n=String(k);return _lsGet.call(_realLS,expKey(n.indexOf('stickstory')===0?n:'stickstory'+n));},
  setItem(k,v){const n=String(k);_lsSet.call(_realLS,expKey(n.indexOf('stickstory')===0?n:'stickstory'+n),v);},
  removeItem(k){const n=String(k);_lsDel.call(_realLS,expKey(n.indexOf('stickstory')===0?n:'stickstory'+n));},
  key(i){const k=_lsKey.call(_realLS,i);if(k&&k.indexOf(EXP_PREFIX)===0)return k.slice(EXP_PREFIX.length);return k;},
  clear(){for(const k of EXP_OWN_KEYS())_lsDel.call(_realLS,k);},
  get length(){return EXP_OWN_KEYS().length;}
};
function EXP_OWN_KEYS(){const out=[];try{
  for(let i=0;i<_realLS.length;i++){const k=_lsKey.call(_realLS,i);
    if(k&&(k.indexOf(EXP_PREFIX)===0||k===EXP_KEY))out.push(k);}}catch(e){}return out;}
Object.defineProperty(window,'localStorage',{configurable:true,get(){return EXP_STORE;}});
// the base keys that hold a game save (story is the plain one, the rest are per mode)
const EXP_BASE_KEYS=['stickstory_save','stickstory_save_main','stickstory_save_guy','stickstory_save_hard','stickstory_save_true','stickstory_save_real'];
// a full 100% save. loadMode()/fixSave() top up whatever is missing from these.
function expFullSave(){return {unlocked:1,set:{},binds:{},v3:1,v4:1,v6:1,revealed:[true,true,true,true],beaten:true,koTotal:9999,
  ach:{},trophy:{},ranks:{},rstats:{},pac:{},inkSeen:{},jbox:{},toolUse:{},copies:{},paintings:{},rooms:{},wardrobe:{},yAll:1,inkDash:1,
  ngpOn:1,coopBeat:1,rush:{},lastPart:3};}
// Writes the full save into the experimental slot for every mode, the first time Experimental Mode runs on this machine.
function expSeed(){
  if(!EXPMODE.on)return;
  try{
    const stamp=EXP_PREFIX+'seeded';
    if(_rawGet(stamp)==='1')return;   // already seeded: never overwrite experimental progress
    const full=expFullSave();
    // write straight into the experimental slots (never the normal keys)
    for(const k of EXP_BASE_KEYS){ const ek=EXP_PREFIX+k;
      if(_rawGet(ek)==null) _rawSet(ek,JSON.stringify(full)); }
    _rawSet(stamp,'1');
  }catch(e){}
}
function expSave(){try{localStorage.setItem(EXP_KEY,EXPMODE.on?'1':'0');}catch(e){}}
function expSet(on,quiet){
  if(EXPMODE.on===!!on){if(!quiet&&typeof toast==='function')toast('Experimental Mode is already '+(on?'ON':'off'),'#ffb347');return;}
  EXPMODE.on=!!on;expSave();expSeed();
  if(!quiet&&typeof toast==='function')toast(EXPMODE.on?'Experimental Mode ON — its own full save, your normal save is untouched':'Experimental Mode off — back to your normal save','#ffb347');
  if(typeof toast==='function')toast('Reload the game to load the '+(EXPMODE.on?'experimental':'normal')+' save','#ffb347');
}
// K five times (quick taps) switches it; a slow, spaced K press does nothing.
addEventListener('keydown',e=>{
  if(e.code!=='KeyK'||e.repeat)return;
  const now=(typeof performance!=='undefined'?performance.now():Date.now())/1000;
  if(now-EXPMODE.lastT>1.2)EXPMODE.streak=0;
  EXPMODE.lastT=now;EXPMODE.streak++;
  if(EXPMODE.streak>=5){EXPMODE.streak=0;expSet(!EXPMODE.on,false);}
});
expSeed();
// the small tag: top-left, under the mute button — never over the main menu's own text
{const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);if(!EXPMODE.on)return;
  ctx.save();ctx.font='900 11px '+FONT;
  const t='EXPERIMENTAL';tw=ctx.measureText(t).width;const x=12,y=46;
  ctx.globalAlpha=0.85;ctx.fillStyle='rgba(255,179,71,0.14)';
  if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,tw+16,18,5);ctx.fill();}else ctx.fillRect(x,y,tw+16,18);
  ctx.fillStyle='#ffb347';text(t,x+8,y+13,11,'#ffb347','left',FONT,'900');
  ctx.restore();};}
// Settings > Display: a row that always turns it off (and back on) without the keys
{const _si=settingsItems;settingsItems=function(){const out=_si();
  const flip=()=>expSet(!EXPMODE.on,false);
  out.splice(0,0,{name:'Experimental Mode',label:'Experimental Mode: '+(EXPMODE.on?'ON':'off'),value:EXPMODE.on?'ON':'OFF',adj:flip,act:flip,group:'DISPLAY'});
  SET_TIPS['Experimental Mode']='Test builds of Stick Story. On = its own save slot with everything unlocked. Off = your normal save. Or press K five times.';
  return out;};}
