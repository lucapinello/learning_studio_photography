// Unoccluded irradiance from a uniform, one-sided diffuse rectangle, per unit
// emitted radiance. The spherical polygon boundary integral is exact; scene
// occlusion and non-diffuse material reflection are handled by the renderer.
// Arvo, Analytic Methods for Simulated Light Transport, section 3.1.1,
// equations 3.1-3.3 (also Arvo 1994, equation 4). With exitance M=pi*L,
// the edge coefficient per radiance is 1/2.
// https://www.cs.cornell.edu/courses/cs667/2005sp/readings/ArvoThesis.pdf
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const subtract=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const unit=v=>{const length=Math.hypot(...v);return length>0?v.map(n=>n/length):[0,0,0];};
const finiteVector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);

/**
 * Integral of max(0,n·omega) over the rectangle's solid angle, in steradians.
 * Corners must follow the rectangular perimeter in either winding. Normals may
 * have arbitrary positive length. A receiver on/behind the emitter gets zero.
 */
export function rectangleIrradiance(point,normal,corners,emitterNormal){
  if(!finiteVector(point)||!finiteVector(normal)||!finiteVector(emitterNormal)||
    !Array.isArray(corners)||corners.length!==4||!corners.every(finiteVector))return 0;
  const n=unit(normal);
  if(!Math.hypot(...n)||dot(emitterNormal,subtract(point,corners[0]))<=0)return 0;

  // Clip in the rectangle's plane before projection. The receiver's tangent
  // plane maps to the horizon, and straight polygon edges map to great circles.
  const input=corners.map(c=>subtract(c,point)),clipped=[];
  for(let i=0;i<input.length;i++){
    const a=input[i],b=input[(i+1)%input.length],da=dot(n,a),db=dot(n,b);
    if(da>=0)clipped.push(a);
    if((da>0&&db<0)||(da<0&&db>0)){
      const t=da/(da-db);clipped.push(a.map((v,j)=>v+t*(b[j]-v)));
    }
  }
  if(clipped.length<3)return 0;
  const directions=clipped.map(unit);let integral=0;
  for(let i=0;i<directions.length;i++){
    const a=directions[i],b=directions[(i+1)%directions.length],edge=cross(a,b),sine=Math.hypot(...edge);
    if(sine>1e-15)integral+=Math.atan2(sine,dot(a,b))*dot(n,edge)/sine;
  }
  // Winding only changes sign. The pi bound is the full diffuse hemisphere;
  // clamping here only guards final floating-point roundoff, not quadrature.
  return Math.min(Math.PI,Math.max(0,Math.abs(integral)*.5));
}
