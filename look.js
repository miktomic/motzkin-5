// Surfaces and planting for the outside view. The colours follow the look intended for the building; every finish here is
// illustrative until the builder confirms the real ones.
import * as T from './three.module.min.js';
const C=.01;let sd=29;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
function paint(w,h,size,draw,bump){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/size[0],1/size[1]);t.anisotropy=8;if(!bump)t.colorSpace=T.SRGBColorSpace;return t}
const speck=(g,w,h,n,a,s0,s1,cs)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${cs[Math.floor(rnd()*cs.length)]},${rnd()*a})`;const s=rr(s0,s1),x=rnd()*w,y=rnd()*h;for(const X of x+s>w?[x,x-w]:[x])for(const Y of y+s>h?[y,y-h]:[y])g.fillRect(X,Y,s,s*rr(.4,1))}};
export function finishes(MAT){
 const conc=paint(512,512,[2.4,2.4],(g,w,h)=>{g.fillStyle='#e2e2e1';g.fillRect(0,0,w,h);speck(g,w,h,700,.022,8,90,['255,255,255','60,62,66']);speck(g,w,h,1500,.1,1,3,['50,52,56','255,255,255'])});
 for(const[k,c]of[['cladB','#a3a5a7'],['cladC','#aaacae']]){MAT[k].map=conc;MAT[k].color.set(c);MAT[k].roughness=.88}
 MAT.road.map=paint(512,512,[5,5],(g,w,h)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,w,h);speck(g,w,h,140,.06,30,130,['0,0,0','255,255,255']);speck(g,w,h,9000,.26,1,3,['20,20,20','255,255,255'])});MAT.road.color.set('#8d9092');
 // small paving blocks, laid like bricks
 const pave=(tone)=>paint(512,512,[1.6,1.6],(g,w,h)=>{g.fillStyle='#8a8782';g.fillRect(0,0,w,h);const H=32,W=64;for(let r=0;r<h/H;r++)for(let i=-1;i<w/W;i++){const v=tone+rnd()*34,q=rnd()*8;g.fillStyle=`rgb(${v},${v-q*.4},${v-q})`;const x=i*W+(r%2)*W/2;g.fillRect(x+1.2,r*H+1.2,W-2.4,H-2.4)}speck(g,w,h,2500,.12,1,3,['30,30,30','255,255,255'])});
 MAT.pave.map=pave(196);MAT.pave.color.set('#c2bdb4');
 MAT.trunk.color.set('#7a6a58')}
// planting on the lot, around the entrances and on some balconies
export function planting({M,around,MAT,site}){const{inst,tree,parts,hedges,groundZ,leafM}=around,V=T.Vector3;
 hedges([[-400,-290,1100,-235,-16,75],[-400,1060,2600,1115,-16,75],[2700,-275,4350,-235,-292,-200]]);
 const mix=[[2.6,.95,14],[4.4,2.4,16],[4.2,1,9],[1,1,1],[.9,1,.9]];hedges([[4078,138,4372,302,-240,-196],[4078,538,4372,692,-240,-196]],mix);
 const tint=(r,g,b)=>new T.Color(r,g,b),at=(x,y,s,c,z=groundZ(x))=>({x,y,z,s,c,r:rnd()*6.28});
 inst(tree(260,.8),[at(4640,-640,1.05,tint(2.5,1.35,8.5)),at(-640,1010,1.05,tint(2.5,1.35,8.5))]);   // jacaranda
 inst(tree(260,.8),[at(4650,980,1.45,tint(.95,1,.85))]);
 // narrow conifers in the east garden
 const cone=(()=>{const p=[],n=[],u=[],N=260;for(let i=0;i<N;i++){const t=Math.pow(i/N,1.25),a=i*2.4,R=(1-t)*.95+.06,c=new V(Math.cos(a)*R*rr(.75,1),.35+t*5.2,Math.sin(a)*R*rr(.75,1)),s=rr(.3,.5)*(1-t*.4),e=new T.Euler(rr(-.5,.5),-a+Math.PI/2+rr(-.4,.4),rr(-.6,.6)),X=new V(s,0,0).applyEuler(e),Y=new V(0,s*1.15,0).applyEuler(e),m=new V(Math.cos(a),.35,Math.sin(a)).normalize(),Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>c.clone().addScaledVector(X,x).addScaledVector(Y,y));for(const k of[0,1,2,0,2,3]){p.push(...Q[k].toArray());n.push(m.x,m.y,m.z);u.push(k===1||k===2?1:0,k>1?1:0)}}
  const g=new T.BufferGeometry();for(const[k,a,s]of[['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));return[[g,leafM,true]]})();
 inst(cone,[[1290,1.02],[1560,1.2],[1830,.95],[2120,1.08]].map(([x,s])=>at(x,-125,s,tint(.5,.72,.55),-16)));
 // pots on some balconies, picked at random
 const pots=new T.Group,plant=parts(S=>{S.loft('ceram',0,0,[[13,13,0],[18,18,34],[18,18,36]],12);S.loft('soil',0,0,[[16,16,33],[16,16,34]],10);for(let i=0;i<17;i++){const a=i*2.4,l=rr(34,62),up=rr(40,95),c=Math.cos(a),s=Math.sin(a);S.sheet(i%3?'leaf3':'leaf4',(u,v)=>{const w=(v-.5)*24*Math.sin(Math.PI*Math.min(1,u*.9+.08)),d=l*u*u*.9+4*u;return[c*d-s*w,s*d+c*w,34+up*Math.sin(u*1.9)-Math.abs(v-.5)*8]},6,2)}}),list=[];
 for(const l of M.levels){if(!/^[1-9]$/.test(l.id))continue;for(const[x,y]of[[-55,62],[-60,712],[-165,712],[4062,62],[4060,728],[4130,728]])if(rnd()<.34)list.push({x,y,z:l.ffl,s:rr(.85,1.25),r:rnd()*6.28})}
 inst(plant,list,true,pots);return pots}
