// Headings: the words rise into place one after another as the heading comes into view. Whole words only, so Arabic letters stay joined.
// Nothing is hidden beforehand and the text is put back as it was, so a heading can never stay invisible.
const d=document;
export const rise=(h,wait=0)=>{if(h._w||matchMedia('(prefers-reduced-motion:reduce)').matches||!h.animate)return;h._w=1;
 const w=d.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())if(w.currentNode.data.trim())nodes.push(w.currentNode);const sets=[],all=[];
 for(const n of nodes){const f=d.createDocumentFragment(),own=[];for(const part of n.data.split(/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part)){const t=d.createTextNode(part);own.push(t);f.append(t);continue}const s=d.createElement('span');s.style.cssText='display:inline-block;will-change:transform,opacity';s.textContent=part;own.push(s);all.push(s);f.append(s)}n.replaceWith(f);sets.push([n,own])}
 const a=all.map((s,i)=>s.animate([{opacity:0,transform:'translate3d(0,.55em,0)'},{opacity:1,transform:'none'}],{duration:620,delay:wait+Math.min(i*70,420),easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'}));
 const back=()=>{for(const[n,own]of sets){if(!own.every(x=>x.parentNode))continue;own[0].before(n);own.forEach(x=>x.remove())}};Promise.allSettled(a.map(x=>x.finished)).then(back)};
const H=d.documentElement,list=[...d.querySelectorAll('main :is(h1,h2)')].filter(h=>!h.closest('.mt,.expo-panel,dialog,[aria-live]')&&!h.hidden);
if('IntersectionObserver'in window&&list.length){const seen=new Set(),io=new IntersectionObserver(es=>{for(const e of es){const first=!seen.has(e.target);seen.add(e.target);if(first&&e.isIntersecting){io.unobserve(e.target);continue}if(e.isIntersecting){io.unobserve(e.target);rise(e.target)}}},{rootMargin:'0px 0px -4% 0px'});list.filter(h=>!h.closest('.expo-stage')).forEach(h=>io.observe(h))}
const top=d.querySelector('.expo-head h1');if(top&&H.classList.contains('expo-open'))addEventListener('expo-open-done',()=>rise(top),{once:true});

// The pictures of the light version step forward as the page reaches them; again nothing is hidden beforehand.
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const was=new WeakSet,io=new IntersectionObserver(es=>{let i=0;for(const e of es){const t=e.target,first=!was.has(t);was.add(t);if(!e.isIntersecting)continue;io.unobserve(t);if(first)continue;
 t.animate?.([{opacity:.15,transform:'translate3d(0,64px,0) scale(.9)'},{opacity:1,transform:'none'}],{duration:760,delay:Math.min(i++,3)*80,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'})}});d.querySelectorAll('.sw li').forEach(t=>io.observe(t))}
