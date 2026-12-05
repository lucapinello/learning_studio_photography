// Absolute facing angles, measured around the upright subject from front view.
const radians = degrees => degrees * Math.PI / 180;
// Negative pitch lifts the face around the left-to-right world axis.
export const upwardChinPitch = radians(-10);
export const forwardLeanPitch = radians(12);

// In the schematic's stage coordinates, front is −Y and height is Z.
export function schematicLeanOffset(height) {
  const lever = Math.max(0, height - 0.55);
  return [0, -Math.sin(forwardLeanPitch) * lever, (Math.cos(forwardLeanPitch) - 1) * lever];
}

export function rightShoulderLift(pose, form) {
  return pose === 'shoulder-lift' ? (form === 'feminine' ? .023 : .027) : 0;
}

// Blend the schematic sleeve's rise into the existing neckline and upper torso.
// x and z use the body profile's original coordinates, before its vertical scale.
export function shoulderContourRise(x, z, shoulderWidth, lift) {
  if (!lift || x >= -.08 || z <= .68) return 0;
  const outward = Math.min(1, (-x - .08) / (shoulderWidth - .08));
  const upper = Math.min(1, (z - .68) / .20);
  return lift * outward * outward * (3 - 2 * outward) * upper * upper * (3 - 2 * upper);
}

export function mannequinHeadPitch(pose) {
  if (pose === 'chin-up') return upwardChinPitch;
  return pose === 'chin-down' ? 0.09 : 0;
}
export const facingStudies = {
  'side-profile': {bodyYaw: radians(-65), headYaw: radians(-88)},
  'over-shoulder': {bodyYaw: radians(106), headYaw: radians(43)}
};

// Right elbow, wrist and fingers in the schematic mannequin's body coordinates.
// Its vertical body scale is applied by both the studio plan and the fallback.
export const templeArm = [[-0.23, -0.19, 1.11], [-0.090, -0.170, 1.28], [-0.065, -0.125, 1.46]];

export const seatDrop=.26;
export const isSeated=pose=>['seated','seated-turn','seated-lean','seated-elbow','seated-relaxed'].includes(pose);
export const poseDrop=pose=>isSeated(pose)?seatDrop:0;
const seatedTurn={bodyYaw:radians(32),headYaw:radians(6)};
const straight = {bodyYaw: 0, headYaw: 0};
const threeQuarter = {bodyYaw: radians(25), headYaw: radians(13)};
const turnedBack = {bodyYaw: threeQuarter.bodyYaw, headYaw: radians(-20)};
export const turnBackYaw = turnedBack.headYaw - threeQuarter.headYaw;
export function poseFacing(pose) {
  if (pose === 'seated-turn') return seatedTurn;
  if (pose === 'three-quarter') return threeQuarter;
  if (pose === 'three-quarter-turn-back') return turnedBack;
  return Object.hasOwn(facingStudies, pose) ? facingStudies[pose] : straight;
}

// Additional eye displacement for the two fitted rigs, rounded to the
// centimetre. The original seated translation still positions the stool.
export function seatOffset(pose){
  switch(pose){
    case 'seated-lean':return [0,-.16,-.04];
    case 'seated-elbow':return [-.03,-.28,-.14];
    case 'seated-relaxed':return [.04,-.02,0];
    default:return [0,0,0];
  }
}
export function poseMark(pose){
  const p=seatOffset(pose);
  p[2]-=poseDrop(pose);
  return p;
}

// Shared approximate silhouettes for placement and the compatibility figure.
// These heights are in the schematic's unscaled body coordinates.
export function seatedLimbs(pose,side){
  const elbow=pose==='seated-elbow',relaxed=pose==='seated-relaxed';
  const hanging=side>0&&(relaxed||elbow);
  const [x,y,z]=seatOffset(pose);
  const shoulder=[x*.75,y*.72,(z*.77+(relaxed?-side*.02:elbow?side*.015:0))/.663];
  let arm=[[side*.22,-.04,.81],[side*.125,-.16,.69],[side*.11,-.27,.62]];
  if(pose==='seated-lean')arm=[[side*.22,-.12,.77],[side*.125,side<0?-.25:-.21,.64],[side*.11,side<0?-.36:-.32,.54]];
  if(elbow&&side<0)arm=[[-.14,-.24,.62],[-.13,-.36,.84],[-.12,-.43,1.00]];
  if(hanging)arm=[[.27,elbow?-.22:-.08,.71],[.24,elbow?-.29:-.10,.49],[.24,elbow?-.32:-.13,.32]];
  const spread=side>0&&relaxed?.115:0;
  const leg=[[side*.09,0,.54],[side*.11+spread,-.32+spread*.25,.46],[side*.14+spread,-.30+spread*.25,-.02]];
  return {shoulder,arm,leg};
}

// Keep offsets from the subject mark and leave stands and wall aim alone.
export function aimForPose(lights,previous,next){
  const from=poseMark(previous),to=poseMark(next);
  if(from.every((v,i)=>v===to[i]))return lights;
  return lights.map(light=>{
    const t=light.target;
    if(!t||Math.abs(t[1]-from[1])>.15)return light;
    const target=t.map((v,i)=>Math.round((v+to[i]-from[i])*1e6)/1e6);
    if(target[2]<0||target[2]>1.7)return light;
    return {...light,target};
  });
}
