// Real mesh portrait renderer. Relative exposure remains a teaching scale, not
// photometric calibration of a particular flash, modifier, skin, or camera.
import {THREE,WebGLPathTracer,PhysicalSpotLight,ShapedAreaLight,RectAreaLightUniformsLib} from './vendor/mesh-vendor.js';
import {getCameraPose} from './camera.js?v=0.7.63';
import {loadCharacter,applyCharacterPose,disposeCharacter,CHARACTER_URLS} from './character-model.js?v=0.9.0';
import {normalizeRoom,normalizeWindows,windowFrame} from './room.js';
import {flashExposure,ambientExposure,evToFactor} from './light-math.js';
import {MeshBvhWorker,createLatestUpdateQueue,yieldForPortraitPaint} from './mesh-bvh-worker.js?v=0.7.2';
import {normalizeRenderSettings,RENDER_DETAIL,renderSettingsChanges} from './render-quality.js?v=0.7.0';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
const normalize=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const DISPLAY_EXPOSURE=2.2*Math.PI;

export const toMeshCoordinates=point=>[point[0],point[2],-point[1]];

// Tint and reflectance change surface response, not triangles or visibility.
// Keep them out of the keys that trigger scene flattening and BVH updates.
export function meshAppearanceKeys(state={}){
  const subject={form:'masculine',pose:'neutral',...state.subject},room=normalizeRoom(state.room);
  return {
    subjectGeometry:JSON.stringify([subject.form,subject.pose,subject.hair]),
    subjectMaterial:JSON.stringify(subject.hairTone),
    roomGeometry:JSON.stringify([room,normalizeWindows(state.windows,room).map(w=>[w.id,w.wall,w.enabled,w.offset,w.height,w.width,w.windowHeight]),state.backdrop?.style]),
    roomMaterial:JSON.stringify([state.background,state.backdrop?.tint])
  };
}

/** Pure descriptors: area intensity is emitted radiance on a relative scale.
 * A flash keeps its on-axis strength when its source size changes. A window
 * keeps radiance when its opening changes. Both share the final display scale.
 */
export function meshLightDescriptors(state={}){
  const room=normalizeRoom(state.room),flash=flashExposure(state.camera),continuous=ambientExposure(state.camera),result=[];
  for(const light of state.lights||[]){
    if(light.on===false)continue;
    const position=toMeshCoordinates([finite(light.x,0),finite(light.y,-1),finite(light.z,1.5)]),target=toMeshCoordinates(light.target||[0,0,1.25]);
    const radius=light.modifier==='softbox'?Math.max(.03,finite(light.size,.65)/2):.009;
    const strength=evToFactor(finite(light.ev,0))*flash,area=Math.PI*radius*radius;
    const common={id:light.id,position,target,color:light.gel||'#ffffff',radius,area};
    if(light.modifier==='softbox'&&!light.grid){
      result.push({...common,kind:'area',circular:true,width:radius*2,height:radius*2,intensity:strength/area});
    }else{
      const beam=clamp(finite(light.beam,light.modifier==='snoot'?14:70),8,175),angle=beam*Math.PI/360;
      const direction=normalize(target.map((v,i)=>v-position[i]));
      // PhysicalSpotLight models its cone apex, then shifts the disk forward by
      // radius/tan(angle). Keep the disk at the stand position shown in the UI.
      const virtualPosition=position.map((v,i)=>v-direction[i]*radius/Math.tan(angle));
      result.push({...common,kind:'spot',virtualPosition,angle,penumbra:light.modifier==='snoot'?.2:.35,intensity:strength});
    }
  }
  for(const window of normalizeWindows(state.windows,room)){
    if(!window.enabled)continue;
    const frame=windowFrame(window,room),position=toMeshCoordinates(frame.center),normal=toMeshCoordinates(frame.normal);
    result.push({id:window.id,kind:'area',window:true,circular:false,position,target:position.map((v,i)=>v+normal[i]),
      width:frame.width,height:frame.height,area:frame.width*frame.height,color:window.color,intensity:evToFactor(window.ev)*continuous});
  }
  const ambient=clamp(finite(state.ambient,0),0,3);
  if(ambient>0){
    const position=[0,room.height-.025,-(room.backdropY-room.depth/2)];
    result.push({id:'room-ambient',kind:'area',ambient:true,circular:false,position,target:[position[0],0,position[2]],
      width:room.width-.1,height:room.depth-.1,area:(room.width-.1)*(room.depth-.1),color:'#ffffff',intensity:ambient*continuous});
  }
  return result;
}

/** Split wall surfaces around enabled window apertures, with no overlapping
 * panels. Wall coordinates u run horizontally; z is height above the floor. */
export function meshRoomPanels(roomInput,windowInput=[]){
  const room=normalizeRoom(roomInput),windows=normalizeWindows(windowInput,room).filter(w=>w.enabled),panels=[];
  for(const wall of ['left','right','back','front']){
    const span=wall==='left'||wall==='right'?room.depth:room.width;
    const holes=windows.filter(w=>w.wall===wall).map(w=>({u0:w.offset-w.width/2,u1:w.offset+w.width/2,z0:w.height-w.windowHeight/2,z1:w.height+w.windowHeight/2}));
    const us=[...new Set([-span/2,span/2,...holes.flatMap(h=>[h.u0,h.u1])])].sort((a,b)=>a-b);
    const zs=[...new Set([0,room.height,...holes.flatMap(h=>[h.z0,h.z1])])].sort((a,b)=>a-b);
    for(let i=0;i<us.length-1;i++)for(let j=0;j<zs.length-1;j++){
      const u=(us[i]+us[i+1])/2,z=(zs[j]+zs[j+1])/2;
      if(holes.some(h=>u>h.u0&&u<h.u1&&z>h.z0&&z<h.z1))continue;
      panels.push({wall,u0:us[i],u1:us[i+1],z0:zs[j],z1:zs[j+1]});
    }
  }
  return panels;
}

function disposeMaterial(material){
  for(const value of Object.values(material||{}))if(value?.isTexture){value.source?.data?.close?.();value.dispose();}
  material?.dispose();
}
function disposeObject(object){
  object.traverse(node=>{node.geometry?.dispose();if(node.material)for(const material of Array.isArray(node.material)?node.material:[node.material])disposeMaterial(material);});
}
function makeQuad(corners,material,uv){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(corners.flatMap(toMeshCoordinates),3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv||[0,0,1,0,1,1,0,1],2));
  geometry.setIndex([0,1,2,0,2,3]);geometry.computeVertexNormals();
  return new THREE.Mesh(geometry,material);
}
function backdropTexture(style){
  if(!['canvas','plaster'].includes(style))return null;
  const size=128,data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const wave=style==='canvas'?.025*Math.sin(x*2.4)+.025*Math.sin(y*2.5):.04*Math.sin(x*.13+Math.sin(y*.17))+.025*Math.cos(y*.4-x*.09);
    const v=Math.round(255*clamp(.94+wave,0,1)),i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
  }
  const texture=new THREE.DataTexture(data,size,size);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.needsUpdate=true;return texture;
}
function createRoom(state){
  const room=normalizeRoom(state.room),group=new THREE.Group(),backColor=new THREE.Color(state.backdrop?.tint||'#ffffff');
  backColor.multiplyScalar(clamp(finite(state.background,.18),0,.9));
  const backdrop=new THREE.MeshStandardMaterial({color:backColor,roughness:.95,metalness:0,side:THREE.DoubleSide,map:backdropTexture(state.backdrop?.style)});
  group.userData.backdropMaterial=backdrop;
  const wallMaterial=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.42,.42,.42),roughness:.95,metalness:0,side:THREE.DoubleSide});
  const floorMaterial=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.19,.20,.21),roughness:.85,metalness:0,side:THREE.DoubleSide});
  const rear=room.backdropY,front=rear-room.depth,mid=(rear+front)/2,half=room.width/2;
  for(const panel of meshRoomPanels(room,state.windows)){
    const {wall,u0,u1,z0,z1}=panel;let corners;
    if(wall==='left'||wall==='right'){const x=wall==='left'?-half:half;corners=[[x,mid+u0,z0],[x,mid+u1,z0],[x,mid+u1,z1],[x,mid+u0,z1]];}
    else{const y=wall==='back'?rear:front;corners=[[u0,y,z0],[u1,y,z0],[u1,y,z1],[u0,y,z1]];}
    group.add(makeQuad(corners,wall==='back'?backdrop:wallMaterial,[u0,z0,u1,z0,u1,z1,u0,z1]));
  }
  group.add(makeQuad([[-half,front,0],[half,front,0],[half,rear,0],[-half,rear,0]],floorMaterial));
  group.add(makeQuad([[-half,front,room.height],[half,front,room.height],[half,rear,room.height],[-half,rear,room.height]],wallMaterial));
  return group;
}
function addLight(scene,descriptor){
  let light;
  if(descriptor.kind==='area'){
    light=new ShapedAreaLight(descriptor.color,descriptor.intensity,descriptor.width,descriptor.height);light.isCircular=Boolean(descriptor.circular);
    light.position.fromArray(descriptor.position);light.lookAt(...descriptor.target);
  }else{
    light=new PhysicalSpotLight(descriptor.color,descriptor.intensity,0,descriptor.angle,descriptor.penumbra,2);
    light.radius=descriptor.radius;light.position.fromArray(descriptor.virtualPosition);light.target.position.fromArray(descriptor.target);scene.add(light.target);
  }
  light.userData.studyId=descriptor.id;scene.add(light);return light;
}

/** The pinned 0.0.23 release's dispose refers to a removed _renderQuad field
 * and omits its low-resolution render targets. Release those resources here.
 * This adapter is intentionally tied to the tested vendor version. */
export function disposeMeshPathTracer(tracer){
  const materials=new Set([tracer._pathTracer?.material,tracer._lowResPathTracer?.material,tracer._quad?.material]);
  for(const material of materials){
    if(!material)continue;
    for(const uniform of Object.values(material.uniforms||{}))uniform.value?.dispose?.();
    material.dispose();
  }
  tracer._quad?.dispose();tracer._pathTracer?.dispose();tracer._lowResPathTracer?.dispose();
  tracer._internalBackground?.dispose();tracer._generator?.geometry?.dispose();
}

/** Pinned 0.0.23 advances past a discarded hair card by roughly 0.225 mm at
 * face height, enough to jump over skin immediately underneath. Keep its
 * robust normal offset for ordinary reflected rays, but advance alpha
 * continuations only a few floating-point steps along the original ray.
 * The BVH edge epsilon also admits triangle hits up to 10 micrometres behind
 * the ray. Reject those negative distances so a discarded angled card cannot
 * be hit repeatedly until the transparency budget is exhausted. */
export function patchMeshCoverageTraversal(material){
  if(material.userData.portraitCoverageTraversal)return;
  const definition=/vec3 stepRayOrigin\( vec3 rayOrigin, vec3 rayDirection, vec3 offset, float dist \) \{[\s\S]*?\n\t\}/;
  const discard=/(\/\/ only allow a limited number of transparency discards[\s\S]*?ray\.origin = )stepRayOrigin\( ray\.origin, ray\.direction, - surfaceHit.faceNormal, surfaceHit.dist \);/;
  const shadow=/(\/\/ adjust the ray to the new surface[\s\S]*?ray\.origin = )stepRayOrigin\( ray\.origin, ray\.direction, - surfaceHit.faceNormal, surfaceHit.dist \);/;
  const triangleDistance=/(uvt \+= vec4\( TRI_INTERSECT_EPSILON \);\s*return )all\( greaterThanEqual\( uvt, vec4\( 0\.0 \) \) \);/;
  const shadowTransmission = 'float transmissionFactor = ( 1.0 - metalness ) * transmission;';
  const shadowCoverageTests = /\s*\/\/ alpha test\s*\|\| useAlphaTest && albedo\.a < alphaTest\s*\/\/ opacity\s*\|\| material\.transparent && ! useAlphaTest && albedo\.a < rand\( 10 \)/;
  let shader=material.fragmentShader;
  if(!definition.test(shader)||!discard.test(shader)||!shadow.test(shader)||!triangleDistance.test(shader)||
    !shader.includes(shadowTransmission)||!shadowCoverageTests.test(shader)) {
    throw new Error('Detailed lighting shader version does not match its coverage adapter.');
  }
  shader=shader.replace(definition,match=>match+`

  vec3 stepCoverageRayOrigin( vec3 rayOrigin, vec3 rayDirection, float dist ) {
    vec3 point = rayOrigin + rayDirection * dist;
    vec3 absPoint = abs( point );
    float maxPoint = max( absPoint.x, max( absPoint.y, absPoint.z ) );
    return point + rayDirection * ( maxPoint + 1.0 ) * 1e-6;
  }`);
  // Keep the barycentric edge tolerance; only reject behind-origin hits.
  // This applies to both primary coverage traversal and light shadow rays.
  shader=shader.replace(triangleDistance,'$1dist >= 0.0 && all( greaterThanEqual( uvt, vec4( 0.0 ) ) );');
  shader=shader.replace(discard,'$1stepCoverageRayOrigin( ray.origin, ray.direction, surfaceHit.dist );');
  shader=shader.replace(shadow,'$1(material.transparent || material.alphaTest > 0.0) ? stepCoverageRayOrigin( ray.origin, ray.direction, surfaceHit.dist ) : stepRayOrigin( ray.origin, ray.direction, - surfaceHit.faceNormal, surfaceHit.dist );');
  // An uncovered texel on either face of a strand card lets the shadow ray
  // continue towards its light. The vendor's transmission loop only refunds
  // an entering ray. At one bounce that makes the exit side cast a solid shadow.
  shader=shader.replace(shadowCoverageTests, '').replace(shadowTransmission, shadowTransmission + `
        bool missedCoverage = useAlphaTest ? albedo.a < alphaTest : material.transparent && albedo.a < rand( 10 );
        if ( missedCoverage ) {
          if ( transmissiveTraversals > 0 ) {
            i --;
            transmissiveTraversals --;
          }
          continue;
        }`);
  material.fragmentShader=shader;material.userData.portraitCoverageTraversal=true;material.needsUpdate=true;
}

// Denoise the display quad only. Never feed a filtered pixel back into the
// path tracer. The original display transform takes over at 64 samples.
export function previewFilterStrength(samples){
  return Math.min(.8, Math.max(0, (64 - samples) / 60));
}

export function installPreviewFilter(material){
  const source = material?.fragmentShader;
  const start = 'vec4 clampedTexelFatch(';
  const main = 'void main()';
  // Leave the vendor composite intact if its sampling interface changes.
  if(!source?.includes(start) || !source.includes(main))return null;
  const strength = {value:0};
  material.uniforms.previewFilter = strength;
  material.fragmentShader = source.replace(start, 'vec4 displayTexel(').replace(main, `
    uniform float previewFilter;
    vec4 clampedTexelFatch(sampler2D imageMap, ivec2 px, int lod) {
      vec4 center = displayTexel(imageMap, px, lod);
      if (previewFilter <= 0.0) return center;
      // Small bilateral kernel in display space. Reject neighbours across
      // sharp changes in colour or brightness, including tiny catchlights.
      const ivec2 offsets[4] = ivec2[4](ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1));
      ivec2 last = textureSize(imageMap, 0) - ivec2(1);
      vec3 rgb = center.rgb;
      float total = 1.0;
      for (int i = 0; i < 4; ++i) {
        ivec2 at = clamp(px + offsets[i], ivec2(0), last);
        vec3 sampleColor = displayTexel(imageMap, at, lod).rgb;
        vec3 diff = sampleColor - center.rgb;
        float weight = 1.0 - smoothstep(0.0, 0.065, dot(diff, diff));
        rgb += weight * sampleColor;
        total += weight;
      }
      return vec4(mix(center.rgb, rgb / total, previewFilter), center.a);
    }
    void main()`);
  material.needsUpdate = true;
  return strength;
}

/** The caller supplies a fresh canvas. This controller owns its WebGL context.
 * A fallback must use a different canvas after context creation. */
export async function createMeshPortraitRenderer(canvas,{onStatus=()=>{},onError=()=>{},onCaptureReady=()=>{},modelUrls=CHARACTER_URLS}={}){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('Detailed portraits need WebGL 2. The basic study remains available.');
  if(!gl.getExtension('EXT_color_buffer_float')){gl.getExtension('WEBGL_lose_context')?.loseContext();throw new Error('This graphics device cannot render the detailed lighting study.');}
  RectAreaLightUniformsLib.init();
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});
  let shaderFailure=null;
  renderer.debug.onShaderError=()=>{shaderFailure=new Error('This graphics device could not compile the detailed lighting shader.');};
  renderer.setPixelRatio(Math.min(1.5,globalThis.devicePixelRatio||1));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ReinhardToneMapping;renderer.toneMappingExposure=DISPLAY_EXPOSURE;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#080b10');scene.environment=null;scene.environmentIntensity=0;
  const camera=new THREE.PerspectiveCamera(30,.8,.01,40),tracer=new WebGLPathTracer(renderer);
  let bvhWorker;
  try{bvhWorker=new MeshBvhWorker();tracer.setBVHWorker(bvhWorker);}
  catch(error){disposeMeshPathTracer(tracer);renderer.dispose();renderer.forceContextLoss();throw error;}
  patchMeshCoverageTraversal(tracer._pathTracer.material);patchMeshCoverageTraversal(tracer._lowResPathTracer.material);
  // Transparent strand cards may overlap. Their coverage discards get a
  // separate bounded traversal budget, without consuming the three lighting
  // bounces and turning the rear layers into an artificial black surface.
  tracer.bounces=3;tracer.transmissiveBounces=24;tracer.filterGlossyFactor=.5;
  tracer.dynamicLowRes=true;tracer.lowResScale=.35;tracer.renderDelay=40;tracer.minSamples=1;tracer.fadeDuration=120;
  tracer.rasterizeScene=false;tracer.textureSize.set(1024,1024);tracer.tiles.set(2,2);
  // While the shader compiles, retain an empty canvas instead of showing an
  // unshadowed raster preview whose light patterns would contradict the lesson.
  tracer.rasterizeSceneCallback=()=>renderer.clear();
  let disposed=false,animation=0,generation=0,roomObject=null,modelObject=null,modelAsset=null,lights=[],latestState=null;
  let lastSubject='',lastSubjectMaterial='',lastRoom='',lastRoomMaterial='',lastLights='',lastCamera='',lastSize='',ready=false,lastStatus=-1,renderSettings=null;
  let captureQuad = null;
  const strength = installPreviewFilter(tracer._quad?.material);
  const composite = tracer.renderToCanvasCallback;
  tracer.renderToCanvasCallback = (target, activeRenderer, quad) => {
    if(strength)strength.value = previewFilterStrength(tracer.samples);
    composite(target, activeRenderer, quad);
    // During the startup fade the displayed frame also includes the low-res pass.
    // Enable export once the regular composite represents the entire display.
    if (!captureQuad && quad.material.opacity === 1 && tracer.samples >= 1) {
      captureQuad = quad;
      onCaptureReady(true);
    }
  };
  function redrawForCapture() {
    if (!ready || disposed || !captureQuad || gl.isContextLost()) return false;
    // WebGL's default framebuffer may be cleared after presentation. Replay the
    // same display quad against the current accumulation without tracing a sample.
    composite(tracer.target, renderer, captureQuad);
    // With tiled tracing this is the frame-wide average, including a partial pass.
    return {samples: tracer.samples};
  }
  function invalidateCapture() {
    if (captureQuad) onCaptureReady(false);
    captureQuad = null;
  }
  const assets=new Map();
  const setStatus=message=>{if(!disposed)onStatus(message);};
  const fail=error=>{if(!disposed){ready=false;cancelAnimationFrame(animation);onError(error);}};
  const contextLost=()=>fail(new Error('The graphics device lost its WebGL context.'));
  canvas.addEventListener('webglcontextlost',contextLost);
  async function loadModel(form){
    if(assets.has(form))return assets.get(form);
    const promise=loadCharacter(form,{url:modelUrls[form]||modelUrls.masculine}).then(asset=>{
      if(disposed){disposeCharacter(asset);throw new Error('Renderer disposed');}
      return asset;
    });
    assets.set(form,promise);return promise;
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),width=Math.max(1,Math.round(rect.width||432)),height=Math.max(1,Math.round(rect.height||540));
    const key=width+':'+height;if(key===lastSize)return false;
    lastSize=key;renderer.setSize(width,height,false);return true;
  }
  function cameraUpdate(state){
    const rect=canvas.getBoundingClientRect(),aspect=(rect.width||432)/(rect.height||540),pose=getCameraPose(state,aspect);
    camera.position.fromArray(toMeshCoordinates(pose.position));camera.up.set(0,1,0);camera.lookAt(...toMeshCoordinates(pose.target));
    camera.fov=pose.verticalFov*180/Math.PI;camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  function frame(){
    if(disposed||!ready)return;
    try{
      if(shaderFailure)throw shaderFailure;
      if(resize()){invalidateCapture();cameraUpdate(latestState);tracer.updateCamera();}
      if(tracer.samples<renderSettings.targetSamples)tracer.renderSample();
      const samples=Math.floor(tracer.samples);
      if(samples!==lastStatus){lastStatus=samples;setStatus(samples>=renderSettings.targetSamples?`Detailed portrait ready · ${samples}/${renderSettings.targetSamples} samples`:`Refining light · ${samples} samples / ${renderSettings.targetSamples}`);}
      if(!disposed&&ready&&tracer.samples<renderSettings.targetSamples)animation=requestAnimationFrame(frame);
    }catch(error){fail(error);}
  }
  function start(){cancelAnimationFrame(animation);lastStatus=-1;animation=requestAnimationFrame(frame);}
  async function updateNow({state,token}){
    if(disposed||token!==generation)return {cancelled:true};
    latestState=state;
    const subject={form:'masculine',pose:'neutral',...state.subject},keys=meshAppearanceKeys(state),subjectKey=keys.subjectGeometry,roomKey=keys.roomGeometry;
    const descriptors=meshLightDescriptors(state),lightsKey=JSON.stringify(descriptors),cameraKey=JSON.stringify([state.camera,state.view]);
    const nextSettings=normalizeRenderSettings(state.render),qualityChanged=renderSettingsChanges(renderSettings,nextSettings);
    renderSettings=nextSettings;tracer.bounces=renderSettings.lightBounces;tracer.renderScale=renderSettings.renderScale;
    const textureSize=RENDER_DETAIL[renderSettings.lightQuality].textureSize;tracer.textureSize.set(textureSize,textureSize);
    let geometryChanged=false,materialsChanged=qualityChanged.materials,lightsChanged=false;
    if(!modelObject||lastSubject!==subjectKey){
      invalidateCapture();
      setStatus('Loading detailed model…');let asset;
      try{asset=await loadModel(subject.form);}catch(error){if(disposed||token!==generation)return {cancelled:true};throw error;}
      if(disposed||token!==generation)return {cancelled:true};
      if(modelObject)scene.remove(modelObject);modelAsset=asset;modelObject=asset.group;applyCharacterPose(asset,subject);scene.add(modelObject);lastSubject=subjectKey;geometryChanged=true;
    }else if(lastSubjectMaterial!==keys.subjectMaterial){
      // Pose and visibility are unchanged; only the existing hair materials
      // need new colors. The retained flattened geometry remains valid.
      applyCharacterPose(modelAsset,subject);materialsChanged=true;
    }
    lastSubjectMaterial=keys.subjectMaterial;
    if(lastRoom!==roomKey){
      if(roomObject){scene.remove(roomObject);disposeObject(roomObject);}roomObject=createRoom(state);scene.add(roomObject);lastRoom=roomKey;geometryChanged=true;
    }else if(lastRoomMaterial!==keys.roomMaterial){
      roomObject.userData.backdropMaterial.color.set(state.backdrop?.tint||'#ffffff').multiplyScalar(clamp(finite(state.background,.18),0,.9));materialsChanged=true;
    }
    lastRoomMaterial=keys.roomMaterial;
    if(lastLights!==lightsKey){
      for(const light of lights){scene.remove(light);if(light.target)scene.remove(light.target);light.dispose?.();}lights=descriptors.map(d=>addLight(scene,d));lastLights=lightsKey;lightsChanged=true;
    }
    const sizeChanged=resize(),cameraChanged=lastCamera!==cameraKey||sizeChanged;cameraUpdate(state);lastCamera=cameraKey;
    if(geometryChanged||materialsChanged||lightsChanged||cameraChanged||qualityChanged.reset)invalidateCapture();
    if(geometryChanged){
      setStatus('Preparing detailed shadows…');await yieldForPortraitPaint();
      if(disposed||token!==generation){
        // These keys describe scene objects, but no GPU scene was uploaded.
        // Force the next queued snapshot to include a scene update.
        lastSubject='';lastRoom='';return {cancelled:true};
      }
      await tracer.setSceneAsync(scene,camera,{onProgress:progress=>setStatus(`Preparing detailed shadows · ${Math.round(progress*100)}%`)});
    }
    else{if(materialsChanged)tracer.updateMaterials();if(lightsChanged){scene.updateMatrixWorld(true);tracer.updateLights();}if(cameraChanged)tracer.updateCamera();if(qualityChanged.reset)tracer.reset();}
    if(disposed||token!==generation)return {cancelled:true};
    if(geometryChanged)setStatus('Rendering detailed portrait…');
    ready=true;
    if(captureQuad)onCaptureReady(true);
    canvas.setAttribute('aria-label',`Detailed ${subject.form==='feminine'?'female':'male'} portrait, ${subject.pose}. Progressive path traced lighting; relative exposure model.`);
    start();return {cancelled:false};
  }
  const updates=createLatestUpdateQueue(updateNow);
  function update(state){
    if(disposed)return Promise.resolve({cancelled:true});
    const token=++generation;ready=false;cancelAnimationFrame(animation);
    if(captureQuad)onCaptureReady(false);
    return updates.update({state:JSON.parse(JSON.stringify(state)),token});
  }
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(ready&&!disposed)start();}):null;observer?.observe(canvas);
  return {update,redrawForCapture,dispose(){
    if(disposed)return;disposed=true;generation++;ready=false;updates.dispose();bvhWorker.dispose();cancelAnimationFrame(animation);observer?.disconnect();canvas.removeEventListener('webglcontextlost',contextLost);
    if(roomObject)disposeObject(roomObject);
    for(const promise of assets.values())promise.then(disposeCharacter).catch(()=>{});
    disposeMeshPathTracer(tracer);renderer.dispose();renderer.forceContextLoss();assets.clear();
  }};
}
