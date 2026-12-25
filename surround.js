// The streets and buildings around the lot. Shapes come from surround.json (made by surround.py from open map data).
import * as T from './three.module.min.js';
const C=.01;
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
export const cutU={value:new T.Vector4(20,10,-4,0)}; // what the camera looks at; w = 1 lowers buildings that stand in the way, 2 also those beside an opened floor
const groundZ=x=>x<=-412?-16:x>=4400?-300:-16-(x+412)/4812*284;
// ---------- facade textures: 4 bays of 3.4 m by 4 floors of 3.1 m
const N=1024,BW=N/4,FH=N/4;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function facade(style){const[a,g]=canvas(N,N),[r,q]=canvas(N,N),[e,l]=canvas(N/2,N/2);g.fillStyle='#fff';g.fillRect(0,0,N,N);q.fillStyle='rgb(0,235,0)';q.fillRect(0,0,N,N);l.fillStyle='#000';l.fillRect(0,0,N/2,N/2);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rnd()<.5?'90,80,66':'255,255,255'},${rr(.01,.05)})`;const s=rr(2,60);g.fillRect(rr(-30,N),rr(-30,N),s,s*rr(.2,1.4))}
 if(style===1){g.strokeStyle='rgba(70,60,50,.28)';g.lineWidth=1.5;for(let y=0;y<N;y+=FH/6){g.beginPath();g.moveTo(0,y);g.lineTo(N,y);g.stroke();for(let x=(Math.round(y/(FH/6))%2)*32;x<N;x+=64){g.fillStyle=`rgba(${rnd()<.5?'120,100,80':'255,255,255'},${rr(0,.12)})`;g.fillRect(x,y,64,FH/6);g.beginPath();g.moveTo(x,y);g.lineTo(x,y+FH/6);g.stroke()}}}
 for(let f=0;f<4;f++)for(let b=0;b<4;b++){const x0=b*BW,y0=f*FH; // y0 = top of the storey
  if(style!==3){g.fillStyle='rgba(60,54,46,.16)';g.fillRect(x0,y0+FH-5,BW,3);if(style===0){g.fillStyle='rgba(80,70,58,.07)';g.fillRect(x0,y0+FH-24,BW,19)}}
  const wide=style===3?.9:style===2?.74:[.5,.62,.3,.5][(b+f*(style===0?0:1))%4],w=BW*wide,x=x0+(BW-w)/2,door=style===3||style===2&&b%2===0,top=y0+FH*.16,h=FH*(style===3?.8:door?.72:wide<.4?.34:.46);
  g.fillStyle='rgba(40,36,32,.30)';g.fillRect(x-3,top-5,w+6,h+8);                                                    // reveal in shade
  const gr=g.createLinearGradient(0,top,0,top+h);gr.addColorStop(0,'#27323a');gr.addColorStop(.35,'#4c5f6b');gr.addColorStop(1,'#2d3940');g.fillStyle=gr;g.fillRect(x,top,w,h);q.fillStyle='rgb(0,40,0)';q.fillRect(x,top,w,h);
  if(rnd()<.6){const cw=w*rr(.15,.4);g.fillStyle=`rgba(226,218,204,${rr(.35,.75)})`;g.fillRect(x,top,cw,h);if(rnd()<.6)g.fillRect(x+w-cw,top,cw,h)}
  const on=rnd()<.42;if(on){const k=l.createLinearGradient(0,top/2,0,(top+h)/2);k.addColorStop(0,rnd()<.7?'#ffd9a0':'#fff1d8');k.addColorStop(1,'#8a6234');l.fillStyle=k;l.fillRect(x/2,top/2,w/2,h/2)}
  if(style<2&&rnd()<.62){const sh=h*rr(.2,rnd()<.25?1:.65),t=rnd()<.8?'#ded9cd':'#c9c1b0';g.fillStyle=t;g.fillRect(x,top,w,sh);q.fillStyle='rgb(0,190,0)';q.fillRect(x,top,w,sh);g.fillStyle='rgba(70,62,52,.28)';for(let y=top+4;y<top+sh;y+=7)g.fillRect(x,y,w,1.6);l.fillStyle='#000';l.fillRect(x/2,top/2,w/2,sh/2)}
  g.strokeStyle=style===0?'#d9d6cf':'#4a4e51';g.lineWidth=style===0?5:4;g.strokeRect(x,top,w,h);const m=w>BW*.45?2:1;for(let i=1;i<m;i++){g.beginPath();g.moveTo(x+w*i/m,top);g.lineTo(x+w*i/m,top+h);g.stroke()}
  if(!door){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-7,top+h,w+14,5);g.fillStyle='rgba(50,44,38,.35)';g.fillRect(x-7,top+h+5,w+14,4);if(style===0)for(let i=0;i<5;i++){g.fillStyle='rgba(70,60,48,.05)';g.fillRect(x+rr(-6,w),top+h+8,rr(3,10),rr(20,70))}}
  if(style===0&&rnd()<.4){const ax=x0+BW*rr(.78,.82),ay=top+h*.62;g.fillStyle='rgba(40,36,32,.35)';g.fillRect(ax+3,ay+4,44,34);g.fillStyle='#e4e2dc';g.fillRect(ax,ay,44,34);g.fillStyle='#8d8f8e';g.beginPath();g.arc(ax+18,ay+17,13,0,7);g.fill()}}
 const tx=(c,s)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=T.SRGBColorSpace;return t};
 return{map:tx(a,1),roughnessMap:tx(r),emissiveMap:tx(e,1)}}
function groundTex(){const[a,g]=canvas(N,N/4),[e,l]=canvas(N/2,N/8);g.fillStyle='#fff';g.fillRect(0,0,N,N/4);l.fillStyle='#000';l.fillRect(0,0,N/2,N/8);for(let i=0;i<500;i++){g.fillStyle=`rgba(90,80,66,${rr(.01,.05)})`;g.fillRect(rr(0,N),rr(0,N/4),rr(4,60),rr(4,40))}
 const dk=(x,w,y=36,h=N/4-36)=>{const k=g.createLinearGradient(0,y,0,y+h);k.addColorStop(0,'#1f2325');k.addColorStop(1,'#4a4c4a');g.fillStyle=k;g.fillRect(x,y,w,h)};dk(20,214);dk(276,214); // open parking bays between columns
 g.fillStyle='#54616a';g.fillRect(560,50,120,206);g.strokeStyle='#d8d6d0';g.lineWidth=7;g.strokeRect(560,50,120,206);l.fillStyle='#ffdca8';l.fillRect(284,28,52,100);dk(800,190,70,90);g.strokeRect(800,70,190,90);
 const tx=c=>{const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};return{map:tx(a),emissiveMap:tx(e)}}
// ---------- merged geometry with colours; every vertex knows its building, so a building can sink out of the way
class Bag{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.b=[];this.k=[1,1,1];this.w=[0,0,0,0]}
 v(x,y,z,n,u,v){this.p.push(x*C,z*C,-y*C);this.n.push(n[0],n[2],-n[1]);this.u.push(u,v);this.c.push(...this.k);this.b.push(...this.w)}
 q(a,b,c,d,n,u=[0,0,1,1]){const t=[[u[0],u[1]],[u[2],u[1]],[u[2],u[3]],[u[0],u[3]]],P=[a,b,c,d];for(const i of[0,1,2,0,2,3])this.v(...P[i],n,...t[i])}
 // box in a local frame: origin o, unit axes along s and out along n
 box(o,s,n,a0,a1,d0,d1,z0,z1,bot=false){const P=(a,d,z)=>[o[0]+s[0]*a+n[0]*d,o[1]+s[1]*a+n[1]*d,z],N3=[n[0],n[1],0],S=[s[0],s[1],0],m=v=>v.map(k=>-k);
  this.q(P(a0,d1,z0),P(a1,d1,z0),P(a1,d1,z1),P(a0,d1,z1),N3);this.q(P(a1,d0,z0),P(a0,d0,z0),P(a0,d0,z1),P(a1,d0,z1),m(N3));this.q(P(a1,d1,z0),P(a1,d0,z0),P(a1,d0,z1),P(a1,d1,z1),S);this.q(P(a0,d0,z0),P(a0,d1,z0),P(a0,d1,z1),P(a0,d0,z1),m(S));this.q(P(a0,d1,z1),P(a1,d1,z1),P(a1,d0,z1),P(a0,d0,z1),[0,0,1]);if(bot)this.q(P(a0,d0,z0),P(a1,d0,z0),P(a1,d1,z0),P(a0,d1,z0),[0,0,-1])}
 geo(){const g=new T.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('color',this.c,3);f('bc',this.b,4);return g}}
function sinks(m){m.onBeforeCompile=s=>{s.uniforms.cutU=cutU;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 bc;uniform vec4 cutU;varying float vSink;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vSink=0.;if(cutU.w>.5){vec2 a=cameraPosition.xz,b=cutU.xz,ab=b-a,c=vec2(bc.x,bc.y);float r=fract(bc.w)*100.,top=floor(bc.w)*.1-10.,L=max(length(ab),.01),t=dot(c-a,ab)/(L*L),d=abs(ab.x*(c.y-a.y)-ab.y*(c.x-a.x))/L;
 float line=mix(cameraPosition.y,cutU.y-9.,clamp(t+r/L,0.,1.));float k=(1.-smoothstep(r*.62+16.*clamp(t,0.,1.),r*.62+16.*clamp(t,0.,1.)+5.,d))*step(-r/L,t)*(1.-smoothstep(1.-(13.+r*.4)/L,1.-(7.+r*.4)/L,t))*smoothstep(-2.,3.,top-line);
 if(cutU.w>1.5)k=max(k,smoothstep(1.,6.,dot(c-b,normalize(a-b)))*(1.-smoothstep(34.,40.,length(c-b)-r))*smoothstep(-1.,1.,top-cutU.y));
 if(length(c-a)<r+2.&&cameraPosition.y<top+1.)k=1.;vSink=k;transformed.y=mix(transformed.y,min(transformed.y,bc.z+.06),k);}`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSink;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.31,.29),vSink);')};return m}
const col=(h,j=.04)=>{const c=new T.Color(h),k=1+rr(-j,j);return[c.r*k,c.g*k,c.b*k]};
const inside=(R,x,y)=>{let k=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const[a,b]=R[i],[c,d]=R[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
function inset(R,d){const n=R.length;return R.map((p,i)=>{const a=R[(i+n-1)%n],b=R[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),n1=[-u[1]/lu,u[0]/lu],n2=[-v[1]/lv,v[0]/lv],k=1+n1[0]*n2[0]+n1[1]*n2[1],s=d/Math.max(.3,k);return[p[0]+(n1[0]+n2[0])*s,p[1]+(n1[1]+n2[1])*s]})}
const TINT=['#dccfb8','#d2c2a6','#cfc6b6','#c4b59d','#ddd7ca','#bfb09b','#d5c9ba','#b5ab9c'],STONE=['#d3c4a6','#c4b393','#d6cbb4'],MODERN=['#e2dfd8','#cfccc5','#c4beb3'];
function building(B,[fl,est,dist,flat]){const R=[];for(let i=0;i<flat.length;i+=2)R.push([flat[i],flat[i+1]]);const n=R.length;let cx=0,cy=0;for(const p of R){cx+=p[0]/n;cy+=p[1]/n}
 const z0=groundZ(cx),fh=310,top=z0+fl*fh,rad=Math.min(99,Math.max(...R.map(p=>Math.hypot(p[0]-cx,p[1]-cy)))*C),tw=fl>=14,st=est===2?2:tw?3:fl>=6?(rnd()<.5?2:1):rnd()<.68?0:rnd()<.6?1:2;
 const k=est===2?col('#f3f1ec',0):col((st===0?TINT:st===1?STONE:MODERN)[Math.floor(rnd()*(st===0?8:3))]),w=[cx*C,-cy*C,(z0-10)*C,Math.floor((top*C+13)*10)+Math.min(.99,rad/100)];const use=m=>{const b=B[m];b.w=w;b.k=k;return b};
 const off=Math.floor(rnd()*4)/4,vo=Math.floor(rnd()*4)/4,near=dist<150;let long=0;const E=R.map((p,i)=>{const q=R[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);long=Math.max(long,l);return{p,q,l,s:[dx/l,dy/l],n:[dy/l,-dx/l]}});
 E.forEach(({p,q,l,s,n:nn},i)=>{const N3=[nn[0],nn[1],0],bays=Math.round(l/340),z1=z0+fh,P=(a,z)=>[p[0]+s[0]*a,p[1]+s[1]*a,z],plain=use('plain');plain.q(P(0,z0-60),P(l,z0-60),P(l,z0),P(0,z0),N3);
  if(bays<1||fl===0){plain.q(P(0,z0),P(l,z0),P(l,top),P(0,top),N3)}
  else{const g=fl>1&&bays>1?use('ground'):null,f0=g?1:0,u=off+i*.25;if(g)g.q(P(0,z0),P(l,z0),P(l,z1),P(0,z1),N3,[u,0,u+bays/4,1]);use('f'+st).q(P(0,z0+f0*fh),P(l,z0+f0*fh),P(l,top),P(0,top),N3,[u,vo,u+bays/4,vo+(fl-f0)/4])}
  // balconies
  if(near&&bays>1&&fl>1&&(l>long*.72||tw)){const bw=l/bays,step=tw?1:2,glass=st>=2,br=use('plain'),dp=st===0?120:160;const f1=1;for(let b=(i%2);b<bays;b+=step){if(!tw&&bays>3&&(b+i)%4===3)continue;const a0=b*bw+18,a1=Math.min(l-10,a0+bw*(tw?.94:st===0?1.15:1.5)-36);for(let f=f1;f<fl;f++){const z=z0+f*fh;br.k=glass?col('#efeee9',0):k;br.box(p,s,nn,a0,a1,0,dp,z-14,z+4,true);
     if(glass){const gl=use('rail');gl.k=[1,1,1];for(const[c,d,e,h]of[[a0,a1,dp-4,dp-2],[a0,a0+2,0,dp-4],[a1-2,a1,0,dp-4]])gl.box(p,s,nn,c,d,e,h,z+4,z+100);br.k=[.25,.27,.29];br.box(p,s,nn,a0,a1,dp-6,dp-1,z+100,z+104)}
     else{br.box(p,s,nn,a0,a1,dp-12,dp,z+4,z+98);br.box(p,s,nn,a0,a0+10,0,dp-12,z+4,z+98);br.box(p,s,nn,a1-10,a1,0,dp-12,z+4,z+98)}br.k=k}}}
  });
 // roof with a parapet
 const h=fl<3&&est?40:95,I=inset(R,22),pl=use('plain');for(let i=0;i<n;i++){const a=R[i],b=R[(i+1)%n],c=I[i],d=I[(i+1)%n],e=E[i],N3=[e.n[0],e.n[1],0];pl.q([...a,top],[...b,top],[...b,top+h],[...a,top+h],N3);pl.q([...d,top],[...c,top],[...c,top+h],[...d,top+h],N3.map(v=>-v));pl.q([...a,top+h],[...b,top+h],[...d,top+h],[...c,top+h],[0,0,1])}
 pl.k=col(['#aeaaa1','#c0bdb6','#9f9b93'][Math.floor(rnd()*3)]);const V=R.map(p=>new T.Vector2(...p));for(const f of T.ShapeUtils.triangulateShape(V,[]))for(const i of f)pl.v(R[i][0],R[i][1],top+2,[0,0,1],0,0);pl.k=k;
 if(dist<200&&fl>1){const e=E.reduce((a,b)=>b.l>a.l?b:a),f=(x,y)=>inside(I,x,y);if([[-160,-260],[160,-260],[160,260],[-160,260]].every(([a,b])=>f(cx+e.n[0]*a+e.s[0]*b,cy+e.n[1]*a+e.s[1]*b)))pl.box([cx,cy],e.s,e.n,-240,240,-150,150,top,top+(tw?420:250));
  // solar water heaters, facing south as on most roofs here
  const xs=R.map(p=>p[0]),ys=R.map(p=>p[1]),want=Math.min(16,fl*3);let c=0;const mt=use('plain');for(let x=Math.min(...xs)+170;x<Math.max(...xs)-150&&c<want;x+=290)for(let y=Math.min(...ys)+150;y<Math.max(...ys)-150&&c<want;y+=250){const X=x,Y=y;if(Math.hypot(X-cx,Y-cy)<390||!f(X-100,Y-80)||!f(X+90,Y+80)||rnd()<.18)continue;c++;
    mt.k=[.93,.94,.93];mt.box([X,Y],[0,1],[1,0],-62,62,20,66,top+100,top+146,true);mt.k=[.45,.46,.47];for(const a of[-50,46])mt.box([X,Y],[0,1],[1,0],a,a+4,40,44,top,top+100);
    mt.k=[.10,.13,.20];const A=[X-105,Y,top+30],D=[X+18,Y,top+112];mt.q([A[0],Y+48,A[2]],[A[0],Y-48,A[2]],[D[0],Y-48,D[2]],[D[0],Y+48,D[2]],[-.55,0,.83]);mt.q([D[0],Y+48,D[2]],[D[0],Y-48,D[2]],[A[0],Y-48,A[2]],[A[0],Y+48,A[2]],[.55,0,-.83])}
  mt.k=k}}
// ---------- everything
export function surround(D,{MAT,std,Shapes,Buf,prism}){const G=new T.Group,detail=new T.Group;G.add(detail);
 const flat=(m,[v,ix])=>{const g=new T.BufferGeometry(),p=[],u=[],n=[];for(let i=0;i<v.length;i+=3){p.push(v[i]*C,v[i+2]*C,-v[i+1]*C);u.push(v[i]*C,v[i+1]*C);n.push(0,1,0)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);const k=new T.Mesh(g,m);k.receiveShadow=true;G.add(k);return k};
 flat(MAT.road,D.road);flat(MAT.pave,D.pave);flat(MAT.conc,D.yard);flat(MAT.grass,D.grass);flat(MAT.grass,D.far);
 const B=Object.fromEntries(['plain','ground','rail','f0','f1','f2','f3'].map(k=>[k,new Bag]));for(const b of D.b)building(B,b);
 const lit=[];const mk=(o={})=>{const m=sinks(new T.MeshStandardMaterial({vertexColors:true,roughness:.92,...o}));m.shadowSide=T.DoubleSide;return m};
 const mats={plain:mk(),rail:mk({roughness:.12,color:'#a9c2c8',transparent:true,opacity:.45,depthWrite:false})};{const g=groundTex();lit.push(mats.ground=mk({map:g.map,emissiveMap:g.emissiveMap,emissive:'#fff',emissiveIntensity:0}))}
 for(let i=0;i<4;i++)lit.push(mats['f'+i]=mk({...facade(i),roughness:1,emissive:'#fff',emissiveIntensity:0}));
 for(const[k,b]of Object.entries(B)){if(!b.p.length)continue;const m=new T.Mesh(b.geo(),mats[k]);m.castShadow=k!=='rail';m.receiveShadow=k!=='rail';m.frustumCulled=false;if(k==='rail')m.renderOrder=2;G.add(m)}
 // kerbs, garden walls, road paint
 {const b=new Bag,seg=(l,f)=>{for(let i=0;i+3<l.length;i+=2){const a=[l[i],l[i+1]],c=[l[i+2],l[i+3]],d=Math.hypot(c[0]-a[0],c[1]-a[1]);if(d>1)f(a,c,[(c[0]-a[0])/d,(c[1]-a[1])/d],d)}};
  b.k=[.78,.77,.73];for(const l of D.kerb)seg(l,(a,c,s)=>{const n=[s[1],-s[0]];for(const q of[1,-1]){const A=q>0?a:c,E=q>0?c:a;b.q([...A,groundZ(A[0])-14],[...E,groundZ(E[0])-14],[...E,groundZ(E[0])+1],[...A,groundZ(A[0])+1],[n[0]*q,n[1]*q,0])}const w=9;b.q([a[0]-n[0]*w,a[1]-n[1]*w,groundZ(a[0])+1],[a[0]+n[0]*w,a[1]+n[1]*w,groundZ(a[0])+1],[c[0]+n[0]*w,c[1]+n[1]*w,groundZ(c[0])+1],[c[0]-n[0]*w,c[1]-n[1]*w,groundZ(c[0])+1],[0,0,1])});
  for(const l of D.walls){b.k=col('#e2d6bf',.08);const h=rr(50,115);seg(l,(a,c,s,d)=>{const z=groundZ((a[0]+c[0])/2);b.box(a,s,[s[1],-s[0]],0,d,-10,10,z-60,z+h);b.box(a,s,[s[1],-s[0]],-2,d+2,-13,13,z+h,z+h+6)})}
  const m=new T.Mesh(b.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;G.add(m);
  const p=new Bag;p.k=[.9,.9,.88];for(const[x,y,X,Y]of D.dash)seg([x,y,X,Y],(a,c,s)=>{const n=[s[1]*6,-s[0]*6],z=q=>groundZ(q[0])-11.5;p.q([a[0]+n[0],a[1]+n[1],z(a)],[c[0]+n[0],c[1]+n[1],z(c)],[c[0]-n[0],c[1]-n[1],z(c)],[a[0]-n[0],a[1]-n[1],z(a)],[0,0,1])});
  const q=new T.Mesh(p.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));q.receiveShadow=true;G.add(q)}
 // repeated things
 const M4=new T.Matrix4,Q=new T.Quaternion,Y=new T.Vector3(0,1,0),inst=(parts,list,cast=true)=>{for(const[g,m,tint]of parts){const k=new T.InstancedMesh(g,m,list.length);list.forEach((o,i)=>{Q.setFromAxisAngle(Y,o.r||0);k.setMatrixAt(i,M4.compose(new T.Vector3(o.x*C,o.z*C,-o.y*C),Q,new T.Vector3(o.s||1,o.s||1,o.s||1)));if(tint)k.setColorAt(i,o.c)});k.castShadow=cast;k.receiveShadow=true;k.frustumCulled=false;detail.add(k)}};
 const own={},mat=k=>own[k]??=/^(leaf2?|trunk)$/.test(k)?MAT[k]:Object.assign(MAT[k].clone(),{onBeforeCompile:()=>{}}); // copies, so the cut through a floor doesn't slice them
 const parts=f=>{const S=new Shapes(Buf,prism);f(S);return Object.entries(S.b).map(([k,b])=>[b.geo(),mat(k)])};
 // crowns are cards with a painted clump of leaves, shaded as if the crown were round
 const leafT=(()=>{const[c,g]=canvas(256,256);for(let i=0;i<230;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*104,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,v=rr(.55,1.15)*(1.12-y/900);g.save();g.translate(x,y);g.rotate(rnd()*6.28);g.fillStyle=`rgb(${98*v},${124*v},${58*v})`;g.beginPath();g.ellipse(0,0,rr(9,15),rr(4,6.5),0,0,7);g.fill();g.strokeStyle=`rgba(210,225,160,.25)`;g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
 const leafM=new T.MeshStandardMaterial({map:leafT,alphaTest:.42,side:T.DoubleSide,roughness:.85});leafM.userData.tint=true;
 const asIs=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing)normal=-normal;')};leafM.onBeforeCompile=asIs;
 const tree=(n,sz)=>{const p=[],nn=[],u=[];for(let i=0;i<n;i++){const t=(i+.5)/n,ph=Math.acos(1-1.75*t),th=i*2.39996,q=.62+rnd()*.38,N=[Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)],lump=1+.16*Math.sin(th*2+ph*3),c=new T.Vector3(N[0]*1.75*q*lump,3.45+N[1]*1.5*q*lump,N[2]*1.75*q*lump),e=new T.Euler(rr(-1,1)*1.3,rnd()*6.28,rnd()*6.28),X=new T.Vector3(sz*rr(.8,1.2)/2,0,0).applyEuler(e),Y=new T.Vector3(0,sz*rr(.8,1.2)/2,0).applyEuler(e);
   const V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>c.clone().addScaledVector(X,a).addScaledVector(Y,b));for(const k of[0,1,2,0,2,3]){p.push(...V[k].toArray());const m=V[k].clone().sub(new T.Vector3(0,2.9,0)).normalize();nn.push(m.x,m.y,m.z);u.push(k===1||k===2?1:0,k>1?1:0)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  return[[g,leafM,true],...parts(S=>{S.loft('trunk',0,0,[[17,17,-10],[11,11,120],[8,8,240,8,5]],7);for(const[a,b]of[[0,95],[2.2,80],[4.1,90]])S.tube('trunk',[[6,4,200],[Math.cos(a)*b*.5,Math.sin(a)*b*.5,285],[Math.cos(a)*b,Math.sin(a)*b,370]],5,5)})]};
 const palm=parts(S=>{S.loft('trunk',0,0,[[20,20,-10],[15,15,60],[13,13,560,22,8]],8);for(let i=0;i<13;i++){const a=i/13*6.283+rnd()*.3,l=rr(190,250),up=rr(20,110),c=Math.cos(a),s=Math.sin(a);S.sheet(i%2?'leaf3':'leaf4',(u,v)=>{const w=(v-.5)*62*Math.sin(Math.PI*Math.min(1,u*.93+.05)),d=l*u;return[22+c*d-s*w,8+s*d+c*w,560+up*Math.sin(u*2.3)*1.3-u*u*120-Math.abs(v-.5)*30*u]},7,2)}});
 const t0=[],t1=[],tp=[];for(const[x,y,s]of D.trees){const o={x,y,z:groundZ(x),s,r:rnd()*6.28};(rnd()<.14?tp:Math.hypot(x-1900,y-400)<6500?t0:t1).push(o)}for(const o of[...t0,...t1])o.c=new T.Color().setHSL(rr(.17,.27),rr(.1,.3),rr(.62,.86));inst(tree(110,1.15),t0);inst(tree(34,1.9),t1);inst(palm,tp);
 // cars: side outlines given a width
 {const ext=(P,w0,w1,m)=>{const b=new Bag,z1=Math.max(...P.map(p=>p[1])),z2=Math.min(...P.map(p=>p[1])),W=z=>w0+(w1-w0)*(z-z2)/(z1-z2||1),n=P.length;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],d=Math.hypot(c[0]-a[0],c[1]-a[1]);b.q([a[0],-W(a[1]),a[1]],[a[0],W(a[1]),a[1]],[c[0],W(c[1]),c[1]],[c[0],-W(c[1]),c[1]],[-(c[1]-a[1])/d,0,(c[0]-a[0])/d])}
   const f=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(...p)),[]);for(const s of[1,-1])for(const t of f)for(const i of t)b.v(P[i][0],s*W(P[i][1]),P[i][1],[0,s,.15],0,0);const g=b.geo();g.deleteAttribute('color');g.deleteAttribute('bc');return[g,m,m.userData.tint]};
  const paint=new T.MeshStandardMaterial({roughness:.28,metalness:.35,side:T.DoubleSide});paint.userData.tint=true;const gl=new T.MeshStandardMaterial({color:'#1c2429',roughness:.1,side:T.DoubleSide}),ru=new T.MeshStandardMaterial({color:'#24262a',roughness:.85,side:T.DoubleSide}),wh=[];for(const m of[paint,gl,ru])m.onBeforeCompile=asIs;
  for(const x of[-132,130])for(const y of[-79,79]){const P=Array.from({length:12},(_,i)=>[x+Math.cos(-i/6*Math.PI)*31,31+Math.sin(-i/6*Math.PI)*31]);const[g]=ext(P,10,10,ru);g.translate(0,0,-y*C);wh.push([g,ru])}
  const list=D.cars.map(([x,y,a,c])=>({x,y,z:groundZ(x)-13,r:a*Math.PI/180,s:rr(.94,1.05),c:new T.Color(['#e9eaea','#9ea3a7','#34383d','#6b1f22','#274a72','#c9c2b2'][c])}));
  inst([ext([[-216,28],[-220,62],[-206,88],[-120,95],[95,95],[190,84],[214,66],[214,28]],86,86,paint),ext([[-196,88],[-142,138],[-60,146],[20,143],[92,93]],80,62,gl),ext([[-140,139],[-60,148],[22,145],[10,141],[-60,143],[-130,136]],63,60,paint),...wh],list)}
 {const S=new Shapes(Buf,prism);S.loft('steel',0,0,[[9,9,-5],[6,6,40],[4,4,690]],7);S.tube('steel',[[0,0,685],[60,0,715],[130,0,712]],4,6);S.loft('steel',140,0,[[30,12,705],[30,12,716],[20,8,720]],8);inst(Object.entries(S.b).map(([k,b])=>[b.geo(),mat(k)]),D.lamps.map(([x,y,a])=>({x,y,z:groundZ(x),r:a*Math.PI/180})))}
 const tone=[...Object.values(mats),leafM,MAT.grass,MAT.road,MAT.pave].map(m=>[m,m.color.clone()]);
 return{group:G,detail,dim(k){for(const[m,c]of tone)m.color.copy(c).multiplyScalar(k)},night(e){for(const m of lit)m.emissiveIntensity=1.5*e}}}
