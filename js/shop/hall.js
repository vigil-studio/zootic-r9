// The three zones of the shop: street, reception, hall of tanks. Each comes from Blender as plain numbers (x/shop/<zone>.json and .bin) with one baked light picture.
// They are fetched one after the other, the visitor's own first; until one is here a plain model from the plan stands in its place.
import * as T from '../expo/three.js?v=6ecd1f48';import {V} from './plan.js?v=4ccd8088';import {VS,FS,env,glass} from './mat.js?v=4ccd8088';import {model} from './model.js?v=4ccd8088';
const H='x/shop/',SOFT=/t-(floor|floor-r|panel|conc|dusk)\.webp$/; // these are soft all over: half their size shows the same
export function hall(P,pics,have,opt){const group=new T.Group,has=new Set(have||[]),white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;const res=new T.Vector2(1,1),mirror={value:white};let mats=null;
 const zones=P.zones.map((r,i)=>{const n=H+r.id;return{r,i,n,E:env(r,i),plain:null,real:null,state:has.has(n+'.json')&&has.has(n+'.bin')&&has.has(H+'mats.json')?'':'none',tries:0}});
 const plain=q=>{if(!q.plain){q.plain=model(P,q.r.id);group.add(q.plain)}return q.plain};
 async function bring(q){q.state='load';try{/* a file that does not even begin to come in ten seconds is given up, so that the rest of the shop is not kept waiting for it; one that has begun may take its time */const u=f=>{const c=new AbortController;let t=setTimeout(()=>c.abort(),10000);return fetch(opt.root+f+'?v=6613b6b5',{signal:c.signal}).then(r=>{clearTimeout(t);t=setTimeout(()=>c.abort(),90000);return r.ok?r:Promise.reject(Error(r.status+' '+f))})};mats??=await u(H+'mats.json').then(r=>r.json());
   const packed='DecompressionStream'in window&&!opt.raw,bin=()=>u(q.n+'.bin').then(r=>r.arrayBuffer()),[j,b]=await Promise.all([u(q.n+'.json').then(r=>r.json()),packed?u(q.n+'.bin.gz').then(r=>r.headers.get('content-encoding')==='gzip'?r:new Response(r.body.pipeThrough(new DecompressionStream('gzip')))).then(r=>r.arrayBuffer()).then(unpack).catch(bin):bin()]);
   const g=new T.Group,maps=[],S=j.light?.S||1,light=k=>has.has(`${q.n}-light${k}.webp`)?`${q.n}-light${k}.webp`:null,fine=opt.phone?light('-m')||light(''):light('')||light('-m');q.tiny=light('-t');q.fine=fine;
   for(const m of j.meshes){const geo=new T.BufferGeometry,M=mats[m.mat]||{};read(geo,m,b);let o;
    if(m.mat==='glass'){o=new T.Mesh(geo,glass(q.E));o.renderOrder=5}
    else{const thin=/^(wire|grid)/.test(m.mat),lit=!M.unlit,floor=/^floor/.test(m.mat)&&q.i>0,def={};if(M.map)def.MAP='';if(M.alpha)def[thin?'WIRE':'CUT']='';if(!lit)def.UNLIT='';if(M.roughMap)def.ROUGH='';if(floor&&opt.mirror)def.FLOOR='';
     const U={...q.E,tMap:{value:white},tRough:{value:white},tLight:{value:white},tMirror:mirror,uRes:{value:res},uCol:{value:V(...(M.color||[1,1,1]))},uRough:{value:M.rough??.8},uMetal:{value:M.metal||0},uS:{value:S},uCut:{value:+M.alpha||.5},uLift:{value:q.i?1:.12}};
     o=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:U,defines:def,side:M.double?T.DoubleSide:T.FrontSide,alphaToCoverage:!!M.alpha}));o.userData.floor=floor&&opt.mirror;
     if(M.map){const col=U.uCol.value,m0={u:U.tMap,f:H+M.map,rep:true,col:U.uCol,own:col,o:M.alpha?o:null};if(M.avg)U.uCol.value=V(...(M.color||[1,1,1]).map((v,i)=>v*M.avg[i]));if(M.alpha)o.visible=false;maps.push(m0)}
     if(M.roughMap)maps.push({u:U.tRough,f:H+M.roughMap,rep:true});if(lit&&fine)maps.push({u:U.tLight,f:fine,light:true})}
    o.name=m.name||m.mat;if(m.sta)o.userData.sta=m.sta;o.frustumCulled=geo.boundingSphere!==null;g.add(o)}
   q.next=g;q.maps=maps;q.tris=j.triangles;q.state='maps'}catch(e){console.warn('shop zone:',e.message);q.state='gone';q.tries++;q.again=performance.now()+[3,10,30,60][Math.min(3,q.tries-1)]*1e3}}
 addEventListener('online',()=>{for(const q of zones)if(q.state==='gone')q.again=0});
 const put=(m,rank)=>{const t=pics.get(m.f,{rank:rank+(m.light?-.4:0),repeat:!!m.rep,keep:true,mips:true,half:!!m.rep&&(opt.phone||SOFT.test(m.f))});if(!t)return 0;if(m.u.value===t)return 1;m.u.value=t;if(m.col)m.col.value=m.own;if(m.o)m.o.visible=true;return 2},done=q=>!!q.real||q.state==='none'||q.state==='gone';
 return{group,zones,mirror,res,
  // finished, or something to look at, or never to come
  // painted: nothing in it is still in its plain colours, but for what was asked for once and refused. The light may yet be the soft one
  painted:i=>done(zones[i])||!!zones[i].missed||!!zones[i].draft&&zones[i].lack?.every(m=>m.light||m.missed),
  ready:i=>done(zones[i]),seen:i=>done(zones[i])||!!zones[i].draft,
  frame(zone){let changed=false;const next=[...zones].sort((a,b)=>(Math.abs(a.i-zone)+(a.i<zone?.5:0))-(Math.abs(b.i-zone)+(b.i<zone?.5:0)));
   if(!zones.some(q=>q.state==='load')){const q=next.find(q=>!q.state||q.state==='gone'&&performance.now()>q.again);if(q&&(q===next[0]||next.slice(0,next.indexOf(q)).every(p=>done(p)||p.draft)))bring(q)}
   next.forEach((q,rank)=>{
    if(q.state==='maps'){const tiny=q.tiny&&pics.get(q.tiny,{rank:rank*3-1,keep:true,mips:false});if(q.tiny&&!tiny&&pics.failed(q.tiny))q.missed=true;
     // the zone stands in its own colours and light from the first moment; the fine pictures follow one by one
     if((tiny||!q.tiny)&&!q.draft){q.draft=true;for(const m of q.maps)if(m.light&&tiny)m.u.value=tiny;group.add(q.next);changed=true}
     let all=q.draft;q.lack=[];for(const m of q.maps){const v=put(m,rank*3);if(v>1)changed=true;if(!v){q.lack.push(m);if(pics.failed(m.f))m.missed=true;if(!m.missed)all=false}}if(all){q.real=q.next;q.state='on';changed=true}}
    else if(q.state==='on'&&q.lack.length)q.lack=q.lack.filter(m=>{const v=put(m,rank*3);if(v)changed=true;return!v});
    const stand=!q.real&&!q.draft;if(stand&&(q.state==='none'||q.state==='gone'||q.state==='load'&&opt.shown?.())&&!q.plain){plain(q);changed=true}if(q.plain&&!stand&&q.plain.visible){q.plain.visible=false;changed=true}});
   return changed}}}
// the packed form of tools/pack-bin.mjs back into the plain one, in small portions: the walk goes on meanwhile
const breath=()=>new Promise(r=>setTimeout(r));
async function unpack(b){const u=new Uint8Array(b);if(String.fromCharCode(...u.subarray(0,4))!=='ZPK1')return b;const n=new DataView(b).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n))),R=new ArrayBuffer(h.size);let p=8+n,t=performance.now();
 for(const[o,c,k,q,s]of h.a){if(k==='r'){new Uint8Array(R,o,c).set(u.subarray(p,p+=c));continue}const v=new(k==='s'?Uint16Array:k==='l'?Uint32Array:Float32Array)(R,o,c),L=new Int32Array(s);let j=0;
  for(let i=0;i<c;){for(const e=Math.min(c,i+16384);i<e;i++){const z=u[p+i]|u[p+c+i]<<8|u[p+2*c+i]<<16|u[p+3*c+i]<<24;v[i]=(L[j]+=z>>>1^-(z&1))/q;if(++j===s)j=0}if(performance.now()-t>5){await breath();t=performance.now()}}p+=c*4}return R}
// plain numbers: {pos:[first byte,count],...} in the zone's one file. A thing that stands in many places is written once: 16 numbers each, a 3x4 matrix by rows and its tile in the light picture
function read(geo,m,b){const f=a=>new Float32Array(b,a[0],a[1]);let P=f(m.pos),N=f(m.nor),U=m.uv?f(m.uv):new Float32Array(P.length/3*2),L=m.uv2?f(m.uv2):new Float32Array(P.length/3*2),I=m.idxType==='u16'?new Uint16Array(b,m.idx[0],m.idx[1]):new Uint32Array(b,m.idx[0],m.idx[1]);
 if(m.inst){const q=f(m.inst),c=m.inst[2],n=P.length/3,p=new Float32Array(n*3*c),o=new Float32Array(n*3*c),u=new Float32Array(n*2*c),l=new Float32Array(n*2*c),x=new Uint32Array(I.length*c);
  for(let k=0;k<c;k++){const a=q.subarray(k*16,k*16+16);u.set(U,k*n*2);for(let i=0;i<n;i++){const t=(k*n+i)*3,w=(k*n+i)*2,j=i*3;for(let r=0;r<3;r++){p[t+r]=a[r*4]*P[j]+a[r*4+1]*P[j+1]+a[r*4+2]*P[j+2]+a[r*4+3];o[t+r]=a[r*4]*N[j]+a[r*4+1]*N[j+1]+a[r*4+2]*N[j+2]}l[w]=L[i*2]*a[12]+a[14];l[w+1]=L[i*2+1]*a[13]+a[15]}for(let i=0;i<I.length;i++)x[k*I.length+i]=I[i]+k*n}
  P=p;N=o;U=u;L=l;I=x}
 geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));geo.setAttribute('uv2',new T.BufferAttribute(L,2));geo.setIndex(new T.BufferAttribute(I,1));geo.computeBoundingSphere()}
