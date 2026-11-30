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
