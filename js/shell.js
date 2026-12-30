(()=>{'use strict';const d=document,$=s=>d.querySelector(s),m=$('#menu'),top=$('.top'),home=d.body.classList.contains('home');
// opened by a finger or the mouse, a sheet takes the focus itself and frames nothing (Safari would frame its first link); by the keyboard, its first link has the focus and the frame
let keys=false;addEventListener('keydown',()=>keys=true,true);addEventListener('pointerdown',()=>keys=false,true);
// the phone's Back closes the menu first and stays on the page
// The second tap of a hasty finger falls into the sheet that has just opened, on whatever lies there now: for a moment the sheet takes no press in the place where the one that opened it was. Judged by when the finger came down, so that a slow phone, which answers late, is no way round it. Keys and screen readers press without a finger (detail 0) and are never held back
const HOLD=400,at=[0,0];addEventListener('pointerdown',e=>{at[0]=e.clientX;at[1]=e.clientY},true);
const quiet=m=>{let since=-1e9,down=-1e9,x=0,y=0;const again=e=>(performance.now()<since+HOLD||down<since+HOLD&&down>since-HOLD)&&Math.hypot(e.clientX-x,e.clientY-y)<48;m.addEventListener('pointerdown',e=>{down=e.timeStamp},true);m.addEventListener('mousedown',e=>{if(again(e))e.preventDefault()},true);m.addEventListener('click',e=>{if(e.detail&&again(e)){e.preventDefault();e.stopImmediatePropagation()}},true);return()=>{since=performance.now();down=-1e9;[x,y]=at}};
const sheet=(m,open)=>{const opened=quiet(m);let held=false,gone1=false,next='';d.querySelectorAll(open).forEach(b=>b.addEventListener('click',()=>{for(const o of d.querySelectorAll('dialog[open]'))if(o!==m)return;m.showModal();opened();if(!keys){m.tabIndex=-1;m.style.outline='0';m.focus({preventScroll:true})}m.dispatchEvent(new Event('opened'));if(!held){held=true;history.scrollRestoration='manual';history.pushState({...history.state,menu:1},'')}}));m.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>m.close()));
m.addEventListener('close',()=>{if(held){held=false;gone1=true;history.back()}else m.dispatchEvent(new Event('gone'))});
addEventListener('popstate',e=>{if(gone1){gone1=false;e.stopImmediatePropagation();/* Safari puts the old place back after this event, and only then may the page be moved */setTimeout(()=>{history.scrollRestoration='auto';if(next)location.href=next;else m.dispatchEvent(new Event('gone'))},60)}else if(m.open){held=false;history.scrollRestoration='auto';m.close();e.stopImmediatePropagation()}},true);
m.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;if(a.hash&&a.pathname===location.pathname){e.preventDefault();m.close();setTimeout(()=>d.getElementById(a.hash.slice(1))?.scrollIntoView({behavior:'instant'}),160);return}if(!held||a.target||e.ctrlKey||e.metaKey||e.shiftKey||a.origin!==location.origin||a.pathname===location.pathname)return;e.preventDefault();/* first back to the page's own entry, so that it remembers where the visitor stood */next=a.href;held=false;gone1=true;history.back();setTimeout(()=>{if(gone1){gone1=false;location.href=next}},600)})};addEventListener('pageshow',e=>{if(e.persisted)for(const o of d.querySelectorAll('dialog[open]'))o.close()});
sheet(m,'[data-menu]');if($('#floor'))sheet($('#floor'),'[data-floor]');if($('#about'))sheet($('#about'),'[data-about]');
// the bar turns solid only on pages where text scrolls beneath it
if(!home){const f=()=>top.classList.toggle('solid',scrollY>24);addEventListener('scroll',f,{passive:true});f()}
// a missing picture says so instead of leaving a broken icon
const gone=i=>{if(i.tagName!=='IMG'||i.dataset.f||!i.getAttribute('src'))return;i.dataset.f=1;const s=d.createElement('span');s.className='nophoto';s.textContent=d.documentElement.lang==='ar'?'تعذّر تحميل الصورة':'The image could not load';i.replaceWith(s)};
d.addEventListener('error',e=>gone(e.target),true);
// pictures that failed before this file ran
d.querySelectorAll('main img').forEach(i=>{if(i.complete&&!i.naturalWidth&&i.currentSrc)gone(i)});
if('serviceWorker'in navigator&&/^http/.test(location.protocol))addEventListener('load',()=>{const s=navigator.serviceWorker,first=s.controller?.scriptURL!==new URL(d.body.dataset.root+'sw.js',location.href).href;s.register(d.body.dataset.root+'sw.js').then(()=>s.ready).then(r=>{
 // the first page was loaded before the worker existed: name its files, so that it too stays open offline
 if(first)r.active.postMessage({have:[location.href,...performance.getEntriesByType('resource').map(e=>e.name)]})}).catch(()=>{})});
})();
