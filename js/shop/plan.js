// The shop as the walk knows it: the plan (x/shop/plan.json) and the line one walks (x/shop/walk-*.json), and where on the page each step of it lies.
import * as T from '../expo/three.js?v=6ecd1f48';import {shop,face,pick} from './geo.js?v=4ccd8088';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function plan(L){const B=shop(L),zone=Object.fromEntries(L.rooms.map((r,i)=>[r.id,i])),st=L.stations.map(s=>({...s,zone:zone[s.room],b:B.by[s.id]||null,face:B.by[s.id]?face(B.by[s.id]).map(p=>V(...p)):null}));
 return{L,B,zones:L.rooms,zone,stations:st,byId:Object.assign(Object.create(null),Object.fromEntries(st.map(s=>[s.id,s]))),pick:(o,d)=>{const b=pick(B,[o.x,o.y,o.z],[d.x,d.y,d.z]);return b&&st.find(s=>s.b===b)}}}
/* J.line: place, height, turn, tilt and lens, evenly along s. J.stops: s along the line, y on the page. Round every stop the page moves more than the feet: a gentle rest, never a halt */
/* from the children's table to the cats the drawn line brushes past the statue at a hand's breadth, and the head swings there and back. Here it goes round the statue in one wide bow, with the statue at its side and the shop ahead.
   The step grows a little longer by that; everything after it moves on by as much */
const BOW=[[.45,-2.05],[-.32,-2.8],[-.68,-3.85],[-.38,-4.95],[.45,-5.85],[1.6,-6.45]],LOOK=[[.3,-.52],[.44,-.36],[.6,-.44]]; // places on the floor, and the turn of the head at a share of the way
function bow(J){const a=J.stops.find(q=>q.id==='table'),b=J.stops.find(q=>q.id==='cats');if(!a||!b||J.bow)return J;const n=J.line.length-1,ds=J.S/n,i0=Math.round(a.s/ds),i1=Math.round(b.s/ds),A=J.line[i0],B=J.line[i1],K=[[A[0],A[2]],...BOW,[B[0],B[2]]],pt=[];
 const c=(p,q,r,s,t)=>.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t);for(let i=0;i<K.length-1;i++){const p=K[i-1]||K[i],q=K[i],r=K[i+1],s=K[i+2]||r;for(let k=0;k<60;k++)pt.push([c(p[0],q[0],r[0],s[0],k/60),c(p[1],q[1],r[1],s[1],k/60)])}pt.push(K.at(-1));
 const u=[0];for(let i=1;i<pt.length;i++)u.push(u[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));const U=u.at(-1),Y=[[0,A[3]],...LOOK,[1,B[3]]],sl=Y.map((y,i)=>{if(!i||i===Y.length-1)return 0;const p=(y[1]-Y[i-1][1])/(y[0]-Y[i-1][0]),q=(Y[i+1][1]-y[1])/(Y[i+1][0]-y[0]);return p*q>0?2*p*q/(p+q):0});
 const yaw=e=>{let i=0;while(i<Y.length-2&&e>=Y[i+1][0])i++;const w=Y[i+1][0]-Y[i][0],t=(e-Y[i][0])/w,t2=t*t,t3=t2*t;return Y[i][1]*(2*t3-3*t2+1)+Y[i+1][1]*(3*t2-2*t3)+sl[i]*w*(t3-2*t2+t)+sl[i+1]*w*(t3-t2)};
 const L=pt.map((p,i)=>{const e=u[i]/U,k=e*e*(3-2*e),far=Math.sin(Math.PI*e);return[p[0],mix(A[1],B[1],k)+far*.05,p[1],yaw(e),mix(A[4],B[4],k)*(1-far*.6)-.03*far,mix(A[5],B[5],k)]}),s=[0];for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i];s.push(s[i-1]+Math.max(1e-5,Math.hypot(q[0]-p[0],q[2]-p[2],(q[1]-p[1])*1.2,(q[3]-p[3])*2.1,(q[4]-p[4])*2.1)))}
 const m=Math.round(s.at(-1)/ds),line=J.line.slice(0,i0+1);for(let k=1,j=0;k<m;k++){const v=s.at(-1)*k/m;while(j<s.length-2&&s[j+1]<v)j++;const t=(v-s[j])/(s[j+1]-s[j]);line.push(L[j].map((x,c)=>mix(x,L[j+1][c],t)))}line.push(...J.line.slice(i1));
 const D=(m-(i1-i0))*ds,dy=Math.round(D*92);return{...J,bow:true,S:J.S+D,page:J.page+dy,line,stops:J.stops.map(q=>q.s>a.s+.01?{...q,s:q.s+D,y:q.y+dy}:q)}}
export function walk(P,J){J=bow(J);const l=J.line,n=l.length-1,S=J.S,q=J.stops,REST=.72,ease=t=>mix(t,t*t*(3-2*t),REST),
 seg=(k,v)=>{let i=0;while(i<q.length-2&&v>=q[i+1][k])i++;return i},turn=l.map((a,i)=>i?Math.abs(a[3]-l[i-1][3])/(S/n):0);
 const W={S,page:J.page,near:J.near||{},stops:q.map((v,i)=>({...v,i,t:v.ids.map(k=>P.byId[k]).filter(Boolean)})),
  at(s,o){const f=clamp(s/S)*n,i=Math.min(n-1,f|0),k=f-i,a=l[i],b=l[i+1],m=j=>mix(a[j],b[j],k);o.p.set(m(0),m(1),m(2));o.yaw=m(3);o.pitch=m(4);o.f=m(5);return o},
  // how much the head turns here for one step
  turn(s){const i=Math.round(clamp(s/S)*n);let m=0;for(let k=Math.max(0,i-2);k<=Math.min(n,i+2);k++)m=Math.max(m,turn[k]);return m},
  place(y){if(y<=0)return 0;if(y>=J.page)return S;const i=seg('y',y),a=q[i],b=q[i+1];return mix(a.s,b.s,ease((y-a.y)/(b.y-a.y)))},
  spot(s){if(s<=0)return 0;if(s>=q.at(-1).s)return J.page;const i=seg('s',s),a=q[i],b=q[i+1],e=(s-a.s)/(b.s-a.s);let lo=0,hi=1;for(let k=0;k<22;k++){const m=(lo+hi)/2;ease(m)<e?lo=m:hi=m}return mix(a.y,b.y,(lo+hi)/2)},
  here:(s,d=.5)=>{let b=null;for(const v of W.stops){const k=Math.abs(v.s-s);if(k<d){d=k;b=v}}return b},near1:s=>W.stops.reduce((a,v)=>Math.abs(v.s-s)<Math.abs(a.s-s)?v:a)};
 for(const v of W.stops)for(const t of v.t){t.s=v.s;t.stop=v}
 return W}
export const order=J=>J.stops.flatMap(q=>q.ids);
