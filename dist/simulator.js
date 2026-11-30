import {clamp, evToFactor, flashExposure, ambientExposure, beamFactor, hexToLinear} from './light-math.js';
import {createSurface, isShadowed, hairReflectance, backdropReflectance, MATERIAL} from './mannequin.js';

// Simplified clay and hair surfaces, with real geometric occlusion. Hair has a
// rough reflective lobe and low-amplitude strand variation, not fibre optics.
const MATERIALS = [[.46,.35,.27],[.20,.145,.11],[.29,.18,.15],null,null,[.22,.25,.28]];
const jobs = new WeakMap();
const normalize = a => { const d = Math.hypot(...a) || 1; return a.map(v => v/d); };
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function prepareLights(lights=[],denseAreaSamples=false) {
  return lights.filter(l=>l.on!==false).map(l=>{
    const target=l.target||[0,0,1.25];
    const direction=normalize([target[0]-l.x,target[1]-l.y,target[2]-l.z]);
    const u=normalize(cross(direction,Math.abs(direction[2])>.95?[0,1,0]:[0,0,1]));
    const v=cross(direction,u);
    const radius=l.modifier==='softbox'?Math.max(.03,Number(l.size)||.65)/2:.018;
    const offsets=[[0,0]];
    if(l.modifier==='softbox') for(let i=0;i<(denseAreaSamples?12:6);i++){
      const a=denseAreaSamples?i*2.3999632297:(i+.35)*Math.PI/3;
      const r=denseAreaSamples?radius*Math.sqrt((i+.5)/12):radius*.78;
      offsets.push([Math.cos(a)*r,Math.sin(a)*r]);
    }
    return {...l,direction,samples:offsets.map(([a,b])=>[l.x+a*u[0]+b*v[0],l.y+a*u[1]+b*v[1],l.z+a*u[2]+b*v[2]]),
      color:hexToLinear(l.gel),strength:evToFactor(l.ev),beam:Number(l.beam)||({snoot:14,grid:40,bare:70}[l.modifier]||140)};
  });
}
const displayChannel = value => {
  const mapped=Math.max(0,value)/(1+Math.max(0,value));
  return Math.round(255*(mapped<=.0031308?12.92*mapped:1.055*mapped**(1/2.4)-.055));
};

function prepareFrame(state,width,height){
  return {state,width,height,model:createSurface(width,height,state.subject,state.view),lights:prepareLights(state.lights,state.view==='body'),
    exposure:flashExposure(state.camera),ambient:clamp(Number(state.ambient)||0,0,3)*ambientExposure(state.camera)};
}
function shadeRow(frame,row,data){
  const {state,width:w,height:h,model,lights,exposure,ambient}=frame;
  for(let px=0;px<w;px++){
    const index=row*w+px,k=index*8,out=index*4,p=model.pixels,object=model.objects[index];
    const x=p[k],y=p[k+1],z=p[k+2],nx=p[k+3],ny=p[k+4],nz=p[k+5],hair=p[k+6]===MATERIAL.HAIR;
    const material=object<0?backdropReflectance(state.background,state.backdrop,x,z):hair?hairReflectance(state.subject?.hairTone,x,y,z,model.shapes[object]):MATERIALS[p[k+6]];
    let rr=ambient,gg=ambient,bb=ambient,sr=0,sg=0,sb=0;
    for(const l of lights){
      let diffuse=0,specular=0;
      for(const pos of l.samples){
        let dx=pos[0]-x,dy=pos[1]-y,dz=pos[2]-z;
        const distance=Math.max(.001,Math.hypot(dx,dy,dz)),dist2=Math.max(.0064,distance*distance);
        dx/=distance;dy/=distance;dz/=distance;
        const incidence=nx*dx+ny*dy+nz*dz;if(incidence<=0)continue;
        const cosine=-(dx*l.direction[0]+dy*l.direction[1]+dz*l.direction[2]);
        const beam=beamFactor(cosine,l.beam,l.modifier,Boolean(l.grid));if(beam<.0001)continue;
        if(isShadowed(model.shapes,x+nx*.002,y+ny*.002,z+nz*.002,dx,dy,dz,distance,object))continue;
        const value=l.strength*beam/dist2/l.samples.length;
        diffuse+=value*incidence;
        if(object>=0){
          const hd=Math.max(.00001,Math.hypot(dx,dy-1,dz)),hn=Math.max(0,(nx*dx+ny*(dy-1)+nz*dz)/hd);
          const cloth=p[k+6]===MATERIAL.CLOTH;
          specular+=value*hn**(hair?20:cloth?12:28)*(hair?.075:cloth?.012:.055);
        }
      }
      rr+=diffuse*l.color[0]*exposure*2.2;gg+=diffuse*l.color[1]*exposure*2.2;bb+=diffuse*l.color[2]*exposure*2.2;
      sr+=specular*l.color[0]*exposure;sg+=specular*l.color[1]*exposure;sb+=specular*l.color[2]*exposure;
    }
    // Neither the material nor its texture adds illumination.
    const vignette=1-.16*((px/w-.5)**2+(row/h-.5)**2);
    data[out]=displayChannel((rr*material[0]+sr)*vignette);
    data[out+1]=displayChannel((gg*material[1]+sg)*vignette);
    data[out+2]=displayChannel((bb*material[2]+sb)*vignette);data[out+3]=255;
  }
}

/** Bounded, deterministic CPU helper for renderer verification. No DOM needed. */
export function renderPortraitPixels(state,{width=96,height=120}={}){
  const w=Math.round(clamp(width,8,256)),h=Math.round(clamp(height,8,320));
  const frame=prepareFrame(state,w,h),data=new Uint8ClampedArray(w*h*4);
  for(let row=0;row<h;row++)shadeRow(frame,row,data);
  return {data,width:w,height:h,materials:frame.model.materials};
}

/** Coalesces repeated calls; resolves {cancelled, milliseconds, width, height}. */
export function renderPortrait(canvas,state) {
  const prior=jobs.get(canvas);if(prior)prior.cancelled=true;
  const job={cancelled:false};jobs.set(canvas,job);
  return new Promise(resolve=>{
    const schedule=typeof requestAnimationFrame==='function'?requestAnimationFrame:fn=>setTimeout(fn,0);
    schedule(()=>{
      if(job.cancelled){resolve({cancelled:true});return;}
      const started=performance.now(),rect=canvas.getBoundingClientRect();
      const cssWidth=rect.width||432,cssHeight=rect.height||540,aspect=cssWidth/cssHeight;
      const h=Math.max(1,Math.min(270,Math.round(640/aspect))),w=Math.max(1,Math.round(h*aspect)),frame=prepareFrame(state,w,h);
      const off=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
      off.width=w;off.height=h;const ctx=off.getContext('2d'),image=ctx.createImageData(w,h),data=image.data;
      let row=0;
      function chunk(){
        if(job.cancelled){resolve({cancelled:true});return;}
        const end=Math.min(h,row+10);
        for(;row<end;row++)shadeRow(frame,row,data);
        if(row<h){setTimeout(chunk,0);return;}
        ctx.putImageData(image,0,0);
        const dpr=Math.min(2,globalThis.devicePixelRatio||1);
        const width=Math.max(1,Math.round(cssWidth*dpr));
        const height=Math.max(1,Math.round(cssHeight*dpr));
        if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
        const visible=canvas.getContext('2d');visible.imageSmoothingEnabled=true;visible.imageSmoothingQuality='high';
        visible.drawImage(off,0,0,width,height);
        canvas.setAttribute('aria-label','Illustrative '+(state.view==='detail'?'hair detail':state.view==='body'?'body study':'portrait')+' exposure, '+(state.subject?.form==='feminine'?'female':'male')+' mannequin. '+frame.lights.map(l=>l.name||l.unit||l.id).join(', ')+'. Relative model, not a calibrated prediction.');
        resolve({cancelled:false,milliseconds:performance.now()-started,width:w,height:h});
      }
      chunk();
    });
  });
}

export const LIGHT_COLORS={A:'#c5f17b',B:'#77cbd8',C:'#f4b27a',D:'#c2a4fa'};
