// The children in the playground beside the lot. Nothing on the page points to them: people find them on foot.
// Loaded only once someone stands at the Motzkin Street entrance (app.js), so it costs the first view nothing.
// Everything they do is worked out from one clock, in turns. What happens in a turn is drawn at random from a set: something for each
// child alone (swing, slide, bench, hopscotch) or a game for all (football, tag). To add a child, add a line to KIDS.
import * as T from './three.module.min.js?v=188';
import {FLOOR,LADDER,PLATFORM,CHUTE,SWING,GOAL,BLOCKS,BENCH,HOP} from './yard.js?v=201';
import {C,PI,cl,mix,smooth,turn,paint,join,ball,limb,shade} from './soft.js?v=201';
// hair: 'short' or 'swept'; tee: short sleeves, with a stripe of that colour; shorts: bare legs with socks of that colour
const KIDS=[
 {tall:.96,skin:'#e6b796',hair:'short',hairC:'#6e513a',eyes:'#6d6350',top:'#e9b52c',tee:'#f4f1e6',legs:'#2c5a8c',shorts:'#f1efe8',shoes:'#c23b2a'},
 {tall:1.02,skin:'#ecc0a2',hair:'swept',hairC:'#7c5b40',eyes:'#6f8b93',top:'#b8322f',badge:['#f1efe6','#2b4f7c'],legs:'#59636b',shoes:'#e8e6df'}];
const RUN=215;

// ---------- the figures: a few smooth pieces on joints, coloured per vertex so that all share one material
const loop=(r,t,a,c,x,y,z,rx=0,ry=0,rz=0)=>paint(new T.TorusGeometry(r,t,6,14,a).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z),c);
// x is forward, y up, z to the right. A head of radius 1 around the origin, scaled below
function head(k){const L=[ball(1,k.skin,0,0,0,.94,1.04,.9,28)],hair=(a,b,c)=>new T.Color(k.hairC).offsetHSL(0,0,c||0);
 for(const s of[-1,1]){L.push(ball(.19,k.skin,-.06,-.08,s*.88,.6,1.15,.5,12)); // ears
  L.push(ball(.17,'#fbfaf6',.80,.02,s*.33,.45,.92,1,14),ball(.112,k.eyes,.862,.02,s*.325,.4,1,1,12),ball(.062,'#17130f',.895,.02,s*.322,.4,1,1,10),ball(.024,'#ffffff',.918,.055,s*.322-.03,.5,1,1,8));
  L.push(paint(new T.CapsuleGeometry(.03,.24,4,8).rotateX(PI/2+s*.05).translate(.845,.29,s*.34),hair(0,0,-.03)))} // eyebrows
 L.push(ball(.1,new T.Color(k.skin).multiplyScalar(.95),.95,-.14,0,.9,.85,1,12));
 L.push(loop(.27,.034,2.2,'#a8493f',.80,-.24,0,0,PI/2,PI+(PI-2.2)/2)); // a smile
 // hair: a shell over the skull whose lower edge follows a line around the head
 const swept=k.hair==='swept',g=new T.SphereGeometry(1,48,26),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),f=Math.abs(a); // 0 = face, PI = back of the head
  // a fringe over the forehead, longer and swept to one side on one child, short and jagged on the other
  const jag=Math.sin(a*(swept?17:23))*.035,edge=f<.95?(swept?.42+.22*Math.cos((a-.5)*2.6)**2*(a>.1?1.1:.2)-(a<-.2?.12:0):.53)+jag:f<1.9?mix(swept?.36:.5,swept?-.34:.02,smooth((f-.95)/.45))+jag:mix(swept?-.34:.02,-.42,smooth((f-1.9)/.6))+jag;
  const thick=(swept?1.13:1.075)+.022*Math.sin(a*11+y*9)+.02*Math.sin(a*19-y*5);if(y<edge){const u=cl((edge-y)*3.2);y=edge;const r=Math.sqrt(Math.max(0,1-edge*edge)),h=Math.hypot(x,z)||1;x=x/h*r*mix(1,.86,u);z=z/h*r*mix(1,.86,u)}
  p.setXYZ(i,x*.94*thick-.02,y*1.04*thick+.01,z*.9*thick)}
 g.computeVertexNormals();paint(g,k.hairC);const c=g.attributes.color;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),v=.9+.16*Math.sin(a*31+p.getY(i)*6)*Math.sin(a*7);c.setXYZ(i,c.getX(i)*v,c.getY(i)*v,c.getZ(i)*v)}L.push(g);
 return join(L).scale(.125,.125,.125)}
const THIGH=.27,SHIN=.27,HIP=.59,UPPER=.185,FORE=.17;
function figure(k,mat){const group=(...m)=>{const g=new T.Group;g.add(...m);return g},mesh=(...L)=>{const m=new T.Mesh(join(L),mat);m.receiveShadow=true;return m},at=(g,x,y,z)=>{g.position.set(x,y,z);return g};
 const dark=new T.Color(k.top).multiplyScalar(.78),body=[];
 {const g=new T.CapsuleGeometry(.118,.2,8,20,k.tee?18:1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),w=1+.1*cl(-y*5);p.setXYZ(i,p.getX(i)*.82*w,y+.185,p.getZ(i)*1.12*w)}g.computeVertexNormals();paint(g,k.top);if(k.tee){const c=g.attributes.color,w=new T.Color(k.tee);for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.195&&y<.25)c.setXYZ(i,w.r,w.g,w.b)}}body.push(g)}
 body.push(paint(new T.TorusGeometry(.108,.022,8,22).rotateX(PI/2).scale(.92,1,1.2).translate(0,.015,0),dark),ball(.048,k.skin,0,.41,0,1,1.3,1,12));  // hem, neck
 if(k.tee)body.push(paint(new T.TorusGeometry(.058,.014,8,20).rotateX(PI/2).translate(0,.387,0),k.tee));else{ // a collar; or a hood, a pocket and strings
 body.push(paint(new T.TorusGeometry(.078,.034,8,20).rotateX(PI/2).rotateZ(.3).translate(-.02,.375,0),dark),ball(.09,dark,-.095,.33,0,.55,.85,1.05,14));
 body.push(paint(new T.BoxGeometry(.02,.07,.17,1,1,1).translate(.103,.115,0),dark));for(const s of[-1,1])body.push(limb(.005,.005,.09,'#d9d7cf').translate(.1,.345,s*.03))}
 if(k.badge)body.push(ball(.07,k.badge[0],.088,.225,0,.35,.75,1.05,20),paint(new T.BoxGeometry(.012,.02,.1).translate(.11,.225,0),k.badge[1]));
 const hd=at(group(mesh(head(k))),.012,.545,0);
 const arm=s=>{const lo=at(group(mesh(limb(k.tee?.029:.034,k.tee?.024:.03,FORE,k.tee?k.skin:k.top),...(k.tee?[]:[paint(new T.TorusGeometry(.027,.009,6,14).rotateX(PI/2).translate(0,-FORE,0),dark)]),ball(.036,k.skin,.004,-FORE-.035,0,.85,1.1,.8,12))),0,-UPPER,0),up=at(group(mesh(...(k.tee?[limb(.047,.049,UPPER*.58,k.top),limb(.032,.029,UPPER,k.skin)]:[limb(.042,.035,UPPER,k.top)])),lo),0,.325,s*.13);up.rotation.order='YXZ';return[up,lo]};
 const leg=s=>{const lo=at(group(mesh(...(k.shorts?[limb(.039,.031,SHIN-.03,k.skin),limb(.036,.034,.09,k.shorts).translate(0,-SHIN+.11,0)]:[limb(.045,.038,SHIN-.03,k.legs)]),ball(.05,k.shoes,.028,-SHIN-.005,0,1.55,.72,.86,14),ball(.052,'#f1efe8',.028,-SHIN-.022,0,1.58,.5,.88,14))),0,-THIGH,0),up=at(group(mesh(...(k.shorts?[limb(.066,.066,THIGH*.72,k.legs),limb(.045,.041,THIGH,k.skin)]:[limb(.062,.046,THIGH,k.legs)])),lo),0,0,s*.062);return[up,lo]};
 const L=leg(-1),R=leg(1),A=arm(-1),B=arm(1),torso=group(mesh(...body),hd,A[0],B[0]),tilt=group(torso,L[0],R[0],mesh(ball(.105,k.legs,0,.02,0,.86,.75,1.1,16))),root=group(tilt);tilt.position.y=HIP;root.scale.setScalar(k.tall);
 return{root,tilt,torso,head:hd,legs:[L,R],arms:[A,B],kid:k}}
// hip and knee, shoulder and elbow: forward is positive, a knee bends back
const REST={tilt:0,lean:0,dy:0,hip:[0,0],knee:[0,0],arm:[0,0],elbow:[.15,.15],out:[.1,.1],look:0,nod:0};
// joints and turns follow a little behind, so that one move flows into the next
function ease(f,q,dt){const w=f.was,k=1-Math.exp(-dt*13);if(w&&dt){for(const n of['lean','nod'])q[n]=mix(w[n],q[n],k);for(const n of['hip','knee','arm','elbow','out'])q[n]=[0,1].map(i=>mix(w[n][i],q[n][i],k));q.yaw=w.yaw+turn(q.yaw-w.yaw)*(1-Math.exp(-dt*9))}f.was=q}
function pose(f,q){const{tilt,torso}=f;f.root.position.set(q.x*C,q.z*C,-q.y*C);f.root.rotation.y=q.yaw;tilt.rotation.z=q.tilt;tilt.position.y=HIP+q.dy;torso.rotation.z=q.lean;f.head.rotation.set(0,q.look,q.nod);
 for(const i of[0,1]){f.legs[i][0].rotation.z=q.hip[i];f.legs[i][1].rotation.z=-q.knee[i];f.arms[i][0].rotation.set((i?-1:1)*q.out[i],0,q.arm[i]);f.arms[i][1].rotation.z=q.elbow[i]}}

// ---------- moves. Each gives a pose at a place; s is the time since the move began
const still=(x,y,yaw,s,z=FLOOR)=>({...REST,x,y,z,yaw,free:true,dy:-.004+.004*Math.sin(s*2.1),lean:-.02,arm:[.08+.06*Math.sin(s*1.3),.02-.06*Math.sin(s*1.3)],elbow:[.4,.32],out:[.17,.17],hip:[.1,-.05],knee:[.12,.06]});
const stride=(x,y,yaw,ph,v,z=FLOOR)=>{const a=Math.sin(ph),b=Math.cos(ph),L=.75*v,k=(s,c)=>v*(.35+.85*Math.max(0,c))+.05;return{...REST,x,y,z,yaw,dy:-.03*v+.035*v*Math.abs(b),lean:-.16*v,hip:[a*L+.12*v,-a*L+.12*v],knee:[k(a,b),k(-a,-b)],arm:[-a*.8*v,a*.8*v],elbow:[1.25*v+.15,1.25*v+.15],out:[.14,.14]}};
class Path{constructor(p){if(p.length<2)p=[p[0],p[0]];this.p=p;this.s=[0];for(let i=1;i<p.length;i++)this.s.push(this.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));this.L=this.s[this.s.length-1];this.t=this.L/RUN+.45}
 at(d){d=cl(d,0,this.L);let i=1;while(i<this.s.length-1&&this.s[i]<d)i++;const k=(d-this.s[i-1])/(this.s[i]-this.s[i-1]||1),a=this.p[i-1],b=this.p[i];return[mix(a[0],b[0],k),mix(a[1],b[1],k)]}
 // run along it: a moment to speed up and to slow down
 run(s,end){const u=cl(s/this.t),e=.12,d=this.L*(u<e?u*u/(2*e):u>1-e?1-e-(1-u)**2/(2*e):u-e/2)/(1-e),v=cl(Math.min(u,1-u)/e),[x,y]=this.at(d),[ax,ay]=this.at(d-14),[bx,by]=this.at(d+26);let yaw=Math.atan2(by-ay,bx-ax);if(end!==undefined)yaw+=turn(end-yaw)*smooth((s-this.t+.45)/.45);return stride(x,y,yaw,d*.062,v)}}
// blend two poses, for getting on and off things
function blend(a,b,k){k=smooth(k);const o={...b,free:false};for(const n of['x','y','z','tilt','lean','dy','look','nod'])o[n]=mix(a[n],b[n],k);o.yaw=a.yaw+turn(b.yaw-a.yaw)*k;for(const n of['hip','knee','arm','elbow','out'])o[n]=[0,1].map(i=>mix(a[n][i],b[n][i],k));return o}

// swing: the seat goes round the beam; the legs reach out on the way forward and fold on the way back
const W=2*PI/Math.sqrt(4*PI*PI*SWING.l*C/9.81),SIT=.085;
const swingAt=(s,len)=>{const A=.62*smooth((s-1)/7)*smooth((len-1.2-s)/7);return[A*Math.sin(W*s),A*W*Math.cos(W*s)]};
function onSwing(y,s,len){const[a,v]=swingAt(s,len),k=cl(.5+v*.45),r=SWING.l-SIT*100;return{...REST,x:SWING.x+Math.sin(a)*r,y,z:FLOOR+SWING.h-Math.cos(a)*r,yaw:0,tilt:a,dy:-HIP,lean:-.05+.22*(k-.5),hip:[1.42,1.42],knee:[mix(1.75,.25,k),mix(1.7,.3,k)],arm:[-.45-.2*(k-.5),-.45-.2*(k-.5)],elbow:[2.6,2.6],out:[.2,.2],nod:.05}}
const seat=i=>[SWING.x+36,SWING.seats[i]],DOWNAT=[4345,LADDER[1]];
const round=[[4345,-1480],[4345,-1405],[4300,-1290],[4000,-1300],[3800,-1350],[3770,-1440],LADDER];
const slideC=new T.CatmullRomCurve3(CHUTE.map(([x,h])=>new T.Vector3(x,h,0))),LOOP=new Path(round),UP=3.4,ON=1.5,DOWN=1.5,OFF=.7,TRIP=UP+ON+DOWN+OFF;
function climb(s){const u=cl(s/UP),ph=u*PI*7,a=Math.sin(ph),z=FLOOR+PLATFORM*u;return{...REST,x:mix(LADDER[0],LADDER[0]+4,u),y:LADDER[1],z,yaw:0,lean:-.06,hip:[.65+.5*a,.65-.5*a],knee:[1.15+.55*a,1.15-.55*a],arm:[1.75-.45*a,1.75+.45*a],elbow:[.75+.3*a,.75-.3*a],out:[.05,.05],dy:-.03,nod:.2}}
function sitting(u){const p=slideC.getPointAt(cl(u)),t=slideC.getTangentAt(cl(u)),g=Math.atan2(t.y,t.x);return{...REST,x:p.x,y:LADDER[1],z:FLOOR+p.y+SIT*100,yaw:0,tilt:.12,dy:-HIP,lean:.12,hip:[1.5+g,1.45+g],knee:[.08,.16],arm:[2.5,2.45],elbow:[.35,.4],out:[.35,.35]}}
function trip(s){if(s<UP)return climb(s);s-=UP;const top=stride(3850,LADDER[1],0,0,0,FLOOR+PLATFORM);if(s<.4)return blend(climb(UP),top,s/.4);if(s<ON-.55){const u=(s-.4)/(ON-.95);return stride(mix(3850,3985,u),LADDER[1],0,u*7,.45,FLOOR+PLATFORM)}
 if(s<ON)return blend(stride(3985,LADDER[1],0,7,.45,FLOOR+PLATFORM),sitting(0),(s-ON+.55)/.55);s-=ON;if(s<DOWN)return sitting((s/DOWN)**1.7);return blend(sitting(1),still(4345,LADDER[1],0,0),(s-DOWN)/OFF)}

// football, for any number of players: passes around the circle, a shot, a cheer, and somebody fetches the ball
const spots=n=>n===1?[[4000,-2100]]:Array.from({length:n},(_,i)=>{const a=n===2?PI/2-i*PI:PI/2-i*PI*2/n;return[3975+Math.cos(a)*70,-2100+Math.sin(a)*150]});
const ROUND=16,PASS=1.5,SHOT=6*PASS,FETCH=SHOT+2.6,BACK=FETCH+1.9,NETX=GOAL.x-38,R0=11;
const foot=([x,y],[X,Y],d=30)=>{const l=Math.hypot(X-x,Y-y)||1;return[x+(X-x)/l*d,y+(Y-y)/l*d]};
function football(n){const P=spots(n),last=6%n,by=(last+1)%n,net=[NETX,-2100+34],near=[NETX+46,-2100+22],ret=foot(P[0],near),hit=.32;
 const passes=Array.from({length:6},(_,k)=>[k*PASS,k%n,(k+1)%n]);
 const where=t=>{ // the ball: x, y, height
  if(t<SHOT){const k=Math.floor(t/PASS),[t0,a,b]=passes[k],s=t-t0,A=k?foot(P[a],P[passes[k-1][1]]):ret,B=foot(P[b],P[a]);if(s<hit)return[...A,0];const u=1-(1-cl((s-hit)/1))**1.6;return[mix(A[0],B[0],u),mix(A[1],B[1],u),0]}
  const A=foot(P[last],P[passes[5][1]]),s=t-SHOT-hit;if(s<0)return[...A,0];if(t<FETCH+1.35){const u=cl(s/.5),d=cl((s-.5)/.7);return[mix(A[0],net[0],u),mix(A[1],net[1],u)+4*d,Math.max(0,Math.sin(u*PI*.62)*62*(1-d*d*1.02))]}
  const u=cl((t-FETCH-1.35-.1)/1.3),e=1-(1-u)**1.7;return[mix(net[0],ret[0],e),mix(net[1]+4,ret[1],e),0]};
 const kick=(q,s)=>{const w=cl(s/hit),f=cl((s-hit)/.35);if(s<0||f>=1)return q;const a=s<hit?-.7*Math.sin(w*PI*.5):mix(-.7,1,smooth(f*2.4))*(1-smooth((f-.45)/.55));return{...q,hip:[-.1,a],knee:[.15,s<hit?.9*w:.9*(1-smooth(f*3))],arm:[.7*w*(1-f),-.5*w*(1-f)],out:[.45,.35],lean:-.12,free:false}};
 const who=(i,t)=>{const b=where(t),me=P[i];if(n>1&&i===by){const go=new Path([me,[near[0]+12,near[1]]]),s=t-FETCH;if(s>=0&&s<go.t)return go.run(s,Math.atan2(ret[1]-near[1],ret[0]-near[0]));if(s>=go.t&&t<BACK+.3)return kick(still(near[0]+12,near[1],Math.atan2(ret[1]-near[1],ret[0]-near[0]),t),s-1.35+hit-.1);if(t>=BACK+.3){const h=new Path([[near[0]+12,near[1]],me]);return h.run(t-BACK-.3,Math.atan2(P[0][1]-me[1],P[0][0]-me[0]))}}
  let yaw=Math.atan2(b[1]-me[1],b[0]-me[0]),q;const k=t<SHOT?passes[Math.floor(t/PASS)]:[SHOT,last];const mine=k[1]===i&&t-k[0]<.7,to=t<SHOT?P[k[2]]:net;const close=Math.hypot(b[0]-me[0],b[1]-me[1])<60;if(mine||close)yaw=Math.atan2(to?.[1]-me[1],to[0]-me[0]);
  q=still(me[0],me[1],yaw,t+i);if(mine)return kick(q,t-k[0]);if(t>SHOT+.8&&t<FETCH-.05){const s=t-SHOT-.8,u=Math.abs(Math.sin(s*PI/.6)),g=smooth(s*5)*smooth((FETCH-t)*5);return{...q,z:FLOOR+16*u*g,yaw:yaw+.5*Math.sin(s*3)*g,hip:[.25*u*g,-.1*u*g],knee:[.5*u*g,.35*u*g],arm:[2.9*g,2.9*g],elbow:[.12,.12],out:[.6*g+.1,.6*g+.1],free:false}}return q};
 return{who,where,P,rest:ret}}

// tag: they run around the pitch one after the other; whoever is caught turns round and chases back
const LEG=6.6,TAGV=195,ring=d=>{const a=d/150,r=150+13*Math.sin(3*a);return[3845+Math.cos(a)*r,-2140+Math.sin(a)*r]};
function tag(i,n,s,len){const k=Math.min(Math.floor(s/LEG),Math.floor(len/LEG)-1),u=cl(s-k*LEG,0,LEG),e=.7,D=TAGV*(LEG-e),run=t=>TAGV*(t<e?t*t/(2*e):t>LEG-e?LEG-e-(LEG-t)**2/(2*e):t-e/2),dir=k%2?-1:1,v=cl(Math.min(u,LEG-u)/e),gap=(100+70*Math.sin(PI*u/LEG))*(i-(n-1)/2);
 const d=(k%2?D-run(u):run(u))+gap,[x,y]=ring(d),[X,Y]=ring(d+dir*6);if(s>=len-.01||v<=0)return still(x,y,Math.atan2(Y-y,X-x),s);const q=stride(x,y,Math.atan2(Y-y,X-x),run(u)*.062+i*2,v);if((i>(n-1)/2)!==(dir>0)&&LEG-u<1.5)q.arm=[q.arm[0],mix(q.arm[1],1.5,smooth((1.5-LEG+u)*1.4))];return q}
// bench: sit down, swing the legs, get up
function sit(j,s,len){const y=BENCH.seats[j],on=y=>({...REST,x:BENCH.x+20,y,z:FLOOR+BENCH.h+SIT*100,yaw:PI,dy:-HIP,lean:-.06+.05*Math.sin(s*.7),hip:[1.5,1.5],knee:[1.15+.42*Math.sin(s*3.1),1.15-.42*Math.sin(s*3.1)],arm:[.05,.05],elbow:[.75,.75],out:[.3,.3],free:true}),up=still(BENCH.x-34,y,PI,s);return s<1?blend(up,on(y),s):s>len-1?blend(on(y),up,s-len+1):on(y)}
// hopscotch: one foot, two feet, there and back
function hop(s,len){const T_=.46,n=HOP.n,W_=.7,lap=2*(n*T_+W_),laps=Math.max(1,Math.floor(len/lap)),l=Math.floor(s/lap);if(l>=laps)return still(HOP.x-24,HOP.y,0,s);let r=s-l*lap;const back=r>=lap/2;if(back)r-=lap/2;const X=i=>HOP.x-24+(i<=0?0:i*HOP.step+(i>=n?16:0)),yaw=back?PI:0;
 if(r>=n*T_){const u=(r-n*T_)/W_;return still(back?X(0):X(n),HOP.y,yaw+PI*smooth(u),s)}const i=Math.floor(r/T_),u=r/T_-i,a=back?X(n-i):X(i),b=back?X(n-i-1):X(i+1),h=Math.sin(PI*u),two=(back?n-i-1:i+1)%2===0,c=Math.max(0,1-h*1.6);
 return{...REST,x:mix(a,b,smooth(u)),y:HOP.y,z:FLOOR+17*h,yaw,dy:-.05*c,lean:-.12,hip:[.12+.3*c,two?.12+.3*c:.65],knee:[.2+.6*c,two?.2+.6*c:1.7],arm:[.5+.5*h,.5+.5*h],elbow:[.7,.7],out:[.55+.4*h,.55+.4*h]}}

// ---------- finding the way between things: straight pieces between these points that touch nothing in the way
const NODES=[[4345,-1405],[4300,-1290],[4000,-1300],[3800,-1350],[3752,-1520],[3700,-1660],[3725,-1880],[4185,-1720],[4350,-1590],[4150,-2290],[4165,-2440],[4330,-2250],[4330,-1850],[4170,-1985],[4390,-2480],[3700,-2335],[3500,-2300],[3500,-1900],[4030,-1862]];
const INWAY=BLOCKS.boxes.map(([a,b,c,d])=>[a-24,b-24,c+24,d+24]),ROUND_=BLOCKS.circles.map(([x,y,r])=>[x,y,r+(r>100?22:26)]);
const clear=([x,y],[X,Y],ball)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/9);for(let i=0;i<=n;i++){const a=mix(x,X,i/(n||1)),b=mix(y,Y,i/(n||1));if(INWAY.some(q=>a>q[0]&&a<q[2]&&b>q[1]&&b<q[3])||ROUND_.some(q=>Math.hypot(a-q[0],b-q[1])<q[2])||ball&&Math.hypot(a-ball[0],b-ball[1])<34)return false}return true};
function route(from,to,ball){const N=[from,to,...NODES],D=N.map(()=>1e9),B=[],done=new Set;D[0]=0;while(!done.has(1)){let k=-1;for(let i=0;i<N.length;i++)if(!done.has(i)&&D[i]<1e9&&(k<0||D[i]<D[k]))k=i;if(k<0)return null;done.add(k);for(let i=1;i<N.length;i++)if(!done.has(i)){const d=D[k]+Math.hypot(N[i][0]-N[k][0],N[i][1]-N[k][1]);if(d<D[i]&&clear(N[k],N[i],ball)){D[i]=d;B[i]=k}}}
 const p=[];for(let i=1;i!==undefined;i=B[i])p.unshift(N[i]);return p}
// what a child can do alone: the thing it takes up, where it begins and ends (last point free of the thing, then the spot itself)
const swinging=j=>({key:'swing'+j,in:[[4128,SWING.seats[j]],seat(j)],yaw:0,out:[seat(j),[4128,SWING.seats[j]]],end:0,go(s,len){const y=SWING.seats[j],off=still(...seat(j),0,s);return s<.9?blend(off,onSwing(y,s,len),s/.9):s>len-.9?blend(onSwing(y,s,len),off,(s-len+.9)/.9):onSwing(y,s,len)}});
const ALONE=[swinging(0),swinging(1),
 {key:'slide',in:[[3752,LADDER[1]],LADDER],yaw:0,out:[DOWNAT,[4356,LADDER[1]]],end:0,go(s,len){const lap=TRIP+LOOP.t,laps=Math.max(1,Math.floor((len+LOOP.t)/lap)),l=Math.floor(s/lap),q=s-l*lap;return l>=laps||l===laps-1&&q>=TRIP?still(...DOWNAT,0,s):q<TRIP?trip(q):LOOP.run(q-TRIP,0)}},
 ...[0,1].map(j=>({key:'bench'+j,in:[[BENCH.x-34,BENCH.seats[j]]],yaw:PI,out:[[BENCH.x-34,BENCH.seats[j]]],end:PI,go:(s,len)=>sit(j,s,len)})),
 {key:'hop',in:[[HOP.x-24,HOP.y]],yaw:0,out:[[HOP.x-24,HOP.y]],end:0,go:hop}];
const kind=k=>k.replace(/\d/,'');

// rnd: the source of chance, so that a test can repeat a run
export function kids(finish,rnd=Math.random){
 const group=new T.Group,mat=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.78})),F=KIDS.map(k=>figure(k,mat)),n=F.length,game=football(n),P=game.P;for(const f of F)group.add(f.root);
 const put=(geo)=>{const m=new T.Mesh(geo,mat);m.receiveShadow=true;group.add(m);return m};
 const seats=SWING.seats.map(y=>{const L=[paint(new T.BoxGeometry(.17,.025,.38).translate(0,-SWING.l*C,0),'#24282c')];for(const s of[-1,1])L.push(paint(new T.CylinderGeometry(.008,.008,SWING.l*C,6).translate(0,-SWING.l*C/2,s*.172),'#b9bec1'));const m=put(join(L));m.position.set(SWING.x*C,(FLOOR+SWING.h)*C,-y*C);return m});
 // the ball: white with dark patches at the corners of an icosahedron
 const football_=(()=>{const g=new T.IcosahedronGeometry(R0*C,11),p=g.attributes.position,c=new Float32Array(p.count*3),q=new T.IcosahedronGeometry(1,0).attributes.position,v=new T.Vector3,w=new T.Vector3,V=[];for(let i=0;i<q.count;i++)V.push(new T.Vector3().fromBufferAttribute(q,i).normalize());for(let i=0;i<p.count;i+=3){v.set(0,0,0);for(let j=0;j<3;j++)v.add(w.fromBufferAttribute(p,i+j));v.normalize();const d=V.some(e=>e.dot(v)>.935)?.03:.9;c.fill(d,i*3,i*3+9)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return put(g)})();
 const cast=r=>{const k=shade(r);group.add(k);return k},SH=F.map(()=>cast(.8)),SB=cast(.34);
 const drop=(m,x,y,h)=>{m.position.set(x*C,(FLOOR+2.6)*C,-y*C);m.scale.setScalar(Math.max(.35,1-h*.004))};

 // ---------- the turns: drawn one after another as the clock gets there, and kept
 const turns=[],pick=L=>L[Math.floor(rnd()*L.length)],START=F.map((_,i)=>({out:[P[i]],end:0,key:''}));
 const games={football:(j,flip)=>{const i=flip?n-1-j:j,yaw=game.who(i,0).yaw;return{key:'football',in:[P[i]],yaw,out:[P[i]],end:yaw,go:s=>game.who(i,s%ROUND)}},
  tag:(j,flip)=>{const i=flip?n-1-j:j,a=tag(i,n,0,99);return{key:'tag',in:[[a.x,a.y]],yaw:a.yaw,out:[[a.x,a.y]],end:a.yaw+PI,go:(s,len)=>tag(i,n,s,len)}}};
 function draw(){const k=turns.length,last=turns[k-1],from=last?last.act:START,t0=last?last.t0+last.len:0,together=n>1&&!(last?.game&&rnd()<.75)&&rnd()<.5,kinds=Object.keys(games).filter(g=>g!==last?.game),g=together?pick(kinds):null;
  let best=null;for(let tries=0;tries<14;tries++){const taken=new Set,act=F.map((_,i)=>{if(g)return games[g](i,tries%2);const L=ALONE.filter(a=>!taken.has(a.key)&&!(a.key==='slide'&&taken.has('hop'))&&kind(a.key)!==kind(from[i].key)),a=pick(L.length?L:ALONE.filter(a=>!taken.has(a.key)));taken.add(a.key);return a});
   const ball=!last||g==='football'||last.game==='football'?null:game.rest,ways=act.map((a,i)=>{const o=from[i].out,p=route(o[o.length-1],a.in[0],ball);return p&&new Path([...o.slice(0,-1),...p,...a.in.slice(1)].filter((q,j,L)=>!j||Math.hypot(q[0]-L[j-1][0],q[1]-L[j-1][1])>1))});if(ways.some(w=>!w))continue;
   // some wait a little before they set off, so that nobody runs into another
   for(let d=0;d<9;d++){const wait=F.map((_,i)=>(d<5?i:n-1-i)*(d<5?d:d-4)*1.1),come=Math.max(...ways.map((w,i)=>wait[i]+w.t)),span=g==='football'?ROUND*(1+Math.floor(rnd()*2)):g==='tag'?LEG*(2+2*Math.floor(rnd()*2)):17+rnd()*16,t={t0,len:come+span+(g?.6:0),game:g,act,ways,wait,come,span,from};
    let near=1e9;for(let s=0;s<(g?come:t.len)&&(near>85||!best||near>best.near);s+=.12){const q=F.map((_,i)=>one(t,i,s));for(let i=0;i<n;i++)for(let j=0;j<i;j++)near=Math.min(near,Math.hypot(q[i].x-q[j].x,q[i].y-q[j].y))}
    if(!best||near>best.near)best={...t,near};if(near>85)break}
   if(best?.near>85)break}
  turns.push(best);return best}
 // one child, s seconds into a turn: wait, run there, do it. In a game everybody begins together
 function one(t,i,s){const a=t.act[i],w=t.ways[i],q=t.wait[i],f=t.from[i];if(s<q)return still(...f.out[0],f.end,s);s-=q;if(s<w.t)return w.run(s,a.yaw);const at=t.game?t.come-q:w.t;if(s<at)return still(...a.in[a.in.length-1],a.yaw,s);s-=at;if(t.game&&s>=t.span)return still(...a.out[0],a.end,s);return a.go(s,t.game?t.span:t.len-q-w.t)}
 const find=t=>{while(!turns.length||t>=turns[turns.length-1].t0+turns[turns.length-1].len)draw();let k=turns.length-1;while(k&&turns[k].t0>t)k--;return turns[k]};
 function at(t){t=Math.max(0,t);const k=find(t),s=t-k.t0,Q=F.map((_,i)=>one(k,i,s)),b=k.game==='football'&&s>=k.come&&s<k.come+k.span?game.where((s-k.come)%ROUND):[...game.rest,0];
  const a=SWING.seats.map((_,j)=>{const i=k.act.findIndex(a=>a.key==='swing'+j);if(i<0)return 0;const from=k.wait[i]+k.ways[i].t;return s>from?swingAt(s-from,k.len-from)[0]:0});return{Q,b,a}}
 let clock=12,was=null,rolling=false;const waves=F.map(()=>({s:9,wait:0})),now=F.map(()=>[0,0,0]);
 // eye: where the visitor stands, in plan cm. They look up when someone comes close, and wave when their hands are free
 function tick(dt,eye){clock+=dt;const{Q,b,a}=at(clock);
  Q.forEach((q,i)=>{const w=waves[i],dx=eye.x-q.x,dy=eye.y-q.y,d=Math.hypot(dx,dy);w.s+=dt;w.wait-=dt;if(q.free&&d<650&&w.wait<=0&&Math.abs(turn(Math.atan2(dy,dx)-q.yaw))<1.7){w.s=0;w.wait=14}
   const seen=turn(Math.atan2(dy,dx)-q.yaw),want=d<900&&Math.abs(seen)<1.9&&(q.free||w.s<2.4||q.tilt)?cl(seen,-1.05,1.05):q.look;w.look=mix(w.look??0,want,dt?1-Math.exp(-dt*6):1);q.look=w.look;
   if(q.free&&w.s<2.4){const g=smooth(w.s*4)*smooth((2.4-w.s)*4);q.arm=[q.arm[0],mix(q.arm[1],2.7,g)];q.elbow=[q.elbow[0],mix(q.elbow[1],.45+.4*Math.sin(w.s*11),g)];q.out=[q.out[0],mix(q.out[1],.35+.2*Math.sin(w.s*11),g)]}
   ease(F[i],q,dt);pose(F[i],q);now[i]=[q.x,q.y,q.z];drop(SH[i],q.x,q.y,q.z-FLOOR)});
  a.forEach((v,j)=>seats[j].rotation.z=v);
  rolling=!was||b.some((v,i)=>v!==was[i]);if(was){const dx=(b[0]-was[0])*C,dz=-(b[1]-was[1])*C,l=Math.hypot(dx,dz);if(l>1e-5&&l<1)football_.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(dz/l,0,-dx/l),l/(R0*C)))}was=b;football_.position.set(b[0]*C,(FLOOR+2+R0+b[2])*C,-b[1]*C);drop(SB,b[0],b[1],b[2])}
 // a walker does not go through them, but can always step away
 const hit=(x,y,px,py)=>now.some(([a,b])=>{const d=Math.hypot(a-x,b-y);return d<42&&d<Math.hypot(a-px,b-py)});
 // is anything that moves in the picture? Children with their shadows, a swing in use, a rolling ball
 const ball3=new T.Sphere,inside=(fr,x,y,z,r)=>{ball3.center.set(x*C,z*C,-y*C);ball3.radius=r;return fr.intersectsSphere(ball3)};
 const seen=fr=>now.some(([x,y,z])=>inside(fr,x,y,z+65,1)||inside(fr,x,y,FLOOR,.6))||seats.some((m,j)=>m.rotation.z&&inside(fr,SWING.x,SWING.seats[j],FLOOR+SWING.h,SWING.l*C+.3))||rolling&&inside(fr,was[0],was[1],FLOOR+R0+was[2],.3);
 return{group,tick,hit,seen,at,turns,now,set clock(t){clock=t;was=null;for(const f of F)f.was=null},get clock(){return clock}}}
