// The phone's tour, one stop after the other from the street to the long hall, over the whole screen: the rooms as finished pictures, every enclosure as its own photograph from the film
// of the shop. The page's own scroll chooses the place and nothing else moves it: no WebGL, no snapping, no camera that goes on by itself. The change from one place to the next is one of focus: the picture one leaves goes soft, the next one comes over it as soft, and then becomes sharp. So no two places can ever be read at once.
const d=document,H=d.documentElement,ar=H.lang==='ar',$=s=>d.querySelector(s),sec=$('.mt'),box=$('.mt-stage'),view=$('.mt-view'),ROOT=new URL(d.body.dataset.root,location.href).href;
const L=JSON.parse($('#mt-data').textContent),N=L.length,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),RM=matchMedia('(prefers-reduced-motion:reduce)');
const net=navigator.connection,lean=()=>!!net?.saveData||/(^|-)2g$/.test(net?.effectiveType||'')||(navigator.deviceMemory||8)<=2;
const start=$('.mt-begin'),name=$('.mt-name'),line=$('.mt-line'),more=$('.mt-more'),offer=$('.mt-ask'),bar=$('.mt-bar i'),lost=$('.mt-lost'),voice=$('.mt-voice');
// a phone with little memory, or a line that is to be spared, gets the small files below the tour too: at the last stop the browser already fetches the first of them
if(lean())for(const i of d.querySelectorAll(':is(#schools,#learn) img[srcset]'))i.sizes='60vw';
let w=0,h=0,low=0,kind='p',step=1,cur=-1,near=0,tick=0,away=false,wait=0,last=0,dir=1;

/* pictures: a small glimpse of the places around, the full one of the place in view and its neighbours. What lies further back is let go */
const G=new Map,F=new Map; // address -> {img,ok}
// how wide a picture must be for this screen; a photograph comes in its own widths, a room's picture in two
const need=()=>w*Math.min(devicePixelRatio||1,3),photo=i=>L[i][kind==='p'?'fp':'fl'];
const file=(i,small)=>{const id=L[i].i,f=photo(i);if(small)return f&&L[i].g===0?null:`m/${kind==='p'?'t':'u'}/${id}.webp`;
 if(f){const W=wide(i)*Math.min(devicePixelRatio||1,3);return(lean()?f[0]:f.find(v=>v[0]>=W*.8)||f.at(-1))[1]}
 return`m/${kind==='l'?'l':lean()||need()<860?'s':'p'}/${id}.webp`};
// Each picture is drawn once on a canvas of its own size and its source closed at once. Safari keeps the opened form of every <img> it has shown, 13 MB each, until the
// phone gives the page up (measured: 2.4 GB after one walk through the hall, 0.3 GB this way). The canvases are used again
const pool=[],free1=c=>{if(pool.length<2)pool.push(c);else c.width=c.height=0};
const open=async(u,signal)=>{const r=await fetch(u,{signal});if(!r.ok)throw Error(r.status);const m=await createImageBitmap(await r.blob());if(signal.aborted){m.close();throw Error('late')}const c=pool.pop()||d.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d',{alpha:false}).drawImage(m,0,0);m.close();return c};
const plain=u=>{const i=new Image;i.alt='';i.src=u;return i.decode().then(()=>i)}; // a browser without createImageBitmap
function ask(M,i,small){const f=file(i,small);if(!f)return;let e=M.get(f);if(e)return e;e={i,k:kind,small,ok:false,f,stop:new AbortController};M.set(f,e);
 (window.createImageBitmap?open(ROOT+f,e.stop.signal):plain(ROOT+f)).then(c=>{if(M.get(f)!==e){if(c.getContext)free1(c);return}e.c=c;e.ok=true;dead.delete(f);if(i===cur){show();says()}}).catch(()=>{if(M.get(f)!==e)return;M.delete(f);if(!small)dead.add(f);if(i===cur)says();
  // lost on the way: once more after a moment, as long as somebody still stands there
  setTimeout(()=>{if(Math.abs(i-cur)<=1)ask(M,i,small)},small?1500:3000)});return e}
const let1=e=>{if(!e.ok)e.stop.abort();else if(e.c?.getContext){free1(e.c);e.c=null}},drop=(M,keep)=>{for(const[f,e]of M)if(!keep(e)&&!layers.some(l=>l.e===e)){M.delete(f);let1(e)}};
let begun=false; // thrown through the shop, only the glimpses are asked for; the full pictures wait until the page is calmer
function fetchAround(to){dir=to;for(const k of[0,1,-1,2,-2,3,4])if(L[cur+k*dir])ask(G,cur+k*dir,true);tidy();
 // the place in view first; its neighbours are fetched and opened when the dissolve is over, so that no picture is unpacked while two of them move
 clearTimeout(wait);const own=()=>ask(F,cur,false),quick=last-near<220&&begun;if(!quick)own();wait=setTimeout(()=>{own();wait=setTimeout(()=>{const n=lean()?[1]:[1,2,-1];for(const k of n)if(L[cur+k*dir])ask(F,cur+k*dir,false);tidy()},begun?380:0);begun=true},quick?120:0)}

/* where a picture lies. A room fills the screen. A photograph fills it too, and is moved so that its animal (box) stands whole in the free part of the screen: under the head, over the
   name; held sideways beside the words, or above them. If filling the screen would cut the animal or push it under the words, the picture is taken a little larger, and if that does not
   help, smaller: its own colours, blurred, then close the edge (back). The animal is never cut. Everything is worked out from the box and the screen, for every size */
const foot=$('.mt-foot'),head=$('.mt-head'),SW=.03; // SW: what the finger's approach adds at most
const free=(b,at)=>{if(kind==='p')return[[4,62,w-8,low-62-b]];
 // held sideways: beside head and words, all the height; beside the words alone, under the head; above the words. The menu's field reaches 8 px over the head's edge where it stands on the inner side
 const g=foot.offsetWidth+4,c=Math.ceil(Math.max(g-4,head.offsetWidth+(ar===(at==='r')?8:0)))+4;return[[at==='r'?6:c,8,w-c-6,low-16],[at==='r'?6:g,62,w-g-6,low-70],[6,62,w-12,low-62-b]]};
// held sideways, the words change over to the other side of the screen only where the animal stands on theirs, and then stay there as long as they can
const HOME=ar?'r':'l';let side=HOME;const turn=i=>{if(kind==='l'){const b=under(),o=side==='l'?'r':'l';if(L[i].l.length<6)side=HOME;else if(fit(i,b,side).short&&!fit(i,b,o).short)side=o}box.classList.toggle('mt-side-l',side==='l');box.classList.toggle('mt-side-r',side==='r')};
const at=(q,s,a)=>{ // the picture s times as large: where its corner goes, or null when the animal cannot stand in the area a
 const[W0,H0,x0,y0,x1,y1]=q,W=W0*s,H1=H0*s,m=SW/2,put=(size,lo,hi,from,len,win)=>{const g=(hi-lo)*m*size,A=from-lo*size+g,B=from+len-hi*size-g;/* the corner lies between A and B */if(A>B+.01||size<win)return null;const e0=Math.max(A,win-size),e1=Math.min(B,0);/* an animal at the very edge of the film's own picture may stand at the edge of the screen */return e0>e1+(lo<.02||hi>.98?9:.01)?null:clamp((A+B)/2,win-size,0)};
 const X=put(W,x0,x1,a[0],a[2],w),Y=put(H1,y0,y1,a[1],a[3],h);return X==null||Y==null?null:[X,Y,s]};
const memo=new Map,fit=(i,b,on=side)=>{const q=L[i][kind],key=[i,kind,w,h,low,b,on].join();let v=memo.get(key);if(v)return v;const full=Math.max(w/q[0],h/q[1]),A=free(b,on);
 for(let z=1;z<=1.36&&!v;z+=.02)for(const a of A)if(v=at(q,full*z,a))break;
 if(!v){const[W0,H0,x0,y0,x1,y1]=q,l=A.map(a=>[a,Math.min(full,a[2]/((x1-x0)*W0*(1+SW)),a[3]/((y1-y0)*H0*(1+SW)))]).sort((a,b)=>b[1]-a[1]),[a,s]=l[0],mid=(size,lo,hi,from,len,win)=>{const c=from+len/2-(lo+hi)/2*size,A=from-lo*size,B=from+len-hi*size,e0=Math.min(0,win-size),e1=Math.max(0,win-size);return clamp(clamp(c,e0,e1),A,Math.max(A,B))};v=[mid(W0*s,x0,x1,a[0],a[2],w),mid(H0*s,y0,y1,a[1],a[3],h),s];v.short=true}
 if(memo.size>90)memo.clear();memo.set(key,v);return v};
// A picture has the size it is shown in, and the scale only the little that the approach adds: a phone keeps each moving layer in its own memory, and a large layer
// scaled down costs it many times the picture (that alone could make the browser give the page up)
const under=()=>kind==='p'?foot.offsetHeight+8:Math.max(96,foot.offsetHeight+6),wide=(i,b=kind==='p'?118:96,on=side)=>{const q=L[i][kind];return Math.ceil(q.length<6?Math.max(w,h*q[0]/q[1]):q[0]*fit(i,b,on)[2])};
function lay(l,u){const q=L[l.i][kind],W=wide(l.i,l.b,l.on),Hh=W*q[1]/q[0];if(l.W!==W){l.W=W;l.el.style.width=W+'px';l.el.style.height=Hh.toFixed(2)+'px'}
 const push=RM.matches?0:clamp(u+.5); // the approach is tied to the finger alone
 let s,X,Y;if(q.length<6){s=1+.05*push;X=clamp(w/2-W*s/2,w-W*s,0);Y=!l.i&&kind==='p'?0:clamp(h/2-Hh*s/2,h-Hh*s,0)} // the shop's front hangs from the top: its emblem clear of the bar on every phone
 else{const v=fit(l.i,l.b,l.on),cx=(q[2]+q[4])/2*W,cy=(q[3]+q[5])/2*Hh;s=1+SW*push;X=v[0]-cx*(s-1);Y=v[1]-cy*(s-1);if(W>=w-1&&v[0]<.5&&v[0]+W>w-1.5)X=clamp(X,w-W*s,0);if(Hh>=h-1&&v[1]<.5&&v[1]+Hh>h-1.5)Y=clamp(Y,h-Hh*s,0)}
 if(q.length>5){const ox=X>1||X+W*s<w-1,oy=Y>1||Y+Hh*s<h-1,open=ox||oy;if(open&&!l.back&&l.e.c.width){const b=l.back=d.createElement('canvas');b.className='mt-back';b.width=9;b.height=Math.round(9*h/w)||9;const a=l.e.c.width||l.e.c.naturalWidth,z=l.e.c.height||l.e.c.naturalHeight,k=Math.min(a/w,z/h);b.getContext('2d').drawImage(l.e.c,(a-w*k)/2,(z-h*k)/2,w*k,h*k,0,0,b.width,b.height);l.el.prepend(b)}if(l.back){Object.assign(l.back.style,{left:-X/s+'px',top:-Y/s+'px',width:w/s+'px',height:h/s+'px'});l.back.hidden=!open}l.el.classList.toggle('mt-in-x',ox);l.el.classList.toggle('mt-in-y',oy)}
 l.el.style.transform=`translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${s.toFixed(5)})`}
const layers=[],tidy=()=>{for(const M of[F,G])drop(M,e=>e.k===kind&&(M===F?(e.i-cur)*dir<=2&&(e.i-cur)*dir>=-1:Math.abs(e.i-cur)<=7))};
// a very soft small copy of a picture, enlarged by the browser: it lies over its picture while the place changes
const soften=c=>{const W=c.width||c.naturalWidth,q=(c.height||c.naturalHeight)/W,k=Math.min(1,q),m=(s,n,o)=>{const e=d.createElement('canvas');e.width=Math.round(n/k);e.height=Math.round(n*q/k);const g=e.getContext('2d',o);g.imageSmoothingQuality='high';g.drawImage(s,0,0,e.width,e.height);return e},
 e=m(m(c,144),48,{willReadFrequently:true}),g=e.getContext('2d',{willReadFrequently:true}),w=e.width,h=e.height,I=g.getImageData(0,0,w,h),a=I.data,t=new Uint8ClampedArray(a.length);
 for(let r=0;r<9;r++)for(const[s,o,x,X]of[[a,t,4,0],[t,a,w*4,1]])for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,p=(X?j:i)?k-x:k,n=(X?j<h-1:i<w-1)?k+x:k;for(let v=0;v<3;v++)o[k+v]=(s[p+v]+2*s[k+v]+s[n+v]+2)/4;o[k+3]=255}
 g.putImageData(I,0,0);e.className='mt-soft';return e};
const cover=(l,to,delay,duration)=>{const v=l.v;if(!v)return null;const from=getComputedStyle(v).opacity;l.va?.cancel();v.hidden=false;v.style.opacity=to;return l.va=v.animate([{opacity:from},{opacity:to}],{duration,delay,easing:'ease-in-out',fill:'backwards'})};
function show(){const g=file(cur,true),full=F.get(file(cur,false)),small=g&&G.get(g),e=full?.ok?full:small?.ok?small:null,top=layers.at(-1);if(!e||top?.e===e)return;if(told!==cur)words();if(top?.busy&&top.i===cur)return; // the sharper picture of the place waits until the change is over
 const el=d.createElement('div'),l={el,e,i:cur,b:under(),on:side};el.className='mt-pic';el.dataset.at=cur;el.append(e.c);if(!RM.matches){l.v=soften(e.c);l.v.hidden=true;l.v.style.opacity=0;el.append(l.v)}
 const swap=top&&top.i===cur; // the same place, only sharper
 const go=()=>{while(layers[0]&&layers[0]!==l)layers.shift().el.remove();l.a=null;$('.mt-first')?.remove();tidy()};layers.push(l);lay(l,off());view.append(el);
 if(!top||RM.matches)go();else{while(layers.length>3)layers.shift().el.remove();if(!swap){cover(top,1,0,220);l.busy=true;l.v.style.opacity=1;const done=()=>{l.busy=false;if(+l.v.style.opacity===0)l.v.hidden=true;if(layers.includes(l)&&l.i===cur)show()};l.v.hidden=false;cover(l,0,350,300).finished.then(done,()=>{l.busy=false})}l.a=el.animate([{opacity:0},{opacity:1}],{duration:swap?220:250,delay:swap?0:170,fill:'backwards',easing:'cubic-bezier(.4,0,.4,1)'});l.a.finished.then(()=>{if(layers.includes(l))go()},()=>{})}}

/* words: the name, and one line under it */
const tells=q=>q.s.some(s=>s.w||s.q.length); // is there something to learn at a stop: an animal, or a wonder. A place alone needs no details
// a picture that does not come in time must not leave the last stop standing under the next one's name: it withdraws first
let told=-1;const late=()=>{clearTimeout(late.t);late.t=setTimeout(late.now=()=>{late.now=null;clearTimeout(late.t);if(told===cur)return;for(const l of layers.splice(0)){const a=l.el.animate([{opacity:1},{opacity:0}],{duration:RM.matches?1:260,fill:'forwards'});a.finished.then(()=>l.el.remove(),()=>l.el.remove())}$('.mt-first')?.remove();words();says()},700)};
// a picture that cannot come: a few words, and the way to ask again. As soon as it is there they go
const dead=new Set,says=()=>{const f=cur>=0&&file(cur,false),on=!!f&&dead.has(f)&&!F.get(f)?.ok;if(on===!lost.hidden)return;if(on){const e=lost.querySelector('p');e.textContent=navigator.onLine===false?e.dataset.off:e.dataset.miss;late.now?.()}lost.hidden=!on};
lost.querySelector('button').addEventListener('click',()=>{const f=file(cur,false);dead.delete(f);lost.hidden=true;fetchAround(dir);ask(F,cur,false)});
function words(){clearTimeout(late.t);late.now=null;const first=told<0;told=cur;const q=L[cur];start.hidden=cur!==0;name.hidden=cur===0;line.hidden=cur===0||!q.m;box.classList.toggle('mt-start',cur===0);more.hidden=cur===0||!tells(q);offer.hidden=cur===0||!q.t;box.classList.toggle('mt-offer',!offer.hidden);name.textContent=q.n;line.textContent=q.m;box.classList.toggle('mt-hall',!!q.v);
 turn(cur);
 bar.style.transform=`scaleX(${((cur+1)/N).toFixed(4)})`;
 if(!first&&!RM.matches)for(const e of[start,name,line,offer])if(!e.hidden)e.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});
 clearTimeout(words.t);words.t=setTimeout(()=>{voice.textContent=cur?name.textContent+(line.textContent?(ar?'، ':', ')+line.textContent:''):''},700)}
/* the details of a stop: what the camera saw there, its kinds with their pages in the atlas, and the wonder */
let want=''; // the enclosure somebody asked for by name: it stands first, and its name is the title
const about=$('#about'),mk=(t,x,c)=>{const e=d.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
about.addEventListener('opened',()=>{const q=L[cur];const one=q.s.find(s=>s.i===want),title=one?one.n:q.n;want='';$('#about-t').textContent=title;const into=$('.about-in');into.replaceChildren();if(q.m)into.append(mk('p',q.m,'about-line'));
 for(const s of one?[one,...q.s.filter(s=>s!==one)]:q.s){if(!s.w&&!s.q.length)continue;const b=mk('section');if(s.p){const i=new Image;i.width=s.x[0];i.height=s.x[1];i.decoding='async';i.alt=(ar?'صورة من المعرض: ':'Photograph from the showroom: ')+(s.n||q.n);i.src=s.p;b.append(i)}if(q.s.length>1&&s.n){if(s.n!==title)b.append(mk('h3',s.n));if(s.l)b.append(mk('p',s.l))}
  if(s.q.length){const u=mk('ul');for(const[n,o,sci,p]of s.q){const l=mk('li'),a=mk(p?'a':'span');if(p)a.href=p;a.append(mk('b',n));if(o){const e=mk('span',o);e.lang=ar?'en':'ar';e.dir=ar?'ltr':'rtl';a.append(e)}if(sci){const e=mk('i',sci);e.lang='la';e.dir='ltr';a.append(e)}if(p)a.append(mk('em',ar?'في الأطلس':'In the atlas'));l.append(a);u.append(l)}b.append(u)}
  if(s.w)b.append(mk('p',s.w,'about-wow'));into.append(b)}about.scrollTop=0;$('#about-t').focus({preventScroll:true})});

const pos=()=>clamp((scrollY-sec.offsetTop)/step,0,N-1),off=()=>clamp(pos()-cur,-.5,.5);
let pin=-1,pinT=0;
let sizing=false; // without its stylesheet the stage grows with its content: measured once a turn, never from within the measuring
function read(){tick=0;if(!sizing&&(box.clientWidth!==w||box.clientHeight!==h)){size();if(box.clientWidth!==w)return}
 // just turned round, the browser may still move the page itself
 if(pin>=0){if(performance.now()>pinT||away)pin=-1;else if(Math.abs(pos()-pin)>.02)scrollTo({top:sec.offsetTop+pin*step,behavior:'instant'})}
 const end=sec.offsetTop+sec.offsetHeight-h,out=scrollY>end+low*.45;if(out!==away){away=out;H.classList.toggle('mt-past',out);if(out)idle()}if(away)return;
 const p=pos(),i=cur<0||Math.abs(p-cur)>.54?Math.round(p):cur; // a little slack, so that a thumb resting on the border does not flicker between two places
 if(i!==cur){const dir=i<cur?-1:1;near=last;last=performance.now();cur=i;late();fetchAround(dir);show();says()}else if(!layers.length){fetchAround(1);show()}
 const u=off();for(const l of layers)if(l.i===cur)lay(l,u)}
// below the tour nothing of it goes on working: the neighbours are let go, the place in view stays for the way back
function idle(){clearTimeout(wait);drop(F,e=>e.i===cur);drop(G,e=>Math.abs(e.i-cur)<=1)}
// a short tap on the picture opens the details; a long press, or a finger that moved, is none
let down=0;view.addEventListener('pointerdown',()=>{down=performance.now()},{passive:true});view.addEventListener('click',()=>{if(cur>0&&tells(L[cur])&&performance.now()-down<500)more.click()});
addEventListener('scroll',()=>{tick||=requestAnimationFrame(read);clearTimeout(note.t);note.t=setTimeout(note,300)},{passive:true});
// The way back. An address that ends in # sends the browser to that part of the page again on Back, whatever stop the visitor had gone to since: once somebody has left that part, the mark
// goes out of the address, and the stop is written down with this entry of the history
const note=()=>{if(cur<0)return;const t=location.hash&&d.getElementById(decodeURIComponent(location.hash.slice(1))),gone=location.hash&&!(t&&Math.abs(t.getBoundingClientRect().top)<h*.5),p=away?-1:+pos().toFixed(3);if(!gone&&history.state?.tour===p)return;
 try{history.replaceState({...history.state,tour:p},'',gone?location.pathname+location.search:location.href)}catch{}};
addEventListener('pagehide',note);
d.querySelectorAll('.mt a[href="#schools"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$('#schools');t.scrollIntoView({behavior:'instant'});t.tabIndex=-1;t.focus({preventScroll:true})}));

function size(){const W=box.clientWidth,Hh=box.clientHeight,l=$('.mt-svh').offsetHeight||Hh;if(!W||W===w&&Hh===h&&l===low)return;const first=!w,was=cur,k=W<Hh?'p':'l',turned=k!==kind;w=W;h=Hh;low=l;kind=k;step=(sec.offsetHeight-h)/(N-1);
 if(!first){if(turned){for(const x of layers.splice(0))x.el.remove()}
  // turned round: the same stop, wherever the page now ends
  if(!away&&was>=0){pin=was;pinT=performance.now()+400;scrollTo({top:sec.offsetTop+was*step,behavior:'instant'});cur=was}if(turned&&cur>=0){fetchAround(1);show()}if(cur>=0&&told===cur)turn(cur);for(const x of layers){x.b=under();x.on=side;lay(x,off())}}sizing=true;read();sizing=false}
new ResizeObserver(size).observe(box);
const to=i=>{pin=-1;/* a place asked for just after a turn is not taken back to the one before */scrollTo({top:sec.offsetTop+i*step,behavior:'instant'})};
// a stop, and in it one enclosure: the one in the picture is simply there, another one of the column opens in the details, with its own photograph and name
const visit=(i,id)=>{to(i);const s=id&&L[i].s.find(s=>s.i===id);if(!s||s===L[i].s[0]||!s.w&&!s.q.length)return;read();if(cur!==i)return;note();want=id;more.click();want=''};
// from the first view through the door: the page glides there, as a thumb would take it
d.querySelectorAll('[data-walk]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();scrollTo({top:sec.offsetTop+step,behavior:RM.matches?'instant':'smooth'})}));
// the menu names a few places
d.querySelectorAll('[data-stop]').forEach(b=>b.addEventListener('click',()=>{$('#menu').close();setTimeout(()=>{to(L.findIndex(v=>v.i===b.dataset.stop));$('.mt-view').focus({preventScroll:true})},60)}));
addEventListener('online',()=>{if(cur>=0&&!away)fetchAround(1)});
addEventListener('pageshow',e=>{if(e.persisted)read()});
// a category opens its own page here; the list of ninety-five is not repeated under the tour
$('#animals')?.addEventListener('click',e=>{const a=e.target.closest('[data-filter]');if(a){e.stopImmediatePropagation()}},true);
if(cur>0)$('.mt-first')?.remove();
size();
{const id=new URLSearchParams(location.search).get('a'),i=id?L.findIndex(v=>v.i===id||v.s.some(s=>s.i===id)||v.x?.includes(id)):-1,t=performance.getEntriesByType('navigation')[0]?.type;const been=t==='back_forward'||t==='reload',was=history.state?.tour;if(been&&was>0){pin=was;pinT=performance.now()+500;scrollTo({top:sec.offsetTop+was*step,behavior:'instant'})}else if(i>=0&&!been){to(i);const go=()=>setTimeout(()=>visit(i,id));d.readyState==='complete'?go():addEventListener('load',go,{once:true})}}
window.__tour={get at(){return cur},get layers(){return layers.length},get kept(){return[G.size,F.size]},get mb(){return[...F.values(),...G.values()].map(e=>e.c).concat(pool).reduce((a,c)=>a+(c?.getContext?c.width*c.height*4/1e6:0),0)},get settled(){return Math.abs(pos()-cur)<=.55},get q(){return L[cur]?.[kind]},get short(){return!!layers.at(-1)&&L[cur][kind].length>5&&!!fit(cur,layers.at(-1).b,layers.at(-1).on).short},get id(){return L[cur]?.i},get tells(){return cur>0&&tells(L[cur])},get sharp(){return layers.at(-1)?.i===cur&&!layers.at(-1).e.small},to,visit,step:()=>step};
