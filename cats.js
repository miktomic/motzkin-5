// Cats that wander about outdoors near the two street entrances, as they do in the area. They walk where a person can (lobby-walk.js),
// stop to sit, wash or lie down, look up at a visitor and trot off when somebody comes too close. Loaded with the street, not before.
import * as T from './three.module.min.js?v=188';
import {C,PI,cl,mix,smooth,turn,paint,join,ball,limb,shade} from './soft.js?v=202';
// coat: base colour, belly and paws, and a pattern: 'tabby' stripes, 'patches' of a second colour, or plain
const COATS=[
 {fur:'#c98645',pale:'#ecd2ae',mark:'#9c5a24',how:'tabby'},{fur:'#2b2a2c',pale:'#2f2e31'},{fur:'#8d8578',pale:'#d8d0c2',mark:'#4c463d',how:'tabby'},
 {fur:'#ece7dc',pale:'#f3efe6',mark:'#3b3735',how:'patches'},{fur:'#d9b98e',pale:'#f0e4cf',mark:'#b98a55',how:'tabby'},{fur:'#e9e2d5',pale:'#f3efe6',mark:'#c07a3c',how:'patches'}];
const LEGL=.155,BODY=.2; // leg, and hip to shoulder, in metres
function coat(g,k,seed,stripes=95){if(!k.how)return g;const p=g.attributes.position,c=g.attributes.color,m=new T.Color(k.mark);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const w=k.how==='tabby'?.75*smooth((Math.sin(x*stripes+Math.sin(z*30+seed)*.8)-.25)*2.2)*cl(y*14+.75):smooth((Math.sin(x*23+seed)+Math.sin(z*31+seed*2.1)+Math.sin(y*27+seed*.7)-.35)*2.5);c.setXYZ(i,mix(c.getX(i),m.r,w),mix(c.getY(i),m.g,w),mix(c.getZ(i),m.b,w))}return g}
function cat(k,mat,seed){const group=(...m)=>{const g=new T.Group;g.add(...m);return g},mesh=(...L)=>{const m=new T.Mesh(join(L),mat);m.receiveShadow=true;return m},at=(g,x,y,z)=>{g.position.set(x,y,z);return g};
 // the body lies along x from the hips (0) to the shoulders
 const g=new T.SphereGeometry(1,36,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=Math.sign(x)*Math.abs(x)**.8;p.setXYZ(i,BODY/2+e*.155,y*(.062+.006*Math.cos(e*3))-.004*(1-e*e),z*(.05+.005*Math.cos(e*4)))}g.computeVertexNormals();paint(g,k.fur);
 {const c=g.attributes.color,b=new T.Color(k.pale);for(let i=0;i<p.count;i++){const w=smooth(-p.getY(i)*30-.9);c.setXYZ(i,mix(c.getX(i),b.r,w),mix(c.getY(i),b.g,w),mix(c.getZ(i),b.b,w))}}
 const H=[coat(ball(.052,k.fur,0,0,0,.95,.88,.98,24),k,seed+3,120),ball(.026,k.pale,.04,-.014,0,.85,.68,1.05,12),ball(.0065,'#b56a62',.0625,-.004,0,.7,.7,1.1,8)];
 for(const s of[-1,1]){const ear=c=>new T.ConeGeometry(.021,.04,4,1).rotateY(PI/4);H.push(paint(ear().scale(.6,1,1).rotateX(s*.28).translate(-.006,.052,s*.029),k.fur),paint(ear().scale(.35,.75,.62).rotateX(s*.28).translate(.003,.049,s*.029),'#c99a90'));
  H.push(ball(.0125,'#c9c04c',.0405,.011,s*.021,.5,1,.95,10),ball(.0085,'#14120f',.0445,.011,s*.0205,.45,1.1,.55,8))}
 const head=group(mesh(...H)),neck=mesh(limb(.036,.034,.05,k.fur).rotateZ(2.1).translate(BODY-.01,.012,0));
 const leg=(x,s,back)=>{const m=[limb(back?.03:.021,.013,LEGL-.012,k.fur),ball(.0165,k.pale,.008,-LEGL+.011,0,1.35,.7,1,10)];return at(group(mesh(...m)),x,-.018,s*.03)};
 const legs=[leg(BODY-.005,-1),leg(BODY-.005,1),leg(.01,-1,1),leg(.01,1,1)],tail=[];let on=null;for(let i=0;i<6;i++){const t=group(mesh(coat(limb(.0135-.0008*i,.0127-.0008*i,.045,i===5&&k.how==='tabby'?k.mark:k.fur),k,seed+i)));if(on)t.position.y=-.045;else t.position.set(-.035,.02,0);on?.add(t);tail.push(t);on=t}
 const body=group(mesh(coat(g,k,seed)),neck,head,...legs,tail[0]),root=group(body);root.scale.setScalar(1.12);return{root,body,head,legs,tail}}
// a pose: hip height, slope of the back, angles of the legs to the ground (front, front, back, back), head up, tail: base and curl
const POSES={walk:{h:.17,up:0,legs:[0,0,0,0],nod:0,tail:-2.35,curl:-.1},stand:{h:.17,up:0,legs:[0,0,0,0],nod:0,tail:-.5,curl:-.28},sit:{h:.07,up:.62,legs:[.06,.06,1.42,1.42],nod:0,tail:-1.35,curl:.02},wash:{h:.07,up:.6,legs:[1.95,.05,1.42,1.42],nod:-.42,tail:-1.35,curl:.02},lie:{h:.066,up:.02,legs:[1.45,1.5,1.5,1.45],nod:.05,tail:-1.45,curl:.03}};
const PLACE={M:{n:6,from:[[4600,300],[4560,-450],[4620,-1500],[4390,-1300],[4400,-1850],[3700,-2560]]},H:{n:4,from:[[-600,500],[-520,-100],[300,-120],[-560,850]]}};

// areas: the walkable outlines of the place; ground: height there against the model, cm; people: where the children are
export function cats(finish,{place,areas,ground,ffl,outdoors,people=()=>[]},rnd=Math.random){
 const rr=(a,b)=>a+(b-a)*rnd(),group=new T.Group,mat=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.92})),coats=[...COATS].sort(()=>rnd()-.5);
 const pip=(x,y,r)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
 const ok=(x,y)=>outdoors(x,y)&&areas().some(P=>pip(x,y,P[0])&&!P.slice(1).some(h=>pip(x,y,h))),clear=(x,y,X,Y)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/12);for(let i=1;i<=n;i++)if(!ok(mix(x,X,i/n),mix(y,Y,i/n)))return false;return true};
 const L=PLACE[place].from.slice(0,PLACE[place].n).map(([x,y],i)=>{for(let k=0;k<40&&!ok(x,y);k++){x+=rr(-40,40);y+=rr(-40,40)}const c=cat(coats[i%coats.length],mat,i*1.7+rnd()*6),s=shade(.42,.24);group.add(c.root,s);return{c,s,x,y,yaw:rr(-PI,PI),v:0,ph:rnd()*6,mood:pickMood(),left:rr(0,8),p:{...POSES.stand,legs:[0,0,0,0]},look:0,to:null,fast:0,flick:rr(2,9),moved:true,z:ground(x,y)}});
 function pickMood(){const r=rnd();return r<.45?'sit':r<.62?'wash':r<.85?'lie':'stand'}
 function set(a,X,Y,fast){a.to=[X,Y];a.fast=fast}
 function stroll(a){for(let k=0;k<14;k++){const t=rnd()<.6?a.yaw+rr(-1.1,1.1):rr(-PI,PI),d=rr(180,750),X=a.x+Math.cos(t)*d,Y=a.y+Math.sin(t)*d;if(clear(a.x,a.y,X,Y)&&!L?.some(b=>b!==a&&Math.hypot((b.to?.[0]??b.x)-X,(b.to?.[1]??b.y)-Y)<90)){set(a,X,Y,0);return}}a.left=rr(2,5)}
 // away from whoever comes close, to the most open side
 function flee(a,[x,y]){const t0=Math.atan2(a.y-y,a.x-x);let best=0,B=null;for(let k=0;k<9;k++){const t=t0+(k%2?1:-1)*Math.ceil(k/2)*.32;for(const d of[420,260,130])if(clear(a.x,a.y,a.x+Math.cos(t)*d,a.y+Math.sin(t)*d)){const w=d*(1-.08*k);if(w>best){best=w;B=[a.x+Math.cos(t)*d,a.y+Math.sin(t)*d]}break}}if(B)set(a,...B,1)}
 // furniture that is switched on can land on a cat: it goes to the nearest free spot
 function free(a){for(let r=15;r<600;r+=15)for(let k=0;k<16;k++){const x=a.x+Math.cos(k*PI/8)*r,y=a.y+Math.sin(k*PI/8)*r;if(ok(x,y)){a.x=x;a.y=y;a.to=null;return}}}
 function tick(dt,eye){const who=[[eye.x,eye.y],...people()];for(const a of L){const p=a.p,was=[a.x,a.y,a.yaw];if(!ok(a.x,a.y))free(a);
   let near=1e9,N=null;for(const w of who){const d=Math.hypot(w[0]-a.x,w[1]-a.y)-(w===who[0]?0:50);if(d<near){near=d;N=w}}
   if(near<125&&!(a.to&&a.fast)&&(a.shy=(a.shy??0)-dt)<=0){flee(a,N);a.shy=.8}
   if(a.to){const dx=a.to[0]-a.x,dy=a.to[1]-a.y,d=Math.hypot(dx,dy),yaw=Math.atan2(dy,dx),off=turn(yaw-a.yaw);a.yaw+=off*(1-Math.exp(-dt*(a.fast?9:4)));const v=(a.fast?210:58)*cl(d/40,.25)*cl(1.3-Math.abs(off));a.v=mix(a.v,v,1-Math.exp(-dt*5));const s=Math.min(d,a.v*dt);
     // it walks the way it faces, but only where there is room
     let X=a.x+Math.cos(a.yaw)*s,Y=a.y+Math.sin(a.yaw)*s;if(!ok(X,Y)){X=a.x+dx/(d||1)*s;Y=a.y+dy/(d||1)*s}if(ok(X,Y)){a.x=X;a.y=Y}else a.to=null;a.ph+=s*(a.fast?.17:.24);
     if(d<6||!a.to){a.to=null;a.mood=pickMood();a.left=rr(a.fast?2:5,a.fast?6:22)}}
   else{a.v=mix(a.v,0,1-Math.exp(-dt*8));a.left-=dt;if(a.left<0)stroll(a)}
   const walk=a.to?cl(a.v/40):cl(a.v/40)*.9,P=a.to?POSES[a.fast?'stand':'walk']:POSES[a.mood],k=1-Math.exp(-dt*5.5);a.t=(a.t??rnd()*9)+dt;let change=0;
   for(const n of['h','up','nod','tail','curl']){const q=mix(p[n],P[n],k);change=Math.max(change,Math.abs(q-p[n]));p[n]=q}p.legs=p.legs.map((q,i)=>{const w=mix(q,P.legs[i],k);change=Math.max(change,Math.abs(w-q));return w});
   // a look at whoever is near, and now and then a flick of the tail
   const seen=turn(Math.atan2(eye.y-a.y,eye.x-a.x)-a.yaw),d=Math.hypot(eye.x-a.x,eye.y-a.y),want=!a.to&&a.mood!=='wash'&&d<700&&Math.abs(seen)<2?cl(seen,-1.1,1.1):0,l=mix(a.look,want,1-Math.exp(-dt*4));change=Math.max(change,Math.abs(l-a.look));a.look=l;
   a.flick-=dt;if(a.flick<-1.1)a.flick=rr(4,14);const fl=a.flick<0?Math.sin(-a.flick/1.1*PI*2)*.5:0,wash=!a.to&&a.mood==='wash'&&p.h<.085?Math.sin(a.t*7)*.16:0,z=mix(a.z,ground(a.x,a.y),1-Math.exp(-dt*12));
   const g=a.c,S=Math.sin(a.ph),amp=(a.fast?.75:.5)*walk;g.root.position.set(a.x*C,(ffl+z)*C,-a.y*C);g.root.rotation.y=a.yaw;g.body.position.set(-BODY/2,p.h+Math.abs(Math.cos(a.ph))*.005*walk,0);g.body.rotation.z=p.up;
   const gait=[S,-S,-S*.95,S*.95];g.legs.forEach((q,i)=>q.rotation.z=p.legs[i]-p.up+gait[i]*amp+(i===0?wash:0));g.legs[0].scale.y=1-.36*cl(p.legs[0]-1.45,0,.5)*2; // a paw at the mouth is a bent one
   // the head stays level while the back slopes
   g.head.position.set(BODY+.045-p.up*.02,.05+Math.cos(a.ph*2)*.003*walk+(p.up>.3?.03:0),0);g.head.rotation.set(0,a.look,-p.up+p.nod+wash*.7,'YZX');
   g.tail.forEach((q,i)=>{q.rotation.z=i?p.curl:p.tail-p.up;q.rotation.x=(i?.32:.1)*fl+(a.to?Math.sin(a.t*2.2-i*.5)*.07:0)});
   a.moved=change>.0006||wash!==0||a.flick<0||a.v>1||Math.abs(turn(a.yaw-was[2]))>.0005||Math.abs(z-a.z)>.02;a.z=z;
   a.s.position.set(a.x*C,(ffl+z+1.2)*C,-a.y*C);a.s.rotation.y=a.yaw}}
 // is a cat that moves in the picture?
 const sph=new T.Sphere(new T.Vector3,.4),seen=(fr,eye)=>L.some(a=>a.moved&&sph.center.set(a.x*C,(ffl+a.z)*C+.15,-a.y*C)&&fr.intersectsSphere(sph)&&sph.center.distanceTo(eye)<45);
 return{group,tick,seen,L,ok}}
