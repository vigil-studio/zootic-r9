// The shop in plain numbers: blocks that stand in the way, the walls, and what a straight look meets first. Used by the walk in the browser and by tools/shop-stations.mjs. No imports.
const R=Math.PI/180;
/* a block: middle of its foot, size, turned about the vertical */
export const block=(pos,size,yaw=0,o={})=>{const c=Math.cos(yaw*R),s=Math.sin(yaw*R);return{x:pos[0],y:pos[1],z:pos[2],w:size[0],h:size[1],d:size[2],c,s,...o,
 // from the world into the block's own axes and back. z of its own points out of its front
 into(p,v){const x=p[0]-(v?0:pos[0]),z=p[2]-(v?0:pos[2]);return[x*c-z*s,p[1]-(v?0:pos[1]),x*s+z*c]},out(q){return[q[0]*c+q[2]*s+pos[0],q[1]+pos[1],-q[0]*s+q[2]*c+pos[2]]},N:[s,0,c]}};
// what hangs, lies flat, moves or is looked through is no obstacle
const OPEN=/^(fascia|step|door|window|window-side|duct|gate|green-wall)$/;
export const GATE={x:-2.4,z:[-7.6,-9.05]},DOOR={hinge:1.05,w:1.04,h:2.62};
export function shop(L){
 const fit=L.fittings.filter(f=>!OPEN.test(f.kind)).map(f=>block(f.pos,f.size,f.yaw,{id:f.kind,thin:/^(plant|lit-sign|leaflet-stand)$/.test(f.kind)})),
  sta=L.stations.filter(s=>s.pos).map(s=>block(s.pos,s.box,s.yaw,{id:s.id,top:!!s.top,sta:true})),
  hall=L.rooms.find(r=>r.id==='hall'),front=L.rooms.find(r=>r.id==='front'),X=hall.x[1],H=front.h,W=(x0,x1,z0,z1)=>block([(x0+x1)/2,0,(z0+z1)/2],[x1-x0,H,z1-z0],0,{id:'wall',wall:true});
 const walls=[W(hall.x[0]-.2,hall.x[0],hall.z[1],0),W(X-.06,X+.06,GATE.z[0],0),W(X-.06,X+.06,hall.z[1],GATE.z[1]),W(X,front.x[1],front.z[1]-.12,front.z[1]),W(front.x[1],front.x[1]+.2,front.z[1],0),W(hall.x[0],X,hall.z[1]-.2,hall.z[1])];
 return{fit,sta,walls,all:[...fit,...sta,...walls],by:Object.fromEntries(sta.map(s=>[s.id,s]))}}
/* where the line p + t*v enters a block (t, or Infinity) */
export const enter=(b,p,v)=>{const a=b.into(p),d=b.into(v,1);let lo=-Infinity,hi=Infinity;for(const[i,m,M]of[[0,-b.w/2,b.w/2],[1,0,b.h],[2,-b.d/2,b.d/2]]){const k=d[i]||1e-9,u=(m-a[i])/k,w=(M-a[i])/k;lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w))}return lo<=hi&&hi>0?Math.max(lo,0):Infinity};
/* is q seen from p? own: the blocks that are being looked at */
export const sees=(S,p,q,own=[])=>{const v=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];for(const b of S.all)if(!own.includes(b)&&enter(b,p,v)<.985)return b;return null};
/* the first enclosure on the line, unless something else stands before it */
export const pick=(S,p,v,far=30)=>{let t=far,hit=null;for(const b of S.all){const k=enter(b,p,v);if(k<t){t=k;hit=b}}return hit?.sta?hit:null};
// the corners of what one wants to see of an enclosure: its front, or the whole rim of an open pen
export const face=b=>b.top?[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>b.out([i*b.w/2,b.h,j*b.d/2])):[[-1,0],[1,0],[1,1],[-1,1]].map(([i,j])=>b.out([i*b.w/2,j*b.h,b.d/2]));
