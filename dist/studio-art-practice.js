import { citeBook } from './book-citations.js?v=0.9.1';
import { cameraPositionFromOrbit } from './camera.js?v=0.7.63';

const fillRadius = Math.hypot(0.4, 1.2);
const fillAngle = 65 * Math.PI / 180;

export const studioArtPractice = [{
  id: 'fill-shadow-direction',
  title: 'Find the shadow made by the fill',
  eyebrow: 'Two-light diagnostic study', duration: '8 min',
  summary: 'Isolate the second flash, follow its nose shadow, then bring the key back and decide where the fill belongs.',
  presetId: 'soft-loop', labFocus: 'B', labShortcut: 'solo', labView: 'detail', labForm: 'feminine', labPose: 'neutral', lightCount: 2,
  labLights: [{ id: 'B', x: fillRadius * Math.sin(fillAngle), y: -fillRadius * Math.cos(fillAngle), z: 1.65, modifier: 'bare', size: 0.08, beam: 70, ev: 0 }],
  references: [citeBook('hough', 'chapter 2, figure 2.12')],
  studyBrief: {
    lookFor: 'Trace the shadow beside the nose toward the cheek on image left. Check which eye is in shadow.',
    change: 'Select B only, then move B’s Direction around subject from +65° through +30° to 0°. Switch to Full setup at each angle to judge the result with the key.',
    keepFixed: 'Leave B’s output, floor distance and height alone. Keep A, camera exposure and head position fixed.'
  },
  comparison: {
    title: 'Where does B put the nose shadow?',
    caption: 'Start with B only. At +65° the far eye disappears into shadow. Pause at +30° to see the edge separate from the cheek, then follow it toward the nostrils at 0°. The bare fill stays 1.26 m from the subject on the floor, with its centre at 1.65 m. Follow the nose and the eye on image left. The soft key returns when you choose Full setup.',
    images: [
      { src: './assets/lessons/fill-side-solo.webp', label: 'B only · +65°', alt: 'A hard edge runs beside the nose. The nose shadow joins the dark image-left cheek, and the eye on that side is hidden in shadow.', width: 400, height: 500 },
      { src: './assets/lessons/fill-oblique-solo.webp', label: 'B only · +30°', alt: 'The image-left eye comes back into view above a distinct nose shadow extending toward that cheek.', width:400, height:500 },
      { src: './assets/lessons/fill-front-solo.webp', label: 'B only · 0°', alt: 'Both cheeks and eyes are visible. The shadow from the nose is tucked underneath it, close to the nostrils.', width: 400, height: 500 }
    ]
  },
  sections: [
    { heading: 'Give each shadow a source', comparison:{
      id:'fill-with-key',title:'Which edge survives when the key returns?',
      caption:'A stays on throughout. Follow the edge just beside the nostril on image left. Compare each angle with its B-only frame above, then choose a fill direction for the portrait.',
      images:[65,30,0].map(angle=>({src:`./assets/lessons/fill-both-${angle}.webp`,width:400,height:500,
        label:'A + B · '+(angle?'+':'')+angle+'°',alt:`The soft key lights the image-left cheek with fill at ${angle} degrees. ${angle?'Look for a faint second edge by the nose.':'The fill shadow lies almost directly underneath the nose.'}`}))
    }, text: 'A small second flash aimed across the face can draw a shadow of its own. The key may brighten that shadow enough to make it easy to miss. Isolate B to see its direction, then restore both lights and judge whether the extra edge helps the portrait.' },
    { heading: 'What a ratio leaves out', text: 'Two fill positions can give the same meter reading and cast different nose shadows. Photograph B alone from each position. With a meter, match the two B readings at one fixed mark by adjusting output, then compare the direction of the shadow. In the lab, use the pictures to judge direction and leave the numerical comparison for the studio.' },
    { heading: 'Adjust direction before strength', text: 'Bringing B toward the lens axis moves its cast shadow closer behind the nose from the camera’s point of view. The key still lights from the side. After you choose the position, reduce B’s output if the face looks flatter than you intended.' }
  ],
  exercise: {
    title: 'Identify the fill by switching it out',
    steps: [
      'Open the lab with B selected. A is the soft key on image left. B is a bare flash on image right at +65°. Compare Full setup, Without B and B only. Find the shadow each source casts beside the nose.',
      'In B only, move Direction around subject to +30°. Check Full setup there, then repeat at 0°. Watch the image-left eye as the nose shadow retreats. Return to Full setup and find the shadow that A still casts.',
      'Return B to +65°, then back to 0°. Choose which placement better opens the shadow cheek for this portrait. Only now reduce Relative output if you want stronger contrast.',
      'In the studio, use one soft key and a second manual flash. Photograph each flash alone, then together at the original camera exposure. Keep the fill at a constant distance from the sitter as you move it toward the camera.'
    ],
    success: 'You can identify B’s shadow using the solo frame and explain why its position changes when B moves while A stays in place.'
  },
  quiz: {
    question: 'This is fill B alone. Where should you move B to bring its shadow closer under the nose before you turn the key back on?',
    photos: [{src:'./assets/lessons/practice-cross-shadow.webp',label:'Fill B only',alt:'The cheek on image right is bright. The nose shadow runs into the dark cheek on image left and most of that eye is hidden.',width:400,height:500}],
    options: ['Farther around the head on camera right.', 'Higher at the same side angle.', 'Toward the lens from camera right.'],
    answer: 2,
    hints: ['The cheek on image left is already in deep shade. What would bring light around the nose?', 'Height changes how far the shadow reaches down the face. Which move would shorten its sideways reach?', null],
    explanation: 'B lights the cheek on image right. Bring it toward the camera axis at the same height and distance. Restore A and compare Full setup with Without B to check for a second nose shadow.'
  }
}, {
  id: 'movement-endpoint',
  labPreparation: 'Frame the held finish in the lab. Use your camera to test eye focus, timing and movement blur as the sitter arrives.',
  title: 'Prelight the finish of a movement',
  eyebrow: 'One-light field study', duration: '15 min',
  summary: 'Photograph a sitter standing on a finish mark. Then compare three arrivals at that same mark with the held portrait.',
  presetId: 'single-light', labFocus: 'A', labView: 'body', labPose: 'neutral', lightCount: 1,
  relatedLessonIds: ['exposure-control', 'motion-duration'],
  references: [
    citeBook('hough', 'chapter 2, fig. 2.18 · PDF viewer pp. 128–130'),
    { label: 'Nikon Z f Reference Guide · Focus mode and subject detection', url: 'https://onlinemanual.nikonimglib.com/zf/en/focus_guid-c17f653e-5bfd-dc34-6d1b-f69cdc52caa7_25.html' }
  ],
  studyBrief: {
    lookFor: 'Look at where the eye on image left lands and how bright the cheek beneath it looks in all four photographs.',
    change: 'Make one portrait at the held finish. Then photograph three separate arrivals from the start mark, 30 cm to camera right.',
    keepFixed: 'Keep the marks at the same depth. Hold camera, crop, key, exposure, focus method and head direction steady.'
  },
  sections: [
    {
      heading: 'Frame the finish before the step',
      text: 'The lab opens in Upper body with Straight-on reference. Treat the stationary figure as the held finish. Find the eye on image left, then the cheek lit by A, the 65 cm softbox on camera left. Check the headroom and the space on image right where the sitter will enter. In the room, lay both marks on a line parallel to the camera sensor.',
      illustration: {
        src: './assets/lessons/movement-finish-plan.svg', width: 360, height: 336,
        alt: 'Overhead, the sitter faces the fixed camera at the finish mark. An empty start mark lies 30 cm to camera right at the same depth. The arrow points left to the finish, and the single softbox aims there from camera left.',
        caption: 'Keep the camera and key on their marks. Make one portrait on the finish, then three separate arrivals from camera right. Compare the eye on image left and the cheek beneath it in all four photographs.'
      }
    },
    { heading: 'Mark where the face will finish', text: 'Ask the sitter to take one easy step sideways and pause at the end. Mark the landing foot, then check where the nose actually stops. A small lean can carry the face past the mark. Aim the softbox at that finishing position and take a still reference before photographing the step.' },
    { heading: 'Read each arrival', text: 'Compare the position of the eye and the light on the cheek with the held frame. A missed mark or a turned head can change them. If they match, enlarge the same eye. Sharp detail at a different depth suggests a focus error. A streak along a moving edge suggests motion blur. The held photograph gives you a sharpness reference for the actual movement.' }
  ],
  exercise: {
    title: 'Make one held frame and three arrivals',
    steps: [
      'Set the camera on a support and mark the finish in the centre of the frame. Put the start 30 cm to camera right on the same floor line. Ask the sitter to face the lens at the finish. Set A for the cheek on image left and leave space on image right.',
      'Use fixed camera exposure and manual flash at normal sync. Make a flash-off frame to check the room light, then restore A. On a Z f, try AF-C, Auto-area AF and People. Confirm that the focus box follows the eye on image left. Use the same focus method for the whole series. Keep AF active through each arrival so it can update focus distance.',
      'Photograph the held finish. Check the chosen eye at high magnification, cheek brightness and framing. If one needs correcting, fix it and make a fresh held reference before starting the arrivals.',
      'From the start, have the sitter step sideways to the finish and pause, keeping the head facing the lens. Track the chosen eye and photograph the arrival. Return to the start and repeat twice, letting the flash recycle. Keep the camera and light still for all three arrivals.',
      'Compare each arrival with the held frame. If the eye lands elsewhere, rehearse the endpoint or cue. If detail is sharp behind the eye, check which feature the camera tracked. If a moving edge streaks, revisit the flash-off frame and use “Freeze movement or let it leave a trace” to test ambient light and flash duration. Make one correction and repeat.'
    ],
    success: 'You can show which arrival matches the held finish, or identify one change to try from the eye position, cheek light or blur.'
  },
  quiz: {
    question: 'The position of the eye on image left and the cheek light match the held frame. The lashes are soft and an ear farther back is sharp. What would you test first?',
    options: ['Whether focus landed behind the chosen eye', 'Whether the key should be brighter', 'Whether the sitter needs to begin farther away'],
    answer: 0, explanation: 'A sharp feature at a different depth points to focus placement. Repeat with the same light and movement cue while watching the focus box over the chosen eye.'
  }
}, {
  id: 'rim-flare-test',
  title: 'Keep the rim, remove the haze',
  eyebrow: 'Two-light field study', duration: '15 min',
  summary: 'Keep the bright edge on a shoulder while testing whether stray light from the rear flash is washing out dark fabric in the photograph.',
  presetId: 'three-light', labFocus: 'D', labShortcut: 'without', labView: 'portrait', labForm: 'feminine', labPose: 'neutral', lightCount: 2,
  labStartingFlashes: ['A', 'D'], labLights: [{ id: 'D', role: 'Shoulder rim', x: .60, y: .52, z: 1.55, ev: 0, target: [0.19, 0, 0.99] }],
  labPreparation: 'Use Without D to find the shoulder light in the preview. Test lens flare and the effect of a matte card with your camera.',
  relatedLessonIds: ['third-light', 'narrow-beams'],
  references: [
    citeBook('hough', 'chapter 3, figs. 3.1 and 3.8 · PDF viewer pp. 134–137, 163–166'),
    { label: 'David Tejada / Nikon · Simple Two-Flash Set-up', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/simple-two-flash-set-up' }
  ],
  studyBrief: {
    lookFor: 'Follow the bright curve along the outer shoulder on image right. Look just inside that edge for stray light on the sleeve. In your photographs, also watch the texture in one dark fold away from the rim.',
    change: 'In the lab, choose Without D, then Full setup. At the camera, compare the same rim light with a matte black card in place and removed.',
    keepFixed: 'Keep the key, rim position and manual output, sitter, camera settings and processing fixed during the card test.'
  },
  sections: [
    { heading: 'Trace two paths from the rear flash',
      text: 'A flash behind the sitter can skim a shoulder and still send light into the lens from outside the picture. That second path can reduce contrast across the image. Put a matte black card near the camera where it shades the lens and leaves the flash a clear view of the shoulder.',
      illustration: {
        src: './assets/lessons/rim-flag.svg', width: 400, height: 454,
        alt: 'Overhead plan. A rear flash outside the frame sends one ray to the image-right shoulder and another toward the lens. A near-camera card outside the frame cuts only the lens ray. A dashed alternative near the flash would cut the shoulder ray.',
        caption: 'Follow the two arrows from the flash. The near-lens flag intercepts the amber path. The teal path to the shoulder stays open. The dashed pink outline marks a different card position that would cut the rim.'
      }
    },
    { heading: 'Choose a dark fold you can find again',
      text: 'A dark, textured garment gives you a patch to compare away from the shoulder edge. An increase in brightness when D comes on could be light actually reaching the garment. To test for veiling flare, change only the light reaching the lens and check whether contrast in that same fold returns. A grid on the rear flash is another way to limit spill. In Nikon’s two-flash example, David Tejada uses a honeycomb grid on his rim light. Keep any grid fixed throughout this card test.' }
  ],
  exercise: {
    title: 'Make four frames with one rim position',
    steps: [
      'Plan the light in the lab. Choose Without D and find the top of the sleeve on image right. Choose Full setup and follow the bright edge that D adds there. A still lights the face. Use the studio plan to locate the rear flash relative to the sitter.',
      'Set up a soft key and a rear flash behind the sitter on camera right. Aim the rear flash across the outer shoulder. Keep the flash itself outside the composition. On a tripod, fix framing, focus, white balance, ISO, aperture and shutter speed at normal sync. Use manual flash power and the same processing for all four photographs.',
      'Frame 1 · Rim off, card out. Photograph the key alone. Pick a dark fold away from the shoulder rim and note the separation between its light and dark threads.',
      'Frame 2 · Rim on, card out. Switch on the rear flash and leave the key on. Find the bright shoulder edge, then check the chosen fold for washed-out texture.',
      'Frame 3 · Rim on, card in. With the flashes idle, position a matte black card near the lens on the flash side. Seen from the front of the lens, the card should hide the entire emitting surface. Check the frame edges for the card and holder, then make the photograph. Compare the same shoulder edge and dark fold with frame 2.',
      'Frame 4 · Rim on, card out. Remove just the card and make one more photograph. If the dark fold regained contrast in frame 3 and loses it again here while the rim holds, the sequence supports veiling flare. If the rim faded in frame 3, move the card clear of the shoulder path and repeat. If the fold never changes, record that this setup showed no detectable flare from that path.'
    ],
    success: 'You can point to the same lit shoulder in frames 2–4 and use the dark fold to show whether the near-lens card made a repeatable difference.'
  },
  quiz: {
    question: 'With the card in place the shoulder rim disappears. What should you change before judging the dark fabric?',
    options: ['Increase the rear flash power without moving the card', 'Move the shoulder farther behind the near edge of the card', 'Keep the lens shaded and clear the path to the shoulder'],
    answer: 2, explanation: 'The shoulder is a control for light reaching the sitter. Restore that edge with the card outside the picture, then compare the same dark fold with and without the card.'
  }
}, {
  id: 'front-diffuser-test', title: 'Test the front diffuser on your softbox',
  eyebrow: 'One-light field study', duration: '15 min',
  summary: 'Keep the 65 cm softbox on its mark. After matching the lit cheek, can you see a change in the nose-shadow edge when the front fabric comes off?',
  presetId: 'single-light', labFocus: 'A', labShortcut: 'ev', labView: 'detail', labForm: 'feminine', labPose: 'neutral', lightCount: 1,
  fieldPhotos: {
    slots: ['Front fitted', 'Front removed · cheek matched', 'Front refitted'],
    prompt: 'Use the same crop and processing for all three camera files. Compare the two fitted frames first. If the pose and lit cheek agree, switch between fitted and removed and follow the lower edge of the nose shadow.',
    pairs: [
      {label: 'Check the fitted repeat', slots: [0, 2]},
      {label: 'Compare fitted and removed', slots: [0, 1]}
    ]
  },
  relatedLessonIds: ['know-your-lights', 'softbox-distance-study'],
  labPreparation: 'Locate the two skin patches and rehearse matching the lit cheek with A’s Relative output. Fit and remove the actual S65T front panel for the three photographs.',
  references: [
    citeBook('hough', 'chapter 3, fig. 3.10, PDF viewer pp. 171–174, especially p. 173'),
    { label: 'Godox ST/SW Series · Inner and Front Diffusers and S65T box contents', url: 'https://www.godox.com/product-d/ST-Series.html' }
  ],
  studyBrief: {
    lookFor: 'Find a matte patch below the eye on image left. Then follow the lower edge of the nose shadow toward image right, where shadow gives way to lit skin.',
    change: 'In the lab, lower A’s Relative output from 0 to −1 EV and return to 0 EV. In the room, remove just the front diffuser, match the cheek, then refit the panel for a confirming frame.',
    keepFixed: 'Keep the inner diffuser fitted and the grid off. Keep the light, sitter and camera on their marks, with camera exposure and framing fixed.'
  },
  comparison: {
    title: 'Which panel comes off?',
    caption: 'These side views show the physical S65T. The flash, shell and inner diffuser stay in place for all three photographs.',
    images: [
      { src: './assets/lessons/front-diffuser-fitted.svg', width: 320, height: 280, label: 'Front fitted · first and confirming frames', alt: 'Side cutaway of the AD300 at the rear of the 65 cm box. The inner diffuser stays in place. Front fabric spans the rim in the first photograph and is refitted for the last.' },
      { src: './assets/lessons/front-diffuser-removed.svg', width: 320, height: 280, label: 'Front removed · middle frame', alt: 'The same rear flash and 65 cm shell, with the inner diffuser still in place. The front opening is uncovered for the middle photograph.' }
    ]
  },
  sections: [
    { heading: 'What can change inside one box?', text: 'Compare the opening with the front panel fitted and removed. Where is the brightest patch in each view? On your S65T, the front panel can change both light output and the distribution of brightness across the opening. The inner diffuser still spreads light. Match the cheek first, then judge how gradual the shadow edge looks.' },
    { heading: 'Find the two landmarks in the lab', text: 'Open the reference with the female model in Straight-on reference and Hair and face detail. Only A is on, with the ungridded 65 cm softbox at −45°, 1.13 m on the floor and 1.65 m high, aimed at Face. Lower Relative output to −1 EV and return to 0 EV to recover the lit cheek. The lab has no separate diffusion-panel controls. Selecting Bare replaces the whole softbox.' }
  ],
  exercise: {
    title: 'Keep three portraits from the same marks',
    steps: [
      'Frame 1 · Front fitted. With both diffusers fitted and the grid off, pose the sitter and mark the stand and camera. Fix focus, camera exposure and white balance. Set manual flash output for a clear, unclipped matte cheek patch. Take the portrait and record the power.',
      'Frame 2 · Front removed. Leave the inner diffuser fitted and the shell in place. Take test photographs, adjusting only manual flash output until the same cheek patch matches frame 1. Use the same processing and display brightness to compare them. Keep the matching photograph as frame 2.',
      'Frame 3 · Front refitted. Return the front panel and flash power to their original settings. Take a confirming portrait. If the first and last frames differ, check the pose, aim and exposure before judging the panel.',
      'View all three files at the same magnification and with the same processing. At the lower nose-shadow edge, compare the width of the transition from shadow to lit skin. Record “no visible difference” if the transitions look alike after the cheek match.'
    ],
    fieldRecord: {
      caption: 'Match the matte cheek before comparing the nose-shadow edge. Check frame 3 against frame 1.',
      columns: ['Frame', 'File ID', 'Manual flash power', 'Matte cheek', 'Nose-shadow edge'],
      rows: [
        ['1 · Front fitted', '', '', '', ''],
        ['2 · Front removed', '', '', '', ''],
        ['3 · Front refitted', '', '', '', '']
      ]
    },
    success: 'You can report the power needed to match the cheek and describe any change you can see at the same shadow edge.'
  },
  quiz: {
    question: 'The cheek matches in all three frames. The first and last agree, and the nose-shadow edge looks much the same with the front panel off. What can you conclude?',
    options: ['Removing the panel always narrows a shadow edge.', 'This setup showed no clear change at that edge.', 'An extra stop of camera exposure would make the test conclusive.'],
    answer: 1, explanation: 'The comparison applies to this box, its fitted inner diffuser, this distance and this face. A panel can affect the power needed for a match without producing a visible difference at the chosen edge.'
  }
}];

const leanCameraTarget = [0, 0, 0.89];
export const leanFromHipsPractice = {
  id: 'lean-from-hips',
  title: 'Lean from the hips with the chin level',
  eyebrow: 'One-light posing study', duration: '10 min',
  summary: 'Compare a small forward lean with a chin dip. Follow the shoulder above the hip to tell which cue the sitter followed.',
  presetId: 'single-light', lightCount: 1, labFocus: 'A', labShortcut: 'pose',
  labView: 'body', labForm: 'feminine', labPose: 'neutral',
  labLights: [{ id: 'A', x: 0, y: -Math.hypot(0.8, 0.8) }],
  labCamera: {
    position: cameraPositionFromOrbit({ azimuth: 45, distance: 25 / 12, height: 0.89, target: leanCameraTarget }),
    target: leanCameraTarget, focalLength: 50
  },
  references: [{
    label: 'V-Flat World · Pro Tips from Master Headshot Photographer Peter Hurley',
    url: 'https://vflatworld.com/blogs/behind-the-scenes/pro-tips-from-master-headshot-photographer-peter-hurley'
  }],
  relatedLessonIds: ['posing-and-light', 'camera-perspective'],
  studyBrief: {
    lookFor: 'Trace the near shoulder down to the hip. During the lean the shoulder and ear move toward image left together. When only the chin dips, the shoulder stays in its starting place.',
    change: 'Use Find the pose control. Compare Straight-on reference, Lean slightly forward and Chin forward and down, in that order.',
    keepFixed: 'Keep Upper body framing, the +45° camera position, the 50 mm lens and the softbox fixed. Each pose starts with the feet on the same marks.'
  },
  sections: [
    { heading: 'Use the hip as a landmark', text: 'In the upright frame, find the near shoulder and the side of the trousers below it. Flip to the lean and follow those same places. The upper chest and head move forward together while the hips stay over the feet. The face keeps its original pitch. In the chin-down frame, the chest returns upright and the chin tips closer to the collar.' },
    { heading: 'Give one cue at a time', text: 'V-Flat World’s written recap of Peter Hurley’s session recommends keeping a forward lean small and comfortable. Try asking, “Keep your feet there and bring your chest a little forward.” Then look through the camera before giving a second cue. The three-frame comparison and the camera position here are the workshop’s own exercise.' }
  ],
  exercise: {
    title: 'Make three frames from one camera mark',
    steps: [
      'Open the lab with Straight-on reference selected. This is the name of the upright pose. The camera already looks across the sitter at +45°. The gallery uses the female model with Chestnut hair on. Find the near shoulder, the ear and the hip before changing anything.',
      'Choose Lean slightly forward. Check how far the near shoulder and ear travel together relative to the hip. Switch back to Straight-on reference, then choose Chin forward and down. Watch the chin-to-collar gap while checking whether the shoulder moved.',
      'In the studio, mark the sitter’s feet and keep one softbox and the camera on their marks. Frame from an oblique angle with the near shoulder and hip both visible. Set the exposure, and refocus on the near eye for each photograph without reframing.',
      'Photograph the sitter upright. Ask for a small, comfortable hinge at the hips, keeping the feet planted and the chin level, and make the second frame. Return to upright. Ask for a gentle chin dip with the chest still and make the third frame. Compare the shoulder against the hip in all three before looking under the jaw.'
    ],
    success: 'You can pick out the lean from the shoulder’s movement over the hip and pick out the chin dip from the face angle above a steady shoulder.'
  },
  quiz: {
    question: 'You asked for a small forward lean. The chin moves closer to the collar, but the near shoulder stays in the same place above the hip. Which cue would you try next?',
    options: ['Bring the camera a step closer', 'Return upright, then bring the chest a little forward while keeping the chin level', 'Lower the softbox to change the jaw shadow'],
    answer: 1, explanation: 'The shoulder shows whether the torso moved. Starting again lets the sitter act on a single cue and gives you the original frame for comparison.'
  }
};
