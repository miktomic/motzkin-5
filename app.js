import * as T from './three.module.min.js?v=188';
import {DICT} from './i18n.js?v=203';
import {surround,cutU} from './surround.js?v=203';
import {nav} from './nav.js?v=203';
import {OUT as OL,outside,loadOut,dusk} from './outside.js?v=194';
import {finishes,planting} from './look.js?v=203';
import {PLACES,BYLEVEL,lobbyMats,build,doors,porch,porchThings,signs as plates,ground,areas as lobbyAreas} from './lobby.js?v=203';
import {isShower,surfaces,paintTextures,detail,handled,loadGI,useGI,GI,patch,Shapes} from './interior.js?v=194';
const LANGS={en:'English',he:'עברית',ru:'Русский'};
let lang=null;try{lang=localStorage.getItem('lang')}catch{}
if(!LANGS[lang])lang={he:'he',iw:'he',ru:'ru'}[(navigator.language||'').slice(0,2)]||'en';
const say=(k,...a)=>(DICT[lang]?.[k]??k).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const num=(x,d)=>{const s=d===undefined?String(x):x.toFixed(d);return lang==='ru'?s.replace('.',','):s};
const ltr=s=>'\u2066'+s+'\u2069',m2=x=>say('{0} m²',num(x,1)),dims=(b,d)=>say('{0} m',ltr(num((b[2]-b[0])/100,d)+' × '+num((b[3]-b[1])/100,d)));
const $=s=>document.querySelector(s),C=.01;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);for(const[a,v]of Object.entries(p))if(a.startsWith('aria-'))e.setAttribute(a,v);e.append(...k);return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let M,SUR;
document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';document.title=say('Motzkin 5 building model');$('#load p').textContent=say('Loading the building…');
// index.html asks for the model data right away, before this file has arrived
try{[M,SUR]=await window.modelData}catch(e){$('#load').innerHTML=`<p>${say('The model data did not load. Reload the page to try again.')}</p>`;throw e}
const canvas=$('#c');let R;
try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){$('#load').innerHTML=`<p>${say('This browser cannot show 3D graphics. Try the current Safari or Chrome.')}</p>`;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;R.localClippingEnabled=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,900);
const sky=new T.Color('#cfdfe8');S.background=sky;S.fog=new T.Fog(sky,120,420);
const hemi=new T.HemisphereLight('#eaf3ff','#b9ab98',1.75),sun=new T.DirectionalLight('#fff1dc',2.7),lamp=new T.PointLight('#fff3e2',0,14,1.2);
sun.castShadow=true;{const q=Math.min(R.capabilities.maxTextureSize,4096);sun.shadow.mapSize.set(q,q)};sun.shadow.bias=-.0002;sun.shadow.normalBias=.03;S.add(hemi,sun,sun.target,lamp);
// ---------- materials
function tex(w,h,rep,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/rep[0],1/rep[1]);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const wood=tex(1024,512,[2.4,1.2],(g,w,h)=>{const n=8,r=h/n;for(let i=0;i<n;i++){let x=-rnd()*400;while(x<w){const L=430+rnd()*160;const v=(rnd()-.5)*18;g.fillStyle=`rgb(${206+v},${182+v},${148+v*.8})`;g.fillRect(x,i*r,L,r);g.strokeStyle='rgba(120,88,54,.13)';for(let k=0;k<6;k++){g.beginPath();const y=i*r+rnd()*r;g.moveTo(x,y);g.bezierCurveTo(x+L*.3,y+rnd()*8-4,x+L*.6,y+rnd()*8-4,x+L,y);g.stroke()}g.fillStyle='rgba(80,58,36,.35)';g.fillRect(x,i*r,1.5,r);x+=L}g.fillStyle='rgba(80,58,36,.35)';g.fillRect(0,i*r,w,1.5)}});
const grid=(a,b,s)=>tex(256,256,[s,s],(g,w)=>{g.fillStyle=a;g.fillRect(0,0,w,w);g.strokeStyle=b;g.lineWidth=3;g.strokeRect(0,0,w,w)});
const std=(c,r=.9,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:0,...o});
const MAT={wall:std('#f3f1ec'),cap:std('#868d91'),slab:std('#f1efea'),cladB:std('#67696d'),cladC:std('#75777b'),frame:std('#3a3e42',.6),glass:std('#7f99a6',.08,{metalness:.35,transparent:true,opacity:.82,depthWrite:false}),
rail:std('#bfd6da',.1,{transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide}),shower:std('#e4f1ef',.05,{transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}),louvre:std('#4b4e53',.7),floor:std('#fff',.62,{map:wood}),tile:std('#fff',.45,{map:grid('#dfe0de','#c3c5c3',.6)}),deck:std('#fff',.7,{map:grid('#cfcac0','#b4aea2',.6)}),lobby:std('#fff',.5,{map:grid('#d9d6cf','#bfbbb2',.8)}),
stair:std('#d6d2ca'),door:std('#e7ded0',.6),entry:std('#6b4a33',.6),mamad:std('#b7c0c4',.5),steel:std('#b9c0c4',.35,{metalness:.5}),wood:std('#b28a5e',.6),linen:std('#dfe3e0',.95),pillow:std('#ffffff',.95),san:std('#fcfcfb',.25),water:std('#bfdbe3',.1),dark:std('#2f3337',.4),
sofa:std('#73828a',.95),sofaseat:std('#87969d',.95),rug:std('#ddd2c1',1),chair:std('#8a6b4e',.7),cabinet:std('#e9e5dc',.5),stone:std('#54575a',.3),machine:std('#c5c9cb',.6),asphalt:std('#8b8e90',.95),conc:std('#aeaca7',.95),roof:std('#d4d1ca',.95),sill:std('#e4e1da',.6),
leaf:std('#5f7f4c',.95),leaf2:std('#74935a',.95),trunk:std('#6e5a47',1),pot:std('#b8693f',.8),lampm:std('#fff4dc',.6,{emissive:'#ffdf9e',emissiveIntensity:.7}),curtain:std('#efeae0',.95,{side:T.DoubleSide,transparent:true,opacity:.78}),grass:std('#93a673',1),road:std('#73777a',.95),pave:std('#c9c4ba',.95),art:std('#c98b5f',.9)};
for(const k of['cladB','cladC'])MAT[k].side=T.DoubleSide;
surfaces(MAT,std);lobbyMats(MAT,std);for(const k of['wall','slab','cladB','cladC','roof'])MAT[k].shadowSide=T.DoubleSide;finishes(MAT);for(const[k,m]of Object.entries(MAT)){patch(m);outside(m,{gi:true,glass:k==='glass'})}
const FURN=new Set(['wood','linen','pillow','sofa','sofaseat','rug','chair','dark','tvx']),EXT=new Set(['wall','cap','slab','cladB','cladC','frame','glass','rail','louvre','stair','sill','roof','machine','conc','deck']);
const NOCAST=new Set(['glass','rail','shower','floor','tile','deck','lobby','rug','curtain','wtile','trim','groove','glow','mirror','shade','lineW','ledG']);
// ---------- geometry
class Buf{constructor(){this.p=[];this.n=[];this.u=[]}
 v(x,y,z,nx,ny,nz){this.p.push(x*C,z*C,-y*C);this.n.push(nx,nz,-ny);const a=Math.abs(nz)>.5;this.u.push(a?x*C:(x+y)*C,a?y*C:z*C)}
 q(a,b,c,d,n){for(const k of[a,b,c,a,c,d])this.v(...k,...n)}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));return g}}
const cache=new Map();
function rings(r){let k=cache.get(r[0]);if(k)return k;const V=r.map((a,i)=>{const o=[];for(let j=0;j<a.length;j+=2)o.push(new T.Vector2(a[j],a[j+1]));const cw=T.ShapeUtils.isClockWise(o);if(i===0?cw:!cw)o.reverse();return o});
 k={V,F:T.ShapeUtils.triangulateShape(V[0],V.slice(1)),A:V.flat()};cache.set(r[0],k);return k}
function prism(bufs,m,z0,z1,r,cut,bottom=true){
 const capm=m==='wall'&&cut<9e8&&z1>=cut-.5?'cap':m;if(z0>=cut)return;z1=Math.min(z1,cut);if(z1-z0<.05)return;
 const K=rings(r),b=bufs[m]??=new Buf,t=bufs[capm]??=new Buf;
 for(const[a,c,d]of K.F){for(const i of[a,c,d])t.v(K.A[i].x,K.A[i].y,z1,0,0,1);if(bottom)for(const i of[a,d,c])b.v(K.A[i].x,K.A[i].y,z0,0,0,-1)}
 for(const v of K.V)for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy);if(l<.01)continue;b.q([p.x,p.y,z0],[q.x,q.y,z0],[q.x,q.y,z1],[p.x,p.y,z1],[dy/l,-dx/l,0])}}
function clad(bufs,c,cut){const[m,ax,d0,d1,...r]=c;let R2=r;if(cut<9e8){const zs=r[0].filter((_,i)=>i%2);if(Math.min(...zs)>=cut)return;R2=r.map(a=>a.map((v,i)=>i%2?Math.min(v,cut):v))}
 const b=bufs[m]??=new Buf,K=rings(R2),s=Math.sign(d1-d0),n=ax==='x'?[0,s,0]:[s,0,0],P=(u,z,d)=>ax==='x'?[u,d,z]:[d,u,z];
 for(const f of K.F)for(const i of f)b.v(...P(K.A[i].x,K.A[i].y,d1),...n);
 for(const v of K.V)for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy);if(l<.01)continue;const N=ax==='x'?[dy/l,0,-dx/l]:[0,dy/l,-dx/l];b.q(P(p.x,p.y,d0),P(q.x,q.y,d0),P(q.x,q.y,d1),P(p.x,p.y,d1),N)}}
const sq=(x0,y0,x1,y1)=>[[x0,y0,x1,y0,x1,y1,x0,y1]];
const disc=(x,y,r,n=12)=>[Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*2*Math.PI),y+r*Math.sin(i/n*2*Math.PI)]).flat()];
function meshes(bufs,parent){for(const[m,b]of Object.entries(bufs)){if(!b.p.length)continue;const k=new T.Mesh(b.geo(),MAT[m]??(console.warn('material',m),MAT.wall));k.name=m;k.castShadow=!NOCAST.has(m);k.receiveShadow=m!=='glass'&&m!=='rail'&&m!=='shower';if(m==='glass'||m==='rail'||m==='shower'||m==='curtain')k.renderOrder=2;parent.add(k)}return parent}
const lvl=Object.fromEntries(M.levels.map((l,i)=>[l.id,Object.assign(l,{i})]));
for(const P of Object.values(M.plans))for(const p of P.prims)if(p[0]==='wall'&&p[4].length===8&&p.length===5&&(p[2]>50||p[3]<200)){const g=p[4],xs=g.filter((_,i)=>!(i%2)),ys=g.filter((_,i)=>i%2),o=Math.max(...xs)-Math.min(...xs)>Math.max(...ys)-Math.min(...ys)?0:1,v=o?ys:xs,mid=(Math.max(...v)+Math.min(...v))/2;p[4]=g.map((k,i)=>i%2===o?k+Math.sign(k-mid)*.25:k)}
const APT=[];for(const l of M.levels)for(const[z,n]of Object.entries(l.apts))if(!APT[n])APT[n]={n,z,lv:[l.id]};else APT[n].lv.push(l.id);
const made=new Map(),APTPLAN=P=>P.rooms.length>0,merge=(a,b)=>{for(const k of['p','n','u'])for(const v of b[k])a[k].push(v)};
function group(lid,what,zone,cut=1e9){ // what: ext | int | furn
 const L=lvl[lid],key=[what==='ext'?lid:L.plan,what,zone||'*',cut].join('|');
 if(!made.has(key)){const b={},P=M.plans[L.plan];
  const isF=(p)=>FURN.has(p[0])&&!(p[0]==='wood'&&p[2]%35===5&&p[3]%35===10&&0)&&!p.fix;
  for(const p of P.prims){const f=isF(p),e=EXT.has(p[0]);if(zone&&p[1]!==zone||(APTPLAN(P)&&handled(P,p)))continue;if(what==='furn'?!f:what==='ext'?(!e||f):(e||f))continue;prism(b,p[0],p[2],p[3],p.slice(4),cut,what!=='furn'||p[2]>1)}
  if(what==='ext'&&!zone){for(const c of L.clad||[])clad(b,c,cut);for(const p of L.extra||[])prism(b,p[0],p[2],p[3],p.slice(4),cut)}
  if(what!=='ext'&&APTPLAN(P))for(const[k,v]of Object.entries(detail(P,L.plan,what,zone,cut,L.ceil-L.ffl,M.lights?.[L.plan],Buf,prism)))b[k]?merge(b[k],v):b[k]=v;
  const pl=BYLEVEL[lid];if(what!=='ext'&&pl&&(!zone||zone===PLACES[pl].z)){const s=new Shapes(Buf,prism);build(pl,what,cut,s);for(const[k,v]of Object.entries(s.b))b[k]?merge(b[k],v):b[k]=v}
  const g=meshes(b,new T.Group);
  if(what==='ext'&&!zone&&cut>9e8)for(const[x,y,z,x2,y2,z2]of L.rods||[]){const a=new T.Vector3(x*C,z*C,-y*C),d=new T.Vector3(x2*C,z2*C,-y2*C),m=new T.Mesh(new T.CylinderGeometry(.02,.02,a.distanceTo(d),6),MAT.frame);m.position.copy(a).lerp(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().sub(a).normalize());m.castShadow=true;g.add(m)}
  made.set(key,g)}
 const src=made.get(key),g=new T.Group;for(const m of src.children)g.add(m.clone());g.position.y=L.ffl*C;return g}
// the cupboard doors of a lobby, open or closed
function leaves(lid,open,cut=1e9){const key=['doors',lid,open,cut].join('|');if(!made.has(key)){const s=new Shapes(Buf,prism);doors(BYLEVEL[lid],open,cut,s);made.set(key,meshes(s.b,new T.Group))}const g=new T.Group;for(const m of made.get(key).children)g.add(m.clone());g.position.y=lvl[lid].ffl*C;return g}
// basin cabinets are wood too, but fixed: mark them (a washbasin top sits exactly on them)
for(const P of Object.values(M.plans)){const tops=new Set(P.prims.filter(p=>p[0]==='san').map(p=>p[1]+p[2]+p[4].join()));for(const p of P.prims)if(p[0]==='wood'&&tops.has(p[1]+p[3]+p[4].join()))p.fix=1;for(const p of P.prims)if(p[0]==='dark'&&Math.round(p[2])%35>=20&&p[3]-p[2]<3&&p[2]>85)p.fix=1}
for(const[k,s]of [['wood','wood'],['dark','dark']])for(const P of Object.values(M.plans))for(const p of P.prims)if(p.fix&&p[0]===k)p[0]=k+'F';

// The plan of basement 1 draws the walls around the Motzkin Street elevator and stairs at full height, and the lobby floor
// right up to the elevator door; the exported data stops them lower down and short of the door.
{const B=(m,z0,z1,a,b,c,d)=>M.plans['p-1'].prims.push([m,'C',z0,z1,[a,b,c,b,c,d,a,d]]);B('lobby',-2,0,2490,380,2670,730);B('slab',-26,-2,2490,380,2650,730);for(const q of[[2460,730,2650,750],[2460,580,2490,730],[2310,560,2530,580],[2310,380,2330,560],[2520,525,2530,560],[2520,380,2530,415],[2310,360,2620,380],[2265,0,2285,380],[2285,0,2650,20]])B('wall',-110,257,...q);B('wall',210,257,2520,415,2530,525);B('wall',0,264,2630,680,2640,730)}
// lobby.js makes the doors of the entrances and their service rooms
for(const[k,on]of[['p0',x=>x<1400],['p-1',x=>x>2700]]){const P=M.plans[k];P.prims=P.prims.filter(p=>!(p[0]==='entry'&&p[1]==='C'&&on(p[4][0])))}

// ---------- sky
const skyU={top:{value:new T.Color()},hor:{value:new T.Color()},sd:{value:new T.Vector3(0,1,0)},sun:{value:1},day:{value:1}};
const dome=new T.Mesh(new T.SphereGeometry(820,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:`varying vec3 d;uniform vec3 top,hor,sd;uniform float sun,day;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));vec2 p=v.xz/(y+.12)*1.3;float f=n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.)*.08;f=smoothstep(.52,.86,f)*smoothstep(.02,.25,y);c=mix(c,mix(hor*mix(.8,1.,day),vec3(1.),.75*day),f*.75);float s=max(dot(v,sd),0.);c+=sun*(vec3(1.,.85,.6)*pow(s,60.)*.25+vec3(1.,.95,.85)*pow(s,1800.)*3.);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));dome.renderOrder=-9;dome.frustumCulled=false;S.add(dome);
const pm=new T.PMREMGenerator(R),envS=new T.Scene();envS.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=v.y>0.?mix(vec3(.85,.9,.95),vec3(.4,.56,.8),pow(v.y,.6)):mix(vec3(.5,.5,.46),vec3(.28,.28,.24),-v.y);c+=vec3(1.6)*smoothstep(.75,.95,dot(v,normalize(vec3(.5,.7,.4))));gl_FragColor=vec4(c,1.);}'})));
let envOut=pm.fromScene(envS,.02).texture,envIn=null;const cubeT=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),cube=new T.CubeCamera(.05,200,cubeT);
// ---------- site
const site=new T.Group,signs=[];S.add(site);
(function(){const b={},B=(m,z0,z1,x0,y0,x1,y1)=>prism(b,m,z0,z1,sq(x0,y0,x1,y1),1e9);
 for(const q of[[-412,-300,2235,1140],[2235,-300,2650,2],[2235,783,2650,1140]])B('grass',-420,-16,...q);B('conc',-420,-12,2650,785,2700,1140);            // Hayun level
 B('conc',-15.9,-14.5,219,2,2648,783);B('grass',-330,-300,4300,-300,4430,785);B('grass',-330,-292,2650,-300,4300,785);B('conc',-440,-275,2660,775,4455,789);
 B('conc',-440,75,2705,1126,3500,1135);B('conc',-440,-160,3500,1126,4369,1135);B('conc',-420,40,2650,-300,2670,0);B('conc',-420,-190,2670,-300,4400,-285);

 const g=meshes(b,new T.Group);site.add(g);
 const quad=(m,pts)=>{const h=new Buf,a=pts.map(p=>[p[0],p[1],p[2]]);h.q(a[0],a[1],a[2],a[3],[0,0,1]);const k=new T.Mesh(h.geo(),MAT[m]);k.receiveShadow=true;site.add(k)};
 quad('road',[[2700,789,-404],[4455,789,-292],[4455,1126,-292],[2700,1126,-404]]);quad('road',[[4455,789,-292],[4500,789,-299],[4500,1126,-299],[4455,1126,-292]]);
 const dk=new T.Mesh(new T.PlaneGeometry(3.37,3.3),new T.MeshBasicMaterial({color:'#24282a'}));dk.rotation.y=Math.PI/2;dk.position.set(27.03,-2.38,-9.57);site.add(dk);
 const sign=(key,x,z)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');const tx=new T.CanvasTexture(c),draw=()=>{const t=say(key);g.clearRect(0,0,512,96);g.font='600 60px "Avenir Next","Segoe UI",system-ui,sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.92)';g.fillText(t,256,68);tx.needsUpdate=true};draw();signs.push(draw);const m=new T.Mesh(new T.PlaneGeometry(9,1.7),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));m.rotation.set(-Math.PI/2,0,x>2000?Math.PI/2:-Math.PI/2);m.position.set(x*C,z,-4);site.add(m)};
 sign('Motzkin Street',5160,-3.05);sign('Hayun Street',-1300,-.21)})();
const around=surround(SUR,{MAT,std,Shapes,Buf,prism});site.add(around.group);const pots=planting({M,around});site.add(pots);
const yard={};for(const[p,q]of Object.entries(PLACES)){const s=new Shapes(Buf,prism),t=new Shapes(Buf,prism);porch(p,s);porchThings(p,t);const y=lvl[q.lv[0]].ffl*C;for(const[k,b]of[['fixed',s.b],['things',t.b]]){const g=meshes(b,new T.Group);g.position.y=y;site.add(g);(yard[k]??=[]).push(g)}}
{const own=new Set(Object.values(MAT)),done=new Set;around.group.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial&&!own.has(m)&&!done.has(m)){done.add(m);outside(m)}});pots.traverse(o=>{if(o.material&&!own.has(o.material)&&!done.has(o.material)){done.add(o.material);outside(o.material)}})}
OL.oFl.value=M.levels.slice(0,14).map(l=>l.ffl*C);const lit=loadOut().then(()=>light()).catch(()=>{});
// ---------- highlight + picking
const world=new T.Group;S.add(world);const picks=new T.Group;picks.visible=false;S.add(picks);
const hiM=new T.MeshBasicMaterial({color:'#e0642f',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),hi=new T.Group;S.add(hi);
for(const l of M.levels)for(const[z,n]of Object.entries(l.apts)){const P=M.plans[l.plan],b={},z0=l.id==='G'&&z==='N'?33:0;prism(b,'wall',z0-2,l.ceil-l.ffl,[P.zones[z]],1e9);for(const[q,r]of P.bal)if(q===z)prism(b,'wall',z0,z0+115,[r],1e9);const m=new T.Mesh(b.wall.geo());m.position.y=l.ffl*C;m.userData.n=n;picks.add(m)}
// ---------- signs in the entrances
const plate={};for(const p in PLACES){const s=plates(p,{say,mat:t=>{const m=new T.MeshStandardMaterial({map:t,roughness:.6});patch(m);return outside(m,{gi:true})}});s.group.position.y=lvl[PLACES[p].lv[0]].ffl*C;s.group.visible=false;s.group.userData.things=s.things;S.add(s.group);signs.push(...s.draws);plate[p]=s.group}
// ---------- state
const st={place:null,doors:false,mode:'building',n:0,floor:'G',lv:null,furn:true,cut:true,hour:9.5,season:1,sel:true,play:false,view:false,tour:null,far:false};
// name, sun's declination, clock offset from UTC, equation of time in minutes, date
const SEAS=[['Winter',-23.44,2,2,'21 December'],['Spring',0,2,-7,'21 March'],['Summer',23.44,3,-2,'21 June'],['Autumn',0,3,7,'21 September']];
const RAD=Math.PI/180,LAT=32.09*RAD;
function sunAt(h,s){const[,dec,tz,eot]=SEAS[s],H=(h-tz+34.88/15+eot/60-12)*15*RAD,d=dec*RAD,alt=Math.asin(Math.sin(LAT)*Math.sin(d)+Math.cos(LAT)*Math.cos(d)*Math.cos(H)),az=Math.atan2(-Math.sin(H),Math.tan(d)*Math.cos(LAT)-Math.sin(LAT)*Math.cos(H)),r=az-6.9*RAD;return{alt,az,v:new T.Vector3(Math.cos(r)*Math.cos(alt),Math.sin(alt),Math.sin(r)*Math.cos(alt))}}
function dayOf(s){const[,dec,tz,eot]=SEAS[s],d=dec*RAD,H=Math.acos((Math.sin(-.833*RAD)-Math.sin(LAT)*Math.sin(d))/(Math.cos(LAT)*Math.cos(d)))/RAD/15,n=12+tz-34.88/15-eot/60;return[n-H,n+H]}
const clock=h=>{const m=Math.round(h*60);return`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
// the sun's path over the building, drawn while the sunlight panel is open
const path=new T.Group,PC=new T.Vector3(20,0,-4),PR=66;S.add(path);
const pathM=(c,o)=>new T.LineBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,fog:false,toneMapped:false}),dotM=new T.MeshBasicMaterial({color:'#ffb52e',depthTest:false,transparent:true,fog:false,toneMapped:false}),ball=new T.Mesh(new T.SphereGeometry(2.1,20,14),dotM),tick=new T.SphereGeometry(.55,10,8);ball.renderOrder=6;
function drawPath(){for(const o of path.children)if(o.isLine){o.geometry.dispose();o.material.dispose()}path.clear();for(let s=0;s<4;s++){const[a,b]=dayOf(s),on=s===st.season;if(!on&&s===3||!on&&s===1&&st.season===3)continue;const P=[];for(let i=0;i<=72;i++)P.push(sunAt(a+(b-a)*i/72,s).v.multiplyScalar(PR).add(PC));const g=new T.BufferGeometry().setFromPoints(P),l=new T.Line(g,on?pathM('#e08a00',.95):pathM('#8a6a3a',.38));l.renderOrder=5;path.add(l);
  if(on)for(let h=Math.ceil(a);h<=b;h++){const m=new T.Mesh(tick,dotM);m.position.copy(sunAt(h,s).v).multiplyScalar(PR).add(PC);m.renderOrder=5;path.add(m)}}path.add(ball)}
const orb={yaw:.9,pitch:.32,dist:105,t:new T.Vector3(16,20,-8)},goal={yaw:.9,pitch:.32,dist:105,t:new T.Vector3(16,20,-8)},walk={x:0,y:0,yaw:0,pitch:0,to:null,z:0,gz:0,out:false,phase:0,vx:0,vy:0,turn:0,lift:0,stuck:0,go:0};
let dirty=true,envKey='';const kick=()=>{dirty=true};
const apt=()=>st.place?PLACES[st.place]:APT[st.n||1],aptLv=()=>{const a=apt();return a.lv.includes(st.lv)?st.lv:a.lv[0]};
const side={N:'Motzkin Street side',M:'middle, facing west',S:'Hayun Street side'};
const lname=id=>id==='G'?say('ground floor'):say('floor {0}',id);
const fname=id=>id==='G'?say('Ground floor'):id==='R'?say('Roof'):id[0]==='B'?say('Basement {0}',id[1]):say('Floor {0}',id);
const where=a=>(a.lv.length>1?say('floors 9 and 10'):lname(a.lv[0]))+', '+say(side[a.z]);
const FC=135,CP=new T.Plane(new T.Vector3(0,-1,0),0);let clipped=null;
function clip(z){CP.constant=(lvl[st.mode==='floors'?st.floor:aptLv()].ffl+z+.2)*C;if(clipped===!!z)return;clipped=!!z;for(const[k,m]of Object.entries(MAT))if(!/^(leaf2?|trunk|grass|road|pave)$/.test(k)){m.clippingPlanes=z?[CP]:null;m.needsUpdate=true}}
// ---------- loaders
// A view's first drawing blocks the page (geometry, then shaders), so the card has to be on screen before
// that work starts. Its room daylight is a download, so the view is usable meanwhile and only a pill shows.
// The first time a device meets a shader it has to compile it, which can take a phone a fifth of a second each. Drawing
// waits for them one by one; here everything in view is handed over together, so the device can work on them side by side.
// cubed: for the small pictures the reflections and the room light are made from, which use shaders of their own
// hold: nothing moves or is drawn until the shaders of the newest view are ready
let hold=false,warmN=0;
function warm(cubed){const L=[],tm=R.toneMapping,rt=R.getRenderTarget();S.traverseVisible(o=>{if(o.isMesh||o.isLine||o.isPoints||o.isSprite)L.push(o)});
 try{if(cubed){R.toneMapping=T.NoToneMapping;R.setRenderTarget(cubeT,0);pm.compileCubemapShader()}R.compile({traverse:f=>L.forEach(f),traverseVisible(){}},cam,S)}finally{R.toneMapping=tm;R.setRenderTarget(rt)}
 // the list is read afresh each time: views can change and the graphics can be reset while this waits
 const end=performance.now()+15000;return new Promise((ok,no)=>{const look=()=>{try{if(R.info.programs.every(p=>p.isReady())||performance.now()>end)ok();else setTimeout(look,16)}catch(e){no(e)}};look()})}
async function warmed(){const n=++warmN;hold=true;try{place();await Promise.all(st.mode==='walk'?[warm(),warm(true)]:[warm()])}catch(e){console.warn(e)}finally{if(n===warmN){hold=false;kick()}}}
const seen=new Set,ready=s=>[...seen].some(k=>{const[m,,l,z,f]=k.split(',');return !s.place&&m==='walk'&&lvl[l]?.plan===lvl[s.lv].plan&&z===APT[s.n].z&&f===String(s.furn)});let jobs=[],giWait=false;
const viewKey=s=>{const a=s.place?PLACES[s.place]:APT[s.n||1],f=s.mode==='floors';return[s.mode,s.tour?1:'',...(s.mode==='building'?[]:[f?s.floor:a.lv.includes(s.lv)?s.lv:a.lv[0],f?'':a.z,s.furn,s.cut])].join()};
function busy(c,t){const b=$('#busy'),x=$('#busyt');t=c?t:'';if(x.textContent!==t)x.textContent=t;if(b.className===c)return;b.className=c;b.firstChild.hidden=!c}
// change: the parts of st that fn is about to set
function go(change,fn){const s={...st,...change};if(!jobs.length&&(seen.has(viewKey(s))||st.view&&s.lv&&ready(s)))return fn();jobs.push(fn);
 busy('draw',s.mode==='building'?say('Loading the building…'):s.mode==='floors'?say('Loading the floor…'):s.place?say('Loading the entrance…'):say('Loading apartment {0}…',s.n||1));
 if(jobs.length===1)requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{const q=jobs;jobs=[];for(const f of q)f();warmed()},30)))}
// after each drawn frame
function settle(){$('#load')?.remove();if(jobs.length)return;seen.add(viewKey(st));busy(giWait?'sun':'',say('Adding daylight…'))}
function rebuild(){
 if(!st.tour)st.far=!!st.place&&st.mode==='walk'&&!walk.out&&PLACES[st.place].out(walk.x,walk.y,0);
 const inner=(id,zone,cut)=>{const o=[group(id,'int',zone,cut)];if(BYLEVEL[id]&&!zone)o.push(leaves(id,!!st.place&&st.doors,cut));return o};
 for(const p in plate){plate[p].visible=st.mode==='walk'&&st.place===p&&!walk.out;plate[p].userData.things.visible=st.furn}for(const g of yard.things)g.visible=st.furn||st.mode==='building';
 giTk=null;giWait=false;bake=null;world.clear();hi.clear();clip(st.mode==='walk'?(walk.out?FC:0):/apt|floors/.test(st.mode)&&st.cut&&!(st.mode==='floors'&&/^[BR]/.test(st.floor))?FC:0);const m=st.mode,inside=m==='walk';site.visible=true;
 {const whole=m==='building'||m==='walk'&&st.far;OL.oFr.value=whole?st.far?2:1:0;R.toneMappingExposure=st.place&&st.far?.92:1.25;OL.oFine.value=m==='building'||m==='walk'&&!walk.out?1:0;pots.visible=whole;MAT.wall.color.set(whole?'#fbfbfa':'#f4f1ec');MAT.slab.color.set(whole?'#f7f7f5':'#f6f4f0');MAT.glass.metalness=whole?0:.35}MAT.glass.opacity=m==='building'?1:.16;MAT.rail.opacity=.3;MAT.curtain.opacity=m==='walk'?.86:.7;GI.on.value=0;
 if(m==='building'){for(const l of M.levels)world.add(group(l.id,'ext'));}
 if(m==='floors'){const k=lvl[st.floor],bs=/^B/.test(k.id);site.visible=!bs;const cut=k.id==='R'?1e9:bs?160:st.cut?FC:1e9;
  if(!bs)for(const l of M.levels)if(l.i<k.i)world.add(group(l.id,'ext'));
  world.add(group(k.id,'ext',0,cut),...inner(k.id,0,cut));if(st.furn&&(!bs||k.id==='B1')&&k.id!=='R')world.add(group(k.id,'furn',0,cut))}
 if(m==='apt'){site.visible=false;const id=aptLv(),z=apt().z,cut=st.cut?FC:1e9;world.add(group(id,'ext',z,cut),group(id,'int',z,cut));if(st.furn)world.add(group(id,'furn',z,cut))}
 if(m==='walk'&&walk.out){const k=lvl[aptLv()],z=apt().z;for(const l of M.levels)if(l.i<k.i)world.add(group(l.id,'ext'));world.add(group(k.id,'ext',0,FC),...inner(k.id,0,FC));if(st.furn)world.add(group(k.id,'furn',z,FC))}
 else if(m==='walk'){for(const l of M.levels)world.add(group(l.id,'ext'));if(st.far){MAT.glass.opacity=1;const k=apt().z==='N'?'B1':'G';if(!st.place&&!apt().lv.includes(k)){world.add(...inner(k));if(st.furn)world.add(group(k,'furn',PLACES[BYLEVEL[k]].z))}}for(const i of apt().lv){world.add(...inner(i));if(st.furn)world.add(group(i,'furn',apt().z))}}
 if(m==='building'||m==='floors')for(const p of picks.children)if(p.userData.n===st.n&&picked()&&st.sel&&m==='building'){const h=new T.Mesh(p.geometry,hiM);h.position.copy(p.position);h.renderOrder=3;hi.add(h)}
 if(m!=='building'){const l=lvl[m==='floors'?st.floor:aptLv()];const pl=m==='walk'&&st.place;if(pl||M.plans[l.plan].rooms.length){const tk=giTk={};giWait=true;loadGI(pl?PLACES[pl].gi:l.plan,pl||st.furn?1:0,q=>{if(tk!==giTk)return;giWait=false;kick();if(!q.a||st.far&&!pl)return;useGI(q,l.ffl,!pl&&l.plan==='p0');envKey='';light()})}}
 light();labels();ui();N.drawMap();man.visible=m==='walk'&&walk.out;kick()}
let giTk=null,shadeAt=null;
function shades(){const f=outThere()&&walk.y>4000,d=shadeAt&&Math.hypot(shadeAt[0]-walk.x,shadeAt[1]-walk.y);if(f?!shadeAt||d>3500:shadeAt){shadeAt=f?[walk.x,walk.y]:null;light()}}
function light(){const h=st.hour,{alt,az,v}=sunAt(h,st.season),up=alt>-.0145;
 const over=st.mode==='walk'&&walk.out,dolls=st.mode==='apt',in_=st.mode==='walk'&&!st.far,c=new T.Vector3(20,st.mode==='building'||st.far?16:lvl[st.mode==='floors'?st.floor:aptLv()].ffl*C,-4);let ext=in_&&!over||dolls?11:95;
 // far from the building the shadows are drawn around the walker
 if(!outThere())shadeAt=null;if(shadeAt)c.set(shadeAt[0]*C,6,-shadeAt[1]*C);
 if(dolls||in_){const b=roomsBox(true);c.set(b.cx*C,lvl[aptLv()].ffl*C+1,-b.cy*C);ext=11}
 if(dolls)v.set(.35,.86,.42).normalize();
 sun.target.position.copy(c);sun.position.copy(c).addScaledVector(v,300);const k=sun.shadow.camera;sun.shadow.normalBias=ext>20?.07:.03;k.left=k.bottom=-ext;k.right=k.top=ext;k.near=1;k.far=460;k.updateProjectionMatrix();
 path.visible=!$('#sun').hidden&&(st.mode==='building'||st.mode==='floors');if(path.visible){if(path.userData.s!==st.season){path.userData.s=st.season;drawPath()}ball.position.copy(v).multiplyScalar(PR).add(PC);ball.visible=up}
 const s=dolls?1:up?Math.min(1,Math.max(0,alt+.01)/.35):0,eve=1-s,night=new T.Color('#1b2740');sun.intensity=(dolls?2.2:in_&&!over?6.5:3.2)*s;sun.color.set('#ffc890').lerp(new T.Color('#fff3e0'),dolls?1:Math.min(1,Math.max(0,alt)/.6));hemi.groundColor.set('#c6c0b6');hemi.intensity=dolls?2:.8+.95*s;lamp.intensity=0;
 OL.oEve.value=dolls?0:eve;OL.oDay.value=.1+.9*s;OL.oOn.value=OL.ready&&!(in_&&!over&&!GI.on.value)?1:0;{const o=over||st.far;GI.k.value.set(.04+.96*s,.035+.26*eve,o?6.5:12,o?.5:.62)};GI.o.value.z=over||dolls||st.mode==='floors'?.3:0;GI.o.value.w=in_&&!over?0:1.1;if(dolls||st.mode==='floors')GI.k.value.set(.05+.95*s,.05+.2*eve,5.4,.5);
 MAT.glow.emissiveIntensity=.7+2.6*eve;MAT.shade.emissiveIntensity=.12+.95*eve;
 const bg=dolls?getComputedStyle(document.documentElement).getPropertyValue('--bg').trim():null;dome.visible=!bg;skyU.top.value.set('#3f7fc4').lerp(night,eve);skyU.hor.value.set('#e3e9ea').lerp(new T.Color('#5b6072'),eve);skyU.hor.value.lerp(new T.Color('#f2b98a'),up?Math.max(0,.55-alt*1.6):.12);if(!dolls&&alt<.12){skyU.hor.value.lerp(new T.Color('#f0a878'),.62*dusk(alt));skyU.top.value.lerp(new T.Color('#3d5f94'),.7*dusk(alt))}skyU.sd.value.copy(v);skyU.sun.value=up?1:0;skyU.day.value=s;
 S.background=bg?new T.Color(bg):skyU.hor.value.clone();S.fog.color.copy(S.background);S.fog.near=130;S.fog.far=in_&&!over?430:520;around.night(eve);around.dim(in_&&!over?.42:1);if(!st.play)envKey='';
 R.shadowMap.needsUpdate=true;$('#hrv').textContent=clock(h);$('#eveb').setAttribute('aria-pressed',String(!up));mirrorKey='';{const[a,b]=dayOf(st.season);$('#sunrs').textContent=say('{0}: sunrise {1}, sunset {2}',say(SEAS[st.season][4]),clock(a),clock(b));$('#sundir').textContent=up?say('Sun in the {0}, {1}° high',say(['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(az/RAD/45+8)%8]),Math.max(0,Math.round(alt/RAD))):say('The sun is down')}kick()}
function aptRooms(){if(st.place)return PLACES[st.place].rooms;const p=M.plans[lvl[aptLv()].plan],z=apt().z;return p.rooms.filter(r=>r.z===z)}
function roomsBox(inn){const b=aptRooms().filter(r=>!(inn&&st.place&&r.out)).map(r=>r.b),x0=Math.min(...b.map(a=>a[0])),y0=Math.min(...b.map(a=>a[1])),x1=Math.max(...b.map(a=>a[2])),y1=Math.max(...b.map(a=>a[3]));return{x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2}}
// ---------- camera
// how the last automatic framing left the camera, to tell whether the resident has moved it since
let framed='';const aim=()=>[goal.yaw,goal.pitch,goal.dist,goal.t.x,goal.t.y,goal.t.z].join(),refit=jump=>{if(aim()===framed)frame(jump)};
function frame(jump){const m=st.mode,port=innerWidth/innerHeight<.85;
 if(m==='building')Object.assign(goal,{yaw:port?.36:.52,pitch:port?.22:.24,dist:port?142:122}),goal.t.set(port?25:12,port?24:28,-14);
 if(m==='floors'){const l=lvl[st.floor];goal.t.set(/^B/.test(l.id)?20:20,l.ffl*C+.5,-4);goal.dist=/^B/.test(l.id)?(port?118:66):port?88:50;goal.pitch=.95;if(port)goal.yaw=Math.PI/2+.0;else goal.yaw=0.25}
 if(m==='apt'){const b=roomsBox();const w=b.x1-b.x0,h=b.y1-b.y0;goal.t.set(b.cx*C,lvl[aptLv()].ffl*C+.6,-b.cy*C);goal.pitch=1.08;const asp=(innerWidth-(innerWidth>=900?440:0))/innerHeight;if(port){goal.yaw=Math.PI/2;goal.dist=Math.max(h*C/asp,w*C*1.15)*1.42+3}else{goal.yaw=0;goal.dist=Math.max(w*C/asp,h*C)*1.75+2}}
 if(m==='apt'||m==='floors')fit(m,port);framed=aim();
 if(jump||calm){Object.assign(orb,{yaw:goal.yaw,pitch:goal.pitch,dist:goal.dist});orb.t.copy(goal.t)}kick()}
function fit(m,port){let B;const id=m==='apt'?aptLv():st.floor,l=lvl[id],y=l.ffl*C;if(m==='apt')B=roomsBox();else B=/^B/.test(id)?{x0:-412,x1:4377,y0:-300,y1:1155}:{x0:-220,x1:4197,y0:0,y1:785};if(m==='floors'&&port)goal.pitch=1.2;
 const s={...orb,t:orb.t.clone()},W=innerWidth,H=innerHeight,wide=W>=900,p=new T.Vector3,rtl=document.documentElement.dir==='rtl',L=wide&&!rtl?440/W:.03,Q=wide&&rtl?1-440/W:.97,top=66/H,bot=1-(wide?20:small()+16)/H;Object.assign(orb,{yaw:goal.yaw,pitch:goal.pitch});orb.t.copy(goal.t);size();
 for(let d=8;d<170;d*=1.04){orb.dist=goal.dist=d;place();cam.updateMatrixWorld();let ok=true;for(const x of[B.x0,B.x1])for(const v of[B.y0,B.y1])for(const h of[0,1.4]){p.set(x*C,y+h,-v*C).project(cam);const X=p.x*.5+.5,Y=.5-p.y*.5;if(p.z>1||X<L||X>Q||Y<top||Y>bot)ok=false}if(ok)break}
 Object.assign(orb,{yaw:s.yaw,pitch:s.pitch,dist:s.dist});orb.t.copy(s.t)}
// yaw 0 looks from the east side (plan bottom) toward the west
const man=new T.Group;S.add(man);{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);const b=new T.Mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=.02;man.add(b)}{const f=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{const k=new T.Mesh(g,m);k.position.set(x,y,z);k.scale.set(sx,sy,sz);return k},sh=std('#4f6b7a',.9),tr=std('#33383d',.9),sk=std('#c99e7e',.7),hr=std('#5a4636',.9);for(const m of[sh,tr,sk,hr])patch(m);
 const cap=(r,l)=>new T.CapsuleGeometry(r,l,6,16);man.legs=[-1,1].map(s=>{const g=new T.Group;g.position.set(0,.88,s*.095);g.add(f(cap(.075,.62),tr,0,-.42,0),f(cap(.05,.13),hr,.05,-.83,0));g.children[1].rotation.z=Math.PI/2;man.add(g);return g});man.arms=[-1,1].map(s=>{const g=new T.Group;g.position.set(0,1.38,s*.235);g.rotation.x=-s*.09;g.add(f(cap(.05,.42),sh,0,-.25,0),f(new T.SphereGeometry(.05,14,10),sk,0,-.56,0));man.add(g);return g});
 man.add(f(cap(.16,.34),sh,0,1.16,0,.78,1,1.22),f(cap(.055,.08),sk,0,1.5,0),f(new T.SphereGeometry(.108,24,18),sk,.01,1.64,0,1,1.16,.9),f(new T.SphereGeometry(.114,24,18),hr,-.018,1.668,0,1,1.08,.95));man.visible=false}
const OUT=1.15;
// what the windows and glass railings reflect: the street around the building, taken from its middle
let mirrorKey='',mirrorT=0,mirror=null;
function reflect(){const on=st.mode==='building'||st.far;if(!on){MAT.glass.envMap=MAT.rail.envMap=null;return}MAT.glass.envMap=MAT.rail.envMap=mirror?.texture??null;const k=[st.hour,st.season].join();if(k===mirrorKey||st.play||st.tour||fly||jobs.length)return;clearTimeout(mirrorT);mirrorT=setTimeout(async()=>{const no=()=>st.mode!=='building'||st.play||fly||hold;if(no())return;mirrorKey=k;const w=[world,hi,glow,pots,path],hide=()=>{const v=w.map(o=>o.visible);for(const o of w)o.visible=false;return()=>w.forEach((o,i)=>o.visible=v[i])};{const back=hide();let p;try{p=warm(true)}catch{}finally{back()}await p?.catch(()=>{})}if(mirrorKey!==k)return;if(no()){mirrorKey='';return}const back=hide();cube.position.set(20,14,-4);const c=cutU.value.w;cutU.value.w=0;R.toneMapping=T.NoToneMapping;const sh=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;cube.update(R,S);R.shadowMap.needsUpdate=sh;R.toneMapping=T.ACESFilmicToneMapping;cutU.value.w=c;back();mirror?.dispose();mirror=pm.fromCubemap(cubeT.texture);kick()},350)}
// The light of a room is six small pictures of it plus a filter. In mid-walk that is spread over seven frames, so a
// doorway costs no pause; the last few rooms are kept.
const envs=new Map;let bake=null;
const lightCam=(f)=>{const e=S.environment,tm=R.toneMapping;S.environment=envOut;R.toneMapping=T.NoToneMapping;around.detail.visible=false;f();around.detail.visible=true;R.toneMapping=tm;S.environment=e};
const forgetEnvs=()=>{for(const e of envs.values())if(e!==envIn)e.dispose();envs.clear();bake=null;envKey=''};
function useEnv(k,e){const old=envIn;envIn=e;envKey=k;envs.delete(k);envs.set(k,e);for(const[q,v]of envs){if(envs.size<=4)break;if(v!==e){envs.delete(q);v.dispose()}}if(old&&old!==e&&![...envs.values()].includes(old))old.dispose();S.environment=e.texture}
function roomEnv(){if(hold){S.environment=envIn?.texture||envOut;return}const r=aptRooms().find(r=>pip(walk.x,walk.y,r.ring));if(r&&r!==walk.room){walk.room=r;if(!st.tour)here(r)}
 if(st.far||st.tour&&!r){bake=null;S.environment=envOut;return}if(envIn)S.environment=envIn.texture;if(st.tour&&envIn&&walk.room!==aptRooms()[0]){bake=null;return}const k=[st.place||st.n,st.doors,aptLv(),aptRooms().indexOf(r),st.furn,GI.on.value,st.play?'p'+Math.round(st.hour/1.5):st.hour,st.season].join();if(!r||r.out&&envIn)return;if(k===envKey){bake=null;return}
 if(envs.has(k)){bake=null;return useEnv(k,envs.get(k))}
 if(bake?.k!==k){bake={k,i:0};cube.position.set(walk.x*C,cam.position.y-.15,-walk.y*C)}
 if(!envIn||!(walk.go||st.play||st.tour)){lightCam(()=>cube.update(R,S));bake=null;return useEnv(k,pm.fromCubemap(cubeT.texture))}
 if(bake.i<6){const i=bake.i++;lightCam(()=>{cube.updateMatrixWorld();const t=R.getRenderTarget();R.setRenderTarget(cubeT,i);R.render(S,cube.children[i]);R.setRenderTarget(t)});kick()}
 else{bake=null;useEnv(k,pm.fromCubemap(cubeT.texture))}}
function place(){dome.position.set(20,0,-4);if(st.mode==='walk'&&walk.out){const l=lvl[aptLv()],y=(l.ffl+walk.lift)*C,d=4.6*Math.pow(1.62,(walk.z-OUT)*2),p=Math.max(.5,Math.min(1.45,.95-walk.pitch*.6)),cp=Math.cos(p);man.position.set(walk.x*C,y,-walk.y*C);man.rotation.y=walk.face??walk.yaw;const sw=Math.sin(walk.phase)*(walk.go||0)*.55;man.legs[0].rotation.z=sw;man.legs[1].rotation.z=-sw;man.arms[0].rotation.z=-sw*.8;man.arms[1].rotation.z=sw*.8;
  const t=new T.Vector3(walk.x*C,y+.9,-walk.y*C);cam.position.set(t.x-Math.cos(walk.yaw)*cp*d,t.y+Math.sin(p)*d,t.z+Math.sin(walk.yaw)*cp*d);cam.lookAt(t);S.environment=envOut}
 else if(st.mode==='walk'){const l=lvl[aptLv()];cam.position.set(walk.x*C,(N.tourEye()??l.ffl+walk.lift+160)*C+N.rise(),-walk.y*C);const cp=Math.cos(walk.pitch);cam.lookAt(cam.position.x+Math.cos(walk.yaw)*cp,cam.position.y+Math.sin(walk.pitch),cam.position.z-Math.sin(walk.yaw)*cp);cam.updateMatrixWorld();roomEnv()}
 else{S.environment=envOut;const c=Math.cos(orb.pitch);cam.position.set(orb.t.x+Math.sin(orb.yaw)*c*orb.dist,orb.t.y+Math.sin(orb.pitch)*orb.dist,orb.t.z+Math.cos(orb.yaw)*c*orb.dist);cam.lookAt(orb.t)}}
const pip=(x,y,r)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const inP=(x,y,P)=>pip(x,y,P[0])&&!P.slice(1).some(h=>pip(x,y,h));
// past the corner of our block the way leads on to the light rail (tram.js), once that has loaded
const away=(x,y)=>rail&&st.place==='M'&&y>900;
const rise=()=>st.place?away(walk.x,walk.y)?rail.ground(walk.x,walk.y)-26:ground(st.place,walk.x,walk.y):aptLv()==='G'&&walk.x>2531?35:0;
// the outlines a person can walk in
let wide=[];const withWay=A=>{if(wide.of!==A){wide=[...A,...rail.WALK];wide.of=A}return wide};
const floorOf=()=>st.place?rail&&st.place==='M'?withWay(lobbyAreas('M',st.furn,st.doors)):lobbyAreas(st.place,st.furn,st.doors):M.plans[lvl[aptLv()].plan][st.furn?'walk':'walk0'][apt().z];
const free=(x,y)=>floorOf().some(P=>inP(x,y,P))&&!(playing?.group.visible&&playing.hit(x,y,walk.x,walk.y))&&!(away(x,y)&&rail.hit(x,y,walk.x,walk.y));
function ray(x,y,a){let d=0;while(d<600&&free(x+Math.cos(a)*d,y+Math.sin(a)*d))d+=12;return d}
const spots=new Map;
function goRoom(r){toStop=null;if(r.away&&!rail){toStop=r;if(asked.rail>2)asked.rail=0;N.toast(say('Loading the tram stop…'),4000);return kick()}if(r.spot){const[x,y,a,t=-.05]=r.spot;Object.assign(walk,{x,y,yaw:a,face:a,pitch:t,to:null,room:r});halt();walk.lift=rise();here(r);crossed(0);return kick()}
 const key=[aptLv(),st.n,aptRooms().indexOf(r),st.furn].join();let best=spots.get(key)||null;const[x0,y0,x1,y1]=r.b,look=!r.out&&r.labs.length<2&&r.a<16;const mx=(x0+x1)/2,my=(y0+y1)/2;const near=floorOf()[0];
 // a bathroom with a shower: stand as far from the cabin as the room allows, with as little of it as possible behind an open door leaf
 if(!best&&look){const P=M.plans[lvl[aptLv()].plan].prims,mid=p=>{const g=p[4],X=g.filter((_,i)=>!(i%2)),Y=g.filter((_,i)=>i%2);return[(Math.min(...X)+Math.max(...X))/2,(Math.min(...Y)+Math.max(...Y))/2]},sh=P.find(p=>isShower(p)&&pip(...mid(p),r.ring));
  if(sh){const[u,v]=mid(sh),leaf=P.filter(p=>p[0]==='door'&&pip(...mid(p),r.ring)),pts=[[u,v]];for(let i=0;i<sh[4].length;i+=2)pts.push([sh[4][i],sh[4][i+1]]);const hid=(x,y)=>pts.filter(([a,c])=>{const n=Math.ceil(Math.hypot(a-x,c-y)/2);for(let i=0;i<=n;i++)if(leaf.some(p=>pip(x+(a-x)*i/n,y+(c-y)*i/n,p[4])))return true}).length;for(let x=x0+10;x<x1;x+=8)for(let y=y0+10;y<y1;y+=8)if(pip(x,y,r.ring)&&inP(x,y,near)){const s=Math.hypot(x-u,y-v)-hid(x,y)*60;if(!best||s>best.s)best={s,x,y,a:Math.atan2(v-y,u-x)}}}}
 if(!best)for(let x=x0+15;x<x1;x+=24)for(let y=y0+15;y<y1;y+=24)if(pip(x,y,r.ring)&&inP(x,y,near)){let m=1e9,far=0,fa=0,s=0,av=0;for(let i=0;i<16;i++){const a=i*Math.PI/8,d=ray(x,y,a);av+=Math.min(d,600)/16;m=Math.min(m,d);if(d>far){far=d;fa=a}}s=Math.min(m,45)+av*.5+Math.min(far,500)*.12;if(look){s=Math.hypot(x-mx,y-my)+Math.min(m,24)*2;fa=Math.atan2(my-y,mx-x)}if(!best||s>best.s)best={s,x,y,a:fa}}
 if(!best)for(const P of[near])for(let x=x0-40;x<x1+40;x+=15)for(let y=y0-40;y<y1+40;y+=15)if(inP(x,y,P)){const d=Math.hypot(x-(x0+x1)/2,y-(y0+y1)/2);if(!best||-d>best.s)best={s:-d,x,y,a:Math.atan2((y0+y1)/2-y,(x0+x1)/2-x)}}
 if(best){spots.set(key,best);walk.x=best.x;walk.y=best.y;walk.yaw=r.out?(apt().z==='N'?.35:apt().z==='S'?Math.PI-.35:Math.PI/2):best.a;walk.pitch=look?-.24:-.06;walk.face=walk.yaw;walk.to=null;halt();walk.lift=rise();walk.room=r;here(r)}kick()}
// in or out of a street entrance: the light changes at the door
function crossed(m){if(!st.place||st.mode!=='walk'||walk.out||st.tour)return;const P=PLACES[st.place];if(st.far?!P.out(walk.x,walk.y,-m):P.out(walk.x,walk.y,m))rebuild()}
const rname=r=>r.labs.length>1?'Living room and kitchen':r.labs[0][0];
const subtitle=r=>say(rname(r))+(st.place&&r.out?'':', '+m2(r.a));
// the room someone is in: its name under the small map, and its button marked
function here(r){$('#sub').textContent=subtitle(r);const s=$('#ctx .scroll');let was=false;for(const b of s?.querySelectorAll('[data-room]')||[]){const on=aptRooms()[b.dataset.room]===r;if(on&&b.getAttribute('aria-pressed')!=='true')was=true;b.setAttribute('aria-pressed',on)}if(was)centre(s)}
// bring the marked button of a row that scrolls sideways into its middle
function centre(s){const o=s.querySelector('[aria-pressed=true]');if(!o)return;const p=o.getBoundingClientRect(),q=s.getBoundingClientRect();s.scrollLeft+=p.left+p.width/2-q.left-q.width/2}
// ---------- labels
const CITY='https://petah-tikva.maps.arcgis.com/apps/webappviewer/index.html?id=df50790c6276416aa8eecce1ac156f9b';
const LB=$('#labels');let lbs=[];
function labels(){LB.textContent='';lbs=[];const add=(t,s,x,y,z,p)=>{const e=el('div',{className:'lb'},t);for(const q of[].concat(s||[]))e.append(el('small',{textContent:q}));LB.append(e);lbs.push({e,to:null,v:new T.Vector3(x*C,z*C,-y*C),p,w:e.offsetWidth,h:e.offsetHeight})};
 if(st.mode==='building'&&!st.tour){if(fresh()){add(say('Motzkin 5'),say('our building'),2000,400,TOP,1e4);lbs[lbs.length-1].e.classList.add('me')}}
 // over the door while someone is outside, so it is clear where to go
 if(st.mode==='walk'&&st.place&&st.far&&!walk.out&&!st.tour){const[,y]=PLACES[st.place].way;add(say('Walk in'),say('Tap here'),st.place==='H'?220:3720,y,lvl[aptLv()].ffl+285,1e4);Object.assign(lbs[lbs.length-1],{to:walkIn,max:60}).e.classList.add('me')}
 if(st.mode==='apt'){const f=lvl[aptLv()].ffl;for(const r of aptRooms()){const c=[(r.b[0]+r.b[2])/2,(r.b[1]+r.b[3])/2],big=r.labs.length>1;const lx=big?r.labs.find(l=>/Living/.test(l[0])):null;const sz=big||r.out||!rect(r)?m2(r.a):dims(r.b),so=!st.furn&&socketsIn(r);add(say(rname(r)),so?[sz,say('Sockets: {0}',so)]:sz,big?c[0]+60:lx?lx[2]:c[0],big?lx[3]-20:c[1],f+90,r.a)}}
 if(st.mode==='floors'){const l=lvl[st.floor],P=M.plans[l.plan];for(const[z,n]of Object.entries(l.apts)){const q=P.zones[z];let x=0,y=0;for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1]}add(say('Apt {0}',n),m2(M.area[l.plan][z][0]),x/q.length*2,y/q.length*2,l.ffl+150,100)}}}
const rect=r=>r.a*1e4/((r.b[2]-r.b[0])*(r.b[3]-r.b[1]))>.88;
// an apartment that is only shown because none was picked does not count
function picked(){return!!st.n&&!st.auto}
const fresh=()=>st.mode==='building'&&!st.tour&&!picked();
const TOP=Math.max(...M.levels.map(l=>l.ceil))+330;
const tv=new T.Vector3;
function putLabels(){const W=innerWidth,H=innerHeight,done=(fly?[]:['#sndb','#sunb','#langb','#zin','#zout']).map(q=>$(q).getBoundingClientRect()).map(q=>[q.left,q.top,q.right,q.bottom]);for(const l of[...lbs].sort((a,b)=>b.p-a.p)){tv.copy(l.v).project(cam);const x=(tv.x*.5+.5)*W,y=(-tv.y*.5+.5)*H-(shift()*H);let ok=tv.z<1&&x>0&&x<W&&!(l.max&&cam.position.distanceTo(l.v)>l.max);const X=Math.max(l.w/2+8,Math.min(W-l.w/2-8,x)),b=[X-l.w/2,y-l.h/2,X+l.w/2,y+l.h/2];if(done.some(d=>b[0]<d[2]&&b[2]>d[0]&&b[1]<d[3]&&b[3]>d[1]))ok=false;l.e.style.visibility=ok?'visible':'hidden';if(ok){done.push(b);l.e.style.transform=`translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`}}}
const shift=()=>0;
// ---------- interface
const btn=(t,f,o={})=>el('button',{className:'btn'+(o.p?' p':''),textContent:t,onclick:f,...(o.on!==undefined?{'aria-pressed':String(o.on)}:{}),...(o.l?{'aria-label':o.l}:{})});
function chooser(){const s=el('select',{className:'btn','aria-label':say('Choose an apartment')}),n0=st.auto?null:st.n;if(!n0)s.append(el('option',{value:'',textContent:say(fresh()&&compact()?'Pick an apartment':'Choose an apartment'),selected:true,disabled:true}));for(const a of APT)if(a)s.append(el('option',{value:a.n,textContent:say('Apartment {0}: {1}',a.n,`${a.lv.length>1?say('floors 9–10'):lname(a.lv[0])}, ${say(a.z==='N'?'Motzkin':a.z==='S'?'Hayun':'middle')}`),selected:a.n===n0&&!st.place}));s.append(el('optgroup',{label:say('Street entrances')},...Object.values(PLACES).map(p=>el('option',{value:p.id,textContent:say(p.name),selected:st.place===p.id}))));let hand=false;s.onpointerdown=()=>{hand=true};s.onkeydown=()=>{hand=false};s.onchange=()=>{if(PLACES[s.value])return enter(s.value);const n=+s.value,byHand=hand;go({n,lv:null,place:null},()=>{st.n=n;st.auto=false;st.place=null;st.lv=null;st.sel=true;if(st.mode==='floors')st.floor=apt().lv[0];rebuild();if(st.mode==='walk'){goRoom(aptRooms()[0]);if(byHand)canvas.focus({preventScroll:true})}else if(st.mode!=='building')frame()})};return s}
const furnB=()=>btn(say('Furniture'),()=>go({furn:!st.furn},()=>{st.furn=!st.furn;const w={...walk};rebuild();Object.assign(walk,w);if(st.mode==='walk'&&!free(walk.x,walk.y))goRoom(aptRooms().find(r=>pip(walk.x,walk.y,r.ring))||aptRooms()[0])}),{on:st.furn,l:say('Show furniture')});
const cutB=()=>btn(say('Full walls'),()=>go({cut:!st.cut},()=>{st.cut=!st.cut;rebuild()}),{on:!st.cut,l:say('Show walls at full height')});
const enter=p=>open('walk',{place:p});
// stand in the lobby, facing the cupboards or the mailboxes
const lookAt=([x,y,a])=>{goRoom(aptRooms()[0]);Object.assign(walk,{x,y,yaw:a,face:a,pitch:-.12,z:0,gz:0,out:false});lens();rebuild()};
// Sockets and lights in each kind of room, from the technical specification. It gives numbers, not positions, so none are drawn on the walls.
const POINTS={Entrance:[1,1],'Living room':[3,2],Dining:[1,1],Kitchen:[8,1,'4 of the sockets have their own circuits'],'Main bedroom':[5,1],Bedroom:[4,1,'In each of the other bedrooms'],'Safe room (mamad)':[4,1],Corridor:[1,1],'Main shower room':[1,1,'Splash-proof socket'],Bathroom:[1,1,'Splash-proof socket'],Balcony:[3,2,'1 of the sockets is splash-proof'],'Utility room':[2,1,'Each socket has its own circuit']};
// the plans name the main bedroom only in two of the duplexes; elsewhere which one it is stays open
const aptPlans=()=>apt().lv.map(i=>M.plans[lvl[i].plan]);
const socketsIn=r=>{const n=r.labs[0][0];if(n==='Bedroom')return aptPlans().some(p=>p.rooms.some(q=>q.z===r.z&&q.labs[0][0]==='Main bedroom'))?4:ltr('4–5');if(n==='Living room and kitchen')return 11;return r.labs.reduce((s,[k])=>s+(POINTS[k==='Sun balcony'?'Balcony':k]?.[0]||0),0)};
const pointsB=()=>btn(say('Sockets and lights'),points);
function points(){sheet(say('Sockets and lights'),el('p',{textContent:say('How many each kind of room gets, from the technical specification of January 2021. Where they go is not known yet, so the model does not show them.')}),el('table',{},el('tr',{},...['Room','Sockets','Lights'].map(h=>el('th',{textContent:say(h)}))),...Object.entries(POINTS).map(([k,[s,l,note]])=>{const c=el('td',{textContent:say(k)});if(note)c.append(el('small',{textContent:say(note)}));return el('tr',{},c,el('td',{textContent:s}),el('td',{textContent:l}))})),el('p',{textContent:say('The specification was written for the new apartments of the current owners. Apartments the developer sells may differ.')}))}
const mailB=()=>btn(say('Mailboxes'),()=>go({furn:true},()=>{st.furn=true;lookAt(PLACES[st.place].mail)}));
const doorsB=()=>btn(say('Cupboards'),()=>{st.doors=!st.doors;const w={...walk};if(st.doors&&(walk.room===aptRooms()[0]||walk.room?.out)&&!walk.out)return lookAt(PLACES[st.place].cups);rebuild();Object.assign(walk,w);if(!free(walk.x,walk.y))goRoom(walk.room)},{on:st.doors,l:say('Open the cupboard doors')});
const entranceB=p=>btn(say(PLACES[p].name),()=>enter(p),{l:say('Walk into: {0}',say(PLACES[p].name))});
// the apartments of one floor, from the Motzkin Street side to the Hayun Street side
function onFloor(id,f,on){const r=el('div',{className:'row',role:'group'});r.setAttribute('aria-label',say('Choose an apartment'));for(const[z,n]of Object.entries(lvl[id].apts)){const b=btn(say('Apt {0}',n),()=>f(n),{...(on===undefined?{}:{on:n===on}),l:say('Apartment {0}: {1}',n,say(side[z]))});b.style.flex='1 0 auto';r.append(b)}return r}
// the garage is its own page: spots, driving in and out, the walk to the elevators. It ranks the spots for the apartment someone picked,
// but not for the one shown only because nothing was picked yet (st.auto)
const garageB=(t,floor)=>{const q=new URLSearchParams;if(st.n&&!st.auto)q.set('apt',st.n);if(floor)q.set('floor',floor);return el('a',{className:'btn',href:'garage/'+(String(q)&&'?'+q),textContent:t})};
function facts(){const a=apt(),p=el('p',{className:'facts'});const t=a.lv.map(id=>M.area[lvl[id].plan][a.z]),tot=t.reduce((s,q)=>s+q[0],0),bal=t.reduce((s,q)=>s+q[2],0);p.append(el('b',{textContent:m2(tot)}),say(' with walls, '),el('b',{textContent:m2(bal)}),say(a.n===2?' garden terrace':a.lv.length>1&&a.z!=='M'?' roof terrace':' balcony'));return p}
// a walk into an entrance starts on the street, an apartment in its first room
const firstRoom=()=>aptRooms().find(r=>r.street)||aptRooms()[0];
function setMode(m){N.leave();const was=st.mode;if(m!=='walk')st.place=null;if(!st.place&&!st.n&&(m==='apt'||m==='walk')){st.n=1;st.auto=true}st.mode=m;if(m==='walk'){if(st.place){const r=firstRoom(),[x,y,a]=r.spot;Object.assign(walk,{x,y,yaw:a,room:r})}else st.lv=aptLv();walk.z=walk.gz=0}walk.out=false;rebuild();if(m==='walk'){goRoom(firstRoom())}else frame(was==='walk');}
// the floors view opens on the floor someone is on, so read it before the entrance is let go
const open=(m,change={})=>{change={place:null,...(m==='floors'&&st.mode!=='floors'&&(st.place||st.n)?{floor:aptLv()}:{}),...change};go({mode:m,...change},()=>{Object.assign(st,change);setMode(m)})};
// On phones, and in short windows, the menu keeps one row of controls above the view buttons; the rest opens with the arrow.
const compact=()=>innerWidth<900||innerHeight<=480;let more=!compact(),wasCompact=compact(),shownFor='';
// the height of the closed menu: opening it covers the picture for a moment and does not move it
const small=()=>$('#dock').offsetHeight-(compact()?$('#extra').offsetHeight:0);
$('#more').onclick=()=>{more=!more;ui()};
const mapCredit=()=>el('p',{className:'credit',dir:'ltr'},el('a',{href:'https://www.openstreetmap.org/copyright',target:'_blank',rel:'noopener',textContent:'© OpenStreetMap'}),', Overture Maps, ',el('a',{href:CITY,target:'_blank',rel:'noopener',textContent:say('Petah Tikva Municipality')}));
function ui(){const X=$('#ctx'),E=$('#extra'),all=()=>[...X.querySelectorAll('button,select,a'),...E.querySelectorAll('button,select,a')],F=document.activeElement,had=X.contains(F)||E.contains(F)?[F.tagName,F.getAttribute('aria-label')||(F.tagName==='SELECT'?'':F.textContent),all().indexOf(F)]:null;
 const m=st.mode,a=apt(),phone=compact(),now=[m,st.place,!!st.view,!!st.tour].join();if(now!==shownFor){shownFor=now;if(phone)more=false}
 X.textContent=E.textContent='';for(const b of $('#tabs').children)b.setAttribute('aria-pressed',b.dataset.m===m);N.address();$('#joy').hidden=m!=='walk'||st.view||!!st.tour;$('#zoom').hidden=st.view||!!st.tour;$('#sunb').hidden=m==='apt'||!!st.tour;if(m==='apt'||st.tour)sunPanel(false);
 $('#place').hidden=m!=='walk';if(m==='walk')$('#sub').textContent=aptRooms().includes(walk.room)?subtitle(walk.room):'';
 const row=(...k)=>el('div',{className:'row'},...k),wrap=(...k)=>el('div',{className:'row wrap'},...k),scroll=(...k)=>el('div',{className:'scroll'},...k);
 if(st.tour)N.tourUI(X);else if(st.view)N.viewUI(X,E);
 else if(m==='building'){if(fresh()&&!phone)X.append(el('div',{className:'pickme'},el('h2',{textContent:say('Pick an apartment')}),el('p',{textContent:say('Tap it on the building or choose it here.')})));
  X.append(el('div',{className:'row'+(fresh()?' first':'')},chooser(),...(picked()?[btn(say('Go in'),()=>open('walk'),{p:1})]:[])));if(picked())E.append(facts());
  E.append(wrap(N.tourB(),entranceB('M'),entranceB('H'),garageB(say('Parking garage'))),el('p',{className:'credit',textContent:say('Finishes, shower cabins and planting are illustrative until the builder confirms them.')}),el('div',{className:'row cr'},N.sourcesB(),mapCredit()));
  // the map data must be credited where it shows, so on a phone this small line stays while the menu is closed
  if(phone){const c=mapCredit();c.classList.add('over');X.append(c)}}
 else if(m==='floors'){const s=scroll();for(const l of[...M.levels])s.append(btn({B3:ltr('−3'),B2:ltr('−2'),B1:ltr('−1'),G:say('Ground'),R:say('Roof')}[l.id]||l.id,()=>go({floor:l.id},()=>{st.floor=l.id;const nn=st.n&&Object.entries(l.apts).find(([z])=>z===apt().z);if(nn){st.n=nn[1];st.lv=l.id}rebuild();frame()}),{on:l.id===st.floor,l:fname(l.id)}));X.append(s);requestAnimationFrame(()=>centre(s));
  if(st.floor==='B1'||st.floor==='G')E.append(el('p',{className:'facts',textContent:say(st.floor==='G'?'Ground floor, level with Hayun St':'Basement 1 and the Motzkin St lobby')}));
  if(!/^[BR]/.test(st.floor))E.append(onFloor(st.floor,n=>{st.sel=true;st.auto=false;open('apt',{n,lv:st.floor})}));
  const k=[];if(BYLEVEL[st.floor])k.push(entranceB(BYLEVEL[st.floor]));if(/^B/.test(st.floor))k.push(garageB(say('Parking spots and driving in'),'-'+st.floor[1]));if(!/^[BR]/.test(st.floor))k.push(furnB(),cutB());if(k.length)E.append(wrap(...k))}
 else if(m==='apt'){X.append(row(chooser(),btn(say('Room sizes'),sizes)));const r=wrap(furnB(),cutB(),pointsB());if(a.lv.length>1)for(const i of a.lv)r.append(btn(say('Floor {0}',i),()=>go({lv:i},()=>{st.lv=i;rebuild();frame()}),{on:i===aptLv()}));const f=row(facts(),N.shareB());f.classList.add('ends');E.append(f,r)}
 else{const s=scroll();if(a.lv?.length>1&&!st.place)for(const i of a.lv)if(i!==aptLv())s.append(btn(say(i==='10'?'Stairs up':'Stairs down'),()=>go({lv:i},()=>{st.lv=i;rebuild();goRoom(aptRooms()[0])}),{p:1}));const cnt={};aptRooms().forEach((r,i)=>{if(r.quiet)return;const n=say(rname(r));cnt[n]=(cnt[n]||0)+1;const b=btn(n+(cnt[n]>1?' '+cnt[n]:''),()=>goRoom(r),{on:r===walk.room});b.dataset.room=i;s.append(b)});X.append(s);requestAnimationFrame(()=>centre(s));
  E.append(row(chooser(),N.shareB()),wrap(furnB(),...(st.place?[doorsB(),mailB()]:[N.viewB()])));if(st.place)E.append(el('p',{className:'credit',textContent:say('The plans show the rooms, cupboards, bins and bicycles. The mailboxes, their position and the equipment are illustrative.')+(st.place==='M'?' '+say('The tram line and its stop come from the map. How they look and how often a tram comes are illustrative.'):'')}))}
 const extra=E.childNodes.length>0;E.hidden=!more||!extra;$('#more').hidden=!extra;$('#more').setAttribute('aria-expanded',String(more));$('#dock').classList.toggle('more',more&&extra);
 if(had){const c=all().filter(e=>e.offsetParent),k=c.find(e=>e.tagName===had[0]&&(e.getAttribute('aria-label')||(e.tagName==='SELECT'?'':e.textContent))===had[1])||(X.dataset.m===m?c[Math.min(had[2],c.length-1)]:$('#tabs [aria-pressed=true]'));k?.focus({preventScroll:true})}X.dataset.m=m;
 document.documentElement.style.setProperty('--dockh',$('#dock').offsetHeight+'px')}
let back=null;
function sheet(title,...k){back=document.activeElement;for(const e of behind())e.inert=true;const c=$('#shc');c.textContent='';const x=btn(say('Close'),close_);c.append(el('div',{className:'shx'},el('h2',{id:'sht',textContent:title}),x),...k);$('#sheet').hidden=false;c.scrollTop=0;x.focus()}
const behind=()=>[canvas,$('#top'),$('#joy'),$('#zoom'),$('#dock')];
function close_(){if($('#sheet').hidden)return;$('#sheet').hidden=true;for(const e of behind())e.inert=false;back?.focus?.()}
$('#sheet').onclick=e=>{if(e.target.id==='sheet')close_()};addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#sheet').hidden)close_();else if(!$('#sun').hidden){const f=$('#sun').contains(document.activeElement);sunPanel(false);light();if(f)$('#sunb').focus()}});
function sizes(){const a=apt(),t=el('table',{},el('tr',{},...['Room','Size','Area'].map(h=>el('th',{textContent:say(h)}))));for(const id of a.lv){const p=M.plans[lvl[id].plan];if(a.lv.length>1)t.append(el('tr',{},el('th',{colSpan:3,textContent:say('Floor {0}',id)})));for(const r of p.rooms.filter(r=>r.z===a.z))t.append(el('tr',{},el('td',{textContent:say(rname(r))}),el('td',{textContent:r.out||!rect(r)?say('irregular'):dims(r.b,2)}),el('td',{textContent:m2(r.a)})))}
 sheet(say('Apartment {0}',a.n),facts(),t,el('p',{textContent:say('Total and balcony areas are from the architect’s table of 7 December 2026, based on the permit plans.')}),el('p',{textContent:say('Measured between unfinished walls in the drawings. Ceiling height is {0}, before any lowered ceilings.',say(a.lv[0]==='9'?'2.70 m on floor 9 and 2.67 m on floor 10':a.lv[0]==='G'?'2.70 m or more':'2.67 m'))}))}
function sunPanel(on){$('#sun').hidden=!on;$('#sunb').setAttribute('aria-expanded',String(on));if(!on)play(false)}
$('#sunb').onclick=()=>{sunPanel($('#sun').hidden);light()};
$('#eveb').onclick=()=>{play(false);const[,b]=dayOf(st.season);st.hour=$('#eveb').getAttribute('aria-pressed')==='true'?9.5:b+.75;$('#hr').value=st.hour;light()};
$('#hr').oninput=e=>{play(false);st.hour=+e.target.value;light()};
function play(on){if(on===st.play)return;st.play=on;const b=$('#play');b.textContent=say(on?'Stop':'Play the day');b.setAttribute('aria-pressed',String(on));$('#sun').classList.toggle('playing',on);if(on){const[a,z]=dayOf(st.season);if(st.hour>z-.1||st.hour<a-.5)st.hour=a-.3}else envKey='';kick()}
$('#play').onclick=()=>{play(!st.play);light()};
const seas=()=>{$('#seas').replaceChildren(...SEAS.map((s,i)=>btn(say(s[0]),()=>{st.season=i;seas();light()},{on:i===st.season})));for(const b of $('#seas').children)b.style.cssText='flex:1;padding:0 2px;font-size:13px;min-width:0'};seas();
$('#tabs').onclick=e=>{const m=e.target.dataset?.m;if(m)open(m,m==='walk'&&st.place?{place:st.place}:{})};
// ---------- input
const ptr=new Map;let moved=0,downAt=0,pd=0,mid=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1){moved=0;downAt=e.timeStamp}else moved=99;pd=0;mid=null;Object.assign(goal,{yaw:orb.yaw,pitch:orb.pitch,dist:orb.dist});goal.t.copy(orb.t)});
canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
 if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd){zoom(pd/d);if(st.mode!=='walk')pan(c[0]-mid[0],c[1]-mid[1])}pd=d;mid=c}
 else if(st.mode==='walk'){const k=e.pointerType==='mouse'&&!walk.out?MOUSE*cam.fov*RAD/innerHeight:.0045;if(st.tour)return void N.look(dx*k/.0045,dy*k/.0045);walk.yaw+=dx*k;walk.pitch=Math.max(-1.1,Math.min(1.1,walk.pitch+dy*k))}
 else if(e.buttons===2||e.shiftKey)pan(dx,dy);
 else{orb.yaw-=dx*.006;orb.pitch=Math.max(st.mode==='building'?-.02:.12,Math.min(1.5,orb.pitch+dy*.005));goal.yaw=orb.yaw;goal.pitch=orb.pitch}kick()});
const up=e=>{if(!ptr.delete(e.pointerId))return;pd=0;if(e.type==='pointerup'&&moved<9&&!(st.mode==='walk'&&e.pointerType==='mouse'&&(e.button||moved>4||e.timeStamp-downAt>400)))tap(e.clientX,e.clientY)};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();if(st.tour||st.view)return;if(st.mode!=='walk')return zoom(Math.exp(e.deltaY*.0012));if(e.ctrlKey)return zoom(Math.exp(e.deltaY*.006)); // ctrl: a trackpad pinch
 // a brush of the trackpad must not throw a walker out of the room: gentler, nothing while walking, and leaving
 // or entering the view from above takes a new scroll after a pause
 if(walk.go)return;const fresh=e.timeStamp-wheelAt>250;wheelAt=e.timeStamp;if(fresh)wheelIn=walk.gz<OUT;const f=Math.exp(e.deltaY*(wheelIn?.0006:.0012)),z=walk.gz+Math.log2(f)*1.15;
 if(wheelIn?z>1&&walk.gz<.999:z<OUT&&walk.gz>OUT+.001){walk.gz=wheelIn?1-1e-4:OUT;kick()}else if((wheelIn?z>1:z<OUT)&&!fresh){}else zoom(f)},{passive:false});let wheelAt=0,wheelIn=true;
function zoom(f){if(st.tour||st.view)return;if(st.mode==='walk'){let z=walk.gz+Math.log2(f)*1.15;if(z>1&&walk.gz<=1)z=OUT+.12;else if(z<OUT&&walk.gz>=OUT)z=.72;walk.gz=Math.max(-1,Math.min(OUT+1.75,z));kick();return}orb.dist=goal.dist=Math.max(4,Math.min(170,orb.dist*f));kick()}
function pan(dx,dy){const s=orb.dist*.0011*(st.mode==='building'?1:1),r=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),u=st.mode==='building'?new T.Vector3(0,1,0):new T.Vector3(-Math.sin(orb.yaw),0,-Math.cos(orb.yaw));orb.t.addScaledVector(r,-dx*s).addScaledVector(u,dy*s);orb.t.x=Math.max(-15,Math.min(55,orb.t.x));orb.t.z=Math.max(-25,Math.min(18,orb.t.z));orb.t.y=Math.max(-10,Math.min(40,orb.t.y));goal.t.copy(orb.t);kick()}
const rc=new T.Raycaster;
// through the front door in a straight line, or straight to the lobby when a planting bed or a wall is in between
function walkIn(){const[x,y]=PLACES[st.place].way,n=Math.ceil(Math.hypot(x-walk.x,y-walk.y)/10);for(let i=1;i<=n;i++)if(!free(walk.x+(x-walk.x)*i/n,walk.y+(y-walk.y)*i/n))return goRoom(aptRooms()[0]);walk.to=[x,y];walk.stuck=0;kick()}
function tap(x,y){if(st.tour||st.view)return;for(const l of lbs)if(l.to&&l.e.style.visibility==='visible'){const b=l.e.getBoundingClientRect();if(x>b.left-8&&x<b.right+8&&y>b.top-8&&y<b.bottom+8)return l.to()}rc.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);
 if(st.mode==='building'||st.mode==='floors'){picks.updateMatrixWorld(true);const ps=picks.children.filter(p=>st.mode==='building'||lvl[st.floor].apts[M.plans[lvl[st.floor].plan]&&APT[p.userData.n].z]===p.userData.n&&Math.abs(p.position.y-lvl[st.floor].ffl*C)<.01);for(const p of ps)p.material.side=T.FrontSide;const h=rc.intersectObjects(ps)[0];if(h){const n=h.object.userData.n;st.sel=true;st.auto=false;if(st.mode==='floors')open('apt',{n,lv:st.floor});else{st.n=n;st.lv=null;rebuild()}}}
 else if(st.mode==='walk'){const l=lvl[aptLv()],b=rise(),P=new T.Plane(new T.Vector3(0,1,0),-(l.ffl+b)*C),q=rc.ray.intersectPlane(P,new T.Vector3);if(q){walk.to=[q.x/C,-q.z/C];walk.stuck=0}}kick()}
const keys={};addEventListener('keydown',e=>{if(!$('#sheet').hidden||e.metaKey||e.ctrlKey||e.altKey)return;
 // a list or the time slider keeps its arrows, but letters still walk
 if(/INPUT|SELECT/.test(e.target.tagName)){if(st.mode!=='walk'||!/^Key[WASDQE]$/.test(e.code))return;e.preventDefault()}
 keys[e.code]=1;if(/^Arrow/.test(e.code)&&(st.mode==='walk'||e.target===canvas))e.preventDefault();if(st.mode==='walk'){if(e.key==='+'||e.key==='=')zoom(.75);if(e.key==='-')zoom(1.34)}if(st.mode!=='walk'&&e.target===canvas){const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.code];if(k){orb.yaw+=k[0];orb.pitch=Math.max(0,Math.min(1.5,orb.pitch+k[1]));goal.yaw=orb.yaw;goal.pitch=orb.pitch}if(e.key==='+'||e.key==='=')zoom(.88);if(e.key==='-')zoom(1.14)}kick()});const letGo=()=>{for(const k in keys)keys[k]=0};
// macOS sends no keyup for a key released while Cmd is down
addEventListener('keyup',e=>{keys[e.code]=0;if(e.key==='Meta')letGo()});addEventListener('blur',letGo);document.addEventListener('visibilitychange',letGo);
$('#zin').onclick=()=>{zoom(st.mode==='walk'?.7:.8)};$('#zout').onclick=()=>{zoom(st.mode==='walk'?1.43:1.25)};
const joy=$('#joy'),nub=$('#nub'),jv=[0,0];const jm=e=>{const b=joy.getBoundingClientRect();let x=(e.clientX-b.left-56)/42,y=(e.clientY-b.top-56)/42;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jv[0]=x;jv[1]=y;nub.style.transform=`translate(${x*32}px,${y*32}px)`;kick()},je=()=>{jv[0]=jv[1]=0;nub.style.transform=''};
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);jm(e)};joy.onpointermove=e=>{if(e.buttons||e.pressure)jm(e)};joy.onpointerup=joy.onpointercancel=je;
// Walking. Speeds in cm/s, turns in rad/s. Speed and turn build up and die away over about a tenth of a second, so a
// short press is a small step. MOUSE: how much further than the cursor the room turns.
const MOUSE=1.5,KEYV=135,TAPV=160,JOYV=170,KEYTURN=1.15,JOYTURN=.825;
function halt(){walk.vx=walk.vy=walk.turn=0;walk.go=0}
// the wall in the way of a step, as a unit vector along it
function wallAt(x,y,dx,dy){let t=2,w=null;for(const P of floorOf()){if(!inP(x,y,P))continue;
 for(const r of P)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const ex=r[i]-r[j],ey=r[i+1]-r[j+1],D=dx*ey-dy*ex;if(!D)continue;const ax=r[j]-x,ay=r[j+1]-y,u=(ax*ey-ay*ex)/D,v=(ax*dy-ay*dx)/D;if(u>=0&&u<=1&&v>=0&&v<=1&&u<t){t=u;const l=Math.hypot(ex,ey);w=[ex/l,ey/l]}}}return w}
// one short step; returns how far it got. Blocked: slide along the wall; square against it: ease over to a doorway nearby
function move(dx,dy){const to=(a,b)=>{if(!free(walk.x+a,walk.y+b))return 0;walk.x+=a;walk.y+=b;return Math.hypot(a,b)};let n=to(dx,dy);if(n)return n;
 const L=Math.hypot(dx,dy),w=wallAt(walk.x,walk.y,dx,dy);if(!w)return 0;const c=dx*w[0]+dy*w[1],sx=w[0]*c,sy=w[1]*c;
 const slide=()=>{const n=to(sx,sy);if(n)return n;const q=wallAt(walk.x,walk.y,sx,sy);if(!q)return 0;const k=dx*q[0]+dy*q[1];return Math.abs(k)>L*.1?to(q[0]*k,q[1]*k):0};
 if(Math.abs(c)>L*.35)return slide();
 const ux=dx/L,uy=dy/L;for(let o=6;o<=30;o+=6)for(const g of[1,-1]){const a=w[0]*g,b=w[1]*g;let ok=true;for(let i=6;i<=o&&ok;i+=6)ok=free(walk.x+a*i,walk.y+b*i);for(let i=10;i<=50&&ok;i+=10)ok=free(walk.x+a*o+ux*i,walk.y+b*o+uy*i);if(ok&&(n=to(a*L*.6,b*L*.6)))return n}
 return Math.abs(c)>L*.08?slide():0}
function step(dt){const on=(a,b)=>keys[a]||keys[b]?1:0,ease=(v,to,tau)=>calm?to:to+(v-to)*Math.exp(-dt/tau);
 if(st.view){walk.vx=walk.vy=0;walk.to=null}
 const kf=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),ks=(keys.KeyD?1:0)-(keys.KeyA?1:0),kn=Math.max(1,Math.hypot(kf,ks));
 const f=st.view?0:kf/kn*KEYV-jv[1]*JOYV,s=st.view?0:ks/kn*KEYV+jv[0]*.55*JOYV,t=(on('ArrowRight','KeyE')-on('ArrowLeft','KeyQ'))*KEYTURN+(st.view?0:jv[0]*JOYTURN);let act=false;
 walk.turn=ease(walk.turn,t,t?.09:.05);if(!t&&Math.abs(walk.turn)<.01)walk.turn=0;if(walk.turn){walk.yaw-=walk.turn*dt;act=true}
 let vx=Math.cos(walk.yaw)*f+Math.sin(walk.yaw)*s,vy=Math.sin(walk.yaw)*f-Math.cos(walk.yaw)*s;
 if(f||s)walk.to=null;else if(walk.to){const dx=walk.to[0]-walk.x,dy=walk.to[1]-walk.y,d=Math.hypot(dx,dy);if(d<4)walk.to=null;else{const v=Math.min(TAPV,20+d*4);vx=dx/d*v;vy=dy/d*v}}
 // on the long way through the streets the pace picks up while someone keeps going
 const want=vx||vy;walk.run=want&&away(walk.x,walk.y)?Math.min(walk.y>17400?.25:1,(walk.run||0)+dt/3):0;if(walk.run){const q=1+1.7*walk.run;vx*=q;vy*=q}
 // never past a tapped point, or it would be walked across for ever
 if(walk.to){const d=Math.hypot(walk.to[0]-walk.x,walk.to[1]-walk.y),v=Math.hypot(vx,vy)*dt;if(v>d){vx*=d/v;vy*=d/v}}
 walk.vx=ease(walk.vx,vx,want?.09:.05);walk.vy=ease(walk.vy,vy,want?.09:.05);const v=Math.hypot(walk.vx,walk.vy);walk.go=0;
 if(!want&&v<3)walk.vx=walk.vy=0;
 else if(v){const F=Math.atan2(walk.vy,walk.vx);let D=F-(walk.face??walk.yaw);D=Math.atan2(Math.sin(D),Math.cos(D));walk.face=(walk.face??walk.yaw)+D*Math.min(1,dt*10);
  const n=Math.ceil(v*dt/3);let got=0;for(let i=0;i<n;i++)got+=move(walk.vx*dt/n,walk.vy*dt/n);
  if(got){act=true;walk.go=1;walk.phase+=dt*8.5}else walk.vx=walk.vy=0;
  // a walk to a tapped point ends when a wall keeps it from getting there
  if(walk.to){walk.stuck=got<v*dt*.3?walk.stuck+dt:0;if(walk.stuck>.3)walk.to=null}}
 const h=rise();if(walk.lift!==h){walk.lift=st.view||Math.abs(h-walk.lift)<.3?h:ease(walk.lift,h,.1);act=true}
 return act}
// ---------- sharpness against speed
// A large Retina screen is up to 20 million pixels, more than many graphics chips can draw 60 times a second. While
// the picture moves it is drawn with fewer pixels if it has to be; half a second after it stops it is sharp again.
const fullRes=()=>Math.min(devicePixelRatio,2),motionRes=()=>Math.max(Math.min(1,fullRes()),Math.min(fullRes()*pace.k,Math.sqrt(8e6/(innerWidth*innerHeight))));
const pace={k:1,win:[],was:0,tries:0,off:false,at:0,run:0};
function setRes(r){if(Math.abs(R.getPixelRatio()-r)<.01)return;R.setPixelRatio(r);pace.win=[];pace.run=0;kick()}
function measure(gap){if(pace.off||fly&&!fly.go||st.play||jobs.length||++pace.run<6)return;pace.win.push(gap);if(pace.win.length<40)return;
 const w=pace.win,mean=w.reduce((a,b)=>a+b)/w.length,slow=w.filter(g=>g>21).length;pace.win=[];
 if(slow<=4){pace.was=pace.tries=0;return}
 // two rounds of fewer pixels did not help: something else sets the pace (a phone saving power), so keep them all
 if(pace.was){if(mean<=pace.was*.93)pace.tries=0;else if(++pace.tries>1){pace.k=1;pace.off=true;return}}else pace.was=mean;
 if(motionRes()>Math.min(1,fullRes())+.01)pace.k=motionRes()*.75/fullRes()}
// ---------- life in the street: the light rail (tram.js), children in the playground on Motzkin Street (kids.js) and cats at both entrances (cats.js). Asked for only
// when someone stands outside at an entrance. Their clock runs on, but the picture is drawn again only while something that moves is in it.
let playing=null,rail=null,toStop=null;const life={},asked={},fr=new T.Frustum,fm=new T.Matrix4,yardAt=new T.Vector3(39.5,-1.8,19.5);let lifeSeen=false;
// after a failed download it is asked for twice more, under another address, since browsers may remember the failure
function bring(k,make){const n=asked[k]??=0;if(n<0||n>2)return;asked[k]=-1;setTimeout(async()=>{try{const a=await make(n?'&again='+n:'');a.tick(.01,walk);await R.compileAsync(a.group,cam,S);S.add(a.group);life[k]=a;if(k==='kids')playing=a;if(k==='rail'){rail=a;R.shadowMap.needsUpdate=true;if(toStop&&aptRooms().includes(toStop))goRoom(toStop)}kick()}catch(e){console.warn(e);asked[k]=n+1}},n?8000:1200)}
const outThere=()=>st.mode==='walk'&&st.place==='M'&&!st.tour&&(st.far||walk.out);
function living(dt){const on=st.mode==='walk'&&!!st.place&&st.far&&!st.tour;if(rail)rail.group.visible=site.visible;
 // the tram line: on the way there, and in the view over the building once everything else is in
 if(!rail&&(st.mode==='walk'&&st.place==='M'||st.mode==='building'&&!fly&&!jobs.length&&!$('#load')&&performance.now()>6000))bring('rail',async r=>{const m=await import('./tram.js?v=203'+r),t=m.trams(m=>outside(m),{eve:()=>OL.oEve.value});return Object.assign(t,{ground:m.ground,WALK:m.WALK})});
 for(const k in life)if(k!=='rail')life[k].group.visible=on&&(k==='kids'?st.place==='M':k===st.place);
 // the trams run on for someone looking at themselves from above, too
 fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(fm);let seen=false;const p=st.place;
 if(rail&&outThere()){rail.tick(dt,walk);if(walk.y>3000)seen=rail.seen(fr,cam.position)}
 if(!on){const was=lifeSeen;lifeSeen=seen;return was||seen}
 if(p==='M')bring('kids',async r=>(await import('./kids.js?v=203'+r)).kids(m=>outside(m)));
 bring(p,async r=>(await import('./cats.js?v=203'+r)).cats(m=>outside(m),{place:p,areas:()=>lobbyAreas(p,st.furn,st.doors),ground:(x,y)=>ground(p,x,y),ffl:lvl[PLACES[p].lv[0]].ffl,outdoors:(x,y)=>PLACES[p].out(x,y,30),people:()=>p==='M'&&playing?playing.now:[]}));
 
 if(p==='M'&&playing&&cam.position.distanceTo(yardAt)<60){playing.tick(dt,walk);seen=playing.seen(fr)}if(life[p]){life[p].tick(dt,walk);seen=life[p].seen(fr,cam.position)||seen}
 const was=lifeSeen;lifeSeen=seen;return was||seen} // one more picture after the last of them has left it
// ---------- the first visit: a short flight over the neighbourhood that ends at our building, then a sweep over its apartments
let fly=null,painted=()=>{};
function intro(){if(location.search||!fresh())return;try{if(localStorage.getItem('flown'))return}catch{}
 if(calm){flown();return hint()}
 fly={u:0,go:false,s:{yaw:goal.yaw-2.1,pitch:.62,dist:235,t:new T.Vector3(14,4,-10)}};document.body.classList.add('flying');aloft(0);
 // set off once the light and the surfaces are in, or after a moment if the connection is slow
 const all=Promise.all([lit,new Promise(r=>{painted=r})]);Promise.race([all,new Promise(r=>setTimeout(r,2500))]).then(()=>{if(fly)fly.go=true;kick()})}
// the flight ends where the camera would stand anyway, also when the phone is turned on the way
function aloft(u){const{s}=fly,e=goal,k=u*u*u*(u*(u*6-15)+10);orb.yaw=s.yaw+(e.yaw-s.yaw)*(1-(1-u)**2.2);orb.pitch=s.pitch+(e.pitch-s.pitch)*k;orb.dist=s.dist+(e.dist-s.dist)*k;orb.t.lerpVectors(s.t,e.t,k)}
function flight(dt){if(!fly.go||$('#load'))return;fly.u=Math.min(1,fly.u+Math.min(dt,.25)/5.5);aloft(fly.u);dirty=true;if(fly.u>=1){land();sweep()}}
const flown=()=>{try{localStorage.setItem('flown','1')}catch{}};
// the open menu says this in words; the closed one on a phone has only the list
const hint=()=>{if(compact()&&fresh())N.toast(say('Tap an apartment to select it'),6000)};
function land(){fly=null;flown();hint();document.body.classList.remove('flying');kick()}
// light up the apartments floor by floor, to show that they can be picked
const glow=new T.Group;S.add(glow);
function sweep(i=0){const lv=[...M.levels].filter(l=>Object.keys(l.apts).length),l=lv[i];glow.clear();kick();if(!l||!fresh())return;for(const p of picks.children)if(Math.abs(p.position.y-l.ffl*C)<.01){const h=new T.Mesh(p.geometry,hiM);h.position.copy(p.position);h.renderOrder=3;glow.add(h)}setTimeout(sweep,130,i+1)}
// a touch anywhere ends the flight; it does not pick what happens to be under the finger
for(const k of['pointerdown','wheel','keydown'])addEventListener(k,e=>{if(!fly)return;land();if(k==='keydown')e.stopImmediatePropagation();else if(e.target===canvas){e.stopPropagation();if(k==='wheel')e.preventDefault()}},{capture:true,passive:false});
let last=0,beat=0;
function loop(t){requestAnimationFrame(loop);const gap=t-last,dt=Math.min(.1,gap/1000||.016);last=t;if(hold)return;
 if(st.play&&t-beat>45){const[a,b]=dayOf(st.season);st.hour+=Math.min(.12,(t-beat)/1000)*(b-a+.6)/18;beat=t;if(st.hour>b+.3)st.hour=a-.3;$('#hr').value=st.hour;light()}
 if(st.tour){halt();walk.lift=rise();if(N.tick(dt))dirty=true}
 else if(st.mode==='walk'){const was=walk.go;if(N.eyeOff(dt))dirty=true;if(step(dt)||was!==walk.go)dirty=true;const d=walk.gz-walk.z;if(Math.abs(d)>.002){walk.z+=d*(1-Math.exp(-dt*7));if(Math.abs(walk.gz-walk.z)<=.002)walk.z=walk.gz;const o=walk.z>=1;if(o!==walk.out){walk.out=o;walk.face=walk.yaw;rebuild()}lens();dirty=true}if(st.place)crossed(18);shades()}
 else if(fly)flight(gap/1000);
 else{const k=1-Math.exp(-dt*6),e=Math.abs(goal.yaw-orb.yaw)+Math.abs(goal.pitch-orb.pitch)+Math.abs(goal.dist-orb.dist)*.1+goal.t.distanceTo(orb.t)*.1;if(e>.001){orb.yaw+=(goal.yaw-orb.yaw)*k;orb.pitch+=(goal.pitch-orb.pitch)*k;orb.dist+=(goal.dist-orb.dist)*k;orb.t.lerp(goal.t,k);dirty=true}}
 if(living(dt))dirty=true;
 if(!dirty){pace.run=0;pace.win=[];if(t-pace.at>500&&!ptr.size)setRes(fullRes());if(!dirty)return}
 else if(t-pace.at<Math.max(120,gap*2)){measure(gap);setRes(motionRes())}
 dirty=false;pace.at=t;cutU.value.set(st.mode==='floors'?20:orb.t.x,orb.t.y,st.mode==='floors'?-4:orb.t.z,st.mode==='floors'?2:1);if(st.mode==='walk'){if(walk.out)cutU.value.set(walk.x*C,lvl[aptLv()].ffl*C,-walk.y*C,2);else cutU.value.w=0}place();reflect();R.render(S,cam);putLabels();N.moveMap();settle()}
// lens: what a zoom changes. size also sets up the canvas again, which costs a frame
let dockH=0;function size(){dockH=small();R.setSize(innerWidth,innerHeight,false);lens();document.documentElement.style.setProperty('--dockh',$('#dock').offsetHeight+'px');kick()}
function lens(){const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=st.mode==='walk'?(walk.out?50:walk.z>0?66+Math.min(walk.z,1)*26:66+walk.z*32):w/h<.85?48:42;const d=h<=480?78:dockH+10,wide=w>=900;cam.setViewOffset(w,h,wide&&st.mode!=='walk'?(document.documentElement.dir==='rtl'?190:-190):0,wide?0:st.mode==='walk'?Math.round(d*.3):Math.round((d-78)/2),w,h);cam.updateProjectionMatrix()}
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());canvas.addEventListener('webglcontextrestored',()=>{envOut=new T.PMREMGenerator(R).fromScene(envS,.02).texture;envs.clear();envIn=mirror=null;bake=null;envKey='';hold=true;light();size();warmed()});
addEventListener('resize',()=>{if(compact()!==wasCompact){wasCompact=compact();more=!wasCompact;ui()}size();if(st.mode!=='walk')refit(true)});new ResizeObserver(size).observe($('#dock'));
const _set=setMode;setMode=function(m){_set(m);size()};
function setLang(l){lang=l;try{localStorage.setItem('lang',l)}catch{}const h=document.documentElement;h.lang=l;h.dir=l==='he'?'rtl':'ltr';document.title=say('Motzkin 5 building model');
 for(const e of document.querySelectorAll('[data-t]'))e.textContent=say(e.dataset.t);for(const e of document.querySelectorAll('[data-l]')){e.title=say(e.dataset.l);e.setAttribute('aria-label',e.title)}$('#zin').setAttribute('aria-label',say('Zoom in'));$('#zout').setAttribute('aria-label',say('Zoom out'));canvas.setAttribute('aria-label',say('3D model of the building. Drag to turn, pinch or scroll to zoom.'));$('#tabs').setAttribute('aria-label',say('View'));$('#lang').setAttribute('aria-label',say('Language'));N.relabel();$('#map').setAttribute('aria-label',say('Map'));seas();$('#play').textContent=say(st.play?'Stop':'Play the day');for(const d of signs)d()}
const N=nav({places:PLACES,st,M,lvl,APT,walk,say,el,btn,calm,go,kick,ui:()=>ui(),size:()=>size(),rebuild:()=>rebuild(),setMode:m=>setMode(m),goRoom,sheet,centre,close:close_,rname,fname,onFloor,lang:()=>lang,level:aptLv,rooms:aptRooms,eye:()=>{const l=lvl[aptLv()];return(l.ffl+(l.id==='G'&&walk.x>2531?35:0)+160)*C}});
$('#lang').append(...Object.entries(LANGS).map(([value,textContent])=>el('option',{value,textContent,lang:value})));$('#lang').value=lang;setLang(lang);
$('#lang').onchange=e=>{setLang(e.target.value);light();labels();ui();N.drawMap();size();if(st.mode==='apt'||st.mode==='floors')refit()};
{const v=N.openLink();if(PLACES[v]){st.place=v;setMode('walk')}else if(v)setMode(v==='apt'?v:'walk');else rebuild();if(v==='out')N.viewOn(false);N.opened()}size();if(st.mode!=='walk')frame(true);intro();warmed();requestAnimationFrame(loop);
setTimeout(()=>paintTextures(()=>{forgetEnvs();kick();painted()}),300);
// ---------- city sounds, fetched once the building is on screen
// how open to the street the spot is: 1 outdoors, 0 in a closed room; above a cut-open floor or apartment in between
const inRect=([a,b,c,d])=>walk.x>a&&walk.x<c&&walk.y>b&&walk.y<d;
function openAir(){if(st.mode==='building')return 1;if(st.mode==='floors')return/^B/.test(st.floor)?.1:.5;if(st.mode==='apt')return.5;if(walk.out)return.6;if(st.view)return 1;
 if(st.far)return Object.values(PLACES).some(p=>inRect(p.inside))?0:1;if(st.place)return PLACES[st.place].out(walk.x,walk.y,0)?1:0;return aptRooms().some(r=>r.out&&pip(walk.x,walk.y,r.ring))?1:0}
const sndEye=new T.Vector3,sndLook=new T.Vector3;
// over the whole building the ear is halfway between the camera and the building, or the street would be out of earshot
function hear(){sndEye.copy(cam.position);if(st.mode!=='walk')sndEye.lerp(orb.t,st.mode==='building'?.6:.3);cam.getWorldDirection(sndLook);return{eye:sndEye,look:sndLook,open:openAir(),high:Math.max(0,sndEye.y),hour:st.hour,sun:sunAt(st.hour,st.season).alt,warm:st.season>0,trams:rail&&outThere()?rail.heard():[]}}
let snd=null;const sndT=setInterval(()=>{if($('#load')||hold)return;clearInterval(sndT);import('./sound.js?v=203').then(m=>{snd=m.city({button:$('#sndb'),where:hear,trees:SUR.trees.map(([x,y])=>[x*C,-y*C])})}).catch(e=>console.warn(e))},400);
if(location.hostname==='localhost')window.__m={step,rail:()=>rail,living,playing:()=>playing,cats:()=>life[st.place],snd:()=>snd,hear,fly:()=>fly,pace,bake:()=>bake,envs,move,cubeT,GI,zoom,MAT,st,walk,orb,goal,setMode:m=>setMode(m),rebuild,frame,goRoom,aptRooms,kick,R,APT,free,S,cam,T,site,M,lvl,world,hi,light,play,around,labels,sun,N};
