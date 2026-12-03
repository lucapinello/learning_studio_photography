// Floor radius is measured from the sitter. The wall gap is perpendicular,
// whereas a tilted or off-axis beam travels all the way to its aim point.
export function lightMeasurement(light,wallY){
  const [x,y,z]=light.target||[];
  const path=Math.hypot(x-light.x,y-light.y,z-light.z);
  if(!Number.isFinite(path)||path<.001)return '';
  if(Math.abs(y-wallY)<.001)return `To back wall ${Math.abs(wallY-light.y).toFixed(2)} m · Aim path ${path.toFixed(2)} m`;
  if(light.modifier==='softbox'&&light.size>0){
    const angle=360/Math.PI*Math.atan(light.size/(2*path));
    return `To aim point ${path.toFixed(2)} m · Box spans ${angle.toFixed(1)}° there`;
  }
  return 'To aim point '+path.toFixed(2)+' m';
}

export function quickReadout(light,wallY,mode){
  const label=mode==='without'?'Without '+light.id:mode==='solo'?light.id+' only':light.id+' · '+(light.on?light.role:'Off');
  const floor=Math.hypot(light.x,light.y).toFixed(2);
  const extra=lightMeasurement(light,wallY).split(' · ')[0];
  return [label,'From sitter '+floor+' m',extra,Number(light.ev).toFixed(1)+' EV'];
}
