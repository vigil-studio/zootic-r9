// The builder: one part at a time, each a real product. Without JS every part is already in place and every link works.
const d=document,B=d.querySelector('#build');
if(B){const ar=d.documentElement.lang==='ar',T=(a,e)=>ar?a:e,$=s=>B.querySelector(s),stage=$('.stage'),K=['tank','lamp','hide','water'],li=Object.fromEntries(K.map(k=>[k,$(`[data-step=${k}]`)])),it=Object.fromEntries(K.map(k=>[k,$(`[data-it=${k}]`)])),next=$('[data-next]'),send=$('[data-send]'),reset=$('[data-reset]'),say=$('[role=status]'),small=matchMedia('(max-width:1000px)');
 const ADD={lamp:T('أضف الإضاءة','Add the light'),hide:T('أضف المخبأ','Add the hide'),water:T('أضف الماء','Add the water')};
 const first=Object.fromEntries(K.map(k=>[k,li[k].querySelector('.op').dataset.op])),S={tank:first.tank},WA=send.getAttribute('href');let open='tank';
 const has=(k,i)=>!!li[k].querySelector(`[data-op="${i}"]`);
 const q=(new URLSearchParams(location.search).get('set')||'').split(',').filter(i=>/^\d+$/.test(i));for(const i of q)for(const k of K)if(has(k,i))S[k]=i;
 const name=k=>li[k].querySelector(`[data-op="${S[k]}"] .go`).textContent;
 let visualToken=0;
 const visual=()=>{const id=++visualToken,snap={...S};const images=K.flatMap(k=>[...it[k].querySelectorAll('img')].filter(i=>i.dataset.i===(snap[k]||first[k])&&snap[k]));stage.setAttribute('aria-busy','true');const ready=images.map(i=>{i.loading='eager';return i.decode()});let timer;Promise.race([Promise.all(ready),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('image timeout')),4000)})]).then(()=>{if(id!==visualToken)return;for(const k of K){it[k].querySelectorAll('img').forEach(i=>i.hidden=i.dataset.i!==(snap[k]||first[k]));it[k].classList.toggle('in',!!snap[k])}stage.dataset.tank=snap.tank;stage.classList.toggle('lit',!!snap.lamp);B.querySelectorAll('[data-with]').forEach(w=>{const k=w.dataset.with;w.classList.toggle('in',!!snap[k]);w.querySelectorAll('[data-i]').forEach(i=>i.hidden=i.dataset.i!==(snap[k]||first[k]))});}).catch(()=>{if(id===visualToken)say.textContent=T('تعذر تحديث صورة المعرض، تم الاحتفاظ بالمشهد السابق.','Preview could not update. The previous scene is retained.')}).finally(()=>{clearTimeout(timer);if(id===visualToken)stage.setAttribute('aria-busy','false')})};
 function draw(put){for(const k of K){const on=!!S[k],o=open===k;li[k].classList.toggle('open',o&&on);const b=li[k].querySelector('.st');b.setAttribute('aria-expanded',o&&on);
   li[k].querySelectorAll('.op').forEach(p=>{const y=p.dataset.op===(S[k]||first[k]);p.classList.toggle('on',y);p.querySelector('.sw').setAttribute('aria-pressed',y)});
   }
  visual();
  for(const k of K){li[k].classList.toggle('has',!!S[k]);li[k].querySelector('.ch').textContent=S[k]?li[k].querySelector(`[data-op="${S[k]}"]`).dataset.short:''}
  const n=K.find(k=>!S[k]);next.hidden=!n;send.hidden=!!n;reset.hidden=!K.slice(1).some(k=>S[k]);if(n){next.textContent=ADD[n];next.dataset.k=n}
  else send.href=`${WA}?text=${encodeURIComponent(T('السلام عليكم، أستفسر عن تجهيز حوض بهذه المنتجات:','Hello, I am asking about setting up an enclosure with these products:')+'\n'+K.map(k=>'- '+name(k)).join('\n'))}`}
 const tongue=s=>d.querySelectorAll('a[hreflang]').forEach(a=>{const l=new URL(a.href);l.search=s;a.href=l.href}); // the other language keeps the set-up
 const url=()=>{const u=new URL(location),v=K.map(k=>S[k]).filter(Boolean);v.length>1||v[0]!==first.tank?u.searchParams.set('set',v.join(',')):u.searchParams.delete('set');history.replaceState(null,'',decodeURIComponent(u.search)||location.pathname);tongue(u.search)};
 const add=(k,i=S[k]||first[k])=>{S[k]=i;open=k;draw(k);url();say.textContent=name(k)};
 for(const k of K){li[k].querySelector('.st').addEventListener('click',()=>S[k]?(open=open===k&&!small.matches?'':k,draw()):add(k));li[k].querySelectorAll('.sw').forEach(s=>s.addEventListener('click',()=>add(k,s.closest('.op').dataset.op)))}
 next.addEventListener('click',()=>{add(next.dataset.k);if(next.hidden)send.focus({preventScroll:true})});reset.addEventListener('click',()=>{for(const k of K.slice(1))delete S[k];S.tank=first.tank;open='tank';draw();url();next.focus({preventScroll:true})});
 $('.do').hidden=false;draw();url();
}

// a thing on the shelf and its name in the list answer to each other
for(const s of d.querySelectorAll('.room .set')){const f=(e,on)=>{const a=e.target.closest?.('[data-i]');if(a)s.querySelectorAll(`[data-i="${a.dataset.i}"]`).forEach(x=>x.classList.toggle('hot',on))};s.addEventListener('pointerover',e=>f(e,true));s.addEventListener('pointerout',e=>f(e,false))}
// Prepare the independent video photographs before their section enters the viewport.
{const section=document.querySelector('.r4-watch');if(section&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){section.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');io.disconnect()}},{rootMargin:'1200px 0px'});io.observe(section)}}
