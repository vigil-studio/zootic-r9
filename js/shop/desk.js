// Everything the visitor touches: pointer, thumb and keys, the name beside the pointer, the three parts of the shop, the words of an enclosure, and the address.
import {V,clamp} from './plan.js?v=4ccd8088';
const d=document,H=d.documentElement,ar=H.lang==='ar',T=(a,e)=>ar?a:e,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)],el=(n,t,o={})=>{const e=d.createElement(n);if(t!=null)e.textContent=t;for(const k in o)e.setAttribute(k,o[k]);return e};
export function desk({P,list,D,R,cam,cv,phone,way,root,ph,away}){
 const stage=$('.expo-stage'),sec=$('.expo'),tag=$('.expo-tag'),panel=$('.expo-panel'),rooms=$$('.expo-rooms button'),mark=$('.expo-rooms i'),nowB=$('.expo-now'),head=$('.expo-head'),top=$('.expo-top'),whereR=top&&$('[data-room]',top),whereC=top&&$('[data-case]',top),auto=$('[data-auto]'),fine=matchMedia('(pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const o=V(),dir=V(),info=t=>{const x=D.st?.[t.id]||{};return{...x,n:x.n||(ar?t.ar:t.en)||T('حوض','Enclosure'),o:x.o||''}},off=()=>H.classList.contains('expo-light'); // the light version has taken over: nothing here answers any more
 let lift=0,shut=0,pushed=false,mx=0,my=0,cx=0,cy=0,rs=1,inside=false,stir=false,down=null,moved=0,zone=-1,cur=null,grp=null,ring=null,fh=null,stopNow=null,left=null,begun=false,was=null;
 const at=(x,y)=>{const b=cv.getBoundingClientRect();o.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2,-1).unproject(cam);dir.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2,.5).unproject(cam).sub(o).normalize();const t=P.pick(cam.position,dir);return t?.stop?t:null},real=()=>P.byId[ph.sta]||null; // real: the enclosure whose photograph covers the scene
 // a name, an atlas number or a station: the place it means. Species in several enclosures are found in the first
 const find=id=>{if(!id)return null;{const t=P.byId[id];if(t?.stop)return ph.own(t)?t:P.byId[D.stops?.[t.stop.id]?.s]||t}/* one that is no stop: the nearest stop answers for it */if(away[id])return P.byId[D.stops?.[away[id]]?.s]||null;return list.find(t=>D.st?.[t.id]?.sp?.some(s=>String(s.id)===String(id)))||null};
 const house=q=>q.t.some(t=>t.b);
 // an address may also bear the name of a stop (?a=G2): then its first enclosure is meant
 const named=id=>find(id)||id&&way().stops.some(q=>q.id===id&&house(q))&&P.byId[D.stops?.[id]?.s]||null;
 /* the free part of the screen while an enclosure is shown: beside the words on a wide screen, above them on a phone */
 const bar=()=>$('.thumb')?.offsetHeight||0,strip=()=>phone()?top?.offsetHeight||0:0,head0=()=>$('.top')?.offsetHeight||66;
 R.free=()=>{const w=stage.clientWidth,h=stage.clientHeight,t=head0();if(phone()){const a=lift||shut||panel.offsetHeight||190,H2=Math.min(h,innerHeight),y=t+strip()+8;return{x:8,y,w:w-16,h:Math.max(130,H2-y-a-bar()-12)}}
  const a=panel.offsetWidth||380,m=clamp(w*.03,20,72);return{x:ar?m:a+m,y:t+m*.5,w:w-a-2*m,h:h-bar()-t-m}};
 R.view=()=>{const h=stage.clientHeight,t=head0()+strip(),low=(phone()?108:58)+bar()+(phone()&&!off()&&head?head.offsetHeight*clamp(1-(R.s-.3)/1.2):0);return(t+(h-low))/2/h};
 /* the photograph: bars = what it has to fill, free = where its animal may be. The strip under the top bar and the panel are words */
 R.free0=()=>{const w=stage.clientWidth,h=stage.clientHeight,t=head0(),s=top?.offsetHeight||44,near=!!R.goal,f=near?0:bar0(),a=near&&!phone()?panel.offsetWidth||380:0,m=Math.max(16,h*.02),b=phone()&&near?(lift||shut):f;/* beside an open panel it has to fill only what the panel leaves */return{bars:{x0:ar?0:a,x1:ar?w-a:w,y0:t,y1:h-f},free:{x:(ar?0:a)+m,y:t+s+m*.5,w:w-a-2*m,h:Math.max(80,h-t-s-b-m*1.5)}}};
 /* while an enclosure is open the bar has gone down out of the window: the keyboard must not follow it there */const foot=$('.expo-bar'),under=v=>{if(foot)foot.inert=v},bar0=()=>(foot?.offsetHeight||58)+bar();
 /* before the enclosures nobody is hurried */R.least=(a,b)=>{const p=way().near1(a),q=way().near1(b);if(Math.abs(p.i-q.i)===1&&house(p)&&house(q))return 1.45;const n=[p,q].filter(house).length;return n?1.7+.4*n:0};
 // on the street the first words lie in the corner: the door stands beside them, not under them (the poster is moved by the same share in shop.css)
 // The narrower the window, the less of it: the whole sign has to fit
 R.aside=()=>phone()||off()||R.wide?0:(ar?-1:1)*clamp(.778-1.005*stage.clientHeight/stage.clientWidth,.085,.15)*clamp(1-(R.s-.3)/3);
 /* the words */
 const openB=$('[data-open]',panel),pull=v=>{panel.classList.toggle('open',v);if(openB){openB.setAttribute('aria-expanded',v);openB.textContent=v?T('أقل','Less'):T('المزيد','More')}};openB?.addEventListener('click',()=>pull(!panel.classList.contains('open')));
 const text=(s,v)=>{const e=$(s,panel);if(e){e.textContent=v||'';e.hidden=!v}};
 const col=el('ul',null,{'data-column':''});col.className='expo-col';col.hidden=true;$('[data-species]',panel)?.after(col);
 const fill=t=>{const x=info(t),i=list.indexOf(t);$('.expo-name',panel).textContent=x.n;text('[data-line]',x.line);text('[data-wow]',x.wow);
  const f=$('[data-photo]',panel),img=f&&$('img',f);if(f){const big=true;/* the scene itself shows the enclosure and what lives in it */f.hidden=!x.photo||big;if(x.photo&&!big){img.removeAttribute('src');if(x.w){img.width=x.w;img.height=x.h}img.alt=x.n;img.src=/^(https?:|\.{0,2}\/)/.test(x.photo)?x.photo:root+x.photo;img.onerror=()=>{f.hidden=true}}else img.removeAttribute('src')}
  const u=$('[data-species]',panel);if(u){const s=x.sp||[];u.hidden=!s.length;u.replaceChildren(...s.map(s=>{const li=el('li'),a=s.p?el('a',null,{href:s.p}):el('span');a.append(el('b',s.n));if(s.o&&s.o!==s.n)a.append(el('span',s.o,{lang:ar?'en':'ar',dir:ar?'ltr':'rtl'}));if(s.sci&&s.sci!==s.o)a.append(el('i',s.sci,{lang:'la',dir:'ltr'}));if(s.p)a.append(el('small',T('في الأطلس','In the atlas')));li.append(a);return li}))}
  // the other enclosures of the same column: each by its own photograph. The one that is chosen fills the scene
  {const l=(t.stop?.t||[]).filter(v=>D.st?.[v.id]);/* one that has no photograph yet is named, and is no button */col.hidden=l.length<2;if(!col.hidden&&col._t===t.stop)for(const b of $$('button',col))b.setAttribute('aria-current',b.dataset.sta===t.id);else if(!col.hidden){col._t=t.stop;col.replaceChildren(...l.map(v=>{const y=info(v),li=el('li');if(!list.includes(v)||!y.photo){li.append(el('span',y.n));return li}const b=el('button',null,{type:'button','data-sta':v.id,'aria-current':v===t}),i=el('img',null,{alt:'',width:y.w||320,height:y.h||200,loading:'lazy',decoding:'async'});i.onerror=()=>{if(i.src.includes('-s.webp'))i.src=y.photo};i.src=y.photo.replace(/\.webp$/,'-s.webp');b.append(i,el('span',y.n));b.addEventListener('click',()=>{if(R.goal!==v)show(v,'replace')});li.append(b);return li}))}}
  const tr=$('[data-trip]',panel);if(tr)tr.hidden=!(x.trip||t.trip);
  for(const b of $$('[data-to]',panel)){const n=list[i+ +b.dataset.to];b.hidden=!n;if(n){b.href='?a='+n.id;$('b',b).textContent=info(n).n;const l=$('span',b);if(l&&!l.textContent)l.textContent=+b.dataset.to>0?T('التالي','Next'):T('السابق','Previous')}}};
 const langs=()=>$$('a[hreflang]').forEach(a=>{const u=new URL(a.href);R.goal?u.searchParams.set('a',R.goal.id):u.searchParams.delete('a');a.href=u.href}),url=t=>{const u=new URL(location.href);t?u.searchParams.set('a',t.id):u.searchParams.delete('a');u.hash='';return u.href};
 {let y=null;panel.addEventListener('touchstart',e=>{y=e.touches[0].clientY},{passive:true});panel.addEventListener('touchend',e=>{const v=e.changedTouches[0].clientY-y;if(phone()&&Math.abs(v)>28&&(v<0||panel.scrollTop<2))pull(v<0)},{passive:true})}
 const hide=()=>{tag?.classList.remove('on');fh=null},say1=()=>{panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in')};
 function show(t,how){if(!t||off())return;if(t===R.goal)return;fill(t);H.classList.add('expo-near');panel.inert=false;under(true);panel.scrollTop=0;
  // the address first, so that the browser remembers the place in the walk and not the one before the glass
  if(how==='push'){history.scrollRestoration='manual';history.pushState({a:t.id},'',url(t));history.scrollRestoration='manual';pushed=true}else if(how==='replace')history.replaceState({a:t.id},'',url(t));
  pull(false);lift=shut=phone()?panel.offsetHeight:0;R.auto=false;R.approach(t);say1();hide();langs();if(how)setTimeout(()=>$('.expo-name',panel).focus({preventScroll:true}),60)}
 // how: 1 by a button or a key, 'walk' the visitor has scrolled on, 0 for the map
 function leave(how){if(!R.goal)return;if(how===1&&pushed){pushed=false;history.back();return}H.classList.remove('expo-near');panel.inert=true;under(false);panel.classList.remove('in');const had=panel.contains(d.activeElement);R.leave(how==='walk');hide();inside=false;if(how!=null){pushed=false;history.replaceState(null,'',url(null))}langs();/* a step back in the history is still on its way: the browser must not lay the page meanwhile. Who only walked on has none */if(how==='walk')history.scrollRestoration='auto';else setTimeout(()=>{if(!R.goal)history.scrollRestoration='auto'},500);if(had||how===1)cv.focus({preventScroll:true})}
 R.scrolled=()=>leave('walk');
 // whoever leaves for another page in that half second finds his place again all the same
 d.addEventListener('click',e=>{if(!R.goal&&e.target.closest?.('a[href]'))history.scrollRestoration='auto'},true);
 const page=k=>{const t=list[list.indexOf(R.goal)+k];if(t)show(t,'replace')};
 addEventListener('popstate',()=>{if(off())return;const t=named(new URLSearchParams(location.search).get('a'));pushed=false;if(t)show(t);else leave()});
 // the light version takes over: nothing of an opened enclosure stays behind
 addEventListener('expo-light',()=>{R.auto=false;R.drop();down=null;H.classList.remove('expo-near');panel.classList.remove('in','open');panel.inert=true;under(false);ring?.remove();if(new URLSearchParams(location.search).has('a'))history.replaceState(null,'',url(null))},{once:true});
 /* the tour by itself: begun, stopped and taken up again by the visitor alone */
 const say=()=>{if(!auto)return;const k=R.auto?2:begun&&R.to<R.last-.3?1:0;if(k===was)return;was=k;auto.setAttribute('aria-pressed',R.auto);auto.textContent=k>1?T('أوقف الجولة','Stop the tour'):k?T('العودة إلى الجولة','Resume the tour'):T('ابدأ الجولة','Start the tour')};
 auto?.addEventListener('click',()=>{const v=!R.auto;if(v){begun=true;if(R.goal)leave(1);if(R.to>=R.last-.3)R.roomTo(0);else setTimeout(()=>{if(R.auto&&R.resting){R.ask(1);R.auto=true}},60)}R.auto=v;say()});
 for(const e of['wheel','touchstart','keydown'])addEventListener(e,v=>{if(R.auto&&v.target!==auto&&!(v.type==='keydown'&&/^(Tab|Shift)$/.test(v.key)))R.auto=false},{passive:true});
 $$('[data-walk]').forEach(b=>b.addEventListener('click',e=>{if(off()||H.classList.contains('mob')||H.classList.contains('expo-wait'))return;e.preventDefault();e.stopPropagation();R.ask(1);cv.focus({preventScroll:true})}));
 // from the pages below back to the place in the walk that was left
 $$('a[href^="#"]',sec).forEach(a=>a.addEventListener('click',()=>{left=R.s;R.auto=false}));$('[data-again]')?.addEventListener('click',()=>{if(off())return;const v=left??R.last;left=null;R.roomTo(v);cv.focus({preventScroll:true})});
 d.addEventListener('click',e=>{const b=e.target.closest?.('[data-visit]');if(!b||off()||!H.classList.contains('expo-on')||e.ctrlKey||e.metaKey||e.shiftKey)return;if(A.visit(b.dataset.visit))e.preventDefault()});
 /* pointer and thumb */
 cv.addEventListener('pointerdown',e=>{if(e.button)return;down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,k:e.pointerType};moved=0;R.hold(true);if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;inside=stir=true;if(e.pointerType==='mouse'&&!calm)R.point(mx/innerWidth*2-1,my/innerHeight*2-1);if(!down)return;const dx=e.clientX-down.lx,dy=e.clientY-down.ly;down.lx=e.clientX;down.ly=e.clientY;moved=Math.max(moved,Math.hypot(e.clientX-down.x,e.clientY-down.y));
  if(R.goal)return;if(moved>6)R.auto=false;if(down.k==='mouse'){if(moved>6)R.look(dx*.0026,dy*.0016)}else if(moved>=9)R.look(dx*.0042,0)});
 const up=e=>{if(!down)return;const q=down;down=null;R.hold(false);if(e.type==='pointercancel')return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(moved<=8){const pic=real();if(pic){if(R.goal){if(q.k==='mouse')leave(1)}else if(!R.veiled)show(pic,'push');return}let t=at(e.clientX,e.clientY);if(t&&!R.goal&&q.k!=='mouse'&&dist(t)>6.5)t=null; // a tap meant for the house in front must not open one far down the hall
   if(R.goal){if(panel.classList.contains('open'))pull(false);else if(t&&t!==R.goal)show(t,'replace');else if(!t&&q.k==='mouse')leave(1)}else if(t)show(t,'push')}
  else if(R.goal&&q.k!=='mouse'&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.3)page((dx<0?1:-1)*(ar?-1:1))};
 const dist=t=>Math.hypot(cam.position.x-t.pos[0],cam.position.z-t.pos[2]);
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{inside=false;hide();R.point(0,0)});
 /* a finger that lands while the page still glides only stops the glide: the browser gives no click for it. Here it counts as the tap it was, once, if it did not move */
 let tap=null;stage.addEventListener('touchstart',e=>{const q=e.touches[0];tap=e.touches.length===1&&!off()&&performance.now()-slid<90?{x:q.clientX,y:q.clientY,t:performance.now(),e:e.target,n:clicks}:null},{passive:true});
 let slid=-1e9,clicks=0;addEventListener('scroll',()=>{slid=performance.now()},{passive:true});d.addEventListener('click',()=>{clicks++},true);
 stage.addEventListener('touchend',e=>{const v=tap,q=e.changedTouches[0];tap=null;if(!v||Math.hypot(q.clientX-v.x,q.clientY-v.y)>=10||performance.now()-v.t>500)return;const goal=R.goal;setTimeout(()=>{if(clicks!==v.n||R.goal!==goal||off())return;const b=v.e.closest?.('button,a');if(b)b.click();else if(v.e===cv&&!R.goal&&!R.veiled){const p=real(),t=p||at(q.clientX,q.clientY);if(t&&(p||dist(t)<=6.5))show(t,'push')}},90)},{passive:true});
 const live=()=>!off()&&sec.getBoundingClientRect().bottom>innerHeight*.5;
 /* Escape closes the details wherever the keyboard has gone on to. Who is already reading further down stays there */
 addEventListener('keydown',e=>{if(e.key!=='Escape'||!R.goal||off()||e.defaultPrevented||$('dialog[open]')||e.target.closest?.('input,textarea,select')||live())return;e.preventDefault();if(scrollY>R.edge()+2)leave('walk');else leave(1)});
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!live()||!H.classList.contains('expo-on')||e.target.closest('input,textarea,dialog,select')||$('dialog[open]'))return;const k=e.key,side=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
  if(R.goal){if(k==='Escape'){e.preventDefault();leave(1)}else if(side){e.preventDefault();page(ar?-side:side)}else if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(k)||k===' '&&!e.target.closest('a,button')){if(e.target.closest('.expo-panel')&&panel.scrollHeight>panel.clientHeight+2)return;e.preventDefault();leave(1)}return}
  const by=k==='ArrowDown'||k==='PageDown'||k===' '&&!e.shiftKey?1:k==='ArrowUp'||k==='PageUp'||k===' '?-1:0;
  if(by&&!(k===' '&&e.target.closest('a,button,summary'))){if(e.repeat&&scrollY<=R.edge()+2){e.preventDefault();return}if(scrollY<=R.edge()+2&&R.ask(by))e.preventDefault()}
  else if(side){e.preventDefault();R.look(-side*.16,0)}else if(k==='Enter'&&cur&&(e.target===cv||e.target===d.body)){e.preventDefault();show(cur,'push')}});
 /* the keyboard goes through the bars that lie on the walk: they are all in sight, so the page stays. Without this the room the page keeps free under its header (scroll-padding) moves it at every step */
 addEventListener('keydown',e=>{if(e.key!=='Tab'||!live())return;H.style.scrollPadding='0px';setTimeout(()=>{H.style.scrollPadding=''},40)},true);
 /* the keyboard went once round the page and comes back to an open enclosure: the page comes back to it as well */
 addEventListener('focusin',e=>{if(R.goal&&!R.flying&&e.target.closest?.('.expo-stage')&&scrollY>R.edge()+2)R.put(R.goal.s)});
 /* the bar at the foot */
 const clear=()=>{if(R.goal)leave(0)},zoneAt=i=>way().stops.find(q=>P.zone[q.zone]===i);
 rooms.forEach((b,i)=>b.addEventListener('click',()=>{const k=b.dataset.zone!=null?P.zone[b.dataset.zone]??i:i;A.goto(null,zoneAt(k))}));
 $$('[data-step]').forEach(b=>b.addEventListener('click',()=>{if(!R.ask(+b.dataset.step)&&+b.dataset.step>0)$('#schools')?.scrollIntoView({behavior:calm?'instant':'smooth'})}));
 nowB?.addEventListener('click',()=>{if(cur)show(cur,'push')});$$('[data-to]',panel).forEach(b=>b.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();page(+b.dataset.to)}));$('[data-leave]',panel)?.addEventListener('click',()=>leave(1));
 const name=q=>{if(q===grp)return;grp=q;/* the same title as on the map and the phone, and the button opens the first enclosure it names */const h=q&&D.stops?.[q.id];cur=h&&P.byId[h.s]||q?.t[0]||null;if(!nowB)return;$('b',nowB).textContent=h?.n||(cur?info(cur).n:'');if(h){$('small',nowB).textContent='';{const x=cur&&D.st?.[cur.id],l=way().stops;/* where there is no animal and nothing to learn, and at the last stop, where nothing is left to come closer to, the name stands alone */if(!cur||q===l.at(-1)||!ph.has(q.id)&&!!x&&!x.sp?.length&&!x.wow&&!x.trip)cur=null;nowB.disabled=!cur}return}const n=(q?.t.length||1)-1,s=$('small',nowB);if(s)s.textContent=n<1?'':n===1?T('و'+info(q.t[1]).n,'and '+info(q.t[1]).n.replace(/^The /,'the ')):T(n===2?'وحوضان آخران':`و${n} أحواض أخرى`,`and ${n} more`);nowB.disabled=!cur};
 /* the pointer: a small lens of clear glass; over a house it opens, and the name stands beside it */
 if(fine){ring=el('i');ring.className='expo-lens';d.body.append(ring);d.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const on=e.target===cv&&!R.veiled;ring.classList.toggle('on',on&&!off());if(!on)hide();if(!ring._x){cx=e.clientX;cy=e.clientY;ring._x=1}mx=e.clientX;my=e.clientY},{passive:true});d.addEventListener('pointerleave',()=>ring.classList.remove('on'))}
 let hx=0,hy=0,hc=V();
 const A={find,named,show,leave,get hover(){return fh},
  start(t){if(t){/* an old address, or an animal's number: the address now says the enclosure that is open */if(new URLSearchParams(location.search).get('a')!==t.id)history.replaceState({a:t.id},'',url(t));fill(t);H.classList.add('expo-near');panel.inert=false;under(true);panel.classList.add('in');lift=shut=phone()?panel.offsetHeight:0}else panel.inert=true;langs()},
  where(){const q=stopNow||way().near1(R.s);return{stop:q.i,id:(R.goal||q.t[0])?.id,ids:q.ids,zone:q.zone}},
  // a place of the map or a name of the search: near ones are walked up to, far ones are reached through the veil
  visit(id){const t=find(id);if(!t&&(P.zone[id]!=null||way().stops.some(q=>q.id===id)))return A.goto(id);if(!t||off())return false;const far=R.plan(R.s,t.s).D>5.5||scrollY>R.edge()+2;if(R.goal&&!far){show(t,'replace');return true}if(far){clear();R.roomTo(t.s,()=>show(t,'push'))}else show(t,'push');return true},
  goto(id,to){if(off())return false;const q=to||way().stops.find(q=>q.id===id)||find(id)?.stop||zoneAt(P.zone[id]);/* a stop may bear the name of a part of the shop: the stop is meant */if(!q)return false;clear();if(R.plan(R.s,q.s).D>5.5||scrollY>R.edge()+2)R.roomTo(q.s);else R.go(q.s);return true},
  frame(dt,z){let mv=false;say();
   {const a=phone()&&R.goal?panel.classList.contains('open')?panel.offsetHeight:shut:0;if(a!==lift){lift=!a||!lift?a:Math.abs(a-lift)<.6?a:lift+(a-lift)*(1-Math.exp(-dt*9));mv=!!R.goal}}
   // where one stands. The name changes when its house has come into view, neither before it nor after it
   const s=R.goal?R.goal.s:R.s,q=way().near1(s),st=way().stops;if(q!==stopNow){stopNow=q;name(q);const k=P.zone[q.zone];if(k!==zone){zone=k;rooms.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
    if(whereR){whereR.textContent=ar?P.zones[k].ar:P.zones[k].en;whereC.textContent=T(`المحطة ${q.i+1} من ${st.length}`,`Stop ${q.i+1} of ${st.length}`)}window.dispatchEvent(new CustomEvent('expo-stop',{detail:A.where()}))}
   if(mark){const l=st.filter(v=>v.zone===q.zone),a=l[0].s,b=(st[l.at(-1).i+1]||l.at(-1)).s;mark.style.setProperty('--at',((zone+clamp((s-a)/Math.max(.1,b-a)))/P.zones.length*100).toFixed(2))}
   if(!R.goal&&head){const v=clamp(1-(R.s-.3)/1.4).toFixed(3);if(head._o!==v){head._o=v;head.style.setProperty('--o',v);head.inert=R.s>1.3}}
   if(fine&&inside&&!down&&!R.flying&&!R.veiled&&R.resting){/* no names pop up in passing */if(stir||hx!==mx||hy!==my||hc.distanceToSquared(cam.position)>1e-5){stir=false;hx=mx;hy=my;hc.copy(cam.position);let t=real()?null:at(mx,my);if(t===R.goal)t=null;if(t!==fh){fh=t;if(t){const x=info(t);$('b',tag).textContent=x.n;$('span',tag).textContent=(x.sp||[]).map(s=>s.n).filter(n=>n!==x.n).join(T('، ',', '));tag.classList.add('on')}else hide()}}}else if(fh)hide();
   cv.style.cursor=fine?'none':'';
   if(ring){const k=1-Math.exp(-dt*24);cx+=(mx-cx)*k;cy+=(my-cy)*k;rs+=((down?.8:fh?1.75:1)-rs)*(1-Math.exp(-dt*12));ring.style.transform=`translate3d(${cx}px,${cy}px,0) scale(${rs})`;const l=cx>innerWidth-280;tag.style.transform=`translate3d(${cx+(l?-30:30)}px,${cy}px,0) translate(${l?'-100%':'0'},-50%)`}
   return mv}};
 return A}
