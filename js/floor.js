// The map: a stop of the shop by its number or its name, or an animal of the atlas by name. A stop: the visitor stands there. An animal: its page in the atlas opens.
// It speaks to whichever tour is on the page.
import {N,E,more,hit,near,whole} from './find.js?v=4ccd8088';
const d=document,H=d.documentElement,ar=H.lang==='ar',m=d.getElementById('floor'),q=m.querySelector('input'),list=m.querySelector('ul'),say=m.querySelector('[role=status]'),go=[...m.querySelectorAll('[data-to]')],homes=[...m.querySelectorAll('[data-s]')];
const S=JSON.parse(d.getElementById('mt-data').textContent).map(v=>{const s=v.s.map(s=>({...s,_k:N(s.k)}));return{...v,s,_k:[N(v.k),...s.map(s=>s._k)].join(' ')}});
const A=[...d.querySelectorAll('#animals [data-specimen]')].map(c=>({n:c.querySelector('b').textContent,u:c.querySelector('a').href,_k:N(more(c.dataset.name,c.dataset.group.split(' ')))}));
const light=()=>H.classList.contains('expo-light'),phone=()=>H.classList.contains('mob');
// what is asked for happens when the sheet has gone and the page has its own history back
const after=f=>{let done=false;const run=()=>{if(done)return;done=true;f()};m.addEventListener('gone',run,{once:true});setTimeout(run,500);m.close()};
const ready=f=>{if(phone()||light()||H.classList.contains('expo-on'))f();else addEventListener('expo-on',f,{once:true})};
// a short word counts only where a word begins: قط is not in مرقط, cat not in delicate
const own=(k,w)=>hit(k,w)&&w.every(v=>v.length>3||(' '+k).includes(' '+v)||(' '+k).includes(' ال'+v));
const to=(id,one)=>after(()=>ready(()=>{const i=S.findIndex(v=>v.i===id),s=S[i];if(phone())window.__tour?.visit(i,one);else if(light())d.getElementById(i?'stop-'+id:'walk').scrollIntoView({behavior:'instant'});else{const e=window.__expo,st=one||s.a;s.v?(e.goto||e.visit)(st):e.visit(st)}}));
go.forEach(b=>b.addEventListener('click',()=>to(b.dataset.to)));
let here='front';const mark=ids=>{for(const e of homes)e.classList.toggle('on',ids.includes(e.dataset.s));for(const b of go)b.classList.toggle('on',ids.includes(b.dataset.to))};
function look(){const w=N(q.value).split(' ').filter(Boolean);if(!w.length){say.textContent='';list.replaceChildren();mark([here]);return}
 let f=S.filter(v=>own(v._k,w)),a=A.filter(v=>own(v._k,w)),how=own;if(!f.length&&!a.length){how=near;f=S.filter(v=>near(v._k,w));a=A.filter(v=>near(v._k,w))}const
  // where several enclosures stand above each other, the one that is meant is named, and it opens; several that are meant: the one the stop shows, or else the first of them
  one=v=>{const m=v.s.length>1?v.s.filter(s=>how(s._k,w)):[];return m.length===1||m.length&&!m.includes(v.s[0])?m[0]:null},
  // what carries the words whole comes first, in the walk or in the atlas; what only holds their letters comes after it, and is not shown on the plan then
  sure=v=>whole(v._k,w),any=f.some(sure)||a.some(sure),line=[...f.slice(0,8).map(v=>[v,1]),...a.sort((x,y)=>sure(y)-sure(x)).slice(0,12).map(v=>[v,0])].sort((x,y)=>sure(y[0])-sure(x[0]));mark((any?f.filter(sure):f).map(v=>v.i));say.textContent=f.length||a.length?'':ar?'لا نتائج لهذا الاسم. جرّب كلمة أقصر.':'No match for that name. Try a shorter word.';
 list.innerHTML=line.map(([v,stop])=>{if(!stop)return`<li><a href="${E(v.u)}"><b>${E(v.n)}</b><span>${ar?'في الأطلس':'In the atlas'}</span></a></li>`;const o=one(v);return`<li><button type="button" data-to="${v.i}"${o?` data-one="${o.i}"`:''}><b>${E(o?o.n:v.n)}</b><span>${ar?'في الجولة':'In the walk'}</span></button></li>`}).join('')}
q.addEventListener('input',look);q.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();list.querySelector('button,a')?.click()});
list.addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(b)to(b.dataset.to,b.dataset.one)});
// opened by a finger, the heading takes the focus and nothing is framed; by the keyboard, the first button, with its frame
let keys=false;addEventListener('keydown',()=>keys=true,true);addEventListener('pointerdown',()=>keys=false,true);const head=d.getElementById('floor-t');head.tabIndex=-1;
// you are here
m.addEventListener('opened',()=>{q.value='';let i=0;if(phone())i=window.__tour?.at??0;else i=window.__expo?.where?.()?.stop??0;here=S[i]?.i||'front';
 go.forEach(b=>b.dataset.to===here?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'));look();m.scrollTop=0;(matchMedia('(pointer:fine)').matches?q:keys?m.querySelector('[data-close]'):head).focus({preventScroll:true})});
// the light version opened at one stop (a link from the atlas, a walk that could not run): the page stands there; on Back the browser keeps the visitor's own place
const land=()=>{const a=new URLSearchParams(location.search).get('a'),q=a&&S.find(v=>v.i===a||v.s.some(s=>s.i===a)||v.x?.includes(a)),t=performance.getEntriesByType('navigation')[0]?.type;if(q&&t!=='back_forward'&&t!=='reload')requestAnimationFrame(()=>d.getElementById('stop-'+q.i)?.scrollIntoView({behavior:'instant'}))};
if(light())land();addEventListener('expo-light',land);
