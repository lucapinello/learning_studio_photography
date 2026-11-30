// Analytic demonstration geometry, not an anatomical scan or a hair-fibre model.
// Hair is made of clipped, overlapping volumes. It participates in the same
// intersections and shadow rays as the clay bust; no rim is painted into it.
import {hexToLinear} from './light-math.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

export const MATERIAL={CLAY:0,EYE:1,LIP:2,BACKGROUND:3,HAIR:4};
export const HAIR_TONES={
  dark:[.014,.010,.008],
  chestnut:[.056,.026,.014],
  light:[.25,.16,.075]
};

function ellipsoid(x,y,z,rx,ry,rz,material=0,angle=0,kind='bust'){
  return {x,y,z,ix:1/(rx*rx),iy:1/(ry*ry),iz:1/(rz*rz),material,
    cos:Math.cos(angle),sin:Math.sin(angle),kind};
}
export function createMannequin(subject={}){
  subject=subject||{};
  const shapes=[
    ellipsoid(0,.055,.70,.35,.16,.26),
    ellipsoid(0,.023,1.015,.059,.064,.127),
    ellipsoid(0,.005,1.24,.148,.145,.205),
    ellipsoid(-.15,.005,1.23,.027,.034,.057),
    ellipsoid(.15,.005,1.23,.027,.034,.057),
    ellipsoid(0,-.145,1.247,.026,.046,.072),
    ellipsoid(0,-.18,1.206,.032,.041,.027),
    ellipsoid(-.057,-.126,1.282,.032,.009,.008,1),
    ellipsoid(.057,-.126,1.282,.032,.009,.008,1),
    ellipsoid(0,-.132,1.147,.047,.016,.009,2),
  ];
  if(subject.hair!=='none') shapes.push(
    ellipsoid(-.009,.024,1.274,.165,.162,.205,4,-.055,'hair'),
    ellipsoid(-.143,.025,1.285,.029,.105,.119,4,-.045,'hair'),
    ellipsoid(.145,.035,1.285,.026,.10,.105,4,.04,'hair')
  );
  return shapes;
}
export function hairline(x,y){
  const back=smooth(-.105,.12,y),temple=smooth(.075,.147,Math.abs(x));
  const sweptFront=.023*Math.exp(-(((x+.058)/.074)**2))*(1-back);
  return 1.365-.098*temple-.145*back-sweptFront;
}
export function intersectShape(s,ox,oy,oz,dx,dy,dz,max=Infinity){
  const wx=ox-s.x,wy=oy-s.y,wz=oz-s.z;
  const x=s.cos*wx+s.sin*wz,z=-s.sin*wx+s.cos*wz;
  const vx=s.cos*dx+s.sin*dz,vz=-s.sin*dx+s.cos*dz;
  const a=vx*vx*s.ix+dy*dy*s.iy+vz*vz*s.iz;
  const b=x*vx*s.ix+wy*dy*s.iy+z*vz*s.iz;
  const c=x*x*s.ix+wy*wy*s.iy+z*z*s.iz-1;
  const discriminant=b*b-a*c;if(discriminant<0)return Infinity;
  const root=Math.sqrt(discriminant),near=(-b-root)/a,far=(-b+root)/a;
  for(const t of [near,far]){
    if(t<=.001||t>=max)continue;
    if(s.kind==='hair'&&oz+t*dz<hairline(ox+t*dx,oy+t*dy))continue;
    return t;
  }
  return Infinity;
}
export function surfaceNormal(s,x,y,z){
  const wx=x-s.x,wz=z-s.z,lx=s.cos*wx+s.sin*wz,lz=-s.sin*wx+s.cos*wz;
  let nx=s.cos*lx*s.ix-s.sin*lz*s.iz,ny=(y-s.y)*s.iy,nz=s.sin*lx*s.ix+s.cos*lz*s.iz;
  if(s.material===MATERIAL.HAIR){
    // Small bump variation changes reflected light, never adds light itself.
    const strand=Math.sin((x-.025*Math.sin((z-1.32)*12))*235+y*65);
    nx+=strand*.18;nz+=strand*.03;
  }
  const n=Math.hypot(nx,ny,nz)||1;return [nx/n,ny/n,nz/n];
}
export function isShadowed(shapes,x,y,z,dx,dy,dz,distance,own){
  for(let j=0;j<shapes.length;j++)if(j!==own&&intersectShape(shapes[j],x,y,z,dx,dy,dz,distance-.003)<distance-.003)return true;
  return false;
}
export function hairReflectance(tone,x,y,z){
  const base=HAIR_TONES[tone]||HAIR_TONES.chestnut;
  const phase=(x-.025*Math.sin((z-1.32)*12))*235+y*65;
  const strand=.96+.04*Math.sin(phase)+.018*Math.sin(phase*2.1+z*18);
  return base.map(v=>v*strand);
}

function hash(x,z){return Math.sin(x*127.1+z*311.7)*43758.5453%1;}
function noise(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(0,1,x-ix),fz=smooth(0,1,z-iz);
  const a=hash(ix,iz),b=hash(ix+1,iz),c=hash(ix,iz+1),d=hash(ix+1,iz+1);
  return (a+(b-a)*fx)*(1-fz)+(c+(d-c)*fx)*fz;
}
export function backdropReflectance(background=.13,backdrop={},x=0,z=0){
  backdrop=backdrop||{};
  const value=Number(background);
  const base=typeof background==='string'?hexToLinear(background):Array(3).fill(clamp(Number.isFinite(value)?value:.13));
  const tint=hexToLinear(backdrop.tint||'#ffffff');let texture=1;
  if(backdrop.style==='canvas')texture=.96+.035*Math.sin(x*710)+.035*Math.sin(z*730)+.025*noise(x*16,z*16);
  if(backdrop.style==='plaster')texture=.94+.10*noise(x*9,z*9)+.045*noise(x*47,z*47);
  return base.map((v,i)=>clamp(v*tint[i]*texture));
}

const cache=new Map();
export function createSurface(width,height,subject={},view='portrait'){
  subject=subject||{};
  const hair=subject.hair==='none'?'none':'sculpted';
  const key=[width,height,hair,view].join(':');if(cache.has(key))return cache.get(key);
  const shapes=createMannequin(subject),pixels=new Float32Array(width*height*8),objects=new Int8Array(width*height),materials=new Uint8Array(width*height);
  const spanZ=view==='detail'?.565:.90,top=view==='detail'?1.55:1.565,spanX=spanZ*width/height;
  for(let py=0;py<height;py++)for(let px=0;px<width;px++){
    const index=py*width+px,k=index*8,x=((px+.5)/width-.5)*spanX,z=top-(py+.5)/height*spanZ;
    let nearest=Infinity,object=-1;
    for(let j=0;j<shapes.length;j++){
      const t=intersectShape(shapes[j],x,-5,z,0,1,0,nearest);if(t<nearest){nearest=t;object=j;}
    }
    pixels[k]=x;pixels[k+2]=z;objects[index]=object;
    if(object>=0){
      const s=shapes[object],y=-5+nearest,n=surfaceNormal(s,x,y,z);
      pixels[k+1]=y;pixels[k+3]=n[0];pixels[k+4]=n[1];pixels[k+5]=n[2];pixels[k+6]=s.material;materials[index]=s.material;
    }else{
      pixels[k+1]=1.8;pixels[k+4]=-1;pixels[k+6]=MATERIAL.BACKGROUND;materials[index]=MATERIAL.BACKGROUND;
    }
  }
  const result={width,height,pixels,objects,materials,shapes};cache.set(key,result);
  if(cache.size>6)cache.delete(cache.keys().next().value);return result;
}
