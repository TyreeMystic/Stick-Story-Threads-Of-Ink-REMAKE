// ===================== DESKTOP APP: version + update button in the top right of the title screen =====================
// Same font, size and spot as the version number. "Check for updates" sits right under it (click, or press the key shown).
// When a newer build is out it turns into a small green "Update now".
{const app=window.stickApp,U={state:'idle',t:0};G.appUpd=U;
 const check=()=>{if(!app||U.state==='checking'||U.state==='downloading')return;U.state='checking';U.t=0;
  app.check().then(r=>{U.state=r&&r.build>r.current?'available':'uptodate';U.t=0;}).catch(()=>{U.state='offline';U.t=0;});};
 const apply=()=>{if(U.state!=='available')return;U.state='downloading';try{saveGame();}catch(e){}
  app.apply().then(ok=>{if(!ok)U.state='error';}).catch(()=>{U.state='error';});};
 if(app)setTimeout(check,1500);
 const lbl=()=>({idle:'Check for updates',checking:'Checking…',uptodate:'Up to date ✓',available:'Update now',downloading:'Updating…',error:'Update failed — try again',offline:'No internet — try again'})[U.state]||'Check for updates';
 const col=()=>({available:'#2fd36b',downloading:'#2fd36b',error:'#ff8a5a',offline:'#ff8a5a',uptodate:'#9fe8b8'})[U.state]||'#ffffff';
 const rect=()=>{ctx.save();ctx.font='700 12px '+FONT;const lw=ctx.measureText(lbl()).width;ctx.restore();return {x:W-12-lw-8,y:22,w:lw+16,h:20};};
 const act=()=>{if(U.state==='available')apply();else if(U.state!=='checking'&&U.state!=='downloading')check();};
 {const _dt=drawTitle;drawTitle=function(){_dt.apply(this,arguments);if(!app)return;U.t++;const r=rect();
   ctx.save();ctx.globalAlpha=U.state==='available'?0.8+0.2*Math.sin(G.t*0.1):(U.state==='idle'||U.state==='uptodate'?0.6:0.9);
   text(lbl(),W-12,36,12,col(),'right',FONT,'700');if(U.state==='available'||U.state==='idle'){stroke(col(),1);line(r.x+8,39,W-12,39);}
   text('['+keyName('heal').replace(/ \/.*/,'')+']',r.x-6,36,10,'rgba(255,255,255,0.45)','right',FONT,'900');ctx.restore();};}
 {const _u=update;update=function(){if(app&&G.state==='title'){if(pressed('heal')){act();return;}const c=Input.click;if(c&&c.fresh){const r=rect();
   if(c.x>r.x-30&&c.x<r.x+r.w&&c.y>r.y-14&&c.y<r.y+r.h){c.fresh=false;act();return;}}}_u();};}
}
