// Each illustration is a direct render of the workshop character. The build
// script records the full lighting setups and camera used for these frames.
function image(file, label, alt) {
  return { src: './assets/lessons/' + file, label, alt, width: 400, height: 500 };
}

const keyHeight = {
  title: 'Follow the shadow from brow to eye',
  caption: 'The 65 cm softbox stays over the same spot on the floor. Raising it steepens the light angle and increases its distance from the face. Compare the shadow above each eye, then look under the nose and chin.',
  images: [
    image('key-height-165.webp', 'Light centre at 1.65 m', 'Front-facing portrait. Both eyes are visible, with a small nose shadow and a narrow shadow under the chin.'),
    image('key-height-230.webp', 'Light centre at 2.30 m', 'Same portrait with darker eye sockets and a larger shadow spreading from the chin across the neck.')
  ]
};

const broadShort = {
  title: 'Which cheek catches the key?',
  caption: 'The nose points toward image right in both frames. Follow the wider cheek from the visible ear on image left to the nose. At −45° most of that cheek catches the key. At +45° its outer edge falls into shadow and the narrower cheek catches the light.',
  images: [
    image('cheek-minus45.webp', 'Broad light · A at −45°', 'The turned face has its image-left ear and broad camera-facing cheek lit. The far side beside the nose is dark.'),
    image('cheek-plus45.webp', 'Short light · A at +45°', 'The face keeps the same turn. The image-left ear is dark and the narrower, image-right cheek is lit.')
  ]
};

const keyAndFill = {
  title: 'Watch the shadow cheek as fill comes on',
  caption: 'These renders use the Soft loop reference, a straight-on subject and Head and shoulders framing. Compare Without B with Full setup in the reference lab. Both use the same key position and camera exposure.',
  images: [
    image('fill-off.webp', 'Key alone · Without B', 'A single softbox lights the image-left cheek. The opposite cheek and side of the neck fall into deep shadow.'),
    image('fill-on.webp', 'Key plus fill · B at −2 EV', 'The same portrait with more detail visible in the shadow cheek and neck. The nose still casts a shadow to image right.')
  ]
};

const frontAndProfile = {
  title: 'Compare the outline with a fixed key',
  caption: 'Start with Upper body framing and the one-light reference. Leave Aim at set to Face for these frames. Change Pose from Straight-on reference to Side profile. Compare the visible width of the shoulders and where the nose and lips meet the wall behind the subject.',
  images: [
    image('pose-front.webp', 'Straight-on reference', 'Front view with both shoulders visible and the nose outlined by shadows on the face.'),
    image('pose-profile.webp', 'Side profile', 'The same subject turns to the side. The shoulders overlap in the frame and the nose and lips form the face outline.')
  ]
};

export const lessonComparisons = {
  'first-observation': keyHeight,
  'shadow-direction': keyHeight,
  'key-height-study': keyHeight,
  'posing-and-light': frontAndProfile,
  'broad-short-study': broadShort,
  'two-light-fill': keyAndFill
};

export const visualStudies = [
  {
    id: 'key-height-study',
    title: 'Read the shadow under the brow',
    eyebrow: 'One-light field study',
    duration: '10 min',
    summary: 'Use the brow, nose and chin to find a key height that leaves the eyes as readable as you want them.',
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'neutral',
    studyBrief: {
      lookFor: 'Follow the lower edge of the brow shadow. Note how much of the upper eyelid it covers and where the chin shadow ends on the neck.',
      change: 'Raise A from 1.65 m to 2.30 m with Light centre height. Then find a height between them that suits the expression.',
      keepFixed: 'Use the straight-on pose, Hair and face detail framing, the same face aim, floor position, modifier, output and camera exposure.'
    },
    sections: [
      { heading: 'Read three landmarks', text: 'Start at the lit eye. Can you see the fold of the upper lid beneath the brow? Now find the bottom edge of the nose shadow and the point where the chin shadow meets the neck. Those three landmarks make a more precise comparison than asking whether the whole face looks too dark.' },
      { heading: 'Try height before adding fill', text: 'If the forehead has light but the eyes disappear into the sockets, lower the source in small steps while watching the lid. The useful height will depend on the sitter’s brow and chin angle. If the shadow lands where you want it but is still too deep, that is a good point to start a separate fill experiment.' },
      { heading: 'Account for the stand movement', text: 'When the stand base stays fixed, raising the softbox also moves it farther from the face. A darker second frame is expected at fixed output. Compare where each shadow lands first. In the real studio, take another pair with the lit cheek exposure matched if you want to judge the shadow shape at similar brightness.' }
    ],
    exercise: {
      title: 'Choose a working height',
      steps: [
        'Open the lab. Source A starts at −45°, 1.65 m high, with a 65 cm softbox aimed at the face. Check that B, C and D are off.',
        'In Lights, raise Light centre height to 2.30 m. You can also drag the Height handle in 3D view while watching the value. Compare the eyes, nose and chin with the first frame.',
        'Lower A until you like the balance between visible eyelids and jaw definition. Record the height and one shadow that guided your choice.',
        'Repeat with a sitter. Record the centre of the modifier relative to their eye level so you can reproduce the result if they sit or stand.'
      ],
      success: 'You can point to a specific lid, nose or chin shadow that changed when you raised the key.'
    },
    quiz: {
      question: 'The pose and exposure stayed fixed. Why can the higher frame also look darker?',
      options: ['The shutter blocks a greater fraction of the flash.', 'The raised source is farther from the face and the light arrives at a steeper angle.', 'The camera switches metering mode when the stand moves.'],
      answer: 1, explanation: 'With the stand base fixed, raising the head changes both its angle and its distance from the face. The shadow boundaries help you recognize the directional change.'
    }
  },
  {
    id: 'broad-short-study',
    title: 'Light the near or far cheek',
    eyebrow: 'One-light field study',
    duration: '12 min',
    summary: 'Keep a three-quarter pose and compare broad and short lighting by moving one softbox around the sitter.',
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'three-quarter',
    studyBrief: {
      lookFor: 'Trace the cheek that spans more of the frame. Compare its visible ear and outer edge in the two portraits.',
      change: 'Set A’s Direction around subject to −45° and then +45°. Keep the same Distance on floor.',
      keepFixed: 'Use the Three-quarter turn, Hair and face detail framing, and the same key height, face aim, modifier and exposure.'
    },
    sections: [
      { heading: 'Name the cheeks from the camera', text: 'Look through the camera at a turned face. One cheek usually occupies a wider strip between the nose and the outer edge of the face. That is the broad side. Here the nose points toward image right, so the wider cheek and the more visible ear are on image left.' },
      { heading: 'Choose where the eye travels', text: 'Lighting the broad side draws attention to that larger cheek plane. Lighting the short side brings more shadow toward the camera. Follow the transition from ear to cheek to nose in each frame. Either choice can suit the same sitter, depending on which part of the expression you want the viewer to notice.' },
      { heading: 'Repeat the comparison with a person', text: 'Have the sitter fix their gaze on a marker. Put two marks on the floor at equal distances from them, one on each side of the camera axis. Move the same softbox between marks, keep its centre height fixed and aim it at the same place on the face. Check both frames for small head movements before judging the cheek light.' }
    ],
    exercise: {
      title: 'Make two portraits of one head turn',
      steps: [
        'Open the lab with the Three-quarter turn and Hair and face detail framing. Notice which cheek looks wider before checking the light controls.',
        'In Lights, select A. At the reference direction of −45° trace the light from the image-left ear toward the nose.',
        'Move Direction around subject to +45°. Keep Distance on floor, Light centre height, aim and exposure fixed. Compare the cheek rim and the side of the nose.',
        'Record which frame better serves your intended portrait and name the facial feature that led to your decision.'
      ],
      success: 'You can identify broad or short light from the lit cheek and the viewpoint, even if the studio plan is hidden.'
    },
    quiz: {
      question: 'The smaller visible cheek catches the key while the wider cheek falls partly into shadow. Which description fits?',
      options: ['Broad lighting', 'Short lighting', 'Clamshell lighting'],
      answer: 1, explanation: 'Short lighting places the key on the smaller visible side of a turned face. The name depends on the camera’s view of that face.'
    }
  }
];
