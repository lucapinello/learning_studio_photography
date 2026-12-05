import { cameraPositionFromOrbit } from './camera.js?v=0.7.63';

const target = [0, 0, 1.12];

export const shoulderPractice = {
  id: 'release-near-shoulder', title: 'Release the shoulder closest to the camera',
  eyebrow: 'One-light posing study', duration: '8 min',
  summary: 'Compare two portraits with the face in the same place. Follow the near shoulder up to the jaw to see what changes when the sitter lets it settle.',
  presetId: 'single-light', labFocus: 'A', labShortcut: 'pose',
  labForm: 'masculine', labView: 'portrait', labPose: 'shoulder-lift',
  labCamera: {
    position: cameraPositionFromOrbit({azimuth: -35, distance: 1.70, height: 1.12, target}),
    target, focalLength: 85
  },
  relatedLessonIds: ['posing-and-light'],
  references: [{
    label: 'Ginny Thomas, Ginny Filer Photography · How to Pose for Photos: What to Do With Your Hands, Feet and Body · section 6',
    url: 'https://ginnyfilerphotography.com/family-blog/2023/2/17/posing-tips-how-to-stand-in-photos'
  }],
  studyBrief: {
    lookFor: 'On image left, trace the top of the blue shirt from the shoulder to the side of the neck. How much room is there between that shoulder and the jaw?',
    change: 'Use Find the pose control. Switch from Right shoulder gently raised to Straight-on reference to let the shoulder settle.',
    keepFixed: 'Keep the head and sternum in place. Use the same camera mark, crop, 85 mm lens and 65 cm softbox for both frames.'
  },
  comparison: {
    title: 'Read the space below the near jaw',
    caption: 'Both portraits use the same male model, Head and shoulders framing and a camera at −35°. Look at the shoulder on image left, then check the eyes to see how little the head moves.',
    images: [
      {src: './assets/lessons/near-shoulder-lifted.webp', width: 400, height: 500, label: 'Right shoulder gently raised', alt: 'The blue-shirted shoulder on image left sits higher alongside the neck, closer to the jaw.'},
      {src: './assets/lessons/near-shoulder-relaxed.webp', width: 400, height: 500, label: 'Straight-on reference · Shoulder released', alt: 'From the same camera position the shoulder sits lower and more of the near side of the neck shows above the shirt. The eyes and jaw stay in place.'}
    ]
  },
  sections: [
    {heading: 'Use the face as a fixed landmark', text: 'Find the near eye and the point where the jaw turns toward the ear. Flip between the pictures. Those landmarks hold their places while the shoulder and the near side of the collar drop. Straight-on reference names the relaxed pose in the selector. The camera keeps its oblique view.'},
    {heading: 'Ask for one small release', text: 'In section 6 of her posing guide, photographer Ginny Thomas invites the shoulder nearest the camera to settle away from the ear. In this workshop, a deliberately raised first frame makes that movement easier to see. We keep the head level and the middle of the chest still so the shoulder is the only pose change.'}
  ],
  exercise: {
    title: 'Keep the raised and released frames',
    steps: [
      'Open the pictured setup. The male model starts in Right shoulder gently raised. Only A is on, with the 65 cm softbox at −45° aimed at Face. When the portrait settles, choose Keep frame.',
      'Choose Find the pose control and select Straight-on reference. Choose Keep frame again, then Compare my frames. Use the arrow keys to compare the collar and jaw while checking that the eyes stay level. If your two frame slots are occupied, you can use the lesson pictures for this comparison.',
      'With a sitter, mark the camera and leave the light on its stand. Compose the near shoulder and jaw together. If it feels comfortable, invite a small lift of the nearest shoulder and make a frame. Ask the sitter to let that shoulder settle naturally. Make the second frame from the same mark, with the head and chest still. Respect the sitter’s resting position.',
      'Write one visible difference between the two frames. To try another shoulder line, choose the female model in the lab and repeat the same two poses from the same camera mark.'
    ],
    success: 'You can point to the shoulder and collar moving in relation to a steady jaw, and give a sitter one comfortable cue for that change.'
  },
  quiz: {
    question: 'The near jaw appears farther above the shirt in the second picture. Which finding supports a shoulder release as the cause?',
    options: ['The chin is higher and the collar stays put.', 'The shoulder and near collar sit lower while the eyes and jaw stay in place.', 'The whole portrait has moved lower in the frame.'],
    answer: 1, explanation: 'A steady face gives you a reference for the moving shoulder. A chin lift or a change in framing would move the facial landmarks too.'
  }
};
