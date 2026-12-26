// Surfaces, detailed furniture and baked light for the interiors. Plan units are cm; x runs toward Motzkin Street, y toward the west.
import * as T from './three.module.min.js?v=188';
const C=.01;
// ---------- noise and textures
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const R256=new Float32Array(65536).map(rnd);
function vn(x,y,px,py){const x0=Math.floor(x),y0=Math.floor(y),f=x-x0,g=y-y0,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>R256[((((b%py)+py)%py&255)<<8)|(((a%px)+px)%px&255)];const a=h(x0,y0),b=h(x0+1,y0),c=h(x0,y0+1),d=h(x0+1,y0+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,px,py,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x+i*17,y+i*31,px,py);x*=2;y*=2;px*=2;py*=2;a*=.5}return s/(1-Math.pow(.5,o))}
const todo=[];
export function paintTextures(done){let g=null;const run=()=>{const end=performance.now()+9;while(performance.now()<end){if(!g){const f=todo.shift();if(!f)return done();g=f()}if(g.next().done){g=null;done();break}}setTimeout(run,4)};run()}
function maps(w,h,size,fn,rough){ // fn(u,v) -> [r,g,b,height(0..1),roughness(0..1)]
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},[a,ga]=mk(),[b,gb]=mk();
 // start as one plain colour; paintTextures() fills in the detail a few rows at a time, so the page can open first
 {const s=[0,0,0,0,0];for(let i=0;i<64;i++)fn((i*.618)%1,(i*.381)%1).forEach((v,j)=>s[j]+=v/64);ga.fillStyle=`rgb(${s.slice(0,3).map(Math.round)})`;ga.fillRect(0,0,w,h);gb.fillStyle=`rgb(${Math.round(s[3]*255)},${Math.round((s[4]||1)*255)},0)`;gb.fillRect(0,0,w,h)}
 todo.push(function*(){const A=ga.createImageData(w,h),B=gb.createImageData(w,h);for(let y=0,i=0;y<h;y++){for(let x=0;x<w;x++,i+=4){const q=fn(x/w,y/h);A.data[i]=q[0];A.data[i+1]=q[1];A.data[i+2]=q[2];B.data[i]=q[3]*255;B.data[i+1]=(q[4]??1)*255;B.data[i+2]=0;A.data[i+3]=B.data[i+3]=255}yield}
 ga.putImageData(A,0,0);gb.putImageData(B,0,0);m.map.needsUpdate=m.bumpMap.needsUpdate=true});
 const t=(c,s)=>{const k=new T.CanvasTexture(c);k.wrapS=k.wrapT=T.RepeatWrapping;k.repeat.set(1/size[0],1/size[1]);k.anisotropy=8;if(s)k.colorSpace=T.SRGBColorSpace;return k};
 const m={map:t(a,1),bumpMap:t(b)};if(rough){m.roughnessMap=m.bumpMap}return m}
const mix=(a,b,t)=>a+(b-a)*t,cl=x=>x<0?0:x>1?1:x;
export function surfaces(MAT,std){
 const planks=[];for(let r=0;r<8;r++){const off=rnd(),k=[];for(let i=0;i<2;i++)k.push([rnd(),rnd(),rnd()]);planks.push([off,k])}
 const grain=(u,v,s)=>{const w=fbm(u*3+s*7,v*5,3,5,3);return cl(.5+(fbm(u*5+s*9,v*90+w*7,5,90,4)-.5)*1.5+(Math.sin((v*46+w*16+s*20))*.5)*.16)};
 const floor=maps(1024,1024,[2.4,1.52],(u,v)=>{const r=Math.min(7,v*8|0),[off,k]=planks[r];let x=u+off;x-=Math.floor(x);const i=x*2|0,[t,s,q]=k[i],fx=x*2-i,fv=v*8-r,g=grain(u,v,s*9|0);const e=Math.min(fv*190,(1-fv)*190,fx*1200,(1-fx)*1200),gap=cl((e-1.2)/2.2);const m=mix(.93,1.06,t)*mix(.9,1.06,g),w=q*.05;return[218*m*mix(.45,1,gap),186*(m-w*.3)*mix(.42,1,gap),150*(m-w)*mix(.4,1,gap),mix(0,.72+g*.28,gap),mix(.95,.62+(1-g)*.3,gap)]},1);
 const ven=(c,k,vert)=>maps(512,512,vert?[.8,1.6]:[1.6,.8],(u,v)=>{if(vert)[u,v]=[v,u];const g=grain(u,v,k),m=mix(.87,1.07,g);return[c[0]*m,c[1]*m,c[2]*(m*.98),.5+g*.5,.75+(1-g)*.25]},1);
 const plaster=maps(256,256,[.8,.8],(u,v)=>{const n=fbm(u*40,v*40,40,40,3),c=250+(fbm(u*3,v*3,3,3,3)-.5)*8;return[c,c,c,n]});
 const cloth=(mott,sz=.16,k=32)=>maps(256,256,[sz,sz],(u,v)=>{const a=Math.sin(u*Math.PI*2*k),b=Math.sin(v*Math.PI*2*k),w=(u*k*2|0)+(v*k*2|0)&1?a*a:b*b,n=fbm(u*8,v*8,8,8,4),c=mix(255-mott,255,cl(n*.7+w*.35));return[c,c,c,w*.6+n*.4]});
 const folds=maps(512,512,[1.7,1.7],(u,v)=>{const q=fbm(u*3,v*3,3,3,3),n=Math.abs(fbm(u*4+q*2.2,v*3+q*1.6,4,3,4)-.5)*2,f=fbm(u*70,v*70,70,70,2),c=mix(243,255,cl(n*1.8));return[c,c,c,cl(Math.pow(cl(n*1.5),.6)*.92+f*.08)]});
 const tile=(a,s,gr,sz,off)=>maps(512,512,sz,(u,v)=>{const x=u*2,y=v*2,j=y|0;let fx=(x+(off?j*.5:0))%1,fy=y%1;const W=sz[0]/2,H=sz[1]/2,e=Math.min(fx*W,(1-fx)*W,fy*H,(1-fy)*H),k=cl((e-.0012)/.0016),n=fbm(u*4,v*4,4,4,5),ve=Math.pow(1-Math.abs(fbm(u*3+9,v*3+4,3,3,5)-.5)*2,14),id=R256[(x+(off?j*.5:0)|0)*7+j*31]*.04;const m=mix(.94,1.03,n)+id-ve*s;return[mix(gr,a[0]*m,k),mix(gr*.98,a[1]*m,k),mix(gr*.95,a[2]*m,k),k,mix(1,.5+n*.35,k)]},1);
 const quartz=maps(512,512,[.7,.7],(u,v)=>{const n=fbm(u*6,v*6,6,6,4),s=vn(u*170,v*170,170,170),q=vn(u*90,v*90,90,90),c=64+n*20+(s>.86?46:0)-(q>.86?22:0);return[c,c*1.01,c*1.02,.5,.55+n*.3]},1);
 const rug=maps(512,512,[1,1],(u,v)=>{const n=fbm(u*60,v*60,60,60,3),l=Math.abs(((u*4+v*4)%1)-.5)<.035||Math.abs(((u*4-v*4+8)%1)-.5)<.035,m=mix(.84,1.04,n)*(l?.72:1);return[232*m,224*m,210*m,l?.35+n*.2:.55+n*.45]});
 const deck=tile([196,190,180],.02,150,[1.2,1.2]),brush=maps(256,256,[.5,.5],(u,v)=>{const n=fbm(u*2,v*110,2,110,3),c=226+n*28;return[c,c,c,n,.7+n*.3]},1);
 const wv=cloth(26),S=(m,c,r,x,b)=>{Object.assign(MAT[m]??=std('#fff'),x);MAT[m].color.set(c);MAT[m].roughness=r;MAT[m].bumpScale=b??1};
 S('wall','#f4f1ec',.93,plaster,.1);S('slab','#f6f4f0',.95,plaster,.08);S('floor','#ffffff',.52,floor,.7);S('tile','#ffffff',.42,tile([222,219,212],.05,168,[1.2,1.2]),.8);S('deck','#ffffff',.8,deck,1);S('lobby','#ffffff',.42,tile([214,208,198],.08,150,[1.6,1.6]),.8);
 S('wtile','#ffffff',.36,tile([226,220,210],.07,190,[1.2,.6],1),.9);S('oak','#ffffff',.6,ven([204,170,130],3),.6);S('oakV','#ffffff',.6,ven([204,170,130],5,1),.6);S('walnut','#ffffff',.55,ven([122,86,60],8),.6);S('wood','#ffffff',.6,ven([204,170,130],3),.6);
 S('lacq','#e9e4db',.46,{});S('front','#cfc8bb',.42,{});S('cabinet','#cfc8bb',.6,{});S('stone','#ffffff',.38,quartz,.2);S('door','#eeeae2',.45,{});S('trim','#f3f0ea',.5,{});
 S('sofa','#b0a797',.96,wv,1.6);S('sofaseat','#b8afa0',.96,wv,1.6);S('cushA','#a4705a',.95,wv,1.6);S('cushB','#75796c',.95,wv,1.6);S('cushC','#e6ddcd',.95,wv,1.6);S('seat','#8c8577',.95,wv,1.4);S('uphol','#9d9385',.96,wv,1.6);
 S('linen','#eeeae3',.94,folds,5);S('pillow','#f6f3ee',.94,folds,4);S('throw','#8a7a66',.97,cloth(50,.3,24),3);S('towel','#d8cfc0',.98,cloth(40,.12,20),3);S('rug','#ffffff',1,rug,4);S('curtain','#f1ebe0',.95,wv,1);
 S('san','#fbfbf9',.12,{});S('white','#f2f1ee',.3,{});S('steel','#c4c6c7',.42,{metalness:.9,...brush},.15);S('chrome','#e2e4e6',.14,{metalness:1});S('black','#1d1f21',.38,{metalness:.4});S('screen','#07090b',.09,{metalness:.2});S('dark','#25282b',.45,{metalness:.35});
 {const fol=maps(256,256,[2.2,2.2],(u,v)=>{const n=fbm(u*26,v*26,26,26,3),m=fbm(u*5,v*5,5,5,3),c=cl((n-.32)*2.4)*.62+.3+m*.22;return[255*c,255*c,235*c,n]});S('leaf','#8fb26b',1,fol,4);S('leaf2','#a6c27c',1,fol,4);const gr=maps(512,512,[14,14],(u,v)=>{const c=.8+fbm(u*9,v*9,9,9,5)*.36;return[255*c,255*c,250*c,.5]});S('grass','#94a873',1,{map:gr.map})}
 for(const[k,o]of[['oakD','oak'],['sanD','san'],['steelD','steel'],['screenD','screen']]){MAT[k]=MAT[o].clone();MAT[k].side=T.DoubleSide}S('sinkD','#8d9194',.3,{metalness:.9});S('groove','#c9c4ba',.7,{});S('shade','#f7eedd',.9,{side:T.DoubleSide,emissive:new T.Color('#ffdca8')});
 S('mirror','#eef2f3',.03,{metalness:1});S('glow','#fff6e8',.6,{emissive:new T.Color('#ffe6bf')});S('dry','#9a8566',.95,{side:T.DoubleSide});S('leaf3','#4f7040',.6,{side:T.DoubleSide});S('leaf4','#6d8c50',.6,{side:T.DoubleSide});S('soil','#4a3b2e',1,{});S('ceram','#d9cdbb',.5,{});S('ceram2','#6f7f86',.4,{});S('paperA','#e8e0d0',.9,{});S('paperB','#c77d4f',.9,{});S('paperC','#3f5660',.9,{});S('frame','#2e3235',.42,{metalness:.5});S('entry','#ffffff',.5,ven([116,80,56],4,1),.6)}
// ---------- shape builder
export class Shapes{
 constructor(Buf,prism){this.b={};this.B=Buf;this.prism=prism}
 g(m){return this.b[m]??=new this.B}
 // box with rounded edges; puff swells the top like a cushion
 box(m,x0,y0,z0,x1,y1,z1,r=.8,seg=1,puff=0){const L=[x0,y0,z0],H=[x1,y1,z1],b=this.g(m);r=Math.min(r,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2);const tk=a=>{const o=[];for(let i=0;i<=seg;i++)o.push(L[a]+r*(1-Math.tan((1-i/seg)*Math.PI/4)));if(puff)for(let i=1;i<6;i++)o.push(mix(L[a]+r,H[a]-r,i/6));for(let i=seg;i>=0;i--)o.push(H[a]-r*(1-Math.tan((1-i/seg)*Math.PI/4)));return o},t=[tk(0),tk(1),tk(2)];
  const pt=(p)=>{const q=[0,0,0],n=[0,0,0];let l=0;for(let a=0;a<3;a++){q[a]=Math.min(Math.max(p[a],L[a]+r),H[a]-r);n[a]=p[a]-q[a];l+=n[a]*n[a]}l=Math.sqrt(l)||1;for(let a=0;a<3;a++){n[a]/=l;q[a]+=n[a]*r}
   if(puff){const u=(q[0]-(x0+x1)/2)/((x1-x0)/2),v=(q[1]-(y0+y1)/2)/((y1-y0)/2),w=(q[2]-z0)/(z1-z0),A=1-u*u,D=1-v*v;q[2]+=puff*A*D*w;if(n[2]>.2){n[0]+=2*u*D*puff/((x1-x0)/2)*n[2];n[1]+=2*v*A*puff/((y1-y0)/2)*n[2];const k=Math.hypot(...n);n[0]/=k;n[1]/=k;n[2]/=k}else{const s=puff*.35*w*(1-w)*4*(1-Math.abs(n[2]));q[0]+=n[0]*s*D;q[1]+=n[1]*s*A}}return[...q,...n]};
  for(let a=0;a<3;a++){const i=(a+1)%3,j=(a+2)%3;for(const s of[0,1]){const c=s?H[a]:L[a],G=t[i].map(u=>t[j].map(v=>{const p=[0,0,0];p[a]=c;p[i]=u;p[j]=v;return pt(p)}));
   for(let u=0;u<G.length-1;u++)for(let v=0;v<G[0].length-1;v++){const A=G[u][v],B=G[u+1][v],D=G[u+1][v+1],E=G[u][v+1];for(const k of s?[A,B,D,A,D,E]:[A,D,B,A,E,D])b.v(...k)}}}}
 // stack of rounded outlines: levels are [half width, half depth, z]; e is the roundness (2 = ellipse)
 loft(m,x,y,lv,n=24,e=2,cap=true){const b=this.g(m),P=lv.map(([a,c,z,dx=0,dy=0])=>Array.from({length:n+1},(_,i)=>{const t=i/n*2*Math.PI,cs=Math.cos(t),sn=Math.sin(t),k=2/e;return[x+dx+a*Math.sign(cs)*Math.abs(cs)**k,y+dy+c*Math.sign(sn)*Math.abs(sn)**k,z]}));
  const N=P.map((ring,j)=>ring.map((p,i)=>{const q=ring[(i+1)%n],o=ring[(i-1+n)%n],u=P[Math.min(j+1,P.length-1)][i],d=P[Math.max(j-1,0)][i],t=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],s=[u[0]-d[0],u[1]-d[1],u[2]-d[2]];const v=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],l=Math.hypot(...v)||1;return v.map(k=>k/l)}));
  for(let j=0;j<P.length-1;j++)for(let i=0;i<n;i++)for(const[a,c]of[[j,i],[j,i+1],[j+1,i+1],[j,i],[j+1,i+1],[j+1,i]])b.v(...P[a][c],...N[a][c]);
  if(cap)for(const[j,s]of[[0,-1],[P.length-1,1]]){const c=[x+(lv[j][3]||0),y+(lv[j][4]||0),lv[j][2]];if(lv[j][0]<.3)continue;for(let i=0;i<n;i++){const p=P[j][i],q=P[j][i+1];for(const k of s>0?[c,p,q]:[c,q,p])b.v(...k,0,0,s)}}}
 cyl(m,x,y,z0,z1,r,r2=r,n=18){this.loft(m,x,y,[[r,r,z0],[r2,r2,z1]],n)}
 tube(m,pts,r,n=8){const b=this.g(m),V=pts.map(p=>new T.Vector3(...p)),c=new T.CatmullRomCurve3(V,false,'catmullrom',.3),k=V.length<3?1:V.length*4,f=c.computeFrenetFrames(k),pt=(i,j)=>{const a=j/n*2*Math.PI,p=c.getPoint(i/k),q=f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i],Math.sin(a));return[p.x+q.x*r,p.y+q.y*r,p.z+q.z*r,q.x,q.y,q.z]};
  for(let i=0;i<k;i++)for(let j=0;j<n;j++){const A=pt(i,j),B=pt(i,j+1),D=pt(i+1,j+1),E=pt(i+1,j);for(const v of[A,B,D,A,D,E])b.v(...v)}for(const i of[0,k]){const p=c.getPoint(i/k),t=c.getTangent(i/k).multiplyScalar(i?1:-1);for(let j=0;j<n;j++){const A=pt(i,j),B=pt(i,j+1);for(const v of i?[A,B]:[B,A])b.v(v[0],v[1],v[2],t.x,t.y,t.z);b.v(p.x,p.y,p.z,t.x,t.y,t.z)}}}
 sheet(m,f,nu,nv){const b=this.g(m),e=.001;const p=(i,j)=>{const u=i/nu,v=j/nv,a=f(u,v),x=f(u+e,v),y=f(u,v+e),s=x.map((k,q)=>k-a[q]),t=y.map((k,q)=>k-a[q]),n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n)||1;return[...a,n[0]/l,n[1]/l,n[2]/l]};for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const A=p(i,j),B=p(i+1,j),D=p(i+1,j+1),E=p(i,j+1);for(const v of[A,B,D,A,D,E])b.v(...v)}}
 // oriented panel on a vertical face: s along the wall, out = distance from it
 panel(m,f,s0,s1,z0,z1,o0,o1,r=.3){const a=f.n>0?f.at+o0:f.at-o1,c=f.n>0?f.at+o1:f.at-o0;f.ax==='x'?this.box(m,s0,a,z0,s1,c,z1,r):this.box(m,a,s0,z0,c,s1,z1,r)}
 pull(m,f,s,z0,z1,o,vert=1,len=20){const w=f.at+f.n*(o+2.6),p=(q,z,k=w)=>f.ax==='x'?[q,k,z]:[k,q,z];if(vert)this.tube(m,[p(s,z0),p(s,z1)],.55,8);else this.tube(m,[p(s-len/2,z0),p(s+len/2,z0)],.55,8);for(const e of vert?[z0+2,z1-2]:[s-len/2+2,s+len/2-2])this.tube(m,vert?[p(s,e,f.at+f.n*o),p(s,e)]:[p(e,z0,f.at+f.n*o),p(e,z0)],.4,6)}
 plant(x,y,z,h,r,n,pot){if(pot){this.loft(pot,x,y,[[r*.34,r*.34,z],[r*.46,r*.46,z+h*.3],[r*.42,r*.42,z+h*.3]],24);this.cyl('soil',x,y,z+h*.27,z+h*.305,r*.4)}const b0=pot?z+h*.28:z;for(let i=0;i<n;i++){const a=i*2.4+rnd()*.5,l=r*(.55+rnd()*.6),up=h*(.35+rnd()*.42)*(1-.35*(i/n)),w=r*(.10+rnd()*.07),cs=Math.cos(a),sn=Math.sin(a);this.sheet(i%3?'leaf3':'leaf4',(u,v)=>{const s=(v-.5)*2*w*Math.sin(Math.PI*Math.min(1,Math.max(.02,u*1.02-.05)))**.8*(u<.25?.25+u*3:1),d=l*u,q=b0+up*Math.sin(u*2.1)*1.15+Math.abs(v-.5)*w*.6;return[x+cs*d-sn*s,y+sn*d+cs*s,q]},7,2)}}
}
// ---------- turn the drawn outlines into detailed pieces
const bb=p=>{const g=p[4];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<g.length;i+=2){a=Math.min(a,g[i]);c=Math.max(c,g[i]);b=Math.min(b,g[i+1]);d=Math.max(d,g[i+1])}return[a,b,c,d]};
const pip=(x,y,r)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const DONE=new Set(['wood','linen','pillow','sofa','sofaseat','rug','chair','dark','san','water','woodF','darkF','door','entry','stone','cabinet','steel']);
// a shower on the plans: the only tile drawn 4 cm high
export const isShower=p=>p[0]==='tile'&&p[3]-p[2]===4&&p[1]!=='C';
export const handled=(P,p)=>isShower(p)||DONE.has(p[0])&&(p[1]!=='C'||p[0]==='san');
export function detail(P,plan,what,zone,cut,H,lights,Buf,prism){
 sd=4242;const S=new Shapes(Buf,prism),full=cut>9e8,F=what==='furn',base=x=>plan==='p0'&&x>2531?35:0,my=P.prims.filter(p=>handled(P,p)&&(!zone||p[1]===zone||(p[1]==='C'&&!zone)));
 const W=P._w??=P.prims.filter(p=>p[0]==='wall').map(p=>({b:bb(p),p})),GL=P._g??=P.prims.filter(p=>p[0]==='glass').map(p=>({b:bb(p),p}));
 const solid=(x,y)=>{const o=[];for(const w of W)if(x>w.b[0]-.1&&x<w.b[2]+.1&&y>w.b[1]-.1&&y<w.b[3]+.1&&pip(x,y,w.p[4])&&!w.p.slice(5).some(h=>pip(x,y,h)))o.push([w.p[2],w.p[3]]);return o.sort((a,b)=>a[0]-b[0])};
 const rooms=P.rooms.filter(r=>!zone||r.z===zone),roomAt=(x,y)=>P.rooms.find(r=>x>r.b[0]&&x<r.b[2]&&y>r.b[1]&&y<r.b[3]&&pip(x,y,r.ring));
 const isWet=r=>r&&/Bath|WC/.test(r.labs[0][0]);
 // side of a piece that faces into the room
 const face=([a,b,c,d],pref)=>{const mx=(a+c)/2,my_=(b+d)/2,o=[{ax:'x',at:b,n:-1,s0:a,s1:c,q:[mx,b-32]},{ax:'x',at:d,n:1,s0:a,s1:c,q:[mx,d+32]},{ax:'y',at:a,n:-1,s0:b,s1:d,q:[a-32,my_]},{ax:'y',at:c,n:1,s0:b,s1:d,q:[c+32,my_]}];let B=null;for(const f of o){let s=(f.s1-f.s0)*(pref??1);if(solid(...f.q).length||!roomAt(...f.q))s-=1e4;if(!B||s>B.s)B={...f,s}}return B};
 const fill=(m,[a,b,c,d],z0,z1)=>{if(!full)prism(S.b,m,z0,Math.min(z1,cut-.4),[[a+.6,b+.6,c-.6,b+.6,c-.6,d-.6,a+.6,d-.6]],cut)};
 const lo=(p,q)=>[...p.map((v,i)=>Math.min(v,q[i])),...p.map((v,i)=>Math.max(v,q[i]))];
 const split=(a,b,w)=>{const n=Math.max(1,Math.round((b-a)/w));return Array.from({length:n},(_,i)=>[a+(b-a)*i/n,a+(b-a)*(i+1)/n])};
 // glass shower cabin on the size the plans give: sliding doors, so nothing swings into the room. Its look is illustrative.
 const cabin=([x0,y0,x1,y1],b)=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,top=b+203;
  const sides=[{ax:'y',at:x0,n:1,s0:y0,s1:y1},{ax:'y',at:x1,n:-1,s0:y0,s1:y1},{ax:'x',at:y0,n:1,s0:x0,s1:x1},{ax:'x',at:y1,n:-1,s0:x0,s1:x1}].map(f=>{const s=(f.s0+f.s1)/2,o=f.at-f.n*6;return{...f,shut:solid(...(f.ax==='x'?[s,o]:[o,s])).some(q=>q[0]<=b+100&&q[1]>=b+200)}});
  const open=sides.filter(f=>!f.shut),shut=sides.filter(f=>f.shut);
  // tray with a raised edge, and a drain; its top is over 3 cm, where the baked floor shadow ends
  S.box('san',x0,y0,b,x1,y1,b+3.4,.4);for(const[a,c,d,e]of[[x0,y0,x1,y0+3.6],[x0,y1-3.6,x1,y1],[x0,y0,x0+3.6,y1],[x1-3.6,y0,x1,y1]])S.box('san',a,c,b,d,e,b+5,1,2);
  // the shower itself hangs on a wall between rooms, not on an outside wall; in a recess, on the side away from the room door
  const drs=P.prims.filter(q=>q[0]==='door').map(bb),dist=f=>Math.min(1e6,...drs.map(q=>Math.hypot((q[0]+q[2])/2-(f.ax==='x'?cx:f.at),(q[1]+q[3])/2-(f.ax==='x'?f.at:cy)))),w=shut.filter(f=>f.ax==='y').sort((a,c)=>dist(c)-dist(a))[0]??shut[0];
  if(w){const s=(w.s0+w.s1)/2,q=(a,o,z)=>w.ax==='x'?[a,w.at+w.n*o,z]:[w.at+w.n*o,a,z];
   S.cyl('chrome',...q(s,12).slice(0,2),b+3.4,b+4,5);S.cyl('black',...q(s,12).slice(0,2),b+4,b+4.2,3.4);
   S.tube('black',[q(s-13,5,b+104),q(s+13,5,b+104)],2.1,12);for(const e of[-7,7])S.tube('black',[q(s+e,.8,b+104),q(s+e,5,b+104)],2.6,12);for(const e of[-1,1])S.tube('black',[q(s+e*13,5,b+104),q(s+e*18,5,b+104)],2.7,12);
   if(full){S.tube('black',[q(s,5,b+105),q(s,5,b+206)],1,10);S.tube('black',[q(s,5,b+205),q(s,20,b+206),q(s,36,b+206)],1,10);S.tube('black',[q(s,.8,b+190),q(s,5,b+190)],1.2,8);S.tube('black',[q(s,36,b+206),q(s,36,b+202)],1.2,8);S.cyl('black',...q(s,36).slice(0,2),b+200.6,b+202,11.5,11.5,32);
    S.box('black',...lo(q(s-2,3.5,b+146),q(s+2,8.5,b+151)),.6);S.tube('black',[q(s,8,b+134),q(s,10,b+152),q(s,12,b+160)],1.2,10);S.tube('black',[q(s,11,b+161),q(s,14,b+159.6)],4.6,18);S.tube('black',[q(s,8,b+134),q(s+5,9,b+112),q(s+9,10,b+84),q(s+4,9,b+70),q(s-2,7,b+84),q(s-3,5,b+102)],.7,8)}
   // corner shelf
   const e=shut.find(f=>f!==w&&f.ax!==w.ax);if(e){const X=w.ax==='y'?w.at:e.at,Y=w.ax==='y'?e.at:w.at,i=w.ax==='y'?w.n:e.n,j=w.ax==='y'?e.n:w.n;S.box('white',...lo([X+i*.8,Y+j*.8,b+118],[X+i*17,Y+j*17,b+119.4]),.4)}}
  // glass: one fixed pane and one sliding door on each open side
  const mid=(f,a,c,o,z0,z1)=>{const g=S.g('shower'),d=f.at+f.n*o,p=(s,z)=>f.ax==='x'?[s,d,z]:[d,s,z];z1=Math.min(z1,cut);const[i,j]=(f.ax==='x')===(f.n>0)?[a,c]:[c,a];if(z1>z0)g.q(p(i,z0),p(j,z0),p(j,z1),p(i,z1),f.ax==='x'?[0,-f.n,0]:[-f.n,0,0]);if(!full)S.panel('black',f,a,c,cut-1,cut-.2,o-.5,o+.5,.1)};
  for(const f of open){const near=v=>shut.some(q=>q.ax!==f.ax&&Math.abs(q.at-v)<1),L=f.s1-f.s0,both=near(f.s0)&&near(f.s1),
    // the fixed pane is at the wall; in a recess it is at the side with the shower
    left=both?!!w&&w.at===f.s0:near(f.s0),A=left?f.s0:f.s1,d=left?1:-1,at=k=>A+d*k,bar=(m,k0,k1,z0,z1,o0,o1,r=.3)=>S.panel(m,f,Math.min(at(k0),at(k1)),Math.max(at(k0),at(k1)),z0,z1,o0,o1,r),pane=(k0,k1,o)=>mid(f,Math.min(at(k0),at(k1)),Math.max(at(k0),at(k1)),o,b+6,top-2.6),h=L*.5;
   bar('black',.8,L-(both?.8:0),b+4.8,b+6.4,.4,4);bar('black',.8,L-(both?.8:0),top-3,top,.4,4);
   bar('black',.8,2.6,b+5,top-1,.6,3.8);if(both)bar('black',L-2.6,L-.8,b+5,top-1,.6,3.8);
   pane(2,h+2,1.4);bar('black',h+1.4,h+2.2,b+5.6,top-2.8,1,1.8,.2);
   pane(h-2,L-(both?2:3.2),3);bar('black',h-2.2,h-1.4,b+5.6,top-2.8,2.6,3.4,.2);bar('black',L-(both?3.2:4),L-(both?2.4:3),b+5.6,top-2.8,2.4,3.6,.2);
   // handle
   const k=L-9,o=p=>f.ax==='x'?[at(k),f.at+f.n*p[0],b+p[1]]:[f.at+f.n*p[0],at(k),b+p[1]];S.tube('black',[[-2.4,92],[-2.4,122]].map(o),.8,8);for(const z of[95,119])S.tube('black',[[3,z],[-2.4,z]].map(o),.5,6)}
 };
 const seen=new Set,tops=[];
 for(const p of my){const m=p[0],B=bb(p),[x0,y0,x1,y1]=B,b=base((x0+x1)/2),z0=Math.round(p[2]-b),z1=Math.round(p[3]-b),w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2,key=[m,z0,z1,Math.round(cx/4),Math.round(cy/4)].join();if(seen.has(key))continue;seen.add(key);
  const fixed=['san','water','woodF','darkF','door','entry','stone','cabinet','steel','tile'].includes(m);if(F===fixed)continue;
  if(m==='wood'){
   if(z1===240){const f=face(B),t=2;S.box('lacq',x0,y0,b,x1,y1,b+240,.4);fill('lacq',B,b,b+240);for(const[a,c]of split(f.s0+.5,f.s1-.5,52)){S.panel('lacq',f,a+.25,c-.25,b+7,b+238,0,t,.35)}S.panel('dark',f,f.s0,f.s1,b,b+7,-1,.2,.1);split(f.s0+.5,f.s1-.5,52).forEach(([a,c],i)=>S.pull('black',f,i%2?a+4:c-4,b+90,b+130,t))}
   else if(z0===8&&z1===26){const pl=my.filter(q=>q[0]==='pillow').map(q=>bb(q)).filter(q=>q[0]>x0-10&&q[2]<x1+10&&q[1]>y0-10&&q[3]<y1+10),py=pl.length?(pl[0][1]+pl[0][3])/2:y0,hx=w>h,head=hx?(pl.length&&(pl[0][0]+pl[0][2])/2>cx?1:-1):(py>cy?1:-1);
     for(const a of[x0+6,x1-6])for(const c of[y0+6,y1-6])S.cyl('black',a,c,b,b+9,1.6);S.box('uphol',x0,y0,b+8,x1,y1,b+28,2.5,2);S.box('linen',x0+2,y0+2,b+27,x1-2,y1-2,b+46,5,3);
     const hd=(d0,d1,z,zz,m,r,s,pf,ins=0)=>{const L=hx?[x0,x1]:[y0,y1],A=head>0?L[1]-d1:L[0]+d0,E=head>0?L[1]-d0:L[0]+d1;hx?S.box(m,A,y0+ins,z,E,y1-ins,zz,r,s,pf):S.box(m,x0+ins,A,z,x1-ins,E,zz,r,s,pf)},len=hx?w:h;
     hd(-5,3,b+4,b+104,'uphol',3,3,0,-1);hd(52,len+1.5,b+24,b+54,'linen',7,3,3,-2.5);hd(50,74,b+38,b+56.5,'pillow',5,3,2,-3);hd(len-62,len-22,b+22,b+56.2,'throw',7.5,3,2.6,-3.2);
     for(const q of pl){S.box('pillow',q[0]-3,q[1]-1,b+47,q[2]+3,q[3]+1,b+58,5.4,3,7)}if(pl.length>1){const q=pl;const ax=(q[0][0]+q[0][2]+q[1][0]+q[1][2])/4,ay=(q[0][1]+q[0][3]+q[1][1]+q[1][3])/4,o=-head*24;hx?S.box('cushA',ax+o-13,ay-24,b+52,ax+o+9,ay+24,b+64,5.5,3,5):S.box('cushA',ax-24,ay+o-11,b+52,ax+24,ay+o+11,b+64,5.5,3,5)}}
   else if(z0===0&&z1===48){if([...tops].some(t=>Math.hypot(t[0]-cx,t[1]-cy)<20))continue;tops.push([cx,cy]);const f=face(B);S.box('oak',x0,y0,b+12,x1,y1,b+48,.9,2);for(const a of[x0+5,x1-5])for(const c of[y0+5,y1-5])S.cyl('black',a,c,b,b+13,1.2);S.panel('oak',f,f.s0+1.5,f.s1-1.5,b+14,b+29.4,-1,.8);S.panel('oak',f,f.s0+1.5,f.s1-1.5,b+30.4,b+45.6,-1,.8);S.pull('black',f,(f.s0+f.s1)/2,b+38,0,.8,0,14);S.pull('black',f,(f.s0+f.s1)/2,b+22,0,.8,0,14);
     S.loft('ceram',cx,cy,[[6,6,b+48],[9,9,b+55],[8,8,b+63],[2,2,b+69],[1,1,b+72]],24);S.loft('shade',cx,cy,[[15,15,b+72],[10.5,10.5,b+92]],28,2,false)}
   else if(z0===72&&z1===76){const L=w>h;S.box('oak',x0,y0,b+72,x1,y1,b+75.5,1.2,2);const nx=x0+9,mx=x1-9;for(const a of[nx,mx])for(const c of[y0+9,y1-9])S.loft('oakV',a,c,[[2,2,b],[3.4,3.4,b+72]],14);S.box('oak',x0+12,y0+12,b+64,x1-12,y1-12,b+72,.6);
     S.loft('ceram2',cx,cy,[[5,5,b+75.5],[9,9,b+82],[8,8,b+92],[4.5,4.5,b+99],[5,5,b+101]],24);S.plant(cx,cy,b+98,34,24,16);const bx=L?cx-w*.27:cx,by=L?cy:cy-h*.27;S.loft('ceram',bx,by,[[6,6,b+75.5],[15,15,b+81],[14.4,14.4,b+81],[5,5,b+77]],26,2,false);for(const[i,j]of[[-4,0],[4,2],[0,-5],[1,4]])S.loft(i>1?'paperB':'cushA',bx+i,by+j,[[.5,.5,b+77.4],[3.2,3.2,b+79],[3.8,3.8,b+81],[2.8,2.8,b+83.6],[.2,.2,b+84.4]],12);
     if(full)for(const k of L?[-.25,.25]:[-.25,.25]){const a=L?cx+w*k:cx,c=L?cy:cy+h*k;S.loft('black',a,c,[[17,17,b+158],[15,15,b+166],[5,5,b+174],[1,1,b+176]],28,2,false);S.loft('glow',a,c,[[.5,.5,b+159],[5,5,b+161],[5,5,b+165],[.5,.5,b+168]],16);S.tube('black',[[a,c,b+175],[a,c,H-1]],.35,6)}}
   else if(z0===72&&z1===75){S.box('oak',x0,y0,b+72,x1,y1,b+75,.7,2);const f=face(B),ch=my.filter(q=>q[0]==='chair').map(bb).find(q=>Math.hypot((q[0]+q[2])/2-cx,(q[1]+q[3])/2-cy)<120),sx=ch?Math.sign((ch[0]+ch[2])/2-cx):-1,L=w<h;if(L){S.box('steel',cx-sx*12-12,cy-16,b+75,cx-sx*12+12,cy+16,b+76.4,.5);S.box('black',cx-sx*24-.6,cy-16,b+76,cx-sx*24+.6,cy+16,b+97,.4);S.box('screen',cx-sx*23.2-.2,cy-15,b+77.5,cx-sx*23.2+.2,cy+15,b+96,.1);S.box('black',cx-sx*9-6,cy-13.5,b+76.3,cx-sx*9+6,cy+13.5,b+76.7,.1)}
     const ly=y1-14,lx=cx-sx*14;S.cyl('black',lx,ly,b+75,b+76.5,7);S.tube('black',[[lx,ly,b+76],[lx,ly,b+108],[lx+sx*12,ly-4,b+116],[lx+sx*20,ly-6,b+113]],.6,8);S.loft('black',lx+sx*22,ly-7,[[5.5,5.5,b+107],[3,3,b+114],[1,1,b+115]],18,2,false);let q=y0+6;for(const[m,t,k]of[['paperC',2.6,22],['paperA',3.4,24],['paperB',2,20],['cushB',3,23],['paperA',2.2,21]]){S.box(m,cx-sx*20-8,q,b+75,cx-sx*20+8,q+t,b+75+k,.2);q+=t+.15}}
   else if(z0===36&&z1===40){S.loft('oak',cx,cy,[[w/2-2,h/2-2,b+35],[w/2,h/2,b+36],[w/2,h/2,b+39],[w/2-1,h/2-1,b+40]],48);for(let i=0;i<3;i++){const a=i*2.094+.4;S.tube('black',[[cx+Math.cos(a)*w*.38,cy+Math.sin(a)*w*.38,b],[cx+Math.cos(a)*w*.28,cy+Math.sin(a)*w*.28,b+35]],1.1,8)}S.box('paperC',cx-18,cy-14,b+40,cx+6,cy+4,b+42.6,.3);S.box('paperA',cx-16,cy-12,b+42.6,cx+5,cy+3,b+45,.3);S.loft('ceram',cx+14,cy+12,[[3,3,b+40],[4.2,4.2,b+42],[4,4,b+49],[3.6,3.6,b+49],[3.4,3.4,b+42]],18,2,false)}
   else if(z0===15&&z1===45){const f=face(B);S.box('walnut',x0,y0,b+14,x1,y1,b+45,.9,2);for(const[a,c]of split(f.s0+1,f.s1-1,62))S.panel('walnut',f,a+.3,c-.3,b+16,b+43,-1,.8);for(const[a,c]of split(f.s0+1,f.s1-1,62))S.pull('black',f,(a+c)/2,b+38,0,.8,0,14);for(const a of[x0+6,x1-6])for(const c of[y0+6,y1-6])S.cyl('black',a,c,b,b+15,1.3);const L=w>h;L?S.loft('ceram2',x0+22,cy,[[5,5,b+45],[8,8,b+53],[4,4,b+63],[4.6,4.6,b+65]],22):S.loft('ceram2',cx,y0+22,[[5,5,b+45],[8,8,b+53],[4,4,b+63],[4.6,4.6,b+65]],22);S.plant(L?x0+22:cx,L?cy:y0+22,b+62,38,22,14)}
   else if(z0===0&&z1===72)continue;
   else prism(S.b,'oak',p[2],p[3],p.slice(4),cut);
  }
  else if(m==='dark'){if(z0===55){const f=face(B);if(!P.prims.some(q=>q[0]==='wood'&&Math.round(q[2]-b)===15&&(([a,c,d,e])=>cx>a-30&&cx<d+30&&cy>c-30&&cy<e+30)(bb(q)))){S.box('black',cx-24,cy-24,b,cx+24,cy+24,b+1.6,.6);S.cyl('black',cx,cy,b+1,b+60,2)}S.box('black',x0,y0+(h>w?0:0),b+52,x1,y1,b+116,.8);S.panel('screen',f,f.s0+.7,f.s1-.7,b+53,b+115.3,-1,.15,.1);S.panel('black',f,(f.s0+f.s1)/2-16,(f.s0+f.s1)/2+16,b+45,b+53,-2.4,-1.2,.4);S.panel('black',f,(f.s0+f.s1)/2-26,(f.s0+f.s1)/2+26,b+45,b+46.2,-8,6,.4)}else if(z0===0&&z1===72)S.box('black',x0,y0,b,x1,y1,b+72,.5);else prism(S.b,'dark',p[2],p[3],p.slice(4),cut)}
  else if(m==='chair'){
   const isD=z0===42;if(z0===47)continue;if(isD){const bk=my.filter(q=>q[0]==='chair'&&Math.round(q[2]-b)===47).map(bb).sort((a,c)=>Math.hypot((a[0]+a[2])/2-cx,(a[1]+a[3])/2-cy)-Math.hypot((c[0]+c[2])/2-cx,(c[1]+c[3])/2-cy))[0]||[x0,y0,x0+5,y1],bx=(bk[0]+bk[2])/2-cx,by=(bk[1]+bk[3])/2-cy,sx=Math.abs(bx)>Math.abs(by)?Math.sign(bx):0,sy=sx?0:Math.sign(by)||1;
     let a0=x0,a1=x1,c0=y0,c1=y1;if(sx){const need=42-w;if(need>0)sx>0?a0-=need:a1+=need}else{const need=42-h;if(need>0)sy>0?c0-=need:c1+=need}const mx=(a0+a1)/2,mY=(c0+c1)/2;S.box('seat',a0,c0,b+43,a1,c1,b+48,2.3,3,1.4);
     for(const i of[-1,1])for(const j of[-1,1]){const px=mx+i*((a1-a0)/2-3),py=mY+j*((c1-c0)/2-3),back=sx?i===sx:j===sy;S.tube('oakV',[[px+i*1.6,py+j*1.6,b],[px,py,b+44]],1.5,10);if(back)S.tube('oakV',[[px,py,b+44],[px+sx*2,py+sy*2,b+66],[px+sx*5,py+sy*5,b+84]],1.4,10)}
     const ex=sx?a1*(sx>0)+a0*(sx<0)+sx*2:mx,ey=sx?mY:c1*(sy>0)+c0*(sy<0)+sy*2,hw=(sx?c1-c0:a1-a0)/2-1;const t0=1.1;for(const s of[-1,1])S.sheet('oakD',(u,v)=>{const q=(u*2-1)*hw*s,cv=5*(1-(u*2-1)**2),z=b+68+v*15,ln=(v-.5)*3+cv*.55+s*t0;return sx?[ex-sx*0+sx*ln*1,ey+q*(sx>0?-1:1)*-1,z]:[ex+q,ey+sy*ln,z]},10,2)}
   else{const dk=my.filter(q=>q[0]==='wood'&&Math.round(q[2]-b)===72&&Math.round(q[3]-b)===75).map(bb).sort((a,c)=>Math.hypot((a[0]+a[2])/2-cx,(a[1]+a[3])/2-cy)-Math.hypot((c[0]+c[2])/2-cx,(c[1]+c[3])/2-cy))[0],dx=dk?cx-(dk[0]+dk[2])/2:-1,dy=dk?cy-(dk[1]+dk[3])/2:0,X=dk?Math.abs(cx-Math.min(Math.max(cx,dk[0]),dk[2]))>=Math.abs(cy-Math.min(Math.max(cy,dk[1]),dk[3])):true,sx=X?Math.sign(dx):0,sy=X?0:Math.sign(dy);
     S.box('seat',cx-23,cy-23,b+42,cx+23,cy+23,b+50,3.6,3,1.6);S.cyl('chrome',cx,cy,b+12,b+42,2.4);for(let i=0;i<5;i++){const a=i*1.2566;S.tube('black',[[cx,cy,b+12],[cx+Math.cos(a)*14,cy+Math.sin(a)*14,b+10],[cx+Math.cos(a)*27,cy+Math.sin(a)*27,b+7]],1.5,8);S.loft('black',cx+Math.cos(a)*28,cy+Math.sin(a)*28,[[.5,.5,b],[2.6,2.6,b+1.4],[2.6,2.6,b+4],[.6,.6,b+5.6]],12)}
     S.tube('black',[[cx+sx*18,cy+sy*18,b+42],[cx+sx*27,cy+sy*27,b+46],[cx+sx*27,cy+sy*27,b+62]],1.4,8);sx?S.box('seat',cx+sx*25-2.6,cy-21,b+56,cx+sx*25+2.6,cy+21,b+98,2.5,3):S.box('seat',cx-21,cy+sy*25-2.6,b+56,cx+21,cy+sy*25+2.6,b+98,2.5,3)}}
  else if(m==='rug'){S.box('rug',x0,y0,b,x1,y1,b+1.3,.5)}
  else if(m==='sofaseat'){S.box('sofa',x0-.2,y0-.2,b+8,x1+.2,y1+.2,b+28,2,2);S.box('sofaseat',x0+.3,y0+.3,b+27,x1-.3,y1-.3,b+44,5,3,3.5);for(const a of[x0+6,x1-6])for(const c of[y0+6,y1-6])S.cyl('black',a,c,b,b+9,1.6)}
  else if(m==='sofa'){const th=Math.min(w,h),near=my.filter(q=>q[0]==='sofaseat').map(bb),back=near.some(q=>w>h?(Math.min(x1,q[2])-Math.max(x0,q[0])>w*.5&&Math.min(Math.abs(q[1]-y1),Math.abs(q[3]-y0))<8):(Math.min(y1,q[3])-Math.max(y0,q[1])>h*.5&&Math.min(Math.abs(q[0]-x1),Math.abs(q[2]-x0))<8));
    const arm=!back||(th<12);S.box('sofa',x0,y0,b+8,x1,y1,b+(arm?60:72),Math.min(5,th/2-.2),3);
    if(!arm){const q=near.filter(q=>w>h?Math.abs((q[0]+q[2])/2-cx)<w*.6:Math.abs((q[1]+q[3])/2-cy)<h*.6).sort((a,c)=>Math.hypot((a[0]+a[2])/2-cx,(a[1]+a[3])/2-cy)-Math.hypot((c[0]+c[2])/2-cx,(c[1]+c[3])/2-cy))[0];if(q){const ux=w>h?0:Math.sign((q[0]+q[2])/2-cx),uy=w>h?Math.sign((q[1]+q[3])/2-cy):0;const A=[ux>0?x1-3:ux<0?x0-13:x0+1,uy>0?y1-3:uy<0?y0-13:y0+1,ux>0?x1+13:ux<0?x0+3:x1-1,uy>0?y1+13:uy<0?y0+3:y1-1];S.box('sofaseat',A[0],A[1],b+43,A[2],A[3],b+80,7,3);
      const k=(Math.round(cx/50)+Math.round(cy/50))%3;if(k<2){const X=(A[0]+A[2])/2+ux*11,Y=(A[1]+A[3])/2+uy*11,mm=k?'cushA':'cushB';ux?S.box(mm,X-5.5,Y-20,b+47,X+5.5,Y+20,b+84,5.4,3):S.box(mm,X-20,Y-5.5,b+47,X+20,Y+5.5,b+84,5.4,3)}}}}
  else if(m==='linen'||m==='pillow'||m==='water')continue;
  // ---- fixed pieces
  else if(m==='san'){
   if(z1===40&&z0===0){const L=h>w;const a=w/2,c=h/2;S.loft('san',cx,cy,[[a*.62,c*.66,b],[a*.6,c*.66,b+14],[a*.86,c*.9,b+30],[a,c,b+37],[a,c,b+39]],32,2.3);S.loft('white',cx,cy,[[a*1.0,c*1.0,b+39.4],[a*1.03,c*1.02,b+40.4],[a*1.02,c*1.01,b+42],[a*.9,c*.92,b+43.2],[a*.3,c*.3,b+43.6]],32,2.3)}
   else if(z1===38)S.box('san',x0,y0,b,x1,y1,b+38,2,2);
   else if(z1===78){S.box('san',x0,y0,b+38,x1,y1,b+80,2.2,3);S.cyl('chrome',cx,cy,b+80,b+80.8,2.4)}
   else if(z0===80&&z1===86){const f=face(B),L=w>h;S.box('white',x0,y0,b+80,x1,y1,b+84,.8,2);const rx=L?Math.min(22,w/2-6):Math.min(16,w/2-4),ry=L?Math.min(16,h/2-4):Math.min(22,h/2-6);S.loft('san',cx,cy,[[rx*.7,ry*.7,b+84],[rx*.96,ry*.96,b+90],[rx,ry,b+95],[rx*.95,ry*.95,b+95.2],[rx*.85,ry*.85,b+90],[rx*.5,ry*.5,b+86.4],[.2,.2,b+86]],36,2.4,false);S.cyl('chrome',cx,cy,b+86,b+86.7,2);
     const back=f.ax==='x'?[cx,f.n>0?y0+5:y1-5]:[f.n>0?x0+5:x1-5,cy],u=f.ax==='x'?[0,f.n]:[f.n,0];S.cyl('chrome',back[0],back[1],b+84,b+106,1.5);S.tube('chrome',[[back[0],back[1],b+104],[back[0]+u[0]*8,back[1]+u[1]*8,b+105.5],[back[0]+u[0]*14,back[1]+u[1]*14,b+101]],1,10);S.tube('chrome',[[back[0],back[1],b+106],[back[0]-u[0]*0,back[1],b+109],[back[0]+u[0]*5,back[1]+u[1]*5,b+111]],.6,8);
     // mirror on the wall behind, where that wall has no window
     const wl={ax:f.ax,at:f.n>0?(f.ax==='x'?y0:x0):(f.ax==='x'?y1:x1),n:f.n},ch=f.ax==='x'?[cx,wl.at-f.n*4]:[wl.at-f.n*4,cy],sl=solid(...ch);if(sl.some(q=>q[0]<=1&&q[1]>200)){const hw=Math.min(34,(f.s1-f.s0)/2-3),c=f.ax==='x'?cx:cy;S.panel('black',wl,c-hw-1,c+hw+1,b+114,b+196,.3,2.2,.3);S.panel('mirror',wl,c-hw,c+hw,b+115,b+195,1.6,2.4,.1);S.panel('glow',wl,c-hw,c+hw,b+199,b+201.4,.3,5,.5)}}
   else if(z1===54){const L=h>w;const t=7;S.box('san',x0,y0,b,x1,y0+t,b+54,2,2);S.box('san',x0,y1-t,b,x1,y1,b+54,2,2);S.box('san',x0,y0,b,x0+t,y1,b+54,2,2);S.box('san',x1-t,y0,b,x1,y1,b+54,2,2);S.sheet('sanD',(u,v)=>{const X=u*2-1,Y=v*2-1,k=1-(1-X**6)*(1-Y**8);return[cx+X*(w/2-t+1),cy+Y*(h/2-t+1),b+14+38*Math.min(1,k)]},18,22);S.cyl('chrome',L?cx:x0+30,L?y0+30:cy,b+14.2,b+15,2.6);
     const e=L?[cx,y0+3]:[x0+3,cy],u=L?[0,1]:[1,0];S.tube('chrome',[[e[0],e[1],b+54],[e[0],e[1],b+66],[e[0]+u[0]*9,e[1]+u[1]*9,b+68],[e[0]+u[0]*14,e[1]+u[1]*14,b+63]],1.3,10);for(const s of[-9,9])S.cyl('chrome',e[0]+u[1]*s,e[1]+u[0]*s,b+54,b+60,2)}
   else if(z1===85){const f=face(B),c=(f.s0+f.s1)/2,mz=b+42;S.box('white',x0,y0,b+1,x1,y1,b+85,1.4,2);S.panel('steel',f,f.s0+3,f.s1-3,b+73,b+82,-.5,.3,.2);S.panel('black',f,c+4,c+16,b+75,b+80,-.5,.5,.2);
     const n=32,q=(a,r,o)=>f.ax==='x'?[c+Math.cos(a)*r,f.at+f.n*o,mz+Math.sin(a)*r]:[f.at+f.n*o,c+Math.cos(a)*r,mz+Math.sin(a)*r];S.sheet('steelD',(u,v)=>q(u*6.28319,18+v*4.5,.4+Math.sin(v*3.14)*2),n,5);S.sheet('screenD',(u,v)=>q(u*6.28319,v*18,.6+(1-v*v)*1.6),n,5)}
   else if(z0===20&&z1===150){S.loft('white',cx,cy,[[w/2-4,h/2-4,p[2]],[w/2,h/2,p[2]+5],[w/2,h/2,p[3]-5],[w/2-5,h/2-5,p[3]]],32)}
   else S.box('san',x0,y0,p[2],x1,y1,p[3],1.2,2)}
  else if(m==='tile')cabin(B,b);
  else if(m==='woodF'){const f=face(B);S.box('oak',x0,y0,b+38,x1,y1,b+80,.6);S.panel('oak',f,f.s0+.6,f.s1-.6,b+39,b+58.4,-1,1,.3);S.panel('oak',f,f.s0+.6,f.s1-.6,b+59.2,b+79,-1,1,.3)}
  else if(m==='darkF'){S.box('screen',x0,y0,p[2]-.3,x1,y1,p[2]+.8,.3)}
  else if(m==='steel'){
   if(z1===185){const f=face(B);S.box('steel',x0,y0,b+1,x1,y1,b+185,1,2);fill('steel',B,b,b+185);S.panel('steel',f,f.s0+.3,f.s1-.3,b+6,b+64,0,2.2,.8);S.panel('steel',f,f.s0+.3,f.s1-.3,b+65,b+184,0,2.2,.8);S.pull('chrome',f,f.s1-6,b+80,b+130,2.2);S.pull('chrome',f,f.s1-6,b+38,b+60,2.2)}
   else if(z0===91){const f=face(B,0),L=w>h,X0=x0+1,X1=x1-1,Y0=y0+1,Y1=y1-1;S.box('steel',x0,y0,p[2]-.6,x1,y1,p[2]+.3,.2);S.box('sinkD',x0+3,y0+3,p[2]+.2,x1-3,y1-3,p[2]+.5,.1);
     const kr=roomAt(cx,cy),s=[[0,-1],[0,1],[-1,0],[1,0]].map(([i,j])=>({i,j,d:solid(cx+i*(w/2+18),cy+j*(h/2+18)).length})).find(q=>q.d)||{i:0,j:1},fx=cx+s.i*(w/2+4),fy=cy+s.j*(h/2+4);S.cyl('chrome',fx,fy,p[2],p[2]+3,2.6);S.tube('chrome',[[fx,fy,p[2]+2],[fx,fy,p[2]+28],[fx-s.i*7,fy-s.j*7,p[2]+36],[fx-s.i*16,fy-s.j*16,p[2]+34],[fx-s.i*18,fy-s.j*18,p[2]+24]],1.25,10);S.tube('chrome',[[fx,fy,p[2]+8],[fx+s.j*7,fy+s.i*7,p[2]+11]],.8,8)}
   else if(z0===93){S.loft('black',cx,cy,[[w/2,h/2,p[2]-1.2],[w/2,h/2,p[2]-1],[w/2-.7,h/2-.7,p[2]-1]],24);}
   else prism(S.b,'steel',p[2],p[3],p.slice(4),cut)}
  else if(m==='stone'){prism(S.b,'stone',p[2]-.5,p[3],p.slice(4),cut)}
  else if(m==='cabinet'){prism(S.b,'cabinet',p[2],p[3]-.5,p.slice(4),cut);const g=p[4],hob=P.prims.filter(q=>q[0]==='darkF').map(bb);let ar=0;for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length;ar+=g[i]*g[j+1]-g[j]*g[i+1]}
    for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,ax=Math.abs(g[i+1]-g[j+1])<.5?'x':Math.abs(g[i]-g[j])<.5?'y':0;if(!ax)continue;const s0=Math.min(ax==='x'?g[i]:g[i+1],ax==='x'?g[j]:g[j+1]),s1=Math.max(ax==='x'?g[i]:g[i+1],ax==='x'?g[j]:g[j+1]);if(s1-s0<12)continue;const at=ax==='x'?g[i+1]:g[i];let n=ax==='x'?-(g[j]-g[i]):(g[j+1]-g[i+1]);n=Math.sign(n)*Math.sign(ar);const f={ax,at,n,s0,s1},mid=(s0+s1)/2,q=ax==='x'?[mid,at+n*8]:[at+n*8,mid];
     if(solid(...q).length){ // against the wall: upstand
      if(q&&P.prims.some(k=>k[0]==='stone'))S.panel('stone',f,s0,s1,b+91,b+101,-1.6,.6,.2);continue}
     if(!roomAt(...q))continue;const ap=P.prims.some(k=>k[0]==='steel'&&Math.round(k[3]-b)===185&&(([a,c,d,e])=>q[0]>a-3&&q[0]<d+3&&q[1]>c-3&&q[1]<e+3)(bb(k)));if(ap)continue;
     let ov=null;for(const k of hob){const c=ax==='x'?(k[0]+k[2])/2:(k[1]+k[3])/2,o=ax==='x'?(k[1]+k[3])/2:(k[0]+k[2])/2;if(c>s0+28&&c<s1-28&&Math.abs(o-at)<65)ov=c}
     const parts=ov?[[s0,ov-30],[ov-30,ov+30,1],[ov+30,s1]]:[[s0,s1]];for(const[a,c,o]of parts){if(c-a<8)continue;if(o){S.panel('black',f,a+.2,c-.2,b+10,b+87,-1,.9,.3);S.panel('screen',f,a+3,c-3,b+22,b+66,-.5,1.3,.3);S.panel('steel',f,a+1,c-1,b+74,b+86,-.5,1.3,.3);S.pull('chrome',f,ov,b+70,0,1,0,46)}else for(const[u,v]of split(a,c,56)){if((v-u)>30&&u===a&&s1-s0>120){for(const[k,l]of[[10,34],[34.6,60],[60.6,87]])S.panel('front',f,u+.2,v-.2,b+k,b+l,-1,1,.25),S.pull('black',f,(u+v)/2,b+l-4,0,1,0,16)}else{S.panel('front',f,u+.2,v-.2,b+10,b+87,-1,1,.25);S.pull('black',f,v-5,b+66,b+82,1)}}}}}
  else if(m==='door'||m==='entry'){const f={ax:w>h?'x':'y'},A=f.ax==='x'?[x0,x1]:[y0,y1],mid=f.ax==='x'?cy:cx,op=W.filter(q=>q.p[2]>=b+195&&q.p[2]<=b+250).sort((a,c)=>{const D=q=>Math.min(Math.hypot((q.b[0]+q.b[2])/2-(f.ax==='x'?A[0]:cx),(q.b[1]+q.b[3])/2-(f.ax==='x'?cy:A[0])),Math.hypot((q.b[0]+q.b[2])/2-(f.ax==='x'?A[1]:cx),(q.b[1]+q.b[3])/2-(f.ax==='x'?cy:A[1])));return D(a)-D(c)})[0];const t=m==='entry'?2.6:2;f.ax==='x'?S.box(m,x0,mid-t,b+1,x1,mid+t,p[3],.4):S.box(m,mid-t,y0,b+1,mid+t,y1,p[3],.4);fill(m,B,b+1,p[3]);
    let hi=1;if(op){const ox=(op.b[0]+op.b[2])/2,oy=(op.b[1]+op.b[3])/2,o=f.ax==='x'?ox:oy;hi=Math.abs(A[0]-o)>Math.abs(A[1]-o)?0:1;const inside=f.ax==='x'?Math.abs(oy-mid)<16&&ox>x0&&ox<x1:Math.abs(ox-mid)<16&&oy>y0&&oy<y1;if(inside)hi=1}const e=hi?A[1]-6.5:A[0]+6.5,d=hi?-1:1;
    for(const s of[-1,1]){const k=(q,o,z)=>f.ax==='x'?[q,mid+s*o,z]:[mid+s*o,q,z];S.tube('black',[k(e,t,b+101),k(e,t+4.6,b+101),k(e+d*2,t+5,b+101),k(e+d*12,t+5,b+101)],.8,8);const g2={ax:f.ax,at:mid+s*t,n:s};S.panel('black',g2,e-2.4,e+2.4,b+92,b+110,-.2,.5,.2);if(m==='door'){for(const z of[b+60,b+140])S.panel('groove',g2,A[0]+4,A[1]-4,z,z+.5,-.2,.06,.02)}}}
 }
 // ---- trims, wall tiles, lights: built from the walls around each room
 const spots=[];
 for(const r of rooms){const g=r.ring,wet=isWet(r),lab=r.labs[0][0],mx=(r.b[0]+r.b[2])/2,b=base(mx);if(r.out)continue;
  for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,ax=Math.abs(g[i+1]-g[j+1])<.6?'x':Math.abs(g[i]-g[j])<.6?'y':0;if(!ax)continue;const s0=Math.min(ax==='x'?g[i]:g[i+1],ax==='x'?g[j]:g[j+1]),s1=Math.max(ax==='x'?g[i]:g[i+1],ax==='x'?g[j]:g[j+1]);if(s1-s0<3)continue;let at=ax==='x'?g[i+1]:g[i];const mid=(s0+s1)/2,ins=o=>ax==='x'?pip(mid,at+o,g):pip(at+o,mid,g),n=ins(1.5)?1:-1,cut_=new Set([s0,s1]);
   for(const w of W){const q=w.p.slice(4);for(const k of q)for(let a=0;a<k.length;a+=2){const s=ax==='x'?k[a]:k[a+1],o=ax==='x'?k[a+1]:k[a];if(s>s0+.5&&s<s1-.5&&Math.abs(o-at)<45)cut_.add(Math.round(s*10)/10)}}
   const cs=[...cut_].sort((a,c)=>a-c),runs=[];for(let a=0;a<cs.length-1;a++){if(cs[a+1]-cs[a]<.6)continue;const m=(cs[a]+cs[a+1])/2,s=(ax==='x'?solid(m,at-n*4):solid(at-n*4,m)),k=JSON.stringify(s),l=runs[runs.length-1];if(l&&l.k===k&&Math.abs(l.s1-cs[a])<.7)l.s1=cs[a+1];else runs.push({s0:cs[a],s1:cs[a+1],s,k})}
   const f={ax,at,n};for(const q of runs){for(const[z0,z1]of q.s){if(!F&&wet){const a=Math.max(z0,b),c=Math.min(z1,b+225,cut);if(c-a>2)S.panel('wtile',f,q.s0,q.s1,a,c,-.2,.8,.1)}if(!F&&!wet&&z0<=b+1&&z1>b+20)S.panel('trim',f,q.s0,q.s1,b,b+8,-.2,1.3,.35)}
    if(q.s.some(([z0,z1])=>z0<=b+1&&z1>b+220)&&q.s1-q.s0>90)spots.push({r,f,s0:q.s0,s1:q.s1,b})}}}
 if(!F){for(const w of W){const z=w.p[2];if(w.p[1]==='C'||(zone&&w.p[1]!==zone))continue;const[x0,y0,x1,y1]=w.b,b=base((x0+x1)/2);if(z<b+198||z>b+250||z>H-10)continue;const X=x1-x0>y1-y0;if((X?y1-y0:x1-x0)>30)continue;const L=X?[x0,x1]:[y0,y1],D=X?[y0,y1]:[x0,x1],top=Math.min(z,cut);
   const bx=(m,a,c,d,e,z0,z1,r)=>{if(z1-z0<1)return;X?S.box(m,a,d,z0,c,e,z1,r):S.box(m,d,a,z0,e,c,z1,r)};for(const[a,c]of[[L[0]-6,L[0]+2],[L[1]-2,L[1]+6]])bx('trim',a,c,D[0]-1.2,D[1]+1.2,b,Math.min(top+6,cut),.4);if(full)bx('trim',L[0]+1,L[1]-1,D[0]-1.2,D[1]+1.2,z-2,z+6,.4)}
  if(full&&lights)for(const[x,y,z]of lights){if(zone&&z!==zone)continue;S.loft('trim',x,y,[[5.6,5.6,H-.1],[5.6,5.6,H-1],[4.2,4.2,H-1.2],[4,4,H-.3]],20,2,false);S.b.glow??=new Buf;const g=S.g('glow'),n=16;for(let i=0;i<n;i++){const a=i/n*6.28319,c=(i+1)/n*6.28319;for(const v of[[x,y],[x+Math.cos(c)*4.2,y+Math.sin(c)*4.2],[x+Math.cos(a)*4.2,y+Math.sin(a)*4.2]])g.v(v[0],v[1],H-.5,0,0,-1)}}}
 else{ // things that are not in the plans: pictures, curtains, plants, balcony sets, towels
  const tall=my.filter(p=>p[0]==='wood'||p[0]==='steel').filter(p=>p[3]>90+base(bb(p)[0])).map(bb),used=new Set;
  for(const q of spots.sort((a,c)=>(c.s1-c.s0)-(a.s1-a.s0))){if(isWet(q.r)||/Hall|Utility|Closet/.test(q.r.labs[0][0])||used.has(q.r)&&q.r.a<30||(used.has(q.r)&&[...used].filter(x=>x===q.r).length))continue;let done=false;for(const k of[.5,.35,.65,.22,.78]){const c=q.s0+(q.s1-q.s0)*k,p=q.f.ax==='x'?[c,q.f.at+q.f.n*20]:[q.f.at+q.f.n*20,c];if(c-46<q.s0||c+46>q.s1)continue;if([...tall,...P.prims.filter(p=>['steel','cabinet','dark'].includes(p[0])).map(bb)].some(t=>p[0]>t[0]-55&&p[0]<t[2]+55&&p[1]>t[1]-55&&p[1]<t[3]+55))continue;if(!full&&cut<200)break;
     const L=q.b+118,big=q.r.a>20;const w=big?40:27,h=big?56:66;S.panel('black',q.f,c-w-1.4,c+w+1.4,L-1.4,L+h+1.4,.2,2.6,.3);S.panel('paperA',q.f,c-w,c+w,L,L+h,1,2.9,.1);const o=(m,a,b0,d,e)=>S.panel(m,q.f,c+a*w,c+d*w,L+b0*h,L+e*h,2,3,.05);o('paperC',-.72,.14,-.1,.46);o('paperB',-.1,.3,.62,.78);o('cushB',-.5,.52,.1,.86);done=true;break}if(done)used.add(q.r)}
  for(const r of rooms){const[x0,y0,x1,y1]=r.b,cx=(x0+x1)/2,cy=(y0+y1)/2,b=base(cx);
   if(r.out){if(x1-x0<320&&y1-y0>400){const w=cx,ty=y0+190;S.loft('oak',w,ty,[[33,33,b+68],[34,34,b+69],[34,34,b+70.6],[33,33,b+71.4]],36);S.cyl('black',w,ty,b+2,b+68,2.4);S.loft('black',w,ty,[[22,22,b],[22,22,b+1.4],[3,3,b+3]],28);for(const s of[-1,1]){const y=ty+s*64;S.box('cushC',w-22,y-22,b+40,w+22,y+22,b+46,2.8,3,1.4);for(const a of[-20,20])for(const c of[-19,19])S.tube('black',[[w+a*1.05,y+c*1.05,b],[w+a,y+c,b+41]],1,8);const Y=y+s*21;for(const z of[56,64,72,80])S.tube('black',[[w-20,Y,b+z-1],[w,Y+s*4,b+z],[w+20,Y,b+z-1]],.7,6);for(const a of[-20,20])S.tube('black',[[w+a,Y-s*2,b+41],[w+a,Y,b+82]],1,8)}
      S.loft('ceram',w,ty,[[3,3,b+71],[4.4,4.4,b+74],[4,4,b+80],[3.4,3.4,b+80]],16,2,false);S.plant(w,y1-70,b,115,48,34,'ceram')}else S.plant(x1-60,y1-55,b,105,42,30,'ceram');continue}
   if(r.labs.some(l=>/Living/.test(l[0]))){for(const{p,b:g}of GL){if(p[1]!==r.z||p[2]>b+20||p[3]<200)continue;const ver=g[2]-g[0]<g[3]-g[1],s0=ver?g[1]:g[0],s1=ver?g[3]:g[2],at=(ver?g[0]+g[2]:g[1]+g[3])/2,inn=(ver?(roomAt(at-30,(s0+s1)/2)===r?-1:1):(roomAt((s0+s1)/2,at-30)===r?-1:1)),top=Math.min(H-6,b+250);
      const a=at+inn*21;S.tube('black',ver?[[a,s0-22,top],[a,s1+22,top]]:[[s0-22,a,top],[s1+22,a,top]],1.1,8);for(const e of[0,1]){const f0=e?s1+18:s0-18,d=e?-1:1;S.sheet('curtain',(u,v)=>{const s=f0+d*u*58,o=a+Math.sin(u*44)*(3.4+v*-.8)+Math.sin(u*13)*1.1,z=b+2+v*(top-b-3);return ver?[o,s,z]:[s,o,z]},84,3)}}
     const pc=[[x0+45,y0+45],[x1-45,y0+45],[x1-45,y1-45],[x0+45,y1-45]].find(([x,y])=>[[0,0],[-40,0],[40,0],[0,40],[0,-40]].every(([i,j])=>pip(x+i,y+j,r.ring)&&!P.prims.some(p=>p[3]>b+10&&p[2]<b+100&&p[0]!=='glass'&&(([a,c,d,e])=>x+i>a-4&&x+i<d+4&&y+j>c-4&&y+j<e+4)(bb(p)))));if(pc)S.plant(pc[0],pc[1],b,140,48,40,'ceram')}
   if(isWet(r)){const q=spots.find(s=>s.r===r&&s.s1-s.s0>60);if(q){for(const k of[.25,.75,.5]){const c=q.s0+(q.s1-q.s0)*k,p=q.f.ax==='x'?[c,q.f.at+q.f.n*14]:[q.f.at+q.f.n*14,c];if(P.prims.some(t=>['san','woodF','tile','door'].includes(t[0])&&t[3]>b+3&&(([a,d,e,g])=>p[0]>a-34&&p[0]<e+34&&p[1]>d-34&&p[1]<g+34)(bb(t))))continue;S.pull('chrome',q.f,c,b+120,0,3,0,56);S.panel('towel',q.f,c-20,c+20,b+72,b+122,4.4,6.8,1.1);break}}}}}
 return S.b}
// ---------- baked light
export const GI={on:{value:0},a:{value:null},b:{value:null},ao:{value:null},o:{value:new T.Vector4},s:{value:new T.Vector3(1,1,1)},k:{value:new T.Vector4(1,0,0,0)}};
const cell=.15,ORG=[-2.2,-.075,.02],store=new Map;
export function loadGI(plan,furn,done){const id=plan+'-'+furn;let q=store.get(id);if(!q){q={};store.set(id,q);const im=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
  q.p=Promise.all([im(`gi/${id}.png`),im(`gi/${id}-ao.png`)]).then(([i,ao])=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height).data,w=i.width,h=55,z=i.height/3/h,n=w*h*z,A=new Uint8Array(n*4),B=new Uint8Array(n*4);
   for(let k=0;k<n;k++){const a=k*4,b=(k+n)*4,e=(k+2*n)*4;A[a]=d[a];A[a+1]=d[a+1];A[a+2]=d[a+2];A[a+3]=d[e];B[a]=d[b];B[a+1]=d[b+1];B[a+2]=d[b+2];B[a+3]=d[e+1]}
   const t=x=>{const k=new T.Data3DTexture(x,w,h,z);k.format=T.RGBAFormat;k.minFilter=k.magFilter=T.LinearFilter;k.unpackAlignment=1;k.needsUpdate=true;return k};const o=new T.Texture(ao);o.flipY=false;o.generateMipmaps=false;o.minFilter=T.LinearFilter;o.needsUpdate=true;Object.assign(q,{a:t(A),b:t(B),ao:o,D:[w,h,z]})}).catch(()=>{store.delete(id)})}
 if(q.a)done(q);else q.p.then(()=>done(q))}
export function useGI(q,ffl,up){GI.a.value=q.a;GI.b.value=q.b;GI.ao.value=q.ao;GI.s.value.set(...q.D);GI.o.value.set(ffl*C,up?1:0,0,0);GI.on.value=1}
// Diffuse light comes from the sky and ground light and from the baked light, reflections only from the pictures of the surroundings.
// three.js adds each of them to the other as well, so both extra parts are taken out again.
export const MAPS=`#if defined(RE_IndirectDiffuse)
vec3 irradiance0=irradiance;
#endif
#if defined(RE_IndirectSpecular)
radiance=vec3(0.);
#endif
#include <lights_fragment_maps>
#if defined(RE_IndirectDiffuse)
irradiance=irradiance0;
#endif`;
export function patch(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{gOn:GI.on,gA:GI.a,gB:GI.b,gAO:GI.ao,gO:GI.o,gS:GI.s,gK:GI.k});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGP;').replace('#include <project_vertex>','#include <project_vertex>\nvGP=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vGP;uniform float gOn;uniform highp sampler3D gA,gB;uniform sampler2D gAO;uniform vec4 gO,gK;uniform vec3 gS;float giK;`).replace('#include <lights_fragment_maps>',`${MAPS}
#if defined(RE_IndirectDiffuse)
giK=0.;
if(gOn>.5){vec3 gp=vec3(vGP.x,-vGP.z,vGP.y-gO.x),wn=transformNormalByInverseViewMatrix(normal,viewMatrix),pn=vec3(wn.x,-wn.z,wn.y),wg=transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix),pg=vec3(wg.x,-wg.z,wg.y);
vec3 q=((gp+pg*.115-vec3(${ORG.join(',')}))/${cell}+.5)/gS,e=min(q,1.-q)*gS;float k=smoothstep(-.4,.6,min(e.x,min(e.y,e.z+.9)));
if(k>0.){vec4 a=texture(gA,q),b=texture(gB,q);a*=a*1.3;vec3 d=b.xyz*2.-1.;float dz=b.w*2.-1.;
 vec3 sk=a.rgb*max(1.+2.*dot(d,pn),.12);float lp=a.a*max(1.+2.*dz*pn.z,.4);
 float fl=gp.z;if(gO.y>.5&&gp.x>25.31)fl-=.35;if(pg.z>.9&&abs(fl)<.03){float ao=texture2D(gAO,vec2((gp.x+2.2)/44.1,(gp.y+.075)/8.01)).r;ao*=ao;sk*=ao;lp*=ao;}
 vec3 E=sk*gK.x+vec3(1.,.80,.58)*lp*gK.y;float l=max(dot(E,vec3(.3,.59,.11)),1e-5);E=mix(vec3(l),E,.6)*pow(l,gK.w-1.);
 irradiance=mix(irradiance,E*gK.z+irradiance*gO.z,k);giK=k;
 #ifdef USE_ENVMAP
 if(gO.w>0.)radiance*=mix(1.,clamp(l*gK.z*gO.w,.0,1.6),k);
 #endif
}}
#endif`).replace('#include <opaque_fragment>','if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=vec3(0.);outgoingLight=min(outgoingLight,vec3(12.));\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'gi'}
