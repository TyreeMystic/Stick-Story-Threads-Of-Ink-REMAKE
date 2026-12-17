// ===================== PATH-TRACED LIGHTING (GPU) + MODERN GRAPHICS SETTINGS =====================
// Like Loopbreaker: the finished world image + a mask of what blocks light go to the GPU. For every pixel and every
// light, rays are traced toward a soft light disc, so walls, floors, characters and enemies cast real soft shadows.
// The light is worked out at a lower resolution (lightmap), then blended over the full image with ambient light,
// colour bleed (global illumination), bloom and glowing air around lights. Every value is a setting.

// ---------- settings ----------
GFX=function(){const s=G.save.set;if(!s.gfx||typeof s.gfx!=='object')s.gfx={};for(const k in GFX_DEF)if(!(k in s.gfx))s.gfx[k]=GFX_DEF[k];return s.gfx;};
Object.assign(GFX_DEF,{glare:'subtle',cshad:'short',preset:'high',lmres:'third',rayq:'med',soft:'soft',maxl:12,inten:5,amb:5,range:'normal',gi:'low',bloom:3,halo:3,occ:'on',sun:'on',grade:'subtle',vig:3});
const PRESETS={
 low:{light:'ray',shadows:'low',glow:'off',charlight:'off',depth:'off',rain:'classic',gi:'off',bloom:0,lmres:'quarter',rayq:'low'},
 medium:{light:'path',lmres:'quarter',rayq:'low',soft:'soft',maxl:8,gi:'off',bloom:2,halo:2,charlight:'on',depth:'subtle',rain:'better',glow:'subtle'},
 high:{light:'path',lmres:'third',rayq:'med',soft:'soft',maxl:12,gi:'low',bloom:3,halo:3,charlight:'on',depth:'subtle',rain:'better',glow:'subtle'},
 ultra:{light:'path',lmres:'half',rayq:'ultra',soft:'very',maxl:16,gi:'high',bloom:4,halo:4,charlight:'on',depth:'strong',rain:'better',glow:'strong'}};
// rows: [key, name, options] / [key, name, {min,max}] / ['#', header]
GFX_ROWS.length=0;
GFX_ROWS.push(
 ['#','QUALITY'],
 ['preset','Preset',[['low','Low'],['medium','Medium'],['high','High'],['ultra','Ultra'],['custom','Custom']]],
 ['res','Resolution',[[0.75,'Low'],[1,'Standard'],[1.5,'High'],[2,'Ultra']]],
 ['#','LIGHTING'],
 ['light','Lighting',[['off','Off'],['classic','Classic'],['ray','Ray-traced (2D)'],['path','Path-traced (GPU)']]],
 ['rayq','Ray quality',[['low','Low'],['med','Medium'],['high','High'],['ultra','Ultra']]],
 ['lmres','Lighting resolution',[['quarter','Quarter'],['third','Third'],['half','Half'],['full','Full']]],
 ['soft','Shadow softness',[['sharp','Sharp'],['soft','Soft'],['very','Very soft']]],
 ['occ','Characters cast shadows',[['off','Off'],['on','On']]],
 ['cshad','Character shadow length',[['short','Short'],['medium','Medium'],['long','Long']]],
 ['sun','Sun & moon light',[['off','Off'],['on','On']]],
 ['glare','Moon & sun glare',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['maxl','Max lights',[[8,'8'],[12,'12'],[16,'16']]],
 ['inten','Light brightness',{min:0,max:10}],
 ['range','Light range',[['short','Short'],['normal','Normal'],['long','Long']]],
 ['amb','Ambient light',{min:0,max:10}],
 ['gi','Global illumination',[['off','Off'],['low','Low'],['med','Medium'],['high','High']]],
 ['halo','Glow around lights',{min:0,max:10}],
 ['shadows','Shadow detail (2D mode)',[['low','Low'],['med','Medium'],['high','High']]],
 ['#','EFFECTS'],
 ['bloom','Bloom',{min:0,max:10}],
 ['glow','Light glow (2D mode)',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['grade','Colour grading',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['vig','Vignette',{min:0,max:10}],
 ['depth','Depth & parallax',[['off','Off'],['subtle','Subtle'],['strong','Strong']]],
 ['#','CHARACTERS'],
 ['charlight','Character rim light',[['off','Off'],['on','On']]],
 ['accphys','Accessory physics',[['full','Full'],['calm','Calm']]],
 ['#','WEATHER'],
 ['rain','Rain',[['off','Off'],['classic','Classic'],['better','Better']]],
 ['rainAmt','Rain amount',[['light','Light'],['normal','Normal'],['heavy','Heavy']]]);
const GFX_TIPS={preset:'Sets everything below at once. Change anything and it becomes Custom.',res:'How sharp the game is drawn. Lower = faster on old PCs.',
 light:'Path-traced: light is traced on your graphics card — soft shadows from walls, floors, characters and enemies.',rayq:'More rays per pixel = smoother, less grainy shadows. Costs the most.',
 lmres:'Resolution the light is worked out at. Higher = crisper shadow edges, slower.',soft:'How big lights are. Bigger lights give softer shadow edges.',occ:'You, enemies and bosses block light.',cshad:'How far shadows from characters stretch.',
 sun:'The moon (or sun) in the sky lights the level from where it really is.',glare:'Light shafts streaming from the moon or sun, broken up by buildings in the way.',maxl:'How many lights can shine at once.',inten:'How bright every light is.',range:'How far light reaches.',
 amb:'Light that is everywhere. Lower = darker shadows and moodier levels.',gi:'Colour bounces off nearby surfaces onto everything around them.',halo:'Light glowing in the air around lamps, fire and powers.',
 shadows:'For the 2D ray-traced mode.',bloom:'Bright things bleed light around them.',glow:'Coloured glow for the 2D lighting mode.',grade:'Warm/cool colour tint per level.',vig:'Darkens the edges of the screen.',
 depth:'Soft haze and drifting dust between the background layers.',charlight:'A rim of light on the side of each character facing the light.',accphys:'Scarves, headbands and bows swing with the wind and your moves.',
 rain:'Better: three depths of rain, splashes and mist.',rainAmt:'How hard it rains.'};
// migrate old saves to the new default once
{const s=G.save.set;if(!s.gfx||!s.gfx.__v2){s.gfx=Object.assign({},s.gfx||{},{light:'path',preset:'high',__v2:true});}}
function gfxRow(key){return GFX_ROWS.find(r=>r[0]===key);}
gfxVal=function(key){const r=gfxRow(key),g=GFX();let v=g[key];if(key==='res'&&v==null)v=gfxResNow();if(!Array.isArray(r[2]))return v;
 const i=r[2].findIndex(o=>o[0]===v);return i<0?(key==='res'?r[2].reduce((b,o,k)=>Math.abs(o[0]-v)<Math.abs(r[2][b][0]-v)?k:b,0):0):i;};
gfxStep=function(key,d){const r=gfxRow(key),g=GFX();
 if(!Array.isArray(r[2])){g[key]=clamp((+g[key]||0)+d,r[2].min,r[2].max);}
 else{const i=(gfxVal(key)+d+r[2].length)%r[2].length;g[key]=r[2][i][0];}
 if(key==='preset'){const P=PRESETS[g.preset];if(P)Object.assign(g,P);}
 else if(key!=='res'&&key!=='rain'&&key!=='rainAmt'&&key!=='accphys')g.preset='custom';
 if(key==='res'){G.save.set.hires=g.res>1;applyRes();}
 if(key==='light'&&g.light==='path'&&!PL.ok&&!PL.tried)plInit();
 saveGame();SFX.blip&&SFX.blip();};
gfxItems=function(){return GFX_ROWS.map(r=>r[0]==='#'?{head:r[1]}:{name:r[1],key:r[0],num:!Array.isArray(r[2]),value:Array.isArray(r[2])?r[2][gfxVal(r[0])][1]:String(GFX()[r[0]]),r}).concat([{name:'Back',back:true}]);};
function gfxSel(its,s,d){const n=its.length;do{s=(s+d+n)%n;}while(its[s].head);return s;}
updGraphics=function(){const its=gfxItems();if(its[GFXUI.sel]&&its[GFXUI.sel].head)GFXUI.sel=gfxSel(its,GFXUI.sel,1);
 let s=GFXUI.sel;if(pressed('up'))s=gfxSel(its,s,-1);if(pressed('down'))s=gfxSel(its,s,1);if(s!==GFXUI.sel){GFXUI.sel=s;SFX.blip&&SFX.blip();}
 const it=its[GFXUI.sel];if(it.key&&pressed('left'))gfxStep(it.key,-1);if(it.key&&pressed('right'))gfxStep(it.key,1);
 const ck=takeClick();if(ck&&GFXUI.rects){GFXUI.rects.forEach(r=>{if(ck.x>r.x&&ck.x<r.x+r.w&&ck.y>r.y&&ck.y<r.y+r.h){GFXUI.sel=r.i;const t=its[r.i];
   if(t.back)gfxBack();else if(t.num){const v=Math.round(clamp((ck.x-r.sx)/r.sw,0,1)*(t.r[2].max-t.r[2].min))+t.r[2].min;GFX()[t.key]=v;GFX().preset='custom';saveGame();}else gfxStep(t.key,ck.x<r.x+r.w*0.6?-1:1);}});}
 if(pressed('confirm')||pressed('attack')){it.back?gfxBack():gfxStep(it.key,1);}
 if(pressed('back')||pressed('pause'))gfxBack();};
drawGraphics=function(){if(GFXUI.from==='pause'&&G.L&&G.player)drawPlay();else drawTitleScene();ctx.fillStyle='rgba(4,4,12,0.78)';ctx.fillRect(0,0,W,H);
 brushText('GRAPHICS',W/2,58,44,'#fff','center','#000');
 const its=gfxItems(),PX=W/2-360,PW=720,row=29,top=96,vis=17;let s0=0;
 // keep the selected row on screen
 const idx=GFXUI.sel;GFXUI.scroll=GFXUI.scroll||0;if(idx<GFXUI.scroll+1)GFXUI.scroll=Math.max(0,idx-1);if(idx>GFXUI.scroll+vis-2)GFXUI.scroll=Math.min(its.length-vis,idx-vis+2);s0=Math.max(0,GFXUI.scroll);
 ctx.fillStyle='rgba(255,255,255,0.04)';ctx.fillRect(PX-20,top-10,PW+40,vis*row+20);stroke('rgba(255,255,255,0.14)',2);ctx.strokeRect(PX-20,top-10,PW+40,vis*row+20);
 const rects=[];for(let k=0;k<vis;k++){const i=s0+k;const it=its[i];if(!it)break;const y=top+k*row,cy=y+row/2;
  if(it.head){text(it.head,PX,cy+6,13,'#f7d21a','left',FONT,'900');stroke('rgba(247,210,26,0.35)',1);line(PX+ctx.measureText(it.head).width+110,cy+1,PX+PW,cy+1);continue;}
  const sel=i===GFXUI.sel;if(sel){ctx.fillStyle='rgba(247,210,26,0.15)';ctx.fillRect(PX-10,y+1,PW+20,row-2);ctx.fillStyle='#f7d21a';ctx.fillRect(PX-10,y+1,4,row-2);}
  text(it.name,PX+10,cy+6,16,sel?'#fff':'#cfcfd8','left',FONT,'700');const R={x:PX-10,y,w:PW+20,h:row,i};
  if(it.num){const v=+GFX()[it.key],mn=it.r[2].min,mx=it.r[2].max,sx=PX+PW-300,sw=240;ctx.fillStyle='rgba(255,255,255,0.15)';ctx.fillRect(sx,cy-3,sw,6);ctx.fillStyle=sel?'#f7d21a':'#9aa0b4';ctx.fillRect(sx,cy-3,sw*(v-mn)/(mx-mn),6);
   ctx.fillStyle='#fff';circ(sx+sw*(v-mn)/(mx-mn),cy,sel?8:6,true);text(String(v),PX+PW-8,cy+6,16,sel?'#f7d21a':'#9aa0b4','right',FONT,'900');R.sx=sx;R.sw=sw;}
  else if(it.value){const vx=PX+PW-8;text(it.value,vx-22,cy+6,16,sel?'#f7d21a':'#9aa0b4','right',FONT,'700');
   if(sel){ctx.font=`700 16px ${FONT}`;text('◀',vx-22-ctx.measureText(it.value).width-14,cy+6,13,'#f7d21a','center',FONT,'900');text('▶',vx-6,cy+6,13,'#f7d21a','center',FONT,'900');}}
  rects.push(R);}
 // scroll bar
 if(its.length>vis){const h=vis*row,bh=h*vis/its.length,by=top+(h-bh)*(s0/(its.length-vis));ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(PX+PW+26,by,4,bh);}
 GFXUI.rects=rects;const t=its[GFXUI.sel];if(t&&t.key)text(GFX_TIPS[t.key]||'',W/2,H-56,15,'#9aa0b4','center',FONT,'700');
 if(t&&t.key==='light'&&GFX().light==='path'&&!PL.ok&&PL.tried)text('Your graphics card can\'t do this — using Ray-traced (2D) instead.',W/2,H-36,14,'#ff8a5a','center',FONT,'700');
 text('↑ ↓ choose   ◀ ▶ change   '+keyName('back')+' back',W/2,H-14,13,'#8a8fa0','center',FONT,'700');};

// ---------- WebGL ----------
const PL={ok:false,tried:false};
const PL_VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const PL_LM=`precision highp float;uniform sampler2D o;uniform vec2 S;uniform float n;uniform float q;uniform float st;uniform float cl;uniform vec4 LP[16];uniform vec4 LC[16];varying vec2 v;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 oc2(vec2 p){return texture2D(o,p/S).rg;}
void main(){vec2 p=v*S;vec2 o0=oc2(p);bool in0=o0.r>.5||o0.g>.5;vec3 L=vec3(0.);
 for(int i=0;i<16;i++){if(float(i)>=n)break;vec2 lp=LP[i].xy;float R=LP[i].z;float d=length(lp-p);if(d>=R)continue;float a=1.-d/R;a*=a;if(a<.002)continue;
  float sh=0.;for(int k=0;k<16;k++){if(float(k)>=q)break;float an=(float(k)+hs(p+float(i)*3.1))*6.2832/q;vec2 tg=lp+vec2(cos(an),sin(an))*LP[i].w*(.3+.7*hs(p*1.37+float(k)));
   vec2 dr=tg-p;float dl=length(dr);float vis=1.;bool ins=in0;for(int s=1;s<=72;s++){if(float(s)>st)break;float f=float(s)/st*.97;vec2 ov=oc2(p+dr*f);bool hit=ov.r>.5||(ov.g>.5&&f*dl<cl);if(ins){if(!hit)ins=false;}else if(hit){vis=0.;break;}}sh+=vis;}
  L+=LC[i].rgb*a*(sh/q);}
 gl_FragColor=vec4(L*.25,1.);}`;
const PL_BL=`precision highp float;uniform sampler2D u;uniform vec2 S;uniform float th;varying vec2 v;
void main(){vec3 b=vec3(0.),g=vec3(0.);for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j));float w=exp(-dot(o,o)/6.);vec3 c=texture2D(u,v+o*7./S).rgb;b+=max(c-th,0.)*w;g+=c*w;}
 gl_FragColor=vec4(b/9.6,1.);}`;
const PL_GI=`precision highp float;uniform sampler2D u;uniform vec2 S;varying vec2 v;
void main(){vec3 g=vec3(0.);float ws=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j));float w=exp(-dot(o,o)/8.);g+=texture2D(u,v+o*16./S).rgb*w;ws+=w;}gl_FragColor=vec4(g/ws,1.);}`;
const PL_CO=`precision highp float;uniform sampler2D u;uniform sampler2D lm;uniform sampler2D bt;uniform sampler2D gt;uniform vec2 LS;uniform vec2 S;uniform vec3 amb;uniform float inten;uniform float gi;uniform float bl;uniform float hl;uniform vec3 gr;uniform float gra;uniform float vg;uniform vec2 mp;uniform float ms;uniform vec3 mc;uniform sampler2D oc;uniform float ao;uniform float dc;varying vec2 v;
void main(){vec3 sc=texture2D(u,v).rgb;vec2 lv=vec2(v.x,1.-v.y);
 vec3 L=vec3(0.);float ws=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0&&j==0)?4.:(i==0||j==0)?2.:1.;L+=texture2D(lm,lv+vec2(float(i),float(j))*1.2/LS).rgb*w;ws+=w;}L=L/ws*4.*inten;
 vec3 lit=amb+L;vec3 b=texture2D(bt,lv).rgb;vec3 g=texture2D(gt,lv).rgb;
 vec3 col=sc*lit+sc*g*L*gi*.6+b*bl*1.3+L*hl*.06;
 if(ms>0.){vec2 d=(mp-v)/28.;vec2 q=v;float w=1.,ra=0.;for(int i=0;i<28;i++){q+=d;vec3 c=texture2D(u,q).rgb;ra+=max(dot(c,vec3(.3,.59,.11))-.82,0.)*3.*w*(1.-smoothstep(.0,.35,length((q-mp)*vec2(1.78,1.))));w*=.93;}
  float fall=1.-smoothstep(0.,.9,length((v-mp)*vec2(1.78,1.)));col+=mc*ra*ms*(.35+.65*fall)*.22;}
 if(ao>0.&&texture2D(oc,v).r<.5){float o=0.;for(int i=0;i<12;i++){float an=float(i)*.5236;float r=(i<6?10.:22.);o+=texture2D(oc,v+vec2(cos(an),sin(an))*r/S).r*(i<6?1.:.6);}col*=1.-ao*clamp(o/7.,0.,1.)*.55;}
 col=mix(col,col*gr,gra);
 if(dc>0.)col=min(col,sc*1.08+.03);
 col=mix(col,.78+.22*(1.-exp(-(col-.78)*3.2)),step(.78,col));
 vec2 q=v*2.-1.;col*=1.-vg*dot(q,q)*.35;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
const OCV=document.createElement('canvas');OCV.width=W/2;OCV.height=H/2;const ocx=OCV.getContext('2d');
function plInit(){PL.tried=true;try{
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const gl=c.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
 const prog=fs=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,PL_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;};
 const pLM=prog(PL_LM),pCO=prog(PL_CO),pBL=prog(PL_BL),pGI=prog(PL_GI);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;};
 const tS=tex(),tO=tex(),tL=tex(),tB=tex(),tG=tex();const fb=gl.createFramebuffer(),fbB=gl.createFramebuffer(),fbG=gl.createFramebuffer();
 const U=(p,ns)=>{const o={};for(const n of ns)o[n]=gl.getUniformLocation(p,n);return o;};
 Object.assign(PL,{c,gl,pLM,pCO,pBL,pGI,tS,tO,tL,tB,tG,fb,fbB,fbG,lmW:0,lmH:0,uB:U(pBL,['u','S','th']),uG:U(pGI,['u','S']),
  uL:Object.assign(U(pLM,['o','S','n','q','st','cl']),{LP:gl.getUniformLocation(pLM,'LP[0]'),LC:gl.getUniformLocation(pLM,'LC[0]')}),
  uC:U(pCO,['dc','oc','ao','mp','ms','mc','u','lm','bt','gt','LS','S','amb','inten','gi','bl','hl','gr','gra','vg']),LP:new Float32Array(64),LC:new Float32Array(64),ok:true});
}catch(e){PL.ok=false;PL.err=String(e);console.warn('path lighting off:',e);}}
function hex3(c,k){if(!c||c[0]!=='#'){return [k,k,k];}let h=c.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h.slice(0,6),16);return [(n>>16&255)/255*k,(n>>8&255)/255*k,(n&255)/255*k];}
let PLCUT=null;
function plRun(){const g=GFX(),gl=PL.gl,c=PL.c;const key=PLCUT?PLCUT.key:themeKey();const ambK=AMB[key]!=null?AMB[key]:0.15;const day=ambK<0.15;const z=PLCUT?PLCUT.z:(G.cam.z||1);
 if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height;}
 const div={quarter:4,third:3,half:2,full:1}[g.lmres]||3;const lw=Math.max(32,Math.round(W/div)),lh=Math.max(18,Math.round(H/div));
 if(lw!==PL.lmW||lh!==PL.lmH){PL.lmW=lw;PL.lmH=lh;const mk=(t,f,w,h)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);};
  mk(PL.tL,PL.fb,lw,lh);mk(PL.tB,PL.fbB,Math.round(W/4),Math.round(H/4));mk(PL.tG,PL.fbG,Math.round(W/8),Math.round(H/8));gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 // what blocks light: solid tiles, and (optionally) everyone
 ocx.setTransform(1,0,0,1,0,0);ocx.fillStyle='#000';ocx.fillRect(0,0,OCV.width,OCV.height);ocx.fillStyle='#f00';const L=G.L;
 if(PLCUT)PLCUT.occ(ocx,g);else{const c0=Math.floor(G.cam.x/TILE)-1,c1=c0+Math.ceil(W/(TILE*z))+3;for(let r=0;r<ROWS;r++)for(let col=c0;col<=c1;col++){if(tileAt(col,r)!==1)continue;const [x0,y0]=w2s(col*TILE,r*TILE),[x1,y1]=w2s((col+1)*TILE,(r+1)*TILE);ocx.fillRect(x0/2,y0/2,(x1-x0)/2+0.5,(y1-y0)/2+0.5);}
 ocx.fillStyle='#0f0';if(g.occ==='on'){const who=[G.player].concat(G.enemies||[]).concat(G.boss&&G.bossStarted&&!G.boss.dead?[G.boss]:[]);for(const e of who){if(!e||e.dead)continue;const w=(e.w||24)*(e.scale||1)*0.55,[sx,sy]=w2s(e.cx,e.y+(e.h||60)*0.08),[fx,fy]=w2s(e.cx,e.y+(e.h||60));
   ocx.beginPath();ocx.ellipse(sx/2,(sy+fy)/4,w*z/2,(fy-sy)/4,0,0,TAU);ocx.fill();}}}
 // lights
 const rng={short:0.75,normal:1,long:1.45}[g.range]||1,soft={sharp:4,soft:14,very:30}[g.soft]||14,maxl=+g.maxl||12;
 const ls=[];for(const l of (PLCUT?PLCUT.lights:sceneLights())){const [sx,sy]=PLCUT?[l.x,l.y]:w2s(l.x,l.y);const R=l.r*rng*z*1.15;if(sx<-R||sx>W+R||sy<-R||sy>H+R)continue;const k=(l.s||0.7)*1.7*(day?0.16:1);ls.push([sx,sy,R,soft,...hex3(l.col,k)]);}
 ls.sort((a,b)=>Math.hypot(a[0]-W/2,a[1]-H/2)-Math.hypot(b[0]-W/2,b[1]-H/2));
 if(PLCUT){for(const d of PLCUT.dark)ls.unshift([d[0],d[1],300*z,40,-0.75,-0.72,-0.68]);}else for(const b of [G.boss].concat(G.enemies||[]))if(b&&!b.dead&&b.cfg&&b.cfg.sombra&&(b!==G.boss||G.bossStarted)){const [sx,sy]=w2s(b.cx,b.cy);ls.unshift([sx,sy,300*z,40,-0.75,-0.72,-0.68]);}
 if(g.sun==='on'){let s;if(CEL){const c=CEL.col,k=day?0.07:1.05,m=Math.max(c[0],c[1],c[2])||1;s=[CEL.x,CEL.y,day?3400:2600,Math.max(30,CEL.size*1.6),c[0]/m*k,c[1]/m*k,(c[2]/m*0.9+0.1)*k];}
  else s=day?[W*0.12,-H*0.9,3600,150,0.8,0.76,0.66]:[W*0.82,-H*1.0,3600,110,0.36,0.42,0.62];ls.unshift(s);}
 ls.length=Math.min(ls.length,maxl);PL.LP.fill(0);PL.LC.fill(0);ls.forEach((l,i)=>{PL.LP.set([l[0],l[1],l[2],l[3]],i*4);PL.LC.set([l[4],l[5],l[6],0],i*4);});
 // unplug last frame's light/bloom/bounce images before drawing new ones into them (a GPU can't read and write the same image)
 for(const u of [2,3,4]){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,null);}
 // upload scene + mask
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,PL.tS);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,PL.tO);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,OCV);
 // pass 1: lightmap
 const Q={low:[1,16],med:[3,24],high:[5,32],ultra:[8,44],max:[14,64]}[g.rayq]||[3,24];
 gl.bindFramebuffer(gl.FRAMEBUFFER,PL.fb);gl.viewport(0,0,lw,lh);gl.useProgram(PL.pLM);const uL=PL.uL;
 gl.uniform1i(uL.o,1);gl.uniform2f(uL.S,W,H);gl.uniform1f(uL.n,ls.length);gl.uniform1f(uL.q,Q[0]);gl.uniform1f(uL.st,Q[1]);gl.uniform1f(uL.cl,({short:46,medium:95,long:190}[g.cshad]||46)*z);gl.uniform4fv(uL.LP,PL.LP);gl.uniform4fv(uL.LC,PL.LC);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 // bloom (quarter res) and colour-bounce (eighth res) passes
 gl.bindFramebuffer(gl.FRAMEBUFFER,PL.fbB);gl.viewport(0,0,Math.round(W/4),Math.round(H/4));gl.useProgram(PL.pBL);gl.uniform1i(PL.uB.u,0);gl.uniform2f(PL.uB.S,W,H);gl.uniform1f(PL.uB.th,day?0.9:0.74);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.bindFramebuffer(gl.FRAMEBUFFER,PL.fbG);gl.viewport(0,0,Math.round(W/8),Math.round(H/8));gl.useProgram(PL.pGI);gl.uniform1i(PL.uG.u,0);gl.uniform2f(PL.uG.S,W,H);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 // pass 2: composite
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,c.width,c.height);gl.useProgram(PL.pCO);const uC=PL.uC;
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,PL.tL);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PL.tB);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,PL.tG);
 gl.uniform1f(uC.dc,day?1:0);gl.uniform1i(uC.oc,1);gl.uniform1f(uC.ao,{off:0,low:0.5,high:1}[g.ao]||0);gl.uniform1i(uC.u,0);gl.uniform1i(uC.lm,2);gl.uniform1i(uC.bt,3);gl.uniform1i(uC.gt,4);gl.uniform2f(uC.LS,lw,lh);gl.uniform2f(uC.S,W,H);
 const a0=(day?0.93:Math.max(0.28,0.8-ambK)+(CEL&&g.sun==='on'?0.07:0)+(typeof INDOOR!=='undefined'&&INDOOR.has(key)?0.12:0))*(+g.amb/5),ac=hex3('#'+(AMBC[key]?AMBC[key].split(',').map(x=>(+x|0).toString(16).padStart(2,'0')).join(''):'8090c0'),1);
 const tint=day?[1,0.98,0.94]:[0.8+ac[0]*0.6,0.82+ac[1]*0.6,0.95+ac[2]*0.3];gl.uniform3f(uC.amb,a0*tint[0],a0*tint[1],a0*tint[2]);
 gl.uniform1f(uC.inten,(+g.inten)/5);gl.uniform1f(uC.gi,({off:0,low:0.5,med:1,high:1.6}[g.gi]||0)*(day?0.4:1));gl.uniform1f(uC.bl,(+g.bloom)/10);gl.uniform1f(uC.hl,(+g.halo)/5*(day?0.3:1));
 const gr=day?[1.06,1.0,0.9]:[0.9,0.95,1.1];gl.uniform3f(uC.gr,gr[0],gr[1],gr[2]);gl.uniform1f(uC.gra,{off:0,subtle:0.25,strong:0.55}[g.grade]||0);gl.uniform1f(uC.vg,(+g.vig)/10);
 const gs=({off:0,subtle:1,strong:2.2}[g.glare]||0)*(day?0:1);if(CEL&&gs){gl.uniform2f(uC.mp,CEL.x/W,CEL.y/H);gl.uniform1f(uC.ms,gs);const c=CEL.col,m=Math.max(c[0],c[1],c[2])||1;gl.uniform3f(uC.mc,c[0]/m,c[1]/m,c[2]/m);}else gl.uniform1f(uC.ms,0);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 // back onto the game canvas, under the HUD
 ctx.save();rawIdentity(ctx);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.drawImage(c,0,0,cv.width,cv.height);ctx.restore();}
{const _dl=drawLighting;drawLighting=function(){const g=GFX();
  if(g.light==='path'&&G.L&&G.player&&G.L.grid){if(!PL.tried)plInit();if(PL.ok){try{plRun();return;}catch(e){PL.ok=false;console.warn(e);}}
   const k=g.light;g.light='ray';try{_dl();}finally{g.light=k;}return;}
  _dl();};}
// in GPU mode the real shadows replace the fake drop shadows on characters (the rim light stays)
{const _lp=litParams;litParams=function(self){const r=_lp(self);if(GFX().light==='path'&&PL.ok)r.noShadow=true;return r;};}

// Sombra: with the new lighting there's no fake black pool under him — the light around him just dies.
function fakeShadowsOn(){const g=GFX();return g.preset==='low'||g.light==='classic'||g.light==='off';}
{const _sp=shadowPool;shadowPool=function(...a){if(fakeShadowsOn())return _sp(...a);};}

// ---------- find the moon (or sun) in the sky every half second ----------
const SKC=document.createElement('canvas');SKC.width=160;SKC.height=90;const skx=SKC.getContext('2d',{willReadFrequently:true});
let CEL=null,CEL_T=-99,CEL_K='';
function celScan(){try{skx.drawImage(cv,0,0,cv.width,cv.height,0,0,160,90);const RW=36,d=skx.getImageData(0,0,160,RW).data;let best=0,bs=-1e9,bi=-1;
  for(let i=0;i<160*RW;i++){const l=d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11;const sc=l-((i/160)|0)*1.2;if(l>185&&sc>bs){bs=sc;best=l;bi=i;}}
  if(bi<0){CEL=null;return;}const bx=bi%160,by=(bi/160)|0;let sx=0,sy=0,n=0,r=0,g=0,b=0;
  for(let y=Math.max(0,by-12);y<Math.min(RW,by+12);y++)for(let x=Math.max(0,bx-12);x<Math.min(160,bx+12);x++){const i=(y*160+x)*4,l=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;if(l>best-45){sx+=x;sy+=y;n++;r+=d[i];g+=d[i+1];b+=d[i+2];}}
  if(n<4||n>260){CEL=null;return;}CEL={x:sx/n*W/160,y:sy/n*H/90,size:Math.sqrt(n)*W/160,col:[r/n/255,g/n/255,b/n/255]};}catch(e){CEL=null;}}
{const _dp=depthPass;depthPass=function(th,cx,t){_dp(th,cx,t);const k=typeof themeKey==='function'?themeKey():'';if(GFX().light==='path'&&(G.t-CEL_T>(spdOn()?90:30)||k!==CEL_K)){CEL_T=G.t;CEL_K=k;celScan();}};}

// ---------- stickman shadows: each character's real silhouette, cast away from the light ----------
// The blob shadows from the GPU mask are gone (they looked like big dark lumps); characters now throw their own shape.
GFX_DEF.occ='off';{const s=G.save.set;if(s.gfx&&!s.gfx.__v3){s.gfx.occ='off';s.gfx.__v3=true;}}
const GFX_OCC=GFX_ROWS.findIndex(r=>r[0]==='occ');if(GFX_OCC>=0)GFX_ROWS.splice(GFX_OCC,1);
GFX_TIPS.cshad='How long the stickman shadows are.';
function shadowLight(self){// direction toward the light that matters most for this character (screen space)
 const [px,py]=w2s(self.cx,self.cy);let best=null,bk=0;
 for(const l of sceneLights()){if(l.src===self)continue;const [lx,ly]=w2s(l.x,l.y);const d=Math.hypot(lx-px,ly-py),R=l.r*(G.cam.z||1);if(d>=R)continue;const k=(l.s||0.7)*(1-d/R);if(k>bk){bk=k;best=[lx,ly];}}
 if(best&&bk>0.15)return {x:best[0]-px,y:best[1]-py,k:Math.min(1,bk*1.3)};
 if(CEL&&GFX().sun==='on')return {x:CEL.x-px,y:CEL.y-py,k:0.7};
 const K=keyLight();return {x:K.ux,y:K.uy,k:0.5};}
function stickShadow(self,M,ox,oy,Wd,Hd,z){const g=GFX();if(g.light==='off')return;const L=shadowLight(self);const d=Math.hypot(L.x,L.y)||1,ux=L.x/d,uy=L.y/d;
 const maxK={short:0.55,medium:1.0,long:1.6}[g.cshad]||0.55;
 // light from the left -> shadow leans right; a high light gives a short lean, a low light a long one
 const kx=clamp(-ux/Math.max(0.3,Math.abs(uy)),-maxK,maxK),sy=clamp(0.55+Math.abs(uy)*0.4,0.55,0.95);
 if(Math.abs(kx)<0.04)return;
 const F=M.transformPoint(new DOMPoint(self.cx,self.y+(self.h||60)));
 ctx.save();rawIdentity(ctx);ctx.globalAlpha=0.42*L.k;ctx.filter=`brightness(0) blur(${(1.5*z).toFixed(1)}px)`;
 ctx.transform(1,0,-kx,sy,kx*F.y,F.y*(1-sy));ctx.drawImage(OFFL,0,0,Wd,Hd,ox,oy,Wd,Hd);ctx.filter='none';ctx.restore();}
