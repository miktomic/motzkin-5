// The light rail (Red Line) on Orlov Street, west of Motzkin Street: tracks, the Krol stop and trams that come and go.
// From the map (tram-way.js): the tracks, the stop's platform, the crossings. From published figures: two five-part cars per
// tram, 34.78 m long and 2.65 m wide each. By eye from photographs: how the trams, shelters and masts look. Illustrative:
// heights, the small signposts on the way, and how often a tram comes (far more often here than in life).
import * as T from './three.module.min.js?v=188';
import {TRACKS,PLAT,SHELTER,MAST,BED,KERB,DASH,ZEBRA,WALK,ROAD,SIGNS,CROSS} from './tram-way.js?v=203';
import {shade} from './soft.js?v=203';
const C=.01,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export {WALK};
const Z=x=>x<=-412?-16:x>=4400?-300:-16-(x+412)/4812*284,RAIL=-11,TOP=20; // ground, top of the rails and the platform against it, cm
const pip=(x,y,r)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
// the platform's own directions: s along it from the crossing, d across
const A0=[(PLAT[0][1]+PLAT[0][3])/2,(PLAT[0][2]+PLAT[0][4])/2],Q=PLAT[PLAT.length-1],A1=[(Q[1]+Q[3])/2,(Q[2]+Q[4])/2],LEN=Math.hypot(A1[0]-A0[0],A1[1]-A0[1]),U=[(A1[0]-A0[0])/LEN,(A1[1]-A0[1])/LEN],RAMP=470;
const local=(x,y)=>[(x-A0[0])*U[0]+(y-A0[1])*U[1],(x-A0[0])*U[1]-(y-A0[1])*U[0]],plan=(s,d)=>[A0[0]+U[0]*s+U[1]*d,A0[1]+U[1]*s-U[0]*d];
const onTop=(x,y)=>{const[s,d]=local(x,y);return s>-RAMP&&s<LEN+5&&Math.abs(d)<(s<0?175:290)?mix(-13,TOP,cl(1+s/RAMP)):null};
// height under a person's feet against the pavement of Motzkin Street
export const ground=(x,y)=>Z(x)+300+(onTop(x,y)??(ROAD.reduce((n,r)=>n+(pip(x,y,r)?1:0),0)%2?-13:0));

// ---------- a track that knows how far along it things are, in metres
class Track{constructor(p){this.p=p;const n=p.length/2;this.d=[0];for(let i=1;i<n;i++)this.d.push(this.d[i-1]+Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1])*C);this.L=this.d[n-1]}
 at(s){const n=this.d.length;let i=cl(Math.floor(s/this.L*(n-1)),0,n-2);while(i<n-2&&this.d[i+1]<s)i++;while(i>0&&this.d[i]>s)i--;const t=(s-this.d[i])/(this.d[i+1]-this.d[i]),p=this.p;return[mix(p[i*2],p[i*2+2],t),mix(p[i*2+1],p[i*2+3],t)]}
 near(x,y){let b=1e9,s=0;for(let i=0;i<this.d.length-1;i++){const p=this.p,ax=p[i*2],ay=p[i*2+1],dx=p[i*2+2]-ax,dy=p[i*2+3]-ay,t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)),d=Math.hypot(ax+dx*t-x,ay+dy*t-y);if(d<b){b=d;s=mix(this.d[i],this.d[i+1],t)}}return{s,d:b}}}

// ---------- geometry with a colour per corner
class Bag{constructor(){this.p=[];this.n=[];this.c=[];this.k=[1,1,1]}
 v(x,y,z,n){this.p.push(x*C,z*C,-y*C);this.n.push(n[0],n[2],-n[1]);this.c.push(...this.k)}
 q(a,b,c,d,n){for(const k of[a,b,c,a,c,d])this.v(...k,n)}
 flat(a,b,c,d){const up=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0;up?this.q(a,b,c,d,[0,0,1]):this.q(a,d,c,b,[0,0,1])}
 box(o,s,a0,a1,d0,d1,z0,z1){const n=[s[1],-s[0]],P=(a,d,z)=>[o[0]+s[0]*a+n[0]*d,o[1]+s[1]*a+n[1]*d,z],N=[...n,0],S=[...s,0],m=v=>v.map(k=>-k);
  this.q(P(a0,d1,z0),P(a1,d1,z0),P(a1,d1,z1),P(a0,d1,z1),N);this.q(P(a1,d0,z0),P(a0,d0,z0),P(a0,d0,z1),P(a1,d0,z1),m(N));this.q(P(a1,d1,z0),P(a1,d0,z0),P(a1,d0,z1),P(a1,d1,z1),S);this.q(P(a0,d0,z0),P(a0,d1,z0),P(a0,d1,z1),P(a0,d0,z1),m(S));this.q(P(a0,d1,z1),P(a1,d1,z1),P(a1,d0,z1),P(a0,d0,z1),[0,0,1]);this.q(P(a0,d0,z0),P(a1,d0,z0),P(a1,d1,z0),P(a0,d1,z0),[0,0,-1])}
 geo(){const g=new T.BufferGeometry;for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g}}
// a rounded rectangle; Safari before 16 has none of its own
const round=(g,x,y,w,h,q)=>{q=Math.min(q,w/2,h/2);g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);g.closePath()};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},picture=(c,s)=>{const t=new T.CanvasTexture(c);t.anisotropy=8;if(s)t.colorSpace=T.SRGBColorSpace;return t};

// ---------- the tram: metres; x forward, y up. Parts: cab, door part, short middle part with the pantograph
const PX=146,HGT=3.5,CAB=8.4,DOOR=6.1,MIDDLE=4.2,GAP=.395,NOSE=2.6,ARC=3.2,WIDE=1.325,CAR=2*CAB+2*DOOR+MIDDLE+4*GAP,LONG=2*CAR+.5;
const AT={cab:[0,0],mid:[CAB-NOSE+ARC+.1,0],door:[0,HGT+.01]}; // where each side is on the painted sheet
function paintwork(){const W=2048,H=1024,[a,g]=canvas(W,H),[b,r]=canvas(W/2,H/2),[e,l]=canvas(W/2,H/2);g.fillStyle='#f1f2f2';g.fillRect(0,0,W,H);r.fillStyle='rgb(0,95,20)';r.fillRect(0,0,W,H);l.fillStyle='#000';l.fillRect(0,0,W,H);r.scale(.5,.5);l.scale(.5,.5);
 const on=([ox,oy],f)=>{const X=x=>(ox+x)*PX,Y=z=>(oy+HGT-z)*PX,shape=(k,P,c)=>{k.fillStyle=c;k.beginPath();P.forEach((p,i)=>i?k.lineTo(X(p[0]),Y(p[1])):k.moveTo(X(p[0]),Y(p[1])));k.closePath();k.fill()},rr=(k,x0,z0,x1,z1,c,q=.07)=>{k.fillStyle=c;k.beginPath();round(k,X(x0),Y(z1),(x1-x0)*PX,(z1-z0)*PX,q*PX);k.fill()};
  const pane=(x0,z0,x1,z1,q)=>{rr(g,x0,z0,x1,z1,'#0f1417',q);const t=g.createLinearGradient(0,Y(z1),0,Y(z0));t.addColorStop(0,'#1a2328');t.addColorStop(.55,'#2c3940');t.addColorStop(1,'#161d21');g.fillStyle=t;g.beginPath();round(g,X(x0+.035),Y(z1-.035),(x1-x0-.07)*PX,(z1-z0-.07)*PX,(q??.07)*PX*.6);g.fill();rr(r,x0,z0,x1,z1,'rgb(0,22,40)',q);rr(l,x0+.04,z0+.04,x1-.04,z1-.04,'#ffe6bd',q)};
  // seats and heads behind the glass, barely seen by day
  const inside=(x0,x1)=>{for(let x=x0+.3;x<x1-.25;x+=.82){rr(g,x,1.2,x+.42,1.72,'rgba(70,84,92,.55)',.1);rr(l,x,1.2,x+.42,1.72,'#6b5a45',.1)}};
  const window_=(x0,x1)=>{pane(x0,1.12,x1,2.72,.1);inside(x0,x1)},door=(x,w=1.34)=>{rr(g,x-.05,.3,x+w+.05,2.86,'#5b6165',.05);rr(r,x-.05,.3,x+w+.05,2.86,'rgb(0,120,60)',.05);for(const o of[0,w/2]){rr(g,x+o+.01,.33,x+o+w/2-.01,2.8,'#33393d',.03);pane(x+o+.07,.62,x+o+w/2-.07,2.7,.05)}g.fillStyle='#c9a13a';g.fillRect(X(x+w/2)-1.5,Y(1.5),3,.3*PX)};
  f({g,r,l,X,Y,rr,pane,window_,door,shape})};
 const trim=(k,x1)=>{k.g.fillStyle='rgba(60,66,70,.55)';k.g.fillRect(k.X(0),k.Y(.42),x1*PX,2);k.g.fillRect(k.X(0),k.Y(2.98),x1*PX,2);k.g.fillStyle='rgba(60,66,70,.18)';for(let x=1;x<x1;x+=1.45)k.g.fillRect(k.X(x),k.Y(.96),1.5,.54*PX)};
 on(AT.door,k=>{trim(k,DOOR);k.door(.42);k.window_(2.05,DOOR-2.05);k.door(DOOR-.42-1.34)});
 on(AT.mid,k=>{trim(k,MIDDLE);k.window_(.4,MIDDLE-.4)});
 // the cab: its side, then around the front to the middle line
 on(AT.cab,k=>{const S=CAB-NOSE,E=S+ARC,q=t=>S+t*ARC;trim(k,S);k.window_(.4,3.7);k.pane(4.15,1.12,S-.02,2.72,.1);
  const glass=[];for(let i=0;i<=24;i++){const t=.2+.82*i/24;glass.push([q(t),1.02+.34*Math.exp(-((t-.2)/.11))])}for(let i=24;i>=0;i--){const t=.2+.82*i/24;glass.push([q(t),3.02-.5*Math.exp(-((t-.2)/.09))])}k.shape(k.g,glass,'#0d1113');k.shape(k.r,glass,'rgb(0,20,45)');
  const inner=glass.map(([x,z])=>[mix(x,q(.75),.05),mix(z,1.98,.07)]),t=k.g.createLinearGradient(0,k.Y(3),0,k.Y(1));t.addColorStop(0,'#12181b');t.addColorStop(.6,'#27343b');t.addColorStop(1,'#1a2226');k.shape(k.g,inner,t);k.shape(k.l,inner,'#2b241a');
  k.rr(k.g,q(.72),2.62,q(1.02),2.8,'#2a1a0c',.02);k.rr(k.l,q(.74),2.65,q(1.02),2.77,'#d9801e',.02);for(let x=q(.75);x<q(1);x+=.075){k.g.fillStyle='#e08a2a';k.g.fillRect(k.X(x),k.Y(2.75),6,.06*PX);k.g.fillRect(k.X(x),k.Y(2.68),4,3)}
  // lamps in a dark slot, and the thin red line under the windscreen
  k.shape(k.g,[[q(.26),1.0],[q(.52),.93],[q(.52),.78],[q(.3),.82]],'#15191c');k.rr(k.g,q(.33),.835,q(.4),.935,'#fdfcf4',.04);k.rr(k.g,q(.43),.82,q(.485),.905,'#e9e7dd',.04);k.rr(k.l,q(.33),.835,q(.4),.935,'#fff',.04);k.rr(k.l,q(.43),.82,q(.485),.905,'#fff3d8',.04);
  k.g.strokeStyle='#c0392f';k.g.lineWidth=3.2;k.g.beginPath();k.g.moveTo(k.X(S-.3),k.Y(.7));k.g.quadraticCurveTo(k.X(q(.35)),k.Y(.7),k.X(E),k.Y(.68));k.g.stroke();k.g.fillStyle='rgba(60,66,70,.5)';k.g.fillRect(k.X(S),k.Y(.36),ARC*PX,2)});
 return{map:picture(a,1),rough:picture(b),glow:picture(e,1)}}
const ROWS=[[.17,1.2,.24],[.3,1.29,.1],[.5,WIDE,.03],[.72,WIDE,0],[.95,WIDE,.01],[1.2,WIDE,.08],[1.6,1.322,.24],[2,1.312,.43],[2.4,1.295,.65],[2.75,1.27,.88],[3,1.22,1.1],[3.18,1.12,1.34],[3.32,.96,1.66],[3.41,.74,2.05],[3.45,.45,2.45]];
// a part is an outline seen from above, a little narrower at every height, joined upward
function shell(len,at,cab){const S=cab?len-NOSE:len,nx=cab?18:0,H=[0,S];const p=[],n=[],u=[],ix=[],cols=[];
 for(const side of[1,-1]){const base=p.length/3,w=H.length+nx,P=(i,[z,hw,back])=>{if(i<2)return[H[i],z,side*hw,H[i]];const t=(i-1)/nx,a=t*PI/2,e=2/2.7,X=S+(NOSE-back)*Math.sin(a)**e;return[X,z,side*hw*Math.cos(a)**e,S+t*ARC]};
  ROWS.forEach((r,j)=>{for(let i=0;i<w;i++){const[x,y,z,s]=P(i,r);p.push(x,y,z);u.push((at[0]+s)*PX/2048,1-(at[1]+HGT-y)*PX/1024)}});
  for(let j=0;j<ROWS.length-1;j++)for(let i=0;i<w-1;i++){const a=base+j*w+i,b=a+1,c=a+w+1,d=a+w;ix.push(...(side>0?[a,b,c,a,c,d]:[a,c,b,a,d,c]))}
  // the roof
  const top=ROWS.length-1,mid=p.length/3;for(let i=0;i<w;i++){const[x,y]=P(i,ROWS[top]);p.push(x,y+.015,0);u.push((at[0]+.1)*PX/2048,1-(at[1]+.06)*PX/1024)}for(let i=0;i<w-1;i++){const a=base+top*w+i,b=a+1,c=mid+i+1,d=mid+i;ix.push(...(side>0?[a,b,c,a,c,d]:[a,c,b,a,d,c]))}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 // the two halves meet in the middle of the front and roof: same light on both
 {const N=g.attributes.normal,m=new Map;for(let i=0;i<N.count;i++){if(Math.abs(p[i*3+2])>.004)continue;const k=p[i*3].toFixed(3)+p[i*3+1].toFixed(3);(m.get(k)??m.set(k,[]).get(k)).push(i)}const v=new T.Vector3;for(const L of m.values()){v.set(0,0,0);for(const i of L)v.add(new T.Vector3().fromBufferAttribute(N,i));v.z=0;v.normalize();for(const i of L)N.setXYZ(i,v.x,v.y,v.z)}}
 return g}
// what is dark or on the roof: bellows, wheels, boxes, pantograph; metres along the part, as plan cm of a Bag
function fittings(kind,len){const b=new Bag,B=(x0,x1,d0,d1,z0,z1,k)=>{b.k=k;b.box([0,0],[1,0],x0*100,x1*100,d0*100,d1*100,z0*100,z1*100)},D=[.05,.055,.06],G=[.55,.57,.58],S=[.33,.35,.36];
 const end=kind==='cab'?len-2.2:len;B(kind==='cab'?.1:0,end,-1.12,1.12,.06,.32,D);
 for(const x of kind==='cab'?[-GAP/2]:[-GAP/2,len]){B(x-.05,x+GAP/2+.05,-1.17,1.17,.32,3.2,[.09,.095,.1]);B(x-.05,x+GAP/2+.05,-.85,.85,3.2,3.4,[.09,.095,.1])}
 if(kind!=='door')for(const x of kind==='cab'?[2.2,4.1]:[len/2-.95,len/2+.95])for(const s of[-1,1])B(x-.3,x+.3,s*.7-.07,s*.7+.07,0,.58,[.2,.2,.2]);
 if(kind==='cab'){B(.7,3.4,-.72,.72,3.42,3.72,G);B(3.7,4.9,-.6,.6,3.42,3.62,S)}
 if(kind==='door'){B(.6,2.7,-.75,.75,3.42,3.7,G);B(3.2,5.5,-.72,.72,3.42,3.74,G);for(let x=3.35;x<5.4;x+=.25)B(x,x+.1,-.6,.6,3.74,3.75,S)}
 if(kind==='mid'){const R=[.62,.09,.07],rod=(x0,z0,x1,z1,y,w=.035)=>{b.k=R;const l=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/l*w,nz=(x1-x0)/l*w,P=(x,z,d)=>[x*100,d*100,z*100];for(const s of[1,-1])b.q(P(x0+nx,z0+nz,y+s*w),P(x1+nx,z1+nz,y+s*w),P(x1-nx,z1-nz,y+s*w),P(x0-nx,z0-nz,y+s*w),[0,s,0]);for(const s of[1,-1])b.q(P(x0+nx*s,z0+nz*s,y-w),P(x1+nx*s,z1+nz*s,y-w),P(x1+nx*s,z1+nz*s,y+w),P(x0+nx*s,z0+nz*s,y+w),[nx*s/w,0,nz*s/w])};
  B(.8,2.5,-.62,.62,3.42,3.58,S);for(const y of[-.45,.45]){B(.9,2.4,y-.04,y+.04,3.58,3.68,R)}rod(1,3.68,2.75,4.62,0,.05);rod(2.75,4.62,1.7,5.52,-.34);rod(2.75,4.62,1.7,5.52,.34);rod(1.25,3.68,2.6,4.5,-.12,.02);B(2.7,2.8,-.38,.38,4.58,4.66,R);for(const x of[1.58,1.8])B(x-.03,x+.03,-.78,.78,5.52,5.57,[.12,.12,.12])}
 return b.geo()}

export function trams(finish,{eve=()=>0}={}){
 const group=new T.Group,add=(g,m,cast=true)=>{const k=new T.Mesh(g,m);k.castShadow=cast;k.receiveShadow=true;group.add(k);return k},std=(o)=>finish(new T.MeshStandardMaterial(o));
 const line=TRACKS.map(p=>new Track(p));
 // ---------- ground: the strip, two tracks set into it, paint
 const under=(n,b)=>{const m=std({vertexColors:true,roughness:.92,polygonOffset:true,polygonOffsetFactor:-n*2,polygonOffsetUnits:-n*2});const k=add(b.geo(),m,false);k.renderOrder=0;return k};
 {const b=new Bag;b.k=[.62,.555,.44];const[v,ix]=BED;for(const i of ix)b.v(v[i*3],v[i*3+1],v[i*3+2],[0,0,1]);under(1,b)}
 {const slab=new Bag,rail=new Bag,paint=new Bag;for(const L of line){const n=L.p.length/2,p=L.p,N=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=p[b*2]-p[a*2],dy=p[b*2+1]-p[a*2+1],l=Math.hypot(dx,dy);N.push([-dy/l,dx/l])}
   const strip=(b,d0,d1,z,k)=>{b.k=k;for(let i=0;i<n-1;i++){const P=(j,d)=>{const x=p[j*2]+N[j][0]*d,y=p[j*2+1]+N[j][1]*d;return[x,y,Z(x)+z]};b.flat(P(i,d0),P(i+1,d0),P(i+1,d1),P(i,d1))}};
   strip(slab,-128,128,RAIL,[.34,.335,.32]);for(const s of[-1,1]){const r=(a,c,z,k)=>strip(rail,Math.min(s*a,s*c),Math.max(s*a,s*c),z,k);r(66,71.7,RAIL+.4,[.05,.05,.05]);r(71.7,78.5,RAIL+.5,[.6,.61,.62]);r(78.5,82,RAIL+.4,[.14,.14,.14])}
   }
  under(2,slab);under(3,rail);
  paint.k=[.86,.86,.83];for(const[x,y,X,Y]of DASH){const l=Math.hypot(X-x,Y-y),n=[-(Y-y)/l*6,(X-x)/l*6];paint.flat([x-n[0],y-n[1],Z(x)-11.5],[X-n[0],Y-n[1],Z(X)-11.5],[X+n[0],Y+n[1],Z(X)-11.5],[x+n[0],y+n[1],Z(x)-11.5])}
  for(const q of ZEBRA)for(let i=0;i+3<q.length;i+=2){const[x,y,X,Y]=q.slice(i,i+4),l=Math.hypot(X-x,Y-y),s=[(X-x)/l,(Y-y)/l],n=[-s[1]*170,s[0]*170];for(let a=60;a+50<l;a+=100){const P=(u,k)=>{const px=x+s[0]*u+n[0]*k,py=y+s[1]*u+n[1]*k;return[px,py,Z(px)-11.5]};paint.flat(P(a,-1),P(a+50,-1),P(a+50,1),P(a,1))}}
  under(4,paint)}
 // ---------- solid things: kerbs, platform, shelters, masts, signposts
 const b=new Bag,glass=new Bag;
 b.k=[.7,.69,.65];for(const q of KERB)for(let i=0;i+3<q.length;i+=2){const l=Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1]);if(l<4)continue;const s=[(q[i+2]-q[i])/l,(q[i+3]-q[i+1])/l],n=[s[1]*11,-s[0]*11],E=[0,1].map(j=>[q[i+j*2],q[i+1+j*2]]),P=(e,d,z)=>[E[e][0]+n[0]*d,E[e][1]+n[1]*d,Z(E[e][0])+z];
  for(const d of[1,-1]){const N=[n[0]*d/11,n[1]*d/11,0];d>0?b.q(P(0,1,-14),P(1,1,-14),P(1,1,1),P(0,1,1),N):b.q(P(1,-1,-14),P(0,-1,-14),P(0,-1,1),P(1,-1,1),N)}b.q(P(0,1,1),P(1,1,1),P(1,-1,1),P(0,-1,1),[0,0,1])}
 {const P=(i,t,z)=>{const q=PLAT[i],x=mix(q[1],q[3],t),y=mix(q[2],q[4],t);return[x,y,Z(x)+z]},n=PLAT.length,sideN=t=>{const a=P(1,t,0),c=P(1,1-t,0),l=Math.hypot(a[0]-c[0],a[1]-c[1]);return[(a[0]-c[0])/l,(a[1]-c[1])/l,0]};
  // paving, pale edge stones and the yellow line to stand behind, as strips along the platform
  const w=i=>Math.hypot(PLAT[i][3]-PLAT[i][1],PLAT[i][4]-PLAT[i][2]),rows=[[0,30,[.8,.79,.75]],[30,58,[.78,.6,.14]],[58,-58,null],[-58,-30,[.78,.6,.14]],[-30,0,[.8,.79,.75]]],T_=(i,q,end)=>q<0||end&&q===0?1+q/w(i):q/w(i);
  for(let i=0;i<n-1;i++){for(const[a,c,k]of rows){const cells=k?1:4;for(let u=0;u<(k?1:3);u++){const f0=u/3,f1=k?1:(u+1)/3;for(let j=0;j<cells;j++){const t0=T_(i,a),t1=T_(i,c,1),lo=mix(t0,t1,j/cells),hi=mix(t0,t1,(j+1)/cells),v=.62+((i*7+u*3+j*5)%4)*.012;b.k=k||[v,v*.985,v*.94];const G=(f,t)=>{const A=P(i,t,TOP),B=P(i+1,t,TOP);return A.map((q,m)=>mix(q,B[m],f))};b.flat(G(f0,lo),G(f1,lo),G(f1,hi),G(f0,hi))}}}
   b.k=[.55,.545,.52];for(const t of[0,1]){const N=sideN(t),A=P(i,t,-16),B=P(i+1,t,-16),D=P(i+1,t,TOP),E=P(i,t,TOP);b.q(A,B,D,E,N)}}
  b.k=[.55,.545,.52];b.q(P(n-1,0,-16),P(n-1,1,-16),P(n-1,1,TOP),P(n-1,0,TOP),[...U,0]);b.q(P(0,0,-16),P(0,1,-16),P(0,1,TOP),P(0,0,TOP),[-U[0],-U[1],0]);
  // the ramp from the crossing
  const R=(s,d,z)=>{const[x,y]=plan(s,d);return[x,y,Z(x)+z]};b.k=[.6,.59,.56];b.flat(R(-RAMP,-175,-12),R(0,-175,TOP+.3),R(0,175,TOP+.3),R(-RAMP,175,-12));for(const d of[-175,175])b.q(R(-RAMP,d,-14),R(0,d,-14),R(0,d,TOP+.3),R(-RAMP,d,-12),[U[1]*Math.sign(d),-U[0]*Math.sign(d),0]);
  const steel=[.5,.52,.54];for(const d of[-172,172]){b.k=steel;for(const s of[-RAMP+30,-RAMP/2,-10]){const g=Z(A0[0])+mix(-13,TOP,1+s/RAMP);b.box(plan(s,d),U,-2.5,2.5,-2.5,2.5,g,g+100)}for(const h of[55,98]){const a=R(-RAMP+30,d,mix(-13,TOP,30/RAMP)+h),c=R(-10,d,TOP+h);const n=[U[1]*2,-U[0]*2];b.q([a[0]+n[0],a[1]+n[1],a[2]],[c[0]+n[0],c[1]+n[1],c[2]],[c[0]+n[0],c[1]+n[1],c[2]+5],[a[0]+n[0],a[1]+n[1],a[2]+5],[U[1],-U[0],0]);b.q([a[0]-n[0],a[1]-n[1],a[2]],[c[0]-n[0],c[1]-n[1],c[2]],[c[0]-n[0],c[1]-n[1],c[2]+5],[a[0]-n[0],a[1]-n[1],a[2]+5],[-U[1],U[0],0]);b.flat([a[0]-n[0],a[1]-n[1],a[2]+5],[c[0]-n[0],c[1]-n[1],c[2]+5],[c[0]+n[0],c[1]+n[1],c[2]+5],[a[0]+n[0],a[1]+n[1],a[2]+5])}}
  // a rail across the far end
  {const e=plan(LEN-12,0),h=Z(e[0])+TOP,c=[U[1],-U[0]];b.k=steel;for(let d=-200;d<=200;d+=80)b.box(e,c,d-2,d+2,-2,2,h,h+100);for(const q of[50,96])b.box(e,c,-202,202,-2.5,2.5,h+q,h+q+5)}}
 const NAVY=[.018,.028,.075],GREY=[.2,.215,.24],lamps=new Bag,signs=[];
 const[sc,sg]=canvas(1024,384),panel=picture(sc,1);{sg.fillStyle='#152149';sg.fillRect(0,0,1024,384);sg.fillStyle='#d8343a';sg.fillRect(0,0,1024,14);sg.fillStyle='#fff';sg.textAlign='center';sg.direction='rtl';sg.font='700 118px "Avenir Next","Segoe UI",Arial,sans-serif';sg.fillText('קרול',512,132);sg.font='600 58px "Avenir Next","Segoe UI",Arial,sans-serif';sg.direction='ltr';sg.fillText('Krol',512,216);
  // the line as a row of stops, this one marked
  sg.strokeStyle='#d8343a';sg.lineWidth=9;sg.beginPath();sg.moveTo(80,300);sg.lineTo(944,300);sg.stroke();for(let i=0;i<13;i++){const x=80+i*72;sg.beginPath();sg.arc(x,300,i===11?19:10,0,7);sg.fillStyle='#fff';sg.fill();if(i===11){sg.fillStyle='#d8343a';sg.beginPath();sg.arc(x,300,10,0,7);sg.fill()}}}
 for(const[x,y]of SHELTER){const z=Z(x)+TOP,o=[x,y];b.k=NAVY;for(const a of[-136,136])b.box(o,U,a-9,a+9,-9,9,z,z+262);b.k=GREY;b.box(o,U,-215,215,-118,118,z+262,z+274);b.k=[.75,.76,.77];b.box(o,U,-213,213,-116,116,z+274,z+277);lamps.k=[1,1,1];for(const d of[-70,70])lamps.box(o,U,-120,120,d-4,d+4,z+259,z+261.5);
  b.k=NAVY;b.box(o,U,-127,127,-4,4,z+148,z+234);b.k=[.72,.73,.74];for(const d of[-30,30]){b.box(o,U,-122,122,d-20,d+20,z+43,z+48);for(const a of[-60,0,60])b.box(o,U,a-1.5,a+1.5,d-18,d+18,z+48,z+66)}b.k=GREY;for(const a of[-100,100])b.box(o,U,a-3,a+3,-34,34,z+38,z+43);b.box(o,U,-127,127,-3,3,z+6,z+16);
  glass.k=[1,1,1];glass.box(o,U,-127,127,-1,1,z+66,z+148);
  for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(2.46,.86));m.position.set((x+U[1]*s*4.6)*C,(z+191)*C,-(y-U[0]*s*4.6)*C);m.rotation.y=Math.atan2(U[1]*s,U[0]*s);signs.push(m)}}
 // a ticket machine beside two of the shelters
 for(const[x,y]of SHELTER.slice(0,2)){const o=[x+U[0]*250,y+U[1]*250],z=Z(x)+TOP;b.k=[.42,.44,.46];b.box(o,U,-38,38,-26,26,z,z+176);b.k=NAVY;b.box(o,U,-39,39,-27,27,z+150,z+186);b.k=[.05,.08,.1];b.box(o,U,-20,20,-27,27,z+100,z+134)}
 // masts between the tracks, an arm to each side, and the wires
 const wires=[],spans=[[],[]];{const M=[.2,.215,.225];for(const[x,y]of MAST){const plat=onTop(x,y),z=Z(x)+(plat??-12),r=Z(x)+RAIL;b.k=M;b.box([x,y],U,-9,9,-9,9,z,r+735);b.box([x,y],U,-15,15,-15,15,z,z+5);line.forEach((L,i)=>{const{s}=L.near(x,y),[X,Y]=L.at(s),l=Math.hypot(X-x,Y-y),d=[(X-x)/l,(Y-y)/l];b.k=M;b.box([x,y],d,0,l+30,-2.6,2.6,r+655,r+660);
    const h=new T.Vector3(x*C,(r+735)*C,-y*C),e=new T.Vector3((x+d[0]*l*.8)*C,(r+660)*C,-(y+d[1]*l*.8)*C);wires.push(h,e);wires.push(new T.Vector3((x+d[0]*12)*C,(r+575)*C,-(y+d[1]*12)*C),new T.Vector3(X*C,(r+556)*C,-Y*C));spans[i].push(s)})}
  line.forEach((L,i)=>{const s=spans[i].sort((a,c)=>a-c),V=(q,h)=>{const[x,y]=L.at(q);return new T.Vector3(x*C,(Z(x)+RAIL+h)*C,-y*C)};for(let k=0;k<s.length-1;k++){const n=8;for(let j=0;j<n;j++){const q=t=>mix(s[k],s[k+1],t/n),sag=t=>655-70*4*(t/n)*(1-t/n)*Math.min(1,(s[k+1]-s[k])/34);wires.push(V(q(j),556),V(q(j+1),556),V(q(j),sag(j)),V(q(j+1),sag(j+1)));if(j&&j%2===0)wires.push(V(q(j),556),V(q(j),sag(j)))}}})}
 const wireM=new T.LineBasicMaterial({color:'#2b2f33'}),wire=new T.LineSegments(new T.BufferGeometry().setFromPoints(wires),wireM);group.add(wire);
 // small signposts: a tram and an arrow
 {const face=right=>{const[c,g]=canvas(256,128);g.fillStyle='#1f4e9c';g.beginPath();round(g,0,0,256,128,0);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(7,7,242,114);if(!right){g.translate(256,0);g.scale(-1,1)}g.fillStyle='#fff';g.beginPath();round(g,34,30,74,62,14);g.fill();g.fillRect(42,98,58,6);g.fillStyle='#1f4e9c';g.beginPath();round(g,44,40,54,26,5);g.fill();g.beginPath();g.arc(52,79,5,0,7);g.arc(90,79,5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(56,28);g.lineTo(71,16);g.lineTo(86,28);g.stroke();g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(136,64);g.lineTo(214,64);g.moveTo(190,38);g.lineTo(216,64);g.lineTo(190,90);g.stroke();return picture(c,1)};
  const F=[face(false),face(true)].map(map=>std({map,roughness:.5}));SIGNS.forEach(([x,y,right])=>{const z=Z(x);b.k=[.55,.57,.58];b.box([x,y],[1,0],-3,3,-3,3,z,z+262);const s=[1,0];b.k=[.35,.37,.4];b.box([x,y],s,-42,42,3,4.5,z+212,z+256);const m=new T.Mesh(new T.PlaneGeometry(.84,.42),F[right]);m.position.set(x*C,(z+234)*C,-(y-5.2)*C);group.add(m)})}
 add(b.geo(),std({vertexColors:true,roughness:.75,side:T.DoubleSide}));{const m=add(glass.geo(),std({color:'#b9cfd2',roughness:.1,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),false);m.renderOrder=2}
 const lampM=new T.MeshStandardMaterial({color:'#f6f2e8',emissive:'#ffe9c4',emissiveIntensity:.2}),panelM=std({map:panel,emissiveMap:panel,emissive:'#fff',emissiveIntensity:0,roughness:.45});add(lamps.geo(),lampM,false);for(const m of signs){m.material=panelM;group.add(m)}

 // ---------- the trams
 const paint=paintwork(),bodyM=std({map:paint.map,roughnessMap:paint.rough,metalnessMap:paint.rough,roughness:1,metalness:1,emissiveMap:paint.glow,emissive:'#fff',emissiveIntensity:.03}),darkM=std({vertexColors:true,roughness:.7,side:T.DoubleSide});
 const PART={};for(const[k,len]of[['cab',CAB],['door',DOOR],['mid',MIDDLE]])PART[k]={len,geo:[shell(len,AT[k],k==='cab'),fittings(k,len)]};
 const ORDER=['cab','door','mid','door','cab'];
 function tram(track,s){const root=new T.Group,parts=[];for(let c=0;c<2;c++){let x=-(c?CAR+.5:0);ORDER.forEach((k,i)=>{const len=PART[k].len,g=new T.Group;for(const[j,m]of[bodyM,darkM].entries()){const q=new T.Mesh(PART[k].geo[j],m);q.receiveShadow=true;g.add(q)}root.add(g);
    // front: metres behind the nose; the last part of a car faces backward
    const a=x-len,back=i===4;parts.push({g,from:back?x:a,to:back?a:x,len});x=a-GAP});
   const sh=shade(CAR+1.2,3.7);sh.userData.at=-(c?CAR+.5:0)-CAR/2;root.add(sh);parts.push({g:sh,mid:sh.userData.at})}
  group.add(root);return{track,s,v:0,wait:0,called:false,root,parts,bell:0,out:0}}
 // where the nose stops: the end of the platform, less a metre and a half
 const ends=line.map(L=>{const q=[0,LEN].map(s=>L.near(...plan(s,0)).s);return Math.max(...q)-1.5}),begin=ends.map(e=>e-430),finish_=ends.map(e=>e+430+LONG),cross=line[1].near(...CROSS).s;
 const L=[tram(0,ends[0]),tram(0,ends[0]-330),tram(1,ends[1]-190),tram(1,ends[1]+250)];L[0].wait=8;L[0].called=true;L[1].v=L[2].v=L[3].v=12;L[3].called=true;
 const FAST=12.5,PULL=.95,BRAKE=1.1,STAY=13;
 const v3=new T.Vector3,w3=new T.Vector3,X=new T.Vector3,Y=new T.Vector3,ZZ=new T.Vector3,M4=new T.Matrix4;
 function put(t){const K=line[t.track],P=(s,o)=>{const[x,y]=K.at(cl(s,0,K.L));return o.set(x*C,(Z(x)+RAIL+.6)*C,-y*C)};
  for(const q of t.parts){if(q.mid!==undefined){P(t.s+q.mid-6,v3);P(t.s+q.mid+6,w3);q.g.position.copy(v3).lerp(w3,.5);q.g.position.y+=.012;X.subVectors(w3,v3).normalize()}else{P(t.s+q.from,v3);P(t.s+q.to,w3);q.g.position.copy(v3);X.subVectors(w3,v3).normalize()}
   ZZ.crossVectors(X,Y.set(0,1,0)).normalize();Y.crossVectors(ZZ,X);q.g.quaternion.setFromRotationMatrix(M4.makeBasis(X,Y,ZZ))}}
 // is somebody standing on the track, near the crossing beside the platform?
 const onTrack=e=>{const q=line[1].near(e.x,e.y);return q.d<235&&Math.abs(q.s-cross)<5};
 function tick(dt,eye){const night=eve();bodyM.emissiveIntensity=.03+1.15*night;panelM.emissiveIntensity=.55*night;lampM.emissiveIntensity=.2+3*night;const blocked=onTrack(eye);
  for(const t of L){const e=ends[t.track];
   // out of sight at the far end: start again once the one ahead has gone on
   if(t.s>finish_[t.track]){t.root.visible=false;t.v=0;if(L.every(o=>o===t||o.track!==t.track||o.s-LONG-begin[t.track]>150)&&(t.out+=dt)>4){t.s=begin[t.track];t.v=FAST;t.called=false;t.out=0}else continue}
   t.root.visible=true;let room=1e9;if(!t.called)room=e-t.s;
   if(t.track===1&&blocked&&t.s<cross-2.2&&t.s>cross-90){room=Math.min(room,cross-2.6-t.s);if(!t.rung&&(t.v>.5||t.called)){t.bell++;t.rung=true}}else if(!blocked)t.rung=false;
   for(const o of L)if(o!==t&&o.track===t.track&&o.s>t.s&&o.root.visible)room=Math.min(room,o.s-LONG-6-t.s);
   if(t.wait>0){t.wait-=dt;t.v=0;if(t.wait<=0)t.bell++;continue}
   const want=Math.min(FAST,Math.sqrt(2*BRAKE*Math.max(0,room-.05)));t.v=want<t.v?Math.max(want,t.v-(blocked?4:1.6)*dt):Math.min(want,t.v+PULL*dt);t.s+=Math.min(t.v*dt,Math.max(0,room));
   if(!t.called&&e-t.s<.12){t.called=true;t.wait=STAY;t.v=0}}
  for(const t of L)if(t.root.visible)put(t)}
 // a person cannot walk into a tram; somebody already in its way can walk out
 const inside=(x,y,m=0)=>L.some(t=>{if(!t.root.visible)return false;const q=line[t.track].near(x,y);return q.d<185+m&&q.s<t.s+.4&&q.s>t.s-LONG-.4});
 const hit=(x,y,x0,y0)=>local(x,y)[0]<250&&inside(x,y)&&!inside(x0,y0);
 // does anything move in the picture? Only within sight of the line
 const sph=new T.Sphere(new T.Vector3,19),seen=(fr,eye)=>L.some(t=>t.root.visible&&(t.v>0||t.wait>0&&t.wait<.2)&&[0,1].some(c=>{const[x,y]=line[t.track].at(cl(t.s-CAR*(c+.5),0,line[t.track].L));return sph.center.set(x*C,Z(x)*C+1.8,-y*C).distanceTo(eye)<330&&fr.intersectsSphere(sph)}));
 // for the sounds: middle of every tram in metres, its speed and how often it has rung
 const heard=()=>L.map(t=>{const[x,y]=line[t.track].at(cl(t.s-LONG/2,0,line[t.track].L)),[X,Y]=line[t.track].at(cl(t.s-1,0,line[t.track].L));return{on:t.root.visible,x:x*C,z:-y*C,nx:X*C,nz:-Y*C,v:t.v,bell:t.bell}});
 return{group,tick,hit,seen,heard,L,line}}
