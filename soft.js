// Small helpers for the figures that move outdoors (kids.js, cats.js): smooth pieces coloured per vertex, joined so that all share one material.
import * as T from './three.module.min.js?v=188';
export const C=.01,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=cl(t),t*t*(3-2*t)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const paint=(g,c)=>{const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
export function join(L){const N=L.map(g=>g.index?g.toNonIndexed():g),o=new T.BufferGeometry;for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3]]){const a=new Float32Array(N.reduce((q,g)=>q+g.attributes.position.count*s,0));let at=0;for(const g of N){a.set(g.attributes[k].array,at);at+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,s))}return o}
export const ball=(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,n=18)=>paint(new T.SphereGeometry(r,n,Math.round(n*.7)).scale(sx,sy,sz).translate(x,y,z),c);
// a limb hanging down from its joint
export const limb=(r0,r1,l,c)=>{const g=new T.CapsuleGeometry(1,1,6,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=cl(.5-y),r=mix(r0,r1,t),e=y>.5?y-.5:y<-.5?y+.5:0;p.setXYZ(i,p.getX(i)*r,-t*l+e*r,p.getZ(i)*r)}g.computeVertexNormals();return paint(g,c)};
// soft shadows under them: the page draws its real shadows once, not for things that move
let blob=null;
export function shade(w,d=w){if(!blob){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);blob=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})}return new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),blob)}
