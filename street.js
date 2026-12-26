// What the street around the lot looks like, set by hand from photographs of Motzkin Street and Hayun Street.
// Footprints come from the map; storeys, colours, balconies, walls and planting here are read by eye, so they are approximate.
import * as T from './three.module.min.js?v=188';
import {FLOOR,GATE,BENCH,HOP,CHUTE,SWING,PITCH,GOAL,fence} from './yard.js?v=203';
const C=.01;
// at: the building's centre in plan cm. fl: storeys with the ground floor. Sides: N is Motzkin Street, S is Hayun Street.
export const KNOWN=[
 {at:[1250,-1240],fl:7,k:'#e3d9c7',st:0,open:1,bands:{sides:'NS',k:'#a2563f'},ac:1},
 {at:[480,1990],fl:5,k:'#cdb893',st:0,open:1,slats:'E',bands:{sides:'S',k:'#c99b7f',part:.5},ac:1},
 {at:[6500,240],fl:6,k:'#e2dab9',st:0,open:1,round:'S',ac:1},
 {at:[7280,2220],fl:8,k:'#f3f1ec',st:2,split:['E','#76777a'],glass:'S'},
 {at:[3060,5250],fl:3,k:'#d2bd98',st:0,hip:'#a98a70',ac:1},
 {at:[6840,5130],fl:3,k:'#d2bd98',st:0,hip:'#a98a70',ac:1},
 {at:[6760,-5000],fl:4,k:'#f1eee6',st:0,ac:1},
 {at:[3970,-6100],fl:4,k:'#cfb78f',st:0,ac:1},
 {at:[1153,-25616],fl:27,k:'#eceeed',st:3}];
export const known=(x,y)=>KNOWN.find(k=>Math.hypot(k.at[0]-x,k.at[1]-y)<330);
export const side=n=>Math.abs(n[0])>Math.abs(n[1])?(n[0]>0?'N':'S'):n[1]>0?'W':'E';
// walls from the map that the hand-placed ones below replace
export const cleared=(x,y)=>x<-150&&x>-700&&y>1000&&y<3000||x<-350&&x>-700&&y>-3100&&y<0||x>4300&&x<4700&&y>-2900&&y<-300||x>5500&&x<5900&&y>850&&y<1900;
// hedges: x0,y0,x1,y1, bottom, top
export const HEDGES=[[-455,-2760,-385,-420,30,125],[-470,1180,-400,1420,95,190],[4330,-880,4420,-500,-215,-130],[4330,-2850,4420,-2700,-240,-120],[5600,-1500,5690,-760,-295,-200],[5580,1880,5660,2560,-240,-165]];
export function dress({Bag,groundZ,parts,inst,add,tree,mat,MAT,std,tx,canvas,rnd,rr}){
 // ---------- stone walls: squared white blocks on Hayun Street, rough stone on Motzkin Street
 const stone=(rough)=>{const[a,g]=canvas(512,256),[b,h]=canvas(512,256);g.fillStyle=rough?'#a89a83':'#bdb5a4';g.fillRect(0,0,512,256);h.fillStyle='#000';h.fillRect(0,0,512,256);
  const cell=(x,y,w,H)=>{const v=rr(.84,1.04),q=rr(0,1),c=rough?[218,200,166]:[232,227,214];g.fillStyle=`rgb(${c[0]*v},${(c[1]-q*6)*v},${(c[2]-q*14)*v})`;h.fillStyle=`rgb(${rr(150,235)},0,0)`;for(const k of[g,h]){k.beginPath();const j=rough?7:2,p=(X,Y)=>[X+rr(-j,j),Y+rr(-j,j)];const P=[p(x+3,y+3),p(x+w-3,y+3),p(x+w-3,y+H-3),p(x+3,y+H-3)];P.forEach((o,i)=>i?k.lineTo(...o):k.moveTo(...o));k.closePath();k.fill()}
   for(let i=0;i<14;i++){g.fillStyle=`rgba(${rnd()<.5?'110,95,70':'255,250,236'},.07)`;g.fillRect(x+rr(4,w-14),y+rr(4,H-10),rr(3,16),rr(2,8))}};
  for(let y=0;y<256;){const H=rough?64:[32,48,32][y/32%3|0]||32,hh=Math.min(H,256-y);for(let x=0;x<512;){let w=rr(rough?42:52,rough?100:140);if(512-x-w<40)w=512-x;cell(x,y,w,hh);x+=w}y+=hh}
  const m=tx(a,1),bm=tx(b);return new T.MeshStandardMaterial({map:m,bumpMap:bm,bumpScale:3,roughness:.95,vertexColors:true,side:T.DoubleSide})};
 const white=new Bag,rough=new Bag,plain=new Bag,mesh=new Bag;
 const along=(b,x0,y0,x1,y1,t,h,{base=70,cap,k=[1,1,1]}={})=>{const l=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(l/300)),s=[(x1-x0)/l,(y1-y0)/l],o=[s[1],-s[0]];for(let i=0;i<n;i++){const a=l*i/n,c=l*(i+1)/n,z=groundZ(x0+s[0]*(a+c)/2),z0=z-base,z1=z+h,P=(u,d,q)=>[x0+s[0]*u+o[0]*d,y0+s[1]*u+o[1]*d,q],U=[a/200,z0/100,c/200,z1/100];b.k=k;
   for(const d of[t/2,-t/2]){const S=Math.sign(d);b.q(P(d>0?a:c,d,z0),P(d>0?c:a,d,z0),P(d>0?c:a,d,z1),P(d>0?a:c,d,z1),[o[0]*S,o[1]*S,0],U)}for(const u of i===0&&n===1?[a,c]:i===0?[a]:i===n-1?[c]:[])b.q(P(u,-t/2,z0),P(u,t/2,z0),P(u,t/2,z1),P(u,-t/2,z1),[s[0]*(u===a?-1:1),s[1]*(u===a?-1:1),0],[0,z0/100,t/200,z1/100]);
   if(cap){plain.k=cap;plain.box([x0,y0],s,o,a-1,c+1,-t/2-3,t/2+3,z1,z1+7)}else b.q(P(a,t/2,z1),P(c,t/2,z1),P(c,-t/2,z1),P(a,-t/2,z1),[0,0,1],[a/200,0,c/200,t/100])}};
 const posts=(x0,y0,x1,y1,gap,w,z0,z1,k)=>{const l=Math.hypot(x1-x0,y1-y0),s=[(x1-x0)/l,(y1-y0)/l],o=[s[1],-s[0]];plain.k=k;for(let a=0;a<=l;a+=gap){const z=groundZ(x0+s[0]*a);plain.box([x0,y0],s,o,a,a+w,-w/2,w/2,z+z0,z+z1)}},
  rail=(x0,y0,x1,y1,w,z0,z1,k)=>{const l=Math.hypot(x1-x0,y1-y0),s=[(x1-x0)/l,(y1-y0)/l],z=groundZ((x0+x1)/2);plain.k=k;plain.box([x0,y0],s,[s[1],-s[0]],0,l,-w/2,w/2,z+z0,z+z1)},
  net=(x0,y0,x1,y1,z0,z1,k)=>{const l=Math.hypot(x1-x0,y1-y0),s=[(x1-x0)/l,(y1-y0)/l],z=groundZ((x0+x1)/2);mesh.k=k;mesh.q([x0,y0,z+z0],[x1,y1,z+z0],[x1,y1,z+z1],[x0,y0,z+z1],[s[1],-s[0],0],[0,0,l/60,(z1-z0)/60])};
 // Hayun Street: a white block wall with a green net fence on the west side, a low wall under a tall hedge on the east side
 along(white,-430,1180,-470,2560,34,105);net(-425,1440,-462,2540,105,235,[.25,.5,.36]);posts(-425,1440,-462,2540,275,6,105,240,[.5,.48,.3]);
 along(white,-425,-420,-425,-2760,32,38);
 for(let i=0;i<5;i++){white.k=[1,1,1];white.box([-400,-405],[0,1],[1,0],0,95,i*32,i*32+34,-60,-14+i*17)}
 // Motzkin Street, across: rough stone with a rusty fence in front of the olive tree
 along(rough,5535,900,5500,1640,34,62);posts(5538,900,5503,1640,9,5,62,150,[.36,.16,.1]);rail(5538,900,5503,1640,4,72,80,[.32,.14,.09]);rail(5538,900,5503,1640,4,132,140,[.32,.14,.09]);net(5545,900,5510,1640,150,250,[.42,.3,.22]);posts(5545,900,5510,1640,240,6,60,260,[.36,.16,.1]);
 // Motzkin Street, this side: planters and steps next to the lot, then the fenced playground (yard.js)
 along(rough,4440,-520,4460,-900,36,78);along(rough,4468,-1010,4480,-1180,36,78);for(let i=0;i<5;i++){rough.k=[1,1,1];rough.box([4478,-1005],[0,1],[-1,0],0,100,i*32,i*32+34,-360,-285+i*16)}
 const g0=[fence(GATE.y1),GATE.y1],g1=[fence(GATE.y0),GATE.y0];along(rough,4485,-1200,...g0,34,36);along(rough,...g1,4560,-2680,34,36);
 {const g=[.07,.22,.17],F=[[4485,-1200,...g0],[...g1,4560,-2680],[4560,-2680,3330,-2740],[4485,-1200,3330,-1160],[3330,-1160,3330,-2740],[...g0,GATE.steps[2]-28,GATE.y1+1]];F.forEach(([a,b,c,d],i)=>{const h=i<2||i>4?36:0;posts(a,b,c,d,14,2.4,h+8,h+118,g);rail(a,b,c,d,4,h+114,h+120,g);rail(a,b,c,d,4,h+10,h+15,g)})
  const z=FLOOR;const Q=(p,q,k,n=[0,0,1])=>{plain.k=k;plain.q(...p.map(([x,y,h])=>[x,y,z+h]),n);void q};
  const sx=GATE.steps[2],e=y=>4475+70*(-1210-y)/1460,G=[.32,.47,.22];Q([[3340,-2730,0],[sx,-2676,0],[sx,-1208,0],[3340,-1170,0]],0,G);Q([[sx,GATE.y1,0],[e(GATE.y1),GATE.y1,0],[4475,-1210,0],[sx,-1208,0]],0,G);Q([[sx,-2676,0],[4545,-2670,0],[e(GATE.y0),GATE.y0,0],[sx,GATE.y0,0]],0,G);
  // three steps up through the gate
  plain.k=[.7,.65,.54];GATE.steps.forEach((x,i)=>plain.box([0,0],[1,0],[0,1],i===2?x-6:GATE.steps[i+1],x,GATE.y0,GATE.y1,-330,i===2?z+1:-300+14.4*(i+1)));plain.box([0,0],[1,0],[0,1],GATE.steps[0],4588,GATE.y0,GATE.y1,-330,-299);for(const[y0,y1]of[[GATE.y0-14,GATE.y0],[GATE.y1,GATE.y1+14]])plain.box([0,0],[1,0],[0,1],sx-10,fence(y0)-16,y0,y1,-330,z+2);
  // a bench on the right of the way in, and a hopscotch court
  {const{x,back,y0,y1,h}=BENCH,B=(a,b,c,d,e,f)=>plain.box([0,0],[1,0],[0,1],a,b,c,d,z+e,z+f,true);plain.k=[.55,.33,.17];for(let i=0;i<4;i++)B(x+i*11,x+i*11+9,y0,y1,h-4,h);for(const q of[60,75])B(back-3,back,y0,y1,q,q+11);
   plain.k=[.13,.15,.16];for(const y of[y0+18,y1-24]){B(x+3,x+8,y,y+6,0,h-4);B(back,back+5,y,y+6,0,88);B(x+3,back+3,y,y+6,h-9,h-4)}}
  {const{x,y,step,n}=HOP,L=(a,b,c,d)=>plain.q([a,b,z+2],[c,b,z+2],[c,d,z+2],[a,d,z+2],[0,0,1]);for(let i=0;i<n;i++){plain.k=[[.93,.8,.3],[.9,.45,.35],[.45,.72,.85]][i%3];const w=i%2?34:17;L(x+i*step+2,y-w,x+i*step+step-2,y+w);if(i%2){plain.k=[.9,.9,.86];plain.q([x+i*step+2,y-1.5,z+2.5],[x+i*step+step-2,y-1.5,z+2.5],[x+i*step+step-2,y+1.5,z+2.5],[x+i*step+2,y+1.5,z+2.5],[0,0,1])}}}
  // football: painted lines and a small goal
  plain.k=[.86,.88,.82];{const[a,b,c,d]=PITCH,L=(x0,y0,x1,y1)=>plain.q([x0,y0,z+2],[x1,y0,z+2],[x1,y1,z+2],[x0,y1,z+2],[0,0,1]);L(a,b,a+5,d);L(c-5,b,c,d);L(a+5,b,c-5,b+5);L(a+5,d-5,c-5,d)}
  {const{x,y0,y1,h,deep:q}=GOAL,N=(a,b,c,d,n)=>mesh.q(a,b,c,d,n,[0,0,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/22,Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/22]);mesh.k=[.95,.95,.93];N([x-q,y0,z],[x-q,y1,z],[x-q*.45,y1,z+h],[x-q*.45,y0,z+h],[1,0,0]);N([x-q*.45,y0,z+h],[x-q*.45,y1,z+h],[x,y1,z+h],[x,y0,z+h],[0,0,1]);for(const y of[y0,y1])N([x-q,y,z],[x,y,z],[x,y,z+h],[x-q*.45,y,z+h],[0,1,0])
  // swings: two pairs of legs, a beam; the seats are in kids.js
  const w=SWING,m=parts(S=>{const t=(...p)=>S.tube('steel',p.map(([a,b,c])=>[a,b,z+c]),3,8),leg=(a,b,c)=>S.tube('blueP',[[a[0],a[1],z],[b[0],b[1],z+c]],4,10);for(const v of[w.y0,w.y1]){leg([w.x-108,v],[w.x,v],w.h);leg([w.x+108,v],[w.x,v],w.h);leg([w.x-58,v],[w.x+58,v],106);S.box('blueP',w.x-58,v-2.5,z+103,w.x+58,v+2.5,z+108)}S.tube('yellow',[[w.x,w.y0-8,z+w.h],[w.x,w.y1+8,z+w.h]],5,12);
   t([x,y0,0],[x,y0,h]);t([x,y1,0],[x,y1,h]);t([x,y0,h],[x,y1,h]);t([x-q,y0,2],[x-q,y1,2]);for(const y of[y0,y1]){t([x,y,2],[x-q,y,2]);t([x-q,y,2],[x-q*.45,y,h]);t([x-q*.45,y,h],[x,y,h])}t([x-q*.45,y0,h],[x-q*.45,y1,h])});inst(m,[{x:0,y:0,z:0}])}
  // shade sails
  const teal=[.12,.42,.46],sand=[.86,.55,.24];Q([[3480,-2640,330],[4080,-2660,300],[4120,-2130,345],[3500,-2080,300]],0,teal);Q([[3520,-2120,310],[4130,-2160,335],[4090,-1720,300],[3560,-1700,340]],0,sand);
  plain.k=[.3,.33,.34];for(const[x,y]of[[3480,-2640],[4080,-2660],[4125,-2130],[3505,-2090],[4090,-1710],[3560,-1690]])plain.box([x,y],[1,0],[0,1],-5,5,-5,5,z,z+345);
  // climbing tower with slides
  const O=[.93,.45,.08],Y=[.95,.72,.12],B=[.06,.2,.68];plain.k=Y;for(const[x,y]of[[-90,-90],[90,-90],[-90,90],[90,90]])plain.box([3920,-1480],[1,0],[0,1],x-6,x+6,y-6,y+6,z,z+470);plain.k=O;for(const h of[150,300])plain.box([3920,-1480],[1,0],[0,1],-92,92,-92,92,z+h,z+h+10,true);for(const[a,b,c,d]of[[-92,-86,-80,80],[86,92,-80,80]])for(let h=20;h<450;h+=42)if(h<146||h>290)plain.box([3920,-1480],[1,0],[0,1],a,b,c,d,z+h,z+h+26);for(let h=310;h<440;h+=42)plain.box([3920,-1480],[1,0],[0,1],-80,80,86,92,z+h,z+h+26);
  const pts=[];for(let i=0;i<=46;i++){const u=i/46,a=u*Math.PI*4.2-1.2;pts.push(new T.Vector3((3920+Math.cos(a)*105)*C,(z+320-u*285)*C,-(-1700+Math.sin(a)*105)*C))}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),70,.36,9),std('#1747a8',.32));
  // an open chute, so whoever comes down it can be seen
  plain.k=[.72,.1,.09];{const c=new T.CatmullRomCurve3(CHUTE.map(([x,h])=>new T.Vector3(x,0,h))),P=c.getPoints(22),R=[[-31,20],[-27,21],[-23,3],[-14,0],[14,0],[23,3],[27,21],[31,20]],V=(p,[a,h])=>[p.x,-1480+a,z+p.z+h];for(let i=0;i<22;i++)for(let k=0;k<7;k++){const n=[R[k][1]-R[k+1][1],R[k+1][0]-R[k][0]],l=Math.hypot(...n);plain.q(V(P[i],R[k]),V(P[i+1],R[k]),V(P[i+1],R[k+1]),V(P[i],R[k+1]),[.35*n[1]/l,n[0]/l,.93*n[1]/l])}
   plain.k=[.3,.33,.34];for(const[x,h]of[[4125,100],[4270,24]])for(const y of[-1507,-1453])plain.box([x,y],[1,0],[0,1],-3,3,-3,3,z,z+h)}}
 // sloped low wall and gate beside the white building across
 along(white,5560,1700,5545,1860,30,55,{cap:[.8,.78,.73]});
 for(const[b,m]of[[white,stone(false)],[rough,stone(true)]])add(b.geo(),m);
 add(plain.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}));
 {const[c,g]=canvas(64,64);g.clearRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();for(const q of[0,32,64]){g.moveTo(q-32,0);g.lineTo(q+32,64);g.moveTo(q+32,0);g.lineTo(q-32,64)}g.stroke();add(mesh.geo(),new T.MeshStandardMaterial({map:tx(c,1),vertexColors:true,transparent:true,opacity:.8,alphaTest:.05,depthWrite:false,side:T.DoubleSide}),false)}
 // ---------- planting seen in the photographs
 const at=(x,y,s,h,S,l)=>({x,y,z:groundZ(x),s,r:rnd()*6.28,c:new T.Color().setHSL(h,S,l)});
 inst(tree(420,.62),[at(5690,1110,1.45,.2,.13,.72),at(5640,1430,1.25,.2,.12,.76),at(5950,2950,1.1,.23,.2,.7)]);                         // olive trees
 inst(tree(240,.85),[at(4230,-1350,1.25,.24,.34,.92),at(4260,-2380,1.15,.24,.32,.9),at(4250,-1950,.9,.25,.3,.86),at(5560,-1900,.95,.25,.28,.8),at(5560,-2600,1.05,.25,.28,.78)]); // playground and across
 inst(tree(150,.7),[at(-640,1560,.72,.23,.4,1),at(-560,-560,.7,.23,.4,1),at(-600,-1750,.78,.23,.38,1),at(-690,2500,.75,.23,.38,1)]);          // young street trees on Hayun Street
 // tall fan palms with a skirt of dry leaves
 const fan=parts(S=>{S.loft('trunk',0,0,[[24,24,-10],[17,17,70],[14,14,780,10,6]],9);for(let ring=0;ring<3;ring++)for(let i=0;i<11;i++){const a=(i+ring*.4)/11*6.283,c=Math.cos(a),s=Math.sin(a),l=[150,160,130][ring],up=[90,30,-45][ring];S.sheet(i%2?'leaf3':'leaf4',(u,v)=>{const w=(v-.5)*140*Math.pow(Math.sin(Math.PI*Math.min(1,u*.86+.02)),.8),d=l*u,k=Math.abs(v-.5);return[10+c*d-s*w,6+s*d+c*w,785+up*u-u*u*46-k*26*u+(Math.round(v*8)%2)*7*u]},6,8)}
  for(let i=0;i<13;i++){const a=i/13*6.283,c=Math.cos(a),s=Math.sin(a);S.sheet('dry',(u,v)=>{const w=(v-.5)*60*(1-u*.5),d=18+Math.sin(u*2.6)*36;return[10+c*d-s*w,6+s*d+c*w,772-u*330-(i%3)*30*u]},5,3)}});
 inst(fan,[[-330,-640,1.02],[5650,1760,.62],[5760,2620,.7]].map(([x,y,s])=>({x,y,z:groundZ(x),s,r:rnd()*6.28})));
 return{mats:[]}}
