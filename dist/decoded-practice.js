// An original reconstruction exercise inspired by the two diagram views in
// John Fick's Lighting for Studio Photography DECODED, printed pages 15–16.
const referenceDirection = -60 * Math.PI / 180;
const referenceFloorDistance = 1.40;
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
        'Repeat with the AD300Pro II and S65T. Mark the sitter and stand positions, write the box height relative to the actual eyes, and photograph the starting portrait. Rebuild the setup from your notes and compare the two photographs.'
      ],
      success: 'You can identify a wrong source height from the portrait even when the stand footprint is correct, then reproduce the starting shadows.'
    },
    quiz: {
      question: 'The stand is back at the correct floor direction and distance, but the brow shadow now extends lower. Which record helps find a possible placement error?',
      options: ['The softbox centre height relative to the eyes and its aim.', 'The floor sketch alone.', 'The flash manufacturer’s maximum power rating.'],
      answer: 0, explanation: 'The overhead measurements leave source elevation undetermined. With pose and camera fixed, compare the recorded height and aim to restore the direction seen by the face.'
    }
  }
];
