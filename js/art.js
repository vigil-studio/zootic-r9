// A camera walks along one wall. Everything is measured in centimetres; scroll is native, one centimetre of wall per centimetre of scroll.
const d=document,R=d.documentElement,gal=d.getElementById('gal'),stage=gal.querySelector('.stage'),run=gal.querySelector('.run'),wall=gal.querySelector('.wall'),intro=gal.querySelector('.intro');
const li=[...wall.querySelectorAll('li')],S=li.map(e=>+e.dataset.s),dlg=d.getElementById('near'),turn=gal.querySelector('.turn'),num=turn.querySelector('b'),rtl=R.dir==='rtl',dir=rtl?-1:1;
const wide=matchMedia('(min-width:761px) and (min-height:480px)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
let cam=false,u=6,P=1200,open=-1,near=0,nearT=0,raf=0,last=0,x=0,xT=0,lit=S.map(()=>0),t0=performance.now();
const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const TURN=.95; // screens of scroll that turn the opening view, down the length of the wall, to face the first canvas
function size(){cam=wide.matches&&!calm.matches;R.classList.toggle('cam',cam);if(!cam){wall.style.transform='';li.forEach(e=>{e.style.removeProperty('--lit');e.style.removeProperty('--dim')});intro.style.opacity='';intro.style.visibility='';turn.hidden=false;count();return}
 turn.hidden=true;
 u=Math.max(4,Math.min(innerHeight*.0072,innerWidth*.0102));P=innerHeight*1.35;stage.style.setProperty('--P',P+'px');wall.style.setProperty('--dir',dir);
 gal.style.setProperty('--h',innerHeight*(1+TURN)+(S.at(-1)-S[0])*u+innerHeight*.25+'px');x=xT=read();kick()}
// the walk slows in front of each canvas and passes quickly between two, so the middle of the screen is never left to bare wall
const pace=v=>{const k=S.findLastIndex(s=>s<=v);if(k<0)return S[0];if(k===S.length-1)return S[k];const g=S[k+1]-S[k],f=(v-S[k])/g;return S[k]+g*mix(f,ss(0,1,f),.9)};
const read=()=>Math.max(0,scrollY-gal.offsetTop);
const at=k=>gal.offsetTop+innerHeight*TURN+(S[k]-S[0])*u;
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(n){raf=0;if(!cam)return;const dt=Math.min(.05,(n-last)/1000);last=n;xT=read();x+=(xT-x)*(1-Math.exp(-dt*11));near+=(nearT-near)*(1-Math.exp(-dt*6.5));
 const T=innerHeight*TURN,q=ss(0,T,x),walk=pace(S[0]+Math.max(0,x-T)/u);
 // opening: standing at the start of the wall, close to it, looking down its length
 let cx=mix(-34,walk,q),dist=mix(118*u,P,q),yaw=mix(58,0,q),cy=mix(6,8,q)*u;
 if(open>=0){cx=mix(cx,S[open],near);dist=mix(dist,P*(76*u)/(innerHeight*.88),near);cy=mix(cy,0,near)}
 const off=open>=0?dir*innerWidth*.16*near:0; // the canvas moves aside for its words
 wall.style.transform=`translate3d(${off.toFixed(2)}px,0,${P}px) rotateY(${(dir*yaw).toFixed(3)}deg) translate3d(${(-dir*cx*u).toFixed(2)}px,${cy.toFixed(2)}px,${(-dist).toFixed(2)}px)`;
 const age=(n-t0)/1000;let busy=Math.abs(xT-x)>.3||Math.abs(nearT-near)>.001;
 li.forEach((e,i)=>{const far=Math.abs(S[i]-cx),on=age<.12+i*.16?0:1,want=on*mix(1,.42+.58*(1-ss(45,150,far)),q),L=lit[i]+=(want-lit[i])*(1-Math.exp(-dt*9));if(Math.abs(want-L)>.004||!on)busy=true;
  e.style.setProperty('--lit',L.toFixed(3));e.style.setProperty('--dim',(.62*(1-Math.min(1,L*1.02))).toFixed(3))});
 intro.style.opacity=1-ss(T*.95,T*1.2,x);intro.style.visibility=x>T*1.2?'hidden':'';
 if(nearT===0&&near<.01&&open>=0){li[open].classList.remove('on');open=-1;R.classList.remove('near-on')}
 if(busy)raf=requestAnimationFrame(frame)}
// without the camera the wall is a sideways scroller: say which canvas stands in the middle, and step to the next
const now=()=>{const r=run.getBoundingClientRect(),land=innerHeight<=480,c=land?(rtl?r.right-li[0].querySelector('.cv').offsetWidth/2-44:r.left+li[0].querySelector('.cv').offsetWidth/2+44):r.left+r.width/2;if(land&&Math.abs(run.scrollLeft)>=run.scrollWidth-run.clientWidth-3)return li.length-1;let b=0,m=1e9;li.forEach((e,i)=>{const v=Math.abs(e.getBoundingClientRect().left-c);if(v<m){m=v;b=i}});return b};
function count(){const i=now();num.textContent=i+1;turn.querySelector('[data-to="-1"]').disabled=i===0;turn.querySelector('[data-to="1"]').disabled=i===li.length-1}
turn.addEventListener('click',e=>{const s=+e.target.dataset.to;if(!s)return;const i=Math.min(li.length-1,Math.max(0,now()+s));run.scrollBy({left:li[i].getBoundingClientRect().left-li[now()].getBoundingClientRect().left,behavior:calm.matches?'instant':'smooth'})});
let ct=0;run.addEventListener('scroll',()=>{if(!cam){cancelAnimationFrame(ct);ct=requestAnimationFrame(count)}},{passive:true});
function show(i){if(i<0||i>=li.length)return;const e=li[i],a=e.querySelector('.cv'),h=dlg.querySelector('h2');
 h.innerHTML=e.querySelector('h2 a').innerHTML;dlg.querySelector('[data-store]').href=e.querySelector('.tlink').href;dlg.querySelector('[data-page]').href=a.href;
 dlg.querySelector('[data-prev]').hidden=i===0;dlg.querySelector('[data-next]').hidden=i===li.length-1;
 if(open>=0)li[open].classList.remove('on');open=i;e.classList.add('on');
 if(cam){R.classList.add('near-on');nearT=1;scrollTo({top:at(i),behavior:'instant'});kick()}else{const m=dlg.querySelector('img');m.src=a.dataset.full;m.alt=a.querySelector('img').alt;e.scrollIntoView({behavior:'instant',inline:'center',block:'nearest'})}
 if(!dlg.open){dlg.showModal();history.pushState({...history.state,near:1},'')}dlg.scrollTop=0;
 if(!dlg.contains(d.activeElement)||d.activeElement.hidden)dlg.querySelector('[data-prev]:not([hidden]),[data-next]:not([hidden])')?.focus({preventScroll:true})} // the button that was pressed is gone at either end
addEventListener('popstate',()=>{if(dlg.open)dlg.close()});
dlg.addEventListener('close',()=>{if(history.state?.near)history.back();const i=open;nearT=0;if(cam)kick();else{li[i]?.classList.remove('on');open=-1}li[i]?.querySelector('.cv').focus({preventScroll:true})});
dlg.querySelector('[data-back]').onclick=()=>dlg.close();dlg.querySelector('[data-prev]').onclick=()=>show(open-1);dlg.querySelector('[data-next]').onclick=()=>show(open+1);
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',e=>{const s={ArrowLeft:-dir,ArrowRight:dir}[e.key];if(s){e.preventDefault();show(open+s)}});
li.forEach((e,i)=>{e.querySelector('.cv').addEventListener('click',v=>{if(v.metaKey||v.ctrlKey||v.shiftKey||v.button)return;v.preventDefault();show(i)});
 // keyboard: the camera goes to whatever is focused
 e.addEventListener('focusin',v=>{if(nearT)return;run.scrollTop=0;stage.scrollTop=0;if(cam){run.scrollLeft=stage.scrollLeft=0;if(v.target.matches(':focus-visible'))scrollTo({top:at(i),behavior:'instant'})}})});
addEventListener('scroll',()=>{if(cam){kick();R.classList.toggle('past',scrollY>gal.offsetTop+gal.offsetHeight-innerHeight+30)}},{passive:true});addEventListener('resize',size);wide.addEventListener('change',size);calm.addEventListener('change',size);size();
