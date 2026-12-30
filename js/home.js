const d=document,H=d.documentElement,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)],ar=H.lang==='ar',T=(a,e)=>ar?a:e,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
{const f=()=>setTimeout(()=>H.classList.add('loaded'),1200);d.readyState==='complete'?f():addEventListener('load',f)}
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- one den, eight frogs: the lamp dips, the occupant changes ---- */
{const occ=$('.occ'),den=$('.den'),now=$('.frog .now a'),root=d.body.dataset.root;let turn=0;
 $$('.pick a').forEach(a=>a.onclick=async e=>{if(e.metaKey||e.ctrlKey||a.hasAttribute('aria-current'))return;e.preventDefault();const f=JSON.parse(a.dataset.f),k=++turn,im=new Image;im.sizes=$('#occ').sizes;im.srcset=f.s.map(s=>`${root}a/${f.i}-${s[0]}.webp ${s[1]}w`).join(', ');$$('.pick a').forEach(b=>b.removeAttribute('aria-current'));a.setAttribute('aria-current','true');
  now.href=a.href;now.replaceChildren(a.nextElementSibling.content.cloneNode(true));den.classList.add('out');await Promise.all([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,RM?0:240))]);if(k!==turn)return;
  const o=$('#occ');im.id='occ';im.alt=a.getAttribute('aria-label');im.width=f.s.at(-1)[1];im.height=f.s.at(-1)[2];im.draggable=false;o.replaceWith(im);occ.style.setProperty('--m',f.m);occ.style.setProperty('--r',f.r);$$('.sh>i',occ).forEach(e=>e.style.maskImage=e.style.webkitMaskImage=`url(${root}a/${f.i}-640.webp)`);den.classList.remove('out')})}
