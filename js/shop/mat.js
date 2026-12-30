// What a surface looks like: its colour times the baked light, and a mirror as strong as the material allows. Written in screen values, with the curve the rooms are judged with (Khronos neutral).
import * as T from '../expo/three.js?v=6ecd1f48';import {V} from './plan.js?v=32167352';
export const ENV=/* glsl */`
uniform vec3 uLo,uHi; uniform float uNight;
// what the glass, the steel and the floor mirror: inside, a pale ceiling with long lamps over concrete walls; outside, a street at night with a few lit windows
vec3 around(vec3 p,vec3 r){ r+=vec3(1e-5); vec3 o=vec3(0.);
 if(uNight>.5&&cameraPosition.z>0.){ float u=clamp(r.y*.5+.5,0.,1.); vec3 c=mix(vec3(.10,.095,.09),vec3(.035,.05,.085),smoothstep(.42,.62,u)); vec2 g=vec2(atan(r.x,r.z)*5.,r.y*9.); vec2 q=abs(fract(g)-.5); float lit=step(.55,fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5))*smoothstep(.36,.30,max(q.x,q.y))*step(0.,r.y)*step(r.y,.42)*step(0.,r.z); o=c+lit*vec3(.42,.33,.20); }
 else{ vec3 a=(mix(uLo,uHi,step(0.,r))-p)/r; float t=max(min(a.x,min(a.y,a.z)),0.); vec3 q=p+r*t;
 if(t==a.y&&r.y>0.){ float x=abs(fract(q.x/2.1+.23)-.5)*2.1,z=abs(fract(q.z/2.7)-.5)*2.7; float l=smoothstep(.07,.045,x)*smoothstep(1.02,.98,z); o=mix(vec3(.50,.485,.455),vec3(1.,.985,.94),l); }
 else if(t==a.y) o=vec3(.55,.54,.51);
 else{ float y=clamp(q.y/uHi.y,0.,1.); o=mix(vec3(.36,.355,.34),vec3(.50,.49,.465),smoothstep(0.,.7,y)); } }
 return o; }`;
const TONE=/* glsl */`vec3 neutral(vec3 c){ const float a=.8-.04,d=.15; float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p>=a){ float e=1.-a,n=1.-e*e/(p+e-a); c*=n/p; float g=1.-1./(d*(p-n)+1.); c=mix(c,vec3(n),g); } return c; }`;
// the houses of the long wall before which the visitor stands are a little brighter than those beside them: uF = from z, to z, how much
export const FOCUS=/* glsl */`uniform vec4 uF; float focus(vec3 p){ if(p.x>-6.12&&p.z>-19.19||uF.z<=0.)return 1.; /* the corner house stands beside the first column */ float k=smoothstep(uF.x-.03,uF.x+.03,p.z)*(1.-smoothstep(uF.y-.03,uF.y+.03,p.z)); return 1.+uF.z*mix(-.36,.16,k); }`;
const F0=new T.Vector4(0,0,0,0);export const focus={value:F0};
export const VS=/* glsl */`attribute vec2 uv2; varying vec3 vP,vN; varying vec2 vA,vB; void main(){ vP=position; vN=normal; vA=uv; vB=uv2; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const FS=/* glsl */`varying vec3 vP,vN; varying vec2 vA,vB; uniform sampler2D tMap,tRough,tLight,tMirror; uniform vec3 uCol; uniform float uRough,uMetal,uS,uCut,uLift; uniform vec2 uRes; ${ENV} ${TONE} ${FOCUS}
void main(){ vec4 m=vec4(1.);
#ifdef MAP
 m=texture2D(tMap,vA);
#endif
#ifdef CUT
 m.a=clamp((m.a-uCut)/max(fwidth(m.a),1e-4)+.5,0.,1.); if(m.a<.02)discard;
#endif
#ifdef WIRE
 m.a=clamp(m.a*1.15,0.,1.); if(m.a<.04)discard; // a mesh far away is a thin veil, it does not vanish
#endif
 vec3 alb=pow(m.rgb,vec3(2.2))*uCol;
#ifdef UNLIT
 vec3 c=alb;
#else
 vec3 E=pow(texture2D(tLight,vB).rgb,vec3(2.2))*uS,n=normalize(vN),v=normalize(vP-cameraPosition); if(dot(n,v)>0.)n=-n;
 E+=vec3(.150,.142,.125)*uLift*exp(-dot(E,vec3(.3333))*9.); // the depth of a shelf is shade, never a black hole
 float r=uRough;
#ifdef ROUGH
 r*=texture2D(tRough,vA).g;
#endif
 float cs=clamp(-dot(v,n),0.,1.),f0=mix(.04,1.,uMetal),F=f0+(max(1.-r,f0)-f0)*pow(1.-cs,5.); vec3 e;
#ifdef FLOOR
 vec2 s=gl_FragCoord.xy/uRes; e=textureLod(tMirror,s,1.+r*4.).rgb*.6+textureLod(tMirror,s+vec2(0.,-.004),2.+r*5.).rgb*.4; e=pow(e,vec3(2.2)); F=min(F*1.9+.015,.6); alb*=1.-F*.8;
#else
 e=mix(around(vP,reflect(v,n)),vec3(.47),smoothstep(.35,.8,r)); /* what is rough mirrors no lines */ e=pow(e,vec3(2.2))*mix(1.,clamp(dot(E,vec3(.33))*1.3,mix(.15,.6,uMetal),1.),.7); F*=mix(mix(1.,.45,r),2.1,uMetal);
#endif
 vec3 c=alb*E*(1.-uMetal)+mix(vec3(1.),alb,uMetal)*e*F; c*=focus(vP);
#endif
 gl_FragColor=vec4(pow(neutral(max(c,0.)),vec3(1./2.2)),m.a); }`;
// a pane: clear in front, a faint picture of the room at the edges of the look. Never milky
const GF=/* glsl */`varying vec3 vP,vN; uniform float uShine; ${ENV}
void main(){ vec3 n=normalize(vN),v=normalize(vP-cameraPosition); if(dot(n,v)>0.)n=-n; float F=min(.035+.965*pow(1.-clamp(-dot(v,n),0.,1.),5.),.46); vec3 e=around(vP,reflect(v,n)); float k=F*uShine; gl_FragColor=vec4(e*k+vec3(.0,.003,.002),k*.72+.012); }`;
const GV=/* glsl */`varying vec3 vP,vN; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*p; }`;
export const env=(z,i)=>({uLo:{value:V(z.x[0],0,Math.min(...z.z))},uHi:{value:V(z.x[1],z.h,Math.max(...z.z))},uNight:{value:i?0:1},uF:focus});
export const glass=E=>new T.ShaderMaterial({vertexShader:GV,fragmentShader:GF,uniforms:{...E,uNight:{value:1},uShine:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
