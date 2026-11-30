const fillRadius = Math.hypot(0.4, 1.2);
const fillAngle = 65 * Math.PI / 180;
const publisherUrl = 'https://www.crowood.com/book/studio-photography-and-lighting/';

export const studioArtPractice = [{
  id: 'fill-shadow-direction',
  title: 'Find the shadow made by the fill',
  eyebrow: 'Two-light diagnostic study', duration: '8 min',
  summary: 'Isolate the second flash, follow its nose shadow, then bring the key back and decide where the fill belongs.',
  presetId: 'soft-loop', labFocus: 'B', labShortcut: 'solo', labView: 'detail', labForm: 'feminine', labPose: 'neutral', lightCount: 2,
  labLights: [{ id: 'B', x: fillRadius * Math.sin(fillAngle), y: -fillRadius * Math.cos(fillAngle), z: 1.65, modifier: 'bare', size: 0.08, beam: 70, ev: 0 }],
  references: [{ label: 'Christian Hough, chapter 2, figure 2.12 · The Crowood Press', url: publisherUrl }],
  studyBrief: {
    lookFor: 'Trace the shadow beside the nose toward the cheek on image left. Check which eye is in shadow.',
    change: 'Select B only, then move B’s Direction around subject from +65° to 0°. Switch to Full setup at each angle to judge the result with the key.',
    keepFixed: 'Leave B’s output, floor distance and height alone. Keep A, camera exposure and head position fixed.'
  },
  comparison: {
    title: 'Where does B put the nose shadow?',
    caption: 'Two detail crops from the workshop show B only. The bare fill stays 1.26 m from the subject on the floor, with its centre at 1.65 m. Follow the nose and the eye on image left. The soft key returns when you choose Full setup.',
    images: [
      { src: './assets/lessons/fill-side-solo.webp', label: 'B only · +65°', alt: 'A hard edge runs beside the nose. The nose shadow joins the dark image-left cheek, and the eye on that side is hidden in shadow.', width: 400, height: 500 },
      { src: './assets/lessons/fill-front-solo.webp', label: 'B only · 0°', alt: 'Both cheeks and eyes are visible. The shadow from the nose is tucked underneath it, close to the nostrils.', width: 400, height: 500 }
    ]
  },
  sections: [
    { heading: 'Give each shadow a source', text: 'A small second flash aimed across the face can draw a shadow of its own. The key may brighten that shadow enough to make it easy to miss. Isolate B to see its direction, then restore both lights and judge whether the extra edge helps the portrait.' },
    { heading: 'Adjust direction before strength', text: 'Bringing B toward the lens axis moves its cast shadow closer behind the nose from the camera’s point of view. The key still lights from the side. After you choose the position, reduce B’s output if the face looks flatter than you intended.' }
  ],
  exercise: {
    title: 'Identify the fill by switching it out',
    steps: [
      'Open the lab with B selected. A is the soft key on image left. B is a bare flash on image right at +65°. Compare Full setup, Without B and B only. Find the shadow each source casts beside the nose.',
      'In B only, move Direction around subject to 0°. Watch the image-left eye as the nose shadow retreats. Return to Full setup and find the shadow that A still casts.',
      'Return B to +65°, then back to 0°. Choose which placement better opens the shadow cheek for this portrait. Only now reduce Relative output if you want stronger contrast.',
      'In the studio, use one soft key and a second manual flash. Photograph each flash alone, then together at the original camera exposure. Keep the fill at a constant distance from the sitter as you move it toward the camera.'
    ],
    success: 'You can identify B’s shadow using the solo frame and explain why its position changes when B moves while A stays in place.'
  },
  quiz: {
    question: 'With both flashes on, a new shadow appears beside the nose. Which pair of frames most directly identifies whether B caused it?',
    options: ['Two frames with different apertures', 'Full setup and Without B at the same exposure', 'Two frames with different head angles'],
    answer: 1, explanation: 'Removing only B reveals where its light changed the combined portrait. B only then shows the direction and shape of its own shadow.'
  }
}, {
  id: 'movement-endpoint',
  labPreparation: 'Use the lab to frame the finish mark. Check eye focus, timing and motion blur in photographs of the movement.',
  title: 'Prelight the finish of a movement',
  eyebrow: 'One-light field study', duration: '15 min',
  summary: 'Photograph a sitter holding the final position of a small sideways step. Use that frame to find what changed when you photograph the arrival.',
  presetId: 'single-light', labFocus: 'A', labView: 'body', labPose: 'neutral', lightCount: 1,
  relatedLessonIds: ['exposure-control', 'motion-duration'],
  references: [
    { label: 'Christian Hough, chapter 2, figure 2.18 · The Crowood Press', url: publisherUrl },
    { label: 'Nikon Zf reference guide · Focus mode and subject detection', url: 'https://onlinemanual.nikonimglib.com/zf/en/focus_guid-c17f653e-5bfd-dc34-6d1b-f69cdc52caa7_25.html' }
  ],
  studyBrief: {
    lookFor: 'Compare the near eye, lit cheek and head position with a stationary photograph made on the finish mark.',
    change: 'First photograph the sitter standing on the mark. Then photograph their arrival after one small sideways step.',
    keepFixed: 'Use the same camera position, framing, focus method, flash, exposure and head direction for the pair.'
  },
  sections: [
    { heading: 'Frame the arrival before the movement', text: 'In the lab, use the stationary figure as your finish mark. Choose an upper-body frame with space above the hair and at the side where the sitter will enter. Look at the cheek and eye on the shadow side. Use the studio plan to record where the key stands. Autofocus, timing and movement blur are tested with your camera.' },
    { heading: 'Read the misses separately', text: 'Start with position. An eye landing at a different place in the frame or a cheek outside the light points to a missed endpoint or a change in head angle. If the position and light match, enlarge the near eye. A sharply resolved ear or collar at another depth suggests misplaced focus. A directional streak on something that moved suggests blur. Repeat the held pose before deciding which adjustment to make.' }
  ],
  exercise: {
    title: 'Make one held frame and three arrivals',
    steps: [
      'On a clear floor, mark a finish spot and a start one small side step away at the same distance from the camera. Put the camera on a support. Ask the sitter to stand comfortably on the finish mark, facing the lens. Decide where their near eye and the top of their hair belong in the frame.',
      'Set the softbox for the face on the finish mark. Use fixed camera exposure and manual flash at normal sync. Make a frame with flash off to check how much the room contributes, then turn it back on. On a Zf, try AF-C, Auto-area AF and People. Check that the focus box is on the near eye. Use the same focus method for both frames.',
      'Photograph the held finish. Check the near eye at high magnification, cheek brightness and framing. If any of them is wrong, fix it now and make a new reference. Keep this photograph beside the moving trials.',
      'Have the sitter return to the start, make one small side step to the finish, and pause. Photograph the instant they arrive. Repeat three times with the same settings, allowing the flash to recycle. For each frame, compare the eye’s place in the composition, then its detail and any streak, against the held reference.',
      'Choose one correction for the next series. If the sitter arrives early or late in the frame, rehearse the cue. If another plane is sharp, change the focusing approach. If a moving edge streaks with a sharp stationary reference, compare the flash-off frame and use the motion-duration study to separate ambient exposure from the flash pulse.'
    ],
    success: 'You can show the held reference and one arrival, point to the evidence for your diagnosis, and repeat the movement with one deliberate correction.'
  },
  quiz: {
    question: 'At the finish, head position and cheek light match the held reference. Eyelashes look soft, but an ear farther from the camera is sharply detailed. What would you test first?',
    options: ['Whether focus landed behind the near eye', 'Whether the key should be brighter', 'Whether the sitter needs to begin farther away'],
    answer: 0, explanation: 'A sharp feature at a different depth is evidence about the plane of focus. Repeat with the same light and cue while watching which eye or focus point the camera tracks.'
  }
}];
