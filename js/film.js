// The film of the shop: fetched when it comes near, runs only while it is seen, and stands still for whoever asked for less motion or less data.
const v=document.querySelector('.fr-film video'),b=document.querySelector('.fr-pause');
if(v&&'IntersectionObserver'in window){let held=matchMedia('(prefers-reduced-motion:reduce)').matches||!!navigator.connection?.saveData,seen=false;
 const say=()=>{b.textContent=held?b.dataset.off:b.dataset.on;b.setAttribute('aria-pressed',held)},load=()=>{if(!v.src)v.src=innerWidth*Math.min(devicePixelRatio||1,2)<900?v.dataset.small:v.dataset.wide},run=()=>{if(seen&&!held){load();v.play().catch(()=>{held=true;say()})}else v.pause()};
 b.hidden=false;say();b.addEventListener('click',()=>{held=!held;say();run()});
 new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;run()},{threshold:.3}).observe(v);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause();else run()});v.addEventListener('error',()=>{b.hidden=true})}
