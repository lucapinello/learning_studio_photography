import {clamp, evToFactor, flashExposure, ambientExposure, beamFactor, hexToLinear} from './light-math.js';

// A deliberately simplified clay mannequin: intersecting ellipsoids supply
// actual normals and cast shadows. No claim of measured flash calibration.
const SHAPES = [
  [0, .07, .61, .34, .17, .39, 0],
  [0, .025, .98, .063, .066, .16, 0],
  [0, .005, 1.24, .148, .145, .205, 0],
  [-.15, .005, 1.23, .029, .036, .06, 0],
  [.15, .005, 1.23, .029, .036, .06, 0],
  [0, -.145, 1.247, .026, .046, .072, 0],
  [0, -.18, 1.206, .032, .041, .027, 0],
  [-.057, -.126, 1.282, .032, .009, .008, 1],
  [.057, -.126, 1.282, .032, .009, .008, 1],
  [0, -.132, 1.147, .047, .016, .009, 2],
].map(s => ({x:s[0],y:s[1],z:s[2],ix:1/(s[3]*s[3]),iy:1/(s[4]*s[4]),iz:1/(s[5]*s[5]),material:s[6]}));
const MATERIALS = [[.46,.35,.27],[.20,.145,.11],[.29,.18,.15]];
const jobs = new WeakMap();
let surfaceCache;
const normalize = a => { const d = Math.hypot(...a) || 1; return a.map(v => v/d); };
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function intersect(s, ox,oy,oz, dx,dy,dz, max = Infinity) {
  const x=ox-s.x,y=oy-s.y,z=oz-s.z;
  const a=dx*dx*s.ix+dy*dy*s.iy+dz*dz*s.iz;
  const b=x*dx*s.ix+y*dy*s.iy+z*dz*s.iz;
  const c=x*x*s.ix+y*y*s.iy+z*z*s.iz-1;
  const d=b*b-a*c;
  if (d<0) return Infinity;
  const root=Math.sqrt(d), near=(-b-root)/a, far=(-b+root)/a;
  const t=near>.001?near:far>.001?far:Infinity;
  return t<max?t:Infinity;
}
function shadowed(x,y,z,dx,dy,dz,distance,own) {
  for(let j=0;j<SHAPES.length;j++) {
    if(j===own) continue;
    if(intersect(SHAPES[j],x,y,z,dx,dy,dz,distance-.003)<distance-.003) return true;
  }
  return false;
}
function surface(width,height) {
  if(surfaceCache?.width===width && surfaceCache.height===height) return surfaceCache;
  const pixels = new Float32Array(width*height*8);
  const objects = new Int8Array(width*height);
  // Equal world units per pixel in both directions preserve the mannequin's
  // proportions, even in the wide home-page preview.
  const spanZ=1.4,spanX=spanZ*width/height;
  for(let py=0;py<height;py++) for(let px=0;px<width;px++) {
    const index=py*width+px,k=index*8;
    const x=((px+.5)/width-.5)*spanX,z=1.71-(py+.5)/height*spanZ;
    let nearest=Infinity,object=-1;
    for(let j=0;j<SHAPES.length;j++) {
      const t=intersect(SHAPES[j],x,-5,z,0,1,0,nearest);
      if(t<nearest){nearest=t;object=j;}
    }
    pixels[k]=x;pixels[k+2]=z;objects[index]=object;
    if(object>=0){
      const s=SHAPES[object],y=-5+nearest;
      const nx=(x-s.x)*s.ix,ny=(y-s.y)*s.iy,nz=(z-s.z)*s.iz,d=Math.hypot(nx,ny,nz);
      pixels[k+1]=y;pixels[k+3]=nx/d;pixels[k+4]=ny/d;pixels[k+5]=nz/d;
      pixels[k+6]=s.material;
    } else {
      pixels[k+1]=1.8;pixels[k+3]=0;pixels[k+4]=-1;pixels[k+5]=0;pixels[k+6]=3;
    }
  }
  surfaceCache={width,height,pixels,objects};return surfaceCache;
}
function prepareLights(lights=[]) {
  return lights.filter(l=>l.on!==false).map(l=>{
    const target=l.target||[0,0,1.25];
    const direction=normalize([target[0]-l.x,target[1]-l.y,target[2]-l.z]);
    const u=normalize(cross(direction,Math.abs(direction[2])>.95?[0,1,0]:[0,0,1]));
    const v=cross(direction,u);
    const radius=l.modifier==='softbox'?Math.max(.03,Number(l.size)||.65)/2:.018;
    const offsets=[[0,0]];
    if(l.modifier==='softbox') for(let i=0;i<6;i++){
      const a=(i+.35)*Math.PI/3;offsets.push([Math.cos(a)*radius*.78,Math.sin(a)*radius*.78]);
    }
    return {...l,direction,samples:offsets.map(([a,b])=>[l.x+a*u[0]+b*v[0],l.y+a*u[1]+b*v[1],l.z+a*u[2]+b*v[2]]),
      color:hexToLinear(l.gel),strength:evToFactor(l.ev),beam:Number(l.beam)||({snoot:14,grid:40,bare:70}[l.modifier]||140)};
  });
}
const displayChannel = value => {
  const mapped=Math.max(0,value)/(1+Math.max(0,value));
  return Math.round(255*(mapped<=.0031308?12.92*mapped:1.055*mapped**(1/2.4)-.055));
};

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
      const h=Math.max(1,Math.min(270,Math.round(640/aspect))),w=Math.max(1,Math.round(h*aspect)),model=surface(w,h);
      const lights=prepareLights(state.lights),exposure=flashExposure(state.camera),ambientExp=ambientExposure(state.camera);
      const ambient=clamp(Number(state.ambient)||0,0,3)*ambientExp;
      const background=Number(state.background);
      const bg=typeof state.background==='string'?hexToLinear(state.background):Array(3).fill(clamp(Number.isFinite(background)?background:.13,0,1));
      const off=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
      off.width=w;off.height=h;const ctx=off.getContext('2d'),image=ctx.createImageData(w,h),data=image.data;
      let row=0;
      function chunk(){
        if(job.cancelled){resolve({cancelled:true});return;}
        const end=Math.min(h,row+10);
        for(;row<end;row++) for(let px=0;px<w;px++) {
          const index=row*w+px,k=index*8,out=index*4,p=model.pixels,object=model.objects[index];
          const x=p[k],y=p[k+1],z=p[k+2],nx=p[k+3],ny=p[k+4],nz=p[k+5];
          const material=object<0?bg:MATERIALS[p[k+6]];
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
              if(shadowed(x+nx*.002,y+ny*.002,z+nz*.002,dx,dy,dz,distance,object))continue;
              const value=l.strength*beam/dist2/l.samples.length;
              diffuse+=value*incidence;
              if(object>=0){
                const hd=Math.hypot(dx,dy-1,dz),hn=Math.max(0,(nx*dx+ny*(dy-1)+nz*dz)/hd);
                specular+=value*hn**28*.055;
              }
            }
            rr+=diffuse*l.color[0]*exposure*2.2;gg+=diffuse*l.color[1]*exposure*2.2;bb+=diffuse*l.color[2]*exposure*2.2;
            sr+=specular*l.color[0]*exposure;sg+=specular*l.color[1]*exposure;sb+=specular*l.color[2]*exposure;
          }
          // No automatic exposure: a bright/black preview is useful feedback.
          const vignette=1-.16*((px/w-.5)**2+(row/h-.5)**2);
          data[out]=displayChannel((rr*material[0]+sr)*vignette);
          data[out+1]=displayChannel((gg*material[1]+sg)*vignette);
          data[out+2]=displayChannel((bb*material[2]+sb)*vignette);data[out+3]=255;
        }
        if(row<h){setTimeout(chunk,0);return;}
        ctx.putImageData(image,0,0);
        const dpr=Math.min(2,globalThis.devicePixelRatio||1);
        const width=Math.max(1,Math.round(cssWidth*dpr));
        const height=Math.max(1,Math.round(cssHeight*dpr));
        if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
        const visible=canvas.getContext('2d');visible.imageSmoothingEnabled=true;visible.imageSmoothingQuality='high';
        visible.drawImage(off,0,0,width,height);
        canvas.setAttribute('aria-label','Illustrative portrait exposure. '+lights.map(l=>l.name||l.unit||l.id).join(', ')+'. Relative model, not a calibrated prediction.');
        resolve({cancelled:false,milliseconds:performance.now()-started,width:w,height:h});
      }
      chunk();
    });
  });
}

export const LIGHT_COLORS={A:'#c5f17b',B:'#77cbd8',C:'#f4b27a',D:'#c2a4fa'};
const PALETTE=Object.values(LIGHT_COLORS);

/** Interactive overhead plan. All positions remain owned by the caller. */
export function attachPlan(canvas,{getState,getSelected,onSelect=()=>{},onMove=()=>{}}){
  let mapping,drag=null;
  function redraw(){
    const state=getState(),rect=canvas.getBoundingClientRect(),w=Math.max(280,rect.width||500),h=Math.max(260,rect.height||350),dpr=Math.min(2,globalThis.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d');c.scale(dpr,dpr);
    const scale=Math.min((w-64)/5.4,(h-64)/4.8),ox=w/2,oy=28+2.15*scale;
    const point=(x,y)=>[ox+x*scale,oy-y*scale];mapping={scale,ox,oy,w,h,point};
    c.fillStyle='#101722';c.fillRect(0,0,w,h);
    c.strokeStyle='#263344';c.lineWidth=1;
    for(let x=-2.5;x<=2.5;x+=.5){c.beginPath();c.moveTo(...point(x,-2.4));c.lineTo(...point(x,2));c.stroke();}
    for(let y=-2;y<=2;y+=.5){c.beginPath();c.moveTo(...point(-2.5,y));c.lineTo(...point(2.5,y));c.stroke();}
    c.strokeStyle='#8491a4';c.lineWidth=3;c.beginPath();c.moveTo(...point(-2,1.8));c.lineTo(...point(2,1.8));c.stroke();
    c.font='13px system-ui, sans-serif';c.fillStyle='#aeb9c8';c.textAlign='center';c.fillText('BACKDROP',ox,point(0,1.8)[1]-10);
    for(const [i,l] of state.lights.entries()){
      const [lx,ly]=point(l.x,l.y),target=l.target||[0,0,1.25],[tx,ty]=point(target[0],target[1]);
      const color=l.gel&&l.gel.toLowerCase()!=='#ffffff'?l.gel:LIGHT_COLORS[String(l.id).toUpperCase()]||PALETTE[i%PALETTE.length];
      c.globalAlpha=l.on!==false?1:.28;
      const angle=Math.atan2(ty-ly,tx-lx);
      const defaultBeam={snoot:14,grid:40,bare:70,softbox:140}[l.modifier]||70;
      const cone=(l.modifier==='softbox'&&!l.grid?90:clamp(Number(l.beam)||defaultBeam,4,180)/2)*Math.PI/180;
      const len=Math.min(Math.hypot(tx-lx,ty-ly),scale*2.6);
      c.beginPath();c.moveTo(lx,ly);c.arc(lx,ly,len,angle-cone,angle+cone);c.closePath();c.fillStyle=color+'12';c.fill();
      c.setLineDash([4,5]);c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(lx,ly);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);
      if(l.id===getSelected()){c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.arc(lx,ly,22,0,Math.PI*2);c.stroke();}
      c.fillStyle=color;c.beginPath();c.arc(lx,ly,15,0,Math.PI*2);c.fill();
      c.fillStyle='#101722';c.font='600 13px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(l.id).toUpperCase(),lx,ly);
      c.globalAlpha=1;c.textBaseline='alphabetic';
    }
    const [sx,sy]=point(0,0);c.fillStyle='#d1c0ad';c.beginPath();c.ellipse(sx,sy,10,12,0,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(sx-3,sy+9);c.lineTo(sx,sy+16);c.lineTo(sx+3,sy+9);c.fill();
    const [cx,cy]=point(0,-2.25);c.fillStyle='#aeb9c8';c.fillRect(cx-12,cy-8,24,16);c.fillRect(cx-5,cy-13,10,5);
    c.font='12px system-ui, sans-serif';c.fillText('CAMERA',cx,cy+25);
    c.textAlign='left';c.fillStyle='#8d9aab';c.fillText('0.5 m grid',12,h-12);
    canvas.setAttribute('aria-label','Overhead studio plan. Drag a light to move it; the position sliders provide the same controls. '+state.lights.map(l=>`${l.id} at x ${l.x.toFixed(1)} metres, depth ${l.y.toFixed(1)} metres`).join('. '));
  }
  const eventPoint=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  function down(e){
    if(!mapping)return;const p=eventPoint(e);
    const nearest=getState().lights.map(l=>({l,d:Math.hypot(mapping.point(l.x,l.y)[0]-p.x,mapping.point(l.x,l.y)[1]-p.y)})).sort((a,b)=>a.d-b.d)[0];
    if(nearest?.d<27){drag=nearest.l.id;onSelect(drag);canvas.setPointerCapture?.(e.pointerId);e.preventDefault();redraw();}
  }
  function move(e){if(drag===null||!mapping)return;const p=eventPoint(e);onMove(drag,{x:Math.round(clamp((p.x-mapping.ox)/mapping.scale,-2.5,2.5)*100)/100,y:Math.round(clamp((mapping.oy-p.y)/mapping.scale,-2.4,1.65)*100)/100});redraw();}
  function up(){drag=null;}
  canvas.style.touchAction='none';canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(redraw):null;observer?.observe(canvas);redraw();
  return{redraw,destroy(){observer?.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);}};
}
