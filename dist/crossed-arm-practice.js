import { cameraPositionFromOrbit } from './camera.js?v=0.7.63';

const target = [0, 0, 0.89];

export const crossedArmPractice = {
  id: 'crossed-arm-view', title: 'Choose a camera angle for folded arms',
  eyebrow: 'One-light posing study', duration: '10 min',
  summary: 'With the sitter’s arms comfortably folded, move the camera around them. Which view shows the upper hand more clearly? Which reveals more of the tucked hand?',
  presetId: 'single-light', labFocus: 'A', labShortcut: 'cameraDirection',
  labForm: 'feminine', labPose: 'arms-crossed', labView: 'body',
  labLights: [{id: 'A', x: 0, y: -1.13, z: 1.84, size: .8, ev: .35, target: [0, 0, 1.05]}],
  labCamera: {
    position: cameraPositionFromOrbit({azimuth: -32, distance: 25 / 12, height: 0.89, target}),
    target, focalLength: 50
  },
  relatedLessonIds: ['posing-and-light'],
  studyBrief: {
    lookFor: 'Trace each forearm from elbow to wrist. Compare the visible width of the upper hand, then look for the lower hand where it tucks under the opposite arm.',
    change: 'Use Find camera direction to move from −32° through 0° to +32°. Keep the two side views.',
    keepFixed: 'Leave the pose, softbox, camera height, lens and distance to the sitter unchanged. Keep both elbows and wrists inside each frame.'
  },
  comparison: {
    title: 'Which viewpoint shows enough of both hands?',
    focus: {label: 'Wrists and fingers', x: 50, y: 65, scale: 1.55},
    caption: 'Follow the upper wrist from left to right through the three pictures. Then read them in reverse, watching the tucked fingers. The 80 cm softbox stays in front at 1.84 m, angled down toward the fold.',
    images: [
      {src: './assets/lessons/crossed-arm-left.webp?v=0.8.3', focusX: 66, width: 400, height: 500, label: '−32° · Upper hand broad', alt: 'The upper hand rests across the opposite arm. Its broad back and fingers are easy to follow, with the lower hand tucked underneath.'},
      {src: './assets/lessons/crossed-arm-centre.webp', width: 400, height: 500, label: '0° · Straight ahead', alt: 'The front view shows the upper hand across the shirt and the lower fingers beneath the forearm.'},
      {src: './assets/lessons/crossed-arm-right.webp?v=0.8.3', focusX: 34, width: 400, height: 500, label: '+32° · Follow the lower fingers', alt: 'From the opposite camera mark, the upper hand appears edge-on. The lower fingers extend to image right below the wrist. The fingertips are partly hidden.'}
    ]
  },
  sections: [
    {heading: 'Read the overlap at each wrist', text: 'Start at the elbow and follow the sleeve or bare forearm into the hand. At −32° the back of the upper hand spreads across the opposite arm. At +32° that hand turns edge-on to the camera. More of the tucked hand comes into view below it, still in shadow. If either hand disappears, try the straight-on view before asking the sitter to adjust.'},
    {heading: 'Let the sitter choose the fold', text: 'In her Canon posing guide, Laura Tillinghast suggests casually crossed arms as a comfortable starting pose. Invite the sitter to fold their arms as they usually do and let their shoulders settle. Try the two side views and a straight-on view. You can explore the overlap while the sitter keeps their wrists at a comfortable angle.'}
  ],
  exercise: {
    title: 'Keep two views of the same fold',
    steps: [
      'Open the pictured setup. The camera starts at −32°, with Arms crossed and Upper body framing. Only A is on, with the 80 cm softbox aimed at 1.05 m. When the portrait settles, choose Keep frame for the first view.',
      'Choose Find camera direction and set Camera direction to 0°. Check whether you can follow both wrists. Continue to +32°. Keep the lens at 50 mm and leave the other camera controls alone. Choose Keep frame again, then Compare my frames. Use Left and Right to follow the same upper wrist and tucked hand. If both slots were already in use, pick which stored frames to replace or use the three lesson pictures.',
      'In the room, invite a relaxed fold and leave the feet, shoulders and softbox on their marks. Choose a lens, such as an 85 mm if available. Find a distance that includes both elbows and wrists. Use a suitable offset support with a counterweight and a clear path for the lens. Check the frame edges from all three views. Mark two camera positions on opposite sides at that same distance from the sitter.',
      'Photograph from each mark with the same lens, height, aim point and manual exposure. Refocus on the near eye for each. Pick the frame that best shows the hand you want to emphasize and note what you can still see of the other hand.'
    ],
    success: 'You can choose a viewpoint for one hand and describe how much of the other hand remains visible in that frame.'
  },
  quiz: {
    question: 'At +32° the upper hand reads as a narrow edge. You want to show its broad back while keeping the sitter comfortable in the same pose. What would you try first?',
    options: ['Increase flash output from the same camera mark.', 'Move the camera back toward the −32° mark.', 'Ask the sitter to twist the upper wrist toward the lens.'],
    answer: 1, explanation: 'Moving around the fold changes the outline and overlap of the hands. The −32° view already shows the broad back of the upper hand at the same flash setting.'
  }
};
