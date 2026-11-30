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
    caption: 'Look down on the sitter with the camera at the bottom. The longer arrow shows where the softbox points. The short arrow beside each card points out of its working face, toward the shadow cheek. Put tape at both ends of the board so you can keep its position and angle when you change the surface. Make the three photographs in your room.',
    images: [
      { src: './assets/lessons/passive-card-empty.svg', width: 320, height: 285, label: 'No card · room fill',
        alt: 'Overhead plan. The sitter faces the camera. One softbox in front and to camera left aims at the sitter. The space between the shadow cheek on camera right and a pale wall is open.' },
      { src: './assets/lessons/passive-card-white.svg', width: 320, height: 285, label: 'White card · same key',
        alt: 'The white board stands at the two floor marks on camera right, slightly forward of the sitter and between cheek and wall. Its white face points back toward the shadow cheek and can receive light from the key.' },
      { src: './assets/lessons/passive-card-black.svg', width: 320, height: 285, label: 'Black card · same marks',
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
    options: ['The black card needs a stronger flash of its own', 'The board added a return path in white, while little light was arriving from the wall behind it', 'The key moved closer in every frame'],
    answer: 1,
    explanation: 'White can return light that previously missed the face. Black can remove existing return light only where that light passes through the board’s position.'
  }
}, {
  id: 'two-seat-falloff',
  labPreparation: 'Use the lab to plan the key direction. Place the two seat marks and measure the exposure difference in your room.',
  title: 'Light two seats with one softbox',
  eyebrow: 'Family portraits in a small room',
  duration: '25 min',
  lightCount: 1,
  presetId: 'single-light',
  labFocus: 'A',
  labView: 'portrait',
  summary: 'Two people can sit beside each other and receive different amounts of light. Use one gray card at both seat marks to find a workable key distance before the family sits down.',
  studyBrief: {
    lookFor: 'Compare the same card at the two seat marks. In each pair, which position receives less light, and by how much?',
    change: 'Back the softbox away on its existing axis. Adjust manual flash power until the near-seat reference regains its original brightness.',
    keepFixed: 'Keep both marks, card angle and height, softbox aim, camera settings and ambient light fixed.'
  },
  comparison: {
    title: 'Measure from the middle of the softbox face',
    caption: 'Both plans use the same scale. The marks lie on the softbox axis at the same height as its center. Move a single card between them so the near target cannot cast a shadow on the far one. The camera stays to one side of this line, with a clear view of both marks.',
    images: [
      { src: './assets/lessons/two-seats-close.svg', width: 320, height: 350,
        label: 'Close position · near seat 1.20 m, far seat 1.80 m',
        alt: 'Plan with the two seat marks 0.60 m apart and the softbox face 1.20 m from the near mark, aimed along both marks.' },
      { src: './assets/lessons/two-seats-back.svg', width: 320, height: 350,
        label: 'Backed-up position · near seat 2.40 m, far seat 3.00 m',
        alt: 'Same two fixed marks at the same drawing scale, with the softbox moved 1.20 m farther away along its original axis.' }
    ]
  },
  sections: [
    {
      heading: 'Use one target twice',
      text: 'The lab opens a one-light portrait. The group comparison takes place in your room. Mark two chair positions 60 cm apart in the direction the key points. Put one matte gray card at seated cheek height, and move it from near to far between frames. Keep its face at the same angle to the key and visible to the camera. This removes skin tone, head turn and one sitter shading another from the first measurement.'
    },
    {
      heading: 'What the distances predict',
      text: 'For a point source, light at the far seat is predicted to be 1.17 stops below the near seat at distances of 1.20 and 1.80 m. At 2.40 and 3.00 m, the predicted gap shrinks to 0.64 stop. Both predictions compare the two seats within one setup. A broad emitting face and light returned by the room change the actual readings. Measure yours.'
    },
    {
      heading: 'Keep aim out of the distance test',
      text: 'Moving the stand straight backward keeps both marks on the same beam axis. Rotating the softbox on a fixed stand moves the marks into different parts of the beam. That changes beam coverage and is a separate feathering experiment. Once you know the distance effect, place your family as they will actually sit and check each face for light blocked by another person.'
    }
  ],
  exercise: {
    title: 'Match the near seat, then compare the far seat',
    steps: [
      'Use the AD300 and the S65T without its grid. Start the Zf in manual exposure at ISO 100, f/5.6, 1/125 s and fixed white balance. Set the flash to manual. A no-flash frame should leave the card dark enough that room light contributes little. Keep the same camera position and processing for all four frames.',
      'Aim the softbox along the marks, its face center at card height, 1.20 m from the nearer mark. Set flash power for a midtone card with headroom to increase power later. Photograph the near card. Move that same card to the far mark and photograph it again.',
      'Move the softbox straight back to 2.40 m from the near mark. Return the card to that mark and adjust only flash power to match the first near-card frame. Read the same patch using a RAW viewer with identical settings or compare incident flash-meter readings at the card. Keep the new power and photograph the far mark.',
      'Pair each far frame with its corresponding near frame and compare the gaps. If you have a flash meter, record the difference in stops. Then seat the family, allow room for each face to see the softbox, and make a final test. Keep the setup that gives the coverage and modeling you want.'
    ],
    success: 'Your contact sheet contains four labeled card frames. The two near frames match, so you can assess which key position gave more even coverage across the seats.'
  },
  quiz: {
    question: 'You moved the softbox back, restored the near-card exposure, and found the far card closer in brightness to the near one. What changed?',
    options: ['The extra 60 cm became a smaller fraction of the source distance', 'Backing up automatically focused the softbox beam', 'Fixed white balance brightened the farther seat'],
    answer: 0,
    explanation: 'The far seat began 50% farther from the key than the near one. At the second position it was only 25% farther away. Their illuminances therefore tend to be closer.'
  },
  references: [{ label: 'Kirk Tuck, Minimalist Lighting · printed pp. 33–35', url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ' }]
}];
