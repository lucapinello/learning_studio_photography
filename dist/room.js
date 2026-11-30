const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const number=(value,fallback)=>value!==null&&value!==''&&Number.isFinite(Number(value))?Number(value):fallback;
export const DEFAULT_ROOM=Object.freeze({width:5,depth:4.8,height:2.8,backdropY:1.8});

/** Metres: x is lateral, y increases toward the rear wall, z is above the floor. */
export function normalizeRoom(input={}) {
  input=input||{};
  const width=clamp(number(input.width,DEFAULT_ROOM.width),2,10),depth=clamp(number(input.depth,DEFAULT_ROOM.depth),2.5,10);
  return {width,depth,height:clamp(number(input.height,DEFAULT_ROOM.height),2,4.5),backdropY:clamp(number(input.backdropY,DEFAULT_ROOM.backdropY),.6,depth-.6)};
}

/** Keep the entire opening inside its wall, including after a room resize. */
export function normalizeWindow(input={},room={},index=0) {
  input=input||{};room=normalizeRoom(room);
  const wall=['left','right','back','front'].includes(input.wall)?input.wall:'left';
  const span=wall==='left'||wall==='right'?room.depth:room.width;
  const width=clamp(number(input.width,1.2),.3,span-.1),windowHeight=clamp(number(input.windowHeight,1.4),.3,room.height-.1);
  const maxOffset=(span-width)/2-.05;
  return {id:typeof input.id==='string'&&input.id?input.id:`W${index+1}`,enabled:input.enabled!==false,wall,
    offset:clamp(number(input.offset,0),-maxOffset,maxOffset),height:clamp(number(input.height,1.5),windowHeight/2+.05,room.height-windowHeight/2-.05),
    width,windowHeight,ev:clamp(number(input.ev,0),-8,8),color:/^#[0-9a-f]{6}$/i.test(input.color||'')?input.color:'#dbe9ff'};
}

export function normalizeWindows(input=[],room={}) {
  const ids=new Set();
  return (Array.isArray(input)?input:[]).slice(0,4).map((w,index)=>{
    const result=normalizeWindow(w,room,index);
    if(ids.has(result.id))result.id=`W${index+1}`;
    while(ids.has(result.id))result.id+='a';
    ids.add(result.id);return result;
  });
}

/** Inward-facing diffuse area source. Each sample represents width*height/9 m². */
export function windowFrame(input,room={}) {
  room=normalizeRoom(room);const w=normalizeWindow(input,room),side=w.wall==='left'||w.wall==='right';
  const rear=room.backdropY,front=rear-room.depth,mid=(front+rear)/2;
  const center=side?[w.wall==='left'?-room.width/2:room.width/2,mid+w.offset,w.height]:[w.offset,w.wall==='back'?rear:front,w.height];
  const normal=w.wall==='left'?[1,0,0]:w.wall==='right'?[-1,0,0]:w.wall==='back'?[0,-1,0]:[0,1,0];
  const tangent=side?[0,1,0]:[1,0,0],bitangent=[0,0,1];
  const at=(u,v)=>center.map((n,i)=>n+tangent[i]*u+bitangent[i]*v),samples=[];
  for(let row=0;row<3;row++)for(let col=0;col<3;col++)samples.push(at(((col+.5)/3-.5)*w.width,((row+.5)/3-.5)*w.windowHeight));
  return {center,normal,inwardNormal:normal,tangent,bitangent,width:w.width,height:w.windowHeight,samples,
    corners:[at(-w.width/2,-w.windowHeight/2),at(w.width/2,-w.windowHeight/2),at(w.width/2,w.windowHeight/2),at(-w.width/2,w.windowHeight/2)]};
}
