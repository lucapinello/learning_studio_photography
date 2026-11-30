// Absolute facing angles, measured around the upright subject from front view.
const radians = degrees => degrees * Math.PI / 180;
export const facingStudies = {
  'side-profile': {bodyYaw: radians(-65), headYaw: radians(-88)},
  'over-shoulder': {bodyYaw: radians(106), headYaw: radians(43)}
};

// Right elbow, wrist and fingers in the schematic mannequin's body coordinates.
// Its vertical body scale is applied by both the studio plan and the fallback.
export const templeArm = [[-0.23, -0.19, 1.11], [-0.084, -0.148, 1.28], [-0.065, -0.10, 1.46]];

const straight = {bodyYaw: 0, headYaw: 0};
const threeQuarter = {bodyYaw: .4363, headYaw: .2618};
export function poseFacing(pose) {
  if (pose === 'three-quarter') return threeQuarter;
  return Object.hasOwn(facingStudies, pose) ? facingStudies[pose] : straight;
}
