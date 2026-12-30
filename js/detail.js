// One animal. The scale that was chosen opens until it is the page, while the camera walks back from the skin to the whole animal. Then: closer.
const d=document,$=s=>d.querySelector(s),h=d.documentElement,ar=h.lang==='ar',t=(a,e)=>ar?a:e,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const one=$('.one'),stage=$('.stage'),fig=$('#fig'),im=$('#animal'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const store={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};
const crop=one.dataset.crop?.split(' ').map(Number);
let key=false;addEventListener('keydown',()=>key=true,true);addEventListener('pointerdown',()=>key=false,true);
// where the chosen patch of skin lies on screen: centre and width
const patch=()=>{if(!crop)return null;const r=im.getBoundingClientRect();return[r.left+(crop[0]+crop[2]/2)*r.width,r.top+crop[1]*r.height+crop[2]*r.width*.68,crop[2]*r.width]};
const rest=getComputedStyle(fig).transform;
const skipped=e=>{const v=e.viewTransition;if(v)for(const k of['ready','finished','updateCallbackDone'])v[k]?.catch(()=>{})};
addEventListener("pageswap",skipped);addEventListener("pagereveal",skipped);
addEventListener('pagereveal',e=>{const m=store.get('zIn');store.set('zIn',null);if(!e.viewTransition||!m||m.id!==one.dataset.id||Date.now()-m.at>8000||!crop||RM)return;
 const st=d.createElement('style');st.textContent='::view-transition-old(root){animation:none;opacity:1;mix-blend-mode:normal}::view-transition-new(root){animation:none;opacity:1;mix-blend-mode:normal;clip-path:inset(100% 0 0 0)}';d.head.append(st);
 const xs=m.pts.map(p=>p[0]),ys=m.pts.map(p=>p[1]),c=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2],w=Math.max(...xs)-Math.min(...xs),hh=Math.max(...ys)-Math.min(...ys),far=2.6*Math.max(Math.max(c[0],innerWidth-c[0])/w,Math.max(c[1],innerHeight-c[1])/hh);
 const o=patch(),z=Math.max(w,hh/1.36)/o[2],K=[],C=[];scrollTo(0,0);const b=fig.getBoundingClientRect(),base=rest==='none'?'':rest;
 for(let i=0;i<=30;i++){const k=i/30,e=io(k),s=Math.pow(z,1-e),q=Math.abs(z-1)<.01?e:(s-z)/(1-z),tx=mix(c[0]-(o[0]-b.left)*z,b.left,q)-b.left,ty=mix(c[1]-(o[1]-b.top)*z,b.top,q)-b.top,f=Math.pow(far,io(clamp(k*1.12)));
  K.push({transform:`translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) ${base} scale(${s.toFixed(4)})`});C.push({clipPath:`polygon(${m.pts.map(([x,y])=>`${((x-c[0])*f+c[0]).toFixed(1)}px ${((y-c[1])*f+c[1]).toFixed(1)}px`).join(',')})`})}
 // base is a matrix with translation: scaling happens inside it, about the figure's own corner
 const A=fig.animate(K,{duration:1150,easing:'linear',fill:'backwards'});A.pause();
 e.viewTransition.ready.then(async()=>{const B=h.animate(C,{duration:1150,easing:'linear',pseudoElement:'::view-transition-new(root)',fill:'both'});B.pause();await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1400))]);A.play();B.play()}).catch(()=>A.cancel());
 e.viewTransition.finished.catch(()=>{}).finally(()=>st.remove())});
addEventListener('pageswap',()=>{store.set('zOut',{id:one.dataset.id,at:Date.now(),crop:patch(),key});});
if(!('onpageswap'in window))addEventListener('pagehide',()=>store.set('zOut',{id:one.dataset.id,at:Date.now(),crop:patch(),key}));
// back returns to the same scale when the visitor came through one
const w=store.get('zWall'),back=$('#back');let from='';try{from=new URL(d.referrer).pathname}catch{}
if(w&&back&&new URL(w.url).pathname.includes('atlas/')){back.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;if(d.referrer===w.url&&history.length>1){e.preventDefault();history.back()}});if(one.dataset.crop)back.href=w.url}

/* ---- closer: the photograph itself, never past its own pixels ---- */
const link=$('#closer'),px=+one.dataset.px;let near=false,S=1,X=0,Y=0,gs=1,gx=0,gy=0,raf=0,B0;
const max=()=>Math.max(1.01,px/im.offsetWidth/Math.min(1.5,devicePixelRatio||1));
const b=d.createElement('button');b.type='button';b.className='tlink';b.id='closer';b.textContent=t('اقترب','Closer');b.setAttribute('aria-pressed','false');
const bar=d.createElement('div');bar.className='lens';bar.hidden=true;bar.innerHTML=`<button type="button" class="btn" data-z="1.5" aria-label="${t('أقرب','Closer')}">+</button><button type="button" class="btn" data-z=".667" aria-label="${t('أبعد','Further')}">−</button><button type="button" class="btn" data-z="0">${t('عُد','Back')}</button>`;stage.after(bar);
// on a phone the picture takes the room of the words, down to the facts, and the three buttons stand where theirs were. The facts do not move
const say=$('.say');function room(on){for(const[e,k]of[[stage,'height'],[say,'marginTop'],[fig,'top'],[fig,'bottom'],[bar,'top']])e.style[k]='';for(const k of['--foot','--sh','--h'])one.style.removeProperty(k);stage.style.flex='';if(!on||innerWidth>820)return;
 const H=stage.offsetHeight,barH=$('.thumb')?.offsetHeight||0,n=Math.max(H,Math.min(H+say.offsetHeight-64,innerHeight-barH-64)),y=fig.offsetTop;
 if(!one.classList.contains('fit-full')){one.style.setProperty('--h',fig.offsetHeight+'px');const pf=getComputedStyle(one).getPropertyValue('--foot');one.style.setProperty('--foot',H*parseFloat(pf)/100+'px');fig.style.top=y+'px';fig.style.bottom='auto'}one.style.setProperty('--sh',n+'px');stage.style.flex='none';stage.style.height=n+'px';say.style.marginTop=H-n+'px';bar.style.top=n+'px'}
im.addEventListener('error',()=>{b.hidden=true});
// a source shown at its real size has nothing nearer to show: there the link to the photograph stays
const far=max()<1.15&&one.classList.contains('small');if(!far)link.replaceWith(b);
const origin=()=>{const r=fig.getBoundingClientRect(),s=stage.getBoundingClientRect();const side=innerWidth>820?parseFloat(getComputedStyle(say).right)<parseFloat(getComputedStyle(say).left)?-1:1:0;return{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,W:s.width,H:s.height,c:s.width/2+side*140}};
const cut=k=>one.classList.contains(k);
function bound(){const W=B0.w*gs,H=B0.h*gs,mx=B0.c,my=B0.H*.5;gx=clamp(gx,mx-W-B0.x,mx-B0.x);gy=clamp(gy,my-H-B0.y,my-B0.y);
 // a side the photograph itself cuts stays outside the page, as it does at rest
 if(cut('edge-right')||cut('fit-full'))gx=Math.max(gx,B0.W-W-B0.x);if(cut('edge-corner'))gx=Math.min(gx,-B0.x);if(cut('edge-corner')||cut('edge-low')||cut('edge-floor'))gy=Math.max(gy,B0.H-H-B0.y)}
function go(){raf=0;const k=RM?1:.17;S=mix(S,gs,k);X=mix(X,gx,k);Y=mix(Y,gy,k);const done=Math.abs(S-gs)<.001&&Math.abs(X-gx)+Math.abs(Y-gy)<.2;if(done){S=gs;X=gx;Y=gy}
 fig.style.transform=!near&&done?'':`translate(${X}px,${Y}px) ${rest==='none'?'':rest} scale(${S})`;if(!done)raf=requestAnimationFrame(go);
 const p=bar.querySelector('[data-z="1.5"]');p.disabled=gs>=max()-.01;p.style.opacity=p.disabled?.45:1}
const kick=()=>raf||=requestAnimationFrame(go);
function zoom(f,x=B0.c,y=B0.H/2){const n=clamp(gs*f,1,max()),k=n/gs,cx=x-B0.x,cy=y-B0.y;gx=cx-(cx-gx)*k;gy=cy-(cy-gy)*k;gs=n;bound();kick()}
function open(on,x,y){near=on;one.classList.toggle('near',on);bar.hidden=!on;b.setAttribute('aria-pressed',on);room(on);if(on){im.sizes=px+'px';if(!raf&&S===1)B0=origin();if(innerWidth<=820)stage.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});
  const c=crop||[.3,.3,.4],u=x??B0.x+(c[0]+c[2]/2)*B0.w,v=y??B0.y+c[1]*B0.h+c[2]*B0.w*.68;gs=Math.min(max(),2.4);gx=B0.c-B0.x-(u-B0.x)*gs;gy=B0.H*.47-B0.y-(v-B0.y)*gs;bound();kick();bar.querySelector('button:last-child').focus({preventScroll:true})}else{gs=1;gx=gy=0;kick();b.focus({preventScroll:true})}}
b.addEventListener('click',()=>open(true));bar.addEventListener('click',e=>{const z=e.target.dataset?.z;if(z==null)return;+z?(gs*+z<1.02&&+z<1?open(false):zoom(+z)):open(false)});
const pts=new Map;let moved=0,gap=0;
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.lens'))return;pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(near)stage.setPointerCapture(e.pointerId);if(pts.size===2){const[a,c]=[...pts.values()];gap=Math.hypot(a[0]-c[0],a[1]-c[1])}});
stage.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);if(!near)return;const s=stage.getBoundingClientRect();
 if(pts.size===2){const[a,c]=[...pts.values()],n=Math.hypot(a[0]-c[0],a[1]-c[1]);if(gap)zoom(n/gap,(a[0]+c[0])/2-s.left,(a[1]+c[1])/2-s.top);gap=n;return}gx+=dx;gy+=dy;bound();kick()});
const up=e=>{const had=pts.delete(e.pointerId);if(had&&e.type==='pointerup'&&moved<8&&!pts.size){const s=stage.getBoundingClientRect(),x=e.clientX-s.left,y=e.clientY-s.top;if(near)open(false);else if(e.target===im&&!far)open(true,x,y)}};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('dragstart',e=>e.preventDefault());
d.addEventListener('keydown',e=>{if(!near)return;const k={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(k){e.preventDefault();gx+=k[0];gy+=k[1];bound();kick()}else if(e.key==='Escape')open(false);else if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(.667)});
// a phone's toolbar changes only the height: the photograph stays near and is held within the new frame. A new width starts afresh
let vw=innerWidth;addEventListener('resize',()=>{if(innerWidth===vw){if(!near)return;const t=fig.style.transform;fig.style.transform='';const o=B0;B0=origin();fig.style.transform=t;const k=B0.w/o.w;gx*=k;gy*=k;X*=k;Y*=k;gs=Math.min(gs,max());bound();kick();return}vw=innerWidth;if(near)open(false);room(false);cancelAnimationFrame(raf);raf=0;S=gs=1;X=Y=gx=gy=0;fig.style.transform=''});
