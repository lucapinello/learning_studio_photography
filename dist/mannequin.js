import {poseDrop,isSeated,seatOffset,seatedLimbs,poseFacing,templeArm,mannequinHeadPitch,schematicLeanOffset,rightShoulderLift,shoulderContourRise} from './pose-directions.js?v=0.7.63';
// Analytic demonstration geometry, not an anatomical scan or a hair-fibre model.
// Hair is made of clipped, overlapping volumes. It participates in the same
// intersections and shadow rays as the clay bust; no rim is painted into it.
import {hexToLinear} from './light-math.js';
import {makeCameraRay} from './camera.js?v=0.7.63';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

export const MATERIAL={CLAY:0,EYE:1,LIP:2,BACKGROUND:3,HAIR:4,CLOTH:5,WALL:6,FLOOR:7,WINDOW:8,IRIS:9};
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
const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const mtv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const mm=(a,b)=>Array.from({length:9},(_,i)=>a[Math.floor(i/3)*3]*b[i%3]+a[Math.floor(i/3)*3+1]*b[i%3+3]+a[Math.floor(i/3)*3+2]*b[i%3+6]);
function inverse(m){
  const [a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=c*h-b*i,C=b*f-c*e,D=f*g-d*i,E=a*i-c*g,F=c*d-a*f,G=d*h-e*g,H=b*g-a*h,I=a*e-b*d,det=a*A+b*D+c*G;
  return [A,B,C,D,E,F,G,H,I].map(v=>v/det);
}
function transformed(s,m,offset){
  const scale=Math.max(Math.hypot(m[0],m[3],m[6]),Math.hypot(m[1],m[4],m[7]),Math.hypot(m[2],m[5],m[8]));
  if(s.transform){const old=s.transform;s.transform={m:mm(m,old.m),offset:mv(m,old.offset).map((v,i)=>v+offset[i]),scaleBound:scale*(old.scaleBound||1)};}
  else s.transform={m,offset,scaleBound:scale};s.transform.inverse=inverse(s.transform.m);return s;
}
function scaleShape(s,factors,pivot){const m=[factors[0],0,0,0,factors[1],0,0,0,factors[2]];return transformed(s,m,pivot.map((v,i)=>v*(1-factors[i])));}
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
  if(s.shoulderLift) z-=shoulderContourRise(x,z,s.shoulderWidth,s.shoulderLift);
  let a=s.segments.at(-1);for(let i=0;i<s.segments.length;i++)if(z<=s.segments[i].end){a=s.segments[i];break;}
  const t=clamp((z-a.z)*a.inv),cx=a.c[0],cr=a.c[1],cc=a.c[2];
  const rx=Math.max(.001,((cx[0]*t+cx[1])*t+cx[2])*t+cx[3]);
  const ry=Math.max(.001,((cr[0]*t+cr[1])*t+cr[2])*t+cr[3]);
  const cy=((cc[0]*t+cc[1])*t+cc[2])*t+cc[3];
  return (x/rx)**2+((y-cy)/ry)**2-1;
}
function setBound(s){
  const center=s.kind==='profile'?[0,(s.minY+s.maxY)/2,(s.minZ+s.maxZ)/2]:[s.x,s.y,s.z];
  let radius=s.kind==='profile'?Math.hypot(s.maxX,(s.maxY-s.minY)/2,(s.maxZ-s.minZ)/2):Math.max(1/Math.sqrt(s.ix),1/Math.sqrt(s.iy),1/Math.sqrt(s.iz));
  if(s.transform){const t=s.transform,m=t.m;radius*=t.scaleBound;s.bound={center:mv(m,center).map((v,i)=>v+t.offset[i]),radius};}
  else s.bound={center,radius};return s;
}
function intersectProfile(s,ox,oy,oz,dx,dy,dz,max){
  if(Math.abs(dz)<1e-8&&(!s.shoulderLift||Math.abs(dx)<1e-9)){
    if(oz<s.minZ||oz>s.maxZ)return Infinity;
    const height=s.shoulderLift?oz-shoulderContourRise(ox,oz,s.shoulderWidth,s.shoulderLift):oz;
    const [rx,ry,cy]=profileValues(s,height),iy=1/(ry*ry),ix=1/(rx*rx),yy=oy-cy;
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
  const seated=isSeated(pose),drop=poseDrop(pose);
  const leaning=pose==='forward-lean';
  const posedRows=leaning?bodyRows.map(([z,width,depth,y])=>{
    const [,forward,drop]=schematicLeanOffset(.985+(z-.985)*.663);
    return [z+drop/.663,width,depth,y+forward];
  }):seated?bodyRows.map(([z,width,depth,y])=>{
    const shift=seatedLimbs(pose,0).shoulder;
    const factor=Math.max(0,Math.min(1,(z-.54)/.36));
    return [z+shift[2]*factor,width,depth,y+shift[1]*factor];
  }):bodyRows;
  const torso=profile(seated?[[.43,.21,.13,.03],...posedRows.slice(3)]:posedRows,MATERIAL.CLOTH);torso.selfShadow=true;
  const body=[torso];
  const shoulder=feminine?.275:.32,arm=feminine?.052:.065;
  const lift=rightShoulderLift(pose,subject.form)/.663;
  if(lift){torso.shoulderLift=lift;torso.shoulderWidth=shoulder;}
  for(const side of [-1,1]){
    let a=[side*shoulder,.035,.90],b=[side*(shoulder+.035),-.005,.57],c=[side*(shoulder+.015),-.04,.18],tip=[side*(shoulder+.005),-.055,.065];
    if(seated){
      const parts=seatedLimbs(pose,side);
      a=a.map((v,i)=>v+parts.shoulder[i]);
      [b,c,tip]=parts.arm;
      const [hip,knee,ankle]=parts.leg;
      body.push(limb(hip,knee,.09,.11),limb(knee,ankle,.065,.075));
    }
    if(pose==='hand-hip'&&side===1){b=[.49,-.025,.64];c=[.25,-.14,.45];tip=[.23,-.15,.40];}
    if(pose==='hair-tuck'&&side===-1)[b,c,tip]=templeArm;
    if(pose==='hand-chin'&&side===1){b=[.28,-.04,.70];c=[.07,-.16,1.14];tip=[.04,-.18,1.18];}
    if(pose==='arms-crossed'){
      b=[side*(shoulder+.01),side===-1?-.04:-.075,side===-1?.59:.565];
      c=[-side*.125,side===-1?-.20:-.255,side===-1?.72:.675];tip=[-side*.20,c[1],c[2]+.012];
    }
    if(leaning){
      const [,forward,drop]=schematicLeanOffset(.985+(.90-.985)*.663);
      for(const joint of [a,b,c,tip]){joint[1]+=forward;joint[2]+=drop/.663;}
    }
    const armParts=[limb(a,b,arm,arm*.95),limb(b,c,arm*.83,arm*.8),limb(c,tip,.034,.032,MATERIAL.CLAY)];
    if(lift && side===-1)for(const part of armParts)part.transform.offset[2]+=lift;
    body.push(...armParts);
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
    ellipsoid(-.057,-.124,1.282,.032,.015,.013,1),
    ellipsoid(.057,-.124,1.282,.032,.015,.013,1),
    ellipsoid(-.057,-.139,1.282,.011,.0035,.011,9),
    ellipsoid(.057,-.139,1.282,.011,.0035,.011,9),
    ellipsoid(0,-.132,1.147,.047,.016,.009,2),
  ];
  if(subject.hair!=='none') head.push(
    ellipsoid(-.009,.024,1.274,.165,.162,.205,4,-.055,'hair'),
    ellipsoid(-.143,.025,1.285,.029,.105,.119,4,-.045,'hair'),
    ellipsoid(.145,.035,1.285,.026,.10,.105,4,.04,'hair')
  );
  const {bodyYaw,headYaw}=poseFacing(pose);
  // A partial clothed study figure ending at the upper thighs, above the room
  // floor. The face keeps its familiar eye height while its proportions improve.
  body.forEach(s=>scaleShape(s,[1,1,.663],[0,0,.985]));
  head.forEach((s,i)=>{if(i!==0)scaleShape(s,[.72,.72,.72],[0,0,1.25]);});
  if(pose==='head-tilt'){
    const a=.174533,c=Math.cos(a),sn=Math.sin(a),m=[c,0,sn,0,1,0,-sn,0,c],pivot=[0,0,1.08],offset=mv(m,pivot).map((v,i)=>pivot[i]-v);
    head.forEach(s=>transformed(s,m,offset));
  }
  body.forEach(s=>poseTransform(s,bodyYaw,0,[0,0,.55],[0,0,-drop]));
  const headShift=leaning?schematicLeanOffset(1.04):pose==='chin-down'?[0,-.018,-.006]:seatOffset(pose);
  headShift[2]-=drop;
  head.forEach(s=>poseTransform(s,headYaw,mannequinHeadPitch(pose),[0,0,1.08],headShift));
  return [...body,...head].map(setBound);
}
export function hairline(x,y){
  const back=smooth(-.105,.12,y),temple=smooth(.075,.147,Math.abs(x));
  const sweptFront=.023*Math.exp(-(((x+.058)/.074)**2))*(1-back);
  return 1.365-.098*temple-.145*back-sweptFront;
}
export function intersectShape(s,ox,oy,oz,dx,dy,dz,max=Infinity){
  if(s.bound){
    const c=s.bound.center,x=ox-c[0],y=oy-c[1],z=oz-c[2],a=dx*dx+dy*dy+dz*dz,b=x*dx+y*dy+z*dz,q=x*x+y*y+z*z-s.bound.radius*s.bound.radius;
    if(q>0&&b>=0)return Infinity;const discriminant=b*b-a*q;if(discriminant<0)return Infinity;
    if((-b-Math.sqrt(discriminant))/a>=max)return Infinity;
  }
  if(s.transform){
    const {inverse:m,offset}=s.transform,x=ox-offset[0],y=oy-offset[1],z=oz-offset[2],vx=dx,vy=dy,vz=dz;
    ox=m[0]*x+m[1]*y+m[2]*z;oy=m[3]*x+m[4]*y+m[5]*z;oz=m[6]*x+m[7]*y+m[8]*z;
    dx=m[0]*vx+m[1]*vy+m[2]*vz;dy=m[3]*vx+m[4]*vy+m[5]*vz;dz=m[6]*vx+m[7]*vy+m[8]*vz;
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
  if(s.transform){const t=s.transform;[x,y,z]=mv(t.inverse,[x-t.offset[0],y-t.offset[1],z-t.offset[2]]);}
  let nx,ny,nz;
  if(s.shoulderLift&&x<-.08&&z>.68){
    // Differentiate the deformed surface, so the raised slope takes light at its new angle.
    const h=.0001;
    nx=profileField(s,x+h,y,z)-profileField(s,x-h,y,z);
    ny=profileField(s,x,y+h,z)-profileField(s,x,y-h,z);
    nz=profileField(s,x,y,z+h)-profileField(s,x,y,z-h);
  }else if(s.kind==='profile'){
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
  const n=Math.hypot(nx,ny,nz)||1,normal=[nx/n,ny/n,nz/n];return s.transform?unit(mtv(s.transform.inverse,normal)):normal;
}
export function isShadowed(shapes,x,y,z,dx,dy,dz,distance,own){
  for(let j=0;j<shapes.length;j++)if((j!==own||(shapes[j].selfShadow&&z>.38&&z<.72))&&intersectShape(shapes[j],x,y,z,dx,dy,dz,distance-.003)<distance-.003)return true;
  return false;
}
export function hairReflectance(tone,x,y,z,shape){
  if(shape?.transform){const t=shape.transform;[x,y,z]=mv(t.inverse,[x-t.offset[0],y-t.offset[1],z-t.offset[2]]);}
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
function roomHit(origin,direction,room,windows){
  const rear=room.backdropY,front=rear-room.depth,half=room.width/2;
  const planes=[['back',1,rear,[0,-1,0]],['front',1,front,[0,1,0]],['left',0,-half,[1,0,0]],['right',0,half,[-1,0,0]],['floor',2,0,[0,0,1]],['ceiling',2,room.height,[0,0,-1]]];
  let best=null;
  for(const [wall,axis,value,normal] of planes){
    if(Math.abs(direction[axis])<1e-8)continue;
    const t=(value-origin[axis])/direction[axis];if(t<=.001||best&&t>=best.t)continue;
    const p=origin.map((v,i)=>v+t*direction[i]);
    if(p[0]<-half-.001||p[0]>half+.001||p[1]<front-.001||p[1]>rear+.001||p[2]<-.001||p[2]>room.height+.001)continue;
    let window=-1;
    for(let i=0;i<windows.length;i++){
      const w=windows[i];if(!w.enabled||w.wall!==wall)continue;
      const delta=p.map((v,k)=>v-w.center[k]);
      if(Math.abs(dot(delta,w.tangent))<=w.width/2&&Math.abs(dot(delta,w.bitangent))<=w.height/2){window=i;break;}
    }
    best={t,p,normal,window,material:window>=0?MATERIAL.WINDOW:wall==='back'?MATERIAL.BACKGROUND:wall==='floor'?MATERIAL.FLOOR:MATERIAL.WALL};
  }
  return best;
}
export function roomOccludes(origin,direction,distance,room,windows=[]){
  const hit=roomHit(origin,direction,room,windows);
  return Boolean(hit&&hit.t<distance-.01&&hit.window<0);
}
export function createSurface(width,height,subject={},view='portrait',camera=null,room=null,windows=[]){
  subject=subject||{};
  const hair=subject.hair==='none'?'none':'sculpted';
  const key=JSON.stringify([width,height,hair,subject.form||'masculine',subject.pose||'neutral',view,camera&&[camera.position,camera.target,camera.focalLength],room,windows.map(w=>[w.wall,w.enabled,w.center,w.width,w.height])]);if(cache.has(key))return cache.get(key);
  const shapes=createMannequin(subject),pixels=new Float32Array(width*height*8),objects=new Int8Array(width*height),materials=new Uint8Array(width*height),windowHits=new Int8Array(width*height).fill(-1);
  const spanZ=view==='detail'?.565:view==='body'?1.80:.90,top=view==='detail'?1.55:1.565,spanX=spanZ*width/height;
  for(let py=0;py<height;py++)for(let px=0;px<width;px++){
    const index=py*width+px,k=index*8,x=((px+.5)/width-.5)*spanX,z=top-(py+.5)/height*spanZ;
    const ray=camera?makeCameraRay(camera,(px+.5)/width,(py+.5)/height,width/height):{origin:[x,-5,z],direction:[0,1,0]};
    const wall=room?roomHit(ray.origin,ray.direction,room,windows):null;
    let nearest=Infinity,object=-1;
    if(wall)nearest=wall.t;
    for(let j=0;j<shapes.length;j++){
      const t=intersectShape(shapes[j],...ray.origin,...ray.direction,nearest);if(t<nearest){nearest=t;object=j;}
    }
    objects[index]=object;
    if(object>=0){
      const s=shapes[object],p=ray.origin.map((v,i)=>v+nearest*ray.direction[i]),n=surfaceNormal(s,...p);
      pixels[k]=p[0];pixels[k+1]=p[1];pixels[k+2]=p[2];pixels[k+3]=n[0];pixels[k+4]=n[1];pixels[k+5]=n[2];pixels[k+6]=s.material;materials[index]=s.material;
    }else if(wall){
      pixels[k]=wall.p[0];pixels[k+1]=wall.p[1];pixels[k+2]=wall.p[2];pixels[k+3]=wall.normal[0];pixels[k+4]=wall.normal[1];pixels[k+5]=wall.normal[2];pixels[k+6]=wall.material;materials[index]=wall.material;windowHits[index]=wall.window;
    }else{
      const t=(1.8-ray.origin[1])/ray.direction[1],p=t>0?ray.origin.map((v,i)=>v+t*ray.direction[i]):[x,1.8,z];
      pixels[k]=p[0];pixels[k+1]=p[1];pixels[k+2]=p[2];pixels[k+4]=-1;pixels[k+6]=MATERIAL.BACKGROUND;materials[index]=MATERIAL.BACKGROUND;
    }
  }
  const result={width,height,pixels,objects,materials,shapes,windowHits};cache.set(key,result);
  if(cache.size>6)cache.delete(cache.keys().next().value);return result;
}
