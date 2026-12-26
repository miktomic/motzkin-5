// Ways to get around the model: links to an apartment, the small map, the view by floor and the arrival tour.
// Plan units are cm; x runs toward Motzkin Street, y toward the west.
import * as T from './three.module.min.js?v=188';
const C=.01,$=s=>document.querySelector(s);
export const pip=(x,y,r)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const box=g=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<g.length;i+=2){a=Math.min(a,g[i]);c=Math.max(c,g[i]);b=Math.min(b,g[i+1]);d=Math.max(d,g[i+1])}return[a,b,c,d]};
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=t=>t*t*(3-2*t);

// ---------- views out: every balcony, and every window with room to stand behind it
const OUTWARD={N:0,S:Math.PI,M:Math.PI/2};
export function outlooks(P,z){if((P._out??={})[z])return P._out[z];const o=[],W=P.walk[z]||[],free=(x,y)=>W.some(w=>pip(x,y,w[0])&&!w.slice(1).some(h=>pip(x,y,h)));
 const near=(x,y,ring)=>{let B=null;for(let i=-90;i<=90;i+=10)for(let j=-90;j<=90;j+=10){const d=Math.hypot(i,j);if((!B||d<B.d)&&free(x+i,y+j)&&pip(x+i,y+j,ring))B={d,x:x+i,y:y+j}}return B};
 for(const r of P.rooms){if(r.z!==z)continue;const[a,b,c,d]=r.b,mx=(a+c)/2,my=(b+d)/2;
  if(r.out){const yaw=OUTWARD[z],k=near(mx+Math.cos(yaw)*((c-a)/2-62),my+Math.sin(yaw)*((d-b)/2-62),r.ring);if(k)o.push({r,x:k.x,y:k.y,yaw,s:1e9})}
  else for(const p of P.prims){if(p[0]!=='glass'||p[1]!==z||p[3]-p[2]<60)continue;const[e,f,g,h]=box(p[4]),ver=g-e<h-f,cx=(e+g)/2,cy=(f+h)/2;for(const s of[-1,1]){if(!pip(ver?cx-s*45:cx,ver?cy:cy-s*45,r.ring))continue;const k=near(ver?cx-s*65:cx,ver?cy:cy-s*65,r.ring);if(k)o.push({r,x:k.x,y:k.y,yaw:ver?(s>0?0:Math.PI):s*Math.PI/2,s:(ver?h-f:g-e)*(p[3]-p[2])})}}}
 return P._out[z]=o.sort((p,q)=>q.s-p.s)}

// ---------- a way through the drawn walls, found on a 10 cm grid
const STEP=10,GX=-1700,GY=-300,NX=700,NY=150,PASS=new Set(['floor','tile','lobby','deck','slab','entry','door','rug','cap']);
function grid(P,extra){const B=new Uint8Array(NX*NY),fill=(rings,v)=>{const[a,b,c,d]=box(rings[0]);for(let j=Math.max(0,Math.floor((b-GY)/STEP));j<=Math.min(NY-1,(d-GY)/STEP);j++)for(let i=Math.max(0,Math.floor((a-GX)/STEP));i<=Math.min(NX-1,(c-GX)/STEP);i++){const x=GX+(i+.5)*STEP,y=GY+(j+.5)*STEP;if(pip(x,y,rings[0])&&!rings.slice(1).some(h=>pip(x,y,h)))B[j*NX+i]=v(x,y,B[j*NX+i])}};
 const one=()=>1;for(const p of P.prims){const b=p[4][0]>2531&&P.zones.M&&!P.zones.S?35:0;if(PASS.has(p[0])||p[3]<b+15||p[2]>b+190)continue;const[x0,y0,x1,y1]=box(p[4]);fill(p.slice(4),one);
  // thin pieces can fall between cell centres
  if(x1-x0<STEP||y1-y0<STEP)for(let x=x0;x<=x1+.1;x+=Math.max(1,Math.min(STEP/2,x1-x0)))for(let y=y0;y<=y1+.1;y+=Math.max(1,Math.min(STEP/2,y1-y0))){const i=Math.floor((x-GX)/STEP),j=Math.floor((y-GY)/STEP);if(i>=0&&j>=0&&i<NX&&j<NY)B[j*NX+i]=1}}
 // inside an apartment the walkable outline already leaves room for doors and furniture
 for(const[z,W]of Object.entries(P.walk))for(const r of P.rooms)if(r.z===z)fill([r.ring],one);
 for(const W of Object.values(P.walk))for(const w of W)fill(w,()=>2);
 for(const[a,b,c,d]of extra)fill([[a,b,c,b,c,d,a,d]],one);
 const D=new Float32Array(NX*NY).fill(1e9),q=[];for(let i=0;i<B.length;i++)if(B[i]===1)D[i]=0;
 for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;D[k]=Math.min(D[k],D[k-1]+1,D[k-NX]+1,D[k-NX-1]+1.41,D[k-NX+1]+1.41)}
 for(let j=NY-2;j>0;j--)for(let i=NX-2;i>0;i--){const k=j*NX+i;D[k]=Math.min(D[k],D[k+1]+1,D[k+NX]+1,D[k+NX+1]+1.41,D[k+NX-1]+1.41)}
 return{B,D}}
export function route(P,from,to,extra=[]){const{B,D}=grid(P,extra),cell=([x,y])=>{const i=Math.floor((x-GX)/STEP),j=Math.floor((y-GY)/STEP);let b=null;for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){const I=i+u,J=j+v;if(I<1||J<1||I>NX-2||J>NY-2)continue;const k=J*NX+I;if(ok(k)&&(!b||Math.hypot(u,v)<b.d))b={d:Math.hypot(u,v),k}}return b?.k};
 const ok=k=>B[k]===2||B[k]===0&&D[k]>=2,s=cell(from),e=cell(to);if(s===undefined||e===undefined)return null;
 const G=new Map([[s,0]]),prev=new Map,heap=[[0,s]],ex=e%NX,ey=e/NX|0,push=v=>{let i=heap.push(v)-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<heap.length&&heap[c][0]<heap[m][0])m=c;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
 const shut=new Set;while(heap.length){const[,k]=pop();if(k===e)break;if(shut.has(k))continue;shut.add(k);const x=k%NX,y=k/NX|0;if(x<1||y<1||x>NX-2||y>NY-2)continue;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=k+u+v*NX;if(!ok(n)||u&&v&&(!ok(k+u)||!ok(k+v*NX)))continue;const g=G.get(k)+Math.hypot(u,v)*(1+Math.max(0,6-D[n])*.35);if(g<(G.get(n)??1e9)){G.set(n,g);prev.set(n,k);push([g+Math.hypot(n%NX-ex,(n/NX|0)-ey),n])}}}
 if(!prev.has(e)&&s!==e)return null;let L=[];for(let k=e;k!==undefined;k=prev.get(k))L.push([GX+(k%NX+.5)*STEP,GY+((k/NX|0)+.5)*STEP]);L.reverse();
 // round the corners, never into a wall
 const at=(x,y)=>ok(Math.floor((y-GY)/STEP)*NX+Math.floor((x-GX)/STEP));for(let t=0;t<60;t++)L=L.map((p,i)=>{if(!i||i===L.length-1)return p;const q=[(L[i-1][0]+2*p[0]+L[i+1][0])/4,(L[i-1][1]+2*p[1]+L[i+1][1])/4];return at(...q)?q:p});
 return L}
class Track{constructor(p){this.p=p;this.s=[0];for(let i=1;i<p.length;i++)this.s.push(this.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));this.L=this.s[this.s.length-1]}
 at(d){d=cl(d,0,this.L);let i=1;while(i<this.s.length-1&&this.s[i]<d)i++;if(this.p.length<2)return[...this.p[0]];const k=(d-this.s[i-1])/(this.s[i]-this.s[i-1]||1);return[mix(this.p[i-1][0],this.p[i][0],k),mix(this.p[i-1][1],this.p[i][1],k)]}}

export function nav(A){const{st,M,lvl,APT,walk,say,el,btn,calm}=A;
 // ---------- links
 const query=new URLSearchParams(location.search);let linked='';
 const toast=(t,ms=2600)=>{const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',ms)};
 function linkOf(){const a=APT[st.n],u=new URL(location.pathname,location.origin);if(st.place){u.searchParams.set('entrance',A.places[st.place].link);return u.href}u.searchParams.set('apt',a.n);if(st.mode==='walk')u.searchParams.set('view',st.view?'out':'walk');if(A.level()!==a.lv[0])u.searchParams.set('floor',A.level());return u.href}
 async function share(){const url=linkOf(),title=say('Motzkin 5, Petah Tikva')+', '+(st.place?say(A.places[st.place].name):say('Apartment {0}',st.n)),what=say(st.place?'Link to this entrance':'Link to this apartment');
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title,url})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast(say('Link copied'))}catch{const i=el('input',{className:'btn',value:url,readOnly:true,dir:'ltr','aria-label':what});i.style.cssText='width:100%;font-weight:500';A.sheet(what,i);i.focus();i.select()}}
 const icon=d=>{const s=el('span',{ariaHidden:'true'});s.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;return s};
 const shareB=()=>{const b=btn('',share,{l:say(st.place?'Share a link to this entrance':'Share a link to this apartment')});b.title=b.getAttribute('aria-label');b.classList.add('ico');b.append(icon('<path d="M12 15V4M8 7.5L12 3.5l4 4M6 11H5v9h14v-9h-1"/>'));return b};
 function openLink(){const n=+query.get('apt');if(query.has('sources'))sources();{const e=Object.values(A.places).find(p=>p.link===query.get('entrance'));if(e)return e.id}if(!Number.isInteger(n)||!APT[n])return;st.n=n;const f=query.get('floor'),v=query.get('view');if(APT[n].lv.includes(f))st.lv=f;return v==='walk'||v==='out'?v:'apt'}
 // the address keeps its link only until something else is on screen, so a copied address never opens a different view
 const shown=()=>[st.place,st.n,st.mode,!!st.view,A.level()].join();function address(){if(linked&&shown()!==linked){linked='';history.replaceState(null,'',location.pathname)}}
 const opened=()=>{if(location.search)linked=shown()};

 // ---------- the drawings the model was made from
 let SRC=null;const day=(d,month='long')=>new Intl.DateTimeFormat(A.lang(),{day:'numeric',month,year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const srcLoad=fetch('sources.json?v=193').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{SRC=j;for(const b of document.querySelectorAll('.srcb'))b.textContent=srcLabel()}).catch(()=>{});
 const srcLabel=()=>SRC?say('Plans: {0}',day(SRC.sets[0].date,'short')):say('Source documents');
 async function sources(){await srcLoad;const L=A.lang();if(!SRC)return A.sheet(say('Source documents'),el('p',{textContent:say('The list did not load. Reload the page to try again.')}));
  A.sheet(say('Source documents'),el('p',{textContent:say('The files this model was made from. The date is when each set was issued.')}),...SRC.sets.flatMap(s=>[el('h3',{textContent:s.name[L]}),el('p',{className:'facts',textContent:day(s.date)}),el('table',{className:'src'},...s.files.map(f=>el('tr',{},el('td',{},el('bdi',{dir:'ltr',textContent:f.file})),el('td',{textContent:f.use[L]}))))]),el('h3',{textContent:SRC.around.name[L]}),el('p',{className:'facts',textContent:say('Checked on {0}',day(SRC.around.date))}),el('table',{className:'src web'},...SRC.around.list.map(s=>el('tr',{},el('td',{},el('a',{href:s.url,target:'_blank',rel:'noopener'},el('bdi',{textContent:s.name[L]}))),el('td',{textContent:s.use[L]+(s.date?' '+day(s.date).replace(/\.$/,'')+'.':'')})))),el('p',{textContent:say('Finishes and planting are illustrative until the builder confirms them.')}))}
 const sourcesB=()=>el('button',{className:'srcb',type:'button',textContent:srcLabel(),onclick:sources});

 // ---------- the small map
 const map=$('#map'),NS='http://www.w3.org/2000/svg',S=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};let mk='',arrow=null,shapes=new Map,cur=null,lim=[0,0,0,0]; // lim: the part of the plan on the map; the arrow of someone further away stays at its edge
 const path=r=>r.reduce((s,v,i)=>s+(i%2?-v+' ':(i?'L':'M')+v+' '),'')+'Z';
 function drawMap(){const on=st.mode==='walk'&&!st.tour&&!st.view;map.hidden=!on;if(!on)return;const k=[st.place||st.n,A.level(),A.lang()].join();if(k===mk)return;mk=k;map.textContent='';shapes=new Map;cur=null;const R=A.rooms(),b=[Math.min(...R.map(r=>r.b[0])),Math.min(...R.map(r=>r.b[1])),Math.max(...R.map(r=>r.b[2])),Math.max(...R.map(r=>r.b[3]))],w=b[2]-b[0]+60,h=b[3]-b[1]+60;
  const s=S('svg',{viewBox:`${b[0]-30} ${-b[3]-30} ${w} ${h}`});map.style.aspectRatio=w+'/'+h;lim=[b[0]-30,-b[3]-30,w,h];const Z=plan(A.level());s.append(S('path',{d:st.place?R.map(r=>path(r.ring)).join(''):path(Z.zones[APT[st.n].z])+Z.bal.filter(q=>q[0]===APT[st.n].z).map(q=>path(q[1])).join(''),class:'mw'}));
  for(const r of R){const p=S('path',{d:path(r.ring),class:r.out?'mr mo':'mr'});p.append(S('title',{}));p.firstChild.textContent=say(A.rname(r));shapes.set(r,p);s.append(p)}
  arrow=S('g',{});arrow.append(S('path',{d:'M20 0L230-105A253 253 0 0 1 230 105Z',class:'mv'}),S('circle',{r:46,class:'mc'}),S('path',{d:'M34 0L-18-24L-8 0L-18 24Z',class:'mp'}));s.append(arrow);map.append(s)}
 map.onclick=e=>{const s=map.firstChild;if(!s)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse()),x=q.x,y=-q.y,off=r=>Math.hypot(Math.max(r.b[0]-x,0,x-r.b[2]),Math.max(r.b[1]-y,0,y-r.b[3])),R=A.rooms();A.goRoom(R.find(r=>pip(x,y,r.ring))||[...R].sort((a,b)=>off(a)-off(b))[0]);A.kick()};
 function moveMap(){if(map.hidden||!arrow)return;const[x0,y0,w,h]=lim,in_=(v,a,l)=>Math.max(a+50,Math.min(a+l-50,v));arrow.setAttribute('transform',`translate(${in_(walk.x,x0,w).toFixed(1)} ${in_(-walk.y,y0,h).toFixed(1)}) rotate(${(-walk.yaw*180/Math.PI).toFixed(1)})`);if(walk.room!==cur){shapes.get(cur)?.classList.remove('on');cur=walk.room;shapes.get(cur)?.classList.add('on')}}

 // ---------- view by floor
 let rise=0,cmp=null;
 const plan=id=>M.plans[lvl[id].plan],spotsNow=()=>outlooks(plan(A.level()),APT[st.n].z);
 const stand=(o,yaw=0,pitch=-.06)=>Object.assign(walk,{x:o.x,y:o.y,yaw:o.yaw+yaw,face:o.yaw+yaw,pitch,to:null,room:o.r});
 function viewOn(here=true){const L=spotsNow(),o=here&&L.find(o=>o.r===walk.room)||L[0];if(!o)return;st.view=true;cmp=o;walk.z=walk.gz=0;walk.out=false;stand(o);A.rebuild();A.size()}
 function viewOff(){st.view=false;rise=0;A.rebuild();A.size()}
 const floorsHere=()=>{const z=APT[st.n].z,o=[];for(const l of M.levels)if(l.apts[z])o.push([l.id,l.apts[z]]);return o};
 function toFloor(id,n){const was=cmp,same=APT[n].z===APT[st.n].z,off=same?turn(walk.yaw-was.yaw):0,y0=A.eye(),pitch=same?walk.pitch:-.06;A.go({n,lv:id},()=>{st.n=n;st.auto=false;st.lv=id;const L=spotsNow();cmp=same?[...L].sort((a,b)=>score(a)-score(b))[0]:L.find(o=>o.r.out===was.r.out)||L[0];function score(o){return Math.hypot(o.x-was.x,o.y-was.y)+(Math.abs(turn(o.yaw-was.yaw))>.5?5e3:0)+(o.r.out===was.r.out?0:300)}stand(cmp,off,pitch);A.rebuild();rise=calm||!same||!was.r.out||!cmp.r.out?0:y0-A.eye();A.kick()})}
 function viewUI(X,E){const s=el('div',{className:'scroll'});for(const[id,n]of floorsHere())s.append(btn(id==='G'?say('Ground'):id,()=>toFloor(id,n),{on:id===A.level(),l:say('View from {0}',id==='G'?say('ground floor'):say('floor {0}',id))}));
  const z=APT[st.n].z,street=z==='N'?-300:-16,h=Math.round((A.eye()-street*C));
  $('#sub').textContent=say(z==='N'?'Eye level is about {0} m above Motzkin Street.':'Eye level is about {0} m above Hayun Street.',h);const back=btn('',viewOff,{p:1,l:say('Back to the rooms')});back.title=say('Back to the rooms');back.classList.add('ico','back');back.append(icon('<path d="M15 5l-7 7 7 7"/>'));
  X.append(el('div',{className:'row'},back,s));E.append(A.onFloor(A.level(),n=>{if(n!==st.n)toFloor(A.level(),n)},st.n),el('div',{className:'row'},el('p',{className:'facts',textContent:say('This shows how open the view is, not what it will look like.')}),shareB()));
  requestAnimationFrame(()=>A.centre(s))}

 // ---------- arrival tour: the apartment's own street, lobby and elevator, then its hall, living room and balcony
 const BEDS=[[4004,-25,4414,341],[4209,341,4414,414],[3724,661,4390,779],[2700,-300,4414,-190],[-412,5,44,413],[-412,771,69,1103],[-412,682,-15,775]];
 const WAY={N:{street:'Motzkin Street',lv:'B1',from:[4830,430],lift:[2585,470],hall:[2580,470],air:[[8200,1500,2700],[5600,900,1500],[4830,430,-140]],look:[[2600,400,1500],[3500,525,-100]],near:x=>x>3720},
  S:{street:'Hayun Street',lv:'G',from:[-1250,430],lift:[1230,505],hall:[1230,505],air:[[-4600,-900,2900],[-2600,-100,1900],[-1250,430,144]],look:[[1200,400,1500],[500,525,170]],near:x=>x<225}};
 const ground=(lv,x)=>lv==='B1'?(x>4430?-300:x>3985?-284:-274):x<-412?-16:x<-15?-16+(x+412)/397*14:x<219?-2:x>2531?35:0;
 let tour=null;
 function start(n){const z=APT[n].z,w=WAY[z==='N'?'N':'S'],target=APT[n].lv[0],P=M.plans[lvl[target].plan];const change={mode:'walk',place:null,n,lv:target,tour:true};
  A.go(change,()=>{Object.assign(st,{mode:'walk',place:null,n,lv:target,sel:true,view:false,far:true});walk.z=walk.gz=0;walk.out=false;const R=A.rooms(),keep=r=>{A.goRoom(r);return{x:walk.x,y:walk.y,yaw:walk.yaw,pitch:walk.pitch,r}};const living=keep(R[0]),out=R.find(r=>r.out),end=out?outlooks(P,z).find(o=>o.r===out)||keep(out):null;
   if(end)living.yaw=Math.atan2(end.y-living.y,end.x-living.x);living.pitch=-.06;
   // the look inside turns toward the longest open line across the room, then back to the way out
   let far=0;living.side=0;for(let i=-15;i<=15;i++){const a=living.yaw+i*.1;let d=0;while(d<1200&&pip(living.x+Math.cos(a)*d,living.y+Math.sin(a)*d,living.r.ring))d+=15;if(d>far+20){far=d;living.side=i*.1}}
   const direct=w.lv===target,seg=[{k:'air',t:7}],line=(P,a,b,x)=>route(P,a,b,x)||[a,b],add=(lv,P,a,b,v,x)=>{const T=new Track(line(P,a,b,x));seg.push({k:'way',lv,T,t:T.L/v+1})};
   if(direct)add(w.lv,P,w.from,[living.x,living.y],170,BEDS);else{add(w.lv,M.plans[lvl[w.lv].plan],w.from,w.lift,230,BEDS);seg.push({k:'lift',t:2.6});add(target,P,w.hall,[living.x,living.y],150)}
   seg.push({k:'look',t:4,a:living});if(end){add(target,P,[living.x,living.y],[end.x,end.y],130);seg.push({k:'rest',t:3.5,a:end})}
   st.tour=tour={w,seg,i:0,t:0,run:true,living,end:end||living,target,dx:0,dy:0,yaw:null,pitch:0,z:null,name:'',env:null};A.rebuild();A.size();pose(0);A.kick()})}
 // a slower set of still views for people who ask for less motion
 const ease=(u,n)=>calm?Math.min(n-1,Math.floor(u*n))/(n-1):smooth(u);
 function pose(dt){const q=tour,s=q.seg[q.i],u=cl(q.t/s.t);let x,y,z,yaw,pitch=-.04;
  if(s.k==='air'){const k=ease(u,2),b=(p,i)=>(1-k)**2*p[0][i]+2*k*(1-k)*p[1][i]+k*k*p[2][i],a=q.w.air,l=q.w.look,j=smooth(cl(k*1.15)),t=[0,1,2].map(i=>mix(l[0][i],l[1][i],j));x=b(a,0);y=b(a,1);z=b(a,2);yaw=Math.atan2(t[1]-y,t[0]-x);pitch=Math.atan2(t[2]-z,Math.hypot(t[0]-x,t[1]-y));q.yaw=yaw;q.pitch=pitch;q.z=z}
  else if(s.k==='way'){const d=s.T.L*(calm?cl((Math.floor(u*3)+.5)/3):u<.12?u*u/.24/.88:u>.88?1-(1-u)**2/.24/.88:(u-.06)/.88),[a,b]=s.T.at(d),f=s.T.at(d+190),g=s.lv==='G'||s.lv==='B1'?ground(s.lv,a)+lvl[s.lv].ffl*(s.lv==='B1'?0:1):lvl[s.lv].ffl;x=a;y=b;const n=q.seg[q.i+1];yaw=Math.hypot(f[0]-a,f[1]-b)>25?Math.atan2(f[1]-b,f[0]-a):q.yaw??0;if(n?.a&&s.T.L-d<230)yaw+=turn(n.a.yaw-yaw)*smooth(1-(s.T.L-d)/230);const e=g+160;q.z=q.z===null||calm?e:q.z+(e-q.z)*(1-Math.exp(-dt*5));z=q.z}
  else if(s.k==='lift'){const h=q.at||[...q.w.lift,lvl[q.w.lv].ffl+160,q.yaw];[x,y,z]=h;yaw=h[3];q.at=h}
  else{x=s.a.x;y=s.a.y;z=lvl[q.target].ffl+(lvl[q.target].id==='G'&&x>2531?35:0)+160;yaw=s.a.yaw+(calm?0:s.k==='look'?s.a.side*Math.sin(u*Math.PI):Math.sin(u*Math.PI*2)*.34);pitch=mix(q.pitch,s.a.pitch??-.06,.1)}
  if(q.yaw===null||calm||s.k==='air')q.yaw=yaw;else q.yaw+=turn(yaw-q.yaw)*(1-Math.exp(-dt*3.2));q.pitch+=(pitch-q.pitch)*(calm?1:1-Math.exp(-dt*3));
  if(q.run){q.dx*=Math.exp(-dt*3);q.dy*=Math.exp(-dt*3)}
  Object.assign(walk,{x,y,yaw:q.yaw+q.dx,pitch:cl(q.pitch+q.dy,-1.1,1.1),to:null});q.eye=z;
  const name=s.k==='lift'?say('Elevator to {0}',lname(q.target)):st.far&&(s.k==='air'||q.w.near(x))?say(q.w.street):null;caption(name??inside(x,y))}
 const lname=id=>id==='G'?say('ground floor'):say('floor {0}',id);
 function inside(x,y){const r=A.rooms().find(r=>pip(x,y,r.ring));if(r&&(!st.far||tour.w.lv===tour.target)){tour.room=r;return say(A.rname(r))}return st.far||tour.w.lv===tour.target?say('Lobby'):A.fname(tour.target)}
 function caption(t){if(t===tour.name)return;tour.name=t;$('#sub').textContent=t}
 function tick(dt){const q=tour;if(!q)return false;if(!q.run){pose(0);return q.moved?!(q.moved=false):false}q.t+=dt;const s=q.seg[q.i];
  if(s.k==='lift'){const v=$('#veil');if(q.t<s.t*.8){if(!v.classList.contains('on')){v.firstChild.textContent=say('Elevator to {0}',lname(q.target));v.classList.add('on')}}else v.classList.remove('on');if(!s.done&&q.t>.7){s.done=true;st.far=false;const h=q.w.hall,z=lvl[q.target].ffl+(q.target==='G'&&h[0]>2531?35:0)+160,f=q.seg[q.i+1].T.at(190);q.at=[...h,z,Math.atan2(f[1]-h[1],f[0]-h[0])];q.yaw=q.at[3];q.z=z;A.rebuild()}}
  if(q.t>=s.t){q.t=0;q.i++;const n=q.seg[q.i];if(!n){finish();return true}if(st.far&&n.k!=='way'&&n.k!=='lift'){st.far=false;A.rebuild()}}
  if(tour)pose(dt);
  // no elevator on the way: the inside light takes over at the lobby door
  if(tour&&st.far&&q.w.lv===q.target&&q.seg[q.i].k==='way'&&!q.w.near(walk.x)){st.far=false;A.rebuild()}return true}
 function clear(){tour=st.tour=null;st.far=false;$('#veil').classList.remove('on')}
 function finish(){const e=tour.end;clear();Object.assign(walk,{x:e.x,y:e.y,yaw:e.yaw,face:e.yaw,pitch:e.pitch??-.06,room:e.r,to:null});A.rebuild();A.size()}
 const stop=()=>{clear();A.setMode('building')};
 function tourUI(X){X.append(el('div',{className:'row'},btn(say(tour.run?'Pause':'Continue'),()=>{tour.run=!tour.run;A.ui();A.kick()},{p:1}),btn(say('Skip to the end'),finish),btn(say('Stop'),stop)));$('#sub').textContent=tour.name}
 function pick(){if(st.n)return start(st.n);const g=el('div',{className:'nums'});for(const a of APT)if(a)g.append(btn(String(a.n),()=>{A.close();start(a.n)},{l:say('Apartment {0}',a.n)}));A.sheet(say('Arrive home'),el('p',{textContent:say('A short walk from the street to the balcony. It runs by itself. Which apartment?')}),g)}
 const tourB=()=>btn(say('Arrive home'),pick);
 function look(dx,dy){if(!tour)return false;tour.dx+=dx*.0045;tour.dy=cl(tour.dy+dy*.0045,-1,1);tour.moved=true;if(tour.run&&Math.abs(dx)+Math.abs(dy)>0){tour.run=false;A.ui()}A.kick();return true}
 addEventListener('keydown',e=>{if(e.key==='Escape'&&tour&&$('#sheet').hidden)stop()});

 return{opened,toast,shareB,sourcesB,tourB,openLink,address,sources,drawMap,moveMap,viewOn,viewUI,tourUI,look,tick,start,stop,clear,finish,
  viewB:()=>btn(say('View by floor'),()=>viewOn()),
  eyeOff(dt){if(!rise)return 0;rise*=Math.exp(-dt*3.4);if(Math.abs(rise)<.004)rise=0;return rise},rise:()=>rise,tourEye:()=>tour?tour.eye:null,envRoom:()=>tour?.room,
  leave(){if(tour)clear();st.view=false;rise=0},relabel(){mk='';if(tour?.seg[tour.i].k==='lift')$('#veil').firstChild.textContent=say('Elevator to {0}',lname(tour.target));for(const b of document.querySelectorAll('.srcb'))b.textContent=srcLabel()}}}
