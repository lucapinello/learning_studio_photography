// Analytic demonstration geometry, not an anatomical scan or a hair-fibre model.
// Hair is made of clipped, overlapping volumes. It participates in the same
// intersections and shadow rays as the clay bust; no rim is painted into it.
import {hexToLinear} from './light-math.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

export const MATERIAL={CLAY:0,EYE:1,LIP:2,BACKGROUND:3,HAIR:4,CLOTH:5};
export const HAIR_TONES={
  dark:[.014,.010,.008],
  chestnut:[.056,.026,.014],
  light:[.25,.16,.075]
};

function ellipsoid(x,y,z,rx,ry,rz,material=0,angle=0,kind='bust'){
  return {x,y,z,ix:1/(rx*rx),iy:1/(ry*ry),iz:1/(rz*rz),material,
    cos:Math.cos(angle),sin:Math.sin(angle),kind};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);};
const mv=(m,v)=>[dot(m.slice(0,3),v),dot(m.slice(3,6),v),dot(m.slice(6,9),v)];
const mtv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const mm=(a,b)=>Array.from({length:9},(_,i)=>a[Math.floor(i/3)*3]*b[i%3]+a[Math.floor(i/3)*3+1]*b[i%3+3]+a[Math.floor(i/3)*3+2]*b[i%3+6]);
function transformed(s,m,offset){
  if(s.transform){const old=s.transform;s.transform={m:mm(m,old.m),offset:mv(m,old.offset).map((v,i)=>v+offset[i])};}
  else s.transform={m,offset};return s;
}
function poseTransform(s,yaw=0,pitch=0,pivot=[0,0,0],shift=[0,0,0]){
  if(!yaw&&!pitch&&!shift.some(Boolean))return s;
  const c=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const m=mm([c,-sn,0,sn,c,0,0,0,1],[1,0,0,0,cp,-sp,0,sp,cp]);
  return transformed(s,m,mv(m,pivot).map((v,i)=>pivot[i]+shift[i]-v));
}
function limb(a,b,width,depth,material=MATERIAL.CLOTH){
  const d=unit(b.map((v,i)=>v-a[i])),u=unit(cross([0,1,0],d)),v=cross(d,u),length=Math.hypot(...b.map((v,i)=>v-a[i]));
  return transformed(ellipsoid(0,0,0,width,depth,length/2+width*.35,material),[u[0],v[0],d[0],u[1],v[1],d[1],u[2],v[2],d[2]],a.map((v,i)=>(v+b[i])/2));
}
function profile(rows,material){
  const slopes=rows.map((r,i)=>{const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];return [1,2,3].map(j=>(b[j]-a[j])/(b[0]-a[0]));});
  const segments=rows.slice(0,-1).map((a,i)=>{const b=rows[i+1],h=b[0]-a[0];return {z:a[0],end:b[0],inv:1/h,c:[1,2,3].map((j,k)=>{const p=a[j],q=b[j],m=slopes[i][k]*h,n=slopes[i+1][k]*h;return [2*p-2*q+m+n,-3*p+3*q-2*m-n,m,p];})};});
  return {kind:'profile',material,segments,minZ:rows[0][0],maxZ:rows.at(-1)[0],maxX:Math.max(...rows.map(r=>r[1]))*1.07,minY:Math.min(...rows.map(r=>r[3]-r[2]))-.025,maxY:Math.max(...rows.map(r=>r[3]+r[2]))+.025};
}
function profileValues(s,z){
  const a=s.segments.find(v=>z<=v.end)||s.segments.at(-1),t=clamp((z-a.z)*a.inv);
  const vals=a.c.map(c=>((c[0]*t+c[1])*t+c[2])*t+c[3]);
  const derivatives=a.c.map(c=>(3*c[0]*t*t+2*c[1]*t+c[2])*a.inv);
  return [Math.max(.001,vals[0]),Math.max(.001,vals[1]),vals[2],...derivatives];
}
function profileField(s,x,y,z){
  let a=s.segments.at(-1);for(let i=0;i<s.segments.length;i++)if(z<=s.segments[i].end){a=s.segments[i];break;}
  const t=clamp((z-a.z)*a.inv),cx=a.c[0],cr=a.c[1],cc=a.c[2];
  const rx=Math.max(.001,((cx[0]*t+cx[1])*t+cx[2])*t+cx[3]);
  const ry=Math.max(.001,((cr[0]*t+cr[1])*t+cr[2])*t+cr[3]);
  const cy=((cc[0]*t+cc[1])*t+cc[2])*t+cc[3];
  return (x/rx)**2+((y-cy)/ry)**2-1;
}
function intersectProfile(s,ox,oy,oz,dx,dy,dz,max){
  if(Math.abs(dz)<1e-8){
    if(oz<s.minZ||oz>s.maxZ)return Infinity;
    const [rx,ry,cy]=profileValues(s,oz),iy=1/(ry*ry),ix=1/(rx*rx),yy=oy-cy;
    const a=dx*dx*ix+dy*dy*iy,b=ox*dx*ix+yy*dy*iy,c=ox*ox*ix+yy*yy*iy-1,d=b*b-a*c;
    if(d<0)return Infinity;const root=Math.sqrt(d),near=(-b-root)/a,far=(-b+root)/a;
    const t=near>.001?near:far>.001?far:Infinity;return t<max?t:Infinity;
  }
  let near=.001,far=max;
  const mins=[-s.maxX,s.minY,s.minZ],maxs=[s.maxX,s.maxY,s.maxZ],origin=[ox,oy,oz],dir=[dx,dy,dz];
  for(let i=0;i<3;i++){
    if(Math.abs(dir[i])<1e-9){if(origin[i]<mins[i]||origin[i]>maxs[i])return Infinity;continue;}
    let a=(mins[i]-origin[i])/dir[i],b=(maxs[i]-origin[i])/dir[i];if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);if(far<=near)return Infinity;
  }
  let last=near,lastF=profileField(s,ox+dx*near,oy+dy*near,oz+dz*near);
  if(lastF<=0)return near;
  for(let i=1;i<=12;i++){
    const t=near+(far-near)*i/12,f=profileField(s,ox+dx*t,oy+dy*t,oz+dz*t);
    if(f<=0){let a=last,b=t;for(let j=0;j<9;j++){const mid=(a+b)/2;if(profileField(s,ox+dx*mid,oy+dy*mid,oz+dz*mid)>0)a=mid;else b=mid;}return (a+b)/2;}
    last=t;lastF=f;
  }
  return Infinity;
}
export function createMannequin(subject={}){
  subject=subject||{};
  const feminine=subject.form==='feminine',pose=subject.pose||'neutral';
  const bodyRows=feminine?
    [[.12,.17,.14,.04],[.25,.285,.175,.055],[.38,.255,.16,.05],[.54,.185,.11,.045],[.68,.21,.12,.03],[.80,.26,.16,.015],[.90,.285,.13,.05],[.95,.19,.10,.03],[.985,.055,.06,.023]]:
    [[.12,.16,.14,.04],[.25,.245,.155,.045],[.38,.24,.15,.05],[.54,.225,.14,.055],[.68,.26,.15,.05],[.82,.31,.16,.05],[.90,.335,.155,.05],[.95,.22,.13,.03],[.985,.06,.065,.023]];
  const torso=profile(bodyRows,MATERIAL.CLOTH);torso.selfShadow=true;
  const body=[torso];
  const shoulder=feminine?.275:.32,arm=feminine?.052:.065;
  for(const side of [-1,1]){
    let a=[side*shoulder,.035,.90],b=[side*(shoulder+.035),-.005,.57],c=[side*(shoulder+.015),-.04,.18],tip=[side*(shoulder+.005),-.055,.065];
    if(pose==='hand-hip'&&side===1){b=[.49,-.025,.64];c=[.25,-.14,.45];tip=[.23,-.15,.40];}
    if(pose==='arms-crossed'){
      b=[side*(shoulder+.01),side===-1?-.04:-.075,side===-1?.59:.565];
      c=[-side*.125,side===-1?-.20:-.255,side===-1?.72:.675];tip=[-side*.20,c[1],c[2]+.012];
    }
    body.push(limb(a,b,arm,arm*.95),limb(b,c,arm*.83,arm*.8),limb(c,tip,.034,.032,MATERIAL.CLAY));
    body.push(ellipsoid(side*(feminine?.137:.12),.05,-.13,feminine?.123:.112,.14,.34,MATERIAL.CLOTH));
  }
  const widths=feminine?[.003,.056,.085,.112,.145,.145,.131,.102,.003]:[.003,.070,.110,.127,.143,.147,.137,.105,.003];
  const levels=[1.045,1.06,1.095,1.14,1.22,1.29,1.36,1.41,1.445],depths=[.003,.070,.100,.125,.143,.140,.130,.085,.003];
  const head=[
    ellipsoid(0,.023,1.015,.059,.064,.127),
    profile(levels.map((z,i)=>[z,widths[i],depths[i],.005]),MATERIAL.CLAY),
    ellipsoid(-.15,.005,1.23,.027,.034,.057),
    ellipsoid(.15,.005,1.23,.027,.034,.057),
    ellipsoid(0,feminine?-.142:-.145,1.247,feminine?.024:.026,feminine?.040:.046,.072),
    ellipsoid(0,feminine?-.175:-.18,1.206,.032,feminine?.037:.041,.027),
    ellipsoid(-.057,-.126,1.282,.032,.009,.008,1),
    ellipsoid(.057,-.126,1.282,.032,.009,.008,1),
    ellipsoid(0,-.132,1.147,.047,.016,.009,2),
  ];
  if(subject.hair!=='none') head.push(
    ellipsoid(-.009,.024,1.274,.165,.162,.205,4,-.055,'hair'),
    ellipsoid(-.143,.025,1.285,.029,.105,.119,4,-.045,'hair'),
    ellipsoid(.145,.035,1.285,.026,.10,.105,4,.04,'hair')
  );
  const bodyYaw=pose==='three-quarter'?.4363:0,headYaw=pose==='three-quarter'?.2618:0;
  body.forEach(s=>poseTransform(s,bodyYaw,0,[0,0,.55]));
  head.forEach(s=>poseTransform(s,headYaw,pose==='chin-down'?.09:0,[0,0,1.08],pose==='chin-down'?[0,-.018,-.006]:[0,0,0]));
  return [...body,...head];
}
export function hairline(x,y){
  const back=smooth(-.105,.12,y),temple=smooth(.075,.147,Math.abs(x));
  const sweptFront=.023*Math.exp(-(((x+.058)/.074)**2))*(1-back);
  return 1.365-.098*temple-.145*back-sweptFront;
}
export function intersectShape(s,ox,oy,oz,dx,dy,dz,max=Infinity){
  if(s.transform){
    const {m,offset}=s.transform,origin=mtv(m,[ox-offset[0],oy-offset[1],oz-offset[2]]),direction=mtv(m,[dx,dy,dz]);
    [ox,oy,oz]=origin;[dx,dy,dz]=direction;
  }
  if(s.kind==='profile')return intersectProfile(s,ox,oy,oz,dx,dy,dz,max);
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
  if(s.transform){const t=s.transform;[x,y,z]=mtv(t.m,[x-t.offset[0],y-t.offset[1],z-t.offset[2]]);}
  let nx,ny,nz;
  if(s.kind==='profile'){
    const [rx,ry,cy,drx,dry,dcy]=profileValues(s,z),dy=y-cy;
    nx=2*x/(rx*rx);ny=2*dy/(ry*ry);nz=-2*x*x*drx/(rx**3)-2*dy*dcy/(ry*ry)-2*dy*dy*dry/(ry**3);
  }else{
    const wx=x-s.x,wz=z-s.z,lx=s.cos*wx+s.sin*wz,lz=-s.sin*wx+s.cos*wz;
    nx=s.cos*lx*s.ix-s.sin*lz*s.iz;ny=(y-s.y)*s.iy;nz=s.sin*lx*s.ix+s.cos*lz*s.iz;
  }
  if(s.material===MATERIAL.HAIR){
    // Small bump variation changes reflected light, never adds light itself.
    const strand=Math.sin((x-.025*Math.sin((z-1.32)*12))*235+y*65);
    nx+=strand*.18;nz+=strand*.03;
  }
  const n=Math.hypot(nx,ny,nz)||1,normal=[nx/n,ny/n,nz/n];return s.transform?mv(s.transform.m,normal):normal;
}
export function isShadowed(shapes,x,y,z,dx,dy,dz,distance,own){
  for(let j=0;j<shapes.length;j++)if((j!==own||(shapes[j].selfShadow&&z>.38&&z<.72))&&intersectShape(shapes[j],x,y,z,dx,dy,dz,distance-.003)<distance-.003)return true;
  return false;
}
export function hairReflectance(tone,x,y,z,shape){
  if(shape?.transform){const t=shape.transform;[x,y,z]=mtv(t.m,[x-t.offset[0],y-t.offset[1],z-t.offset[2]]);}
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
  const key=[width,height,hair,subject.form||'masculine',subject.pose||'neutral',view].join(':');if(cache.has(key))return cache.get(key);
  const shapes=createMannequin(subject),pixels=new Float32Array(width*height*8),objects=new Int8Array(width*height),materials=new Uint8Array(width*height);
  const spanZ=view==='detail'?.565:view==='body'?1.80:.90,top=view==='detail'?1.55:1.565,spanX=spanZ*width/height;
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
