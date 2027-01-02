// The visitor's body. The page scrolls as every page does (wheel, trackpad, thumb, keys, scrollbar) and the feet follow it along the line; nothing is held back.
// When the hand rests, the step that was begun is finished: the walk comes to rest at a stop and the page is laid there, unseen. An enclosure that is chosen is walked up to.
// The feet keep up with the hand; the head turns after them at its own calm rate. What is too far away to be walked to in good time is reached through the veil.
import * as T from '../expo/three.js?v=6ecd1f48';import {V,clamp,mix,sm} from './plan.js?v=4ccd8088';
const TURN=1.36,TILT=.95,FAR=10,LATE=1.25; // the head: radians a second. How far the feet may fall behind the page (metres of the way), and how long a scroll may take to come to rest (seconds)
const ease=t=>t*t*t*(10+t*(-15+6*t)),UP=V(0,1,0);
export function rig({cam,stage,phone,way,tall,list}){
 const sec=stage.parentElement,W={p:V(),yaw:0,pitch:0,f:1},E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4,tmp=V();let w=1,h=1,s=0,want=0,vel=0,trip=null,fly=null,chase=false,dir=0,laid=NaN,moved=0,started=false,pend=0,veil=null,leg=0;
 let px=0,py=0,hx=0,hy=0,ly=0,lp=0,ty=0,tp=0,held=false,looked=0,quiet=0,rested=0,hd=0,hp=0,hv=0,hq=0,lY=0,lP=0,oy=0,op=0,cut=true,touch=-1e9,caught=false,let0=0,thrown=false;
 const now0=()=>performance.now(),stops=()=>way().stops,final=()=>stops().at(-1).s,room=()=>Math.max(1,sec.offsetHeight-stage.clientHeight),edge=()=>sec.offsetTop+room(),
  spot=v=>sec.offsetTop+way().spot(v)/way().page*room(),place=y=>way().place((y-sec.offsetTop)/room()*way().page);
 const pose=()=>({p:V(),q:new T.Quaternion,f:1,x:0,y:0}),now=pose(),from=pose(),aim=pose(),mid=pose(),here=pose(),copy=(a,b)=>{a.p.copy(b.p);a.q.copy(b.q);a.f=b.f;a.x=b.x;a.y=b.y},
  blend=(o,a,b,e)=>{o.p.copy(a.p).lerp(b.p,e);o.q.copy(a.q).slerp(b.q,e);o.f=Math.exp(mix(Math.log(a.f),Math.log(b.f),e));o.x=mix(a.x,b.x,e);o.y=mix(a.y,b.y,e);return o};
 // a window narrower than the walk was drawn for needs a wider lens
 const lens=()=>{const a=w/h;return W.f*(tall()?clamp(Math.max(.462/a,h<800?.72*h/Math.max(200,h-218):0),.8,1.25):Math.max(1,1.5/a))*(A.wide||1)};
 const stand=(v,o)=>{way().at(v,W);E.set(clamp(W.pitch+op-hy*.035+lp,-1.2,.7),W.yaw+oy-hx*(phone()?0:.09)+ly,0);o.p.copy(W.p);o.q.setFromEuler(E);o.f=lens();o.x=A.aside?.()||0;o.y=1-(A.view?A.view():.5)*2;return o};
 /* before an enclosure: its glass fills the part of the screen that is free, by the choice of lens and by sliding it, never by tilting the picture. A place without a glass is seen as at its stop, moved aside for the words */
 const before=(t,o)=>{const F=A.free?.()||{x:0,y:0,w,h},cx=(F.x+F.w/2)/w*2-1,cy=1-(F.y+F.h/2)/h*2,N=way().near[t.id];if(!N||!t.face){stand(t.s,o);o.x=cx*.8;o.y=cy;return o}
  E.set(N.pitch,N.yaw,0);o.q.setFromEuler(E);M.makeRotationFromEuler(E);const e=M.elements;let a=9,b=9,c=-9,d=-9;for(const q of N.see||t.face){N.see?tmp.set(...q):tmp.copy(q);tmp.x-=N.p[0];tmp.y-=N.p[1];tmp.z-=N.p[2];const z=-(tmp.x*e[8]+tmp.y*e[9]+tmp.z*e[10]),X=(tmp.x*e[0]+tmp.y*e[1]+tmp.z*e[2])/z,Y=(tmp.x*e[4]+tmp.y*e[5]+tmp.z*e[6])/z;a=Math.min(a,X);c=Math.max(c,X);b=Math.min(b,Y);d=Math.max(d,Y)}
  o.f=Math.max((c-a)/F.w,(d-b)/F.h)*1.07*h/2;const A2=w/h;o.x=cx-(a+c)/2/(o.f*A2);o.y=cy-(b+d)/2/o.f;
  // the head keeps living a little: enough for the house to show its depth
  const m=.05*(phone()?0:1);o.p.set(N.p[0]+e[0]*hx*m,N.p[1]-hy*m*.6,N.p[2]+e[2]*hx*m);return o};
 // a step takes as long as its walking and its turning need, evenly spread: about three metres a second at the most, and never more than a quarter turn a second
 const plan=(a,b)=>{const N=64,c=[0],o={p:V(),yaw:0,pitch:0,f:1},l=V();let y=0,k=0,g=[];for(let i=0;i<=N;i++){way().at(mix(a,b,i/N),o);if(i)g.push(Math.max(o.p.distanceTo(l)/3,Math.abs(o.yaw-y)/1.05,Math.abs(o.pitch-k)/.9)+1e-5);l.copy(o.p);y=o.yaw;k=o.pitch}
  for(let r=0;r<3;r++)g=g.map((_,i)=>{let m=0,n=0;for(let j=Math.max(0,i-4);j<=Math.min(N-1,i+4);j++){m+=g[j];n++}return Math.max(g[i],m/n)});for(const v of g)c.push(c.at(-1)+v);const L=c[N];
  return{L,D:Math.max(1.15,L*1.12+.35),at(e){if(e<=0)return a+(b-a)*e*L/(N*c[1])/* turned round on the way: a little further yet before going back */;if(e>=1)return b;const v=e*L;let i=1;while(c[i]<v)i++;return mix(a,b,(i-1+(v-c[i-1])/(c[i]-c[i-1]))/N)}}};
 const short=p=>Math.max(.75,p.L*1.08+.2),reach=v=>short(plan(s,v));
 const GATE=.66,open=()=>!fly||fly.t>=GATE;
 // the veil goes up at once and stays until the place behind it is there (A.wait); all that lies on the screen for the pointer goes with it (shop.css: expo-veil)
 const cover=o=>{veil={t:0,done:0,held:0,...o};stage.classList.add('r6-room-switch');document.documentElement.classList.add('expo-veil');A.melt?.(way().near1(veil.to).id,0)},bare=()=>{veil=null;stage.classList.remove('r6-room-switch');document.documentElement.classList.remove('expo-veil');A.unveiled?.()};
 // the head follows the line at no more than its own rate
 const nod=dt=>{way().at(s,W);const Y=W.yaw,K=W.pitch;if(cut||A.goal||fly||!(dt>0)){if(cut||A.goal||fly){hd=Y;hp=K;hv=hq=0}}else{const k=1-Math.exp(-dt*22);hv+=(clamp((Y-lY)/dt+(Y-hd)*9,-TURN,TURN)-hv)*k;hq+=(clamp((K-lP)/dt+(K-hp)*9,-TILT,TILT)-hq)*k;hd+=hv*dt;hp+=hq*dt}cut=false;lY=Y;lP=K;oy=hd-Y;op=hp-K;if(Math.abs(oy)+Math.abs(op)<3e-4&&Math.abs(hv)+Math.abs(hq)<4e-3){oy=op=0;hd=Y;hp=K}};
 const A={goal:null,auto:false,free:null,view:null,finger:false,eye:now.p,plan,edge,
  get s(){return s},get to(){return trip?trip.b:want},get flying(){return!!fly},get last(){return final()},get stops(){return stops()},get going(){return trip?clamp(trip.t):1},get resting(){return!trip&&!fly&&!veil&&!chase&&Math.abs(oy)+Math.abs(op)<.0008},get veiled(){return!!veil},/* where the veil leads, and whether an enclosure is still being walked up to */get heading(){return veil?veil.to:null},get arriving(){return!!(fly&&fly.p&&A.goal)},
  size(a,b){w=a;h=b;if(started&&scrollY<=edge()+2)A.put(A.goal?A.goal.s:want)},
  // the page is laid where the visitor stands; the stage does not move
  put(v){want=v;caught=false;laid=Math.round(spot(v));scrollTo({top:laid,behavior:'instant'});laid=scrollY;quiet=now0()+90},
  start(t){started=cut=true;laid=scrollY;if(t){s=want=t.s;A.goal=t;A.put(s);before(t,now)}else{s=want=scrollY>edge()+2?final():place(scrollY);stand(s,now)}copy(aim,now)},
  // set down at a place, at once and with no page under it (tools/tour-film.mjs)
  set(v){trip=fly=veil=null;chase=false;vel=pend=0;s=want=v;cut=started=true;laid=scrollY;quiet=1e15;hx=hy=ly=lp=0},
  // the phone was turned: the other walk, the same stop
  fresh(old){if(!started||!old)return;const q=stops()[Math.min(old.i,stops().length-1)];trip=fly=null;chase=false;vel=0;cut=true;s=want=A.goal?A.goal.s:q.s;if(scrollY<=edge()+2)A.put(s)},
  // one wish: the next stop or the one before. False: there is nothing further on this side, and the page may go on
  ask(k){A.auto=false;if(A.goal)return true;return step(k)},
  go(v,late=false,slow=1,far=9){if(A.goal)return;pend=0;chase=false;v=clamp(v,0,final());const p=plan(s,v);if(Math.abs(v-s)<.003){s=want=v;vel=0;trip=null;rested=now0();A.put(v);return}/* the end of a scroll is no step of its own: short, and over in good time */if(late===2)p.D=short(p);else/* one picture melts into the hall and the hall into the next picture: that wants its time */if(!late)p.D=Math.max(p.D,A.least?.(s,v)||0);if(p.D>far){A.roomTo(v);return}const k=v<s?-1:1,D=p.D*slow;trip={b:v,k,t:0,d:D,p,e:0,late,v0:0};
   // a trip that begins on the move takes the speed over
   {const g=(p.at(.01)-s)/.01||1e-3;trip.v0=clamp(vel*D/g,-.9,1.6)}ty=tp=0;if(!late)A.put(v);else want=v},
  // far away: through the veil, never through the walls
  roomTo(v,then){pend=0;trip=null;chase=false;v=clamp(v,0,final());cover({to:v,then});A.put(v)},
  approach(t){trip=null;chase=false;pend=0;vel=0;const near=Math.abs(t.s-s)<.4||A.goal&&way().near[t.id]&&now.p.distanceTo(tmp.set(...way().near[t.id].p))<3,p=near?null:plan(s,t.s);copy(from,now);fly={t:0,d:p?p.D+.9:1.5,p,s0:s};if(!p)s=t.s;A.goal=t;A.put(t.s)},
  leave(stay){const t=A.goal;if(!t)return;copy(from,now);A.goal=null;s=want=t.s;vel=0;if(!stay)A.put(s);ly=lp=ty=tp=0;fly={t:0,d:1.3,p:null}},
  // the page has gone on below the walk while the feet were still under way: they are where the page left them
  away(){if(A.goal||!chase&&!veil?.free)return false;s=want=way().near1(veil?veil.to:want).s;vel=0;chase=false;cut=true;if(veil)bare();return true},
  drop(){A.goal=null;fly=trip=null;chase=false;bare()},
  look(dx,dy){looked=now0();ty=clamp(ty+dx,-1.5,1.5);tp=clamp(tp+dy,-.5,.4)},hold(v){held=v;if(!v&&looked)looked=now0()},point(x,y){px=x;py=y},
  frame(dt){const k=v=>1-Math.exp(-dt*v),s0=s,X=hx,Y=hy,L=ly+lp,t=now0();let y=scrollY;
   /* a throw that began inside the walk ends at its last stop, however hard it was: the picture is not left half out of the window. The next one goes on to the page below */
   if(started&&thrown&&!A.finger&&!A.goal&&t-touch<3000&&y>edge()+2){scrollTo({top:edge(),behavior:'instant'});y=scrollY}
   /* the page has moved, by whatever hand */
   if(started&&Math.abs(y-laid)>1.5&&t>quiet){const past=y>edge()+2;
    if(A.goal){if(Math.abs(y-laid)>(A.finger?46:30)&&!past){A.scrolled?.();dir=y>laid?1:-1;laid=y;moved=t;chase=true;leg=way().near1(s).i;want=place(y)}}
    else{/* a new movement of the hand: from the stop one stands at, or is on the way to */if(!veil&&(!chase&&!trip||t-moved>300))leg=way().near1(trip?trip.b:s).i;dir=y>laid?1:-1;/* a thumb that comes back up from the page below arrives at the last stop, however hard it was thrown: the next one walks on from there */if(!past&&laid>edge()+2&&t-touch<3000)caught=true;laid=y;moved=t;A.auto=false;pend=0;const v=past||caught?final():place(y);
     // the step that is being finished already goes further than the hand has asked for: it goes on
     if(trip&&trip.late&&(trip.b-v)*trip.k>=0&&dir===trip.k){}else if(veil){/* a hand that moves while the shop is changing its part takes the change over: it ends at the stop nearest to the page, and nothing chosen before is opened any more */veil.to=v;veil.free=true;veil.then=null;want=v;if(veil.held>.3)veil.t=.25;/* a hand that goes on and on does not keep the veil shut */if(veil.t<1.3)veil.done=veil.held=0}else{if(trip)trip=null;chase=true;want=v}
     // far behind a fast hand: the rooms in between are not rushed through
     if(!veil&&chase&&Math.abs(want-s)>FAR){cover({to:want,free:true});chase=false}}}
   // under the veil the visitor stays where he was until it is known where he goes: when the hand rests, or, if it goes on and on, after a good second. Then he is set down there at once
   if(veil){veil.t+=dt;if(veil.t>.24&&(veil.done||!A.melt?.(way().near1(veil.to).id,veil.t))){const rest=t-moved>150;if(!veil.done&&(!veil.free||rest||veil.t>1.3||y>edge()+2)){veil.done=veil.t;veil.rest=rest;fly=null;vel=0;ty=tp=ly=lp=0;cut=true;if(veil.free&&rest){s=want=way().near1(veil.to).s;if(scrollY<=edge()+2)A.put(s)}else s=want=veil.to}
     if(veil.done&&veil.t-veil.done>.1){veil.held+=dt;if(!A.wait?.(s,veil.held)){const f=veil.then;rested=t;if(veil.free&&!veil.rest)chase=true;bare();f?.()}}}}
   if(chase&&!A.goal){const lag=want-s,cap=Math.min(5.2,(TURN*.95+1.7*clamp(.55-Math.abs(oy)))/Math.max(.05,way().turn(s),way().turn(clamp(s+vel*.12,0,final())))),/* only to the next stop: a second at least, one picture has to melt into the other */l1=stops(),n1=way().near1(want).i,one1=Math.abs(n1-leg)===1?Math.abs(l1[n1].s-l1[leg].s)/.8:9,c1=Math.min(cap,Math.max(one1,.6)),/* from photograph to photograph no faster than the eye can follow */c2=A.pace?.(s+Math.sign(lag)*.01)||9,v=clamp(lag*6,-Math.min(c1,c2),Math.min(c1,c2));vel+=(v-vel)*k(12);s+=vel*dt;if(lag*(want-s)<0){s=want;vel=0}ty*=1-k(2.5);tp*=1-k(2.5);
    // the hand rests: what was begun is finished, in the direction it was meant
    if(t-moved>150&&!A.finger&&y<=edge()+2){const l=stops(),i=l.findLastIndex(q=>q.s<=want+.001),a=l[Math.max(0,i)],b=l[Math.min(l.length-1,i+1)],n=(way().spot(want)-a.y)/Math.max(1,b.y-a.y),e=Math.min(.12,60/Math.max(1,b.y-a.y)),q=a===b?a:dir>0?n>e?b:a:n<1-e?a:b;
     // but never backwards against the hand. One step from stop to stop is walked whole, however long it is; what a longer scroll leaves over is walked in good time or reached through the veil
     const one=Math.abs(q.i-leg)<=1;if(one||t-moved>420||reach(q.s)<=LATE)A.go(q.s,one||2,1,one?9:LATE)}
    else if(t-moved>150&&!A.finger/* a finger that only waits has not finished: when it lifts, the step is completed */&&Math.abs(want-s)<.002){chase=false;vel=0}}
   // a part of the shop that is not there yet is not walked into: the veil waits for it
   if((trip||chase)&&!veil&&!A.goal&&A.shut?.(s,Math.sign((trip?trip.b:want)-s))){if(trip)A.roomTo(trip.b);else{cover({to:want,free:true});chase=false}}
   if(pend&&open()&&!A.goal){const n=pend;pend=0;for(let i=Math.abs(n);i--;)step(Math.sign(n))}
   if(trip){trip.t+=dt/trip.d;const u=clamp(trip.t),e=u*u*(3-2*u)+trip.v0*u*(1-u)*(1-u),v=trip.p.at(clamp(e));if(dt>0)vel=(v-s)/dt;s=v;if(trip.t>=1){const l=trip.late;s=trip.b;trip=null;vel=0;rested=t;if(l&&!A.finger)A.put(s)}}else if(!chase)vel=0;
   // the tour by itself: from stop to stop, with time to look
   if(A.auto&&!trip&&!fly&&!veil&&!A.goal&&t-rested>3400){const q=stops().find(q=>q.s>s+.05);if(q){A.go(q.s,false,1.5);A.stepped?.(q)}else A.auto=false}
   if(phone()&&!held&&looked&&t-looked>1000){ty*=1-k(2.2);tp*=1-k(2.2)}
   nod(dt);
   hx+=(px-hx)*k(5);hy+=(py-hy)*k(5);ly+=(ty-ly)*k(6);lp+=(tp-lp)*k(6);
   if(fly&&fly.p&&A.goal){fly.t+=dt/fly.d;const u=clamp(fly.t);s=fly.p.at(sm(0,.8,u));blend(mid,from,stand(s,here),ease(clamp(u/.35)));before(A.goal,aim);blend(now,mid,aim,ease(clamp((u-.42)/.58)));if(u>=1){fly=null;s=A.goal.s}}
   else{A.goal?before(A.goal,aim):stand(s,aim);if(fly){fly.t+=dt/fly.d;const u=clamp(fly.t);blend(now,from,aim,ease(u));if(u>=1)fly=null}else copy(now,aim)}
   cam.position.copy(now.p);cam.quaternion.copy(now.q);cam.fov=Math.atan(now.f)*360/Math.PI;cam.updateProjectionMatrix();const m=cam.projectionMatrix.elements;m[8]=-now.x;m[9]=-now.y;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
   return!!(fly||trip||veil||chase||A.auto)||Math.abs(s-s0)>1e-4||Math.abs(hx-X)+Math.abs(hy-Y)>2e-4||Math.abs(ly+lp-L)>1e-4||oy!==0||op!==0}};
 // quick wishes add up: each one counts from where the one before it leads. Several stops at once are walked only when they are near
 const step=k=>{if(!open()){pend+=k;return true}const b=veil?veil.to:trip?trip.b:chase?want:s,l=stops(),q=k>0?l.find(q=>q.s>b+.02):l.findLast(q=>q.s<b-.02);/* a hand still pressing when the last stop is reached does not fall out of the walk */if(!q)return!!(trip||veil)||now0()-rested<500;
  if(veil){veil.to=q.s;veil.free=false;veil.then=null;veil.done=veil.held=0;A.put(q.s)}else A.go(q.s,false,1,Math.abs(q.i-way().near1(s).i)>1?5.5:9);A.stepped?.(q);return true};
 addEventListener('touchstart',()=>{A.finger=true;touch=now0();let0=scrollY;thrown=false;if(scrollY<=edge()+2)caught=false},{passive:true});for(const e of['touchend','touchcancel'])addEventListener(e,v=>{if(!v.touches.length){A.finger=false;/* a tap throws nothing: a link to the pages below is free */thrown=let0<edge()-30&&scrollY-let0>20;touch=now0();moved=Math.max(moved,now0()-60)}},{passive:true});
 return A}
