export const reflectionPractice = [{
  id: 'portrait-prop-reflection',
  labPreparation: 'Place the face light in the lab. Use a real bottle and card to locate the reflection.',
  title: 'Move a reflection off a bottle label',
  eyebrow: 'Camera exercise with one flash', duration: '15 min',
  lightCount: 1, presetId: 'single-light', labFocus: 'A', labView: 'portrait',
  summary: 'Make a portrait for a maker who wants both their face and the name on a glossy bottle to read. Use the lab to plan the face light. Photograph the bottle and white card with your camera.',
  references: [
    { label: 'Christian Hough · Studio Photography and Lighting · chapter 5, figure 5.14', url: 'https://www.crowood.com/book/studio-photography-and-lighting/' },
    { label: 'Kirk Tuck · Minimalist Lighting · printed pp. 105–107', url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ' }
  ],
  studyBrief: {
    lookFor: 'Find the bright stripe on the glossy bottle. Check the lettering beneath it, then check the sitter’s eye and cheek.',
    change: 'Move one narrow white card from near the camera direction toward the side of the bottle. Keep the card lit by the same softbox.',
    keepFixed: 'Keep the bottle, label, sitter, camera, flash position and manual exposure fixed. Watch for any extra fill reaching the face.'
  },
  comparison: {
    title: 'Which part of the curve sends the card to the camera?',
    caption: 'These original top views follow one ray from the lit card to the camera. The dotted line is perpendicular to the bottle at the reflecting patch. It bisects the directions toward the card and camera. Moving the card farther sideways moves that patch toward the visible outline. The drawings assume a smooth cylinder and a distant camera. The width of a real stripe depends on the size of the bright surface as seen from the bottle.',
    images: [
      { src: './assets/lessons/prop-card-near.svg', width: 320, height: 278, label: 'Card nearer the camera direction', alt: 'Top view of a round bottle. Light from the white card reaches a patch near the front of the bottle and reflects toward the camera.' },
      { src: './assets/lessons/prop-card-side.svg', width: 320, height: 278, label: 'Card farther to the side', alt: 'The camera direction is fixed. Moving the white card to the right makes a patch closer to the bottle’s right outline reflect it toward the camera.' }
    ]
  },
  sections: [
    { heading: 'Start with a face light you like', text: 'Use the AD300 and S65T for a single soft key. Set a smooth, dark bottle upright beside the sitter at chest height. Choose lettering printed directly on a glossy surface or under a clear glossy label, and face it toward the camera. Keep it stationary on a small table while you test. Look through the camera for reflections already present from the softbox or windows. The lab can preview the sitter; it has no bottle or movable reflection card.' },
    { heading: 'Find the stripe you can move', text: 'Hold a narrow strip of white card vertically outside the frame. Place it where the softbox illuminates the side facing the bottle. From behind the camera, move the card slowly to the right until you see its reflection travel across the glossy surface. Withdraw and replace it once. A stripe that stays when the card leaves comes from a different bright surface.' }
  ],
  exercise: {
    title: 'Keep the lettering and the expression readable',
    steps: [
      'Fix the Zf position, exposure and white balance. Turn off the other flashes. Take a reference of the sitter and bottle without the card. Choose a letter on the label and a patch of cheek to compare.',
      'Introduce the lit white strip near the camera direction on image right. Move it until its reflection touches the lettering on the glossy surface. Make the first card frame.',
      'Move the card around the bottle toward image right, keeping its distance approximately constant and its white face lit. Stop when the highlight clears the lettering and still describes the curve. Make the second frame.',
      'Compare the chosen letter and cheek in all three frames. If the cheek brightened too, move a smaller card closer to the bottle and repeat. Put the bottle back in the sitter’s hand for the portrait and recheck the stripe from the taking position.'
    ],
    success: 'Two photographs show the highlight changing position at the same framing and facial lighting. In the final choice the lettering is clear. The no-card frame identifies which reflection you controlled.'
  },
  quiz: {
    question: 'A bright stripe still covers the label after you remove the card. What is the most informative next check?',
    options: ['Increase flash output while keeping everything in place.', 'From the camera, identify another bright surface reflected in that patch, such as the softbox.', 'Change aperture to move the stripe around the bottle.'],
    answer: 1, explanation: 'Removing the card isolates its contribution. A stripe that survives that change points to another reflecting source in the room.'
  }
}];
