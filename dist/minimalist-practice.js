// Original workshop practice informed by Kirk Tuck's discussions of reflector panels and group exposure.
export const minimalistPractice = [{
  id: 'passive-card-fill',
  labPreparation: 'Set the key and choose the shadow cheek in the lab. Compare the white and black cards beside a real sitter.',
  title: 'Shape the shadow cheek with a card',
  eyebrow: 'One flash in a small room',
  duration: '20 min',
  lightCount: 1,
  presetId: 'single-light',
  labFocus: 'A',
  labView: 'detail',
  labPose: 'neutral',
  summary: 'See how much fill your room already provides. Compare three photographs made with the same key and a white or black surface beside the sitter.',
  comparison: {
    title: 'Where should the card stand?',
    caption: 'Look down on the sitter with the camera at the bottom. The longer arrow shows where the softbox points. The short arrow beside each card marks its orientation toward the shadow cheek. The black card blocks reflected light. Put tape at both ends of the board so you can keep its position and angle when you change the surface. Make the three photographs in your room.',
    images: [
      { src: './assets/lessons/passive-card-empty.svg', width: 320, height: 285, label: 'No card · room fill',
        alt: 'Overhead plan. The sitter faces the camera. One softbox in front and to camera left aims at the sitter. The space between the shadow cheek on camera right and a pale wall is open.' },
      { src: './assets/lessons/passive-card-white.svg', width: 320, height: 285, label: 'White card · arrow shows facing',
        alt: 'The white board stands at the two floor marks on camera right, slightly forward of the sitter and between cheek and wall. Its white face points back toward the shadow cheek and can receive light from the key.' },
      { src: './assets/lessons/passive-card-black.svg', width: 320, height: 285, label: 'Black card · arrow shows facing',
        alt: 'The same camera, sitter, light and two floor marks. The matte black face now points toward the shadow cheek, with the pale wall behind the card.' }
    ]
  },
  studyBrief: {
    lookFor: 'Compare the brightness of the cheek below the far eye. Check that the nose shadow still points in the same direction.',
    change: 'In the room, photograph the face with no card, then with the white and black sides in the same marked position.',
    keepFixed: 'Keep the key, manual flash output, head angle, camera exposure and white balance fixed across all three photographs.'
  },
  sections: [
    {
      heading: 'First read the room',
      text: 'Open the one-light lab to locate the shadow cheek and trace the nose shadow. Then repeat that key position with the AD300 and 65 cm S65T in your room. A pale wall, door or curtain on the far side of the face may already reveal detail there. The app has no movable reflector card. Make the card comparisons with your camera.'
    },
    {
      heading: 'Give the key a return path',
      text: 'Stand a matte white board just outside the frame on the shadow side, roughly level with the cheek. From the sitter’s place, check that the white surface faces them and receives some light from the softbox. Moving the board slightly forward or rotating it can help it catch the key. Choose its position before starting the comparison.'
    },
    {
      heading: 'Take away a reflection',
      text: 'Cover the same board with matte black cloth or turn it to a black face. Between a pale wall and the sitter, the dark surface can block part of the room’s return light. A darker cheek than in the no-card frame shows negative fill. In a dark room the black and no-card frames may look alike. That result tells you how little the room was contributing.'
    }
  ],
  exercise: {
    title: 'Make a three-frame contact sheet',
    steps: [
      'Set A on the camera-left side and switch off the other flashes. Choose one exposure and white balance on the Zf. Mark the sitter and stand positions. Make the no-card frame.',
      'Put the white board on the shadow side about 40 cm from the cheek as a starting point. Keep it outside the picture and clear of the key’s direct path to the face. Check that the white side can see both the softbox and the cheek. Mark both ends on the floor and make the white-card frame.',
      'Use the black face at the same angle and distance. Keep the sitter looking at the same mark. Make the black-card frame before changing any settings.',
      'Lay the frames side by side. Rank the cheek below the far eye from lightest to darkest, allowing a tie. Check the lit cheek as a control. If both cheeks shifted together, repeat with the subject and manual exposure locked.'
    ],
    success: 'You can point to a change in the shadow cheek and say whether the white card added visible fill, the black card removed room fill, or the camera showed little difference.'
  },
  quiz: {
    question: 'The white card brightens the far cheek, but the black card looks like the no-card frame. What is a plausible explanation?',
    options: ['Black and white both reflect as much light as the wall did.', 'The black surface cancels the key as well as the wall reflection.', 'White adds light. The wall returned very little.'],
    answer: 2,
    explanation: 'White can return light that previously missed the face. Black can remove existing return light only where that light passes through the board’s position.'
  }
}, {
  // Keep the original ID so saved observations, book links and setups still resolve.
  id: 'two-seat-falloff',
  title: 'Give one sitter room to move',
  eyebrow: 'Exposure across a movement',
  duration: '15 min', lightCount: 1,
  presetId: 'single-light', labFocus: 'A', labShortcut: 'distance',
  labView: 'detail', labForm: 'feminine', labPose: 'neutral',
  labLights: [{id: 'A', x: -1.2 / Math.SQRT2, y: -1.2 / Math.SQRT2, z: 1.25}],
  summary: 'A sitter shifts 60 cm away from the key. How can you keep the face closer to its starting brightness? Rehearse with one stationary model by moving the light instead.',
  studyBrief: {
    lookFor: 'Follow the cheek on image left. Which pair shows the smaller loss of brightness when the gap grows by 60 cm?',
    change: 'Set Distance on floor to 1.20 then 1.80 m at 0 EV. Make a second pair at 2.40 then 3.00 m, both at +2 EV.',
    keepFixed: 'Keep A at −45°, centre height 1.25 m and Aim at Face. Keep pose, camera, modifier and output within each pair fixed.'
  },
  comparison: {
    title: 'The same 60 cm shift, twice',
    focus: {label: 'Lit cheek', x: 42, y: 55, scale: 2.6},
    caption: 'Compare frames 1 and 2, then 3 and 4. The lit cheek changes less in the second pair. The wall also changes when the lamp moves. Use the cheek for this test.',
    images: [
      ['120', '1 · 1.20 m at 0 EV', 'A bright cheek on image left and a soft shadow beside the nose.'],
      ['180', '2 · 1.80 m at 0 EV', 'The lit cheek is noticeably darker after the first move.'],
      ['240', '3 · 2.40 m at +2 EV', 'Extra output brings the cheek close to its first tone. The wall is lighter.'],
      ['300', '4 · 3.00 m at +2 EV', 'The cheek loses less brightness than it did between frames one and two.']
    ].map(([cm, label, alt]) => ({src: './assets/lessons/falloff-mark-' + cm + '.webp', width: 400, height: 500, label, alt}))
  },
  sections: [
    {heading: 'Rehearse the distance change', text: 'In this studio the sitter stays still. Move A directly away along its existing line. The light centre and face target are both 1.25 m high, so the floor distance equals the distance to that target. This reproduces the change in direct light at the face. Moving a real sitter also changes framing and their position relative to the wall.'},
    {heading: 'Why the second pair is closer', text: 'At 1.20 m another 60 cm adds 50% to the distance. At 2.40 m it adds 25%. For a point source the corresponding losses are about 1.17 and 0.64 stops. The softbox has area and a room can return light, so use those numbers as predictions. Doubling the initial distance calls for roughly four times the output, or +2 EV.'},
    {heading: 'Choose your compromise', text: 'More working distance buys consistency if the sitter moves. It also makes the same box look smaller from the face and can sharpen the nose shadow. Check that your flash has enough output before choosing the farther position.'}
  ],
  exercise: {
    title: 'Compare two pairs of portraits',
    steps: [
      'Keep the opening frame at 1.20 m and 0 EV. Change only Distance on floor to 1.80 m. Keep that frame and compare the same patch of lit cheek.',
      'Set A to 2.40 m and +2 EV. Compare the cheek with the first image. Write down how much the cheek darkened in the first pair before you choose Clear frames. Keep the new starting frame. Keep +2 EV and move A to 3.00 m. Keep the last frame and compare.',
      'Compare the two changes in cheek brightness. Ignore the wall. If your room is too small, use the illustrated second pair.',
      'With your camera, put one sitter or one gray card at two marks in turn, 60 cm apart along the beam. Keep the flash fixed during each pair. Back it up for the second pair and match the first mark with power before repeating.'
    ],
    success: 'Choose a working distance for a sitter who moves and name one cost in softness or flash power.'
  },
  quiz: {
    question: 'Why does another 60 cm usually matter less at 2.40 m than at 1.20 m?',
    options: ['It is a smaller fraction of the distance.', 'The same softbox subtends a larger angle farther away.', 'The wall begins receiving less light relative to the face.'],
    answer: 0,
    explanation: 'The relative increase drops from 50% to 25%. Direct light still falls, but the change in stops is smaller.'
  },
  relatedLessonIds: ['distance-falloff', 'movement-endpoint'],
  references: [{ label: 'Kirk Tuck, Minimalist Lighting · printed pp. 33–35', url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ' }]
}];
