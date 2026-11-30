// Absolute facing angles, measured around the upright subject from front view.
const radians = degrees => degrees * Math.PI / 180;
// Negative pitch lifts the face around the left-to-right world axis.
export const upwardChinPitch = radians(-10);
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
export const templeArm = [[-0.23, -0.19, 1.11], [-0.084, -0.148, 1.28], [-0.065, -0.10, 1.46]];

const straight = {bodyYaw: 0, headYaw: 0};
const threeQuarter = {bodyYaw: radians(25), headYaw: radians(13)};
const turnedBack = {bodyYaw: threeQuarter.bodyYaw, headYaw: radians(-20)};
export const turnBackYaw = turnedBack.headYaw - threeQuarter.headYaw;
export function poseFacing(pose) {
  if (pose === 'three-quarter') return threeQuarter;
  if (pose === 'three-quarter-turn-back') return turnedBack;
  return Object.hasOwn(facingStudies, pose) ? facingStudies[pose] : straight;
}
