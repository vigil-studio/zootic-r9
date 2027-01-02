// Before an enclosure the walk gives way to the real photograph of it (the list is x/shop/photos.json, tools/shop-stations.mjs).
// The change is one of focus: the picture one leaves goes softly out of focus, the next one comes from soft to sharp, and only while both are soft do they lie over one another. So no two scenes can ever be read at once.
// From one photograph to the next the change is direct, and the hall is not seen between them (only where a way is marked `hall`, tools/shop-stations.mjs). The soft part is the smaller one: about a third of the way on the page.
// How much of it is seen follows from the place one stands at, and from nothing else. Forwards, backwards, by wheel, key or map it is the same.
// Every picture has a small glimpse (m/u), which is there long before the photograph: it is shown out of focus, and becomes sharp when the photograph has come.
import {clamp,mix,sm} from './plan.js?v=4ccd8088';
const d=document,PAIR=[.31,.69],HALL=.18,GROW=.03,VIEW={w:2000,h:1000,box:[.3,.3,.7,.7],files:[]},VIEWP={w:460,h:1000,box:[.3,.3,.7,.7],files:[]}; // shares of the way from stop to stop: where one photograph changes into the next, and how much of the way one takes to give way to the hall
// p = how near a photograph is (0 to 1). First the hall goes soft, then the soft photograph comes over the soft hall, then the photograph becomes sharp
export const hallSoft=p=>sm(0,.28,p),over1=p=>sm(.16,.74,p),ownSoft=p=>1-sm(.68,1,p);
// three soft pictures of a photograph, made once and small: [width, rounds of smoothing]. The browser enlarges them, which costs nothing while one walks
const SOFT=[[480,0],[220,2],[120,11]];
const smooth=(c,n)=>{const w=c.canvas.width,h=c.canvas.height,m=c.getImageData(0,0,w,h),a=m.data,t=new Uint8ClampedArray(a.length);for(let r=0;r<n;r++)for(const[s,d,x,X]of[[a,t,4,0],[t,a,w*4,1]])for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,p=(X?j:i)?k-x:k,q=(X?j<h-1:i<w-1)?k+x:k;for(let v=0;v<3;v++)d[k+v]=(s[p+v]+2*s[k+v]+s[q+v]+2)/4;d[k+3]=255}c.putImageData(m,0,0)};
// read from the file itself, which the browser has by now: only so is it made smaller beside the walk and not in its way
const small=(i,w,h)=>fetch(i.src,{cache:'force-cache'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium'})).catch(()=>i);
export function photo({J,root,stage,ui,phone,way,R,calm}){
 const box=d.createElement('div');box.className='expo-real';box.setAttribute('aria-hidden','true');stage.insertBefore(box,ui);
 const all=new Map,LAY=J.stops||{},ST=J.st||{};let ahead=false,w=1,h=1,over=0,blur=0,top=0,free=null,bars=null,order=1,first=Object.keys(LAY)[0];
 const shape=k=>k.startsWith('v:')?phone()?VIEWP:VIEW:k.startsWith('st:')?ST[k.slice(3)]:LAY[k]?.[phone()?'p':'d'],file=v=>{const need=v.w*fit(v).k*Math.min(devicePixelRatio||1,1.5);return(v.files.find(f=>f[0]>=need*.92)||v.files.at(-1))[1]};
 /* the picture fills what the bars leave free, and the animal's box stays inside it, never under words. When both cannot be had (a very wide window), the animal counts: the picture is laid smaller, and its own soft colours go on beside it */
 const fit=v=>{const F=free,B=bars,b=v.box||[.04,.04,.96,.96],bw=(b[2]-b[0])*v.w,bh=(b[3]-b[1])*v.h,k=Math.min(Math.max((B.x1-B.x0)/v.w,(B.y1-B.y0)/v.h),F.w/bw,F.h/bh),
  /* a picture lower than its place stands on the lower edge: the soft band is then above it, where the glass is dark, not under the sand */one=(b0,b1,size,f0,f1,c0,c1,low)=>{const a=b0*size,e=b1*size;let o=(f0+f1)/2-(a+e)/2;if(size>=c1-c0-.5)o=clamp(o,c1-size,c0);else o=low?c1-size:mix(o,(c0+c1-size)/2,.5);return clamp(o,Math.min(f0-a,f1-e),Math.max(f0-a,f1-e))};
  return{k,x:one(b[0],b[2],v.w*k,F.x,F.x+F.w,B.x0,B.x1),y:one(b[1],b[3],v.h*k,F.y,F.y+F.h,B.y0,B.y1,true)}};
 const lay=()=>{const goal=R.goal&&!phone(),f=R.free0();free=f.free;bars=f.bars;return goal};
 // the small glimpses of all stops, asked for once the shop is there: together they weigh less than a tenth of one photograph
 const seen=new Map,glimpse=id=>{let g=seen.get(id);if(!g){g=fetch(`${root}m/${phone()?'t':'u'}/${id}.webp`,{priority:'high'}).then(r=>r.ok?r.blob():null).catch(()=>{seen.delete(id);return null});seen.set(id,g)}return g};
 function get(k){let e=all.get(k);if(e)return e;const v=shape(k);if(!v)return null;const el=d.createElement('div'),pic=d.createElement('div'),back=d.createElement('canvas'),i=new Image,soft=SOFT.map(([w])=>{const c=d.createElement('canvas');c.width=w;c.height=Math.round(w*v.h/v.w);return c});e={k,v,el,i,pic,soft,b:null,o:0,s:0,/* a: its share over the photograph it follows, f: how soft that change has made it, sh: how far it is sharp since it has come */a:1,f:0,sh:0,on:false,done:false,used:0,url:v.files.length?file(v):null,at:null,tries:0};el.className='expo-shot';i.alt='';i.decoding='async';i.width=v.w;i.height=v.h;back.width=192;back.height=108;back.className='expo-back-c';pic.className='expo-pic';pic.style.width=v.w+'px';pic.style.height=v.h+'px';pic.append(i,...soft);el.append(back,pic);all.set(k,e);
  /* the soft pictures, one a frame, and the picture's own colours, two dozen of them, for the edges it does not reach */
  const paint=async t=>{for(const[n,c]of soft.entries()){if(all.get(k)!==e)return t.close?.();const g=c.getContext('2d',{willReadFrequently:n>0});g.imageSmoothingQuality='high';g.drawImage(t,0,0,c.width,c.height);t.close?.();t=c;if(SOFT[n][1])smooth(g,SOFT[n][1]);await new Promise(r=>setTimeout(r,16))}try{const t=d.createElement('canvas'),c=back.getContext('2d');t.width=24;t.height=14;t.getContext('2d').drawImage(soft[2],0,0,24,14);c.filter='blur(9px) brightness(.66)';c.drawImage(t,-14,-8,220,124)}catch{}},
   show=()=>{if(!e.on){box.append(el);e.on=true}},
   bring=()=>{i.src=root+e.url;i.decode().then(async()=>{await paint(await small(i,soft[0].width,soft[0].height));if(all.get(k)!==e)return;show();e.done=true;e.failed=e.lost=false;if(!e.o){e.sh=1;e.warm=3}}).catch(()=>{if(all.get(k)!==e)return;e.failed=e.lost=true;clearTimeout(e.t);e.t=setTimeout(e.again,[2,5,12,25][Math.min(3,e.tries++)]*1e3)})};
  if(!k.startsWith('st:')){const id=k.replace('v:','');glimpse(id).then(async g=>{if(!g||e.on||e.done||all.get(k)!==e)return;await paint(await createImageBitmap(g));if(all.get(k)===e&&!e.done)show()}).catch(()=>{})}
  if(!e.url){i.remove();return e}
  e.again=()=>{if(all.get(k)!==e||e.done)return;clearTimeout(e.t);e.failed=false;i.removeAttribute('src');bring()};bring();return e}
 // b: 0 sharp, 1 as soft as it gets; from one of the pictures to the next softer one
 const focus=(e,b)=>{b=Math.round(b*250)/250;if(b===e.b)return;e.b=b;e.soft.forEach((c,n)=>{const o=clamp(b*SOFT.length-n);c.style.opacity=o;c.style.visibility=o>0?'inherit':'hidden'})};
 // the line is back: what failed is asked for at once
 const back=()=>{for(const e of all.values())if(e.failed){e.tries=0;e.again()}};addEventListener('online',back);
 const drop=e=>{clearTimeout(e.t);all.delete(e.k);e.el.remove();e.i.removeAttribute('src')};
 // the key of what an opened enclosure shows: its stop's own photograph, or its own where it is one of the others
 const key=t=>{if(!t)return null;const q=t.stop;return q&&LAY[q.id]?LAY[q.id].sta===t.id?q.id:ST[t.id]?'st:'+t.id:q.id:null};
 const amount=(q,s)=>{const l=way().stops,n=l[q.i+(s>q.s?1:-1)],g=n?Math.abs(n.s-q.s):3,u=Math.abs(s-q.s)/g;return 1-clamp((u-clamp(1.1/g,.14,.22))/HALL)},
  // does the photograph of this stop change straight into the one of the next?
  direct=q=>{const n=q&&way().stops[q.i+1];return n&&!q.hall&&LAY[q.id]&&LAY[n.id]?n:null},part=s=>{const l=way().stops,i=l.findLastIndex(q=>q.s<=s+1e-4),a=l[Math.max(0,i)],b=direct(a);return b&&s>a.s?{a,b,c:clamp(((s-a.s)/(b.s-a.s)-PAIR[0])/(PAIR[1]-PAIR[0]))}:null};
 R.pace=s=>{const q=part(s);return q?(q.b.s-q.a.s)/.26:0}
 const A={el:box,direct,get full(){return over>.993},get shown(){return top},/* how soft the hall has to be drawn */get soft(){return blur},key,has:id=>!!LAY[id],all,
  size(a,b){w=a;h=b;for(const e of[...all.values()])if(shape(e.k)!==e.v)drop(e);else e.at=null},
  // the stop with a photograph that the veil leads to; a place between two stops has none
  leads:()=>{const v=R.heading;if(v==null)return null;const q=way().near1(v);return LAY[q.id]?q.id:'v:'+q.id},own:t=>!LAY[t.stop?.id]||LAY[t.stop.id].sta===t.id||!!ST[t.id],
  // is the photograph of this stop there, or is there none to wait for
  ready:k=>!!all.get(k)?.on||!!all.get(k)?.failed,
  // the enclosure whose photograph covers the scene: a click means it, not what stands behind it
  get sta(){return over>.5&&top?top.k.startsWith('st:')?top.k.slice(3):LAY[top.k]?.sta??null:null},
  frame(dt,shut){lay();const l=way().stops,goal=R.goal,end=R.veiled?R.heading:null,q=way().near1(end??R.s),want=new Map,pair=goal||end!=null?null:part(R.s),had=over;if(!shut&&!ahead){ahead=true;for(const n of l)glimpse(n.id)}
   if(goal&&!R.veiled){const k=key(goal);/* from an enclosure that covers the scene to another one: no hall between them either */if(k)want.set(k,R.arriving&&had<.9?amount(goal.stop,R.s):1)}else if(end!=null){const k=A.leads();get(k);want.set(k,1)}else if(pair){if(pair.c<1)want.set(pair.a.id,1);if(pair.c>0)want.set(pair.b.id,1)}else for(const n of[l[q.i-1],q,l[q.i+1]])if(n&&LAY[n.id]){const o=amount(n,R.s);if(o>0)want.set(n.id,o)}
   // fetched ahead: this stop, the next, the one before, and what an opened column holds. What lies far behind is given back
   const near=[q,l[q.i+1],l[q.i-1],l[q.i+2]].filter((n,i)=>n&&LAY[n.id]&&(i<3||all.get(q.id)?.done)).map(n=>n.id);if(!shut||want.size)for(const k of near.slice(0,want.size||!shut?4:1)){const e=get(k);if(e){e.used=performance.now();if(!e.done&&!e.lost)break}}
   // the very first photograph is made ready on the street already: the card has its ways of drawing one worked out before anybody walks
   if(first&&!shut&&!want.size&&!all.size){get(first);first=null}
   if(goal){const k=key(goal);k&&(get(k).used=performance.now())}
   for(const e of all.values())if(!want.has(e.k)&&e.o<=0&&!near.includes(e.k)&&e.k!==Object.keys(LAY)[0]&&(performance.now()-e.used>20000||Math.abs((l.find(n=>n.id===e.k)?.i??q.i)-q.i)>3))drop(e);
   let mv=false,clear=1;over=0;top=0;const blur0=blur;blur=0;const lead=[...want].map(([k,o])=>[all.get(k),o]).find(([e,o])=>e?.on&&o>.5&&e.o<.995)?.[0];
   /* two photographs that follow one another: the one behind lies whole under the one ahead, and only while both are soft does that one come or go */
   let pa=null,pb=null;if(pair){pa=all.get(pair.a.id);pb=all.get(pair.b.id);const c=pair.c,on=e=>e?.on&&!(e.lost&&!e.done);if(on(pa)&&on(pb)){const up=(e,o=1)=>{e.o=o;e.s=0;e.held=false;if(e.el.style.zIndex==='')e.el.style.zIndex=++order;if(e.warm){e.warm=0;e.el.classList.remove('gap');e.gap=null;e.css=null;e.at=null}};
     if(c>0&&pb.o<=0&&(c<.36||pa.o<=0))up(pb);/* backwards the one behind is laid under one that may still be coming itself: they go on together */if(c<1&&pa.o<pb.o&&pb.o>.6&&pb.a>.98)up(pa,pb.o);pa.a=1;pa.f=sm(0,.4,c);pb.a=sm(.34,.66,c);pb.f=1-sm(.6,1,c);if(c>0&&+pb.el.style.zIndex<=+pa.el.style.zIndex)pb.el.style.zIndex=++order;if(c<=0&&pb.o>0){pb.o=pb.s=0;pb.a=1;pb.f=0}}else pa=pb=null}
   for(const e of all.values()){if(!e.on)continue;if(e.warm&&want.get(e.k)){e.warm=0;e.gap=null}let o=e.lost&&!e.done?0:want.get(e.k)||0;if(e!==pa&&e!==pb&&(o||e.o<=0)){e.a=1;e.f=0}
    if(e.done&&e.sh<1)e.sh=Math.min(1,e.sh+dt/.5),mv=true;else if(!e.done)e.sh=0;
    /* one photograph gives way to another at the same place: the old one stays under it until the new one is whole, so the hall does not flash up between them */
    if(!o&&e.o>0&&lead&&lead!==e&&(goal||R.veiled||e.held)){e.held=true;o=e.o}else if(o||!lead)e.held=false;
    if(o>0&&e.o<=0){e.el.style.zIndex=++order;e.at=null}
    const r=R.veiled||goal?7:14,was=e.o;/* it sets out softly and arrives softly */{const n=Math.max(1,Math.ceil(dt*r*3)),h=dt/n;for(let j=0;j<n;j++){e.s+=((o-e.o)*r*r-2*r*e.s)*h;e.s=clamp(e.s,-3.7,3.7);e.o=clamp(e.o+e.s*h)}}if(Math.abs(o-e.o)<.004&&Math.abs(e.s)<.08){e.o=o;e.s=0}if(e.o!==was)mv=true;
    if(e.o>0){const t=fit(e.v),a=e.at,m=1-Math.exp(-dt*5);if(!a)e.at={...t};else{for(const c of'kxy')a[c]=Math.abs(t[c]-a[c])<(c==='k'?1e-5:.05)?t[c]:a[c]+(t[c]-a[c])*m}
     const z=calm?1:1+GROW*Math.max(1-e.o,e.f),p=e.at,cx=w/2,cy=h/2,css=`matrix(${(p.k*z).toFixed(5)},0,0,${(p.k*z).toFixed(5)},${(cx+(p.x-cx)*z).toFixed(2)},${(cy+(p.y-cy)*z).toFixed(2)})`;if(css!==e.css){e.css=css;e.pic.style.transform=css;mv=true;const gap=p.x>.5&&p.x>bars.x0+.5||p.x+e.v.w*p.k<bars.x1-.5||p.y>bars.y0+.5||p.y+e.v.h*p.k<bars.y1-.5;if(gap!==e.gap){e.gap=gap;e.el.classList.toggle('gap',gap)}}
     clear*=1-over1(e.o)*e.a;blur=Math.max(blur,hallSoft(e.o));{const g=e=>e.a<.5?0:over1(e.o),a=g(e),b=top?g(top):-1;if(a>b||a===b&&+e.el.style.zIndex>+top.el.style.zIndex)top=e}/* what is still on its way is seen soft */focus(e,Math.max(ownSoft(e.o),e.f,1-sm(0,1,e.sh),e.held&&lead?hallSoft(lead.o):0))}
    /* once, all but unseen, as soon as it is there: so that its first real picture is no hitch */if(e.warm&&!e.o){if(e.warm===3){const t=fit(e.v);e.at=null;e.css=null;e.pic.style.transform=`matrix(${t.k},0,0,${t.k},${t.x},${t.y})`;focus(e,.5);e.el.classList.add('gap');e.el.style.visibility='visible';e.el.style.opacity=.004}if(!--e.warm){e.el.classList.remove('gap');e.gap=false;e.el.style.opacity=0;e.el.style.visibility='hidden'}continue}
    const v=(over1(e.o)*e.a).toFixed(3);if(v!==e.v0){e.v0=v;e.el.style.opacity=v;e.el.style.visibility=+v>0?'visible':'hidden'}}
   /* what lies under a whole photograph is done */if(top&&over1(top.o)*top.a===1)for(const e of all.values())if(e!==top&&e.o>0&&!want.get(e.k)&&+e.el.style.zIndex<+top.el.style.zIndex){e.o=e.s=0;e.held=false;e.v0='0.000';e.el.style.opacity=0;e.el.style.visibility='hidden'}
   over=1-clear;return mv||blur!==blur0},
  away(){removeEventListener('online',back);box.remove();for(const e of[...all.values()])drop(e)}};
 return A}
