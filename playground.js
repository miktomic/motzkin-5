// The children on the playground beside the lot. Nothing on the page points to them: they are for whoever walks over there.
// app.js loads this file once someone is out on Motzkin Street. The playground itself is in street.js (PLAY).
// Plan units are cm; x runs toward Motzkin Street, y toward the west. A child is built in metres, facing +x, feet at 0.
import * as T from './three.module.min.js?v=188';
import {PLAY} from './street.js?v=195';
const C=.01,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---------- who plays. To add a child, add a line. turn: where in the round it starts (see ROUND). Football takes two, so
// children come in pairs: turns 0 and 2 play together, and so do 1 and 3.
const CAST=[
 {turn:0,size:1,hair:'#4a3525',cut:'short',skin:'#f2c09b',eyes:'#6b6a55',top:'#2b3654',legs:'#7b8087',shoes:'#d9dcdd'},
 {turn:2,size:1.03,hair:'#5a4231',cut:'swept',skin:'#f7c9a8',eyes:'#6d8790',top:'#2f4569',legs:'#3f5a7c',shoes:'#c8502c',print:1}];
const ROUND=['swing','ball','slide','ball'],D=29; // seconds for each
// ---------- one mesh from simple shapes, coloured by vertex
class Lump{constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
 add(g,m,col){g=g.index?g.toNonIndexed():g;const raw=g.attributes.position.array.slice();if(m)g.applyMatrix4(m);const P=g.attributes.position.array,c=typeof col==='function'?null:new T.Color(col);for(const v of P)this.p.push(v);for(const v of g.attributes.normal.array)this.n.push(v);for(let i=0;i<P.length;i+=3){const q=c||new T.Color(col(raw[i],raw[i+1],raw[i+2]));this.c.push(q.r,q.g,q.b);this.u.push(0,0)}return this}
 mesh(mat){const g=new T.BufferGeometry();for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}}
const at=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const ball=(n=20)=>new T.SphereGeometry(1,n,Math.round(n*.7)),cap=(r,l)=>new T.CapsuleGeometry(r,l,5,14);
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
// a head with a hairline: hair is the skull pushed outward wherever it lies above the line
function head(L){const h=new Lump,R=.15,sk=L.skin,swept=L.cut==='swept';
 {const f=ball(40),P=f.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),k=1-.13*smooth(cl(-y*1.1));P.setXYZ(i,P.getX(i)*(y<0?mix(1,k,.6):1),y*(y<0?1.06:1),P.getZ(i)*k)}f.computeVertexNormals();h.add(f,at(0,0,0,R*.96,R*1.06,R*.93),sk)}
 for(const s of[-1,1]){h.add(ball(14),at(-.004,-.016,s*R*.95,.022,.036,.015,0,s*.35),sk);h.add(ball(12),at(.004,-.016,s*R*1.02,.011,.022,.007,0,s*.35),shade(sk,.8));
  const e=(x,y,z,a,b,c,k)=>h.add(ball(16),at(x,y,s*z,a,b,c,0,-s*.38),k);e(.1255,.004,.053,.0135,.0245,.0205,'#fbfaf7');e(.1345,.002,.0525,.0085,.0165,.0145,L.eyes);e(.1395,.002,.0525,.0055,.0095,.0085,'#17130f');e(.1435,.009,.0565,.0028,.0036,.0036,'#ffffff');
  h.add(cap(.0055,.034),at(.1335,.044,s*.054,1,1,1,PI/2+s*.16,0,0),shade(L.hair,.9));h.add(ball(12),at(.112,-.042,s*.074,.012,.017,.022,0,-s*.7),new T.Color(sk).lerp(new T.Color('#e8735f'),.35))}
 h.add(ball(14),at(.147,-.026,0,.0125,.0125,.0145),shade(sk,.95));
 {const q=new T.TorusGeometry(.036,.0048,7,18,PI*.72);h.add(q,at(.1365,-.047,0,1,.8,1,0,PI/2,PI+PI*.14),'#a8483f')}
 const g=new T.SphereGeometry(1,72,46),P=g.attributes.position,wave=a=>Math.sin(a*13)*.5+Math.sin(a*29+1)*.5;
 // az: 0 in front, positive to the child's right. The line is the lowest height that still has hair
 const line=az=>{const a=Math.abs(az);let f;if(swept){const part=cl((az+.75)/1.5);f=mix(.62,.2,smooth(part))+(az<-.5?-(cl((-az-.5)/.5))*.42:0)+wave(az)*.025}else f=.43+Math.abs(Math.sin(az*8.5))*.1+wave(az)*.02;const side=swept?-.24:-.06,back=-.5;return a<.8?f:a<1.15?mix(f,side,smooth((a-.8)/.35)):a<1.9?side:mix(side,back,smooth(cl((a-1.9)/.6)))};
 const tone=new T.Color(L.hair);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),az=Math.atan2(z,x),k=smooth(cl((y-line(az))/.13)),lift=swept?1.17:1.12,tuft=(Math.sin(az*17+y*5)+Math.sin(az*31-y*9))*.008*(swept?1:1.5),r=mix(.9,lift+tuft+(swept&&y<.45&&x>0?.03:0),k);P.setXYZ(i,x*r*R*.98-.004,y*r*R*1.07+.002,z*r*R*.97)}
 g.computeVertexNormals();h.add(g,null,(x,y,z)=>{const a=Math.atan2(z,x);return tone.clone().multiplyScalar(1+.2*Math.sin(a*23+y*30)+.12*Math.sin(a*51))});return h}
function child(L,mat){const g=new T.Group,J={},sleeve=L.top,joint=(p,x,y,z,l)=>{const j=new T.Group;j.position.set(x,y,z);if(l)j.add(l.mesh(mat));p.add(j);return j};
 const body=J.body=joint(g,0,.6,0);
 {const t=new Lump,boxy=q=>{const P=q.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),k=Math.pow(Math.max(0,1-Math.abs(y)**3.2),.5)/Math.max(.05,Math.sqrt(1-y*y)||.05);P.setX(i,P.getX(i)*Math.min(k,3));P.setZ(i,P.getZ(i)*Math.min(k,3))}q.computeVertexNormals();return q},M=at(0,.19,0,.098,.225,.14);
  // a front pocket, and on one hoodie a pale cap with an orange band
  const near=(z,y,a,b,w,h)=>Math.abs(z-a)<w&&Math.abs(y-b)<h;const wool=(x,y,z)=>{if(y<-.84)return shade(L.top,.72);if(x>.2&&L.print){if(near(z,y,0,.16,.36,.045))return'#d2632c';if((z/.47)**2+((y-.02)/.42)**2<1&&y>.02)return'#e4e4de';if((z/.6)**2+((y-.03)/.16)**2<1&&y<=.02)return'#79837a'}if(x>.2&&y<-.32&&y>-.74&&Math.abs(z)<.62-(y+.74)*.5)return shade(L.top,1.3);return L.top};t.add(boxy(ball(44)),M,wool);if(L.print)t.add(boxy(new T.SphereGeometry(1.012,72,60,PI-.62,1.24,.9,.95)),M,wool);
  t.add(new T.TorusGeometry(.066,.03,10,24),at(-.022,.385,0,1,1.2,1,PI/2,.0,0),shade(L.top,1.25));t.add(ball(18),at(-.092,.335,0,.05,.08,.088),shade(L.top,1.15));for(const s of[-1,1])t.add(cap(.0045,.07),at(.094,.31,s*.03,1,1,1,0,0,.16),L.print?'#e9e7e0':shade(L.top,1.9));
  t.add(ball(20),at(0,-.005,0,.092,.085,.122),L.legs).add(cap(.042,.07),at(0,.42,0),L.skin);body.add(t.mesh(mat))}
 J.head=joint(body,.004,.585,0,head(L));
 for(const s of[-1,1]){const k=s<0?'L':'R';
  J['arm'+k]=joint(body,0,.335,s*.142,new Lump().add(cap(.041,.13),at(0,-.075,0),sleeve));
  J['fore'+k]=joint(J['arm'+k],0,-.165,0,new Lump().add(cap(.036,.1),at(0,-.062,0),sleeve).add(cap(.037,.012),at(0,-.128,0),shade(L.top,.75)).add(ball(14),at(.004,-.176,0,.031,.038,.026),L.skin).add(ball(10),at(.028,-.165,0,.012,.02,.011),L.skin));
  J['leg'+k]=joint(g,0,.58,s*.066,new Lump().add(cap(.056,.19),at(0,-.13,0),L.legs));
  J['shin'+k]=joint(J['leg'+k],0,-.27,0,new Lump().add(cap(.046,.18),at(0,-.12,0),L.legs).add(cap(.04,.02),at(0,-.225,0),'#e8e6df').add(ball(16),at(.034,-.268,0,.092,.04,.047),L.shoes).add(new T.CylinderGeometry(1,1,1,18),at(.034,-.298,0,.094,.02,.049),'#f4f3ef'))}
 g.scale.setScalar(L.size);J.root=g;return J}
// ---------- poses: one number for each joint, so that one pose can run over into the next
// lean, legs, shins, arms (forward), arms (out), elbows, forearms (out), head turn, head nod
const KEYS=['lean','lL','lR','sL','sR','aL','aR','oL','oR','eL','eR','wL','wR','hy','hp'],pose=o=>({lean:0,lL:0,lR:0,sL:0,sR:0,aL:.05,aR:.05,oL:.13,oR:.13,eL:.2,eR:.2,wL:0,wR:0,hy:0,hp:0,...o});
const run=(ph,k=1)=>{const s=Math.sin(ph),c=Math.cos(ph);return pose({lean:-.13*k,lL:s*.8*k,lR:-s*.8*k,sL:-(.25+.95*Math.max(0,-c))*k,sR:-(.25+.95*Math.max(0,c))*k,aL:-s*.85*k,aR:s*.85*k,eL:.2+1.2*k,eR:.2+1.2*k})};
const idle=t=>pose({lL:.03,lR:-.03,sL:-.05,sR:-.05,aL:.06+Math.sin(t*1.7)*.04,aR:.06-Math.sin(t*1.7)*.04,hp:Math.sin(t*1.1)*.05,hy:Math.sin(t*.63)*.3});
const wave=t=>({...idle(t),aR:.25,oR:2.55,eR:.35+Math.sin(t*9)*.38});
// a way along points: where someone is after so many seconds at a steady run
function path(P,v){const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1],on=s=>{s=cl(s,0,L);let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]||1);return[mix(P[i-1][0],P[i][0],t),mix(P[i-1][1],P[i][1],t)]};
 return{t:L/v,at(t){const s=t*v,[x,y]=[-12,0,12].map(d=>on(s+d)).reduce((a,b)=>[a[0]+b[0]/3,a[1]+b[1]/3],[0,0]),a=on(s-18),b=on(s+18);return{x,y,h:0,yaw:Math.atan2(b[1]-a[1],b[0]-a[0]),pose:run(s*.034),foot:1}}}}
// ---------- the places
const SW=PLAY.swing,ROPE=172,SEAT=SW.seats[0],OFF=[SW.x+82,SEAT],P1=[3640,-2070],P2=[4010,-2075],SHOT=[3780,-2235],REST=[3800,-2560];
const GAP=[[3680,-1720],[3668,-1945]],V=235;
const W={swing:path([P2,[3720,-1965],GAP[0],[3745,-1580],OFF],V),toP1:path([OFF,[3745,-1580],...GAP,P1,REST],V),dribble:path([REST,P1],200),toShot:path([P1,SHOT],150),toP2:path([[4338,-1470],[4335,-1600],[4130,-1810],[4050,-1960],P2],V),ladder:path([SHOT,GAP[1],GAP[0],[3772,-1570],[3778,-1375],[3850,-1306],[3920,-1312]],V),again:path([[4338,-1470],[4338,-1430],[4310,-1282],[4230,-1258],[4000,-1282],[3920,-1312]],V)};
const CH=PLAY.chute.map(([x,y,h])=>new T.Vector3(x,y,h)),chute=new T.CatmullRomCurve3(CH);
// passes: when each kick lands, and the shot at the goal
const KICK=9.6,EVERY=1.45,PASSES=8,FLY=.75,GO=KICK+PASSES*EVERY,SHOOT=GO+1.25,IN=SHOOT+.42;
const DOES={
 swing(u,t){if(u<W.swing.t+.8)return u<.8?{x:P2[0],y:P2[1],h:0,yaw:2.8,pose:idle(t),foot:1}:W.swing.at(u-.8);u-=W.swing.t+.8;const n=D-W.swing.t-.8,out=n-2.2;if(u>out)return{x:OFF[0],y:OFF[1],h:0,yaw:-.6,pose:u>out+.5?wave(t):idle(t),foot:1,k:'off'};
  const a=.74*smooth(cl((u-.5)/8))*smooth(cl((out-u)/4.5))+.015,w=u*2*PI/2.65,q=a*Math.sin(w),f=Math.cos(w),up=cl(a*2);
  return{x:SW.x+Math.sin(q)*(ROPE-9)-Math.cos(q)*5,y:SEAT,h:SW.h-3-Math.cos(q)*(ROPE-9),yaw:0,tilt:q,sit:1,swing:q,k:'on',pose:pose({lean:.05+f*.2*up,lL:1.45+f*.1*up,lR:1.45+f*.1*up,sL:-1.15+f*.95*up,sR:-1.15+f*.95*up,aL:.32,aR:.32,oL:.3,oR:.3,eL:2.5,eR:2.5,wL:.75,wR:.75,hp:-.05,hy:Math.sin(t*.5)*.25})}},
 slide(u,t){if(u<W.ladder.t)return W.ladder.at(u);u-=W.ladder.t;const L=[2.5,1.5,.6,1.35,.55],one=L.reduce((a,b)=>a+b)+W.again.t;let n=0;while(u>=one){u-=one;n++}
  if(n>2)return W.again.at(0);const[,y0,y1]=PLAY.ladder;let i=0;while(i<5&&u>=L[i])u-=L[i++];
  if(i===0){const k=u/L[0],w=k*5*PI,s=Math.sin(w);return{x:3920,y:mix(y0+14,y1+14,k),h:mix(0,160,k),yaw:-PI/2,k:'climb',pose:pose({lean:-.12,lL:.75+s*.6,lR:.75-s*.6,sL:-1.1-s*.4,sR:-1.1+s*.4,aL:1.75-s*.5,aR:1.75+s*.5,eL:.55,eR:.55,hp:.2})}}
  if(i===1){const k=u/L[1];return{x:mix(3920,3978,smooth(cl(k*2-1))),y:mix(-1392,-1480,smooth(cl(k*1.7))),h:160,yaw:k<.45?-PI/2:0,k:'top',pose:run(u*6,.35)}}
  const sit=o=>pose({lL:1.45,lR:1.45,sL:-.12,sR:-.12,lean:.12,aL:.5,aR:.5,oL:.5,oR:.5,eL:.15,eR:.15,...o});
  if(i===2)return{x:4000,y:-1480,h:166,yaw:0,sit:1,k:'sit',pose:sit({hy:-.5})};
  if(i===3){const k=(u/L[3])**1.5,p=chute.getPointAt(cl(k,.02,.985)),d=chute.getTangentAt(cl(k,.02,.985));return{x:p.x,y:p.y,h:p.z+7,yaw:0,sit:1,tilt:Math.atan2(d.z,d.x)*.8,k:'go',fast:1,pose:sit({lean:.3,aL:2.6,aR:2.6,oL:.45,oR:.45,eL:.2+Math.sin(t*11)*.12,eR:.2-Math.sin(t*11)*.12})}}
  if(i===4||n===2){const k=smooth(cl((i===4?u:L[4])/L[4]*1.4));return{x:4338,y:-1470,h:0,yaw:n===2&&i>4?.5:0,k:'up',foot:1,pose:i>4?wave(t):{...idle(t),lean:-.25*(1-k)}}}
  return W.again.at(u)},
 ball(u,t,first){const me=first?0:1,spot=first?P1:P2,o=first?P2:P1,face=Math.atan2(o[1]-spot[1],o[0]-spot[0]);
  if(first){if(u<W.toP1.t)return W.toP1.at(u);const b=KICK-.7-W.dribble.t;if(u<b)return{x:REST[0],y:REST[1]+34,h:0,yaw:-PI/2,pose:idle(t),foot:1,k:'fetch'};if(u<KICK-.7)return W.dribble.at(u-b)}else if(u<W.toP2.t)return W.toP2.at(u);
  const yell=u>IN&&u<IN+2.6;if(yell){const w=(u-IN)*2*PI/.65,h=Math.max(0,Math.sin(w)+.35)*13,p=first?SHOT:P2;return{x:p[0],y:p[1],h,yaw:first?.9:-2.2,foot:1,k:'yes',pose:pose({aL:2.95,aR:2.95,oL:.7,oR:.7,eL:.1,eR:.1,lL:h/60,lR:h/60,sL:-h/22,sR:-h/22,hp:.15})}}
  if(first&&u>GO){if(u<SHOOT-.25)return W.toShot.at(u-GO);const k=(u-SHOOT)/.22;return{x:SHOT[0],y:SHOT[1],h:0,yaw:u>IN?.9:-PI/2,foot:1,k:'shot',pose:strike(k,1.25)}}
  // the nearest pass this child makes or takes
  const i=Math.floor((u-KICK+.45)/EVERY),mine=i>=0&&i<PASSES&&i%2===me,k=(u-KICK-i*EVERY)/.2,bob=Math.abs(Math.sin(u*5.5+me))*2;
  return{x:spot[0],y:spot[1],h:mine?0:bob,yaw:u>GO&&!first?-2.5:face,foot:1,k:'play',pose:mine&&k<3?strike(k,1):{...idle(t),lL:.18,lR:.1,sL:-.4,sR:-.35,lean:-.12,oL:.4,oR:.4,hy:0}}}};
// a kick with the right leg; k runs from -1 (drawn back) over 0 (the ball) to about 2
function strike(k,f){const a=k<-1?mix(0,-.75,cl(k+2.2)):k<.6?mix(-.75,1.05,smooth((k+1)/1.6)):mix(1.05,0,cl((k-.6)/1.6));return pose({lean:-.08,lL:-.05,sL:-.15,lR:a*f,sR:-Math.max(0,-a)*1.3-.1,aL:a*.8,aR:-a*.8,oL:.55,oR:.55,eL:.6,eR:.6,hp:-.15})}
// where the ball is: at rest by the goal, at a runner's feet, between two children, or in the net
function ballAt(u){const g=11,by=(p,yaw,d=34)=>[p[0]+Math.cos(yaw)*d,p[1]+Math.sin(yaw)*d,g],f=Math.atan2(P2[1]-P1[1],P2[0]-P1[0]),A=by(P1,f),B=by(P2,f+PI),b=KICK-.7-W.dribble.t,push=(w,s)=>{const q=w.at(s);return by([q.x,q.y],q.yaw,34+Math.sin(s*9)*9)};
 if(u<b)return[...REST,g];if(u<KICK){const p=push(W.dribble,Math.min(u-b,W.dribble.t)),k=smooth(cl((u-KICK+.7)/.5));return p.map((v,i)=>mix(v,A[i],k))}
 if(u<GO){const i=Math.floor((u-KICK)/EVERY),k=cl((u-KICK-i*EVERY)/FLY),e=1-(1-k)**1.6,[p,q]=i%2?[B,A]:[A,B];return[mix(p[0],q[0],e),mix(p[1],q[1],e),g+Math.sin(k*PI)*(i%3===1?38:5)]}
 const S=by(SHOT,-PI/2,40);if(u<SHOOT){const k=u-GO,p=push(W.toShot,Math.min(k,W.toShot.t));return p.map((v,i)=>mix(mix(A[i],v,cl(k/.4)),S[i],smooth(cl((u-SHOOT+.5)/.45))))}
 const N=[3862,PLAY.goal[3]+22,72];if(u<IN){const k=(u-SHOOT)/(IN-SHOOT);return S.map((v,i)=>mix(v,N[i],k)+(i===2?Math.sin(k*PI)*18:0))}
 const k=cl((u-IN)/1.5),e=1-(1-k)**2;return[mix(N[0],REST[0],e),mix(N[1],REST[1],e),g+(N[2]-g)*Math.abs(Math.cos(cl(k*1.4)*PI*1.5))*(1-cl(k*1.4))**1.3]}
// ---------- everything
// finish: gives a material the light of the street (outside.js); still: no movement, for people who ask their device for that
export function playground({groundZ,finish,still}){const G=new T.Group,z0=groundZ(3900)+14;G.position.set(0,z0*C,0);
 // the same kind of material as the walls and fences around, so no new shader has to be compiled
 const mat=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}));
 const blobT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,3,32,32,31);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),blobM=new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}),blobG=new T.PlaneGeometry(1,1).rotateX(-PI/2),blob=()=>{const m=new T.Mesh(blobG,blobM);m.position.y=.015;G.add(m);return m};
 const kids=CAST.map(L=>{const J=child(L,mat);G.add(J.root);return{L,J,shadow:blob(),pose:null,key:'',from:null,since:9}});
 // the football
 const foot=(()=>{const g=new T.IcosahedronGeometry(1,3),v=[],I=(1+Math.sqrt(5))/2;for(const a of[-1,1])for(const b of[-I,I])v.push([0,a,b],[a,b,0],[b,0,a]);const V=v.map(p=>new T.Vector3(...p).normalize());return new Lump().add(g,at(0,0,0,.11),(x,y,z)=>{const p=new T.Vector3(x,y,z).normalize();return V.some(q=>q.dot(p)>.945)?'#22262b':'#f6f5f1'}).mesh(mat)})(),footS=blob(),was=new T.Vector3;G.add(foot);
 // the swing's seat and ropes, hanging from the beam
 const seat=new T.Group;seat.position.set(SW.x*C,(SW.h-3)*C,-SEAT*C);{const s=new Lump;for(const q of[-.22,.22])s.add(new T.CylinderGeometry(.008,.008,ROPE*C,6),at(0,-ROPE*C/2,q),'#8a8d90');s.add(new T.BoxGeometry(.17,.03,.48),at(0,-ROPE*C,0),'#1f2225');seat.add(s.mesh(mat))}G.add(seat);
 let t=6,swing=0;const axis=new T.Vector3,roll=new T.Quaternion;
 function show(dt,who){const n=Math.floor(t/D),u=t-n*D;let hang=null;
  for(const c of kids){const i=(n+c.L.turn)%4,what=ROUND[i],s=DOES[what](u,t,i===1),key=what+(s.k||'run'),J=c.J,S=c.L.size;
   // a step from one thing into the next takes a moment
   if(key!==c.key){c.key=key;c.from=c.pos?.slice();c.since=0}c.since+=dt;const T0=s.fast?.12:.32,k=c.from?smooth(cl(c.since/T0)):1;let{x,y,h}=s;if(k<1){x=mix(c.from[0],x,k);y=mix(c.from[1],y,k);h=mix(c.from[2],h,k)}
   // keep out of a visitor's way
   if(s.foot&&who){const dx=x-who.x,dy=y-who.y,d=Math.hypot(dx,dy);if(d<115){const q=d>1?115/d:0;x=who.x+(q?dx*q:115);y=who.y+dy*q}}
   c.pos=[x,y,h];c.yaw=c.yaw===undefined?s.yaw:c.yaw+turn(s.yaw-c.yaw)*(1-Math.exp(-dt*11));c.tilt=mix(c.tilt??0,s.tilt||0,s.sit?1:1-Math.exp(-dt*9));
   const p={...s.pose};if(who){const dx=who.x-x,dy=who.y-y,d=Math.hypot(dx,dy),a=turn(Math.atan2(dy,dx)-c.yaw);if(d<520&&Math.abs(a)<1.5&&what!=='ball')p.hy=cl(a,-1,1)}
   const e=c.pose?1-Math.exp(-dt*(s.k==='shot'||s.k==='play'?22:14)):1;c.pose??={...p};for(const q of KEYS)c.pose[q]=mix(c.pose[q],p[q],e);const q=c.pose;
   J.body.rotation.z=q.lean;for(const[a,sg]of[['L',-1],['R',1]]){J['leg'+a].rotation.z=q['l'+a];J['shin'+a].rotation.z=q['s'+a];J['arm'+a].rotation.set(-sg*q['o'+a]*Math.cos(q['a'+a]),0,q['a'+a]);J['fore'+a].rotation.set(sg*q['w'+a],0,q['e'+a])}J.head.rotation.set(0,q.hy,q.hp);
   // seated children are placed by the hip, standing ones by the feet
   c.sit=mix(c.sit??0,s.sit?1:0,1-Math.exp(-dt*16));const r=J.root,H=.535*S*c.sit,sy=Math.cos(c.yaw),sz=-Math.sin(c.yaw);r.rotation.set(0,c.yaw,0);r.rotateZ(c.tilt);r.position.set(x*C+Math.sin(c.tilt)*H*sy,h*C-Math.cos(c.tilt)*H,-y*C+Math.sin(c.tilt)*H*sz);
   if(s.swing!==undefined)hang=s.swing;c.shadow.visible=h<95&&key!=='slidego';c.shadow.position.set(x*C,.015,-y*C);c.shadow.scale.setScalar(.75-Math.min(h,90)*.004)}
  swing=hang===null?swing*Math.exp(-dt*2):hang;seat.rotation.z=swing;
  const both=kids.some(c=>(n+c.L.turn)%4===1)&&kids.some(c=>(n+c.L.turn)%4===3),b=both?ballAt(u):[...REST,11];foot.position.set(b[0]*C,b[2]*C,-b[1]*C);footS.position.set(b[0]*C,.016,-b[1]*C);footS.scale.setScalar(.34);
  const d=foot.position.clone().sub(was),l=Math.hypot(d.x,d.z);was.copy(foot.position);if(l>1e-4&&l<1){axis.set(d.z/l,0,-d.x/l);foot.quaternion.premultiply(roll.setFromAxisAngle(axis,l/.11))}}
 show(0,null);
 const ballS=new T.Sphere(new T.Vector3(39,(z0+100)*C,19.5),9.5),fr=new T.Frustum,m=new T.Matrix4;
 return{group:G,
  // moves the children on and tells whether the picture has to be drawn again
  tick(dt,cam,who){if(still)return false;m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(cam.position.distanceTo(ballS.center)>60||!fr.setFromProjectionMatrix(m).intersectsSphere(ballS))return false;t=(t+dt)%(D*4);show(dt,who);return true},
  // for tests: a moment of the round
  seek(v){t=v;for(const c of kids){c.from=null;c.key='';c.pose=null;c.pos=null;c.yaw=c.sit=c.tilt=undefined}show(0,null);for(let i=0;i<30;i++){t+=1/60;show(1/60,null)}}}}
