const backgroundAngle = -115 * Math.PI / 180;
const publisher = 'https://www.crowood.com/book/studio-photography-and-lighting/';

export const backgroundShadowEdge = {
  id: 'background-shadow-edge', title: 'Control a shadow edge on the background',
  eyebrow: 'Two-light field study', duration: '20 min',
  summary: 'Cast a straight shadow beside the sitter. How far from the wall should the card sit to give you the edge you want?',
  presetId: 'soft-loop', labFocus: 'B', labShortcut: 'without',
  labForm: 'feminine', labPose: 'neutral', labView: 'portrait',
  labRoom: {backdropY: 1.8},
  labLights: [{
    id: 'B', role: 'Background flash', x: 1.41 * Math.sin(backgroundAngle), y: -1.41 * Math.cos(backgroundAngle), z: 1.25,
    target: [-0.70, 1.80, 1.12],
    modifier: 'bare', size: 0.08, beam: 60, ev: 0.8
  }],
  relatedLessonIds: ['relative-size', 'place-cast-shadow'],
  labPreparation: 'Isolate the face and background flashes. The lab has no card to move. Make the shadow edges in the room.',
  references: [{
    label: 'Christian Hough · Studio Photography and Lighting: Art and Techniques · chapter 4, One Light Setup 2 · PDF viewer pp. 189–192, fig. 4.2 on p. 190',
    url: publisher
  }, {
    label: 'Institute of Physics · Shadows and rays on a screen · teaching notes',
    url: 'https://spark.iop.org/shadows-and-rays-screen'
  }],
  studyBrief: {
    lookFor: 'Find the open wall on image left at shoulder height and the cheek beneath the eye on that side. Compare the wall edge and check that same cheek.',
    change: 'In the lab, compare Without B, B only and Full setup. In the room, try no card, then card-to-wall gaps of 12 cm and 45 cm.',
    keepFixed: 'Hold both flashes, head zoom, power, sitter and camera fixed. Align the middle of both card shadows with one mark.'
  },
  comparison: {
    title: 'How wide is the transition on the wall?',
    caption: 'These calculated diagrams show the same 24 cm wall strip. An ideal uniform 6 cm source faces the wall squarely from 1.20 m. The widths span the whole transition, centred at zero. These are workshop calculations. An off-axis flash head, reflected light and camera focus can give different widths in your photographs.',
    images: [
      {src: './assets/lessons/wall-edge-near.svg', width: 360, height: 218, label: 'Card 12 cm from the wall', alt: 'Calculated strip with a 0.67 cm transition between the shaded wall on the left and lit wall on the right. Its centre falls at zero on the wall scale.'},
      {src: './assets/lessons/wall-edge-far.svg', width: 360, height: 218, label: 'Card 45 cm from the wall', alt: 'At the same scale the full transition spans 3.60 cm around zero, between the same dark and light levels.'}
    ]
  },
  sections: [
    {heading: 'What the card hides from the wall', text: 'Move across the wall from the shaded side. First the card hides the entire flash head, then part of it, then none. The partially lit band is the penumbra. With the flash fixed, moving the card away from the wall widens that band.'},
    {heading: 'Read Hough’s projected pattern', text: 'For figure 4.2 Hough uses a patterned insert and a focused spotlight. PDF viewer p. 191 explains what the lens does. This workshop uses a plain flash and a freestanding card. Card-to-wall distance determines how wide the edge looks with the flash fixed.'},
    {heading: 'Place the card outside the picture', text: 'For one 85 mm full-frame example, use a vertical camera square to the wall from 3.60 m. Mark the wall 6 cm inside the left frame edge. Set B level with the mark, 90 cm to its left and 1.20 m forward, measured perpendicular to the wall. Start the card’s right edge 9 cm left of the mark at the 12 cm gap, or 34 cm left at the 45 cm gap. Keep the support farther left and check the frame.'}
  ],
  exercise: {
    title: 'Make three portraits with the face light fixed',
    steps: [
      'In the lab, B is selected. Choose Without B for A’s soft light on the cheek. B only shows a dark face against the lit wall on image left. Choose Full setup. Find the cheek again and compare the wall on either side of the shoulders.',
      'Frame 1 · No card. Pose a clothed sitter or stand-in against a matte wall. Use a soft key A for the face and aim bare B at a clear strip beside the shoulder. Check A alone for the cheek and any spill on the wall. With B alone, confirm the patch lights up and the face stays dark. Restore both. Mark the stands, sitter and camera. Lock manual output, head angle and zoom, eye focus, exposure and white balance. Make the reference with detail in the lit wall.',
      'Frame 2 · Card 12 cm from the wall. Support a straight-edged opaque card parallel to the wall between B and the mark, with its cutting edge vertical. Slide it sideways until the transition centres on the mark. Check that the card itself stays out of the framed strip. Make the second portrait.',
      'Frame 3 · Card 45 cm from the wall. Move the card toward B, then slide it sideways to centre the edge on the same mark. Make the third portrait. Compare the same strip and lit cheek in all three with identical processing and magnification. Choose the edge you want beside the shoulder.',
      'Optional width check. Switch A off, focus on the wall and photograph both card positions again. On the same horizontal line in each file, read unclipped shaded and lit values in the same linear RAW channel. Count the pixels from 10% to 90% of that rise. Restore A and eye focus for another portrait.'
    ],
    success: 'You can choose the card position for a narrower or broader edge beside the sitter and check that the face light stayed consistent.'
  },
  quiz: {
    question: 'The midpoint is on its mark, but the edge at 45 cm is too gradual. How can you narrow it with both flashes fixed?',
    options: ['Raise the background flash output.', 'Move the card closer to the wall and line the midpoint up again.', 'Aim the face softbox closer to the background.'],
    answer: 1, explanation: 'With the card closer to the wall, a shorter distance across the wall separates seeing none of the source from seeing all of it. Moving the card sideways puts that narrower edge back on the mark.'
  }
};
