export const moodPractice = [{
  id:'mood-brief', title:'Turn a portrait brief into a lighting test', eyebrow:'Portrait assignment', duration:'15 min',
  summary:'A musician wants an intimate portrait in which you can still read both eyes. Decide what that means in the picture, then show two candidates made with the same key.',
  presetId:'soft-loop', labFocus:'B', labView:'portrait', labPose:'neutral', labForm:'feminine',
  studyBrief:{
    lookFor:'Find the eye on the shadow side and the outline of the nose shadow. Decide how much detail each should retain for this sitter.',
    change:'Compare Without B and Full setup. If neither frame meets the brief, adjust only the relative output of B and make a third portrait.',
    keepFixed:'Lock the key, camera, pose, face direction and framing so the lighting choice is the reason for the difference.'
  },
  sections:[
    {heading:'Agree on two visible details',text:'Ask the sitter what they mean by intimate. For this exercise, agree to keep one cheek distinctly darker and to make the eye on that side readable. A different sitter might reasonably choose a different pair of details.'},
    {heading:'Make the alternatives easy to judge',text:'Use the same expression and crop in both photographs. Look at the eyes first, then trace the nose shadow. A brighter background or a new pose would introduce another explanation for a preference.'},
    {heading:'Select with the sitter',text:'Show the pair without the power settings. Ask the sitter to point to the detail that made them choose. Keep their words beside the chosen frame so you can rebuild the look on the next sitting.'}
  ],
  exercise:{title:'Deliver a two-frame contact sheet',steps:[
    'Write your two criteria in the observation field before opening the lab.',
    'Select B in the Soft loop setup. Compare Without B and Full setup at the reference −2 EV. Decide whether the shadow-side eye and the lit cheek have the relationship you wanted.',
    'For a middle option, lower B by one stop with Full setup selected. Record which comparison meets your criteria and what still bothers you.',
    'With the camera and sitter in place, repeat your two preferred versions. Let the sitter choose between the unlabeled photographs and save the settings of their selection.'
  ],success:'You can explain a lighting choice with a visible feature in the selected portrait and reproduce it while keeping the key fixed.'},
  quiz:{question:'Your sitter likes the darker cheek but wants the far eye clearer. Which first comparison isolates that request?', options:['Change the pose and move the camera.','Hold the key and pose fixed and compare two fill levels.','Raise the key, then change the background.'],answer:1,explanation:'Changing only the fill lets both of you judge how much shadow detail to reveal while preserving the original direction.'}
}];

const cheekStandAngle = 65 * Math.PI / 180;
const cheekStandX = 1.20 * Math.sin(cheekStandAngle);
const cheekStandY = -1.20 * Math.cos(cheekStandAngle);

export const cheekBalancePractice = {
  id: 'balance-both-cheeks',
  title: 'Balance two lights across the cheeks',
  eyebrow: 'Two-light portrait study', duration: '12 min',
  summary: 'Let each softbox light its own side of the face. Match the two cheeks, then decide whether you like what the lights do under the nose and around the eyes.',
  presetId: 'soft-loop', lightCount: 2, labFocus: 'B', labShortcut: 'without',
  labView: 'detail', labForm: 'feminine', labPose: 'neutral', labStartingFlashes: ['A', 'B'],
  labLights: [
    { id: 'A', role: 'Image-left softbox', x: -cheekStandX, y: cheekStandY, z: 1.55, ev: 0 },
    { id: 'B', role: 'Image-right softbox', x: cheekStandX, y: cheekStandY, z: 1.55, ev: -2 }
  ],
  references: [{ label: 'Lara Jade · The Light Guide · guide p. 18, Symmetry', url: 'https://www.larajadeeducation.com/pdf-guides/light-guide' }],
  relatedLessonIds: ['two-light-fill', 'fill-shadow-direction'],
  studyBrief: {
    lookFor: 'Pick a patch of cheek below each outer eye, halfway toward the mouth. Compare the two patches, then look under both nostrils and into both eye sockets.',
    change: 'Read Full setup at B −2 EV, then Without B. Choose B only and raise B’s Relative output to +0.1 EV. Select Full setup again to see both cheeks together.',
    keepFixed: 'Leave A at 0 EV. Keep both stands, their Face aim, the straight-on pose, camera and exposure fixed.'
  },
  sections: [
    { heading: 'Give each cheek its own light', text: 'In the Symmetry passage on guide p. 18, Lara Jade describes using sources on opposite sides to wrap light evenly around a subject. This workshop tries that idea with the Godox S65T 65 cm on image left and the Lapgood 80 cm on image right, each on its own compatible Bowens mount. The stand marks, four frames and output settings are original to this exercise.' },
    { heading: 'Try exchanging the boxes', text: 'After the four frames below, mark both front diffuser positions. Swap just the S65T and Lapgood, keeping each flash on its original side. Return the diffuser faces to the marks, then match each cheek again with its own light. Compare the two balanced portraits. Does the softer nose-shadow edge follow the larger box? If the difference is hard to see, compare the solo frames. Record that result too.' },
    { heading: 'Measure two positions with both flashes on', text: 'For an optional incident-light check, mark the cheek positions with the sitter facing the camera. Keep both flashes on and move the meter from image left to image right, keeping its dome toward the camera. Hold ISO and shutter speed fixed and keep room light negligible. Equal readings give 1:1 illumination at those marks. The photographed cheeks can still differ in tone because of skin, reflections and surface angle. Try f/8 on image left and f/4 on image right. The left mark receives four times the light.' },
    { heading: 'Check the center of the face', text: 'One softbox alone leaves a strong shadow on the far side of the nose. The other produces a shadow in the opposite direction. When both cheeks look similarly bright, small shadows can still sit on either side beneath the nose and under the brows. Compare the eyes and nose in the two combined frames before choosing between them.' }
  ],
  exercise: {
    title: 'Compare two solos and two combined frames',
    steps: [
      'Start in Full setup with B selected at −2 EV. The pictured reference uses the female model with Chestnut hair on, Straight-on reference and Hair and face detail. Compare the same soft patch on each cheek, avoiding shiny highlights. Note which cheek is darker.',
      'Choose Without B. This is the gallery’s A only frame. Use the patch on the image-left cheek as your brightness reference and find the shadow beside the nose. Choose B only and raise B’s Relative output to +0.1 EV. Compare the image-right patch with your A-only reference and trace the nose shadow from this side.',
      'Choose Full setup with B still at +0.1 EV. Check the cheeks side by side, then compare the eye sockets and shadows beneath the nostrils. For a direct choice between the two combined frames, leave Full setup selected and switch B between −2 and +0.1 EV.',
      'In your studio, mark two softboxes at the same floor distance and height on opposite sides of a sitter facing the camera. Aim both at the face. The lab uses −65° and +65°, 1.20 m on the floor and 1.55 m high. Keep the sitter, camera, exposure and stands fixed. Photograph A alone and the two together with B low.',
      'Photograph B alone, adjusting its manual power until its cheek patch looks as bright as A’s patch in the A-only frame. Switch A back on for the fourth photograph. Use the steps your flash provides and record the actual settings. The +0.1 EV trim belongs to the workshop model. Choose the combined portrait you prefer and name one detail beyond the cheeks that shaped your decision.'
    ],
    success: 'You can identify which source lights each cheek and show why you chose a balanced or a one-sided result by pointing to the eyes or nose.'
  },
  quiz: {
    question: 'The cheeks now look equally bright. What should you check before choosing this portrait?',
    options: ['Whether both flash heads show the same power fraction', 'Whether the stands can move closer to the face', 'Whether the shadows under the nose and around both eyes suit the portrait'],
    answer: 2, explanation: 'Matching cheek patches answers one question about brightness. The two directions of light can still leave shadows that change how the eyes and nose read.'
  }
};
