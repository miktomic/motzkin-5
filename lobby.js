// The two street entrances: porch, lobby, cupboards, waste, gas and bicycle rooms.
// Positions, sizes, bin colours and bicycle places are read from the ground floor and basement 1 plans (URB-p0.pdf, URB-p-1.pdf).
// The plans name each cupboard and room but do not draw what is inside, so the equipment itself is illustrative.
// Plan units are cm; x runs toward Motzkin Street, y toward the west; heights are above the lobby floor.
import * as T from './three.module.min.js?v=188';
import {AREAS} from './lobby-walk.js?v=203';
import {SIDEWALK,YARD,inYard,yardZ} from './yard.js?v=203';
const C=.01,PI=Math.PI;
const rect=(a,b,c,d)=>[a,b,c,b,c,d,a,d];
const room=(name,ring,spot,o={})=>{let a=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<ring.length;i+=2){const j=(i+2)%ring.length;a+=ring[i]*ring[j+1]-ring[j]*ring[i+1];x0=Math.min(x0,ring[i]);x1=Math.max(x1,ring[i]);y0=Math.min(y0,ring[i+1]);y1=Math.max(y1,ring[i+1])}return{z:'L',labs:[[name]],ring,b:[x0,y0,x1,y1],a:Math.abs(a)/2e4,spot,up:0,...o}};
// straight lines between [x, height] pairs
const along=p=>x=>{if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const[a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*(x-a)/(c-a)}return p[p.length-1][1]};

export const PLACES={
 H:{id:'H',z:'LH',lv:['G'],H:305,gi:'lobby-h',name:'Hayun Street entrance',cups:[885,490,PI/2],mail:[540,465,PI/2],link:'hayun',way:[300,528],out:(x,y,m)=>x<220-m||y<-m||y>770+m,inside:[245,20,1320,750],
  // front: y above 400; the paved strip beside the building rises toward the back
  front:along([[-412,-16],[-15,-2],[220,-1]]),side:along([[-412,-16],[-7,-14],[388,-5],[989,5],[1598,15]]),
  rooms:[room('Lobby',[240,322,995,322,995,380,1180,380,1180,226,1320,226,1320,550,1050,550,1050,750,240,750],[300,530,-.05]),
   room('Porch',[-412,413,44,413,44,5,220,5,220,770,-198,770,-198,682,-412,682],[-330,545,0],{out:1}),
   room('Waste room',[485,20,925,20,925,300,485,300],[600,55,.75],{up:1}),room('Gas room',[245,25,460,25,460,295,245,295],[300,60,.9]),
   room('Stroller and bicycle room',[1015,30,1320,30,1320,205,1160,205,1160,360,1015,360],[1060,60,.72],{up:9}),
   room('Side path',[-412,-200,1598,-200,1598,0,-412,0],[760,-120,PI*.985],{out:1}),room('Street',[-896,-200,-412,-200,-412,950,-896,950],[-868,525,0,.02],{out:1,street:1})]},
 M:{id:'M',z:'LM',lv:['B1'],H:264,gi:'lobby-m',name:'Motzkin Street entrance',cups:[3375,660,-PI/2],mail:[3515,440,PI/2],link:'motzkin',way:[3600,530],out:(x,y,m)=>x>3720+m||y<-m||y>1140,inside:[2530,20,3700,730],
  front:along([[3720,-1],[3985,-2],[4200,-11],[4430,-25]]),side:along([[3145,11],[3530,9],[3740,-1],[4200,-11],[4430,-25]]),
  rooms:[room('Lobby',[2530,380,3270,380,3270,320,3700,320,3700,730,2490,730,2490,580,2530,580],[3640,560,PI]),
   room('Porch',[3720,0,4004,0,4004,341,4209,341,4209,414,4430,414,4430,661,3720,661],[4340,540,PI],{out:1}),
   room('Waste room',[3270,20,3550,20,3550,300,3270,300],[3480,60,2.2],{up:13}),room('Gas room',[3575,25,3695,25,3695,295,3575,295],[3632,50,PI/2],{up:10}),
   room('Stroller and bicycle room',[2965,30,3250,30,3250,360,2965,360],[3020,325,-.95]),
   room('Side path',[3145,-190,4430,-190,4430,-26,3720,-26,3720,0,3145,0],[4050,-110,PI],{out:1}),room('Street',[4430,-250,5000,-250,5000,950,4430,950],[4890,545,PI,.02],{out:1,street:1}),
   // further along the pavement: for whoever walks there, so no button leads to it (quiet)
   room('Street',SIDEWALK,[4680,-400,-PI/2],{out:1,quiet:1}),room('Playground',YARD,[4350,-1760,PI],{out:1,quiet:1}),
   // the light rail stop on Orlov Street (tram.js): it has a button but lies far off the small map (away)
   room('Tram stop',[9988,18044,3257,24430,2803,23950,9534,17564],[8001,19349,2.6,.02],{out:1,away:1}),room('Street',[3000,950,14000,950,14000,24400,3000,24400],[4760,1500,PI/2],{out:1,quiet:1})]}};
export const BYLEVEL={G:'H',B1:'M'};
const has=(r,x,y)=>{const g=r.ring;let c=false;for(let i=0,j=g.length-2;i<g.length;j=i,i+=2)if(g[i+1]>y!==g[j+1]>y&&x<(g[j]-g[i])*(y-g[i+1])/(g[j+1]-g[i+1])+g[i])c=!c;return c};
// height of the floor or paving under a person; the road beside the Motzkin Street pavement lies a kerb lower
export function ground(p,x,y){const P=PLACES[p];if(p==='M'&&inYard(x,y))return yardZ(x,y)+274;if(P.out(x,y,0))return p==='M'&&x>4630+(631-y)*.0565?-39:y<(p==='H'?300:0)&&!(x>-15&&x<220&&y>0)?P.side(x):P.front(x);return P.rooms.find(r=>!r.out&&has(r,x,y))?.up??0}
// where a person can walk: with furniture, and with the cupboard doors open
export const areas=(p,furn,open)=>AREAS[p][(furn?'f':'')+(open?'o':'')||'-'];

// ---------- what stands where
// cupboards along the lobby walls: [what, from, to, back, front]
const CUP={H:[['fire',760,830,750,695],['gas',840,890,750,695],['water',900,1050,750,695],['public',495,595,320,370],['meters',605,735,320,370],['meters',745,885,320,370],['comms',895,995,320,370]],
 M:[['meters',2490,2630,730,680],['public',2640,2740,730,680],['comms',2750,2955,715,680],['fire',2965,3035,730,680],['water',3270,3400,320,380],['gas',3410,3450,320,380]]};
const TITLE={fire:'Fire panel',gas:'Gas',water:'Water',public:'Public electricity',meters:'Electricity meters',comms:'Communications'};
// bins: [colour, middle x, wall y, side they face]
const BINS={H:[...['binG','binG','binG','binG','binG','binG','binO'].map((c,i)=>[c,521+i*60,298,-1]),...['binB','binB','binO','binO'].map((c,i)=>[c,703+i*60,22,1])],
 M:[...['binG','binG','binG','binO'].map((c,i)=>[c,3311+i*60,292,-1]),['binB',3310,28,1]]};
// bicycles: [place along the wall, wall, direction away from it, runs along]
const BIKES={H:[...[1063,1104,1137].map(x=>[x,360,-1,'x']),...[166,136,88,55].map(y=>[y,1320,-1,'y'])],M:[...[3104,3135,3184,3216].map(x=>[x,360,-1,'x']),...[2990,3021,3061,3110,3140,3181,3221].map(x=>[x,30,1,'x'])]};
const BIKES_OUT={H:[1262,1302,1334,1383,1414,1463,1494,1543,1574].map(x=>[x,-2,-1,'x']),M:[]};
const BENCH={H:[-184,722,-15,767],M:[4037,346,4207,390]},MOTO={H:[-78,-271,121,-172],M:[3145,-99,3344,0]};
// mailboxes, one for each apartment whose front door opens onto this side's lift and stairs. Not drawn on the plans: the place is a suggestion,
// on the long wall just inside the front door, clear of the cupboard doors, the lift, the stairs and the way out.
export const MAIL={H:{x:465,y:750,z:66,cols:5,ids:[2,4,5,7,8,10,11,13,14,16,17,19,20,22,23,25,26,28,29]},M:{x:3440,y:730,z:100,cols:5,ids:[1,3,6,9,12,15,18,21,24,27]}};
const BOXW=30,BOXH=24,BOXD=20,mailRows=p=>Math.ceil(MAIL[p].ids.length/MAIL[p].cols),mailAt=(p,i)=>{const{x,z,cols}=MAIL[p];return[x+i%cols*BOXW,z+(mailRows(p)-1-Math.floor(i/cols))*BOXH]};
// open door leaves: [x0,y0,x1,y1, how it is made]
const LEAF={H:[[100,584,220,590,'glass'],[346,-90,350,0,'vent'],[664,-110,670,0,'vent'],[1126,-100,1130,0,'steel']],M:[[3720,584,3840,590,'glass'],[3585,-90,3590,0,'vent'],[3365,-110,3370,0,'vent'],[2975,270,2980,360,'steel']]};
// closed doors: [x0,y0,x1,y1, how, height]
const SHUT={H:[[1326,230,1331,355,'steel',210],[1327,385,1332,490,'entry',230],[1175,557,1285,561,'lift',210]],M:[[2620,368,2745,373,'steel',210],[2523,415,2527,525,'lift',210]]};
const CYL={H:[272,312,352,392,432].map(x=>[x,270]),M:[[3600,270],[3639,270],[3676,270],[3676,231]]};
// floor area taken by things, for working out where a person can walk (lobby-walk.js)
export const solids=p=>({always:[...LEAF[p].map(l=>l.slice(0,4)),...CYL[p].map(([x,y])=>[x-19,y-19,x+19,y+19]),BENCH[p]],
 furn:[[MAIL[p].x-2,MAIL[p].y-BOXD-2,MAIL[p].x+MAIL[p].cols*BOXW+2,MAIL[p].y],...BINS[p].map(([,x,y,s])=>[x-29,Math.min(y,y+s*82),x+29,Math.max(y,y+s*82)]),...[...BIKES[p],...BIKES_OUT[p]].map(([a,w,s,ax])=>{const q=[Math.min(w,w+s*106),Math.max(w,w+s*106)];return ax==='x'?[a-20,q[0],a+20,q[1]]:[q[0],a-20,q[1],a+20]}),MOTO[p],...(p==='H'?[[1040,232,1090,330]]:[])],
 open:CUP[p].flatMap(([,a,b,k,f])=>{const s=Math.sign(f-k),w=(b-a)/2;return[[a,Math.min(f,f+s*w),a+3,Math.max(f,f+s*w)],[b-3,Math.min(f,f+s*w),b,Math.max(f,f+s*w)]]}),
 cups:CUP[p].map(([,a,b,k,f])=>[a,Math.min(k,f),b,Math.max(k,f)])});

// downlights, read by the light calculation too (bake_lobby.py); not on the plans
export const LIGHTS={H:[[330,630],[330,470],[560,630],[560,470],[790,600],[790,470],[1010,470],[1230,470],[1250,300],[352,160],[590,160],[800,160],[1088,130],[1230,110]],M:[[2600,480],[2600,625],[2830,530],[3060,530],[3290,530],[3520,460],[3520,625],[3640,540],[3635,160],[3410,160],[3105,195]]};

// ---------- materials
export function lobbyMats(MAT,std){Object.assign(MAT,{binG:std('#2f6b3c',.55),binO:std('#e0782a',.55),binB:std('#2b62a8',.55),red:std('#c22a22',.4),yellow:std('#e2b52a',.45),copper:std('#b8744a',.3,{metalness:.9}),rubber:std('#222427',.85),galv:std('#a9afb2',.45,{metalness:.7}),fireD:std('#8d9498',.5,{metalness:.25}),cup:std('#dedad1',.45),board:std('#eceef0',.45),cylG:std('#8f9a9f',.4,{metalness:.35}),ledG:std('#36d06a',.5,{emissive:'#36d06a',emissiveIntensity:1.2}),slat:std('#9a7046',.6),bikeA:std('#25577d',.35,{metalness:.4}),bikeB:std('#8c2f2f',.35,{metalness:.4}),bikeC:std('#39443c',.35,{metalness:.4}),bikeD:std('#c9ccce',.35,{metalness:.5}),fabric:std('#3f5660',.95),tint:std('#1f2a30',.12,{metalness:.2}),lineW:std('#f0eee6',.8),kerb:std('#c9c5bb',.9),cover:std('#73787b',.55,{metalness:.5}),mulch:std('#6b5641',1),blueP:std('#2f6fb0',.45)})}

// ---------- builders. K keeps everything below the height at which a view is cut open
function kit(S,cut){const k={
 box:(m,a,b,c,d,e,f,r=.4,s=1)=>{f=Math.min(f,cut);if(f-c>.05)S.box(m,Math.min(a,d),Math.min(b,e),c,Math.max(a,d),Math.max(b,e),f,r,s)},
 cyl:(m,x,y,a,b,r,q=r,n=16)=>{b=Math.min(b,cut);if(b>a)S.cyl(m,x,y,a,b,r,q,n)},
 tube:(m,p,r,n=6)=>{if(p.every(q=>q[2]<cut))S.tube(m,p,r,n)},
 loft:(m,x,y,l,n,e,c)=>{if(l.every(q=>q[2]<cut))S.loft(m,x,y,l,n,e,c)},
 // a tyre or wheel rim. f maps (along, up, across) to plan coordinates
 ring:(m,f,a,h,r,t,n=26,q=6)=>{const b=S.g(m),P=(i,j)=>{const u=i/n*2*PI,v=j/q*2*PI,R=r+Math.cos(v)*t,o=f(a,h,0),p=f(a+Math.cos(u)*R,h+Math.sin(u)*R,Math.sin(v)*t),z=f(a+Math.cos(u)*r,h+Math.sin(u)*r,0),l=[0,1,2].map(i=>(p[i]-z[i])/t);void o;return[...p,...l]};if(f(a,h+r+t,0)[2]>cut||f(a+r+t,h,0)[2]>cut)return;
  const tri=(...v)=>{const[A,B,D]=v,nx=(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),ny=(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),nz=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]);for(const w of nx*A[3]+ny*A[4]+nz*A[5]>0?[A,B,D]:[A,D,B])b.v(...w)};
  for(let i=0;i<n;i++)for(let j=0;j<q;j++){const A=P(i,j),B=P(i+1,j),D=P(i+1,j+1),E=P(i,j+1);tri(A,B,D);tri(A,D,E)}}};return k}
// a bicycle hung upright by its front wheel, handlebar and saddle away from the wall
function bike(K,[at,wall,s,ax],i,z0){const lift=z0+4+(i%2)*22,f=(a,h,w)=>ax==='x'?[at+w,wall+s*(h+2),a+lift]:[wall+s*(h+2),at+w,a+lift],m=['bikeA','bikeB','bikeC','bikeD'][(i*7+3)%4],t=(k,p,r)=>K.tube(k,p.map(q=>f(...q)),r);
 for(const a of[35,139]){K.ring('rubber',f,a,35,32,2);for(let j=0;j<6;j++){const u=j*PI/6;t('galv',[[a-Math.cos(u)*31,35-Math.sin(u)*31,0],[a+Math.cos(u)*31,35+Math.sin(u)*31,0]],.18)}t('galv',[[a,35,-5],[a,35,5]],1.4)}
 t(m,[[77,30,0],[64,78,0]],1.7);t(m,[[66,72,0],[121,78,0]],1.7);t(m,[[77,30,0],[122,68,0]],2);for(const w of[-4,4]){t(m,[[77,30,w*.6],[35,35,w]],1);t(m,[[66,72,w*.4],[35,35,w]],.9);t(m,[[122,66,w*.8],[139,35,w]],1.2)}
 t(m,[[122,64,0],[119,84,0]],2);t('galv',[[64,78,0],[61,90,0]],1.3);t('rubber',[[50,92,0],[62,93,0],[74,91,0]],3.6);t('rubber',[[50,92,-3.5],[60,92.6,0],[50,92,3.5]],3);t('black',[[118,86,0],[125,94,0]],1.4);t('black',[[118,95,-26],[125,94,-9],[125,94,9],[118,95,26]],1.1);for(const w of[-26,26])t('rubber',[[118,95,w*.7],[116,95,w]],1.7);
 K.ring('dark',f,77,30,8.5,.7,16,4);t('galv',[[77,30,-7],[77,30,7]],1.2);t('galv',[[77,30,7],[70,15,8]],1);t('galv',[[77,30,-7],[84,45,-8]],1);for(const[a,h,w]of[[70,15,11],[84,45,-11]])t('rubber',[[a-2,h,w-3],[a-2,h,w+3]],2);
 const q=f(173,1,0);K.tube('galv',[q,f(176,8,0),f(171,10,0)],.9);const A=f(168,-1.4,-4),B=f(182,1,4);K.box('galv',...A,...B,.3)}
function bin(K,[m,x,y,s],z){const Y=d=>y+s*d,f=(w,d0,d1,h)=>[w,(d1-d0)/2,h,0,s*(d0+d1)/2];K.loft(m,x,y,[f(21,14,62,z+12),f(24,10,70,z+45),f(28,6,78,z+96),f(29,5,80,z+97),f(29,5,80,z+101)],28,7);K.loft(m,x,y,[f(29.5,4,81,z+101),f(29.5,4,81,z+103),f(27,8,76,z+109),f(14,24,60,z+111)],28,7);
 K.tube('rubber',[[x-25,Y(3),z+100],[x-25,Y(1),z+103],[x+25,Y(1),z+103],[x+25,Y(3),z+100]],1.5);for(const w of[-22,22]){const g=(a,h,c)=>[x+w+c,Y(a),h+z];K.ring('rubber',g,15,11,8.5,2.6,18,6);K.ring('galv',g,15,11,3,3,12,4)}K.tube('galv',[[x-22,Y(15),z+11],[x+22,Y(15),z+11]],1);K.box('lineW',x-9,Y(77.4),z+58,x+9,Y(76),z+76,.2)}
const lamp=(K,m,x,y,z,r)=>K.loft(m,x,y,[[r,r,z],[r*.7,r*.7,z+r*.5]],10);
const INSIDE={
 fire(K,a,b,d){const c=(a+b)/2;K.box('red',c-27,d(3),118,c+27,d(17),190,1.2,2);K.box('board',c-23,d(16),124,c+23,d(18),184,.5);K.box('screen',c-15,d(17),158,c+9,d(18.5),176,.2);for(let i=0;i<5;i++)K.box(i?'yellow':'ledG',c+13,d(17),160+i*3.4,c+16,d(18.8),162+i*3.4,.1);for(let r=0;r<3;r++)for(let i=0;i<5;i++)K.box('dark',c-15+i*5,d(17),132+r*6,c-11.6+i*5,d(18.6),136+r*6,.3);K.tube('galv',[[c+12,d(18),137],[c+12,d(20),137]],1.6,10);
  K.box('red',c-22,d(3),70,c-4,d(12),100,.8);K.tube('black',[[c-13,d(14),75],[c-13,d(16),84],[c-13,d(14),95]],1.8,8);for(const x of[c-20,c+20])K.tube('red',[[x,d(8),190],[x,d(8),208]],1.2)},
 gas(K,a,b,d){const c=(a+b)/2;K.tube('yellow',[[c-12,d(12),4],[c-12,d(12),206]],2.6,10);for(const[i,z]of[62,112,162].entries()){K.tube('yellow',[[c-12,d(12),z],[c+3,d(12),z]],1.5);K.tube('black',[[c-4,d(15),z-6],[c-4,d(15),z+6]],.9);K.loft('cylG',c+9,d(14),[[8,8,z-5],[9.5,9.5,z],[8,8,z+5]],18);K.tube('copper',[[c+9,d(14),z+5],[c+15,d(12),z+13],[c+17,d(9),z+22+i*2],[c+17,d(4),z+24]],.8)}K.tube('red',[[c-12,d(16),30],[c-12,d(24),30]],1.2);K.tube('red',[[c-12,d(24),22],[c-12,d(24),38]],1)},
 water(K,a,b,d,z0){const w=b-a;// hose reel and valve on one half, water meters on the other, as the symbols are drawn
  const rx=z0==='H'?b-45:a+42,mx=z0==='H'?a+30:b-40,e=(z0==='H'?-1:1);const f=(p,h,c)=>[rx+p,d(24+c),h+142];K.ring('red',f,0,0,25,2.4,28,6);for(const c of[-7,7])for(let i=0;i<4;i++){const u=i*PI/4;K.tube('red',[f(-Math.cos(u)*25,-Math.sin(u)*25,c),f(Math.cos(u)*25,Math.sin(u)*25,c)],.9)}for(const[r,c]of[[20,-5],[20,-1.5],[20,2],[20,5.5],[16,-3],[16,2]])K.ring('rubber',f,0,0,r,1.9,26,6);K.tube('red',[[rx,d(4),142],[rx,d(33),142]],2.2,10);K.tube('rubber',[[rx+20,d(26),138],[rx+22,d(28),108],[rx+17,d(26),92]],1.3);K.tube('black',[[rx+17,d(26),92],[rx+16,d(26),78]],1.9);
  const vx=rx+e*46;K.tube('red',[[vx,d(9),4],[vx,d(9),96],[vx,d(16),102]],3,10);K.tube('galv',[[vx,d(15),102],[vx,d(25),97]],3.4,12);K.ring('red',(p,h,c)=>[vx+p,d(16)+h,c+112],0,0,6,.9,16,5);K.tube('galv',[[vx,d(16),102],[vx,d(16),112]],.9);
  K.cyl('red',rx+3,d(20),4,46,8);K.loft('red',rx+3,d(20),[[8,8,46],[6,6,51],[2.4,2.4,54]],16);K.tube('black',[[rx+3,d(20),54],[rx+3,d(20),58],[rx+12,d(20),55],[rx+13,d(20),30]],1);
  K.tube('blueP',[[mx-20,d(9),4],[mx-20,d(9),198]],2.8,10);for(let r=0;r<5;r++){const z=30+r*36;K.tube('galv',[[mx-20,d(9),z],[mx+22,d(9),z]],1.1);K.loft('blueP',mx,d(14),[[5,5,z-4],[6,6,z-3],[6,6,z+4]],16);K.loft('board',mx,d(14),[[5,5,z+4],[5,5,z+4.8]],16);K.tube('red',[[mx-11,d(9),z],[mx-11,d(15),z]],.8);K.tube('red',[[mx-14,d(15),z],[mx-8,d(15),z]],.6);K.tube('galv',[[mx+22,d(9),z],[mx+22,d(4),z+4]],1.1)}void w},
 public(K,a,b,d){const c=(a+b)/2;K.box('board',c-38,d(2),52,c+38,d(17),196,1);for(let r=0;r<4;r++){const z=80+r*27;K.box('cup',c-32,d(16),z-7,c+32,d(18),z+9,.4);for(let i=0;i<12;i++){K.box('dark',c-30+i*5,d(17),z-5,c-26+i*5,d(19.6),z+6,.3);K.box(i%5===4?'red':'board',c-29+i*5,d(19),z+(i%7===3?-3:1),c-27+i*5,d(21.2),z+(i%7===3?0:4),.2)}}K.box('red',c-6,d(17),182,c+6,d(20),190,.4);for(const x of[-28,-10,12,28])K.tube('dark',[[c+x,d(9),4],[c+x,d(9),53]],1.8);K.box('yellow',c+16,d(17),182,c+26,d(17.6),191,.1)},
 meters(K,a,b,d){const n=Math.floor((b-a-12)/30),w=30,o=(a+b)/2-n*w/2;K.box('board',o-3,d(1),44,o+n*w+3,d(6),200,.6);for(let r=0;r<4;r++)for(let i=0;i<n;i++){const x=o+i*w+w/2,z=52+r*37;K.box('cup',x-10,d(5),z+8,x+10,d(17),z+30,1);K.box('screen',x-6.5,d(16.6),z+20,x+6.5,d(17.6),z+26,.2);K.box('red',x+5,d(16.6),z+12,x+6.6,d(17.5),z+13.6,.1);K.box('dark',x-8,d(5),z,x+8,d(11),z+6,.4);K.box('board',x-6,d(10),z+1.4,x-3,d(12.4),z+4.4,.2)}K.box('dark',o,d(4),24,o+n*w,d(13),36,.8);for(let i=0;i<3;i++)K.tube('dark',[[o+18+i*n*w/3.4,d(9),4],[o+18+i*n*w/3.4,d(9),25]],2)},
 comms(K,a,b,d){const c=a+34;K.box('black',c-26,d(2),46,c+26,d(24),190,.8);for(let r=0;r<8;r++){const z=56+r*15.5;K.box(r%3===2?'galv':'dark',c-23,d(23),z,c+23,d(25),z+11,.3);if(r%3!==2)for(let i=0;i<10;i++){K.box('black',c-20.5+i*4.2,d(24.6),z+3,c-17.5+i*4.2,d(25.3),z+6.4,.1);K.box('ledG',c-19.6+i*4.2,d(25),z+7.6,c-18.6+i*4.2,d(25.5),z+8.4,.05)}}for(const[i,m]of['yellow','blueP','yellow','cup'].entries())K.tube(m,[[c-16+i*9,d(25.5),62+i*2],[c-14+i*9,d(29),76],[c-12+i*9,d(25.5),92]],.35,5);
  const n=Math.max(0,Math.floor((b-a-66)/34));for(let i=0;i<n;i++){const x=a+82+i*34;K.box('cup',x-13,d(1),104,x+13,d(11),146,.8);K.box('cup',x-13,d(1),152,x+13,d(11),184,.8);K.tube('yellow',[[x-4,d(6),5],[x-4,d(6),105]],1);K.tube('dark',[[x+5,d(6),5],[x+5,d(6),105]],1.2)}if(!n)K.tube('dark',[[b-12,d(6),5],[b-12,d(6),205]],2)}};
function leaf(K,[x0,y0,x1,y1,how],z,top){const V=x1-x0<y1-y0,B=(m,u0,u1,t0,t1,a,b,r=.3)=>{const L=V?y0:x0,o=V?(x0+x1)/2:(y0+y1)/2;V?K.box(m,o+t0,L+u0,a,o+t1,L+u1,b,r):K.box(m,L+u0,o+t0,a,L+u1,o+t1,b,r)},n=V?y1-y0:x1-x0;
 if(how==='glass'){B('frame',0,6,-2.4,2.4,z+1,top);B('frame',n-6,n,-2.4,2.4,z+1,top);B('frame',6,n-6,-2.4,2.4,z+1,z+12);B('frame',6,n-6,-2.4,2.4,top-7,top);B('glass',6,n-6,-.5,.5,z+12,top-7,.1);for(const s of[-1,1]){B('steel',11,13.4,s*6-1.2,s*6+1.2,z+70,z+170,1);for(const h of[78,160])B('steel',11.2,13.2,Math.min(0,s*6),Math.max(0,s*6),z+h,z+h+2)}return}
 B('fireD',0,n,-2.2,2.2,z+1,top);const hinge=how==='shut'?1:0,e=hinge?9:9;for(const s of[-1,1]){if(how==='vent')for(let h=z+22;h<top-24;h+=7.5)B('groove',12,n-12,s*2.1-.5,s*2.1+.5,h,h+3.6,.2);B('steel',e-2.4,e+2.4,s*2.2-.5,s*2.2+.5,z+93,z+112);B('steel',e-1,e+13,s*6.2-1,s*6.2+1,z+101,z+103,.8);B('steel',e-1,e+1,Math.min(0,s*6),Math.max(0,s*6),z+101,z+103)}}
// what: int (fixed) or furn (things people bring)
export function build(p,what,cut,S){const K=kit(S,cut),P=PLACES[p],H=P.H,up=n=>P.rooms.find(r=>r.labs[0][0]===n).up;
 if(what==='furn'){for(const b of BINS[p])bin(K,b,up('Waste room'));BIKES[p].forEach((b,i)=>bike(K,b,i,up('Stroller and bicycle room')));if(p==='H')stroller(K,1065,281,9);mailboxes(K,p);return}
 for(const[kind,a,b,k,f]of CUP[p]){const s=Math.sign(f-k),d=q=>k+s*q;INSIDE[kind](K,a,b,d,p);
  // wall above the doors, a plinth and a thin frame
  K.box('cup',a-.2,f-s*3,212,b+.2,f,H,.2);K.box('trim',a,f-s*4,0,b,f-s*1,5,.2);for(const x of[a,b-2.5])K.box('trim',x,f-s*4,5,x+2.5,f+s*.4,212,.2);K.box('trim',a,f-s*4,209.5,b,f+s*.4,212,.2);K.box('lobby',a,k,-1,b,f,.4,.1)}
 for(const l of LEAF[p])leaf(K,l,l[4]==='steel'&&p==='H'?9:l[4]==='vent'?(l[1]===-110?up('Waste room'):up('Gas room')):0,l[4]==='glass'?240:l[4]==='vent'&&l[1]===-110?205:210);
 for(const[x0,y0,x1,y1,how,top]of SHUT[p]){const V=x1-x0<y1-y0;if(how==='steel')leaf(K,[x0,y0,x1,y1,'steel'],0,top);
  else if(how==='entry'){K.box('entry',x0,y0+1,1,x1,y1-1,top);K.tube('black',[[x0,y0+9,102],[x0-5,y0+9,102],[x0-5,y0+22,102]],.9)}
  else{const m=V?(y0+y1)/2:(x0+x1)/2;for(const s of[-1,1]){const a=s<0?(V?y0:x0):m+.3,b=s<0?m-.3:(V?y1:x1);V?K.box('steel',x0,a,0,x1,b,top,.3):K.box('steel',a,y0,0,b,y1,top,.3)}
   const f=p==='H'?549:2531.5,q=p==='H'?-1:1;const J=(m,u0,u1,z0,z1,o)=>p==='H'?K.box(m,u0,f+q*o,z0,u1,f+3,z1,.3):K.box(m,f-3,u0,z0,f+q*o,u1,z1,.3);const A=V?y0:x0,E=V?y1:x1;J('steel',A-7,A,0,top+7,.8);J('steel',E,E+7,0,top+7,.8);J('steel',A,E,top,top+7,.8);const c=p==='H'?A-20:E+14;J('black',c-5,c+5,96,120,1.2);J('glow',c-1.8,c+1.8,106,109.6,1.8);J('screen',m-12,m+12,top+10,top+19,1.2)}}
 if(p==='H')K.box('wall',1175,550,210,1285,570,H,.05);
 // raised floors of the service rooms
 for(const r of P.rooms)if(!r.out&&r.up)S.prism(S.b,'tile',0,r.up,[r.ring],cut);
 // gas cylinders joined by one pipe
 const gz=up('Gas room');for(const[x,y]of CYL[p]){K.loft('cylG',x,y,[[16,16,gz+1],[18,18,gz+5],[18,18,gz+104],[14,14,gz+116],[6,6,gz+121]],22);K.cyl('galv',x,y,gz+121,gz+127,3);K.ring('cylG',(a,h,c)=>[x+a,y+h,gz+131+c],0,0,10,1.2,18,5);K.tube('copper',[[x,y,gz+128],[x,y+8,gz+146],[x,y+17,gz+160]],.7)}
 {const Y=CYL[p][0][1]+18,x0=CYL[p][0][0]-14,x1=(p==='H'?CYL.H[CYL.H.length-1][0]:3676)+14;K.tube('yellow',[[x0,Y,gz+160],[x1,Y,gz+160]],1.8,8);K.box('cylG',(x0+x1)/2-8,Y-7,gz+154,(x0+x1)/2+8,Y+4,gz+168,1)}
 // tap, hose and drain in the washing corner of the waste room
 {const z=up('Waste room'),[x,y,s]=p==='H'?[487,55,1]:[3548,46,-1];K.box('cover',x+s*18,y-12,z,x+s*42,y+12,z+.7,.2);K.tube('steel',[[x,y,z+84],[x+s*9,y,z+84],[x+s*12,y,z+78]],1.4,8);K.tube('red',[[x+s*6,y,z+85],[x+s*6,y,z+90]],.8);const h=(a,b,c)=>[x+s*(5+c),y+26+a,b+z+88];if(p==='H')for(const r of[13,15.5])K.ring('blueP',h,0,0,r,1.2,22,5);for(const Y of[y-28,y+28])K.box('steel',x+s*2,Y-.5,z,x+s*66,Y+.5,z+3,.2)}
 // downlights
 const spots=LIGHTS[p];
 if(cut>H)for(const[x,y]of spots){S.loft('trim',x,y,[[8,8,H-.1],[8,8,H-1.2],[6.4,6.4,H-1.4],[6,6,H-.3]],22,2,false);const g=S.g('glow');for(let i=0;i<18;i++){const a=i/9*PI,c=(i+1)/9*PI;for(const v of[[x,y],[x+Math.cos(c)*6.4,y+Math.sin(c)*6.4],[x+Math.cos(a)*6.4,y+Math.sin(a)*6.4]])g.v(v[0],v[1],H-.6,0,0,-1)}}}
function mailboxes(K,p){const{x,y,z,cols,ids}=MAIL[p],n=cols*mailRows(p),f=y-BOXD;K.box('frame',x-2,f+1.6,z-2,x+cols*BOXW+2,y,z+mailRows(p)*BOXH+2,.6);
 for(let i=0;i<n;i++){const[a,b]=mailAt(p,i);K.box('fireD',a+.5,f,b+.5,a+BOXW-.5,f+3,b+BOXH-.5,.5);if(i>=ids.length)continue;K.box('black',a+4,f-.15,b+17.2,a+BOXW-4,f+1,b+20.2,.1);K.box('steel',a+3.4,f-.9,b+19.6,a+BOXW-3.4,f+.6,b+21,.4);K.box('steel',a+BOXW-6,f-.8,b+7,a+BOXW-3.6,f+.4,b+9.4,.5)}}
function stroller(K,x,y,z){const P=(a,h,w)=>[x+w,y+a,z+h];for(const a of[-34,36])for(const w of[-20,20])K.ring('rubber',(p,h,c)=>P(a+p,h+10,w+c),0,0,a<0?6:9,1.9,18,6);const t=(m,p,r)=>K.tube(m,p.map(q=>P(...q)),r);for(const w of[-19,19]){t('galv',[[36,12,w],[4,52,w],[-6,62,w]],1.1);t('galv',[[-34,8,w],[6,54,w],[44,98,w]],1.1)}t('rubber',[[44,98,-19],[48,101,-10],[48,101,10],[44,98,19]],1.7);K.box('fabric',x-16,y-26,z+42,x+16,y+16,z+49,3,3);K.box('fabric',x-16,y+8,z+44,x+16,y+16,z+88,3,3);t('fabric',[[12,88,0],[2,98,0],[-12,96,0]],14);K.box('fabric',x-15,y-14,z+16,x+15,y+22,z+26,3,2)}
// cupboard doors, on their own so they can swing
export function doors(p,open,cut,S){const K=kit(S,cut);for(const[kind,a,b,k,f]of CUP[p]){const s=Math.sign(f-k),w=(b-a)/2,z0=6,z1=209;void kind;
  for(const e of[0,1]){const h=e?b:a,q=e?-1:1;if(open){K.box('cup',h,f,z0,h+q*2.2,f+s*(w-.5),z1,.4);K.box('black',h+q*2.2,f+s*(w-8),96,h+q*4.4,f+s*(w-6),116,.6)}
   else{K.box('cup',h+q*.3,f-s*1.9,z0,h+q*(w-.3),f+s*.5,z1,.4);K.box('black',h+q*(w-6),f+s*.5,96,h+q*(w-4.4),f+s*2.8,116,.6)}}}}

// ---------- outside, always there: paving, planting beds, bench, water connections, bicycles, motorcycle
export function porch(p,S){const K=kit(S,1e9),P=PLACES[p],off=0;void off;
 // paving that follows the slope of the ground
 const slope=(m,x0,x1,y0,y1,f,dz=0,base=-34)=>{const b=S.g(m),n=Math.max(1,Math.ceil((x1-x0)/120));for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,A=f(a)+dz,D=f(c)+dz;b.q([a,y0,A],[c,y0,D],[c,y1,D],[a,y1,A],[0,0,1]);b.q([a,y0,base],[c,y0,base],[c,y0,D],[a,y0,A],[0,-1,0]);b.q([c,y1,base],[a,y1,base],[a,y1,A],[c,y1,D],[0,1,0]);if(!i)b.q([a,y1,base],[a,y0,base],[a,y0,A],[a,y1,A],[-1,0,0]);if(i===n-1)b.q([c,y0,base],[c,y1,base],[c,y1,D],[c,y0,D],[1,0,0])}};
 // a bed: kerb stones around soil
 const bed=(x0,y0,x1,y1,z,open='')=>{K.box('mulch',x0+6,y0+6,z-30,x1-6,y1-6,z-3);for(const[k,a,b,c,d]of[['s',x0,y0,x1,y0+8],['n',x0,y1-8,x1,y1],['w',x0,y0,x0+8,y1],['e',x1-8,y0,x1,y1]])if(!open.includes(k))K.box('kerb',a,b,z-34,c,d,z+3,.8)};
 const bench=(z)=>{const[x0,y0,x1,y1]=BENCH[p],n=5,w=(y1-y0)/n;for(let i=0;i<n;i++)K.box('slat',x0,y0+i*w+.7,z+41,x1,y0+(i+1)*w-.7,z+45,.7,2);for(const x of[x0+18,x1-18]){K.box('black',x-3,y0+2,z+37,x+3,y1-2,z+41);for(const y of[y0+4,y1-4])K.box('black',x-3,y-2.4,z-6,x+3,y+2.4,z+38)}};
 // hydrant, sprinkler connection and 3 inch valve
 const fire=(x,y,z,k)=>{K.cyl('red',x,y,z-10,z+(k==='SP'?62:74),5.5);if(k==='FH'){K.loft('red',x,y,[[8,8,z+58],[8,8,z+74],[5,5,z+82],[1.5,1.5,z+84]],18);for(const s of[-1,1])K.tube('galv',[[x+s*6,y,z+64],[x+s*14,y,z+64]],4,12);K.loft('red',x,y,[[10,10,z-2],[10,10,z+1]],18)}else if(k==='SP'){K.box('red',x-13,y-6,z+58,x+13,y+6,z+70,2,2);for(const s of[-1,1])K.tube('galv',[[x+s*7,y-5,z+64],[x+s*8,y-14,z+61]],3.6,12)}else{K.tube('galv',[[x,y,z+70],[x,y-13,z+68]],4,12);K.ring('red',(a,h,c)=>[x+a,y+h,z+82+c],0,0,7,1,18,5);K.tube('galv',[[x,y,z+72],[x,y,z+82]],1)}};
 const reel=(x0,x1,z)=>{K.box('red',x0,-20,z+78,x1,-2.4,z+142,1.2,2);K.box('board',(x0+x1)/2-13,-20.6,z+98,(x0+x1)/2+13,-19.8,z+124,.2);K.box('steel',x1-7,-22,z+104,x1-5,-19.8,z+116,.5)};
 const marks=(z)=>{const[x0,y0,x1,y1]=MOTO[p];for(const q of[[x0,y0,x1,y0+5],[x0,y1-5,x1,y1],[x0,y0,x0+5,y1],[x1-5,y0,x1,y1]])slope('lineW',q[0],q[2],q[1],q[3],z,.5,-20)};
 if(p==='H'){const F=P.front,D=P.side;
  slope('pave',-412,69,413,682,F);slope('pave',-198,69,682,771,F);slope('pave',69,220,413,966,F);slope('pave',44,220,0,413,F);slope('pave',69,2640,966,1110,()=>-12);
  slope('pave',-412,44,-200,0,D);slope('pave',44,1598,-200,0,D);slope('deck',-412,-20,-279,-200,D);slope('deck',-412,-20,-200,-6,D,.4);slope('pave',-20,125,-279,-200,D);
  bed(-412,771,69,1063,-12);bed(-412,682,-198,775,-12,'n');bed(-412,5,44,413,-10);bed(220,782,1112,966,-10);bed(125,-300,1598,-200,-6);bed(1598,-300,2640,-4,-10,'');
  K.box('kerb',-412,1066,-20,125,1103,-6,.6);K.tube('blueP',[[-250,1085,30],[110,1085,30]],6,12);for(const x of[-245,-150,-40,60,105])K.tube('blueP',[[x,1085,-10],[x,1085,30]],4.4,10);K.loft('blueP',-95,1085,[[13,13,24],[15,15,30],[15,15,44],[12,12,47]],22);K.loft('board',-95,1085,[[11,11,47],[11,11,48.5]],22);for(const x of[-190,10]){K.box('galv',x-9,1077,24,x+9,1093,40,2,2);K.ring('red',(a,h,c)=>[x+a,1085+h,56+c],0,0,11,1.3,20,5);K.tube('galv',[[x,1085,40],[x,1085,56]],1.4)}
  for(const[x,k]of[[-398,'FH'],[-340,'SP'],[-292,'V']])fire(x,1084,-8,k);
  for(const x of[-382,-338,-290,-238,-187,-137,-89,-36,14])S.loft('conc',x,1014,[[17,45,-20],[18,47,-9],[17,46,-8]],20,3.4);
  bench(F(-100));reel(492,548,D(520));marks(D);S.loft('cover',-343,-240,[[30,30,D(-343)-3],[30,30,D(-343)+1]],30)}
 else{const F=P.front,D=P.side,v=4414;
  slope('pave',3720,4004,0,661,F,.8);slope('pave',4004,4209,341,661,F,.4);slope('pave',4209,4430,414,661,F);slope('pave',3145,4060,-190,0,D);slope('pave',4060,4430,-190,-25,D);slope('deck',4074,4425,-185,-30,D,.5);
  bed(4004,-25,v,341,-12);bed(4209,337,v,414,-12,'s');bed(3724,661,4390,779,0);bed(3145,-300,4414,-190,-8);bed(2700,-280,3145,-4,4);
  for(const[x,k]of[[4020,'FH'],[4081,'SP'],[4136,'V']])fire(x,701,-2,k);
  bench(F(4120));reel(3495,3549,D(3520));marks(D);for(const[x,y,r]of[[4362,249,42],[4364,134,26]]){S.loft('conc',x,y,[[r+5,r+5,-30],[r+5,r+5,-9]],30);S.loft('cover',x,y,[[r,r,-9],[r,r,-8]],30)}for(const x of[3734,4134])K.box('cover',x,-165,D(x+80)-6,x+80,-85,D(x)+1.2,.3)}}
export function porchThings(p,S){const K=kit(S,1e9),D=PLACES[p].side;BIKES_OUT[p].forEach((b,i)=>bike(K,b,i+3,D(b[0])));moto(K,p,D)}
function moto(K,p,D){const[x0,y0,x1,y1]=MOTO[p],cx=(x0+x1)/2,cy=(y0+y1)/2,z=D(cx)+.6,f=(a,h,w)=>[cx+a-98,cy+w,z+h],t=(m,q,r,n)=>K.tube(m,q.map(v=>f(...v)),r,n);
 for(const a of[34,162]){K.ring('rubber',f,a,29,23,6.2,28,8);K.ring('galv',f,a,29,14,2.2,20,5);for(let j=0;j<5;j++){const u=j*PI/5;t('galv',[[a-Math.cos(u)*17,29-Math.sin(u)*17,0],[a+Math.cos(u)*17,29+Math.sin(u)*17,0]],1.2)}}
 const L=(m,l,e=3)=>K.loft(m,cx-98,cy,l.map(([w,d,h,a])=>[w,d,z+h,a,0]),22,e);L('dark',[[20,12,16,96],[26,15,24,96],[24,14,46,94],[16,10,54,92]]);L('bikeB',[[14,7,62,112],[25,13,68,112],[26,14,78,110],[18,10,88,108],[8,5,91,107]],2.6);L('rubber',[[20,9,66,72],[33,13,71,68],[33,13,78,66],[28,11,82,62]],3);L('bikeB',[[9,7,68,34],[17,9,74,38],[12,7,82,34]],3);
 for(const w of[-9,9]){t('galv',[[162,29,w],[140,84,w]],2.4,8);t('galv',[[34,29,w],[62,60,w]],1.8,8);t('dark',[[34,29,w],[92,30,w*.9]],2.4,8)}t('galv',[[100,22,13],[60,24,15],[16,34,16]],4.2,10);t('black',[[128,100,-34],[136,98,-13],[136,98,13],[128,100,34]],1.6,8);for(const w of[-34,34])t('rubber',[[132,99,w*.72],[127,100,w]],2.2,8);L('dark',[[4,8,76,146],[8,11,82,148],[8,11,90,148],[4,7,95,144]]);L('board',[[1.5,8,80,155],[1.5,9,86,156],[1.5,7,91,154]]);L('bikeB',[[16,6,58,166],[18,6.5,60,164],[9,5,63,162]],3);t('black',[[96,20,-8],[90,2,-24]],1.4);for(const w of[-24,24])t('galv',[[134,100,w*.8],[130,118,w]],.7);for(const w of[-24,24])K.box('black',cx-98+127,cy+w-6,z+116,cx-98+130,cy+w+6,z+124,1)}
// hedges and shrubs for the beds, in the form planting() takes: x0,y0,x1,y1, bottom, top
export const SHRUBS={green:[[-396,786,56,950,-16,20],[-398,20,-24,400,-14,20],[236,798,1096,950,-14,24],[140,-288,1584,-216,-14,44],[1612,-288,2620,-236,-14,60],[3740,671,3918,771,-278,-240],[3160,-288,4398,-206,-292,-226],[2716,-274,3130,-236,-292,-200]],flowers:[[4020,-10,4312,326,-292,-250],[4224,326,4312,402,-292,-250]],low:[[-398,694,-212,786,-16,10],[3994,741,4380,771,-282,-246]]};

// ---------- small signs over the cupboards and doors
export function signs(p,{say,mat}){const g=new T.Group,draws=[],P=PLACES[p],geo=new Map;const put=(key,x,y,z,ax,n,w=44,h=9)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const q=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const draw=()=>{const s=say(key);q.fillStyle='#2f3437';q.fillRect(0,0,c.width,c.height);let f=c.height*.56;q.textAlign='center';q.textBaseline='middle';do{q.font=`600 ${f}px "Avenir Next","Segoe UI",system-ui,sans-serif`;f*=.94}while(q.measureText(s).width>c.width*.92&&f>10);q.fillStyle='#f3f1ea';q.fillText(s,c.width/2,c.height*.53);t.needsUpdate=true};draw();draws.push(draw);
  const k=w+'x'+h;if(!geo.has(k))geo.set(k,new T.PlaneGeometry(w*C,h*C));const m=new T.Mesh(geo.get(k),mat(t));m.position.set(x*C,z*C,-y*C);m.rotation.y=ax==='x'?(n>0?PI/2:-PI/2):n>0?PI:0;m.receiveShadow=true;g.add(m)};
 for(const[kind,a,b,k,f]of CUP[p]){const s=Math.sign(f-k);put(TITLE[kind],(a+b)/2,f+s*.8,222,'y',s,Math.min(b-a-4,52),10)}
 if(p==='H'){put('Stairs',1319,292,222,'x',-1,40,10);put('Gas room',305,-3,222,'y',-1,52,11);put('Waste room',615,-3,222,'y',-1,60,11);put('Stroller and bicycle room',1080,-3,222,'y',-1,90,11)}
 else{put('Stairs',2682,380.8,222,'y',1,40,10);put('Gas room',3632,-3,222,'y',-1,52,11);put('Waste room',3420,-3,222,'y',-1,60,11);put('Stroller and bicycle room',3020,380.8,222,'y',1,78,10)}
 // the mailboxes' heading and apartment numbers come and go with the things
 const things=new T.Group,{x,y,z,cols,ids}=MAIL[p],n0=g.children.length;put('Mailboxes',x+cols*BOXW/2,y-.8,z+mailRows(p)*BOXH+13,'y',-1,60,11);things.add(...g.children.slice(n0));
 {const N=6,W=128,H=64,c=document.createElement('canvas');c.width=N*W;c.height=5*H;const q=c.getContext('2d');q.fillStyle='#f3f1ea';q.fillRect(0,0,c.width,c.height);q.fillStyle='#22272a';q.textAlign='center';q.textBaseline='middle';q.font=`700 50px "Avenir Next","Segoe UI",system-ui,sans-serif`;
  const pos=[],uv=[],nor=[];ids.forEach((id,i)=>{const[a,b]=mailAt(p,i),u=i%N,v=Math.floor(i/N);q.fillText(String(id),(u+.5)*W,(v+.53)*H);const x0=a+4,x1=a+16,z0=b+5.2,z1=b+11.2,Y=y-BOXD-.12,U=[u/N,(u+1)/N],V=[1-(v+1)/5,1-v/5];for(const[s,t]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){pos.push((s?x1:x0)*C,(t?z1:z0)*C,-Y*C);uv.push(U[s],V[t]);nor.push(0,0,1)}});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const G=new T.BufferGeometry;for(const[k,a,s]of[['position',pos,3],['uv',uv,2],['normal',nor,3]])G.setAttribute(k,new T.Float32BufferAttribute(a,s));const m=new T.Mesh(G,mat(t));m.receiveShadow=true;things.add(m)}
 g.add(things);void P;return{group:g,draws,things}}
