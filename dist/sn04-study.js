export const sn04Study = {
  id: 'sn04-spot-size', title: 'Resize an SN-04 wall spot',
  eyebrow: 'Backdrop control', duration: '15 min', lightCount: 2,
  summary: 'Make a small pool of light wider without brightening the face. Move the snoot first, then recover the brightness at the centre of the pool.',
  presetId: 'sn04-wall', labFocus: 'A', labShortcut: 'distance',
  labForm: 'feminine', labPose: 'neutral', labView: 'portrait',
  labBackground: 0.12, labRoom: {backdropY: 1.8}, labStartingFlashes: ['A', 'B'],
  labLights: [
    {id: 'A', role: 'Wall spot', modifier: 'snoot', size: 0.08, beam: 14, x: 0, y: 1.20, z: 1.25, target: [0.30, 1.80, 1.25], ev: -1.4},
    {id: 'B', role: 'Soft key', modifier: 'softbox', size: 0.80, x: -0.80, y: -0.80, z: 1.65, target: [0, 0, 1.25], ev: 0}
  ],
  references: [{
    label: 'Godox Photography Lighting Catalogue · AD300Pro II modifier specifications · PDF p. 22, printed p. 42',
    url: 'https://www.godox.com/Downloads/Godox_Photography_Lighting_Catalogue_EN.pdf#page=22'
  }],
  relatedLessonIds: ['narrow-beams', 'background-shadow-edge'],
  fieldPhotos: {
    slots: ['0.60 m', '1.20 m', '1.20 m matched'],
    prompt: 'Use the same crop for all three shots. At equal power, compare the spot centres. At matched centres, follow the edges. Check the lit cheek in both pairs.',
    pairs: [
      {label: '1 vs 2 · Equal power', slots: [0, 1]},
      {label: '1 vs 3 · Matched centres', slots: [0, 2]}
    ]
  },
  studyBrief: {
    lookFor: 'Compare the wall spot on image right with the lit cheek on image left. Which one changes?',
    change: 'Move A’s Distance on floor from 1.20 m to 0.60 m. Then raise only A’s Relative output from −1.4 to +0.2 EV.',
    keepFixed: 'Leave B, the camera, sitter, wall, A’s height, beam spread and aim point in place.'
  },
  comparison: {
    title: 'Watch the edge, then the centre',
    caption: 'These workshop renders label the gap from A to the wall. Compare the first two centres at equal power. Compare the first and last edges at similar centre brightness.',
    images: [
      {src: './assets/lessons/sn04-near.webp', width: 400, height: 500, label: '0.60 m to wall · −1.4 EV', alt: 'A small bright spot sits to the right of the head, well clear of the shoulder. The cheek on image left catches the soft key.'},
      {src: './assets/lessons/sn04-far.webp', width: 400, height: 500, label: '1.20 m to wall · −1.4 EV', alt: 'The spot spreads toward the head and shoulder. Its centre dims while the lit cheek looks the same.'},
      {src: './assets/lessons/sn04-matched.webp', width: 400, height: 500, label: '1.20 m to wall · +0.2 EV', alt: 'The broad spot regains almost the original centre brightness and reaches close to the shoulder. The cheek stays steady.'}
    ]
  },
  sections: [
    {heading: 'Give each flash one job', text: 'Put B, the V100, in the Lapgood 80 cm softbox on a compatible Bowens speedlight bracket. Light the face from camera left. Fit the SN-04 to A, the AD300Pro II, using the AD-AS adapter specified by Godox. The AK-R1 kit has a separate small snoot. Keep A hidden behind the sitter and aim it at the wall.'},
    {heading: 'Measure from the right end', text: 'The sitter is 1.80 m from the wall. Distance on floor measures from the sitter to A. Sliding A toward the sitter gives the beam more room to spread before it hits the wall. Aim 30 cm to camera right of the centre line, at the flash height of 1.25 m. The light travels diagonally to that mark, so doubling the wall gap does not quite double its path.'}
  ],
  exercise: {
    title: 'Match the centre in three frames',
    steps: [
      'Open the lab in Full setup. A starts at 180°, 1.20 m from the sitter and −1.4 EV. For the pictured hair choose Hair on and Chestnut. Note the spot’s width and the lit cheek. Let the portrait finish refining before you choose Keep frame if you have two free slots.',
      'Choose Find A’s floor distance. Set Distance on floor to 0.60 m. The lab keeps the beam aimed at the same wall mark. Look for the fainter outer edge before changing power.',
      'Raise A’s Relative output to +0.2 EV. Compare the spot with the first frame. Once the image settles, use Keep frame and Compare my frames or the pictures above. Check the cheek again.',
      'In the room, lock camera exposure and B. Start low on A and leave room to raise its power. Make the same three photographs, re-aiming at the mark after the move. Adjust A until the centre matches by eye or meter. Measure each spot at the same visible edge. The lab’s 14° beam is illustrative. Record your SN-04 coverage and power settings. Use Compare your camera photos to check both pairs.'
    ],
    fieldRecord: {
      caption: 'Measure the spot across its centre. Check the same cheek in all three photographs.',
      columns: ['Wall gap', 'A power', 'Width (cm)', 'Centre and cheek'],
      rows: [['0.60 m', '', '', ''], ['1.20 m', '', '', ''], ['1.20 m matched', '', '', '']]
    },
    success: 'You can widen the spot, recover its centre brightness and show that the face stayed consistent.'
  },
  quiz: {
    question: 'The spot is wide enough but its centre is too dim. The face looks right. What would you adjust first?',
    options: ['Move A closer to the wall.', 'Increase only A’s manual output.', 'Open the camera aperture.'],
    answer: 1, explanation: 'Raising A keeps its position and beam angle fixed. Moving it closer would shrink the pool. Opening the aperture would brighten the face as well.'
  }
};
