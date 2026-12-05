const authorPage = 'https://www.johnfickphotography.com/studio-lighting-decoded';
function reference(printedPages, pdfPages) {
  return [{label: `John Fick · Lighting for Studio Photography DECODED · 2012 · printed pp. ${printedPages}, PDF pp. ${pdfPages}`, url: authorPage}];
}
const cardId = 'two-passive-returns';
const monoId = 'monochrome-separation';

export const fickMiddleLessons = [{
  id: cardId, title: 'Find what each reflector adds', eyebrow: 'One flash, two reflectors', duration: '20 min',
  summary: 'A white board beside the sitter and a silver reflector below can both return the same flash. Make four portraits to find out which one earns its place.',
  lightCount: 1, presetId: 'single-light', labFocus: 'A', labView: 'detail', labPose: 'neutral', labForm: 'feminine',
  fieldPhotos: {
    slots: ['1 · Neither reflector', '2 · Upright white board alone', '3 · Low silver reflector alone', '4 · Both reflectors'],
    prompt: 'Use the same crop and processing. Start with the lit cheek on image left. If it shifts, check the head position, exposure and whether the reflector also reaches that cheek. Then compare the shadow cheek on image right and the strip of neck under the chin.',
    pairs: [
      {label: '1 vs 2 · What does white add?', slots: [0, 1]},
      {label: '1 vs 3 · What does silver add?', slots: [0, 2]},
      {label: '2 vs 4 · What does silver add to white?', slots: [1, 3]}
    ]
  },
  labLights: [{id: 'A', x: -1.13, y: 0, z: 1.65}],
  labPreparation: 'Inspect the unfilled cheek and chin in the lab. Set up the white and silver reflectors with a real sitter or stand-in for the four-frame test.',
  references: reference('65–66', '66–67'), relatedLessonIds: ['passive-card-fill', 'clamshell-beauty'],
  studyBrief: {
    lookFor: 'Compare the cheek below the eye on image right and the strip of neck immediately under the chin. Use the directly lit cheek on image left as a reference.',
    change: 'In the room, photograph the same face with neither reflector, the upright white board alone, the low silver reflector alone, then both together.',
    keepFixed: 'Keep the softbox, camera, sitter and manual exposure fixed. Give each reflector a repeatable mark and angle so you can remove and return it.'
  },
  comparison: {
    title: 'Which shadow can each reflector reach?',
    caption: 'The portrait is the workshop’s key-only reference. The two front-view sketches show where to start each separate field test. Their arrows show possible paths of returned light. The brightness you get depends on the surface, tilt, distance and room.',
    images: [
      {src: './assets/lessons/fick-cards-baseline.webp', width: 400, height: 500, label: 'Lab portrait · A alone', alt: 'With the softbox directly to camera left, the far cheek and neck below the chin sit in deep shadow.'},
      {src: './assets/lessons/fick-side-card.svg', width: 360, height: 300, label: 'Room · Upright white board alone', alt: 'Front-view sketch of a side key at image left and an upright white board beside the opposite cheek. An arrow points from the board toward that cheek.'},
      {src: './assets/lessons/fick-low-card.svg', width: 360, height: 300, label: 'Room · Low silver reflector alone', alt: 'Front-view sketch of the same key and a low silver reflector in front of the sitter. The tilted face of the reflector sends some light upward toward the underside of the chin.'}
    ]
  },
  sections: [
    {heading: 'Read the portrait and the plan', text: 'Printed p. 65 shows a close portrait with bright skin on image left and a shaded cheek on image right. On p. 66 the plan identifies one side softbox, a white reflector beside the sitter and a silver reflector lower in front. A finished photograph cannot tell you exactly how much each surface contributed. Removing one at a time lets you find out in your room.'},
    {heading: 'Aim the shiny surface', text: 'An upright matte white board scatters some of the light it receives back toward the face. A silver surface can be more directional. With the silver just below the frame, tilt its near edge until a test frame shows a return under the jaw. Use a stand or a helper so the sitter can keep their chin still. If either return misses the intended area, adjust that reflector alone, mark the new angle and start the four frames from the beginning.'}
  ],
  exercise: {
    title: 'Keep a four-frame contact sheet',
    steps: [
      'Open the lab. A is the only flash, a 65 cm softbox at −90° aimed at Face. Find the image-right cheek and the neck under the chin. These are the two places to follow in your own files.',
      'In the room, put the AD300Pro II and S65T to camera left. Mark the sitter and camera. Find room outside the composition for a white board beside the image-right cheek and a low silver reflector in front. Angle each to receive light from the softbox. Lock exposure, focus, white balance, pose and flash power.',
      'Make frame 1 with both reflectors away. For frame 2, place only the upright white board on its mark. Remove it. For frame 3, use only the low silver reflector. Leave it in place and return the white board to its mark for frame 4. Label the four frames before moving the kit.',
      'Compare frames 1–2 and 1–3 at the same two patches. For each reflector, note which patch lifts most, or record no visible change. Compare 4 with 2 to see what silver adds with white already in place. Check that the lit cheek stayed similar. Choose the simplest arrangement that gives the expression and chin shadow you wanted.'
    ],
    fieldRecord: {
      caption: 'Use the lit cheek on image left as your exposure check. Describe the two shadow areas in each file.',
      columns: ['Frame and reflectors', 'File ID', 'Shadow cheek · image right', 'Under the chin'],
      rows: [
        ['1 · Neither reflector', '', '', ''],
        ['2 · Upright white board alone', '', '', ''],
        ['3 · Low silver reflector alone', '', '', ''],
        ['4 · Both reflectors', '', '', '']
      ]
    },
    success: 'You can name what each reflector changed in your room and show whether adding the second one improved the portrait.'
  },
  quiz: {
    question: 'Which pair tells you what the low silver reflector adds when the upright white board is already helping?',
    options: ['Neither reflector and silver alone.', 'Silver alone and white alone.', 'White alone and both reflectors.'],
    answer: 2, explanation: 'The white board stays on its mark in both frames. Adding silver is the only change, so you can examine its additional effect on cheek and neck.'
  }
}, {
  id: monoId, title: 'Keep the sleeve edge in a monochrome portrait', eyebrow: 'Black-and-white portrait editing', duration: '12 min',
  summary: 'Two colors that look distinct can become nearly the same gray. Choose a monochrome mix for the boundary between a teal sleeve and a warm forearm.',
  lightCount: 1, presetId: 'single-light', labFocus: 'A', labView: 'portrait', labForm: 'feminine', labPose: 'neutral',
  labLights: [{id: 'A', x: -0.65, y: -1.00, z: 1.65}],
  labPreparation: 'Save the color portrait from the lab. The three lesson pictures show the comparison. Use a monochrome channel mixer in your editor to make your own versions.',
  references: reference('81–82', '82–83'), relatedLessonIds: ['skin-color-series', 'face-body-contours'],
  studyBrief: {
    lookFor: 'Start where the short sleeve ends on image left. Compare the shirt with the skin just below it. Check the bare gray wall beside the head as a neutral reference.',
    change: 'Make two grayscale versions of one color file. Give red most of the weight in one and blue most of the weight in the other.',
    keepFixed: 'Use the same original capture, crop, white balance, brightness and tone curve. Leave the channel mixer’s constant or offset at zero.'
  },
  comparison: {
    title: 'Follow the hem on image left',
    caption: 'Three versions of one workshop render. We mixed the exported 8-bit RGB channel values directly, then used that gray value in all three channels. Each mix totals 100%, so neutral pixels keep their value. An editor working in linear light or using color-range sliders can give different tones.',
    images: [
      {src: './assets/lessons/fick-mono-color.webp', width: 400, height: 500, label: 'Reference · Color', alt: 'Front-facing sitter in a teal shirt. The shirt sleeve ends against warm skin on image left, below a neutral gray wall.'},
      {src: './assets/lessons/fick-mono-red.webp', width: 400, height: 500, label: 'Red 80% · Green 15% · Blue 5%', alt: 'The image-left forearm is lighter than the sleeve. Follow the hem toward the torso where fabric meets skin.'},
      {src: './assets/lessons/fick-mono-blue.webp', width: 400, height: 500, label: 'Red 5% · Green 15% · Blue 80%', alt: 'The same skin and sleeve take on similar grays along the image-left hem as it approaches the torso. The facial outline and the neutral wall hold their positions.'}
    ]
  },
  sections: [
    {heading: 'Predict from the color frame', text: 'A warm forearm reflects proportionally more red light than the teal fabric beside it. Giving more weight to the red channel opens a tonal gap at the hem. Giving most weight to blue brings part of the sleeve much closer to the forearm. Use the neutral wall to check whether the whole picture shifted in brightness.'},
    {heading: 'Use the book as a visual prompt', text: 'On printed p. 81, Fick presents a pale-haired portrait with much of the hair and skin rendered in grays, with color still visible around the lips and eyes. The setup on p. 82 identifies three lights. Our single-flash portrait tests a different decision: how to keep the edge of colored clothing legible when converting the entire file to monochrome. Fick does not specify a channel mix on those pages.'}
  ],
  exercise: {
    title: 'Make two readings of the same sleeve',
    steps: [
      'Find the image-left sleeve hem in the three lesson pictures. Predict which mix preserves its boundary best. Compare the nearby forearm, then the clear patch of wall beside the head.',
      'Open the pictured lab setup. Keep Head and shoulders framing, the female reference model, Straight-on reference and A alone. Use Save portrait PNG once the preview settles. Make two copies of that color file in your editor.',
      'In a monochrome RGB channel mixer, set the first copy to 80% red, 15% green and 5% blue. Set the second to 5% red, 15% green and 80% blue. Use identical tone settings and zero offset for both. If you use an editor with different color-range sliders, move the warm and teal ranges in opposite directions and compare the same patches.',
      'Open the two versions at the same magnification. Trace the hem from the outside of the arm toward the torso. Compare its outer and inner ends. Where does the boundary first become hard to follow? Pick a mix for the clothing, then inspect the face before accepting it. Repeat with a real color portrait containing warm skin and a cool-colored sleeve, developing both copies from the same file.'
    ],
    success: 'You can show a local change in the separation between skin and cloth while the neutral wall stays steady, and choose a monochrome treatment for the portrait.'
  },
  quiz: {
    question: 'The neutral wall stays the same gray while the teal sleeve becomes lighter relative to the forearm. What best explains this comparison?',
    options: ['The key moved closer to the sleeve between the photographs.', 'A brighter wall changed the camera’s automatic exposure.', 'The monochrome mix weighted the two colors differently.'],
    answer: 2, explanation: 'Both versions use the same exposure and pixels. Changing channel weights changes the gray assigned to a colored surface while a neutral pixel retains its value when those weights sum to one.'
  }
}];

export const fickMiddleReadings = [{
  id: 'fick-two-reflectors', title: 'Account for both passive returns', pages: 'Printed pp. 65–66 · PDF pp. 66–67',
  pdfPage: 66, lessonId: cardId, fit: 'Adaptable',
  takeaway: 'The close portrait and facing plan pair a side softbox with an upright white reflector and a lower silver one. The plan supplies their positions. A single finished picture cannot isolate the contribution of either reflector.',
  exercise: 'Photograph neither reflector, white alone, silver alone and both. Follow the shadow cheek and the underside of the chin through all four frames. Decide which surfaces to keep.',
  kitNote: 'Use the AD300Pro II and S65T plus a white board and silver reflector in the room. The lab provides the one-light reference.'
}, {
  id: 'fick-monochrome-edge', title: 'Read separation after removing color', pages: 'Printed pp. 81–82 · PDF pp. 82–83',
  pdfPage: 82, lessonId: monoId, fit: 'Adaptable',
  takeaway: 'A styled portrait combines pale gray hair and skin with small areas of color. The facing plan names a gridded beauty dish, softbox and background snoot. The book gives no channel-mixer recipe for this picture.',
  exercise: 'Use one original color portrait. Compare two full monochrome conversions at a sleeve and forearm. Find a treatment that keeps the edge as legible as your brief requires.',
  kitNote: 'Use the lab color PNG or a single-flash color portrait made with the Zf. Make the two conversions in an image editor. This workshop tests the conversion using a different portrait and lighting arrangement.'
}];
