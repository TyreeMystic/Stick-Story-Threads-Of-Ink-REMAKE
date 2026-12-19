// Campaign depth pass: quiet, theme-aware silhouettes behind story levels.
// Drawn with the game's existing palette and scroll position so every chapter gains depth
// without changing the original maps, character art, or story staging.
function remakeThemeName(theme){
 for(const key of Object.keys(THEMES))if(THEMES[key]===theme)return key.toLowerCase();
 return '';
}
function remakeCampaignBackdrop(theme,cx,t){
 if(G.course||!G.L||!(G.state==='play'||G.state==='pause'))return;
 const key=remakeThemeName(theme),scroll=cx||0,time=t||G.t||0;
 const city=/night|street|city|downtown|neon|sky/.test(key);
 const wild=/grave|ruin|forest|wild|storm/.test(key);
 const warm=/desert|gold|lava|ember/.test(key);
 ctx.save();
 if(city){
  // Two restrained skyline layers; the nearer silhouette drifts faster.
  for(let layer=0;layer<2;layer++){
   const depth=layer===0?.09:.18,step=layer===0?112:76,off=((scroll*depth)%step+step)%step;
   ctx.fillStyle=layer===0?'rgba(11,16,37,.20)':'rgba(12,15,31,.25)';
   for(let x=-step-off;x<W+step;x+=step){
    const seed=Math.floor((x+off)/step),h=72+((seed*53+97)%97),w=step-9;
    ctx.fillRect(x,H*.52-h,w,h+8);
    ctx.fillRect(x+w*.2,H*.52-h-10,w*.6,10);
    ctx.fillStyle='rgba(255,213,145,.20)';
    for(let wy=H*.52-h+18;wy<H*.52-8;wy+=21)
     for(let wx=x+12;wx<x+w-8;wx+=19)
      if(Math.abs(Math.floor(wx/19)+Math.floor(wy/21)*3+seed)%4===0)ctx.fillRect(wx,wy,5,8);
    ctx.fillStyle=layer===0?'rgba(11,16,37,.20)':'rgba(12,15,31,.25)';
   }
  }
 }else if(wild){
  // Ruined pillars and distant cypress forms make the route read beyond its platforms.
  const off=((scroll*.12)%154+154)%154;
  for(let x=-170-off;x<W+170;x+=154){
   const base=H*.57,seed=Math.floor((x+off)/154),height=92+Math.abs(seed*37%72);
   ctx.fillStyle='rgba(12,22,30,.22)';
   if(seed%2===0){
    ctx.fillRect(x+22,base-height,13,height);ctx.fillRect(x+7,base-height-8,43,10);
    ctx.fillRect(x+11,base-12,36,12);
   }else{
    ctx.beginPath();ctx.moveTo(x+78,base-height);ctx.lineTo(x+55,base-8);ctx.lineTo(x+102,base-8);ctx.closePath();ctx.fill();
    ctx.fillRect(x+73,base-height+26,10,height-24);
   }
  }
 }else if(warm){
  // Soft dune ridges create long sightlines in the desert and ash chapters.
  for(let layer=0;layer<3;layer++){
   const y=H*(.47+layer*.055),amp=13+layer*9,phase=scroll*(.035+layer*.025)+time*.002*(layer+1);
   ctx.fillStyle=layer===0?'rgba(64,37,45,.10)':layer===1?'rgba(67,40,43,.13)':'rgba(35,26,38,.16)';
   ctx.beginPath();ctx.moveTo(0,H);
   for(let x=-10;x<=W+10;x+=18)ctx.lineTo(x,y+Math.sin(x*.006+phase)*amp+Math.sin(x*.015-phase*.5)*amp*.32);
   ctx.lineTo(W,H);ctx.closePath();ctx.fill();
  }
 }else{
  // Paper flecks and a thin horizon lift the quieter ink-and-interior chapters.
  ctx.globalAlpha=.14;ctx.fillStyle='#e6d4b5';
  for(let i=0;i<24;i++){
   const x=((i*97-scroll*.05)% (W+20)+(W+20))%(W+20)-10;
   const y=H*(.25+(i*29%43)/100)+Math.sin(time*.012+i)*3;
   ctx.fillRect(x,y,1+(i%3),1+(i%2));
  }
  ctx.globalAlpha=.22;ctx.strokeStyle='#d5bea0';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(0,H*.60);ctx.quadraticCurveTo(W*.48,H*.56,W,H*.61);ctx.stroke();
 }
 ctx.restore();
}
for(const theme of Object.values(THEMES)){
 if(!theme||typeof theme.bg!=='function'||theme.__campaignDepth)continue;
 const bg=theme.bg;theme.__campaignDepth=true;
 theme.bg=function(cx,t){const r=bg.apply(this,arguments);remakeCampaignBackdrop(theme,cx||0,t||0);return r;};
}
