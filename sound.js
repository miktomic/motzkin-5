// City sounds: street noise, cars driving past, birds by day, crickets after dark, now and then a horn, a dog or a crow.
// The recordings (sounds/, credits in README.md) load only once sound is on, so they never hold up the first view. Cars and
// scooters and the trams on Orlov Street are made here from filtered noise. Browsers allow sound only after a touch or a key, so the first one starts it.
const STREET=[.1,14.65];                       // the loop inside street.mp3, start and length in seconds
const CALLS={bird:[[0,1.4],[1.55,1.6],[3.3,2.4],[5.85,2.25],[8.25,1.8],[10.2,1.8],[17.35,1.836],[19.336,1.268],[20.753,2.327]],crow:[[12.15,0.9],[13.2,1.0]],dog:[[14.35,1.6],[16.1,1.1]],dove:[[23.231,1.71]],horn:[[25.091,1.0],[26.241,0.99]],night:[[27.481,8.5]]};
const PAD=.05;                                 // mp3 may start a little late
// the middle of each street in metres, x north and z east, from one end to the other
const ROADS=[{a:[54.5,57],b:[48,-59],every:9},{a:[-9.3,61],b:[-16.2,-60],every:14}];
const rr=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.random()*l.length|0],clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// where(): eye and look (three.js vectors), open (0 a closed room, 1 outdoors), high (metres above the street), hour, sun (its
// height in radians), warm (crickets sing), trams (on, x, z the middle, nx, nz the nose, v m/s, bell how often it has rung). trees: [x,z] in metres
export function city({button,where,trees}){
 let ctx=null,on=false,want=true,bus,muffle,street,night,calls,noise,put,timer=0,off=0,loading=null,due={},asked=false,later=null;
 try{want=localStorage.getItem('sound')!=='off'}catch{}
 const keep=v=>{want=v;try{v?localStorage.removeItem('sound'):localStorage.setItem('sound','off')}catch{}};
 const show=()=>button.setAttribute('aria-pressed',String(on));
 const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
 const filter=(type,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const glide=(p,v,t=.35)=>p.setTargetAtTime(v,ctx.currentTime,t);
 function setup(){ctx=new(window.AudioContext||window.webkitAudioContext)();
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-12;limit.ratio.value=6;limit.connect(ctx.destination);
  bus=gain(0,limit);muffle=filter('lowpass',16000,.4,bus);street=gain(0,muffle);night=gain(0,muffle);
  const L=ctx.listener;if(L.positionX)put=(p,f)=>{for(const[k,v]of[['positionX',p.x],['positionY',p.y],['positionZ',p.z],['forwardX',f.x],['forwardY',f.y],['forwardZ',f.z]])glide(L[k],v,.08)};else put=(p,f)=>{L.setPosition(p.x,p.y,p.z);L.setOrientation(f.x,f.y,f.z,0,1,0)};
  // four seconds of soft noise for tyres and engines
  const n=ctx.sampleRate*4;noise=ctx.createBuffer(1,n,ctx.sampleRate);const d=noise.getChannelData(0);let a=0,b=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;a=.985*a+.09*w;b=.8*b+.2*w;d[i]=a*.8+b*.6}}
 const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f);return ctx.decodeAudioData(await r.arrayBuffer())};
 const load=()=>loading??=(async()=>{const[s,c]=await Promise.all([get('sounds/street.mp3?v=195'),get('sounds/calls.mp3?v=195')]);calls=c;loop(s,STREET,street);loop(c,CALLS.night[0],night)})().catch(e=>{loading=null;console.warn(e)});
 function loop(buffer,[at,len],to){const s=ctx.createBufferSource();s.buffer=buffer;s.loop=true;s.loopStart=at;s.loopEnd=at+len;s.connect(to);s.start(0,at)}
 const spot=(x,y,z,near)=>{const p=ctx.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=near;p.rolloffFactor=1.1;at(p,x,y,z);p.connect(muffle);return p};
 const at=(p,x,y,z)=>{if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z)};
 const drop=(s,...n)=>{s.onended=()=>{for(const k of n)k.disconnect()}};
 function call(kind,x,y,z,v,near=8){if(!calls)return;const[a,len]=pick(CALLS[kind]),p=spot(x,y,z,near),g=gain(v,p),s=ctx.createBufferSource();s.buffer=calls;s.playbackRate.value=rr(.93,1.07);s.connect(g);s.start(0,a,len+PAD);drop(s,g,p)}
 // a car or scooter drives from one end of the street to the other: hissing tyres, a low engine, a slight drop in pitch as it passes
 function drive(R,eye){const back=Math.random()<.5,[a,b]=back?[R.b,R.a]:[R.a,R.b],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],side=1.6,o=[-d[1]*side,d[0]*side],speed=rr(7.5,12.5),T=l/speed,t=ctx.currentTime+.05,scooter=Math.random()<.18,v=scooter?.24:rr(.22,.4);
  const p=spot(a[0]+o[0],.6,a[1]+o[1],8),g=gain(0,p);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+2);g.gain.setValueAtTime(v,t+T-2);g.gain.linearRampToValueAtTime(0,t+T);
  if(p.positionX){p.positionX.setValueAtTime(a[0]+o[0],t);p.positionZ.setValueAtTime(a[1]+o[1],t);p.positionX.linearRampToValueAtTime(b[0]+o[0],t+T);p.positionZ.linearRampToValueAtTime(b[1]+o[1],t+T)}
  const mid=clamp((eye.x-a[0])*d[0]+(eye.z-a[1])*d[1],0,l)/speed+t,pitch=q=>{q.setValueAtTime(1+speed/343,t);q.setValueAtTime(1+speed/343,Math.max(t,mid-.7));q.linearRampToValueAtTime(1-speed/343,mid+.7)};
  const tyre=ctx.createBufferSource();tyre.buffer=noise;tyre.loop=true;pitch(tyre.playbackRate);const nodes=[g,p];
  const hiss=filter('bandpass',rr(750,1050),.55,gain(scooter?.25:1.1,g));tyre.connect(hiss);nodes.push(hiss);
  const low=filter('lowpass',scooter?1500:210,.7,gain(scooter?.13:.5,g)),hz=scooter?rr(82,104):rr(38,52),motor=ctx.createOscillator(),shake=ctx.createBufferSource(),depth=ctx.createGain();motor.type='sawtooth';motor.frequency.value=hz;shake.buffer=noise;shake.loop=true;shake.playbackRate.value=.05;depth.gain.value=hz*.25;shake.connect(depth);depth.connect(motor.frequency);motor.connect(low);nodes.push(low,depth);
  motor.detune.setValueAtTime(1200*Math.log2(1+speed/343),Math.max(t,mid-.7));motor.detune.linearRampToValueAtTime(1200*Math.log2(1-speed/343),mid+.7);
  for(const s of[tyre,motor,shake]){s.start(t);s.stop(t+T+.1)}drop(tyre,...nodes)}
 // trams: wheels on rails and a hum that climbs with the speed, one voice for each, made when it first comes near; two strokes of a bell
 const rails=[];
 function ding(x,z){const t=ctx.currentTime+.02,p=spot(x,2,z,14);let last;for(const[d,v]of[[0,.3],[.42,.24]])for(const[f,k,len]of[[1180,1,1.1],[2390,.4,.6],[3720,.18,.3]]){const o=ctx.createOscillator(),g=gain(0,p);o.frequency.value=f;g.gain.setValueAtTime(v*k,t+d);g.gain.exponentialRampToValueAtTime(.0005,t+d+len);o.connect(g);o.start(t+d);o.stop(t+d+len);if(d&&len===1.1)last=o;else drop(o,g)}drop(last,p)}
 function voice(){const p=spot(0,1,0,11),g=gain(0,p),roll=ctx.createBufferSource(),low=filter('lowpass',420,.5,gain(.9,g)),hiss=filter('bandpass',1500,.8,gain(.35,g)),hum=ctx.createOscillator(),soft=filter('lowpass',900,.6,gain(.05,g));roll.buffer=noise;roll.loop=true;roll.connect(low);roll.connect(hiss);hum.type='triangle';hum.connect(soft);roll.start();hum.start();return{p,g,roll,hum}}
 function tram(t,i,eye){const V=rails[i]??={bell:t.bell},d=Math.hypot(t.x-eye.x,t.z-eye.z),near=t.on&&d<170;if(t.bell!==V.bell){V.bell=t.bell;if(near)ding(t.nx,t.nz)}
  if(!near){if(V.g)glide(V.g.gain,0);return}if(!V.p)Object.assign(V,voice());
  // a tram is 70 m long: it sounds from the part of it that is nearest
  const ax=t.nx,az=t.nz,dx=2*(t.x-ax),dz=2*(t.z-az),k=clamp(((eye.x-ax)*dx+(eye.z-az)*dz)/(dx*dx+dz*dz||1)),x=ax+dx*k,z=az+dz*k,q=clamp(t.v/12.5);
  if(V.p.positionX){glide(V.p.positionX,x,.1);glide(V.p.positionZ,z,.1)}else at(V.p,x,1,z);
  glide(V.g.gain,.05+.85*q,.2);glide(V.roll.playbackRate,.45+.6*q,.2);glide(V.hum.frequency,90+520*q,.2)}
 // true when the next one of its kind should sound; the first comes sooner
 const turn=(k,every)=>{const t=ctx.currentTime;due[k]??=t+rr(.1,.6)*every;if(t<due[k])return false;due[k]=t+rr(.45,1.55)*every;return true};
 function tick(){if(!on||ctx.state!=='running')return;const w=where(),{eye,open,high,hour,sun}=w,day=clamp((sun+.09)/.12),late=hour<7||hour>20.5;put(eye,w.look);
  glide(muffle.frequency,open>.99?16000:500*Math.pow(16,open));glide(bus.gain,1.3*(.22+.78*open));
  glide(street.gain,(late?.3:.55)*(1-.45*clamp(high/35)));glide(night.gain,w.warm?.2*(1-day)*(1-.6*clamp(high/30)):0);
  const T=w.trams||[];T.forEach((t,i)=>tram(t,i,eye));if(!T.length)for(const V of rails)if(V?.g)glide(V.g.gain,0);
  ROADS.forEach((R,i)=>{if(turn('road'+i,R.every*(late?2.6:1)))drive(R,eye)});
  if(day>.3&&turn('bird',sun<.35?1.7:2.6)){const near=trees.filter(([x,z])=>Math.hypot(x-eye.x,z-eye.z)<45),[x,z]=near.length?pick(near):[eye.x+rr(-20,20),eye.z+rr(-20,20)];call('bird',x,rr(3,7),z,rr(.35,.8))}
  const far=(k,every,v)=>{if(!turn(k,every))return;const a=rr(0,6.283),d=rr(30,60);call(k,eye.x+Math.cos(a)*d,3,eye.z+Math.sin(a)*d,v,12)};
  if(day>.5){far('crow',38,.7);far('dove',19,.6)};if(!late)far('horn',42,.75);far('dog',55,.75)}
 // loud: the button was pressed, so an iPhone plays even with its silent switch on; otherwise the switch and other music win
 async function start(loud){asked=loud;try{if(!ctx)setup();if(navigator.audioSession)navigator.audioSession.type=loud?'playback':'ambient';clearTimeout(off);await ctx.resume()}catch(e){asked=false;return console.warn(e)}
  if(on)return;asked=false;
  // turned off, or out of sight, while the browser was still getting ready
  if(!want||document.hidden){if(want)later=()=>start(loud);return void ctx.suspend()}
  on=true;show();due={};load();bus.gain.cancelScheduledValues(0);clearInterval(timer);timer=setInterval(tick,200);tick()}
 function stop(){on=false;show();clearInterval(timer);bus.gain.cancelScheduledValues(0);glide(bus.gain,0,.06);off=setTimeout(()=>{if(!on)ctx.suspend()},400)}
 // asked: the button was pressed and sound is about to start, so another press takes that back
 button.onclick=()=>{if(on||asked){asked=false;keep(false);stop()}else{keep(true);start(true)}};
 const touch=e=>{if(want&&!button.contains(e.target)&&(!on||ctx.state!=='running'))on?ctx.resume().catch(()=>{}):start(false)};
 // Safari and Chrome disagree on which of these counts as a touch
 for(const k of['pointerup','touchend','click','keydown'])addEventListener(k,touch,true);
 // quiet while the page is out of sight
 document.addEventListener('visibilitychange',()=>{if(!on){if(!document.hidden&&later){const go=later;later=null;if(want)go()}return}if(document.hidden)ctx.suspend();else ctx.resume().catch(()=>{})});
 button.hidden=false;show();return{get ctx(){return ctx},get on(){return on},get bus(){return bus},get street(){return street},get muffle(){return muffle},get ready(){return!!calls}}}
