const lessonId = 'opposite-color-hair-edges';

export const fickLateStudies = [{
  id: lessonId, title: 'Give each hair edge its own color',
  eyebrow: 'Salon portrait lighting', duration: '12 min', lightCount: 3,
  summary: 'Can you remove the blue from one hairline and leave the red on the other? Trace each rear flash along the hair, ear and neck while a neutral key holds the face.',
  presetId: 'single-light', labFocus: 'B', labShortcut: 'without',
  labForm: 'feminine', labPose: 'neutral', labView: 'detail', labBackground: 0.08,
  labStartingFlashes: ['A', 'B', 'C'],
  labLights: [
    {id: 'A', role: 'Neutral key', x: 0.48, y: -1.10, z: 1.55, modifier: 'softbox', size: 0.65, ev: -0.2, target: [0, 0, 1.25]},
    {id: 'B', role: 'Blue hair edge', x: -0.75, y: 0.64, z: 1.62, modifier: 'bare', beam: 30, size: 0.08, ev: 1.8, gel: '#50a5ff', target: [-0.10, 0, 1.33]},
    {id: 'C', role: 'Red hair edge', x: 0.75, y: 0.64, z: 1.62, modifier: 'bare', beam: 30, size: 0.08, ev: 1.8, gel: '#ff6554', target: [0.10, 0, 1.33]}
  ],
  references: [{label: 'John Fick, Lighting for Studio Photography DECODED · printed pp. 129–130, PDF pp. 130–131', url: 'https://www.johnfickphotography.com/studio-lighting-decoded'}],
  relatedLessonIds: ['third-light', 'color-spill'],
  studyBrief: {
    lookFor: 'Trace each colored edge from the crown down to the ear. Then look at the middle of the forehead, where the neutral light falls.',
    change: 'Start with all three flashes. Predict which edge will lose its color in Without B. Return to Full setup, select C and try Without C.',
    keepFixed: 'Keep A on throughout. Leave the white balance, camera, hair, pose, light positions and outputs alone.'
  },
  comparison: {
    title: 'Which flash paints which edge?',
    caption: 'A stays on in all three workshop renders. In the middle frame, follow the blue down image left and red down image right. Compare the forehead and nose tip across all three frames.',
    images: [
      {src: './assets/lessons/fick-hair-red-edge.webp', width: 400, height: 500, label: 'Without B · red on image right', alt: 'Red catches the hair on the right above the ear. The left hairline is dark and the left side of the neck has lost the blue light.'},
      {src: './assets/lessons/fick-hair-both-edges.webp', width: 400, height: 500, label: 'Full setup · both edges', alt: 'A blue strip follows the left hairline to the ear and neck. Red outlines the hair on the right. The forehead and nose tip retain their neutral light.'},
      {src: './assets/lessons/fick-hair-blue-edge.webp', width: 400, height: 500, label: 'Without C · blue on image left', alt: 'The left hairline and neck still catch blue. The red strip above the right ear disappears while the front of the face stays lit.'}
    ]
  },
  sections: [
    {heading: 'Put each color on its own side', text: 'For a salon commission, Fick describes two filtered flashes behind the model and a gridded beauty dish lighting from the front. Our variation uses a 65 cm softbox for the face. Set a small flash behind each side of the head. Look from the camera as you aim each toward the edge of the hair nearest that flash.',
      illustration: {src: './assets/lessons/fick-gel-hair-plan.svg', width: 360, height: 310,
        alt: 'Top view. Neutral A stands in front at camera right. Blue B behind at camera left and red C behind at camera right aim inward at opposite edges of the sitter’s hair.',
        caption: 'Workshop floor plan. Read left and right from the camera mark.'}},
    {heading: 'Decide where the tint may fall', text: 'In this close portrait the blue also reaches the left ear, neck and shoulder. The red reaches the opposite ear. Pick one skin area that should retain the key’s color, such as the centre of the forehead. If a real test frame shows unwanted tint there, remove one rear flash at a time to identify the source. Turn that flash outward a little or flag its spill, then recheck the hair and skin.'}
  ],
  exercise: {
    title: 'Diagnose a missing color',
    steps: [
      'Open the lab. The female model faces the camera in Hair and face detail. For the pictured reference, open Hair & tone and choose Hair on and Chestnut. Starting in Full setup, find the two colored edges and the neutral forehead.',
      'With B selected, choose Without B. Observe the hair above the ear on image left. Choose Full setup to bring the blue back. Select light C, choose Without C and inspect the same landmarks on image right. Return to Full setup.',
      'In the room, mark the camera and sitter. Light the face with your softbox and lock white balance and exposure. Mark a rear position on each side. With one compatible gel holder, make a blue-edge frame at the left mark, then move that flash to the right mark, fit red and make a second frame. Keep A in place throughout.',
      'If both rear flashes have securely fitted gels and can fire together, make the third frame with both edges at once. Compare the two sides of the head, then compare your chosen neutral skin patch. Note which flash you would redirect first if color crosses it.'
    ],
    success: 'You can name the flash responsible for either colored edge, show where its color also reaches skin, and identify a facial landmark the neutral key keeps consistent.'
  },
  quiz: {
    question: 'The left hair edge is the blue you wanted, but the left cheek is too blue. Which test identifies the source while preserving the facial reference?',
    options: ['Warm the camera white balance until the cheek looks neutral.', 'Leave the key on and omit the blue rear flash for one frame.', 'Turn off the neutral key and raise both rear flashes.'],
    answer: 1, explanation: 'Removing B alone shows its contribution to the cheek and hairline. Keep the other lights fixed while you adjust B’s aim or flag to reduce the spill.'
  }
}];

export const fickLateReadings = [{
  id: 'fick-opposite-color-hair-edges', title: 'Separate two colors at the hairline',
  pages: 'Printed pp. 129–130 · PDF pp. 130–131', pdfPage: 130, lessonId, fit: 'Adaptable',
  takeaway: 'Fick’s salon commission pairs a neutral front key with two different colors arriving from behind the model. The lighting account is on p. 129 and the finished photograph is on p. 130.',
  exercise: 'Keep the face light on. Remove each rear flash in turn to trace its color through the hair, ear and neck. Pick one patch of skin that should keep the same color.',
  kitNote: 'Use the S65T for the face. One gel holder can make the two separate edge tests. For both edges in a single exposure, each rear flash needs a securely fitted compatible gel.'
}];
