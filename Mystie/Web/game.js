// Draws the game and passes the player's hands to it. All the rules live in mystie.wasm, built from Source/Mystie/MystieCore.h.
// Game axes: X up the street, Y right, Z up (cm). three.js: x = X, y = Z, z = Y.
import * as T from './lib/three.js';
const $=i=>document.getElementById(i),V3=T.Vector3,test=new URLSearchParams(location.search).has('test');
const MSG={1:'The festival ended hours ago. The lanterns are still lit.',2:'That lantern is moving.',3:'There was nobody inside. A paper wish floats out.',4:'Rested at the bridge. If you fall, you will wake here.',5:'Six wishes set free. The street is quiet now. Press R, or View on a controller, to play again.',6:'Get up, Mystie.',7:'Red star! Strike now and its attack breaks.',8:'It is furious. You cannot stop this one. Dodge!'};
const HERO=['idle','run','attack','dodge','hurt','die'],GUEST=['idle','walk','attack','hurt','die'],NG=6;

// ---------- loading, with real progress
const SIZE={'pictures_data.json':2.83,'town_data.json':5.47,'mystie_data.json':5.14,'guest_data.json':2.29,'town.json':.05,'mystie.wasm':.03};let got=0;
function bar(){const a=Object.values(SIZE).reduce((x,y)=>x+y)*1e6,f=Math.min(1,got/a);if($('go').disabled)$('go').textContent='Loading '+Math.floor(f*100)+'%';}
async function bytes(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;got+=value.length;bar();}
	let b=new Uint8Array(n),o=0;for(const x of L){b.set(x,o);o+=x.length;}
	if(u.endsWith('_data.json')){const s=atob(new TextDecoder().decode(b.subarray(9,b.length-2)));b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);}      // {"data":"..."}: web hosts all agree to serve json
	if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return b;}
// every picture is in one file: a list of names and places, then the pictures
const texs={},loader=new T.TextureLoader();let urls={};
const pictures=await bytes('pictures_data.json').then(b=>{const n=new DataView(b.buffer).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));for(const[k,[o,l]]of Object.entries(L))urls[k]=URL.createObjectURL(new Blob([b.subarray(4+n+o,4+n+o+l)],{type:k.endsWith('png')?'image/png':'image/webp'}));return 1;}).catch(e=>{$('go').textContent='Could not load';throw e;});
function tex(n,ext='webp',srgb=true){return texs[n]??=(()=>{const t=loader.load(urls[`${n}.${ext}`],undefined,undefined,()=>console.error('missing picture',n));t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t;})();}

// ---------- the look: one night, shared by everything
const R=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,8,30000);
const ground=tex('ground_light','png',false);ground.wrapS=ground.wrapT=T.ClampToEdgeWrapping;ground.anisotropy=1;
const NIGHT=`
const vec3 FOG=vec3(.016,.036,.088);
vec3 film(vec3 C){C*=1.42;C=clamp((C*(2.51*C+.03))/(C*(2.43*C+.59)+.14),0.,1.);C=pow(C,vec3(1./2.2));float g=dot(C,vec3(.3333));return g+(C-g)*1.16;}
vec3 night(vec3 C,vec3 w){vec3 d=w-cameraPosition;float D=length(d),q=abs(d.y)<1.?1.:(1.-exp(-clamp(d.y/420.,-6.,60.)))/(d.y/420.);float k=exp(-exp(-cameraPosition.y/420.*.6)*q*D/4300.-D/38000.);return film(C*k+FOG*(1.-k)*1.5);}
`;
const LIT={value:ground},time={value:0};
function townMat(name){
	const [t,fl]=name.split('#'),glow=fl==='e',k=t.startsWith('lan_')||t.startsWith('lamp_')?2.6:glow?1.5:1;
	return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:tex(t)},lit:LIT},defines:{GLOW:glow?1:0,WET:t==='puddle'?1:0,K:k.toFixed(2)},
	vertexShader:`attribute vec4 tint;varying vec2 u;varying vec4 c;varying vec3 w;void main(){u=uv;c=tint;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
	fragmentShader:`uniform sampler2D map,lit;varying vec2 u;varying vec4 c;varying vec3 w;${NIGHT}
	void main(){vec3 a=texture2D(map,u).rgb,E=c.rgb*c.rgb*4.;
	#if GLOW
	gl_FragColor=vec4(night(a*E*K,w),1.);
	#else
	if(c.a>.5){vec2 g=(vec2(w.x,w.z)+vec2(3500.,2048.))/vec2(8192.,4096.);vec3 l=texture2D(lit,g).rgb;l=l*l*4.;vec3 v=normalize(cameraPosition-w);float f=pow(1.-clamp(v.y,0.,1.),4.);float b=dot(a,vec3(.33));
		#if WET
		{vec3 q=vec3(0.);vec2 s=-normalize(v.xz+1e-4);for(int i=0;i<7;i++){vec2 o=g+s*vec2(1.,2.)*(120.+float(i)*95.+18.*sin(w.x*.09+w.z*.05))/8192.;vec3 z=texture2D(lit,o).rgb;z=z*z*4.;q+=z*z*.16;}
		float e=1.-smoothstep(.0,.9,v.y);gl_FragColor=vec4(night(vec3(.006,.010,.026)*(.6+1.6*e)+q*(.012+.05*e)*(.8+.2*sin(w.x*.11+2.*sin(w.z*.07)))*vec3(1.,.85,.7),w),1.);return;}
		#endif
		vec2 r=g-normalize(v.xz+1e-4)*vec2(150.,300.)/8192.;vec3 l2=texture2D(lit,r).rgb;l2=l2*l2*4.;
		gl_FragColor=vec4(night(a*E*l+l2*f*(.05+b*.45),w),1.);return;}
	gl_FragColor=vec4(night(a*E,w),1.);
	#endif
	}`});}
function bodyMat(name,L){
	if(name.includes('ink_outline'))return new T.ShaderMaterial({uniforms:{},vertexShader:SKIN,fragmentShader:`varying vec3 w,n;varying vec2 u;${NIGHT}void main(){gl_FragColor=vec4(night(vec3(.004,.003,.006),w),1.);}`});
	const t=name.replace(/^M_/,'').split('#')[0],glow=name.includes('#e');
	return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:tex(t)},kd:L.kd,kc:L.kc,am:L.am,flash:L.flash},vertexShader:SKIN,
	fragmentShader:`uniform sampler2D map;uniform vec3 kd,kc,am;uniform float flash;varying vec3 w,n;varying vec2 u;${NIGHT}
	void main(){vec3 a=texture2D(map,u).rgb;
	${glow?'gl_FragColor=vec4(night(a*3.2,w),1.);return;':''}
	vec3 v=normalize(cameraPosition-w),N=normalize(n)*(gl_FrontFacing?1.:-1.);float s=smoothstep(.02,.07,dot(N,kd)),r=smoothstep(.62,.70,1.-dot(N,v))*smoothstep(-.1,.5,N.y+.25);
	vec3 C=a*(vec3(.13,.15,.27)+am*.55+kc*s)+r*vec3(.05,.08,.15)*(.35+a);gl_FragColor=vec4(night(mix(C,vec3(1.6,1.5,1.4),flash),w),1.);}`});}
const SKIN=`#include <skinning_pars_vertex>
varying vec3 w,n;varying vec2 u;void main(){u=uv;
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 p=modelMatrix*vec4(transformed,1.);w=p.xyz;n=mat3(modelMatrix)*objectNormal;gl_Position=projectionMatrix*viewMatrix*p;}`;

const sky=new T.Mesh(new T.SphereGeometry(20000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
fragmentShader:`varying vec3 d;uniform float time;${NIGHT}
float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
void main(){vec3 v=normalize(d);float e=clamp(v.y,0.,1.);vec3 C=FOG*1.5*exp(-e*4.2)+vec3(.012,.017,.055)*(1.-exp(-e*4.));
vec3 g=v*70.,i=floor(g);float r=h(i);if(r>.955){vec3 o=i+.5+(vec3(h(i+1.),h(i+2.),h(i+3.))-.5)*.6;float q=length(cross(v,normalize(o)))*70.;C+=smoothstep(.11+.10*h(i+4.),.0,q)*(.3+1.1*h(i+5.))*(.75+.25*sin(time*(1.+3.*r)+r*900.))*(1.-exp(-e*7.));}
float a=degrees(acos(clamp(dot(v,normalize(vec3(.80,.62,.42))),-1.,1.)));float m=clamp((3.6-a)/.10,0.,1.),q=sin(v.z*90.+3.*sin(v.y*70.))*sin(v.y*110.);C=mix(C,vec3(1.,.97,.86)*(.85+.10*q),m);C+=exp(-a/5.)*.12*vec3(.6,.75,1.);gl_FragColor=vec4(film(C),1.);}`}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);

// soft lights: every lamp, every Guest's star, the sparks
function dots(n){const g=new T.BufferGeometry(),a=(k)=>{const b=new T.BufferAttribute(new Float32Array(n*k),k);b.setUsage(T.DynamicDrawUsage);return b;};g.setAttribute('position',a(3));g.setAttribute('tint',a(3));g.setAttribute('size',a(1));
	const p=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{H:view.H},vertexShader:`attribute vec3 tint;attribute float size;varying vec3 c;uniform float H;void main(){vec4 p=viewMatrix*vec4(position,1.);float D=length(p.xyz);c=tint*exp(-D/5200.);p.xyz*=1.-min(60.,D*.3)/D;gl_Position=projectionMatrix*p;gl_PointSize=min(size*H/-p.z,900.);}`,
	fragmentShader:`varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float k=pow(1.-r,2.6)*.55+.45*pow(1.-r,9.);gl_FragColor=vec4(c*k,1.);}`}));p.frustumCulled=false;scene.add(p);return p;}
const view={H:{value:800}};

// ---------- sound, made here from nothing
let A=null,noise,master;
function sound(){if(A)return;try{A=new (window.AudioContext||window.webkitAudioContext)();}catch{return;}
	master=A.createGain();master.gain.value=.5;master.connect(A.destination);noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
	const w=A.createBufferSource();w.buffer=noise;w.loop=true;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g=A.createGain();g.gain.value=.10;const l=A.createOscillator();l.frequency.value=.07;const lg=A.createGain();lg.gain.value=130;l.connect(lg).connect(f.frequency);l.start();w.connect(f).connect(g).connect(master);w.start();}
function hush(f0,f1,t,v,q=1){if(!A)return;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),n=A.currentTime;s.buffer=noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+t*.25);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(f).connect(g).connect(master);s.start(n,Math.random());s.stop(n+t);}
function tone(f0,f1,t,v,type='sine',at=0){if(!A)return;const o=A.createOscillator(),g=A.createGain(),n=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(master);o.start(n);o.stop(n+t+.02);}

// ---------- the player's hands
const key={},hand={mx:0,my:0,lx:0,ly:0,tap:0,hold:0};let playing=false;
const BTN={KeyJ:1,Enter:1,Space:2,ShiftLeft:2,KeyK:2,KeyE:4,KeyF:4,KeyQ:8,Tab:8,KeyR:16};
addEventListener('keydown',e=>{if(!playing)return;if(e.code==='Tab'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(!e.repeat){key[e.code]=1;hand.tap|=BTN[e.code]||0;}});
addEventListener('keyup',e=>{key[e.code]=0;});addEventListener('blur',()=>{for(const k in key)key[k]=0;});
const cv=$('view');cv.addEventListener('contextmenu',e=>e.preventDefault());
const lock=()=>{try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}};
cv.addEventListener('mousedown',e=>{if(!playing)return;if(document.pointerLockElement!==cv)lock();hand.tap|=e.button===0?1:e.button===2?2:8;});
addEventListener('mousemove',e=>{if(!playing||document.body.classList.contains('touch'))return;hand.lx+=Math.max(-90,Math.min(90,e.movementX))*.0026;hand.ly-=Math.max(-90,Math.min(90,e.movementY))*.0021;});
const st=$('stick'),fing={};
cv.addEventListener('touchstart',e=>{e.preventDefault();document.body.classList.add('touch');for(const t of e.changedTouches){const left=t.clientX<innerWidth*.45;fing[t.identifier]={left,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY};if(left){st.style.cssText=`display:block;left:${t.clientX}px;top:${t.clientY}px`;st.firstElementChild.style.translate='0 0';}}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){const f=fing[t.identifier];if(!f)continue;if(f.left){let x=(t.clientX-f.x0)/52,y=(t.clientY-f.y0)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}hand.mx=x;hand.my=-y;st.firstElementChild.style.translate=`${x*40}px ${y*40}px`;}else{hand.lx+=(t.clientX-f.x)*.0062;hand.ly-=(t.clientY-f.y)*.0048;}f.x=t.clientX;f.y=t.clientY;}},{passive:false});
const lift=e=>{for(const t of e.changedTouches){if(fing[t.identifier]?.left){hand.mx=hand.my=0;st.style.display='none';}delete fing[t.identifier];}};cv.addEventListener('touchend',lift);cv.addEventListener('touchcancel',lift);
for(const[i,b]of[['tA',1],['tD',2],['tS',4],['tL',8]])$(i).addEventListener('pointerdown',e=>{e.preventDefault();hand.tap|=b;});
// controller: Xbox, PlayStation, Switch and most others. A button counts once per press
const pad={now:null,id:-1,held:new Set(),tap:new Set()};
function stick(x=0,y=0,curve){const l=Math.hypot(x,y);if(l<.18)return[0,0];const k=Math.min(1,(l-.18)/.76)**curve/l;return[x*k,y*k];}
function readPad(){
	let L=[];try{L=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.axes.length>=2&&p.buttons.length>=8);}catch{}
	const busy=p=>p.buttons.some(b=>b.pressed)||p.axes.slice(0,4).some(v=>Math.abs(v)>.5);
	const p=L.find(p=>p.index!==pad.id&&busy(p)&&!L.some(q=>q.index===pad.id&&busy(q)))||L.find(p=>p.index===pad.id)||L[0]||null;
	if((p?.index??-1)!==pad.id){pad.id=p?.index??-1;pad.held.clear();showKeys(p);if(!p&&playing)pause();}
	const h=new Set();p?.buttons.forEach((b,i)=>{if(b.pressed||b.value>.45)h.add(i);});pad.tap=new Set([...h].filter(i=>!pad.held.has(i)));pad.held=h;pad.now=p;
}
function rumble(ms,strong,weak){try{if(pad.now)pad.now.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak})?.catch?.(()=>{});}catch{}}
function hands(dt){
	let mx=hand.mx+(key.KeyD?1:0)-(key.KeyA?1:0),my=hand.my+(key.KeyW?1:0)-(key.KeyS?1:0),lx=hand.lx+((key.ArrowRight?1:0)-(key.ArrowLeft?1:0))*2.4*dt,ly=hand.ly+((key.ArrowUp?1:0)-(key.ArrowDown?1:0))*1.5*dt,d=hand.tap;
	const p=pad.now;if(p){const l=stick(p.axes[0],p.axes[1],1),r=stick(p.axes[2],p.axes[3],1.7);mx+=l[0];my-=l[1];lx+=r[0]*3.3*dt;ly-=r[1]*2.1*dt;const b=i=>pad.tap.has(i);
		d|=(b(2)||b(7)?1:0)|(b(0)||b(1)?2:0)|(b(3)||b(4)?4:0)|(b(11)||b(5)?8:0);}
	hand.lx=hand.ly=0;hand.tap=0;return[mx,my,lx,ly,d];}
function showKeys(p){
	const sony=/054c|playstation|dualsense|dualshock|^wireless controller/i.test(p?.id||''),n=sony?['Cross','Square','Triangle','R1','Options']:/057e|nintendo|pro controller/i.test(p?.id||'')?['B','Y','X','R','Plus']:['A','X','Y','RB','Menu'];
	const L=p?[['Left stick','move'],['Right stick','look'],[n[1],'attack'],[n[0],'dodge'],[n[2],'touch the sword: fast for 1 minute'],[n[3],'lock on'],[n[4],'pause']]:matchMedia('(pointer:coarse)').matches?[['Left side','move'],['Right side','look'],['Buttons','fight']]:[['WASD','move'],['Mouse','look'],['Click','attack'],['Space','dodge'],['E','touch the sword: fast for 1 minute'],['Q','lock on'],['Controller','press any button on it']];
	$('keys').innerHTML=L.map(([a,b])=>`<span><b>${a}</b> ${b}</span>`).join('');if(!playing&&!$('go').disabled)$('go').textContent=(started_?'Carry on':'Play')+(p?` (${n[0]})`:'');}
let started_=false,pause=()=>{};showKeys(null);
$('wish').innerHTML='<i></i>'.repeat(NG);

// ---------- go
(async()=>{
const[wasm,townB,town,mb,gb]=await Promise.all([bytes('mystie.wasm'),bytes('town_data.json'),bytes('town.json').then(b=>JSON.parse(new TextDecoder().decode(b))),bytes('mystie_data.json'),bytes('guest_data.json')]);
const{instance:{exports:G}}=await WebAssembly.instantiate(wasm,{env:{sinf:Math.sin,cosf:Math.cos,atan2f:Math.atan2,powf:Math.pow}});G.start();const O=new Float32Array(G.memory.buffer,G.state(),16+14*7+5*6);
// town
{const mats={},buf=townB.buffer;for(const p of town.parts){const g=new T.BufferGeometry();let o=p.at;const take=(C,n)=>{const a=new C(buf,o,n);o+=a.byteLength;return a;};
	g.setAttribute('position',new T.BufferAttribute(take(Float32Array,p.nv*3),3));g.setAttribute('uv',new T.BufferAttribute(take(Float32Array,p.nv*2),2));g.setAttribute('tint',new T.BufferAttribute(take(Uint8Array,p.nv*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint32Array,p.ni),1));
	const b=p.box;g.boundingBox=new T.Box3(new V3(b[0],b[2],b[1]),new V3(b[3],b[5],b[4]));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());const m=new T.Mesh(g,mats[p.tex]??=townMat(p.tex));m.matrixAutoUpdate=false;scene.add(m);}}
const lamps=dots(town.lights.length);town.lights.forEach((l,i)=>{const k=l.kind==='star'?.16:.34;lamps.geometry.attributes.position.setXYZ(i,l.at[0],l.at[2],l.at[1]);lamps.geometry.attributes.tint.setXYZ(i,...l.color.map(c=>c*k));lamps.geometry.attributes.size.setX(i,l.kind==='star'?150:330);});
const stars=dots(NG*2),bits=dots(200);
// characters
const gl=new T.GLTFLoader(),load=b=>new Promise((ok,no)=>gl.parse(b.buffer,'',ok,no)),[mg,gg]=await Promise.all([load(mb),load(gb)]);
['guest_mask_angry','guest_mask_broken','lan_red','mystie_face_blink'].forEach(n=>tex(n));
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#000a');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);})();
class Actor{
	constructor(src,names,size){this.o=T.clone(src.scene);this.names=names;this.L={kd:{value:new V3(0,1,0)},kc:{value:new V3()},am:{value:new V3()},flash:{value:0}};this.M={};this.ink=[];const seen={};
		this.o.traverse(m=>{if(m.isMesh){const n=m.material.name;m.material=seen[n]??=bodyMat(n,this.L);this.M[n]=m.material;m.frustumCulled=false;if(n.includes('ink'))this.ink.push(m);}});
		this.mix=new T.AnimationMixer(this.o);this.act=names.map(n=>{const c=src.animations.find(a=>a.name===n).clone();c.tracks=c.tracks.filter(t=>t.name!=='root.position');const a=this.mix.clipAction(c);a.play();a.enabled=false;return a;});
		this.shade=new T.Mesh(new T.PlaneGeometry(size,size).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));scene.add(this.o,this.shade);this.born=false;}
	pose(c,t,p,pt,b){this.act.forEach((a,i)=>{const w=i===c?(p===c?1:b):i===p?1-b:0;a.enabled=w>0;a.setEffectiveWeight(w);if(w>0)a.time=Math.min((i===c?t:pt)/30,a.getClip().duration-1e-4);});this.mix.update(0);}
	place(x,y,z,yaw){this.o.position.set(x,z,y);this.o.rotation.y=-yaw;this.shade.position.set(x,z+2.5,y);}
	light(dt){const p=this.o.position,d=new V3(),s=new V3(.35,.8,-.45).multiplyScalar(.06),c=new V3(.03,.045,.08);for(const l of town.lights){d.set(l.at[0]-p.x,l.at[2]-p.y-110,l.at[1]-p.z);const r=d.length();if(r>1300)continue;const k=l.power*6/(39.5*Math.max(r/100,1.2)**2)*Math.min(1,(1300-r)/400);s.addScaledVector(d,k/r);c.x+=l.color[0]*k;c.y+=l.color[1]*k;c.z+=l.color[2]*k;}
		const m=Math.max(c.x,c.y,c.z),q=Math.min(1,.85/m)*Math.max(1,.30/m);c.multiplyScalar(q);s.normalize();s.y=Math.max(s.y,.25);s.normalize();const k=this.born?Math.min(1,dt*5):1;this.born=true;this.L.kd.value.lerp(s,k).normalize();this.L.kc.value.lerp(c,k);this.L.am.value.copy(this.L.kc.value).multiplyScalar(.35);}
}
const hero=new Actor(mg,HERO,110),guests=Array.from({length:NG},()=>new Actor(gg,GUEST,190)),lure=guests.map(g=>g.o.getObjectByName('lure'));
// the sword's trail
const bone=hero.o.getObjectByName('sword_hard');hero.o.updateMatrixWorld(true);const inv=bone.matrixWorld.clone().invert(),head=new V3().setFromMatrixPosition(bone.matrixWorld),bl=town.blade.map(p=>new V3(p[0],p[2],p[1]).add(head).applyMatrix4(inv));
const TN=90,tg=new T.BufferGeometry(),tp=new T.BufferAttribute(new Float32Array(TN*6),3),ta=new T.BufferAttribute(new Float32Array(TN*2),1);tp.setUsage(T.DynamicDrawUsage);ta.setUsage(T.DynamicDrawUsage);tg.setAttribute('position',tp);tg.setAttribute('a',ta);{const ix=[];for(let i=0;i<TN-1;i++)ix.push(2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3);tg.setIndex(ix);}
const trail=new T.Mesh(tg,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float a;varying float k;varying float e;void main(){k=a;e=mod(float(gl_VertexID),2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float k,e;void main(){float q=clamp(k,0.,1.)*smoothstep(0.,.9,e);gl_FragColor=vec4(vec3(.75,.88,1.)*q*q*1.3,1.);}`}));trail.frustumCulled=false;scene.add(trail);
let trace=[],lastT=0,lastClip=0,clock=0;
// paper wishes that fly out of a beaten Guest
const PN=NG*22,pm=new T.InstancedMesh(new T.PlaneGeometry(7,17),new T.MeshBasicMaterial({side:T.DoubleSide}),PN),pp=Array.from({length:PN},()=>({t:99}));pm.frustumCulled=false;scene.add(pm);['#ffd98a','#ffb3bf','#9fe3da','#fff3d8'].forEach((c,i)=>{for(let k=i;k<PN;k+=4)pm.setColorAt(k,new T.Color(c));});
const dummy=new T.Object3D(),hid=new T.Matrix4().makeScale(0,0,0);
// loose sparks
const sp=Array.from({length:200},()=>({t:9,l:1}));let sn=0;function burst(x,y,z,n,c,v){while(n--){const s=sp[sn=(sn+1)%200];Object.assign(s,{x,y,z,vx:(Math.random()-.5)*v,vy:(Math.random()-.25)*v,vz:(Math.random()-.5)*v,t:0,l:.22+Math.random()*.35,c});}}
const was={hp:100,star:[],dead:[],age:[],msg:0,step:0,wish:0,clip:0};let red=0,started=false,fpsT=0,fpsN=0,scale=Math.min(devicePixelRatio||1,1.6);
function size(){R.setPixelRatio(scale);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?66:52;cam.updateProjectionMatrix();view.H.value=innerHeight*scale/(2*Math.tan(cam.fov*Math.PI/360))/1.4;}addEventListener('resize',size);size();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,q3=new V3(),q4=new V3();
function draw(dt){
	const run=O[13]>0?0:dt;clock+=run;time.value+=dt;
	// hero
	let o=16,x=O[o],y=O[o+1],z=O[o+2],yaw=O[o+3],c=O[o+4],t=O[o+5];hero.place(x,y,z,yaw);hero.light(dt);
	if(c===2){let a=lastClip===2&&t>=lastT?lastT:t;for(let k=Math.floor(a*4)+1;k<=t*4;k++){const f=k/4;if(!town.cuts.some(q=>f>=q[0]-.6&&f<=q[1]+.8))continue;hero.pose(c,f,O[o+6],O[o+7],1);hero.o.updateMatrixWorld(true);const p=bone.localToWorld(q3.copy(bl[0])).clone(),e=bone.localToWorld(q4.copy(bl[1])).clone(),d=e.clone().sub(p).normalize();trace.push({p:p.clone().addScaledVector(d,14),e,t:clock-(t-f)/30,f});}
		for(const s of[7,17,27.5])if(lastT<s&&t>=s)hush(700,2600,.17,.55,1.2);}
	hero.pose(c,t,O[o+6],O[o+7],O[o+8]);hero.M.M_mystie_face.uniforms.map.value=tex('mystie_face'+(c===5&&t>24||(c===0&&time.value%4.3<.13)||(c===4&&t<8)?'_blink':''));
	if(c===1){const s=Math.floor(t/7);if(s!==was.step){was.step=s;hush(O[9]>0?420:300,150,.09,.22,.8);}}if(c===3&&was.clip!==3)hush(300,900,.22,.35,.7);was.clip=c;lastT=t;lastClip=c;
	hero.L.flash.value=0;hero.o.visible=!(O[14]>0&&started&&c!==5&&O[o+9]<100&&Math.floor(clock*18)%3===0);
	trace=trace.filter(s=>clock-s.t<.15);for(let i=0;i<TN;i++){const s=trace[Math.max(0,trace.length-1-i)]||{p:hero.o.position,e:hero.o.position,t:-9},nx=trace[trace.length-2-i],cut=i>=trace.length||(nx&&s.f-nx.f>1);tp.setXYZ(2*i,s.p.x,s.p.y,s.p.z);tp.setXYZ(2*i+1,s.e.x,s.e.y,s.e.z);const k=cut?0:1-(clock-s.t)/.15;ta.setX(2*i,k);ta.setX(2*i+1,k);}tp.needsUpdate=ta.needsUpdate=true;trail.visible=trace.length>1;
	// camera
	const sh=calm?0:O[7]*3.2,r=()=>(Math.random()-.5)*sh;cam.position.set(O[0]+r(),O[2]+r(),O[1]+r());cam.lookAt(O[3],O[5],O[4]);if(!started&&!test){const s=time.value*.05;cam.position.set(-1180+Math.sin(s)*26,150+Math.sin(s*1.7)*8,150);cam.lookAt(-500,190,130);}cam.updateMatrixWorld();
	// Guests
	const fw=cam.getWorldDirection(q3).clone();let markOn=false;
	guests.forEach((g,i)=>{o=30+14*i;const star=O[o+10],dead=O[o+12];g.place(O[o],O[o+1],O[o+2],O[o+3]);const d=q4.copy(g.o.position).sub(cam.position),D=d.length(),see=D<4200&&(D<500||d.dot(fw)>-300);g.o.visible=see;g.shade.visible=see;
		if(see){g.light(dt);g.pose(O[o+4],O[o+5],O[o+6],O[o+7],O[o+8]);for(const k of g.ink)k.visible=D<1700;const f=O[o+11];g.M.M_guest_mask.uniforms.map.value=tex('guest_mask'+(f===1?'_angry':f===2?'_broken':''));const sm=g.M['M_lan_gold#e'];if(sm)sm.uniforms.map.value=tex(star===0?'guest_claw':star>=2?'lan_red':'lan_gold');}
		g.o.updateMatrixWorld();const w=lure[i].getWorldPosition(q4),pu=star===3?1.5+.5*Math.sin(clock*38):star===2?1.25:1,cg=star===0||!see?[0,0,0]:star>=2?[1,.12,.08]:[1,.66,.25];for(const k of[0,1]){stars.geometry.attributes.position.setXYZ(2*i+k,w.x,w.y,w.z);stars.geometry.attributes.tint.setXYZ(2*i+k,...cg.map(v=>v*(k?.7:.45)*pu));stars.geometry.attributes.size.setX(2*i+k,(k?110:420)*pu);}
		if(started){if(star>=2&&!(was.star[i]>=2)){tone(star===3?1500:1100,star===3?1480:1090,.5,.16,'triangle');tone(star===3?1590:1660,1500,.4,.08,'sine',.02);}if(dead&&!was.dead[i]){for(let k=0;k<22;k++)Object.assign(pp[i*22+k],{x:w.x+(Math.random()-.5)*60,y:O[o+2]+60+Math.random()*130,z:w.z+(Math.random()-.5)*60,vx:(Math.random()-.5)*70,vz:(Math.random()-.5)*70,vy:50+Math.random()*90,s:Math.random()*9,t:0});[523,659,784,988].forEach((f,k)=>tone(f,f*.995,1.3,.10,'sine',k*.11));hush(900,120,.9,.4,.6);}}
		was.star[i]=star;was.dead[i]=dead;
		if(started&&O[12]===i&&see){const v=new V3(O[o],O[o+2]+150,O[o+1]).project(cam);if(v.z<1){markOn=true;$('mark').style.left=(v.x+1)*50+'%';$('mark').style.top=(1-v.y)*50+'%';}}});
	$('mark').style.display=markOn?'block':'none';for(const a of Object.values(stars.geometry.attributes))a.needsUpdate=true;
	// blows
	for(let i=0;i<6;i++){const q=114+5*i,a=O[q+3];if(started&&a<(was.age[i]??9)&&a<.2){const mine=O[25]<was.hp,s=O[q+4];burst(O[q],O[q+2],O[q+1],Math.round(10+14*s),mine?[1,.25,.2]:s>1.3?[1,.75,.35]:[.8,.9,1],420+380*s);rumble(mine?260:s>1.3?170:90,mine?.9:s>1.3?.7:.3,mine?.6:.45);if(mine){tone(170,50,.3,.8);hush(500,120,.25,.7);red=1;}else{tone(s>1.3?300:210,60,.16,.7,'triangle');hush(3200,700,.13,.8,.7);if(s>1.3)tone(1900,1700,.6,.14);}}was.age[i]=a;}
	was.hp=O[25];
	const b=bits.geometry.attributes;sp.forEach((s,i)=>{s.t+=run;const k=s.t<s.l?1-s.t/s.l:0;if(k){s.vy-=700*run;s.x+=s.vx*run;s.y+=s.vy*run;s.z+=s.vz*run;}b.position.setXYZ(i,s.x||0,s.y||0,s.z||0);b.tint.setXYZ(i,...(s.c||[0,0,0]).map(v=>v*k*1.5));b.size.setX(i,k?26+16*k:0);});for(const a of Object.values(b))a.needsUpdate=true;
	pp.forEach((p,i)=>{p.t+=run;if(p.t>6){pm.setMatrixAt(i,hid);return;}p.vy+=(26-p.vy)*run*.8;p.x+=(p.vx+Math.sin(p.s+p.t*2)*26)*run;p.y+=p.vy*run;p.z+=(p.vz+Math.cos(p.s+p.t*1.6)*26)*run;dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.s+p.t*1.4,p.s*2+p.t*2,Math.sin(p.t*3+p.s)*.6);dummy.scale.setScalar(Math.min(1,(6-p.t)/1.5));dummy.updateMatrix();pm.setMatrixAt(i,dummy.matrix);});pm.instanceMatrix.needsUpdate=true;
	R.render(scene,cam);
	// the page over it
	red=Math.max(0,red-dt*1.6);$('hurt').style.opacity=Math.max(red*.8,started?Math.max(0,(35-O[25])/35)*.45:0);$('dark').style.opacity=started?O[8]:0;$('hp').style.transform=`scaleX(${O[25]/100})`;$('hp').style.background=O[25]<35?'var(--red)':'';$('pw').style.transform=`scaleX(${Math.max(0,O[9])/60})`;
	const pt=O[9]>0?`Sword strength: ${Math.ceil(O[9])}s`:'';if($('ptext').textContent!==pt)$('ptext').textContent=pt;
	if(O[11]!==was.wish){was.wish=O[11];[...$('wish').children].forEach((e,i)=>e.classList.toggle('on',i<O[11]));}
	if(O[10]!==was.msg){was.msg=O[10];const m=$('msg');if(O[10])m.textContent=MSG[O[10]];m.className=(O[10]?'on':'')+(O[10]>=7?' red':'');}
}
let last=performance.now();
function frame(n){
	const dt=Math.min(.1,Math.max(.001,(n-last)/1000));last=n;readPad();
	if(!playing){if(document.hasFocus()&&(pad.tap.has(0)||pad.tap.has(9))){go(true);pad.tap.clear();}}
	else if(pad.tap.has(9))pause();else if(O[15]&&pad.tap.has(8))hand.tap|=16;      // start over only once all six are free
	const paused=!playing;
	if(!paused){const h=hands(dt),k=dt>.04?2:1;for(let i=0;i<k;i++)G.step(dt/k,h[0],h[1],h[2]/k,h[3]/k,i?0:h[4]);}
	draw(dt);fpsT+=dt;fpsN++;if(fpsT>1.5){const f=fpsN/fpsT;if(f<38&&scale>.65){scale=Math.max(.65,scale*.85);size();}fpsT=fpsN=0;}
	requestAnimationFrame(frame);}
const go=byPad=>{sound();A?.resume?.();if(!started){G.start();started=started_=true;}playing=true;document.body.classList.add('play');if(matchMedia('(pointer:coarse)').matches)document.body.classList.add(byPad===true?'pad':'touch');else if(byPad!==true)lock();$('go').blur();last=performance.now();};
$('go').addEventListener('click',()=>go());for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(playing)A?.resume?.();});
pause=()=>{if(!playing)return;playing=false;document.body.classList.remove('play');showKeys(pad.now);$('line').textContent='Paused.';A?.suspend?.();document.exitPointerLock?.();};
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP')pause();});
$('go').disabled=false;showKeys(pad.now);
if(test)window.GAME={G,O,draw,T,scene,cam,R,begin(){started=true;G.start();document.body.classList.add('play');},size(s){scale=s;size();},texs,view};else requestAnimationFrame(frame);
})().catch(e=>{console.error(e);$('go').textContent='Could not load';$('line').textContent='The game could not start here. Try a newer browser on a computer. ('+e.message+')';});

// ---------- a desktop app with its own icon, installed from the Claude desktop app
(async()=>{
	const d=await self.claude?.use?.('desktop');if(!d)return;
	if(d.app?.dock){const b=await(await fetch('icon.png')).blob(),r=new FileReader();r.onload=()=>d.app.dock.setIcon(r.result).catch(console.warn);r.readAsDataURL(b);return;}
	const b=$('install'),show=s=>{if(s==='opened'||s==='cancelled')return;const open=s==='installed'&&d.install.open;b.hidden=!(open||s==='available');b.textContent=open?'Open the desktop app':'Put on my desktop';b.onclick=()=>d.install[open?'open':'request']().then(show,console.warn);};
	show(await d.install?.state());
})().catch(console.warn);
