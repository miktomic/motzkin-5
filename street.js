// What the street around the lot looks like, set by hand from photographs of Motzkin Street and Hayun Street.
// Footprints come from the map; storeys, colours, balconies, walls and planting here are read by eye, so they are approximate.
import * as T from './three.module.min.js?v=188';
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
export const HEDGES=[[-455,-2760,-385,-420,30,125],[-470,1180,-400,1420,95,190],[4330,-880,4420,-500,-215,-130],[4330,-2850,4420,-2640,-240,-120],[5600,-1500,5690,-760,-295,-200],[5580,1880,5660,2560,-240,-165]];
// The fenced playground beside the lot, seen in the photographs. The gate, the swings and the football goal are placed by eye.
// ring: the ground inside the fence. gate: the gap in the fence, from y to y. blocks: boxes nobody walks through; posts: x, y, radius.
export const PLAY={ring:[3345,-1180,4470,-1215,4543,-2665,3345,-2725],gate:[-1795,-1685],
 swing:{x:3580,y:[-1610,-1230],h:225,seats:[-1500,-1330]},ladder:[3920,-1326,-1392],chute:[[4010,-1480,160],[4060,-1480,150],[4120,-1479,112],[4180,-1477,72],[4235,-1475,42],[4285,-1472,27],[4320,-1470,24]],goal:[3690,3940,-2640,-2700,135],
 blocks:[[3820,-1580,4020,-1380],[3885,-1395,3955,-1318],[4010,-1512,4330,-1442],[3430,-1625,3730,-1215],[3682,-2715,3948,-2636]],
 posts:[[3920,-1700,146],[3480,-2640,9],[4080,-2660,9],[4125,-2130,9],[3505,-2090,9],[4090,-1710,9],[3560,-1690,9],[4230,-1350,24],[4260,-2380,22],[4250,-1950,18]]};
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
 // Motzkin Street, this side: planters and steps next to the lot, then the fenced playground
 along(rough,4440,-520,4460,-900,36,78);along(rough,4468,-1010,4480,-1180,36,78);for(let i=0;i<5;i++){rough.k=[1,1,1];rough.box([4478,-1005],[0,1],[-1,0],0,100,i*32,i*32+34,-360,-285+i*16)}
 const gx=y=>4485-(y+1200)*75/1480,[g0,g1]=PLAY.gate;along(rough,4485,-1200,gx(g1),g1,34,36);along(rough,gx(g0),g0,4560,-2680,34,36);
 {const g=[.07,.22,.17],F=[[4485,-1200,gx(g1),g1],[gx(g0),g0,4560,-2680],[4560,-2680,3330,-2740],[4485,-1200,3330,-1160],[3330,-1160,3330,-2740]];F.forEach(([a,b,c,d],i)=>{const h=i>1?0:36;posts(a,b,c,d,14,2.4,h+8,h+118,g);rail(a,b,c,d,4,h+114,h+120,g);rail(a,b,c,d,4,h+10,h+15,g)})
  const z=groundZ(3900)+14;const Q=(p,q,k,n=[0,0,1])=>{plain.k=k;plain.q(...p.map(([x,y,h])=>[x,y,z+h]),n);void q};
  Q([[3340,-2730,0],[4545,-2670,0],[4475,-1210,0],[3340,-1170,0]],0,[.32,.47,.22]);
  // shade sails
  const teal=[.12,.42,.46],sand=[.86,.55,.24];Q([[3480,-2640,330],[4080,-2660,300],[4120,-2130,345],[3500,-2080,300]],0,teal);Q([[3520,-2120,310],[4130,-2160,335],[4090,-1720,300],[3560,-1700,340]],0,sand);
  plain.k=[.3,.33,.34];for(const[x,y]of[[3480,-2640],[4080,-2660],[4125,-2130],[3505,-2090],[4090,-1710],[3560,-1690]])plain.box([x,y],[1,0],[0,1],-5,5,-5,5,z,z+345);
  // climbing tower with slides
  const O=[.93,.45,.08],Y=[.95,.72,.12],B=[.06,.2,.68];plain.k=Y;for(const[x,y]of[[-90,-90],[90,-90],[-90,90],[90,90]])plain.box([3920,-1480],[1,0],[0,1],x-6,x+6,y-6,y+6,z,z+470);plain.k=O;for(const h of[150,300])plain.box([3920,-1480],[1,0],[0,1],-92,92,-92,92,z+h,z+h+10,true);for(let h=20;h<450;h+=42){plain.box([3920,-1480],[1,0],[0,1],-92,-86,-80,80,z+h,z+h+26);for(const[c,d]of h>140&&h<260?[[-80,-34],[34,80]]:[[-80,80]])plain.box([3920,-1480],[1,0],[0,1],86,92,c,d,z+h,z+h+26)} // the gap leads to the slide
  for(let h=310;h<440;h+=42)plain.box([3920,-1480],[1,0],[0,1],-80,80,86,92,z+h,z+h+26);
  const pts=[];for(let i=0;i<=46;i++){const u=i/46,a=u*Math.PI*4.2-1.2;pts.push(new T.Vector3((3920+Math.cos(a)*105)*C,(z+320-u*285)*C,-(-1700+Math.sin(a)*105)*C))}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),70,.36,9),std('#1747a8',.32));
  // a square bar between two points
  const bar=(k,p,q,r=2.5)=>{const d=[0,1,2].map(i=>q[i]-p[i]),l=Math.hypot(...d),u=d.map(v=>v/l),a=Math.abs(u[2])>.9?[1,0,0]:[0,0,1],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=v=>{const m=Math.hypot(...v);return v.map(w=>w/m)},e=n(X(u,a)),f=X(u,e),P=(o,i,j)=>o.map((v,c)=>v+(e[c]*i+f[c]*j)*r+(c===2?z:0));plain.k=k;for(const[i,j]of[[1,0],[0,1],[-1,0],[0,-1]])plain.q(P(p,i-j,j+i),P(q,i-j,j+i),P(q,i+j,j-i),P(p,i+j,j-i),e.map((v,c)=>v*i+f[c]*j))};
  // the red slide, an open chute
  {const R=[.77,.09,.08],W=[.6,.06,.05],L=PLAY.chute,N=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]);return[(a[2]-b[2])/l,0,(b[0]-a[0])/l]};for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=N(a,b),P=(p,w,h)=>[p[0],p[1]+w,z+p[2]+h];plain.k=R;plain.q(P(a,-24,0),P(b,-24,0),P(b,24,0),P(a,24,0),n);for(const s of[-1,1]){plain.k=R;plain.q(P(a,s*24,0),P(b,s*24,0),P(b,s*28,18),P(a,s*28,18),[0,-s,.2]);plain.k=W;plain.q(P(a,s*28,18),P(b,s*28,18),P(b,s*31,-3),P(a,s*31,-3),[0,s,0])}}for(const x of[4120,4285])for(const s of[-1,1])bar([.3,.33,.34],[x,-1476+s*20,0],[x,-1476+s*20,x<4200?108:24],2)}
  // the ladder up to it
  {const[x,y0,y1]=PLAY.ladder;for(const s of[-1,1])bar(B,[x+s*24,y0,0],[x+s*24,y1,205],2.2);for(let i=1;i<7;i++){const h=i*24,y=y0+(y1-y0)*h/205;bar(Y,[x-24,y,h],[x+24,y,h],1.5)}}
  // swings: a frame and one free seat; the other seat belongs to the children (playground.js)
  {const{x,y:[a,b],h,seats}=PLAY.swing;bar(B,[x,a,h],[x,b,h],4);for(const y of[a,b]){for(const s of[-1,1])bar(Y,[x,y,h],[x+s*72,y,0],3.5);bar(Y,[x-40,y,98],[x+40,y,98],2)}const y=seats[1];for(const s of[-22,22])bar([.5,.52,.53],[x,y+s,h-3],[x,y+s,52],.8);bar([.12,.13,.14],[x,y-24,50],[x,y+24,50],8)}
  // football goal
  {const[a,b,y,e,h]=PLAY.goal,w=[.93,.93,.92];for(const x of[a,b]){bar(w,[x,y,0],[x,y,h],3);bar(w,[x,y,h],[x,e,0],1.5);bar(w,[x,y,2],[x,e,2],1.5)}bar(w,[a,y,h],[b,y,h],3);bar(w,[a,e,2],[b,e,2],1.5);mesh.k=[.95,.95,.95];mesh.q([a,y,z+h],[b,y,z+h],[b,e,z],[a,e,z],[0,.4,.9],[0,0,(b-a)/40,h/40]);for(const x of[a,b]){const n=[1,0,0];mesh.v(x,y,z,n,0,0);mesh.v(x,e,z,n,1.5,0);mesh.v(x,y,z+h,n,0,3.4)}}
  // two steps up from the pavement at the gate, and its posts
  for(const[x,h]of[[4500,29],[4545,14.5]]){rough.k=[1,1,1];rough.box([x,g0+6],[0,1],[1,0],0,g1-g0-12,0,x===4500?45:36,-360,-300+h)}for(const y of[g0,g1])bar(g,[gx(y),y,-44],[gx(y),y,128],4)}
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
