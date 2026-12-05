import { cameraPositionFromOrbit } from './camera.js?v=0.7.63';

const referenceDirection = -60 * Math.PI / 180;
const referenceFloorDistance = 1.40;
const castShadowTarget = [0, 0, 0.89];
export const decodedPractice = [
  {
    id: 'rebuild-key-from-two-views',
    title: 'Rebuild a key from two views',
    eyebrow: 'Studio setup practice',
    duration: '12 min',
    summary: 'Make a record another photographer could use to put the softbox back. Use the brow and nose shadows to check the reconstruction.',
    presetId: 'single-light', labFocus: 'A', labShortcut: 'azimuth', labView: 'detail', labForm: 'feminine', labPose: 'neutral',
    labLights: [{
      id: 'A', x: referenceFloorDistance * Math.sin(referenceDirection),
      y: -referenceFloorDistance * Math.cos(referenceDirection), z: 1.80
    }],
    comparison: {
      title: 'Same floor mark, different shadows',
      focus: {label: 'Brow and nose', x: 49, y: 54, scale: 2.6},
      caption: 'Both frames use the female reference model, Chestnut hair on, and a 65 cm softbox at −60° and 1.40 m on the floor. Compare the shadow beneath the image-left brow and the slant of the shadow from the nose. At 1.50 m the source is closer to the face as well as lower.',
      images: [
        { src: './assets/lessons/rebuild-180.webp', label: 'Reference · 1.80 m centre height', alt: 'Close portrait with a dark shadow below the image-left brow and the nose shadow slanting across the opposite cheek.', width: 400, height: 500 },
        { src: './assets/lessons/rebuild-150.webp', label: 'Height error · 1.50 m centre height', alt: 'With the key lower, more light reaches the image-left eye and the nose casts a more sideways shadow.', width: 400, height: 500 },
        { src: './assets/lessons/rebuild-floor.webp', label: 'Floor plan · both frames', alt: 'Looking down, A is 60 degrees to camera left, at a floor distance of 1.40 metres from the sitter.', width: 400, height: 290 },
        { src: './assets/lessons/rebuild-elevation.webp', label: 'Side elevation · reference frame', alt: 'The reference light centre is 1.80 metres above the floor and 55 centimetres above the 1.25 metre eye target. The beam aims at the face.', width: 400, height: 290 }
      ]
    },
    studyBrief: {
      lookFor: 'Find the lower edge of the nose shadow and how much of the upper eyelid sits in the brow shadow.',
      change: 'Record the starting softbox position in a floor plan and a side view. Move A, rebuild its footprint, then restore its height.',
      keepFixed: 'Use the same sitter, pose, camera, modifier, flash output and Face aim for every frame.'
    },
    sections: [
      { heading: 'Record the footprint', text: 'Imagine asking someone else to set the stand while you stay at the camera. Give them the direction from the subject and the floor distance from the subject mark to the centre of the box projected onto the floor. Either value alone leaves several possible positions.' },
      { heading: 'Add the missing height', text: 'Fick pairs an overhead diagram with a perspective view. For this exercise, draw a plain side elevation so you can record height directly. Two sources can share a footprint and make different shadows. Mark the modifier’s centre above eye level and the point it faces. Include the sitter’s eye height if someone will reconstruct it with a different chair.' }
    ],
    exercise: {
      title: 'Diagnose one deliberate setup error',
      steps: [
        'Open the lab and let the reference portrait settle. A is selected. In Lights, read Direction around subject (−60°), Distance on floor (1.40 m) and Light centre height (1.80 m). The softbox aims at Face. Before moving it, sketch the footprint and side view and note where the brow and nose shadows end.',
        'Move A to a different direction and distance. Lower its centre to 1.50 m. Use only your footprint sketch to restore direction and floor distance, leaving the height at 1.50 m. Compare the nose and brow with your reference.',
        'Use the side view to restore the original centre height. The model’s eye anchor is 1.25 m, so the reference centre is 55 cm above the eyes. Check if the two shadow landmarks return to their original positions.',
        'Repeat with the AD300Pro II and S65T. Mark the sitter, the stand base and the point on the floor directly below the centre of the diffuser. Tilting the box can move its centre away from the stand. Record its height above the eyes and photograph the starting portrait. Rebuild the setup from your notes and compare the two photographs.'
      ],
      success: 'You can identify a wrong source height from the portrait even when the stand footprint is correct, then reproduce the starting shadows.'
    },
    quiz: {
      question: 'The stand is back at the correct floor direction and distance, but the brow shadow now extends lower. Which record helps find a possible placement error?',
      options: ['Height above the eyes and the aim point.', 'The distance from the stand base to the backdrop.', 'The diffuser diameter and the recorded flash output.'],
      answer: 0, explanation: 'The overhead measurements leave source elevation undetermined. With pose and camera fixed, compare the recorded height and aim to restore the direction seen by the face.'
    }
  },
  {
    id: 'place-cast-shadow', title: 'Move the camera to place the cast shadow',
    eyebrow: 'Camera position and shadows', duration: '12 min',
    summary: 'One flash casts the sitter’s shadow on a plain wall. Choose a camera position that tucks the head shadow behind the sitter or reveals it beside the shoulder.',
    presetId: 'single-light', labView: 'body', labPose: 'hand-hip', labForm: 'feminine', labFocus: 'A', labShortcut: 'cameraDirection',
    labRoom: { backdropY: 0.70 }, labBackground: 0.55,
    labCamera: {
      position: cameraPositionFromOrbit({ azimuth: -15, distance: 25 / 12, height: 0.89, target: castShadowTarget }),
      target: castShadowTarget, focalLength: 50
    },
    labLights: [{ id: 'A', x: -0.22, y: -1.40, z: 1.45, modifier: 'bare', size: 0.07, beam: 95, ev: 0.2, target: [0, 0, 1.25] }],
    references: [{ label: 'John Fick, Lighting for Studio Photography DECODED · printed pp. 61–62, PDF pp. 62–63', url: 'https://www.johnfickphotography.com/studio-lighting-decoded' }],
    relatedLessonIds: ['camera-perspective', 'posing-and-light'],
    studyBrief: {
      lookFor: 'At −15°, the head shadow mostly hides behind the sitter. A rounded patch of shadow shows left of the neck and gray wall shows inside the bent elbow. At +10°, a rounded head shadow appears above the image-right shoulder and the real elbow opening darkens.',
      change: 'In Camera, change Camera direction from −15° to +10°. This moves the taking camera around the sitter. The Direction around subject control in Lights moves the flash.',
      keepFixed: 'Leave the sitter in Hand on hip, the bare flash on its stand, and the wall at 0.70 m. Keep the 50 mm lens, camera height, distance and aim point fixed.'
    },
    sections: [
      { heading: 'Find the second outline', text: 'A head or elbow can hide part of its own shadow from the camera. Start at the edge of the hair and trace the wall beside it. Then look through the opening between the arm and the waist. Stepping sideways changes which part of the wall you see through that opening. The light and sitter keep casting the same shadow in the same place.' },
      { heading: 'Read the photograph beside its plan', text: 'On printed p. 61, Fick places a bent arm against a bright circular field. A dark cast shadow follows the elbow. The plan on p. 62 shows one spotlight head in line with the camera. Our two camera marks are a workshop variation using bare flash and a plain wall. Making Fick’s sharply defined circle would require a suitable optical spotlight.' }
    ],
    exercise: {
      title: 'Choose a camera mark for the shadow',
      steps: [
        'Open the lab at −15° Camera direction. The pictured frames use the female model with Chestnut hair on, Hand on hip and Upper body framing. Find the edge of the head shadow and note what shows between the elbow and waist. Predict which side of the head will reveal more shadow from the second mark.',
        'Use the guide button to reach Camera direction. Set it to +10°. Keep the 50 mm lens, Distance to aim point on floor and Camera height unchanged. Compare the head and the elbow opening again. Return to −15° to check the first composition.',
        'In the room, stand a sitter near a plain matte wall and place one bare flash on a stand slightly to the side of the camera axis. Mark the feet and stand. Choose a comfortable bent-arm pose and keep it through both frames.',
        'Mark two camera positions on an arc at the same distance from the sitter. Have the sitter keep looking at one fixed spot as you move. Use the same lens, camera height, exposure and aim point at both marks. Choose the frame that best hides or reveals the shadow. Point to one place where the sitter’s outline and its shadow meet or separate.'
      ],
      success: 'You can show how two camera positions change the overlap between a sitter and a shadow without moving either the sitter or the light.'
    },
    quiz: {
      question: 'The shadow of the head shows beside the sitter in your second frame. Only the taking camera changed position. What changed?',
      options: ['The flash cast its shadow on a different part of the wall.', 'The flash became a smaller source.', 'The camera now sees a part of the shadow that the sitter hid from the first mark.'],
      answer: 2, explanation: 'The flash and sitter determine where the shadow falls. The taking position determines which part of it the sitter hides in the frame.'
    }
  }
];
