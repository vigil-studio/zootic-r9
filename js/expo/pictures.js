// Pictures on their way to the graphics card: the nearest first, four at a time, one upload per frame, and the ones left behind given back.
import * as T from './three.js?v=6ecd1f48';
export function pictures(gl,root,max){
 const all=new Map,wait=[],ready=[];let busy=0,clock=0;const aniso=Math.min(8,gl.capabilities.getMaxAnisotropy());
 const next=()=>{while(busy<4&&wait.length){wait.sort((a,b)=>a.rank-b.rank);const e=wait.shift();if(e.dead)continue;busy++;e.state='load';
  e.abort=new AbortController();const timer=setTimeout(()=>e.abort.abort(),20000);fetch(root+e.url,{signal:e.abort.signal}).then(r=>r.ok?r.blob():Promise.reject(Error(r.status+' '+e.url))).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:e.alpha?'premultiply':'none',colorSpaceConversion:'none'}))/* a small screen: a surface of a thousand points or more is kept in half its size, a quarter of the memory */.then(b=>e.half&&b.width>=1024?createImageBitmap(b,{resizeWidth:b.width>>1,resizeHeight:b.height>>1,resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(s=>{b.close();return s}):b).then(b=>{if(e.dead)return b.close();e.bmp=b;ready.push(e)}).catch(x=>{if(e.dead)return;e.state='gone';e.tries=(e.tries||0)+1;e.again=performance.now()+[2,5,15,30,60][Math.min(4,e.tries-1)]*1e3;console.warn('expo:',x.message);e.fail?.()}).finally(()=>{clearTimeout(timer);busy--;next()})}};
 // a picture that failed is asked for again after a while, and at once when the connection is back
 const back=()=>{for(const e of all.values())if(e.state==='gone'){e.again=0;e.tries=0}};addEventListener('online',back);
 return{
  // rank: distance; the smallest number is fetched first
  get(url,{rank=0,mips=true,alpha=false,repeat=false,keep=false,data=false,half=false}={}){let e=all.get(url);if(!e){e={url,rank,alpha,keep,mips,repeat,data,half,state:'wait'};all.set(url,e);wait.push(e);next()}else if(e.state==='gone'&&performance.now()>e.again){e.state='wait';e.rank=rank;wait.push(e);next()}e.rank=rank;e.used=clock;return e.state==='on'?e.tex:null},
  has:url=>all.get(url)?.state==='on',failed:url=>all.get(url)?.state==='gone',
  tick(){clock++;const e=ready.sort((a,b)=>a.rank-b.rank).shift();if(!e)return false;if(e.dead){e.bmp.close();return true}
   const t=new T.Texture(e.bmp);t.flipY=false;t.premultiplyAlpha=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=e.mips;t.minFilter=e.mips?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=e.mips?aniso:1;if(e.repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
   t.userData={w:e.bmp.width,h:e.bmp.height};t.needsUpdate=true;gl.initTexture(t);e.size=e.bmp.width*e.bmp.height*4*(e.mips?1.33:1);e.bmp.close();e.bmp=null;e.tex=t;e.state='on';e.used=clock;return true},
  // what has not been looked at for a while goes when the shelf is full
  limit(v){max=v},
  trim(){let sum=0;const l=[...all.values()].filter(e=>e.state==='on');for(const e of l)sum+=e.size;for(const e of l.filter(e=>!e.keep&&clock-e.used>(sum>max?4:30)).sort((a,b)=>a.used-b.used)){if(sum<max*.86&&clock-e.used<600)break;e.tex.dispose();e.dead=1;all.delete(e.url);sum-=e.size;}
   for(const e of all.values())if(e.state==='wait'&&clock-e.used>240){e.dead=1;all.delete(e.url)}},
  drop(url){const e=all.get(url);if(e?.tex){e.tex.dispose();e.dead=1;all.delete(url)}},
  dispose(){removeEventListener('online',back);for(const e of all.values()){e.dead=true;e.abort?.abort();e.bmp?.close();e.tex?.dispose()}all.clear();wait.length=0;ready.length=0},
  get bytes(){let s=0;for(const e of all.values())s+=e.size||0;return s},get pending(){return busy+wait.length+ready.length}}}
