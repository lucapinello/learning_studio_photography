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
export const isSeated=pose=>pose==='seated'||pose==='seated-turn';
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

// Move the aim marks with the sitter, keeping all stands and wall targets fixed.
export function aimForPose(lights,previous,next){
  const change=poseDrop(previous)-poseDrop(next);
  if(!change)return lights;
  return lights.map(light=>{
    const t=light.target;
    if(!t||Math.abs(t[1])>.15)return light;
    const height=Math.round((t[2]+change)*1e6)/1e6;
    if(height<0||height>1.7)return light;
    return {...light,target:[t[0],t[1],height]};
  });
}
