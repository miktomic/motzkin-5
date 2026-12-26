// Light around the building: how much sky each spot sees, where the evening lamps reach, and the rooms seen through the windows.
// The two volumes in gi/ hold sky and lamp light on a grid: a fine one around the building, a coarse one for the streets.
import * as T from './three.module.min.js?v=188';
import {MAPS} from './interior.js?v=194';
export const VOL={fine:{o:[-8,-4,-14.5],n:[118,90,44],c:.5,cols:12},far:{o:[-75,-6,-99],n:[127,20,127],c:1.5,cols:5}};
// warmth left in the sky for a while after sunset
export const dusk=alt=>Math.max(0,1-Math.abs(alt+.05)/.17);
const v3=a=>new T.Vector3(...a),blank=()=>{const t=new T.Data3DTexture(new Uint8Array([210,128,191,128]),1,1,1);t.needsUpdate=true;return t},dark=()=>{const t=new T.Data3DTexture(new Uint8Array([0]),1,1,1);t.format=T.RedFormat;t.unpackAlignment=1;t.needsUpdate=true;return t};
export const OUT={oFA:{value:blank()},oFL:{value:dark()},oCA:{value:blank()},oCL:{value:dark()},oOn:{value:0},oFine:{value:1},oEve:{value:0},oDay:{value:1},oFr:{value:0},
 oF0:{value:v3(VOL.fine.o)},oFs:{value:v3(VOL.fine.n).multiplyScalar(VOL.fine.c)},oC0:{value:v3(VOL.far.o)},oCs:{value:v3(VOL.far.n).multiplyScalar(VOL.far.c)},oFl:{value:[]}};
// atlas: height slices as tiles; upper half sky (amount, direction x, y), lower half direction z, lamps
export async function loadOut(){await Promise.all([['fine','oFA','oFL'],['far','oCA','oCL']].map(async([k,A,L])=>{const im=await new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`gi/out-${k}.webp`}),{n:[X,Y,Z],cols}=VOL[k],c=document.createElement('canvas'),w=c.width=im.width,h=c.height=im.height,g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data,a=new Uint8Array(X*Y*Z*4),l=new Uint8Array(X*Y*Z);
  for(let y=0;y<Y;y++){const tx=y%cols*X,ty=(y/cols|0)*Z;for(let z=0;z<Z;z++)for(let x=0;x<X;x++){const i=((ty+z)*w+tx+x)*4,j=i+h/2*w*4,o=z*X*Y+y*X+x;a[o*4]=d[i];a[o*4+1]=d[i+1];a[o*4+2]=d[i+2];a[o*4+3]=d[j];l[o]=d[j+1]}}
  const t=(b,f)=>{const q=new T.Data3DTexture(b,X,Y,Z);q.format=f;q.minFilter=q.magFilter=T.LinearFilter;q.unpackAlignment=1;q.needsUpdate=true;return q};OUT[A].value=t(a,T.RGBAFormat);OUT[L].value=t(l,T.RedFormat)}));OUT.ready=true}
const DECL=`varying vec3 vOP;uniform highp sampler3D oFA,oFL,oCA,oCL;uniform float oOn,oFine,oEve,oDay,oFr;uniform vec3 oF0,oFs,oC0,oCs;uniform float oFl[14];
float oHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
`;
const LIGHT=`
{vec3 wn=transformNormalByInverseViewMatrix(normal,viewMatrix),wg=transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix),wr=transformDirectionByInverseViewMatrix(reflect(-geometryViewDir,normal),viewMatrix);
#ifndef O_GI
 float giK=0.;
#endif
 if(giK<.99){
 vec3 q=(vOP+wg*1.35-oC0)/oCs,e=min(q,1.-q);float k=oOn*smoothstep(0.,.06,min(e.x,min(e.z,e.y+.06)));q.y=max(q.y,.03);vec4 a=vec4(.823,.5,.75,.5);float lp=0.;
 if(k>0.){a=mix(a,texture(oCA,q),k);lp=texture(oCL,q).r*k;}
 q=(vOP+wg*.55-oF0)/oFs;e=min(q,1.-q)*oFs;k=oOn*oFine*smoothstep(0.,1.5,min(e.x,min(e.y,e.z)));if(oFine<.5&&vOP.x>-2.6&&vOP.x<42.6&&vOP.z>-8.3&&vOP.z<.5){a=vec4(.823,.5,.75,.5);lp=0.;}
 if(k>0.){a=mix(a,texture(oFA,q),k);lp=mix(lp,texture(oFL,q).r,k);}
 a.x*=a.x*.74;lp*=lp*6.;vec3 d=a.yzw*2.-1.;float E=a.x*max(1.+2.*dot(d,wn),.04),o=.5+.5*wn.y,f=clamp((E+.13)/(o+.13),0.,1.12);f=mix(f,1.,giK);
 irradiance*=f*mix(vec3(1.05,1.,.93),vec3(1.),f)*mix(1.6,1.,giK);irradiance+=vec3(1.,.70,.40)*lp*1.5*oEve*(1.-giK);
 #if defined(USE_ENVMAP)&&!defined(O_GLASS)
 radiance*=mix(clamp(a.x*max(1.+2.*dot(d,wr),.0)/(.5+.5*wr.y+.12)+.12,0.,1.),1.,giK)*mix(oDay,1.,giK);
 #endif
 }
}
`;
// rooms behind the windows, worked out per pixel: a box with a floor, walls and sometimes curtains
const ROOM=`
bool hall=vOP.y<0.||vOP.y<3.1&&vOP.x<2.6;
if(oFr>1.5&&hall){diffuseColor.a=.22;}
else if(oFr>.5){vec3 wg=normalize(transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix)),v=normalize(vOP-cameraPosition);if(abs(wg.y)<.5&&dot(v,wg)<0.){
 float fz=0.,id=0.;for(int i=0;i<14;i++)if(vOP.y>oFl[i]-.1){fz=oFl[i];id=float(i);}
 vec3 tg=normalize(vec3(-wg.z,0.,wg.x));float W=3.7,D=4.6,H=2.66,sd=floor(dot(vOP,wg)/3.+.5),u=dot(vOP,tg)+sd*1.7,ci=floor(u/W);vec3 key=vec3(ci+40.,id*7.+3.,abs(sd)*3.+sd+60.);float h1=oHash(key),h2=oHash(key+17.),h3=oHash(key+31.);
 vec3 p=vec3(u-ci*W,vOP.y-fz,0.),r=vec3(dot(v,tg),v.y,-dot(v,wg));vec3 t=vec3(r.x>0.?(W-p.x)/r.x:-p.x/min(r.x,-1e-4),r.y>0.?(H-p.y)/r.y:-p.y/min(r.y,-1e-4),D/max(r.z,1e-4));float m=min(t.x,min(t.y,t.z));vec3 h=p+r*m;
 vec3 c=vec3(.80,.77,.72);if(m==t.y)c=r.y>0.?vec3(.86):vec3(.50,.37,.25);if(m==t.z){c*=.95;if(abs(h.x-W*(.3+.4*h2))<.62&&abs(h.y-1.35)<.42)c=mix(vec3(.35,.4,.42),vec3(.6,.4,.28),h3);if(h.y<.75&&h.x>.5&&h.x<W-.5)c=mix(vec3(.45,.43,.4),vec3(.3,.34,.32),h3);}
 c*=.65+.35*smoothstep(0.,.35,min(h.y,H-h.y));float day=exp(-h.z*.42)*.62+.05,lit=hall?1.:step(h1,.46)*smoothstep(.12+h2*.6,.32+h2*.6,oEve);
 float cu=h2<.7?.16+h3*.22:.5,x=p.x/W+r.x*.12/max(r.z,.2)/W;if(!hall&&(x<cu||x>1.-cu)){float fo=.9+.1*sin(p.x*46.+r.x*4.);c=vec3(.86,.83,.77)*fo;day=.34;h.z=.4;}
 vec3 glow=vec3(1.,.66,.36)*(.55+.45*exp(-abs(h.z-1.8)*.5))*(.7+.5*h3);diffuseColor.rgb=vec3(0.);roomC=c*(day*oDay*.62+lit*glow*1.15*oEve+.012);}
 else roomC=vec3(.02);}
`;
export function outside(m,{gi=false,glass=false,inst=false}={}){const was=m.onBeforeCompile,key=(was?.toString?.()||'')+gi+glass;
 m.onBeforeCompile=(s,r)=>{was?.call(m,s,r);Object.assign(s.uniforms,OUT);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 o=vec4(transformed,1.);\n#ifdef USE_INSTANCING\no=instanceMatrix*o;\n#endif\nvOP=(modelMatrix*o).xyz;}');
  const f=s.fragmentShader.replace('#include <common>','#include <common>\n'+(gi?'#define O_GI\n':'')+DECL+(glass?'#define O_GLASS\nvec3 roomC=vec3(0.);\n':'')).replace('#include <lights_fragment_maps>',gi?'#include <lights_fragment_maps>':MAPS).replace('#include <lights_fragment_end>',LIGHT+'#include <lights_fragment_end>');
  s.fragmentShader=glass?f.replace('#include <lights_physical_fragment>',ROOM+'#include <lights_physical_fragment>').replace('#include <opaque_fragment>','if(oFr>.5){outgoingLight+=roomC;}\n#include <opaque_fragment>'):f};
 m.customProgramCacheKey=()=>key;return m}
