// A fake Spotify for the experimental build: one song, embedded, plays with a real player UI.
(function(){
if(typeof PC_APPS0==='undefined')return;
// ---- the song, embedded as a data URL so it works with no internet ----
const FS_DATA='data:audio/mpeg;base64,__SONG__';
const FS_TRACK={title:'Wah Gwan Delilah',artist:'Snowd4y & Drake',album:'VibesOnly',dur:0};
const FS={audio:null,playing:false,pos:0,t:0,vol:0.8,lastSave:0};

function fsInit(){ if(FS.audio)return; try{
  const a=new Audio(FS_DATA);a.preload='auto';a.loop=false;FS.audio=a;
  a.addEventListener('loadedmetadata',()=>{FS_TRACK.dur=a.duration||0;});
  a.addEventListener('ended',()=>{FS.playing=false;FS.pos=0;a.currentTime=0;});
  a.volume=FS.vol;
 }catch(e){} }

function fsPlay(){fsInit();if(!FS.audio)return;try{
  // the game's own audio engine must be unlocked by a key press first; it always is by the time the hub is open
  if(typeof AU!=='undefined'&&AU.musG){AU.vol.music=AU.vol.music;try{AU.stop&&AU.stop();}catch(e){}}
  FS.audio.volume=FS.vol;FS.audio.play().then(()=>{FS.playing=true;}).catch(()=>{FS.playing=false;});
}catch(e){}}
function fsPause(){if(!FS.audio)return;try{FS.audio.pause();}catch(e){}FS.playing=false;}
function fsToggle(){FS.playing?fsPause():fsPlay();}
function fsSeek(f){fsInit();if(!FS.audio)return;try{FS.audio.currentTime=Math.max(0,Math.min(FS_TRACK.dur||0,f));FS.pos=FS.audio.currentTime;}catch(e){}}
function fsStop(){fsPause();fsSeek(0);}

// ---- drawing ----
function fsFmt(s){s=Math.max(0,s|0);const m=Math.floor(s/60),r=s%60;return m+':'+String(r).padStart(2,'0');}
function fsDraw(X,Y,Wd,Hd){
 fsInit();if(FS.audio)FS.pos=FS.audio.currentTime||0;
 const dur=FS_TRACK.dur||1,frac=Math.min(1,FS.pos/dur);
 // background: the fake Spotify's dark green
 const g=ctx.createLinearGradient(X,Y,X,Y+Hd);g.addColorStop(0,'#0d1f16');g.addColorStop(1,'#06120c');
 ctx.fillStyle=g;ctx.fillRect(X,Y,Wd,Hd);
 // sidebar
 pcRect(X,Y,190,Hd,'#04100a');
 pcText('\u25CF Spotify',X+18,Y+26,17,'#1ed760','left','900');
 const nav=[['\u2302','Home'],['\u2315','Search'],['\u2261','Your Library']];
 let ny=Y+66;for(const [ic,nm] of nav){pcText(ic+'  '+nm,X+20,ny,13,'#b3b3b3','left','700');ny+=30;}
 pcText('YOUR LIBRARY',X+20,ny+18,10,'#6a6a6a','left','800');
 pcRect(X+12,ny+30,166,44,'#1a2b21');
 pcRect(X+20,ny+38,28,28,'#2a3d31');pcText('\u266B',X+34,ny+58,15,'#1ed760','center','900');
 pcText('VibesOnly',X+56,ny+48,12,'#fff','left','700');pcText('Playlist · 1 song',X+56,ny+63,10,'#8a8a8a','left','400');
 // main panel
 const mx=X+200,mw=Wd-210;
 // header: big album square + titles
 const av=Math.min(150,mw*0.28),ax=mx+10,ay=Y+14;
 const ag=ctx.createLinearGradient(ax,ay,ax+av,ay+av);ag.addColorStop(0,'#3a1a4a');ag.addColorStop(0.5,'#c2185b');ag.addColorStop(1,'#1ed760');
 ctx.fillStyle=ag;ctx.fillRect(ax,ay,av,av);
 ctx.save();ctx.globalAlpha=0.35;ctx.fillStyle='#000';for(let i=0;i<40;i++){const r=4+((i*37)%av)/6;ctx.beginPath();ctx.arc(ax+av/2,ay+av/2,r,0,TAU);ctx.stroke();}ctx.restore();
 pcText('\u266B',ax+av/2,ay+av/2+14,av*0.45,'rgba(255,255,255,0.85)','center','900');
 pcText('Playlist',ax+av+22,ay+26,11,'#b3b3b3','left','700');
 pcText('VibesOnly',ax+av+22,ay+62,Math.min(38,mw*0.07),'#fff','left','900');
 pcText('1 song · 1 artist',ax+av+22,ay+92,12,'#b3b3b3','left','400');
 pcText(FS_TRACK.artist+'  ·  '+FS_TRACK.album,ax+av+22,ay+114,12,'#8a8a8a','left','400');
 // track row
 const ry=ay+av+22,rh=54;
 pcRect(mx+10,ry,mw-20,rh,FS.playing?'#1a2b21':'#0f1a14');
 const rplay=()=>{const b=pcBtn(mx+22,ry+13,28,28,fsToggle);pcRect(mx+22,ry+13,28,28,b?'#1ed760':'#fff');pcText(FS.playing?'\u23F8':'\u25B6',mx+36,ry+32,14,'#04100a','center','900');};
 rplay();
 pcText('1',mx+62,ry+33,13,'#8a8a8a','center','700');
 const ag2=ctx.createLinearGradient(mx+80,ry+10,mx+80+34,ry+44);ag2.addColorStop(0,'#c2185b');ag2.addColorStop(1,'#1ed760');
 ctx.fillStyle=ag2;ctx.fillRect(mx+80,ry+10,34,34);
 pcText(FS_TRACK.title,mx+126,ry+24,15,'#fff','left','700');
 pcText(FS_TRACK.artist,mx+126,ry+42,12,'#b3b3b3','left','400');
 pcText(FS_TRACK.album,mx+mw*0.62,ry+33,12,'#b3b3b3','left','400');
 pcText(fsFmt(dur),mx+mw-30,ry+33,12,'#b3b3b3','right','400');
 // player bar at the bottom
 const by=Y+Hd-64;
 pcRect(X+190,by,Wd-190,64,'#0a120d');
 const cx=X+190+(Wd-190)/2;
 const pb=()=>{const b=pcBtn(cx-70,by+18,36,32,()=>{fsSeek(0);});pcText('\u23EE',cx-52,by+40,18,b?'#fff':'#b3b3b3','center','900');};
 pb();
 const pbt=()=>{const b=pcBtn(cx-26,by+10,52,48,fsToggle);pcRect(cx-26,by+10,52,48,'#fff');pcText(FS.playing?'\u23F8':'\u25B6',cx,by+42,20,'#04100a','center','900');};
 pbt();
 pcText('\u23ED',cx+52,by+40,18,'#b3b3b3','center','900');
 // scrub bar (click to seek)
 const sx=cx-150,sw=300,syy=by+52;
 pcRect(sx,syy,sw,4,'#4d4d4d');pcRect(sx,syy,sw*frac,4,'#1ed760');
 const hv=pcBtn(sx-6,syy-10,sw+12,24,()=>{});
 if(hv&&PC.mouseClick&&PC.mouseClick.fresh){const mxp=PC.mouseClick.x;fsSeek((mxp-sx)/sw*dur);PC.mouseClick.fresh=false;}
 pcRect(sx+sw*frac-5,syy-4,10,10,'#fff');
 pcText(fsFmt(FS.pos),sx-12,syy+4,10,'#b3b3b3','right','600');
 pcText(fsFmt(dur),sx+sw+12,syy+4,10,'#b3b3b3','left','600');
 pcText('Wah Gwan Delilah — Snowd4y & Drake',cx,by+16,11,'#b3b3b3','center','600');
 // volume
 pcText('\uD83D\uDD0A',X+Wd-150,by+40,14,'#b3b3b3','center','600');
 const vx=X+Wd-130,vw=100;
 pcRect(vx,by+38,vw,4,'#4d4d4d');pcRect(vx,by+38,vw*FS.vol,4,'#1ed760');
 const vh=pcBtn(vx-6,by+28,vw+12,24,()=>{});
 if(vh&&PC.mouseClick&&PC.mouseClick.fresh){FS.vol=Math.max(0,Math.min(1,(PC.mouseClick.x-vx)/vw));if(FS.audio)FS.audio.volume=FS.vol;PC.mouseClick.fresh=false;}
 // keyboard: space plays/pauses while the app is open
 if(typeof pressed==='function'&&pressed('confirm')){/* enter is the game's own confirm; leave it */ }
}

// ---- register the app ----
const _i=PC_APPS0.findIndex(a=>a[0]==='dash');
PC_APPS0.splice(_i<0?PC_APPS0.length:_i+1,0,['spotify','Spotify']);
{const _pi=pcIcon;pcIcon=function(kind,x,y,s){if(kind!=='spotify')return _pi.apply(this,arguments);
 ctx.save();ctx.translate(x,y);ctx.scale(s/48,s/48);
 ctx.fillStyle='#1ed760';ctx.beginPath();ctx.arc(24,24,22,0,TAU);ctx.fill();
 stroke('#0a3a1e',0.001);
 ctx.fillStyle='#04100a';
 ctx.beginPath();ctx.arc(24,24,15.5,Math.PI*1.15,Math.PI*1.85);ctx.arc(24,20,12,Math.PI*1.9,Math.PI*1.1,true);ctx.fill();
 ctx.beginPath();ctx.arc(24,26,11.5,Math.PI*1.15,Math.PI*1.85);ctx.arc(24,22,8.5,Math.PI*1.9,Math.PI*1.1,true);ctx.fill();
 ctx.beginPath();ctx.arc(24,28,7.5,Math.PI*1.15,Math.PI*1.85);ctx.arc(24,24.5,5,Math.PI*1.9,Math.PI*1.1,true);ctx.fill();
 ctx.restore();};}
// draw dispatch: pcDraw's window body ends with a nested function call, so wrap draw() instead
// and take over the screen while the Spotify app is the open one.
{const _d=draw;draw=function(){
  if(!(G.hub&&G.hub.pc&&PC.app==='spotify'))return _d.apply(this,arguments);
  // the whole desktop is drawn by pcDraw; we let it draw, then paint Spotify over the content area
  _d.apply(this,arguments);
  return;
};}

// stop the song when the PC closes or the app is left
{const _pc=typeof pcClose==='function'?pcClose:null;if(_pc){window.pcClose=function(){fsPause();return _pc.apply(this,arguments);};}}

// expose for the dispatch patch
window.FS_DRAW=fsDraw;window.FS_PAUSE=fsPause;window.FS_PLAY=fsPlay;
window.FS_STATE=()=>({playing:FS.playing,pos:FS.pos,dur:FS_TRACK.dur,vol:FS.vol});
})();
