// ===================== v39.4: the TyreeMystic app =====================
// A new app on the house PC (InkOS). Click it and it opens the TyreeMystic YouTube channel
// (the channel this game's videos come from), plus buttons for its Videos and Shorts tabs.
const YT_URL='https://www.youtube.com/@TyreeMystic';
const YT_VIDEOS=YT_URL+'/videos';
const YT_SHORTS=YT_URL+'/shorts';
const YT_HANDLE='@TyreeMystic';
let YT_SAID='';
// Opens the link in the player's own web browser — never inside the game window.
function ytOpen(url){
  if(typeof SFX!=='undefined'&&SFX.select)SFX.select();
  // in the desktop app, hand the link to Windows so it opens in the real browser
  try{
    if(window.stickApp&&stickApp.openLink){stickApp.openLink(url).catch(()=>{});YT_SAID='Opening in your browser…';return;}
  }catch(e){}
  // in a plain browser, a new tab (never the game's own window)
  try{const w=window.open(url,'_blank','noopener');if(w)return;}catch(e){}
  try{window.top.location.href=url;}catch(e){}
}
// the channel's red play button
function ytIcon(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);
 ctx.fillStyle='#e8141c';ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(3,9,42,30,9);else ctx.rect(3,9,42,30);
 ctx.fill();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(20,17);ctx.lineTo(33,24);ctx.lineTo(20,31);ctx.closePath();ctx.fill();
 ctx.restore();}
function pcDrawYt(X,Y,Wd,Hd){
  const t=(typeof performance!=='undefined'?performance.now():Date.now())/1000;
  pcRect(X,Y,Wd,Hd,'#0b0b0f');
  ctx.save();
  const gr=ctx.createRadialGradient(X+Wd/2,Y+110,10,X+Wd/2,Y+110,Wd*0.6);
  gr.addColorStop(0,'rgba(232,20,28,0.26)');gr.addColorStop(1,'rgba(232,20,28,0)');
  ctx.fillStyle=gr;ctx.fillRect(X,Y,Wd,Hd);
  ctx.restore();
  // logo
  const lx=X+Wd/2-34,ly=Y+46;
  ctx.save();ctx.fillStyle='#e8141c';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(lx,ly,68,48,14);else ctx.rect(lx,ly,68,48);
  ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(lx+27,ly+13);ctx.lineTo(lx+48,ly+24);ctx.lineTo(lx+27,ly+35);ctx.closePath();ctx.fill();
  ctx.restore();
  // name
  pcText('Tyree',X+Wd/2-52,Y+122,36,'#fff','right','800');
  pcText('Mystic',X+Wd/2-48,Y+122,36,'#e8141c','left','800');
  pcText(YT_HANDLE,X+Wd/2,Y+152,14,'#8b90a0','center');
  pcText('The channel this game is made from.',X+Wd/2,Y+178,13,'#6d7280','center');
  // main button
  const bw=320,bh=58,bx=X+Wd/2-bw/2,by=Y+200;
  const hv=pcBtn(bx,by,bw,bh,()=>ytOpen(YT_URL));
  pcRect(bx,by,bw,bh,hv?'#ff4552':'#e8141c');
  const pulse=0.7+0.3*Math.sin(t*2.2);
  ctx.save();ctx.globalAlpha=pulse;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(bx+38,by+19);ctx.lineTo(bx+57,by+29);ctx.lineTo(bx+38,by+39);ctx.closePath();ctx.fill();ctx.restore();
  pcText('Open the channel',bx+bw/2+14,by+bh/2+1,19,'#fff','center','700');
  // tabs
  const hw=196,hh=46,gap=18,hx=X+Wd/2-hw-gap/2,hy=Y+276;
  const h1=pcBtn(hx,hy,hw,hh,()=>ytOpen(YT_VIDEOS));
  pcRect(hx,hy,hw,hh,'#1a1d26',h1?'#3a4150':'#23262f');
  pcText('Videos',hx+hw/2,hy+hh/2+1,16,'#f2f3f5','center','600');
  const h2=pcBtn(hx+hw+gap,hy,hw,hh,()=>ytOpen(YT_SHORTS));
  pcRect(hx+hw+gap,hy,hw,hh,'#1a1d26',h2?'#3a4150':'#23262f');
  pcText('Shorts',hx+hw+gap+hw/2,hy+hh/2+1,16,'#f2f3f5','center','600');
  // url strip
  const uy=Y+Hd-104;
  pcRect(X+24,uy,Wd-48,56,'#12141b','#23262f');
  pcText('youtube.com/'+YT_HANDLE,X+46,uy+28,16,'#c9ccd4','left','600');
  pcText(YT_SAID||'Opens in your browser',X+Wd-46,uy+28,12,YT_SAID?'#7dffb0':'#5d6274','right');
  pcText('Esc closes the app  ·  Enter opens the channel',X+Wd/2,Y+Hd-28,12,'#5d6274','center');
  if(PC.keys&&PC.keys.length)for(const k of PC.keys){if(k.key==='Enter'||k.key===' '){ytOpen(YT_URL);break;}}
}
// ---- wire it into the PC: icon, app list, launch, draw ----
(function(){
  if(typeof pcIcon==='function'){
    const _i=pcIcon;
    pcIcon=function(kind,x,y,s){if(kind==='yt')return ytIcon(x,y,s);return _i(kind,x,y,s);};
  }
  if(typeof PC_APPS0!=='undefined'&&!PC_APPS0.some(a=>a[0]==='yt'))PC_APPS0.splice(Math.max(0,PC_APPS0.length-1),0,['yt','TyreeMystic']);
  if(typeof pcLaunch==='function'){
    const _l=pcLaunch;
    pcLaunch=function(app){if(app==='yt'){PC.yt={t:0};YT_SAID='';}return _l(app);};
  }
  if(typeof pcDraw==='function'){
    // pcDraw picks the app screen inside itself, so hook the app's own draw into PC.app==='yt'
    const _d=pcDraw;
    pcDraw=function(){
      const wasYt=PC.app==='yt';
      if(wasYt){
        // draw the window shell + taskbar as normal, then paint this app over the body
        const app=PC.app;PC.app=null;const r=_d.apply(this,arguments);PC.app=app;
        const X=150,Y=40,Wd=980,Hd=600;
        pcRect(X,Y,Wd,34,'#fff');pcIcon('yt',X+10,Y+7,20);pcText('TyreeMystic',X+38,Y+17,13,'#111');
        const xh=pcBtn(X+Wd-46,Y,46,34,()=>{PC.app=null;});pcRect(X+Wd-46,Y,46,34,xh?'#e81123':'#fff');stroke(xh?'#fff':'#111',1.5);line(X+Wd-28,Y+12,X+Wd-18,Y+22);line(X+Wd-18,Y+12,X+Wd-28,Y+22);
        pcDrawYt(X+1,Y+34,Wd-2,Hd-35);
        // taskbar
        const ty=H-44;pcRect(0,ty,W,44,'rgba(20,24,40,0.92)');const sh=pcBtn(0,ty,52,44,()=>{PC.start=!PC.start;});if(sh||PC.start)pcRect(0,ty,52,44,'rgba(255,255,255,0.15)');pcIcon('start',12,ty+8,28);
        PC_APPS.forEach(([k,nm],i)=>{const x=64+i*52;const hv=pcBtn(x,ty,48,44,()=>pcLaunch(k));if(hv||PC.app===k)pcRect(x,ty,48,44,'rgba(255,255,255,'+(PC.app===k?0.2:0.1)+')');if(PC.app===k)pcRect(x+10,ty+40,28,3,'#7ac0ff');pcIcon(k,x+10,ty+8,28);});
        const d=new Date();pcText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),W-20,ty+15,13,'#fff','right');pcText(d.toLocaleDateString(),W-20,ty+31,11,'#ccd','right');
        return;
      }
      return _d.apply(this,arguments);
    };
  }
})();
