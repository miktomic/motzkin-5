// Easter eggs: a few well-known cars, and two film-style cars of our own design, parked among the ordinary ones.
// They are scenery. Each one fits inside the 4.6 x 1.85 m that the routes, door clearances and ranking allow for a parked car (mirrors and bumpers a few cm over),
// so nothing in sim.js or the scores depends on them. All shapes are made here; there are no logos.
import * as THREE from '../three.module.min.js?v=188';
const PI=Math.PI,WHITE=0xf0eee6,DARK=0x121315,CHROME=0xc3c8cb,RED=0x8c0f10,LAMP=0xf3f0df,AMBER=0xe08a1a;
const mirror=f=>[-1,1].flatMap(f);
const at=(g,x,y,z)=>g.translate(x,y,z);
const box=(c,a,b,d,x,y,z,rz=0,ry=0)=>[c,at(new THREE.BoxGeometry(a,b,d).rotateZ(rz).rotateY(ry),x,y,z)];
const ball=(c,a,b,d,x,y,z)=>[c,at(new THREE.SphereGeometry(1,20,12).scale(a,b,d),x,y,z)];
// a disc that faces forwards (x) or sideways (z)
const disc=(c,r,t,x,y,z,face='x')=>[c,at(face=='x'?new THREE.CylinderGeometry(r,r,t,28).rotateZ(PI/2):new THREE.CylinderGeometry(r,r,t,28).rotateX(PI/2),x,y,z)];
// a half ring standing over a wheel, or across the car
const fender=(c,r,tube,x,y,z,sz=1)=>[c,at(new THREE.TorusGeometry(r,tube,12,24,PI).scale(1,1,sz),x,y,z)];
const hoop=(c,r,tube,x,y,sy=1)=>[c,at(new THREE.TorusGeometry(r,tube,10,32,PI).scale(1,sy,1).rotateY(PI/2),x,y,0)];
const lerp=(T,x)=>{let i=1;while(i<T.length-1&&x>T[i][0])i++;const a=T[i-1],b=T[i],u=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*u};
// a painted stripe that follows the hood or the roof
const stripe=(c,T,x0,x1,z,w,up=.03)=>{const n=14,p=[],id=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=lerp(T,x)+up;p.push(x,y,z-w/2,x,y,z+w/2);if(i<n){const a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return[c,g]};
const hub=(c,v,r)=>v.ax.flatMap(x=>mirror(s=>[disc(c,r,.02,x,v.wr,s*(v.tw+.12),'z')]));

const CARS={
 // Ferrari 308 GTB, 1975: 4.23 x 1.72 x 1.12 m
 308:{paint:0xc80d12,L:4.23,W:1.72,H:1.12,bh:.86,wr:.31,ax:[-1.13,1.21],dr:[.5,-.62],qg:[-.72,.55],pil:[-.5],rf:[-1.7,-.12],
  top:[[-2.115,.6],[-2.09,.84],[-1.9,.89],[-1.1,.9],[-.4,.88],[.5,.85],[1.2,.75],[1.75,.62],[2.05,.52],[2.115,.44]],bot:[[-2.115,.4],[-1.9,.22],[1.8,.18],[2.115,.3]],wid:[[-2.115,.76],[-1.9,.83],[-1.1,.86],[1.2,.85],[1.8,.78],[2.115,.64]],roof:[[-1.6,.89],[-1.05,.99],[-.62,1.09],[-.25,1.12],[.05,1.1],[.85,.86]],
  more:v=>[box(DARK,.05,.2,1.3,-2.1,.62,0),box(DARK,.05,.11,1.05,2.09,.36,0),stripe(DARK,v.top,-1.85,-1.15,0,.95),...mirror(s=>[box(DARK,1.36,.035,.02,.05,.5,s*.862),box(DARK,.42,.15,.03,-.72,.7,s*.845,.22),box(DARK,.24,.03,.09,.62,.9,s*.86),box(AMBER,.04,.06,.2,2.05,.45,s*.55),disc(RED,.075,.03,-2.125,.66,s*.62),disc(RED,.075,.03,-2.125,.66,s*.42),box(0x9c0a0e,.34,.012,.34,1.6,.68,s*.5,-.24),disc(CHROME,.05,.12,-2.1,.3,s*.4)])]},
 // Ferrari 250 GTO, 1962: 4.33 x 1.60 x 1.21 m
 gto:{paint:0xb80a10,L:4.33,W:1.6,H:1.21,bh:.87,wr:.335,ax:[-1.12,1.28],dr:[.12,-.68],qg:[-.95,.3],pil:[-.52],rf:[-1.2,-.42],
  top:[[-2.165,.66],[-2.14,.96],[-2.02,.9],[-1.6,.87],[-1.1,.91],[-.5,.87],[.6,.88],[1.25,.84],[1.75,.7],[2.08,.53],[2.165,.42]],bot:[[-2.165,.42],[-1.9,.24],[1.8,.2],[2.165,.32]],wid:[[-2.165,.62],[-1.9,.74],[-1.12,.8],[-.3,.75],[1.25,.79],[1.8,.68],[2.165,.4]],roof:[[-1.95,.88],[-1.3,1.03],[-.8,1.17],[-.45,1.21],[-.15,1.17],[.42,.88]],
  more:v=>[ball(DARK,.05,.085,.33,2.13,.43,0),...[-.16,0,.16].map(z=>box(DARK,.03,.05,.12,2.03,.58,z,.6)),disc(WHITE,.27,.03,1.0,.875,0).map((q,i)=>i?new THREE.CylinderGeometry(.27,.27,.02,28).rotateZ(-.08).translate(.98,.885,0):q),...mirror(s=>[disc(WHITE,.25,.03,-.3,.62,s*.765,'z'),ball(LAMP,.15,.06,.09,1.84,.64,s*.45),...[.78,.66,.54].map(x=>box(DARK,.045,.24,.03,x,.62,s*.775,-.25)),disc(RED,.055,.03,-2.17,.78,s*.5),disc(CHROME,.04,.16,-2.12,.3,s*.42),disc(CHROME,.04,.16,-2.12,.3,s*.31)]),...hub(CHROME,v,.05)]},
 // Volkswagen Beetle, 1963: 4.08 x 1.54 x 1.50 m
 beetle:{paint:0x6fa9bd,L:3.96,W:1.36,H:1.5,bh:.95,wr:.33,tw:.64,ax:[-1.15,1.22],dr:[.5,-.42],qg:[-1.0,.5],pil:[-.42],rf:[-.86,.2],
  top:[[-1.98,.45],[-1.92,.62],[-1.7,.82],[-1.3,.96],[.6,.96],[1.05,.93],[1.4,.84],[1.7,.68],[1.9,.48],[1.98,.38]],bot:[[-1.98,.36],[-1.7,.25],[1.7,.25],[1.98,.34]],wid:[[-1.98,.26],[-1.7,.46],[-1.2,.6],[-.4,.68],[.5,.68],[1,.58],[1.5,.44],[1.98,.2]],roof:[[-1.62,.86],[-1.35,1.08],[-1.0,1.32],[-.55,1.47],[-.15,1.5],[.2,1.46],[.4,1.34],[.66,.96]],
  shell:v=>v.ax.flatMap(x=>mirror(s=>[fender(0,.44,.15,x,.33,s*.62,.95)])),
  more:v=>[...mirror(s=>[box(DARK,1.55,.05,.2,.05,.27,s*.68),ball(LAMP,.08,.13,.12,1.66,.62,s*.62),disc(CHROME,.14,.05,1.62,.62,s*.62),ball(RED,.06,.1,.06,-1.62,.6,s*.63),box(CHROME,1.5,.02,.015,0,.86,s*.676),ball(CHROME,.05,.05,.06,.68,1.08,s*.72)]),box(CHROME,.06,.08,1.32,2.0,.4,0),box(CHROME,.06,.08,1.32,-2.0,.42,0),...[0,1,2,3].map(i=>box(DARK,.02,.02,.5,-1.52-.04*i,.955-.03*i,0,.6)),...hub(CHROME,v,.205)]},
 // Volkswagen camper van, 1962: 4.28 x 1.72 x 1.94 m
 van:{paint:0xd2601f,roofC:WHITE,L:4.28,W:1.72,H:1.94,bh:1.1,wr:.33,ax:[-1.15,1.25],dr:[1.62,.82,-.02,-.72],qg:[-1.75,1.72],pil:[-.9,-.05,.8],rf:[-2.0,1.62],
  top:[[-2.14,.6],[-2.11,.95],[-2.05,1.1],[2.03,1.1],[2.1,.95],[2.14,.6]],bot:[[-2.14,.36],[-1.9,.28],[1.9,.28],[2.14,.36]],wid:[[-2.14,.72],[-2.03,.82],[-1.8,.86],[1.7,.86],[2.0,.81],[2.14,.68]],roof:[[-2.08,1.1],[-2.04,1.6],[-1.88,1.85],[-1,1.93],[.9,1.94],[1.6,1.88],[1.85,1.68],[2.06,1.1]],
  more:v=>[box(WHITE,.05,.75,.09,2.0,1.4,0,.36),box(v.paint,.04,.3,1.34,2.115,.48,0),box(WHITE,.06,.1,1.72,2.15,.36,0),box(WHITE,.06,.1,1.72,-2.13,.38,0),box(0x20262a,.03,.34,.95,-2.05,1.45,0,-.12),...mirror(s=>[box(WHITE,3.7,.045,.02,-.1,1.08,s*.857),disc(LAMP,.12,.05,2.125,.76,s*.52),disc(CHROME,.145,.03,2.115,.76,s*.52),ball(AMBER,.04,.04,.06,2.11,1.0,s*.52),ball(RED,.04,.09,.06,-2.11,.72,s*.62),...[0,1,2].map(i=>box(DARK,.2,.02,.02,-1.75,.98-.05*i,s*.85)),box(CHROME,.04,.2,.12,1.7,1.35,s*.86)]),
   ...mirror(s=>{const n=10,p=[],id=[];for(let i=0;i<=n;i++){const u=i/n,y=1.06-.5*u,z=s*(.8*(1-u)),x=lerp([[.5,2.17],[.6,2.165],[.95,2.13],[1.1,2.06]],y)-.11*(z/.8)**2;for(const d of[-.045,.045])p.push(x,y+d,z);if(i<n){const a=i*2;s<0?id.push(a,a+1,a+2,a+1,a+3,a+2):id.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return[[WHITE,g]]}),...hub(WHITE,v,.21)]},
 // Mini Cooper, 1964: 3.05 x 1.41 x 1.35 m
 mini:{paint:0x0f4a2c,roofC:WHITE,L:3.05,W:1.41,H:1.35,bh:.88,wr:.255,ax:[-.98,1.05],dr:[.55,-.35],qg:[-1.05,.5],pil:[-.36],rf:[-1.12,.2],
  top:[[-1.525,.5],[-1.5,.8],[-1.42,.88],[.6,.9],[1.1,.87],[1.42,.8],[1.5,.7],[1.525,.5]],bot:[[-1.525,.32],[-1.3,.2],[1.3,.19],[1.525,.3]],wid:[[-1.525,.58],[-1.4,.66],[-1,.7],[1.0,.7],[1.35,.66],[1.525,.55]],roof:[[-1.42,.89],[-1.3,1.12],[-1.12,1.3],[-.5,1.35],[.05,1.33],[.25,1.24],[.66,.9]],
  more:v=>[...mirror(s=>[stripe(WHITE,v.top,.72,1.46,s*.24,.11),disc(LAMP,.1,.06,1.5,.68,s*.47),disc(CHROME,.12,.04,1.49,.68,s*.47),disc(LAMP,.07,.05,1.56,.56,s*.22),ball(AMBER,.03,.035,.035,1.5,.5,s*.5),box(RED,.03,.15,.07,-1.52,.66,s*.5),ball(CHROME,.05,.045,.05,.5,.95,s*.73)]),box(CHROME,.04,.2,.62,1.515,.6,0),...[0,1,2,3].map(i=>box(DARK,.05,.022,.56,1.52,.53+.045*i,0)),box(CHROME,.05,.07,1.25,1.53,.37,0),box(CHROME,.05,.07,1.25,-1.53,.38,0),...hub(CHROME,v,.172)]},
 // London black cab, Austin FX4: 4.58 x 1.74 x 1.75 m
 cab:{paint:0x0d0e10,L:4.58,W:1.74,H:1.75,bh:1.04,wr:.35,ax:[-1.28,1.5],dr:[.75,-.22,-1.1],qg:[-1.45,.66],pil:[-.2,-1.0],rf:[-1.55,.3],
  top:[[-2.29,.55],[-2.25,.86],[-2.05,1.0],[-1.5,1.05],[.8,1.06],[1.6,1.03],[2.12,.96],[2.24,.84],[2.29,.55]],bot:[[-2.29,.42],[-2.0,.28],[2.0,.27],[2.29,.4]],wid:[[-2.29,.68],[-2.05,.8],[-1.3,.87],[1.4,.86],[2.0,.76],[2.29,.62]],roof:[[-2.0,1.03],[-1.75,1.4],[-1.45,1.65],[-.7,1.74],[.1,1.73],[.4,1.62],[.98,1.06]],
  more:v=>[box(CHROME,.05,.42,.62,2.27,.72,0),...[-.2,-.1,0,.1,.2].map(z=>box(DARK,.06,.36,.035,2.275,.71,z)),box(CHROME,.07,.1,1.62,2.3,.42,0),box(CHROME,.07,.1,1.62,-2.29,.44,0),...mirror(s=>[disc(LAMP,.11,.08,2.2,.77,s*.56),disc(CHROME,.13,.06,2.18,.77,s*.56),ball(AMBER,.03,.04,.05,2.23,.58,s*.6),box(RED,.04,.17,.08,-2.27,.74,s*.6),ball(CHROME,.05,.06,.06,.78,1.14,s*.88),box(CHROME,3.3,.018,.015,-.25,.98,s*.867)]),...hub(CHROME,v,.205)],
  glow:()=>[box(0xffa51f,.16,.12,.52,.16,1.81,0)]},
 // Our own crime fighter's car: midnight violet, glass canopy, covered wheels, a hoop over the tail and a line of cyan light
 night:{plain:1,paint:0x1b1430,L:4.56,W:1.82,H:1.16,bh:.8,wr:.35,ax:[-1.4,1.38],dr:[],qg:[-9,9],pil:[],rf:[9,9],
  top:[[-2.28,.5],[-2.2,.74],[-1.4,.88],[-.6,.84],[.6,.82],[1.38,.8],[1.9,.6],[2.2,.42],[2.28,.32]],bot:[[-2.28,.36],[-2,.2],[1.9,.15],[2.28,.2]],wid:[[-2.28,.7],[-1.9,.88],[-1.4,.91],[-.2,.74],[.4,.76],[1.38,.9],[1.9,.8],[2.28,.45]],roof:[[-1.15,.84],[-.75,1.02],[-.25,1.12],[.2,1.1],[.6,.98],[1.05,.8]],
  more:v=>[hoop(0x2b2148,.74,.06,-1.95,.74,.62),disc(0x2a2d31,.27,.12,-2.24,.55,0),box(0x2b2148,1.1,.05,.1,-1.6,.93,0,-.06),...hub(0x3a3150,v,.3)],
  glow:v=>[...mirror(s=>[box(0x35e0ff,1.7,.03,.02,0,.42,s*.775),box(0x35e0ff,.05,.035,.42,2.12,.46,s*.38,0,s*.45),...v.ax.map(x=>[0x35e0ff,at(new THREE.TorusGeometry(.2,.018,8,28),x,v.wr,s*(v.tw+.135))])]),disc(0xff5a2a,.2,.02,-2.31,.55,0)]},
 // Our own time traveller's car: a teal and brass 1930s teardrop with a clock on each door and copper rings around the tail
 clock:{plain:1,paint:0x0f6a66,L:4.1,W:1.6,H:1.5,bh:.95,wr:.34,ax:[-1.1,1.25],dr:[],qg:[-9,9],pil:[-.35,.45],rf:[-.7,.35],
  top:[[-2.05,.42],[-1.8,.62],[-1.3,.86],[-.6,.96],[.6,.97],[1.2,.9],[1.7,.76],[2.0,.55],[2.05,.42]],bot:[[-2.05,.36],[-1.7,.24],[1.7,.22],[2.05,.34]],wid:[[-2.05,.16],[-1.6,.46],[-1.1,.7],[-.3,.79],[1.2,.77],[1.7,.6],[2.05,.34]],roof:[[-1.35,.92],[-1,1.18],[-.5,1.42],[0,1.5],[.45,1.42],[.8,1.2],[1.05,.95]],
  more:v=>[...[[-1.0,.78,.8],[-1.3,.68,.7],[-1.6,.52,.58]].map(([x,r,y])=>hoop(0xc07a35,r,.045,x,.45,y/r)),ball(LAMP,.1,.15,.15,1.98,.62,0),disc(0xc9983f,.2,.06,1.95,.62,0),...mirror(s=>[disc(0xc9983f,.31,.03,.12,.62,s*.79,'z'),disc(WHITE,.27,.03,.12,.62,s*.8,'z'),box(DARK,.03,.2,.02,.12,.71,s*.82),box(DARK,.15,.03,.02,.19,.62,s*.82),...[0,1,2,3].map(i=>box(DARK,i%2?.05:.02,i%2?.02:.05,.02,.12+.22*Math.cos(i*PI/2),.62+.22*Math.sin(i*PI/2),s*.82)),box(0xc9983f,1.2,.03,.02,.2,.95,s*.775)]),...hub(0xc9983f,v,.2)],
  glow:()=>[[0xff9a3c,at(new THREE.SphereGeometry(.13,16,10),-1.95,.55,0)],box(0xff9a3c,.9,.04,.04,-1.35,.98,0,.45)]}
};
// which car stands where: spot number to car. A car steps aside when its spot is chosen or among the best three, like any other
export const FAMOUS={3:'beetle',5:'clock',6:'308',11:'night',12:'gto',14:'van',19:'mini',23:'cab'};
const PART={dark:DARK,rim:CHROME,plate:0xe8b71a};
const merge=(list,colour)=>{let n=0;list=list.map(([c,g])=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count;return[c,g]});const P=new Float32Array(n*3),N=new Float32Array(n*3),K=colour&&new Float32Array(n*3),q=new THREE.Color;let o=0;for(const[c,g]of list){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);const e=o+g.attributes.position.array.length;if(K)for(q.set(c);o<e;o+=3)q.toArray(K,o);o=e;g.dispose()}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(K)g.setAttribute('color',new THREE.BufferAttribute(K,3));return g};
// Three meshes for a car (paint, glass, all the rest in one with its colours in the corners), and one more if something on it glows
export function famousCar(name,build,m){const v={bare:1,two:!!CARS[name].roofC,...CARS[name]};v.tw??=v.W/2-.125;const parts=build(v),o=new THREE.Group,add=(g,mat,sh)=>{const q=new THREE.Mesh(g,mat);q.castShadow=sh;o.add(q)};
 const rest=(v.more?.(v)||[]);for(const k in PART)if(parts[k]&&!(k=='plate'&&v.plain))rest.push([PART[k],parts[k]]);if(parts.roof)rest.push([v.roofC,parts.roof]);
 add(merge([[0,parts.paint],...(v.shell?.(v)||[])]),m.paint(v.paint),true);add(parts.glass,m.glass,true);add(merge(rest,true),m.rest,true);if(v.glow)add(merge(v.glow(v),true),m.glow,false);return o}
