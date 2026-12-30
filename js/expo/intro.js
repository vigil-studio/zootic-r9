// The opening, once in a session: the emblem, the name drawn out of it, and an opening like a lens through which the exhibition is seen.
// The style sheet plays it from the first paint; this file waits a moment for the picture behind it, lets the visitor pass, and clears it away.
const d=document,H=d.documentElement,mob=H.classList.contains('mob-open'),IRIS=(parseFloat(getComputedStyle(H).getPropertyValue('--op'))||1.45)*1000; // when the lens opens: css/front.css
if(mob||H.classList.contains('expo-open')){
 const box=d.querySelector('.op'),stage=d.querySelector(mob?'.mt-stage':'.expo-stage'),skip=box.querySelector('button'),ev=['pointerdown','wheel','keydown','touchstart'];let over=false,quick=false;
 const all=()=>[...box.getAnimations({subtree:true}),...stage.getAnimations()].filter(a=>/^op-/.test(a.animationName||''));
 const finish=()=>{if(over)return;over=true;for(const e of ev)removeEventListener(e,pass,true);H.classList.remove('expo-open','mob-open','op-quick');box.remove();window.dispatchEvent(new Event('expo-open-done'))};
 // passed over: what is left runs quickly, it is not cut off
 const hurry=()=>{if(quick)return;quick=true;const l=all();if(!l.length)return finish();for(const a of l){if((a.currentTime||0)<IRIS)a.currentTime=IRIS;a.playbackRate=2.2;a.play()}setTimeout(finish,700)};
 const pass=e=>{if(e.key==='Tab'||e.key==='Shift'||skip.contains(e.target))return;hurry()};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();
 else{for(const e of ev)addEventListener(e,pass,{capture:true,passive:true});skip.addEventListener('click',hurry);
  const iris=()=>stage.getAnimations().find(a=>a.animationName==='op-iris'),a=iris();
  // the picture behind may still be on its way: on a computer the name stands a little longer, never more than a second. On a phone the title comes first, with or without it
  const pic=mob?d.querySelector('.mt-first'):d.querySelector('.expo-poster img');
  if(!mob&&a&&pic&&!(pic.complete&&pic.naturalWidth)){const left=IRIS-60-(a.currentTime||0),t=setTimeout(()=>{if(quick||over)return;const l=all();for(const x of l)x.pause();const go=()=>{if(!over&&!quick)for(const x of l)x.play()};Promise.race([pic.decode?.().catch(()=>{}),new Promise(r=>setTimeout(r,1000))]).then(go)},Math.max(0,left));pic.addEventListener('load',()=>clearTimeout(t),{once:true})}
  stage.addEventListener('animationend',e=>{if(e.animationName==='op-iris')finish()});if(mob&&a?.playState!=='running')finish();setTimeout(finish,4500)}
}
