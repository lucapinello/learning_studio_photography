import {THREE,MeshBVH,StaticGeometryGenerator} from './vendor/mesh-vendor.js';
import {getCameraPose,makeCameraRay} from './camera.js?v=0.7.63';
import {normalizeRoom,normalizeWindows,windowFrame} from './room.js';
import {clamp,evToFactor,flashExposure,ambientExposure,beamFactor,hexToLinear} from './light-math.js';
import {rectangleIrradiance} from './daylight-math.js';
import {backdropReflectance,roomOccludes} from './mannequin.js?v=0.7.64';
import {normalizeRenderSettings,softwareRenderPasses} from './render-quality.js?v=0.7.0';
import {yieldForPortraitPaint} from './mesh-bvh-worker.js?v=0.7.2';

// Direct-light software renderer for browsers without WebGL. The same rigged
// mesh and textures are used as the GPU view; indirect room bounce is omitted.
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const toThree=v=>[v[0],v[2],-v[1]],toStudio=v=>[v.x,-v.z,v.y];
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const texturePixels=new WeakMap();
// Studio coordinates are metres. Advance 1 nm along a ray after a transparent
// hit so the next query clears that face and retains skin less than 1 µm behind it.
const CONTINUATION_EPSILON=1e-9;
const DISPLAY_SCALE=2.2;
export const cpuDisplayChannel=v=>{
  const x=Math.max(0,v)/(1+Math.max(0,v));
  return Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055));
};
function prepareTexture(texture){
  if(!texture)return null;
  if(texturePixels.has(texture))return texturePixels.get(texture);
  const image=texture.image;let result=null;
  if(image?.data&&image.width&&image.height)result={data:image.data,width:image.width,height:image.height,channels:image.data.length/(image.width*image.height),scale:image.data instanceof Float32Array?1:1/255};
  else if(image&&typeof document!=='undefined'){
    try{
      const canvas=document.createElement('canvas'),w=image.width||image.naturalWidth,h=image.height||image.naturalHeight;
      const scale=Math.min(1,2048/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,canvas.width,canvas.height);
      result={data:ctx.getImageData(0,0,canvas.width,canvas.height).data,width:canvas.width,height:canvas.height,channels:4,scale:1/255};
    }catch{result=null;}
  }
  texturePixels.set(texture,result);return result;
}
function mipPixels(pixels,lod){
  if(!pixels||lod<1)return pixels;
  pixels.mips||=[pixels];const level=Math.min(10,Math.floor(lod));
  while(pixels.mips.length<=level){
    const previous=pixels.mips.at(-1);if(previous.width===1&&previous.height===1)return previous;
    const width=Math.max(1,Math.ceil(previous.width/2)),height=Math.max(1,Math.ceil(previous.height/2)),channels=previous.channels,data=new Float32Array(width*height*channels);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let c=0;c<channels;c++){
      let sum=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++)sum+=previous.data[(Math.min(previous.height-1,y*2+j)*previous.width+Math.min(previous.width-1,x*2+i))*channels+c]*previous.scale;
      data[(y*width+x)*channels+c]=sum/4;
    }
    pixels.mips.push({data,width,height,channels,scale:1});
  }
  return pixels.mips[level];
}
function sampleMap(texture,pixels,uv,lod=0){
  if(!texture||!pixels||!uv)return [1,1,1,1];
  pixels=mipPixels(pixels,lod);
  const point=new THREE.Vector2(uv.x,uv.y);texture.transformUv(point);
  const x=clamp(point.x,0,1)*(pixels.width-1),y=clamp(point.y,0,1)*(pixels.height-1),x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;
  const result=[0,0,0,0];
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const k=(Math.min(pixels.height-1,y0+j)*pixels.width+Math.min(pixels.width-1,x0+i))*pixels.channels,weight=(i?fx:1-fx)*(j?fy:1-fy);
    for(let c=0;c<4;c++)result[c]+=weight*(c<pixels.channels?pixels.data[k+c]*pixels.scale:1);
  }
  return result;
}
function prepareMaterials(materials){return materials.map(material=>({material,eye:/^portrait_eyes\b/.test(material.name),skin:/^portrait_skin\b/.test(material.name),scalpHair:/^portrait_hair(?:\.\d+)?$/.test(material.name),map:prepareTexture(material.map),alphaMap:prepareTexture(material.alphaMap),normalMap:prepareTexture(material.normalMap)}));}
function materialColor(info,uv,lod=0){
  const m=info.material,tex=sampleMap(m.map,info.map,uv,lod),color=m.color||{r:.5,g:.5,b:.5};
  const decode=m.map?.colorSpace===THREE.SRGBColorSpace;
  return [color.r,color.g,color.b].map((v,i)=>v*(decode?linear(tex[i]):tex[i]));
}
function alphaAt(info,uv,lod=0){
  const m=info.material;
  if((m.transmission||0)>.5)return 0; // Corneal glass is omitted; underlying iris remains visible.
  const tex=sampleMap(m.map,info.map,uv,lod),mask=sampleMap(m.alphaMap,info.alphaMap,uv,lod);
  return (m.opacity??1)*tex[3]*(m.alphaMap?mask[1]:1);
}
function surfaceNormal(hit,geometry,info){
  const normal=(hit.normal||hit.face.normal).clone().normalize(),m=info.material;
  if(!m.normalMap||!info.normalMap||!hit.uv)return normal;
  const p=geometry.attributes.position,uv=geometry.attributes.uv;if(!uv)return normal;
  const {a,b,c}=hit.face,pa=new THREE.Vector3().fromBufferAttribute(p,a),pb=new THREE.Vector3().fromBufferAttribute(p,b),pc=new THREE.Vector3().fromBufferAttribute(p,c);
  const ua=new THREE.Vector2().fromBufferAttribute(uv,a),ub=new THREE.Vector2().fromBufferAttribute(uv,b),uc=new THREE.Vector2().fromBufferAttribute(uv,c);
  const e1=pb.sub(pa),e2=pc.sub(pa),d1=ub.sub(ua),d2=uc.sub(ua),det=d1.x*d2.y-d1.y*d2.x;if(Math.abs(det)<1e-10)return normal;
  const tangent=e1.clone().multiplyScalar(d2.y).addScaledVector(e2,-d1.y).multiplyScalar(1/det);tangent.addScaledVector(normal,-tangent.dot(normal)).normalize();
  const bitangent=new THREE.Vector3().crossVectors(normal,tangent).multiplyScalar(det<0?-1:1),tex=sampleMap(m.normalMap,info.normalMap,hit.uv);
  return normal.multiplyScalar(tex[2]*2-1).addScaledVector(tangent,(tex[0]*2-1)*(m.normalScale?.x??1)).addScaledVector(bitangent,(tex[1]*2-1)*(m.normalScale?.y??1)).normalize();
}
function alphaFootprint(hit,geometry,info,pixelCone){
  if(!pixelCone||(!info.material.alphaTest&&!info.material.userData.coverageHair)||!info.map)return 0;
  const p=geometry.attributes.position,uv=geometry.attributes.uv,{a,b,c}=hit.face;
  const e1=[p.getX(b)-p.getX(a),p.getY(b)-p.getY(a),p.getZ(b)-p.getZ(a)],e2=[p.getX(c)-p.getX(a),p.getY(c)-p.getY(a),p.getZ(c)-p.getZ(a)];
  const aa=dot(e1,e1),bb=dot(e1,e2),cc=dot(e2,e2),det=aa*cc-bb*bb;if(det<1e-20)return 0;
  const du1=uv.getX(b)-uv.getX(a),du2=uv.getX(c)-uv.getX(a),dv1=uv.getY(b)-uv.getY(a),dv2=uv.getY(c)-uv.getY(a);
  const gu=Math.sqrt(Math.max(0,(cc*du1*du1-2*bb*du1*du2+aa*du2*du2)/det)),gv=Math.sqrt(Math.max(0,(cc*dv1*dv1-2*bb*dv1*dv2+aa*dv2*dv2)/det));
  return Math.max(0,Math.log2(Math.max(gu*info.map.width,gv*info.map.height)*pixelCone*hit.distance));
}
export function createCpuMesh(root){
  root.updateMatrixWorld(true);root.traverseVisible(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
  const generator=new StaticGeometryGenerator(root);generator.attributes=['position','normal','uv'];
  for(const mesh of generator.meshes){
    if(!mesh.geometry.attributes.normal)mesh.geometry.computeVertexNormals();
    if(!mesh.geometry.attributes.uv)mesh.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count*2),2));
  }
  const geometry=generator.generate(),materials=prepareMaterials(generator.getMaterials()),materialIndices=new Uint16Array((geometry.index?.count||geometry.attributes.position.count)/3);
  for(const group of geometry.groups)materialIndices.fill(group.materialIndex,group.start/3,(group.start+group.count)/3);
  geometry.clearGroups();
  const bvh=new MeshBVH(geometry,{indirect:true,maxLeafTris:8}),ray=new THREE.Ray(),origin=new THREE.Vector3(),direction=new THREE.Vector3();
  function hit(from,vector,max=Infinity,pixelCone=0){
    origin.set(...toThree(from));direction.set(...toThree(vector));let traveled=0;
    for(let i=0;i<24;i++){
      ray.set(origin,direction);const intersection=bvh.raycastFirst(ray,THREE.DoubleSide);if(!intersection||traveled+intersection.distance>=max)return null;
      const info=materials[materialIndices[intersection.faceIndex]]||materials[0];
      const lod=alphaFootprint(intersection,geometry,info,pixelCone),alpha=alphaAt(info,intersection.uv,lod);
      if(alpha>=(info.material.userData.coverageHair?.004:Math.max(.2,info.material.alphaTest||0))){
        intersection.distance+=traveled;intersection.info=info;intersection.lod=lod;intersection.alpha=info.material.userData.coverageHair?alpha:1;return intersection;
      }
      const step=intersection.distance+CONTINUATION_EPSILON;traveled+=step;origin.addScaledVector(direction,step);
    }
    return null;
  }
  function transmission(from,vector,max=Infinity){
    let point=from.slice(),remaining=max,amount=1;
    for(let layer=0;layer<24;layer++){
      const intersection=hit(point,vector,remaining);if(!intersection)return amount;
      amount*=1-intersection.alpha;if(amount<.005)return 0;
      const step=intersection.distance+CONTINUATION_EPSILON;remaining-=step;if(remaining<=0)return amount;
      point=point.map((v,i)=>v+vector[i]*step);
    }
    return 0;
  }
  return {geometry,materials,hit,transmission,dispose(){geometry.dispose();}};
}
function prepareLights(state,sampleCount,extraShadowSamples){
  const exp=flashExposure(state.camera);
  return (state.lights||[]).filter(l=>l.on!==false).map(l=>{
    const position=[Number.isFinite(Number(l.x))?Number(l.x):0,Number.isFinite(Number(l.y))?Number(l.y):-1,Number.isFinite(Number(l.z))?Number(l.z):1.5],direction=norm((l.target||[0,0,1.25]).map((v,i)=>v-position[i])),u=norm(cross(direction,Math.abs(direction[2])>.95?[0,1,0]:[0,0,1])),v=cross(direction,u);
    const radius=l.modifier==='softbox'?Math.max(.03,(Number.isFinite(Number(l.size))?Number(l.size):.65)/2):0;
    function diskSamples(count,rotation){
      return Array.from({length:count},(_,i)=>{
        const a=i*2.3999632297+rotation,r=radius*Math.sqrt((i+.5)/count);
        return position.map((n,j)=>n+r*(Math.cos(a)*u[j]+Math.sin(a)*v[j]));
      });
    }
    const samples=radius?diskSamples(sampleCount,0):[position];
    const baseCount=samples.length;
    if(radius&&extraShadowSamples)samples.push(...diskSamples(extraShadowSamples,Math.PI));
    // Narrow gaps between feet and stool legs can be missed by every first
    // probe. Keep a separate disk sequence for the final floor shadow.
    const floorSamples=radius&&extraShadowSamples
      ?samples.concat(diskSamples(Math.max(0,Math.min(48,112-samples.length)),Math.PI/2)):samples;
    return {...l,position,direction,radius,samples,floorSamples,baseCount,strength:evToFactor(l.ev)*exp,color:hexToLinear(l.gel),beam:clamp(Number(l.beam)||(l.modifier==='snoot'?14:70),8,175)};
  });
}
function roomIntersection(origin,direction,room,windows){
  const rear=room.backdropY,front=rear-room.depth,half=room.width/2;
  const planes=[['back',1,rear,[0,-1,0]],['front',1,front,[0,1,0]],['left',0,-half,[1,0,0]],['right',0,half,[-1,0,0]],['floor',2,0,[0,0,1]],['ceiling',2,room.height,[0,0,-1]]];let best=null;
  for(const [wall,axis,value,normal] of planes){
    if(Math.abs(direction[axis])<1e-9)continue;const distance=(value-origin[axis])/direction[axis];if(distance<=.001||best&&distance>=best.distance)continue;
    const point=origin.map((v,i)=>v+distance*direction[i]);if(point[0]<-half-.001||point[0]>half+.001||point[1]<front-.001||point[1]>rear+.001||point[2]<-.001||point[2]>room.height+.001)continue;
    const window=windows.find(w=>w.enabled&&w.wall===wall&&Math.abs(dot(point.map((n,i)=>n-w.center[i]),w.tangent))<=w.width/2&&Math.abs(dot(point.map((n,i)=>n-w.center[i]),w.bitangent))<=w.height/2);
    best={point,normal,distance,wall,window};
  }return best;
}
function areaSamples(corners,count){
  const grid=Math.max(1,Math.ceil(Math.sqrt(count))),samples=[],origin=corners[0],u=corners[1].map((v,i)=>v-origin[i]),v=corners[3].map((n,i)=>n-origin[i]);
  for(let y=0;y<grid;y++)for(let x=0;x<grid;x++)samples.push(origin.map((n,i)=>n+u[i]*(x+.5)/grid+v[i]*(y+.5)/grid));
  return samples;
}
function ceilingFill(state,room,sampleCount){
  const width=room.width-.1,height=room.depth-.1,z=room.height-.025,y=room.backdropY-room.depth/2;
  const corners=[[-width/2,y-height/2,z],[width/2,y-height/2,z],[width/2,y+height/2,z],[-width/2,y+height/2,z]];
  const samples=areaSamples(corners,sampleCount);
  return {corners,samples,normal:[0,0,-1],radiance:Math.max(0,state.ambient||0),color:[1,1,1],width,height,ceiling:true};
}
// Reflect the viewing ray through the actual emitter plane. A small angular
// transition approximates corneal roughness and the pixel footprint. This
// avoids both a fixed painted glint and a separate bright dot for each probe.
function eyeReflection(point,normal,view,source,footprint,visible){
  const cosine=dot(normal,view);
  if(cosine<=0)return 0;
  const ray=normal.map((v,i)=>2*cosine*v-view[i]);
  const axis=source.normal||source.direction,center=source.center||source.position;
  const incidence=-dot(ray,axis);
  if(incidence<=0)return 0;
  const distance=dot(axis,point.map((v,i)=>v-center[i]))/incidence;
  if(distance<=0)return 0;
  const hit=point.map((v,i)=>v+distance*ray[i]),delta=hit.map((v,i)=>v-center[i]);
  const blur=distance*(.028+Math.min(.32,footprint/.011));
  let edge,energy;
  if(source.center){
    edge=Math.min(source.width/2-Math.abs(dot(delta,source.tangent)),source.height/2-Math.abs(dot(delta,source.bitangent)));
    energy=source.radiance*Math.PI;
  }else{
    const r=source.radius||.009;
    edge=r-Math.hypot(...delta);
    const beam=beamFactor(incidence,source.beam,source.modifier,Boolean(source.grid));
    energy=source.strength*beam/(r*r+blur*blur);
  }
  if(edge<=-blur||!energy)return 0;
  const coverage=THREE.MathUtils.smoothstep(edge,-blur,blur);
  const fresnel=.025+.975*(1-cosine)**5;
  return energy*coverage*fresnel*DISPLAY_SCALE*visible(point,normal,hit);
}

export function createCpuScene(character,state,{samples=6,extraShadowSamples=0,mesh:existingMesh}={}){
  samples=Math.max(1,Math.min(64,Math.round(Number(samples)||6)));
  extraShadowSamples=Math.max(0,Math.min(64,Math.round(Number(extraShadowSamples)||0)));
  const mesh=existingMesh||createCpuMesh(character),room=normalizeRoom(state.room),windows=normalizeWindows(state.windows,room).map(w=>{
    const frame=windowFrame(w,room);return {...w,...frame,samples:areaSamples(frame.corners,samples),radiance:evToFactor(w.ev),color:hexToLinear(w.color)};
  }),lights=prepareLights(state,samples,extraShadowSamples),daylight=windows.filter(w=>w.enabled);
  if(state.ambient>0)daylight.push(ceilingFill(state,room,samples));
  const continuous=ambientExposure(state.camera);
  function visible(point,normal,source){
    const offset=point.map((v,i)=>v+normal[i]*.0005),vector=source.map((v,i)=>v-offset[i]),distance=Math.hypot(...vector),direction=vector.map(v=>v/distance);
    if(roomOccludes(offset,direction,distance,room,windows))return 0;
    return mesh.transmission(offset,direction,distance-.001);
  }
  function trace(origin,direction,pixelCone=0,depth=0,throughput=1,primaryHit){
    const roomHit=roomIntersection(origin,direction,room,windows),meshHit=mesh.hit(origin,direction,roomHit?.distance||Infinity,pixelCone);
    if(primaryHit)primaryHit.scalpHair=meshHit?.info.scalpHair===true;
    let point,normal,color,roughness=.9;
    if(meshHit){point=toStudio(meshHit.point);normal=toStudio(surfaceNormal(meshHit,mesh.geometry,meshHit.info));color=materialColor(meshHit.info,meshHit.uv,meshHit.lod);roughness=meshHit.info.material.roughness??.7;}
    else if(roomHit){
      ({point,normal}=roomHit);
      if(roomHit.window){const w=roomHit.window;return w.color.map(c=>dot(normal,origin.map((v,i)=>v-point[i]))>0?c*w.radiance*continuous*DISPLAY_SCALE*Math.PI:0);}
      color=roomHit.wall==='back'?backdropReflectance(state.background,state.backdrop,point[0],point[2]):roomHit.wall==='floor'?[.22,.22,.22]:[.35,.35,.35];
    }else return [0,0,0];
    const rgb=[0,0,0],view=norm(origin.map((v,i)=>v-point[i]));
    const eye=meshHit?.info.eye,skin=meshHit?.info.skin;
    for(const light of lights){
      let diffuse=0,specular=0,sheen=0,minVisibility=1,maxVisibility=0;
      const floor=!meshHit&&roomHit.wall==='floor';
      const probes=floor?light.floorSamples:light.samples;
      let count=light.baseCount;
      // At a grazing angle the first disk probes can all be behind the
      // tangent plane. Also check skin where every early ray was blocked.
      if(skin&&count<probes.length){
        const height=dot(normal,light.position.map((v,j)=>v-point[j]));
        const tilt=dot(normal,light.direction);
        if(height*height<light.radius**2*(1-tilt*tilt))count=probes.length;
      }
      for(let i=0;i<count;i++){
        const source=probes[i];
        const vector=source.map((v,i)=>v-point[i]),distance=Math.hypot(...vector),wi=norm(vector),incidence=dot(normal,wi);
        if(incidence<=0)continue;
        const beam=beamFactor(-dot(wi,light.direction),light.beam,light.modifier,Boolean(light.grid));
        if(beam<=0)continue;
        const transmission=visible(point,normal,source);
        if(count<probes.length){
          minVisibility=Math.min(minVisibility,transmission);
          maxVisibility=Math.max(maxVisibility,transmission);
          // On the floor also check dark patches for small gaps. Fully lit
          // floors retain their original sampling budget.
          if(maxVisibility-minVisibility>.05||((floor||skin)&&minVisibility<.95))count=probes.length;
        }
        if(transmission<=0)continue;
        const value=light.strength*beam*transmission/Math.max(.0064,distance*distance);diffuse+=value*incidence;
        if(meshHit&&!eye){
          const half=norm(wi.map((v,i)=>v+view[i]));
          // Broad, pigmented reflection keeps the individual hair cards from
          // reading as a sheet of gray plastic under a grazing accent.
          if(meshHit.info.scalpHair){
            sheen+=value*.033*incidence*Math.max(0,dot(normal,half))**7;
            continue;
          }
          const exponent=skin?2/(roughness**4)-2:Math.max(8,2/(roughness*roughness+.015));
          specular+=value*Math.max(0,dot(normal,half))**exponent*(skin?.11*incidence:.035);
        }
      }
      if(eye)specular+=count*eyeReflection(point,normal,view,light,pixelCone*meshHit.distance,visible);
      // Normalize sheen over the same final sample count as diffuse light.
      for(let c=0;c<3;c++)rgb[c]+=(diffuse*color[c]*DISPLAY_SCALE+specular+
        (sheen?sheen*Math.sqrt(color[c]):0))*light.color[c]/count;
    }
    for(const window of daylight){
      const exact=window.radiance*rectangleIrradiance(point,normal,window.corners,window.normal);if(exact<=0)continue;
      let total=0,unblocked=0;
      for(const source of window.samples){
        const vector=source.map((v,i)=>v-point[i]),d2=Math.max(1e-8,dot(vector,vector)),wi=norm(vector),weight=Math.max(0,dot(normal,wi))*Math.max(0,-dot(window.normal,wi))/d2;
        total+=weight;if(weight>0)unblocked+=weight*visible(point,normal,source);
      }
      // The analytic area integral sets energy. Sampling estimates visibility
      // only, so nearby finite windows cannot exceed a diffuse hemisphere.
      let visibility=total>1e-12?unblocked/total:0;
      if(total<=1e-12){const corner=window.corners.reduce((a,b)=>dot(normal,b.map((v,i)=>v-point[i]))>dot(normal,a.map((v,i)=>v-point[i]))?b:a);visibility=visible(point,normal,corner);}
      const glint=eye&&!window.ceiling?eyeReflection(point,normal,view,window,pixelCone*meshHit.distance,visible):0;
      for(let c=0;c<3;c++)rgb[c]+=(exact*visibility*color[c]*DISPLAY_SCALE+glint)*continuous*window.color[c];
    }
    if(meshHit&&meshHit.alpha<.995&&depth<16&&throughput*(1-meshHit.alpha)>.005){
      const next=point.map((v,i)=>v+direction[i]*CONTINUATION_EPSILON),under=trace(next,direction,pixelCone,depth+1,throughput*(1-meshHit.alpha));
      return rgb.map((v,i)=>v*meshHit.alpha+under[i]*(1-meshHit.alpha));
    }
    return rgb;
  }
  return {mesh,trace,sample(u,v,aspect=.8){const pose=getCameraPose({...state,room},aspect),ray=makeCameraRay(pose,u,v,aspect);return trace(ray.origin,ray.direction);},dispose(){if(!existingMesh)mesh.dispose();}};
}

function displayLuminance(data,pixel){
  const i=pixel*4;
  return Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]);
}

// Compare the unrefined center with both opposite neighbors. A single bright
// neighbor is also present at a clean silhouette and must leave it alone.
export function isDarkHairTrough(data,pixel,width){
  const x=pixel%width;
  if(pixel<width||pixel>=data.length/4-width||x===0||x===width-1)return false;
  const minimum=displayLuminance(data,pixel)+16;
  return (displayLuminance(data,pixel-1)>=minimum&&displayLuminance(data,pixel+1)>=minimum)
    ||(displayLuminance(data,pixel-width)>=minimum&&displayLuminance(data,pixel+width)>=minimum);
}

function writeDisplayPixel(data,pixel,rgb){
  const i=pixel*4;
  for(let channel=0;channel<3;channel++)data[i+channel]=cpuDisplayChannel(rgb[channel]);
  data[i+3]=255;
}

export async function createMeshCpuPortraitRenderer(canvas,{onStatus=()=>{},onError=()=>{},onCaptureReady=()=>{},loadCharacterModule=()=>import('./character-model.js?v=0.9.0')}={}){
  const {loadCharacter,applyCharacterPose,disposeCharacter}=await loadCharacterModule();
  let disposed=false,revision=0,asset=null,form='',mesh=null,meshKey='',jobTimer=null,pendingFirst=null;
  let lastRenderKey='',lastRenderJob=null;
  let lastStatus;
  const reportStatus=(message,finished=false)=>{
    lastStatus={message,finished};
    onStatus(message,finished);
  };
  const context=canvas.getContext('2d');if(!context)throw Error('A 2D canvas is required for software rendering.');
  const cache=new Map();
  function update(state){
    if(disposed)return Promise.resolve({cancelled:true});
    const settings=normalizeRenderSettings(state.render),rect=canvas.getBoundingClientRect();
    // GPU convergence and bounce depth do not change this direct-light image.
    // Retain the running refinement (or finished image) when only they change.
    // Include layout and pixel ratio so a resized canvas still gets repainted.
    const key=JSON.stringify([{...state,render:{renderScale:settings.renderScale,lightQuality:settings.lightQuality}},rect.width||400,rect.height||500,Math.min(1.5,globalThis.devicePixelRatio||1)]);
    if(key===lastRenderKey&&lastRenderJob){
      // The canvas can be retained while surrounding status/loader DOM is
      // replaced. Resynchronize that UI without restarting the image.
      if(lastStatus)onStatus(lastStatus.message,lastStatus.finished);
      return lastRenderJob;
    }
    lastRenderKey=key;
    const job=render(state);lastRenderJob=job;
    job.catch(()=>{if(lastRenderJob===job){lastRenderKey='';lastRenderJob=null;}});
    return job;
  }
  async function render(state){
    const version=++revision;clearTimeout(jobTimer);pendingFirst?.({cancelled:true});pendingFirst=null;if(disposed)return {cancelled:true};const selected=state.subject?.form==='feminine'?'feminine':'masculine';
    onCaptureReady(false);
    reportStatus('Loading detailed model for software rendering…');
    if(form!==selected){
      if(!cache.has(selected))cache.set(selected,loadCharacter(selected));
      const loaded=await cache.get(selected);if(disposed||version!==revision)return {cancelled:true};asset=loaded;form=selected;meshKey='';
    }
    const subject={form:selected,...state.subject},key=JSON.stringify([subject.form,subject.pose,subject.hair]);
    applyCharacterPose(asset,subject);
    if(key!==meshKey){
      reportStatus('Preparing detailed shadows for software rendering…');await yieldForPortraitPaint();
      if(disposed||version!==revision)return {cancelled:true};
      mesh?.dispose();mesh=createCpuMesh(asset.group);meshKey=key;
    }
    const rect=canvas.getBoundingClientRect(),aspect=(rect.width||400)/(rect.height||500),settings=normalizeRenderSettings(state.render);
    const pose=getCameraPose({...state,room:normalizeRoom(state.room)},aspect),started=performance.now(),passes=softwareRenderPasses(settings,aspect);
    // A detail comparison samples its own camera rays at the normal display
    // resolution. Camera position and perspective stay fixed across both views.
    const crop=state.studyCrop;
    const rayAt=crop?(u,v)=>makeCameraRay(pose,crop.x/100+(u-.5)/crop.scale,crop.y/100+(v-.5)/crop.scale,aspect):
      (u,v)=>makeCameraRay(pose,u,v,aspect);
    let resolveFirst;const firstImage=new Promise(resolve=>{resolveFirst=value=>{resolve(value);if(pendingFirst===resolveFirst)pendingFirst=null;};pendingFirst=resolveFirst;});
    const backing=document.createElement('canvas'),ctx=backing.getContext('2d');
    const cssWidth=rect.width||400,cssHeight=rect.height||500,dpr=Math.min(1.5,globalThis.devicePixelRatio||1);
    const canvasWidth=Math.round(cssWidth*dpr),canvasHeight=Math.round(cssHeight*dpr);if(canvas.width!==canvasWidth)canvas.width=canvasWidth;if(canvas.height!==canvasHeight)canvas.height=canvasHeight;context.imageSmoothingEnabled=true;
    function pass(index){
      if(disposed||version!==revision){resolveFirst({cancelled:true});return;}
      const {width,height,samples,extraShadowSamples=0}=passes[index],world=createCpuScene(asset.group,state,{samples,extraShadowSamples,mesh});
      backing.width=width;backing.height=height;const image=ctx.createImageData(width,height);let pixel=0,lastProgress=-1;
      const stage=index?'Refining detailed model':'Rendering detailed model';
      const pixelCone=pose.sensorHeight/pose.focalLength/height/(crop?.scale||1);
      const refineHair=index===passes.length-1&&settings.lightQuality!=='draft'&&mesh.materials.some(info=>info.scalpHair);
      const previousHair=refineHair?new Uint8Array(width):null,primaryHit=refineHair?{}:null;
      const troughs=[];
      const readyStatus=`Detailed model ready · ${width} × ${height} · ${samples}${extraShadowSamples?`–${samples+extraShadowSamples}`:''} softbox samples on model · software, direct light`;
      reportStatus(`${stage} · ${width} × ${height} · software, direct light`);
      function paint(){
        ctx.putImageData(image,0,0);context.drawImage(backing,0,0,canvas.width,canvas.height);
      }
      function failed(error){
        if(disposed||version!==revision)return;
        lastRenderKey='';lastRenderJob=null;resolveFirst({cancelled:true});onError(error);
      }
      function refineChunk(start){
        if(disposed||version!==revision)return;
        try{
          const deadline=performance.now()+8;
          do{
            const target=troughs[start++],x=target%width,y=Math.floor(target/width),sum=[0,0,0];
            for(const dy of [.25,.75])for(const dx of [.25,.75]){
              const ray=rayAt((x+dx)/width,(y+dy)/height);
              const rgb=world.trace(ray.origin,ray.direction,pixelCone/2);
              for(let c=0;c<3;c++)sum[c]+=rgb[c]*.25;
            }
            writeDisplayPixel(image.data,target,sum);
          }while(start<troughs.length&&performance.now()<deadline);
          if(start<troughs.length){jobTimer=setTimeout(()=>refineChunk(start),0);return;}
          paint();reportStatus(readyStatus,true);
        }catch(error){failed(error);}
      }
      function chunk(){
        if(disposed||version!==revision){resolveFirst({cancelled:true});return;}
        try{
          const deadline=performance.now()+8,total=width*height;
          do{
            // Check the deadline every eight pixels, including within a row.
            // Expensive shadow layers must not lock the controls for a row.
            const end=Math.min(total,pixel+8);
            for(;pixel<end;pixel++){
              const x=pixel%width,row=Math.floor(pixel/width);
              // An odd-width draft puts the center ray exactly on the mirrored
              // mesh seam. A subpixel offset avoids ambiguous edge hits.
              const center=2*x+1===width ? .501 : .5;
              const ray=rayAt((x+center)/width,(row+.5)/height);
              const rgb=world.trace(ray.origin,ray.direction,pixelCone,0,1,primaryHit);
              writeDisplayPixel(image.data,pixel,rgb);
              if(previousHair){
                // The pixel above now has all four neighbors in the original image.
                if(previousHair[x]&&isDarkHairTrough(image.data,pixel-width,width))troughs.push(pixel-width);
                previousHair[x]=primaryHit.scalpHair;
              }
            }
          }while(pixel<total&&performance.now()<deadline);
          const progress=Math.floor(pixel/total*20)*5;
          if(progress!==lastProgress){lastProgress=progress;reportStatus(`${stage} · ${progress}% · ${width} × ${height} · software, direct light`);}
          if(pixel<total){jobTimer=setTimeout(chunk,0);return;}
          paint();
          canvas.setAttribute('aria-label',`Detailed ${selected==='feminine'?'female':'male'} MakeHuman model, ${subject.pose||'neutral'} pose. Software rendering with direct light.`);
          if(index===0){onCaptureReady(true);resolveFirst({cancelled:false,milliseconds:performance.now()-started,width,height});}
          if(index<passes.length-1)jobTimer=setTimeout(()=>pass(index+1),80);
          else if(troughs.length){
            reportStatus(`Refining hair detail · ${width} × ${height} · software, direct light`);
            yieldForPortraitPaint().then(()=>refineChunk(0));
          }else reportStatus(readyStatus,true);
        }catch(error){failed(error);}
      }chunk();
    }pass(0);return firstImage;
  }
  return {supported:true,update,dispose(){disposed=true;revision++;lastRenderKey='';lastRenderJob=null;clearTimeout(jobTimer);pendingFirst?.({cancelled:true});pendingFirst=null;mesh?.dispose();for(const promise of cache.values())promise.then(disposeCharacter).catch(()=>{});cache.clear();}};
}
