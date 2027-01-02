// The first picture first: the shop starts to load when it is there (or after three seconds), so that on a slow line the two do not share it.
const H=document.documentElement,plain=()=>{H.classList.remove('expo-live','expo-wait','expo-back');H.classList.add('expo-light');window.dispatchEvent(new Event('expo-light'))};
const img=document.querySelector('.expo-poster img'),go=()=>import('./main.js?v=4ccd8088').catch(plain);
if(H.classList.contains('mob'))import('../tour.js?v=4ccd8088').catch(()=>{H.classList.remove('mob','mob-open');H.classList.add('expo-light')});
else if(H.classList.contains('expo-live'))img?Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]).then(go):go();
// a slow line: after six seconds the visitor may choose the light version, at once and without a new page
setTimeout(()=>{if(H.classList.contains('expo-wait'))H.classList.add('expo-late')},6000);
document.querySelector('[data-light-now]')?.addEventListener('click',()=>{if(!H.classList.contains('expo-wait'))return;H.classList.remove('expo-live','expo-wait','expo-late','expo-open','expo-near','expo-back');H.classList.add('expo-light');H.dataset.expo='slow-line';scrollTo({top:0,behavior:'instant'});window.dispatchEvent(new Event('expo-light'))});
// a phone that cannot carry the walk goes back to the tour of finished pictures, unless its visitor is already further down the page
window.addEventListener('expo-light',()=>{const head=document.querySelector('.expo-head');head?.style.removeProperty('--o');if(head)head.inert=false;if(scrollY>innerHeight*.5||!(matchMedia('(max-width:900px)').matches||matchMedia('(pointer:coarse)').matches))return;const u=new URL(location.href);if(!u.searchParams.has('view'))return;u.searchParams.delete('view');location.replace(u.href)});
// the choice between the walk and the light version is the visitor's, and is remembered
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.view;let kept=true;try{localStorage.setItem('zootic-view',v)}catch{kept=false} // storage may be blocked: the address then carries the choice
 const u=new URL(location.href);u.searchParams.delete('a');u.hash='';if(v==='walk'||!kept)u.searchParams.set('view',v);else u.searchParams.delete('view');scrollTo({top:0,behavior:'instant'});location.replace(u.href)}));
