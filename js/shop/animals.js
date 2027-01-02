// The animals, alive behind their glass: each is one cut picture standing (or lying) where its enclosure has its ground or its perch, with a soft shadow.
// It is seen from outside, as in the shop, and never opened while one walks. What lives in it is small: a breath, a turn of the head, a tail, a blink. Its colours are its own and are not touched.
import * as T from '../expo/three.js?v=6ecd1f48';import {clamp} from './plan.js?v=4ccd8088';
export const LOOP=6; // seconds: everything repeats after them without a seam (the phone's films are cut from it, tools/tour-film.mjs)
const R=Math.PI/180,VS=/* glsl */`varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
 /* j: up to three joints, pivot x y, reach, angle; n: how each of them moves; e: two eyes, x y half-width half-height. All in shares of the picture, y from below */
 FS=/* glsl */`varying vec2 u; uniform sampler2D t; uniform float uT,uP,uK,uR,uIn,uS,uF; uniform vec4 uJ[3],uE[2]; uniform vec3 uB;
#define W 1.0471975512
float wave(float p){ float a=uT*W+p; return .62*sin(a)+.38*sin(a*2.+p*1.7); }
void main(){ vec2 p=u; p.y*=uR; vec2 q=p; /* its weight goes from one side to the other: nothing at the feet, a little at the head */ q.x+=uS*wave(uP+.9)*max(0.,u.y-uF)*uR;
 /* the breath: the flank widens and sinks again, twice in a turn */ { vec2 d=q-vec2(uB.x,uB.y*uR); float r=uB.z,k=1.-smoothstep(0.,1.,length(d)/r); q-=d*k*uK*(.5+.5*sin(uT*W*2.+uP)); }
 for(int i=0;i<3;i++){ vec4 j=uJ[i]; if(j.z<=0.)continue; vec2 c=vec2(j.x,j.y*uR),d=q-c; float k=1.-smoothstep(.35,1.,length(d)/j.z),a=-1.55*j.w*k*wave(uP+float(i)*2.1); q=c+mat2(cos(a),sin(a),-sin(a),cos(a))*d; }
 vec2 v=vec2(q.x,q.y/uR); 
 /* a blink: the fur above the eye comes down over it */ float s=fract(uT/6.+uP*.31),b=smoothstep(.0,.012,s)*(1.-smoothstep(.026,.044,s));
 if(b>0.)for(int i=0;i<2;i++){ vec4 e=uE[i]; if(e.z<=0.)continue; vec2 d=(v-e.xy)/e.zw; float l=dot(d,d); if(l<1.){ float lid=sqrt(1.-d.x*d.x); if(d.y>lid*(1.-2.*b))v.y=e.y+e.w*(lid+.25+.5*(lid-d.y)*.5); } }
 if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)discard; vec4 c=texture2D(t,v,-.6); if(c.a<.004)discard; gl_FragColor=c*uIn; }`,
 SF=/* glsl */`varying vec2 u; uniform float uK; void main(){ vec2 p=(u-.5)*2.; gl_FragColor=vec4(0.,0.,0.,uK*pow(max(0.,1.-dot(p,p)),1.5)); }`,
 LF=/* glsl */`varying vec2 u; uniform sampler2D t; uniform float uK; void main(){ gl_FragColor=vec4(0.,0.,0.,(textureLod(t,u,3.5).a+textureLod(t,u,4.5).a)*.5*uK); }`;
export function animals(P,all,pics,{phone,calm}={}){const g=new T.Group,L=[],clock={value:0};let hold=null;
 const mat=(fs,U)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),
  four=(l,n)=>Array.from({length:n},(_,i)=>new T.Vector4(...(l?.[i]||[0,0,0,0])));
 (all||[]).forEach((a,i)=>{const st=P.byId[a.sta];if(!st)return;const h=new T.Group;h.position.set(...a.pos);h.visible=false;g.add(h);L.push({a,st,h,i,url:`x/shop/an/${a.src}.webp`,on:null})});
 const build=(q,t)=>{const{a,h}=q,r=t.userData.h/t.userData.w,w=a.w,H=w*r,U={t:{value:t},uT:clock,uP:{value:a.p??q.i*1.9},uK:{value:a.breath??.022},uR:{value:r},uIn:{value:0},uS:{value:a.sway??(a.flat?0:.022)},uF:{value:a.foot||0},uJ:{value:four(a.j,3)},uE:{value:four(a.e,2)},uB:{value:new T.Vector3(...(a.b||[.5,.45,.42]))}};q.U=U;q.H=H;
  q.body=new T.Mesh(new T.PlaneGeometry(w,H),mat(FS,U));q.body.renderOrder=3;q.tilt=new T.Group;q.tilt.add(q.body);h.add(q.tilt);
  const s=q.sh=a.flat?new T.Mesh(new T.PlaneGeometry(w*1.03,H*1.03),mat(LF,{t:{value:t},uK:{value:.5}})):new T.Mesh(new T.PlaneGeometry(w*(a.sw??1.04),a.sd??Math.min(.42,w*.4)),mat(SF,{uK:{value:a.shade??.5}}));s.rotation.x=-Math.PI/2;s.renderOrder=2;s.position.set(a.flat?.01:0,.006,a.flat?.01:.01);if(a.shade!==0)h.add(s);
  /* foot: how high in its picture it stands; what hangs below a perch hangs below it */q.body.position.y=a.flat?0:H/2-H*(a.foot||0);if(a.flip)q.body.scale.x=-1};
 return{group:g,list:L,clock,/* everything that is in sight from a part of the shop is there, or will not come */ready:z=>L.every(q=>q.st.zone!==z||q.on||pics.failed(q.url)),
  /* the films are drawn at times of their own */set at(v){hold=v},
  frame(cam,zone,seen,dt){let mv=false,alive=false;const c=cam.position;if(hold!=null)clock.value=hold;else if(!calm)clock.value=(clock.value+dt)%(LOOP*60);
   for(const q of L){const{a,h,st}=q,d=c.distanceTo(h.position);if(!q.on){if(st.zone===zone||st.zone===zone+1){const t=pics.get(q.url,{rank:1+d*.1,alpha:true,keep:true});if(t){build(q,t);q.on=t;mv=true}}if(!q.on)continue}
    const v=seen[st.zone]&&d<(phone?15:24);if(h.visible!==v){h.visible=v;mv=true}if(!v)continue;if(q.U.uIn.value<1){q.U.uIn.value=Math.min(1,q.U.uIn.value+dt*3);mv=true}
    /* it turns with the visitor a little way, so that nobody sees how thin it is */
    const y0=(a.yaw??90)*R,to=Math.atan2(c.x-h.position.x,c.z-h.position.z),e=Math.atan2(Math.sin(to-y0),Math.cos(to-y0)),y=y0+clamp(e,-1.15,1.15)*.82;if(Math.abs(h.rotation.y-y)>1e-4)h.rotation.y=y;
    /* one that was photographed from above lies, and is raised at its back as far as it has to be */
    if(a.flat){const e=Math.atan2(c.y-h.position.y,Math.hypot(c.x-h.position.x,c.z-h.position.z)),x=-Math.PI/2+clamp((a.rise??.7)-e,0,.62);q.tilt.rotation.x=x;q.tilt.position.y=.012+Math.sin(Math.PI/2+x)*q.H/2}
    if(d<9)alive=true}
   return mv?2:alive&&!calm&&hold==null?1:0}}}
