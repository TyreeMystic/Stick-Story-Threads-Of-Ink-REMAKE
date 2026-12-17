// ===================== v31: NEW MUSIC — an orchestra made of Web Audio =====================
// Strings, choir, horns, timpani, taiko, piano, cello, harp, bells — through a concert-hall reverb.
// Songs are written as sections of chords + parts. Boss songs react to the fight (hits, KOs, jumps, phases).
// Settings → Audio → "Music: New / Old" switches back to the original songs.
const NM={c:null,out:null,dry:null,wet:null,layers:{},song:null,bar:0,next:0,timer:null,inten:0,events:[],ksCache:{},
 mf:m=>440*Math.pow(2,(m-69)/12)};
const NM_SCALES={minor:[0,2,3,5,7,8,10],hminor:[0,2,3,5,7,8,11],dorian:[0,2,3,5,7,9,10],major:[0,2,4,5,7,9,11],phryg:[0,1,3,5,7,8,10]};
function nmSetup(c,dest){const N={c,layers:{},mf:NM.mf};
 N.comp=c.createDynamicsCompressor();N.comp.threshold.value=-16;N.comp.ratio.value=3;N.comp.attack.value=0.01;N.comp.release.value=0.25;
 N.out=c.createGain();N.out.gain.value=0.9;N.comp.connect(N.out);N.out.connect(dest);
 // concert-hall reverb: a long, darkening stereo tail
 const sr=c.sampleRate,len=Math.floor(sr*3.4),ir=c.createBuffer(2,len,sr);
 for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const tt=i/sr,k=Math.min(1,tt/1.2);lp=lp+(Math.random()*2-1-lp)*(0.6-0.45*k);d[i]=lp*Math.exp(-tt/0.95)*(i<sr*0.012?i/(sr*0.012):1);}}
 N.rev=c.createConvolver();N.rev.buffer=ir;N.wet=c.createGain();N.wet.gain.value=0.55;N.rev.connect(N.wet);N.wet.connect(N.comp);
 N.dry=c.createGain();N.dry.gain.value=0.8;N.dry.connect(N.comp);
 N.ksCache={};return N;}
function nmLayer(N,name){if(N.layers[name])return N.layers[name];const g=N.c.createGain();g.gain.value=1;const s=N.c.createGain();s.gain.value=1;g.connect(N.dry);g.connect(s);s.connect(N.rev);N.layers[name]=g;g.__send=s;return g;}
function nmPan(N,p){if(!N.c.createStereoPanner)return null;const s=N.c.createStereoPanner();s.pan.value=p;return s;}
// ---------- instruments ----------
function iStrings(N,L,t,m,dur,v,o){o=o||{};const c=N.c,f=N.mf(m),att=o.att!=null?o.att:0.28,rel=o.rel!=null?o.rel:0.7,br=o.bright!=null?o.bright:0.45;
 const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,dur));g.gain.exponentialRampToValueAtTime(0.0008,t+Math.max(att,dur)+rel);
 const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=700+br*3200+Math.min(1200,f*1.2);fl.Q.value=0.6;fl.connect(g);g.connect(L);
 const lfo=c.createOscillator(),ld=c.createGain();lfo.frequency.value=5.2+Math.random()*0.6;ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(f*0.004,t+0.4);lfo.connect(ld);
 const n=o.n||4;for(let k=0;k<n;k++){const os=c.createOscillator();os.type='sawtooth';os.frequency.value=f;os.detune.value=(k-(n-1)/2)*(o.det||9)+Math.random()*4;ld.connect(os.frequency);
  const p=nmPan(N,(k/(n-1)-0.5)*0.8);const gk=c.createGain();gk.gain.value=1/n;os.connect(gk);if(p){gk.connect(p);p.connect(fl);}else gk.connect(fl);os.start(t);os.stop(t+Math.max(att,dur)+rel+0.05);}
 lfo.start(t);lfo.stop(t+Math.max(att,dur)+rel+0.05);}
function iChoir(N,L,t,m,dur,v,o){o=o||{};const c=N.c,f=N.mf(m),att=o.att||0.6,rel=o.rel||1.1;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,dur));g.gain.exponentialRampToValueAtTime(0.0008,t+Math.max(att,dur)+rel);g.connect(L);
 const vow=o.vowel==='oh'?[[450,9,1],[800,10,0.5],[2830,14,0.15]]:[[730,8,1],[1090,10,0.55],[2440,14,0.2]];const mix=c.createGain();mix.gain.value=1;
 for(const [ff,q,a] of vow){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=ff;b.Q.value=q;const ga=c.createGain();ga.gain.value=a*3.2;mix.connect(b);b.connect(ga);ga.connect(g);}
 const lfo=c.createOscillator(),ld=c.createGain();lfo.frequency.value=4.6;ld.gain.value=f*0.006;lfo.connect(ld);
 for(let k=0;k<3;k++){const os=c.createOscillator();os.type='sawtooth';os.frequency.value=f;os.detune.value=(k-1)*11;ld.connect(os.frequency);const gk=c.createGain();gk.gain.value=0.33;os.connect(gk);gk.connect(mix);os.start(t);os.stop(t+Math.max(att,dur)+rel+0.05);}
 lfo.start(t);lfo.stop(t+Math.max(att,dur)+rel+0.05);}
function iBrass(N,L,t,m,dur,v,o){o=o||{};const c=N.c,f=N.mf(m),att=o.att||0.06,rel=o.rel||0.35;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v*0.85,t+Math.max(att,dur));g.gain.exponentialRampToValueAtTime(0.0008,t+Math.max(att,dur)+rel);
 const fl=c.createBiquadFilter();fl.type='lowpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(300,t);fl.frequency.linearRampToValueAtTime(600+2600*v*(o.bright||1),t+att+0.05);fl.frequency.exponentialRampToValueAtTime(500+1200*v,t+att+0.6);fl.connect(g);g.connect(L);
 for(let k=0;k<2;k++){const os=c.createOscillator();os.type='sawtooth';os.frequency.value=f;os.detune.value=k?7:-7;os.connect(fl);os.start(t);os.stop(t+Math.max(att,dur)+rel+0.05);}}
function iTimp(N,L,t,m,v){const c=N.c,f=N.mf(m);const os=c.createOscillator();os.type='sine';os.frequency.setValueAtTime(f*1.02,t);os.frequency.exponentialRampToValueAtTime(f,t+0.25);const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0008,t+1.8);os.connect(g);g.connect(L);os.start(t);os.stop(t+1.9);
 const nb=nmNoise(N),s=c.createBufferSource();s.buffer=nb;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=380;const gn=c.createGain();gn.gain.setValueAtTime(v*0.9,t);gn.gain.exponentialRampToValueAtTime(0.0008,t+0.18);s.connect(fl);fl.connect(gn);gn.connect(L);s.start(t);s.stop(t+0.2);}
function iTaiko(N,L,t,v){const c=N.c;const os=c.createOscillator();os.type='sine';os.frequency.setValueAtTime(92,t);os.frequency.exponentialRampToValueAtTime(42,t+0.35);const g=c.createGain();g.gain.setValueAtTime(v*1.3,t);g.gain.exponentialRampToValueAtTime(0.0008,t+0.9);os.connect(g);g.connect(L);os.start(t);os.stop(t+1);
 const s=c.createBufferSource();s.buffer=nmNoise(N);const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=180;fl.Q.value=0.8;const gn=c.createGain();gn.gain.setValueAtTime(v*1.4,t);gn.gain.exponentialRampToValueAtTime(0.0008,t+0.14);s.connect(fl);fl.connect(gn);gn.connect(L);s.start(t);s.stop(t+0.16);}
function iSnare(N,L,t,v){const c=N.c;const s=c.createBufferSource();s.buffer=nmNoise(N);const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=2200;fl.Q.value=0.7;const g=c.createGain();g.gain.setValueAtTime(v*0.7,t);g.gain.exponentialRampToValueAtTime(0.0008,t+0.16);s.connect(fl);fl.connect(g);g.connect(L);s.start(t);s.stop(t+0.18);}
function iCymbal(N,L,t,dur,v,swell){const c=N.c;const s=c.createBufferSource();s.buffer=nmNoise(N);s.loop=true;const fl=c.createBiquadFilter();fl.type='highpass';fl.frequency.value=5200;const g=c.createGain();
 if(swell){g.gain.setValueAtTime(0.0008,t);g.gain.exponentialRampToValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(0.0008,t+dur+0.12);}else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);}
 s.connect(fl);fl.connect(g);g.connect(L);s.start(t);s.stop(t+dur+0.2);}
function iPiano(N,L,t,m,dur,v){const c=N.c,f=N.mf(m);const g=c.createGain();g.gain.value=v;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1800+v*4000;g.connect(fl);fl.connect(L);
 const len=Math.min(6,Math.max(dur+0.6,2.6*(220/Math.max(110,f))+1.2));
 for(let n=1;n<=6;n++){const os=c.createOscillator();os.type='sine';os.frequency.value=f*n*(1+0.00035*n*n);const gn=c.createGain();const a=1/Math.pow(n,1.4);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(a,t+0.004);gn.gain.exponentialRampToValueAtTime(a*0.3,t+0.25/n+0.05);gn.gain.exponentialRampToValueAtTime(0.0005,t+len/n+0.3);os.connect(gn);gn.connect(g);os.start(t);os.stop(t+len/n+0.4);}}
function iCello(N,L,t,m,dur,v,o){iStrings(N,L,t,m,dur,v,Object.assign({n:2,det:5,att:0.18,rel:0.6,bright:0.25},o||{}));}
function iHarp(N,L,t,m,v){const c=N.c,sr=c.sampleRate;const key=m+'|'+sr;let b=N.ksCache[key];
 if(!b){const f=N.mf(m),n=Math.max(2,Math.round(sr/f)),len=Math.floor(sr*2.4);b=c.createBuffer(1,len,sr);const d=b.getChannelData(0);const dl=new Float32Array(n);for(let i=0;i<n;i++)dl[i]=Math.random()*2-1;let p=0;
  for(let i=0;i<len;i++){const nx=(p+1)%n;const y=0.4985*(dl[p]+dl[nx]);d[i]=dl[p];dl[p]=y;p=nx;}N.ksCache[key]=b;}
 const s=c.createBufferSource();s.buffer=b;const g=c.createGain();g.gain.value=v*0.8;s.connect(g);g.connect(L);s.start(t);}
function iBell(N,L,t,m,v){const c=N.c,f=N.mf(m);const car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),g=c.createGain();car.frequency.value=f;mod.frequency.value=f*3.51;mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(f*0.1,t+1.4);mod.connect(mg);mg.connect(car.frequency);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0006,t+2.6);car.connect(g);g.connect(L);car.start(t);mod.start(t);car.stop(t+2.7);mod.stop(t+2.7);}
function iSub(N,L,t,m,dur,v){const c=N.c;const os=c.createOscillator();os.type='sine';os.frequency.value=N.mf(m);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.4);g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(0.0008,t+dur+0.8);os.connect(g);g.connect(L);os.start(t);os.stop(t+dur+0.9);}
function nmNoise(N){if(N.nb)return N.nb;const c=N.c,len=c.sampleRate;N.nb=c.createBuffer(1,len,len);const d=N.nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return N.nb;}

// ---------- composition ----------
// A chord is a scale degree (0 = i). Voicings are built from the scale.
function nmNote(S,deg,oct,add){const sc=NM_SCALES[S.scale||'minor'];const d=deg+(add||0),o=Math.floor(d/7);return S.key+sc[((d%7)+7)%7]+12*(o+(oct||0));}
function nmChord(S,deg,oct){return [0,2,4].map(a=>nmNote(S,deg,oct,a));}
// one bar of one part
function nmPart(N,S,sec,bi,t,spb,part,deg){const L=nmLayer(N,part.layer||part.ins);const v=(part.v||0.5);const bar=spb*16;
 const pat=part.pat||'',hit=i=>pat[i%pat.length]==='x',acc=i=>pat[i%pat.length]==='X';
 switch(part.ins){
  case 'pad':{for(const m of nmChord(S,deg,part.oct||0))iStrings(N,L,t,m,bar*(part.len||1)*0.98,v*0.33,{att:part.att||0.5,bright:part.bright||0.35});break;}
  case 'choir':{for(const m of nmChord(S,deg,part.oct||1))iChoir(N,L,t,m,bar*0.98,v*0.3,{vowel:part.vowel});break;}
  case 'ostinato':{const notes=[nmNote(S,deg,part.oct||-1),nmNote(S,deg,part.oct||-1,4),nmNote(S,deg,(part.oct||-1)+1),nmNote(S,deg,part.oct||-1,4)];
   for(let i=0;i<16;i++)if(hit(i)||acc(i))iStrings(N,L,t+i*spb,notes[(part.fig?part.fig[i%part.fig.length]:i)%4],spb*0.7,v*(acc(i)?0.5:0.32),{att:0.012,rel:0.12,bright:0.55,n:3});break;}
  case 'cello':{const fig=part.fig||[[0,16]];let st=0;for(const [d,l] of fig){iCello(N,L,t+st*spb,nmNote(S,deg,part.oct||-1,d),l*spb*0.95,v*0.45);st+=l;}break;}
  case 'bass':{iStrings(N,L,t,nmNote(S,deg,part.oct||-2),bar*0.98,v*0.4,{n:3,att:0.15,bright:0.2});iSub(N,L,t,nmNote(S,deg,(part.oct||-2)-1),bar*0.95,v*0.35);break;}
  case 'brass':{if(part.stab){for(let i=0;i<16;i++)if(hit(i)||acc(i))for(const m of nmChord(S,deg,part.oct||0))iBrass(N,L,t+i*spb,m,spb*(part.hold||1.6),v*(acc(i)?0.3:0.2));}
   else for(const m of nmChord(S,deg,part.oct||0))iBrass(N,L,t,m,bar*0.9,v*0.2,{att:0.3,rel:0.6});break;}
  case 'melody':{const ph=part.phrase[(bi)%part.phrase.length];let st=0;for(const [d,l] of ph){if(d!==null){const m=nmNote(S,0,part.oct||1,d);const f=part.voice||'strings';
    if(f==='brass')iBrass(N,L,t+st*spb,m,l*spb*0.95,v*0.32,{att:0.08});else if(f==='piano')iPiano(N,L,t+st*spb,m,l*spb,v*0.55);else if(f==='cello')iCello(N,L,t+st*spb,m,l*spb*0.98,v*0.5,{oct:0});else if(f==='choir')iChoir(N,L,t+st*spb,m,l*spb,v*0.4,{att:0.2});else if(f==='bell')iBell(N,L,t+st*spb,m,v*0.35);else iStrings(N,L,t+st*spb,m,l*spb*0.98,v*0.4,{att:0.12,bright:0.6,n:3});}st+=l;}break;}
  case 'piano':{const ch=nmChord(S,deg,part.oct||0);const ar=part.arp||[0,1,2,1];for(let i=0;i<16;i++)if(hit(i))iPiano(N,L,t+i*spb,ch[ar[i%ar.length]%3]+(ar[i%ar.length]>=3?12:0),spb*2,v*0.45);break;}
  case 'harp':{const ch=nmChord(S,deg,part.oct||1);for(let i=0;i<16;i++)if(hit(i))iHarp(N,L,t+i*spb,ch[i%3]+12*Math.floor((i%6)/3),v*0.5);break;}
  case 'timp':{for(let i=0;i<16;i++)if(hit(i)||acc(i))iTimp(N,L,t+i*spb,nmNote(S,deg,-2),v*(acc(i)?1:0.6));break;}
  case 'taiko':{for(let i=0;i<16;i++)if(hit(i)||acc(i))iTaiko(N,L,t+i*spb,v*(acc(i)?1:0.55));break;}
  case 'snare':{for(let i=0;i<16;i++)if(hit(i)||acc(i))iSnare(N,L,t+i*spb,v*(acc(i)?1:0.45));break;}
  case 'cymbal':{if(bi%(sec.bars)===sec.bars-1)iCymbal(N,L,t+bar*0.5,bar*0.5,v*0.25,true);break;}
  case 'bell':{const ch=nmChord(S,deg,part.oct||2);for(let i=0;i<16;i++)if(hit(i))iBell(N,L,t+i*spb,ch[i%3],v*0.3);break;}
 }}
function nmScheduleBar(N,S,barIdx,t){// barIdx counts through the song; sections loop from S.loop
 let total=0;for(const s of S.sections)total+=s.bars;const loopStart=S.sections.slice(0,S.loop||0).reduce((a,s)=>a+s.bars,0);
 let b=barIdx;if(b>=total)b=loopStart+((b-loopStart)%(total-loopStart));
 let sec=null,bi=b;for(const s of S.sections){if(bi<s.bars){sec=s;break;}bi-=s.bars;}
 const spb=60/S.bpm/4;const deg=sec.chords[bi%sec.chords.length];
 for(const p of sec.parts){if(p.every&&bi%p.every!==0)continue;try{nmPart(N,S,sec,bi,t,spb,p,deg);}catch(e){}}
 return {sec,bi,len:spb*16};}
function nmRenderOffline(S,bars,cb){// for previews
 const sr=44100,spb=60/S.bpm/4,len=bars*spb*16+4;const c=new OfflineAudioContext(2,Math.ceil(len*sr),sr);const N=nmSetup(c,c.destination);
 let t=0.05;for(let b=0;b<bars;b++){const r=nmScheduleBar(N,S,b,t);t+=r.len;}return c.startRendering();}
