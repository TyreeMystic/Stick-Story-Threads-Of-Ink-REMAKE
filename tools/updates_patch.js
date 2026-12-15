// ===================== DESKTOP APP: quiet updates, shown where the version number is =====================
// Only runs inside the Stick Story .exe (window.stickApp). Same font, size and spot as the version number;
// when a newer build is out, a small green "Update now" appears next to it. Also in Settings for controllers.
{const app=window.stickApp,U={state:'idle'};G.appUpd=U;
 const check=()=>{if(!app||U.state==='checking'||U.state==='downloading')return;U.state='checking';
  app.check().then(r=>{U.state=r&&r.build>r.current?'available':'uptodate';}).catch(()=>{U.state='offline';});};
 const apply=()=>{if(U.state!=='available')return;U.state='downloading';try{saveGame();}catch(e){}
  app.apply().then(ok=>{if(!ok)U.state='error';}).catch(()=>{U.state='error';});};
 if(app)setTimeout(check,1500);
 const lbl=()=>({available:'Update now',downloading:'Updating…',error:'Update failed'})[U.state]||'';
 const rect=()=>{ctx.save();ctx.font='700 12px '+FONT;const vw=ctx.measureText('v'+GAME_VERSION).width,lw=ctx.measureText(lbl()).width;ctx.restore();return {x:W-12-vw-14-lw-6,y:2,w:lw+12,h:22};};
 {const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);const l=lbl();if(!l)return;const r=rect();
   ctx.save();ctx.globalAlpha=U.state==='available'?0.8+0.2*Math.sin(G.t*0.1):0.9;text(l,r.x+r.w-6,16,12,U.state==='error'?'#ff8a5a':'#2fd36b','right',FONT,'700');ctx.restore();};}
 {const _u=update;update=function(){if(G.state==='title'&&U.state==='available'){const c=Input.click;if(c&&c.fresh){const r=rect();
   if(c.x>r.x&&c.x<r.x+r.w&&c.y>r.y&&c.y<r.y+r.h){c.fresh=false;apply();return;}}}_u();};}
 if(app){const _si=settingsItems;settingsItems=function(){const it=_si();
  const v=({available:'Update now',downloading:'Updating…',checking:'Checking…',uptodate:'Up to date',offline:'No internet — try again',error:'Failed — try again'}[U.state]||'Check now');
  const k=it.findIndex(x=>x.name==='Controls…'||x.label==='Controls…');
  it.splice(k<0?it.length-1:k,0,{name:'Updates',label:'Updates: '+v,value:v,group:k>=0?it[k].group:undefined,act:()=>{U.state==='available'?apply():check();}});return it;};}
}
