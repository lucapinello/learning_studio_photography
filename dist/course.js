import { citeBook } from './book-citations.js?v=0.9.1';
import { makeWorkshops } from './professional-workshops.js?v=1.0.4';
import { introductions } from './lesson-introductions.js?v=1.0.4';
import { directionStudy, frontKey, sideKey, patternLessons, practicePortrait } from './classic-patterns.js?v=1.0.4';
import { sn04Study } from './sn04-study.js?v=0.7.46';
import { creativeCapstoneStudy } from './creative-capstone-study.js?v=0.7.40';
// Original course content. Simulator EV values are illustrative relative output,
// not flash exposure compensation or a conversion of manufacturer power ratings.

import { visualStudies, lessonComparisons, fixedShoulderTurn, hipArmShape, seatedStudy, seatedLeanStudy, catchlightStudy } from './visual-studies.js?v=1.0.4';
import { studioArtPractice, leanFromHipsPractice } from './studio-art-practice.js?v=0.9.2';
import { minimalistPractice } from './minimalist-practice.js?v=0.9.1';
import { fickEarlyStudies } from './fick-early-studies.js?v=1.0.4';
import { fickMiddleLessons } from './fick-middle-studies.js?v=1.0.4';
import { fickLateStudies } from './fick-late-studies.js?v=0.9.1';
import { decodedPractice } from './decoded-practice.js?v=0.9.1';
import { moodPractice, cheekBalancePractice } from './mood-practice.js?v=0.9.1';
import { reflectionPractice } from './reflection-practice.js?v=0.9.1';
import { crossedArmPractice } from './crossed-arm-practice.js?v=1.0.4';
import { backgroundShadowEdge } from './background-shadow-practice.js?v=0.9.1';
import { shoulderPractice } from './shoulder-practice.js?v=0.7.63';
import { normalizeRoom, normalizeWindow } from './room.js';
import { skinColorPractice } from './skin-color-practice.js?v=0.9.1';
import { flashMeterPractice } from './flash-meter-practice.js?v=0.9.1';

const face = [0, 0, 1.25];
const backgroundTarget = [0, 1.8, 1.25];
const hair = [0.04, 0.02, 1.37];
function softboxPortraits(model){
  const subject=model==='female'?'Female':'Male';
  return {
    id:'softbox-'+model,
    title:model==='female'?'Watch the edge beside the nose':'Does the same change look as strong on another face?',
    caption:'Compare at full size. Go from 60 to 80 cm, then from 80 to 65 cm. Watch the edge above the upper lip on image right. The camera, pose, aim, flash output and 1.20 m distance are fixed. These direct-light renders use an ideal circular diffuser.',
    images:[[60,'28.1','comparison box'],[80,'36.9','Lapgood'],[65,'30.3','Godox S65T']].map(([cm,angle,label])=>({
      src:`./assets/lessons/softbox-${model}-${cm}.webp`,width:400,height:300,
      label:`${cm} cm · ${label} · ${angle}°`,
      alt:`${subject} portrait at ${cm} cm. ${cm===80?'The transition into the nose shadow is widest, with a dark core still visible.':cm===60?'A narrow transition leads into deep shadow beside the nose.':'The shadow edge is slightly softer than with the 60 cm box.'}`
    }))
  };
}

const baseLights = () => [
  { id: 'A', unit: 'ad300', name: 'AD300Pro II', role: 'Key', on: true, x: -0.8, y: -0.8, z: 1.65, ev: 0, modifier: 'softbox', size: 0.65, gel: '#ffffff', target: [...face], beam: 100 },
  { id: 'B', unit: 'v100', name: 'V100', role: 'Fill', on: false, x: 0.6, y: -Math.sqrt(1.24), z: 1.3, ev: -2, modifier: 'softbox', size: 0.8, gel: '#ffffff', target: [...face], beam: 100 },
  { id: 'C', unit: 'nikon', name: 'SB-5000', role: 'Background', on: false, x: 0.6, y: 0.8, z: 1.05, ev: -1, modifier: 'bare', size: 0.07, gel: '#ffffff', target: [...backgroundTarget], beam: 70 },
  { id: 'D', unit: 'sigma', name: 'Sigma EF-530', role: 'Hair accent', on: false, x: 0.6, y: 0.3, z: 1.55, ev: 0, modifier: 'snoot', size: 0.06, gel: '#ffffff', target: [...hair], beam: 24 }
];
// Shared by the three-light and four-light portraits so only C changes.
const crownAccent=()=>({on:true,x:.35,y:.58,z:1.82,target:[.04,0,1.43],ev:.5});
function recipe(id, name, category, description, why, steps, changes) {
  return {
    id, name, category, description, why, steps,
    lights: baseLights().map((light, index) => ({ grid: false, ...light, ...changes[index] })),
    camera: { iso: 100, aperture: 5.6, shutter: 160 },
    ambient: 0,
    background: 0.18
  };
}

export const presets = [
  recipe('single-light', 'One light, clear shadows', 'Foundation',
    'Start with a 65 cm softbox. Compare direction, distance and source size one at a time.',
    'The AD300 offers a modeling lamp and ample headroom for learning through diffusion. Start with one visible cause for every shadow.',
    ['Use the S65T on the AD300 and switch the other three lights off.', 'Move the key around the subject while keeping its distance and height steady.', 'Then change only height; watch the nose shadow and eye sockets.'],
    [{}, {}, {}, {}]),
  recipe('soft-loop', 'Soft loop portrait', 'Classic',
    'Keep the original 65 cm key and add a restrained 80 cm fill to make the shadows more readable.',
    'The key is unchanged from the one-light baseline, so the new fill is the only added cause. The broad fill opens shadows while Nikon and Sigma remain off.',
    ['Keep AD300 + S65T in the same position and at the same output as the one-light baseline.', 'Add V100 + Lapgood 80 cm on a second Bowens bracket close to the camera axis.', 'Set fill visibly weaker than key; preserve the short nose shadow.'],
    [{}, { on: true }, {}, {}]),
  recipe('rembrandt', 'Rembrandt with a narrow rim', 'Classic',
    'A gridded softbox shapes the face; an optional Nikon snoot separates the upper hair and shoulder.',
    'This uses the Nikon on the adjustable accent rather than assigning it permanently to fill. The exact triangle depends on the subject’s facial structure and head angle.',
    ['Use AD300 + S65T + fabric grid to the side and above the face.', 'Turn the face until the nose and cheek shadows meet, leaving a small lit triangle beneath the eye on the shadow side.', 'Add SB-5000 + SR adapter + AK-R1 snoot only as strongly as needed.'],
    [{ x: -1.0, y: -0.5, z: 1.7, grid: true, beam: 60 }, { on: false, ev: -3 }, { on: true, role: 'Hair / shoulder rim', x: 0.85, y: 0.65, z: 1.65, modifier: 'snoot', size: 0.06, target: [...hair], beam: 20, ev: -1.3 }, { modifier: 'bare', role: 'Optional background', target: [...backgroundTarget], x: -0.55, y: 0.8, z: 0.9, beam: 70 }]),
  recipe('clamshell', 'Seated clamshell', 'Classic',
    'Two softboxes above and below the camera axis make open, nearly symmetrical face lighting.',
    'The 80 cm upper key does most of the work. The smaller lower fill lifts the chin and eye shadows without becoming the dominant upward light.',
    ['Use AD300 + Lapgood 80 cm above the camera, angled down.', 'Use V100 + S65T 65 cm below the camera, angled up and substantially weaker.', 'Keep a clear gap for the lens and raise lower fill only until the shadows open.'],
    [{ x: -0.22, y: -0.95, z: 1.8, size: 0.8 }, { on: true, x: 0.22, y: -0.75, z: 0.65, size: 0.65, ev: -2 }, {}, { modifier: 'bare', role: 'Optional rim', beam: 70 }]),
  recipe('classic-four', 'Four-light studio portrait', 'Classic',
    'Separate control of facial shape, shadow brightness, hair accent, and background tone.',
    'AD300 and V100 handle diffusion. The Nikon lights a broader background area, while the Sigma uses the SR adapter and AK-R1 snoot for a small accent.',
    ['Keep AD300 + S65T key, V100 + Lapgood 80 cm fill, and Sigma + SR adapter + AK-R1 snoot exactly as in the three-light preset.', 'Add only the bare SB-5000, aimed at the background.', 'Adjust that new background source to set the backdrop tone without changing the face.'],
    [{}, { on: true, ev: -2 }, { on: true, ev: -1.2 }, crownAccent()]),
  recipe('color-four', 'Neutral face, colored background', 'Creative',
    'The V100 supplies a controlled blue background patch while the other flashes preserve neutral facial lighting.',
    'The native magnetic head makes the V100 convenient for the gel holder and grid. Nikon moves into the Lapgood 80 cm fill softbox. The AK-R1 snoot goes on the Sigma’s SR adapter.',
    ['AD300 + S65T + grid: keep white key light off the backdrop.', 'V100 + V11C gel + AK-R1 holder/grid: aim at a patch of backdrop behind the head.', 'SB-5000 + Lapgood 80 cm: weak fill. Sigma + SR adapter + AK-R1 snoot: a neutral hair accent.'],
    [{ grid: true, beam: 60 }, { on: true, role: 'Colored background', x: 0.6, y: 0.75, z: 1.05, ev: -0.8, modifier: 'grid', size: 0.075, gel: '#50a5ff', target: [...backgroundTarget], beam: 45 }, { on: true, role: 'Soft fill', x: 0.6, y: -Math.sqrt(1.24), z: 1.3, ev: -2.2, modifier: 'softbox', size: 0.8, target: [...face], beam: 100 }, { on: true, ev: -1.5 }]),
  recipe('color-edge', 'Color along the edge', 'Creative',
    'A blue rim traces the far shoulder while a neutral soft key keeps the face readable.',
    'Color lives on a different surface from the main facial light. The V100 carries the gel; the two rectangular speedlights can remain off until a specific gap needs filling.',
    ['AD300 + S65T + grid: build a neutral face with substantial shadow.', 'V100 + V11C gel + AK-R1 holder/grid: place behind and to camera-right, aimed toward the far shoulder.', 'Rotate the rim away from the lens and reduce white spill before increasing gel power.'],
    [{ grid: true, beam: 60 }, { on: true, role: 'Colored shoulder rim', x: 0.8, y: 0.6, z: 1.55, ev: -0.5, modifier: 'grid', size: 0.075, gel: '#50a5ff', target: [0.15, 0, 1.1], beam: 45 }, { role: 'Optional soft fill', x: 0.35, y: -1.2, z: 1.25, ev: -3, modifier: 'softbox', size: 0.8, target: [...face], beam: 100 }, { role: 'Optional background', modifier: 'bare', target: [...backgroundTarget], x: -0.55, y: 0.8, z: 0.9, beam: 70 }]),
  recipe('hard-editorial', 'Hard editorial portrait', 'Creative',
    'A small V100 key makes crisp shadows; the AD300 becomes a very weak soft fill.',
    'The most powerful flash does not have to be the key. Source size and direction define this look; the Nikon snoot and Sigma background light finish the separation.',
    ['V100 bare: put the small source above and to the side for a crisp nose shadow.', 'AD300 + Lapgood 80 cm: add only enough fill to retain shadow detail.', 'SB-5000 + SR adapter + AK-R1 snoot: narrow rim. Sigma bare: an independently controlled background pool.'],
    [{ role: 'Weak soft fill', x: 0.6185, y: -1.0712, z: 1.3, size: 0.8, ev: -3 }, { on: true, role: 'Hard key', x: -0.6, y: -0.85, z: 1.65, ev: 0, modifier: 'bare', size: 0.075, target: [...face], beam: 75 }, { on: true, role: 'Narrow rim', x: 0.8, y: 0.6, z: 1.6, ev: -1.8, modifier: 'snoot', size: 0.06, target: [...hair], beam: 20 }, { on: true, role: 'Background pool', x: -0.55, y: 0.85, z: 0.9, ev: -1.4, modifier: 'bare', size: 0.07, target: [...backgroundTarget], beam: 70 }])
];

const coreLessons = [
  {
    id: 'know-your-lights', labShortcut: 'ev', labFocus: 'A', labView: 'detail', title: 'Get to know your light', eyebrow: 'Output and coverage', duration: '25 min',
    summary: 'Start with one light and learn to judge brightness and coverage. Try the optional two-flash test to compare recycling times.',
    sections: [
      { heading: 'One stop halves the light', text: 'In the lab, keep a frame at 0 EV. Lower A’s Relative output to −1 EV. That one-stop reduction halves the light from A. Keep a second frame. Compare the brightness of the lit cheek, then find the tip of the nose shadow in each portrait. Leave the pose, light position and camera settings alone.' },
      { optional:true, heading: 'Energy and beam are different', text: 'The AD300Pro II is rated at 300 Ws. The V100’s maximum is 100 Ws in manual mode. Watt-seconds describe flash energy; guide numbers describe reach for a particular beam and ISO. A tightly zoomed speedlight can deliver a bright central spot without matching a studio flash’s total energy. Do not convert the Nikon or Sigma guide number into a precise watt-second figure, or predict softbox exposure from it.' },
      { optional:true, heading: 'Nikon versus Sigma', text: 'At ISO 100 and matched zoom, the SB-5000’s standard FX guide numbers are 34.5, 40.5, and 50 metres at 35, 50, and 105 mm. The Sigma EF-530 DG Super is 31, 40, and 53. Their output is close, and the small advantage changes with zoom. The Nikon’s quoted NiMH recycling is about 1.8 seconds versus about 4 seconds for the Sigma, with different battery test conditions. Faster recycling can matter more than this small output difference.' },
      {
        heading: 'Read the same two patches',
        text: 'Fill the camera frame with one matte target of uniform colour. Choose two equal squares, one at the centre and one toward the edge, both fully on the target. Keep focus, framing and processing fixed. By eye, compare the centres across photographs, then each edge against its own centre.',
        illustration: {
          src: './assets/lessons/flash-target-patches.svg?v=0.7.46', width: 360, height: 316,
          alt: 'Two equal squares lie halfway down a matte target. Their centres are 50% and 85% across the frame from the left.',
          caption: 'Use these positions if both squares fall on the target. Choose a nearer edge sample before the first frame if needed.'
        }
      },
      { optional:true, heading: 'Measure the two patches in a RAW file', text: 'For a numeric comparison, average one unclipped, black-level-corrected linear RAW channel in each square. Subtract each square’s no-flash baseline. Divide edge by centre only when both corrected readings are clearly above noise.' },
      { optional:true, heading: 'Choose by the job', text: 'Use the AD300 when diffusion, distance, or a small aperture demands headroom. The V100 is convenient for frequent changes between a softbox and magnetic accessories. Either older speedlight can carry the small AK-R1 snoot via your SR adapter. For the separate Godox SN-04, use the AD300Pro II with the AD-AS adapter. These are example assignments: use Your kit to map your own flashes to A–D, preserve each exercise’s light roles, and test your actual modifiers. In the lab, EV is an illustrative relative output setting, not a measured output ranking, TTL compensation, or a physical power fraction.' }
    ],
    labPreparation: 'No flash? Keep a frame in the lab, lower A’s Relative output by 1 EV and compare the cheek and nose shadow. With one flash, try the same change at home.',
    exercise: {
      title: 'Choose a test for the gear you have',
      steps: [
        'No flash? In the lab, choose Keep frame. Lower A’s Relative output by 1 EV, keep a second frame and compare. If both slots are full, use Replace frame 1 for the starting portrait and Replace frame 2 for the darker one. Find the nose shadow. Did its position change, or just its brightness? Record your observation and go to the quiz.',
        'One flash? Set manual exposure within normal sync and check that a no-flash frame looks dark. Photograph a matte wall at 1/8 manual power, then at 1/16. Keep the flash position, zoom and camera settings fixed. Compare the same centre and edge patches in both frames. Where did the light fall off? Record your observation and go to the quiz.',
        'Optional two-flash test. Use the remaining steps to compare two heads. The Nikon and Sigma are examples.',
        'Fix the camera square to the target, with manual exposure at normal sync, white balance and focus locked. Take a no-flash baseline. If the patches are lit, dim the room and retake it. Test any optical trigger alone and shield its spill while keeping the slave reliable.',
        'Bare pair at equal fraction. Put each flash window on the same mark, aimed at centre with the same orientation and panels stowed. Set both to 50 mm and the same manual fraction, Nikon on FX Standard. Fire one fully ready flash at a time using its tested trigger. Record both unclipped patches.',
        'Softbox pair at equal fraction. Try the Lapgood 80 cm with a Bowens speedlight bracket that fits both heads in turn. Keep the same box, diffusers, head zoom and insertion depth. Fix the front face and aim on their marks. Swap heads at the bare pair’s fraction and record both patches.',
        'Softbox pair at equal centre. Match the first boxed centre by changing only the second flash’s output. Record both fractions and compare the edges. If the controls straddle a match, record the closest setting.',
        'Recycle separately. At the centre-matched settings, time each flash from firing until its ready indication returns. Start each of three trials fully ready. Record battery type and charge, settings and times.'
      ],
      fieldRecord: {
        caption: 'No-flash baseline    Centre ______    Edge ______. Use the same two patches throughout.',
        columns: ['Trial and observations', 'Nikon SB-5000', 'Sigma EF-530'],
        rows: [
          ['Bare · fraction, centre, edge', '', ''],
          ['Box · equal fraction, centre, edge', '', ''],
          ['Box · matched centre, fraction, edge', '', ''],
          ['Recycle · batteries, three times (s)', '', '']
        ]
      },
      success: 'You can explain how output changes brightness and how placement shapes shadows. With two flashes, you can compare coverage and recycling time at matched centre brightness.'
    },
    quiz: {
      question: 'One flash lights the face. You halve its output without moving it or changing the camera settings. What happens?',
      options: ['The nose shadow moves toward the ear.', 'The cheek darkens and the nose shadow stays in place.', 'The cheek stays as bright and the shadow edge softens.'],
      answer: 1, explanation: 'One stop down halves the flash output. The cheek receives less light. The shadow stays in place because the direction of the light has stayed the same.'
    },
    presetId: 'single-light'
  },
  {
    id: 'shadow-direction', labShortcut: 'azimuth', labLights: [{id:'A', ...frontKey}], comparison: directionStudy,
    relatedLessonIds: ['butterfly-lighting','classic-shaping','split-lighting'], labForm: 'feminine', labPose: 'neutral', labView: 'detail', labFocus: 'A', title: 'Learn to read a shadow', eyebrow: 'Direction', duration: '20 min',
    summary: 'The nose shadow, cheek shadow, and catchlights reveal where the light actually is.',
    sections: [
      { heading: 'Start from the face', text: 'A flash’s position only becomes useful in relation to the face. Move a key toward the camera axis and the two sides receive more similar illumination. Move it sideways and one cheek falls into shadow. Turning the subject’s head also changes this relationship, even when the stand does not move. Watch the face before naming the pattern.' },
      { heading: 'Height has a separate job', text: 'Raise the key and the nose shadow falls downward. Raise it too far and the brow can hide the eyes. Lower it below eye level and the nose shadow points upward, creating an unfamiliar effect. For a seated subject, begin with the light centre roughly 30–50 cm above the eyes, aimed toward the face. This is a starting position, not a rule about flattering every person.' },
      { heading: 'Separate observation from labels', text: 'A short nose shadow that does not meet the cheek shadow is often called loop lighting. A lit triangle under the far eye can indicate a Rembrandt pattern. A near-side key gives broad lighting when it illuminates the cheek most visible to the camera; illuminating the smaller visible cheek gives short lighting. These depend on head angle as well as stand position. The simulator’s modeled face is a guide; check a real subject’s eye sockets and nose shape.' }
    ],
    exercise: { title: 'Make a direction contact sheet', steps: ['Use one light and a fixed camera exposure.', 'Photograph the sitter with A at 0°, −30°, −60° and −90°. Keep the floor distance and height fixed.', 'Keep the most useful angle and photograph three different heights.', 'Describe the nose shadow and far cheek. Check catchlights in your camera photographs.'], success: 'You can predict which side of the face will darken before moving the light.' },
    quiz: {
      question: 'The sitter and camera stayed still. In which frame was the softbox closer to the camera axis?',
      photos: [practicePortrait(75, 'Frame A', 'Only the image-right half of the face is clearly lit. The far eye is barely visible.'),
        practicePortrait(30, 'Frame B', 'The nose casts a short shadow to image left. Both eyes and much of each cheek are visible.')],
      options: ['Frame A', 'Frame B', 'Both used the same direction'],
      answer: 1, hints: ['Trace the shadow from the nose across the cheek in A. How much of the face can the light reach?', null, 'Compare the length and direction of the nose shadows, then check the eye on image left.'],
      explanation: 'In B the nose casts a shorter shadow and both eyes catch the light. The key moved from 75° to 30° on camera right, the opposite side from the lesson examples.'
    },
    presetId: 'single-light'
  },
  {
    id: 'relative-size', labShortcut: 'size', title: 'Softness is about apparent size', eyebrow: 'Quality of light', duration: '20 min',
    summary: 'Compare your 65 cm and 80 cm softboxes at the same distance, then find two distances where they look equally wide to the sitter.',
    sections: [
      { heading: 'In the lab, keep the distance fixed', text: 'The workshop reference uses 65 cm, the last picture in each row. If you saved a different size, use the settings in your exercise. First compare the 60 and 80 cm frames. Watch the shaded edge of the nose and the eye socket on image right. The wider box reaches a little farther around the nose. The middle of the shadow can still be dark. Now compare the Godox 65 cm with the Lapgood 80 cm. Expect a smaller difference, especially in a small preview.', comparison:softboxPortraits('female') },
      { heading: 'Inspect the shadow above the lip', text: 'Use the same patch of skin in each crop. Predict which diameter produces the widest transition, then switch between frames at full size.', comparison: {
        id:'nose-edge', title:'How far does the edge spread?',
        caption:'All three views use the same face, light position and exposure. A 5 cm change is hard to see here. Compare 60 with 80 first.',
        images:[60,80,65].map(cm=>({src:`./assets/lessons/nose-edge-${cm}.webp`,width:320,height:192,
          label:cm+' cm'+(cm===65?' · Lab start':''),alt:`Lower nose and upper lip with the ${cm} cm diffuser. The shadow fades toward image right.`}))
      }},
      { heading: 'Change the face, repeat the comparison', optional: true, text: 'The nose, brow and cheek are different distances apart on each face. Compare the three widths on this model before switching back. Which face makes the change easiest to see?', comparison:softboxPortraits('male') },
      { heading: 'In the room, match the apparent size', text: 'Measure from one cheek to the centre of each diffuser. Aim both faces squarely at that cheek, with the grids off. Start with the 80 cm box at 1 m. Put the 65 cm box about 81 cm away on the same line. From the cheek, the smaller box now fills the same angle.' },
      { heading: 'Calculate the distance for another box', optional: true, text: 'Multiply the original distance by the new diameter divided by the old diameter. For a 65 cm box replacing an 80 cm box at 100 cm, the mark is 100 × 65 ÷ 80 = 81.25 cm. A 60 cm box would go at 75 cm. Measure to the diffuser face, even if the stand sits farther back.' },
      { heading: 'Match exposure as a separate step', text: 'Two diffusers can subtend the same angle and deliver different exposures. Adjust manual flash output to match the lit cheek, then compare the width of the transition under the nose and chin. The drawings describe the geometry of a flat face. The brightness across a real diffuser, its shape and light reflected by the room can change the shadow you photograph.' },
      { heading: 'Compare the edge and the depth separately', text: 'Softness describes how gradually a shadow edge changes. Contrast describes the brightness difference between lit and shaded regions. One large softbox in a dark room can create very soft edges and deep shadows. A small bare flash with strong fill can create crisp edges and modest contrast. Change fill to explore contrast. Change the key’s apparent size to explore softness.' },
      { heading: 'Spread is a third variable', optional: true, text: 'A grid limits where light travels. A snoot makes a narrow patch. Neither automatically turns a small source into a large soft one. A fabric grid on a softbox can preserve a broad source while reducing spill, though its angle and close placement affect the result. A small plastic dome mainly redistributes light; it becomes useful for softening when nearby walls and ceilings provide a larger bounce source.' },
      { heading: 'Watch reflections separately', optional: true, text: 'A soft shadow does not guarantee an absence of shine. Skin and eyeglasses can reflect the source toward the camera, and a larger source may create a broader reflection. Observe those highlights while changing light angle. The lab’s approximate materials are not calibrated skin, eyes, or glass. Inspect sheen, reflections, and catchlights in real photographs.' }
    ],
    exercise: {
      title: 'Compare equal distance with equal apparent size',
      steps: [
        'In Lights, select A. Use Keep frame at 65 cm · S65T before changing Softbox diameter to 80 cm · Lapgood. Keep the second frame. Leave A at 0.0 EV. Compare the edge under the nose. The 1.13 m floor distance gives 1.20 m from the diffuser centre to the Face aim point.',
        'In the room, put each diffuser centre 1.20 m from the same cheek in turn. Keep the angle fixed. Match cheek brightness with flash output and photograph each box.',
        'For the second pair, mark 1.00 m for the 80 cm box and 81.25 cm for the 65 cm box. Match cheek brightness again. Photograph both without moving the sitter.',
        'Compare the edge above the lip in each pair. Which pair looks more alike? Record the distances and power settings, even if the difference is slight. Before the next lesson, predict what raising the light will do to the eye sockets and the nose shadow. Then test your prediction.'
      ],
      success: 'You can place a smaller box to match the apparent size of a larger one and show whether the shadow edges agree at matched cheek brightness.'
    },
    quiz: { question: 'Your 80 cm diffuser is 1.00 m from the cheek. Where would a 65 cm diffuser look just as wide to the sitter?', options: ['1.00 m from the cheek', '0.8125 m from the cheek', '1.20 m from the cheek'], answer: 1, explanation: 'Both diameter-to-distance ratios then equal 0.80. Keep the diffuser faces perpendicular to the line to the cheek and match exposure separately.' },
    presetId: 'single-light', labFocus: 'A', labView: 'detail', relatedLessonIds: ['softbox-distance-study']
  },
  {
    id: 'face-body-contours', title: 'Shape face and body contours', eyebrow: 'One light, different surfaces', duration: '25 min',
    summary: 'Choose which contours to emphasize and which transitions to soften by separating light direction, source size, and viewpoint.',
    sections: [
      { heading: 'Read the transition across a surface', text: 'The reference opens in Upper body framing with one softbox in front of the subject, aimed at the upper body. Moving the key to the side shows where the shirt curves away from the light. Look for the same transition across a cheek or around a shoulder. Light grazing across a surface can make small changes in relief or fabric texture more visible. Choose whether to emphasize or soften a contour according to the portrait’s intention and the subject’s preference.' },
      { heading: 'Separate direction from softness', text: 'First move the key around the subject at a steady distance and height. Then keep the chosen direction and increase the softbox’s apparent size for a separate comparison. A larger apparent source broadens shadow transitions; it can still leave a deeply shaded side. Moving the box closer also changes falloff across the body, so match brightness at one chosen area and inspect the other areas separately. More output brightens the result without making the source larger.' },
      { heading: 'Let pose and viewpoint have their own test', text: 'Keep the light fixed and compare Straight-on reference with Three-quarter turn. Notice which surfaces catch light. In a real shoot, refine the head or torso turn in small, comfortable steps. Return to the reference pose before changing camera viewpoint. The app offers approximate preset poses; rotating the studio plan does not move its portrait camera. Test fabric, skin reflections, and individual proportions with your subject. Describe a clearer edge or a gentler gradient, rather than judging a body against an ideal.' }
    ],
    exercise: { title: 'Make a contour contact sheet', steps: ['Load the reference. With A at 0° and aimed at Upper body, compare the two sides of the shirt just above the waistband. Save the frame.', 'Move only A’s Direction around subject to −75°. Compare the tones between the sleeve hems and across the waist. Try an intermediate angle, then repeat the pair on the other study character.', 'As a separate test, keep the light in place and swap softbox diameters if you have two sizes. Match brightness on the same patch of fabric with output and compare the transition across the torso.', 'In the room, repeat the chosen setup with a small subject turn; restore the pose before making a separate camera-viewpoint comparison.', 'Record which placement emphasizes the chosen contour and which gives a gentler transition, with one reason for each.'], success: 'You can distinguish a change in contour visibility from a change in shadow softness, and reproduce each with one light.' },
    quiz: { question: 'You like the side-lit shape but want a gentler transition into shadow. What should you test first?', options: ['Increase the key’s apparent size while keeping its direction', 'Raise flash output without moving anything', 'Add three more lights at once'], answer: 0, explanation: 'Apparent source size controls transition softness. Keep direction steady to preserve the basic shape, and compensate brightness separately.' },
    presetId: 'single-light', labFocus: 'A', labShortcut: 'azimuth', labView: 'body', labForm: 'feminine', labPose: 'neutral',
    labLights: [{ id: 'A', x: 0, y: -Math.hypot(0.8, 0.8), target: [0, 0, 0.8] }]
  },
  {
    id: 'posing-and-light', labShortcut: 'pose', title: 'Let the pose change the light', eyebrow: 'Pose and illumination', duration: '25 min',
    summary: 'Explore familiar portrait poses with one fixed light, watching face angles, arm spacing, and the shadows each creates.',
    sections: [
      { heading: 'Turn the subject before moving the stand', text: 'For the pictured profile, leave A aimed at Face and switch from Straight-on reference to Side profile in Upper body framing. For the following body study, choose Reset starting setup. In Lights, change A’s Aim at from Face to Upper body. Select Three-quarter turn without moving the light or its aim point. Turning the torso and face changes which surfaces receive light and which cheek the camera sees. Compare the nose shadow, far cheek, and shoulder. A pose can change the lighting pattern even when the equipment stays still. First observe that change; adjust aim separately afterward if the intended area leaves the beam.' },
      { heading: 'Keep the shoulders angled and turn only the face', comparison: fixedShoulderTurn,
        text: 'For this detail study, use Reset starting setup. Choose Hair and face detail in Framing, leave A aimed at Face and keep Hair on in Chestnut. Under Pose, select Three-quarter turn and then Three-quarter, face turned back. Switch directly between the two to keep the shoulder angle fixed. Repeat the pair after changing Model. With a sitter, ask them to keep their shoulders comfortable and turn their nose a little toward the softbox.' },
      { optional:true, heading: 'Bring the key down for a seated portrait', comparison: seatedStudy,
        text: 'Choose Reset starting setup and keep Upper body framing. Select Seated · hands on thighs. The automatic camera and Face aim move down 26 cm. The stand stays at 1.65 m, so the light now comes from a steeper angle. Look at the eyes and the shadow below the nose. Lower A to 1.39 m to restore its original angle and distance. Keep this frame, then change only Pose to Seated · angled toward camera. Compare the shoulders and the space around the elbows. Repeat with the other model. With a real sitter, measure the change in eye height and adjust by that amount.' },
      { optional:true, heading: 'Let the sitter lean toward the light', comparison: seatedLeanStudy,
        text: 'Reset the starting setup and choose Upper body framing. Select Seated · relaxed, aim A at Face and set its height to 1.39 m. On a phone follow one column at a time. Try Seated · relaxed, then Seated · leaning forward. Keep the second frame. Now choose Seated · elbow on knee and keep it beside the first. The face moves lower and closer to the lens. What happens to the shadow under the brow? If the eyes go dark, lower A a little and compare again. In person, let the sitter find a comfortable point of support and turn the broad palm slightly away from the camera.' },
      { heading: 'Give the arms a deliberate shape', comparison: hipArmShape,
        text: 'Choose Reset starting setup for the female model in Upper body framing and Straight-on reference. In Lights, select A. Move Direction around subject from −45° to +45° and change Aim at from Face to Upper body. Keep the 65 cm softbox there for both pictures. Find the arm on image right, then choose Hand on hip. Notice where the elbow reveals the wall and where the fingers overlap the clothing. Return to Straight-on reference before trying Arms crossed and looking for overlap or cast shadows. With a sitter, invite a light touch and a comfortable elbow position.' },
      { optional:true, heading: 'Check the eyes when the chin changes',
        illustration: {strips:['Female model','Male model'], src: './assets/lessons/chin-pitch-both-rigs.webp', width: 840, height: 792,
          alt: 'Two rows show the female and male models. In each row the shoulders stay level. From left to right, the chin rises away from the collar and more of the underside of the nose becomes visible.',
          caption: 'From left to right, each row shows Chin forward and down, Straight-on reference and Slight chin lift. The same 65 cm key is aimed at Face throughout.'},
        text: 'For the pictured chin study, use Hair and face detail framing, A aimed at Face and the same camera position for all three poses. Compare Chin forward and down, Straight-on reference and Slight chin lift. Inspect the brow, eye area, nose shadow, and space below the jaw. With a person, ask for a small chin adjustment without pressing it into the chest or tensing the neck; check comfort and eye visibility. A slight lift toward a high key can help the eyes receive light, so choose the direction that serves the picture. The app deforms a rigged mesh but does not reproduce individual mobility, expression, gaze, or calibrated eye reflections. Refine those details with the person in front of you.' }
    ],
    exercise: { title: 'Make two pose comparisons', steps: [
      'Keep A aimed at Face. In Hair and face detail compare Three-quarter turn with Three-quarter, face turned back. Leave the shoulders fixed. Predict which cheek will brighten and check the nose shadow.',
      'Choose Reset starting setup. Use Upper body framing and set A’s Aim at to Upper body. Set A to +45°. Compare Straight-on reference with Hand on hip and follow the gap inside the elbow.',
      'In the room, invite a comfortable turn, then a small arm adjustment. Keep the light fixed within each pair and note one shadow and one outline that changed.',
      'Optional studies above cover sitting, leaning and chin position. For Seated · hands on thighs, lower A to 1.39 m. Reset before each new study. Compare Chin forward and down, Straight-on reference and Slight chin lift with A aimed at Face.'
    ], success: 'You can direct a change in cheek shadow with the head and a change in outline with the arm while keeping the light fixed within each pair.' },
    quiz: { question: 'The nose shadow shifts during the portrait. How can you test whether a small head turn caused it?', options: ['Repeat the turn with the key fixed.', 'Turn the shoulders and re-aim A together.', 'Move the camera to follow the nose.'], answer: 0, explanation: 'A fixed key and camera let you see what turning the face alone changes. Check the collar to verify that the shoulders stayed put.' },
    presetId: 'single-light', labFocus: 'A', labView: 'body', labForm: 'feminine', labPose: 'neutral',
    relatedLessonIds: ['crossed-arm-view', 'release-near-shoulder']
  },
  {
    id: 'camera-perspective', title: 'Choose the viewpoint, then the framing', eyebrow: 'Camera position and lens', duration: '25 min',
    summary: 'Separate camera distance from focal length, then see how moving around a fixed subject changes the face you show.',
    sections: [
      { heading: 'Distance sets near-to-far proportions', text: 'Move the camera closer and nearer features occupy more of the picture relative to farther features. Step back and those relative size differences become smaller. Changing Lens focal length from the same position changes the field of view and image scale, without creating a new viewpoint. Compare those two operations separately before pairing them. The lab uses a simplified perspective camera; lens distortion, focus effects, and depth of field are not simulated.' },
      { heading: 'Move the camera without moving the key', text: 'Camera direction moves your viewpoint around the subject; Camera distance moves it nearer or farther away. Camera height changes the viewing level, while Look at height changes where the camera points. With pose and lights fixed, compare views from either side of the face. The light still reaches the same surfaces, but you see different amounts of the lit and shaded cheeks. A broad or short lighting appearance therefore depends on the camera’s view as well as the key’s position.' },
      { heading: 'Compare at similar framing', text: 'Make an upper-body reference, increase Camera distance, then increase Lens focal length until the subject occupies a similar height in the frame. Compare the nose, near shoulder, hands, and background scale. The changed perspective comes from the new position; the longer lens lets you restore framing. Choose distance for the proportions and working space you want, then choose focal length for composition. Keep exposure and lighting unchanged so brightness does not distract from the geometry.' }
    ],
    exercise: { title: 'Make three frames from two camera marks', steps: [
      'Open the reference. Camera starts at 0° and 1.05 m from the aim point on the floor, with an 85 mm lens. Camera height and Look at height are both 1.20 m. The pictures use the female model, Three-quarter turn and Chestnut hair on. Find the visible ear, the nearer eye and the tip of the nose.',
      'In Camera, change only Distance to aim point on floor to 2.10 m. Keep Lens focal length at 85 mm. More of the torso and backdrop now fit in the frame.',
      'Leave the camera on the far mark. Change only Lens focal length to 170 mm. The narrower field of view gives the same framing as taking the central half of the far 85 mm frame’s width and height. Check the visible ear and cheek against the far 85 mm frame.',
      'Compare the near 85 mm and far 170 mm portraits at full size. They match in scale at the aim plane. The near view gives the forward facial features slightly more prominence. Look at the span from nearer eye to nostril relative to the visible ear.',
      'With the Nikon Zf and an 85 mm prime, mark two distances on the same line, with the second twice as far from the subject mark. Keep the camera level, focus on the near eye, and take both photographs. Apply the same 4:5 aspect ratio to both, then take a centred half-width and half-height crop of the farther frame to compare at similar framing. Use working distances that let your lens focus and keep the whole face in the nearer frame.',
      'For a separate comparison, return to the reference and change only Camera direction, then only Camera height. Watch how much of each cheek or shoulder is visible.'
    ], success: 'You can identify which pair shares a viewpoint, reconstruct the far 170 mm framing with an 85 mm crop, and point out one modest change caused by moving the camera.' },
    quiz: { question: 'You step back and use a longer lens to keep similar framing. What primarily changes the near-to-far proportions?', options: ['The new camera position', 'The longer focal length by itself', 'The smaller angle covered by the flash'], answer: 0, explanation: 'Camera position determines geometrical perspective. Focal length selects the field of view from that position.' },
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'three-quarter',
    labCamera: { position: [0, -1.05, 1.20], target: [0, 0, 1.20], focalLength: 85 }
  },
  {
    id: 'distance-falloff', title: 'Use distance to control falloff', eyebrow: 'Light in space', duration: '20 min',
    summary: 'Back the key away from a sitter on a fixed mark. Find the flash setting that restores the wall, then the one that restores the cheek.',
    sections: [
      { heading: 'Keep the sitter on one mark', text: 'In David Hobby’s Strobist distance study, the sitter stays in place in front of the same wall while the light moves. In the near frame, find the lit cheek below the eye on image left and the plain wall just left of the ear on that side. Compare those same two patches in each frame. The lab’s subject-to-wall distance is 1.80 m throughout.' },
      { heading: 'Keep the same lighting direction', text: 'Distance on floor measures horizontally. When the softbox moves from 1.13 m to 2.25 m on the floor, raise its centre from 1.65 m to 2.05 m. The Face aim point is 1.25 m high, so the box sits about twice as far away and twice as far above the face. For a compact source, doubling the distance gives roughly one quarter of the illumination, a two-stop loss. With a real diffuser, use that estimate to get close, then check the cheek.' },
      { heading: 'Choose which patch to restore', text: 'Backing up nearly doubles the key-to-face distance. The key-to-wall distance grows by a smaller proportion, so the wall receives more light relative to the cheek. Once the stand reaches the far mark, increasing output brightens both patches together. This drop in illumination with distance is called falloff. For a lighter wall at the same cheek brightness, start farther away and bring up the power. For a darker wall, start closer and reduce the power.' }
    ],
    exercise: {
      title: 'Match the wall, then match the cheek',
      steps: [
        'Open the reference. It uses the female model, Gentle head tilt and Hair and face detail framing. The illustrations use Hair on and Chestnut. Only A is on, with the ungridded 65 cm softbox at −45° and Aim at set to Face. At 1.13 m on the floor, 1.65 m high and 0.0 EV, note the wall and cheek tones.',
        'In Lights, set Distance on floor to 2.25 m and Light centre height to 2.05 m. Set Relative output to +0.9 EV. Compare the wall beside the ear with the near reference. Its tone is close. How much darker is the lit cheek?',
        'Predict what will happen to the wall when you restore the original cheek brightness. At the same far position, set Relative output to +2.0 EV. Check the cheek first, then compare the wall beside the ear with the near reference.',
        'In the room, mark the sitter, camera and both stand positions. Photograph the cheek and wall with the close key. Keep pose, framing, wall and manual camera exposure fixed. At the far mark, adjust manual flash output until the original wall tone returns and make a photograph. Then match the original cheek and make another. Record the settings your modifier and room need.'
      ],
      success: 'You can show which far frame restores the wall and which restores the cheek, then choose a distance and power for the portrait you want.'
    },
    quiz: { question: 'At the far stand position, the cheek matches the near frame but the wall is lighter. What happens if you lower flash output to match the wall?', options: ['The cheek also darkens.', 'The cheek keeps its brightness.', 'The wall shadow moves to the other side.'], answer: 0, explanation: 'Both patches receive light from A. Moving the stand changed their relative illumination. Lowering power at that position reduces the light reaching both.' },
    presetId: 'single-light', labFocus: 'A', labShortcut: 'distance', labView: 'detail', labForm: 'feminine', labPose: 'head-tilt', labRoom: {backdropY: 1.80},
    relatedLessonIds: ['softbox-distance-study', 'low-key']
  },
  {
    id: 'exposure-control', labShortcut: 'aperture', title: 'Make exposure repeatable', eyebrow: 'Power and synchronization', duration: '25 min',
    summary: 'Stop down from f/5.6 to f/8, then bring the cheek back to its original brightness with one manual flash.',
    sections: [
      { heading: 'Begin below normal sync', text: 'For a seated studio exercise on the Nikon Zf, start at 1/160 s, ISO 100, f/5.6, with Auto ISO off. Take a frame without flash. If the room is still prominent, reduce ambient light or adjust exposure. At normal sync, shutter speed mainly changes the continuous ambient contribution; aperture and ISO change both flash and ambient. HSS allows faster shutter speeds with a compatible chain, but reduces usable flash output and is unnecessary for this starting exercise.' },
      { heading: 'Use manual output to learn', text: 'A fixed studio scene is easier to diagnose with fixed flash output. Moving from 1/4 to 1/8 power reduces one flash by one stop. Stopping down from f/5.6 to f/8 reduces exposure from every light by about one stop. The f-numbers are rounded. Using the displayed numbers, the preview gives about 98% of the starting flash exposure when you double A at f/8. TTL can be excellent when distance changes, but changing framing or reflective clothing can also change the automatic result. A TTL compensation of −2 is not a guarantee that fill measures two stops below key.' },
      { heading: 'Check the whole trigger chain', text: 'The AD300 and V100 have Godox X receivers. In the example kit, the SB-5000 uses an XR receiver; keep the Nikon in the receiver-required normal TTL mode even when commanding manual output from the transmitter. The Sigma fired in the workshop owner’s test, but that alone does not establish remote TTL or HSS. If you are using its simple optical slave, avoid TTL preflashes in the triggering lights so it fires during the exposure. Keep its optical sensor visible to a triggering flash.' }
    ],
    exercise: { title: 'Recover the cheek exposure at f/8', steps: ['Open the reference at ISO 100, 1/160 s and f/5.6. Only A is on, at 0 EV. Pick a patch of cheek under the image-left eye and trace the nose shadow beside it.', 'Under the portrait, change Aperture to f/8. Leave A at 0 EV. Compare the cheek and the wall with the first frame.', 'Keep f/8. In Lights, select A and raise Relative output to +1.0 EV. Compare the cheek with the starting frame, then check whether the nose shadow moved.', 'Repeat with a sitter. First check that a frame without flash is dark at the starting settings. Make your three photographs with manual flash and fixed ISO. Double your starting flash power for the last frame, for example from 1/8 to 1/4, and compare the cheek exposure and depth of field.'], success: 'You can restore the flash-lit cheek at a smaller aperture while keeping the direction and position of its shadow.' },
    quiz: { question: 'You have stopped down from f/5.6 to f/8. Keeping f/8, ISO and the stand position fixed, how can you recover the original flash-lit cheek exposure?', options: ['Double the manual flash output', 'Halve the manual flash output', 'Change the shutter from 1/160 s to 1/80 s'], answer: 0, explanation: 'One stop more manual flash output compensates for the approximately one-stop aperture change. At normal sync with negligible ambient, a longer shutter interval adds little light to this portrait.' },
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labPose: 'neutral', labForm: 'feminine', relatedLessonIds: ['window-flash-balance']
  },
  {
    id: 'window-flash-balance', labShortcut: 'shutter', labForm: 'feminine', title: 'Balance a window with one flash', eyebrow: 'Continuous light and flash', duration: '25 min',
    summary: 'Begin with diffuse daylight alone, then add one flash only for the contribution the portrait needs.',
    sections: [
      { heading: 'Read the window before adding flash', text: 'This study uses one flash plus a diffuse window; the lesson’s light count counts flashes. The lab opens with the window on and all flashes off. A window can light the front, side, or back of a subject depending on its position relative to the subject and camera. Compare window walls before changing exposure, then choose one direction. Hold window size, warmth, and daylight strength steady while learning the balance. A larger window can change both softness and contribution, so test its size separately.' },
      { heading: 'Use shutter speed within normal sync', text: 'With aperture, ISO, and manual flash output fixed, a longer exposure records more continuous window light. Changing from 1/160 s to 1/80 s records twice that contribution, including daylight falling on the face. A short flash pulse fully captured within normal sync contributes approximately the same exposure at both settings. Aperture and ISO change both contributions. This separation does not apply unchanged in HSS; keep the exercise below normal sync and judge real motion blur in actual photographs.' },
      { heading: 'Add a specific contribution', text: 'After choosing the window-only exposure, switch A on and use its position and output to add the face illumination you want. Compare window-only and combined views before adding another flash. If the window already gives the intended shape, the flash may only need a quiet supporting role. The app models a uniform diffuse window with relative strength; it does not predict actual daylight, direct sun, weather, glass transmission, or room reflections. Settle the final balance with a test photograph.' }
    ],
    exercise: {
      title: 'Make a daylight-and-flash comparison',
      steps: [
        'Open the lab. For the same hair tone as the pictures, choose Chestnut under Hair & tone. Room & windows shows the enabled left-wall window. Keep its size, strength and position fixed. All flashes start off. The exposure starts at ISO 100, f/5.6 and 1/160 s.',
        'In the Shutter control beneath the portrait, choose 1/80 s for the first illustrated frame. Look at the cheek on image left and the wall beside it. Return to 1/160 s for the second frame. Keep aperture and ISO fixed.',
        'Stay at 1/160 s. Open Lights, select A and switch it on at the reference output of 0.0 EV. Leave B, C and D off. Compare Without A with Full setup and look at the eye on image right, the shirt and the wall.',
        'For frame four keep A on at 0.0 EV and return to 1/80 s. Compare with frame three. Where did more daylight register? Check for movement in your camera photograph.',
        'For your own portrait, choose a window exposure first. Adjust flash output until the shadow side reads the way you want. Keep flash output fixed and repeat the shutter comparison, then try the sequence beside a real window and record your settings.'
      ],
      success: 'You can identify the continuous-light and flash contributions separately and choose which control changes their balance at normal sync.'
    },
    quiz: { question: 'At normal sync, with aperture, ISO, and manual flash output fixed, a slower shutter mainly increases…', options: ['Daylight on the wall alone, since flash sets face exposure', 'The energy recorded from the full flash pulse', 'Daylight wherever it falls'], answer: 2, explanation: 'Window light accumulates throughout the exposure and can illuminate the face as well as the background. A fully captured short flash pulse is approximately unchanged.' },
    presetId: 'single-light', labFocus: 'A', labView: 'portrait', labPose: 'neutral', labWindows: true, labStartingFlashes: []
  },
  {
    fieldPhotos:{slots:['Loop','Rembrandt'],prompt:'Use two matching portraits. Find the gap beside the nose, then check whether the far eye stays readable. Pick the stronger expression.'},
    id: 'classic-shaping', title: 'Loop and Rembrandt lighting', eyebrow: 'One key, two patterns',
    relatedLessonIds: ['butterfly-lighting','split-lighting','broad-short-study','two-light-fill'], duration: '30 min',
    summary: 'Use one key and the subject’s head angle to create loop and Rembrandt patterns before adding fill.',
    sections: [
      { heading: 'Build the key first', text: 'Begin with the AD300 in the 65 cm or 80 cm softbox, about 30–45° from the camera and above the eyes. Adjust its position until the nose casts a short downward shadow that stays separate from the cheek shadow. For a more dramatic pattern, move farther to the side or turn the face so the shadows connect and leave a lit triangle below the far eye. Small movements matter more than exact textbook angles.' },
      { heading: 'Let the head angle participate', text: 'Keep the light fixed and ask the subject to turn slightly toward it, then away. Watch the nose shadow, the lit cheek, and the visibility of the far eye. Small turns can create a larger visual change than moving the stand several centimetres. Try short lighting, with the smaller visible cheek illuminated, and broad lighting, with the larger visible cheek illuminated. Neither is universally better; choose the face shape and mood you intend.' },
      { heading: 'Control what the background receives', text: 'Use the S65T grid when a soft key spills onto the wall. Aim the softbox slightly across the face rather than directly at the wall behind it; this is feathering. Check how the background tone helps or hides the unlit side of the subject. For this lesson, leave every other flash off. Notice any shadow that seems too deep and record it as a specific problem for the next lesson’s fill light, rather than solving everything at once.' }
    ],
    exercise: { title: 'Make a two-look portrait pair', steps: ['Start with A alone at −45°. Keep the loop frame, then set Direction around subject to −57°. Keep the second frame and inspect the triangle below the far eye.', 'Predict what turning the face slightly away from that light will change.', 'Reset to −45° and compare Straight-on reference with Three-quarter turn. With a real sitter, make smaller turns and fine tune the angle for that face.', 'Choose one of the two patterns for the expression. Note the angle, height and floor marks. Rebuild it later with another face using your notes. Check the gap, the far eye and the lit cheek before looking at your original.'], success: 'You can show the gap in loop lighting, the triangle in Rembrandt lighting and recreate your choice with the far eye readable.' },
    quiz: {
      question: 'You want a loop on this sitter. Which move should reopen the gap between the nose shadow and the cheek shadow?',
      photos: [practicePortrait(55, 'Study the cheek on image left', 'A patch of light tapers below the eye on image left. The shadow beside the nose meets the dark outer cheek.')],
      options: ['Bring the key toward the lens axis.', 'Move the key farther around the side.', 'Increase output at the same angle.'],
      answer: 0, hints: [null, 'Moving farther sideways lets the nose hide more of the cheek. Which direction shortens its shadow?', 'Power changes brightness. What changes the direction of the shadow?'],
      explanation: 'The lit triangle is on image left this time. Swing the camera-right key toward the lens until a narrow strip of lit skin separates the two shadows.'
    },
    presetId: 'single-rembrandt', labFocus: 'A', labShortcut: 'azimuth', labForm: 'feminine', labPose: 'neutral', labView: 'detail',
    // Start at −45° while preserving the Rembrandt recipe's original floor distance.
    labLights: [{ id: 'A', x: -Math.hypot(1, 0.5) / Math.SQRT2, y: -Math.hypot(1, 0.5) / Math.SQRT2 }]
  },
  {
    id: 'clamshell-beauty', title: 'Build clamshell and beauty light', relatedLessonIds: ['butterfly-lighting','two-light-fill'], eyebrow: 'Soft frontal portraits', duration: '25 min',
    summary: 'Balance upper and lower light without losing facial dimension or lighting upward too strongly.',
    sections: [
      { heading: 'Let the upper source lead', text: 'Reverse the box assignments for this exercise. Place the AD300 with the Lapgood 80 cm above the camera axis, tilted down toward a seated subject. Use the V100 with the Godox S65T 65 cm on its own Bowens bracket below the lens and tilt it up. Keep a clear shooting gap between them. A slight lateral offset can make the supports practical, but large offsets introduce a different left-to-right lighting pattern.' },
      { heading: 'Add lower fill slowly', text: 'The lab opens with only upper key A on. With lower fill B selected, inspect the shadows beneath the nose, lower lip, and chin. Switch B on at its starting output of −2 EV, then increase its output until those shadows open. If the lower source becomes too strong, it can create upward shadows, bright nostrils, or two competing directions. With a sitter, check for a second catchlight as the lower source comes on. Inspect its position and any reflections in glasses in the actual photograph. A small change in light height or angle can move a reflection away from the pupil.' },
      { heading: 'Read the light in the eye', comparison: catchlightStudy,
        text: 'A catchlight is a reflection of a light source in the eye. Reset the setup, choose Hair and face detail and keep a frame with A alone. Switch on B at −2 EV and wait for the image to sharpen before keeping the second frame. Check the reflection and the shadow below the nose together. An eyelid can hide the upper reflection, especially on the male model. Try lowering A slightly. The reflections are approximate, so judge the balance by the shadows on the face.' },
      { heading: 'Explore a crisper variant', text: 'For a separate test, switch off B and move its S65T to the upper light in place of the Lapgood. Photograph the diffused S65T first. If you have its deflector plate, follow the assembly instructions and repeat with the plate. Match cheek brightness and keep the upper stand fixed. Removing diffusion can change both brightness and character, so re-meter or retest. Do not assume a plate exactly duplicates a dedicated rigid beauty dish. A background or hair light is optional; this setup can succeed with just two sources.' }
    ],
    exercise: { title: 'Find the lower-fill limit', steps: ['Start with the upper key only and make a reference frame.', 'Switch on lower fill B at its starting output of −2 EV. If that already softens the jaw too much, try −3 EV first.', 'Predict how the jawline will change. Raise B in small steps to −0.5 EV and check the underside of the chin. If you lose the edge of the jaw, back B down until it returns.', 'Compare the nose, chin and eye-socket shadows and return to your preferred balance. With a sitter, check the catchlights in the final photograph.'], success: 'You can recognize when lower fill supports the upper key and when it begins competing with it.' },
    quiz: {
      question: 'You like the light from above. After you switch on the lower softbox, the underside of the chin brightens as shown. How would you restore a stronger jawline?',
      photos: [{src:'./assets/lessons/practice-lower-fill.webp',label:'Both boxes on',alt:'A front-facing sitter has light under the nose and chin. The jaw and neck are close in brightness.',width:400,height:500}],
      options: ['Reduce the lower fill.', 'Lower the upper light’s output.', 'Raise both stands together.'], answer: 0,
      hints: [null, 'Weakening the upper light gives the lower box even more influence. Which light is reaching under the chin?', 'Moving the upper box changes the nose shadow you liked. Which source can you adjust on its own?'],
      explanation: 'Reduce B in small steps until a shadow separates jaw and neck. Check that the eyes still read. Keep the upper key fixed while you decide.'
    },
    presetId: 'clamshell', labFocus: 'B', labShortcut: 'on', labForm: 'feminine', labPose: 'neutral', labView: 'portrait', labStartingFlashes: ['A']
  },
  {
    id: 'four-light-separation', title: 'Four-light portrait with a background light', eyebrow: 'Key, fill, hair and background', relatedLessonIds: ['third-light','high-key','color-spill'], duration: '35 min',
    summary: 'Control the face, shadows, background, and accent independently, then test for unwanted overlap.',
    sections: [
      { heading: 'Assign roles, not permanent identities', text: 'For this recipe, use AD300 + S65T for key, V100 + Lapgood 80 cm for fill, bare SB-5000 for the background, and Sigma + SR adapter + AK-R1 snoot for a small hair accent. This allocation saves the diffused jobs for convenient sources with headroom and puts the snoot on the light serving a small area. It does not mean the Sigma must always be the accent or the Nikon cannot be a key.' },
      { heading: 'Add only the missing job', text: 'Keep the key, fill, and restrained hair accent from the three-light study. Add only the Nikon background source, leaving those three lights and the camera unchanged. Choose a background tone rather than automatically making it white. Compare the new source on and off: the backdrop should change while the face and hair retain their earlier shape. If the cheek changes, aim C away from the sitter or block the spill and check the wall again.' },
      { heading: 'Four lights are a capacity, not a quota', text: 'A small home room can accumulate wall bounce rapidly. More sources can erase the shape you established with the key. Switch off any light whose job is already supplied by another source or the room. All four active sources need appropriate support; the plan diagram’s stand symbols do not imply four owned stands. Maintain a clear route around the camera and subject, and keep the narrow accent beam out of the camera lens.' }
    ],
    exercise: {
      title: 'Check the background light in two frames',
      steps: [
        'Choose Without C and use Keep frame. Restore Full setup and keep the second frame. The comparison tray holds two frames.',
        'Compare the wall just outside the head, then the lit cheek and the edge of the hair. Which parts changed when C came on?',
        'If the cheek brightens, aim C away from the sitter or block the spill in the room. Repeat the pair before changing any other light.',
        'Optional lighting record. Use Save portrait PNG for Without C and Full setup. Then select each light in turn and save A only, B only, C only and D only. Label the six files and note any light reaching an unintended surface.'
      ],
      success: 'The wall changes tone between the two frames while the cheek and hair retain their shape. You can identify and correct any spill from C.'
    },
    quiz: { question: 'The background looks right with C on, but the cheek brightens too. How can you keep the wall tone and protect the cheek?', options: ['Turn down the key and leave C alone.', 'Aim or flag C away from the sitter.', 'Close the aperture and turn the key up.'], answer: 1, hints: ["Changing the key also changes the facial shadows you liked. Which light caused the new spill?", null, "Closing the aperture also darkens the wall. Look for a way to redirect the spill."], explanation: 'Compare Without C with Full setup. If C is spilling onto the face, control its path and check the wall again before changing the portrait lights.' },
    presetId: 'classic-four', labFocus: 'C', labShortcut: 'without', labForm: 'feminine', labPose: 'neutral', labView: 'portrait'
  },
  {
    id: 'color-spill', title: 'Place color where you want it', eyebrow: 'Creative gels', duration: '35 min',
    summary: 'Keep neutral facial light separate from a colored background or edge, using the accessories you actually own.',
    sections: [
      { heading: 'Separate the surfaces', text: 'Start with a neutral key on the face and a gelled light aimed at the background. Move the subject away from the wall when space allows, and use the key’s fabric grid to reduce white spill. In this recipe, the V100 uses the AK-R1 gel holder and grid with a V11C color gel. Use a compatible Bowens speedlight bracket to put the SB-5000 in the Lapgood 80 cm for fill. The AK-R1 snoot uses the SR adapter on the Sigma. No accessory piece needs to be in two places at once.' },
      { heading: 'More power does not always mean more color', text: 'A gel absorbs part of the light. Increasing that light can help exposure, but pushing the backdrop too bright can wash out the color or clip a channel. White key or fill spill can also dilute the result. First reduce contamination and check a raw file or histogram; then adjust gel output. A neutral or moderately dark background is often easier to saturate than a brightly lit white wall.' },
      { heading: 'Move the color to an edge', text: 'For another look, move the gelled V100 behind and to the side, aimed at a shoulder or the far side of the face. Keep the key neutral and check where the two beams overlap. Fix white balance so frame-to-frame color stays comparable. The simulator uses simplified RGB transmission and approximate surface materials; real gel spectra, camera response, skin, fabric, and reflective surfaces can change the actual color substantially.' }
    ],
    exercise: { title: 'Make a color-and-spill series', steps: ['In the four-light lab, compare Without B, B only and Full setup. Without B still includes fill C and accent D.', 'Select A and choose Without A. Restore Full setup, select C and try Without C. Which side regains more blue each time? Check what happened to the shadow cheek.', 'In the studio, start a separate two-light test with C and D off. Photograph the key A alone, the gel B alone and both together. Match the camera settings across all three.', 'If the blue fades, aim the key away from the wall before raising B. Try moving B behind a shoulder for a second look.'], success: 'The face remains deliberately neutral or deliberately colored, and the backdrop color stays controlled.' },
    quiz: { question: 'Your blue background becomes pale when the key turns on. What is the likely first fix?', options: ['Lower the gelled flash while leaving the key fixed', 'Reduce saturation in the camera’s picture settings', 'Keep neutral key light off the wall'], answer: 2, explanation: 'Neutral spill mixes with the colored illumination and can desaturate the background. Control that spill first.' },
    presetId: 'color-four', labFocus: 'B', labShortcut: 'without', labView: 'portrait', labForm: 'feminine', labPose: 'neutral'
  },
  {
    fieldPhotos:{slots:['Cover A · center','Cover B · right'],prompt:'Compare the covers at delivery size with the same headline. Which one keeps both the lettering and the cheek easy to read?'},
    id: 'creative-capstone', title: 'Design a portrait from an intention', eyebrow: 'Creative practice', duration: '45 min',
    summary: 'Deliver two magazine covers. Keep a crisp facial shadow while moving the light behind a white headline.',
    sections: [
      { heading: 'Choose a visual sentence', text: 'Begin with an intention such as “a crisp, graphic face against a quiet background” or “neutral skin with a vivid blue edge.” Describe shadow sharpness, direction, contrast, and separation before naming equipment. Then choose the smallest set of sources that can create those qualities. The most powerful flash does not automatically deserve the key position.' },
      { heading: 'Try the hard editorial recipe', text: 'Use the bare V100 as a small key above and to one side of the camera. Let the AD300 in the Lapgood 80 cm box provide very weak fill. Put the SR adapter and AK-R1 snoot on the Nikon for a controlled accent, and use the bare Sigma for a background pool. This deliberately reverses earlier assignments: modifier, placement, and required output determine the role. Increase the key’s apparent size if crisp shadows emphasize texture you do not want.' },
      { heading: 'Turn a result into knowledge', text: 'Make a clean reference frame, then change one variable and predict the effect before firing. Record the actual flash settings, distances, modifier, zoom, camera exposure, and triggering method. Save a frame that failed as well as one that worked, with a reason for each. The simulator is useful for testing a direction and learning relationships. Finish with a real photograph because it does not reproduce your exact face, room bounce, flash beam, or gel spectrum.' }
    ],
    exercise: { title: 'Deliver a cover and defend your choice', steps: [
      'Agree on two criteria. The white headline on image left must be legible at the final crop. The lit cheek and nose shadow must stay consistent.',
      'Keep the Full setup frame with D aimed at 0.00 m. Predict where the wall will darken. Move only D’s Horizontal aim offset to +1.00 m and keep the second frame.',
      'Use the same white headline on both exported portraits in your layout editor, or compare the supplied covers. Pick one and explain why you rejected the other using the lettering and cheek.',
      'Record light positions, aim, power, camera settings and crop. Rebuild from notes at a later sitting. Then move the headline to the opposite side and solve the new brief.',
      'Optional portfolio extension. Repeat the brief with a soft classic look and a colored edge for a three-portrait series. For a new client, take your notes to lesson 65 and try dark type on a bright backdrop.'
    ], success: 'You can deliver a readable headline, preserve the chosen expression and facial shadow, and repeat the lighting from notes.' },
    quiz: { question: 'The cheek and nose shadow are right, but the white headline disappears into the bright wall on image left. What should you try first?', options: ['Lower the hard key and keep D fixed.', 'Close the aperture to darken the entire cover.', 'Aim D toward image right.'], answer: 2, hints: ["The hard key gives the face its shape. Try leaving it fixed.", "That darkens the face as well. Which flash controls the patch behind the text?", null], explanation: 'Move the background pool away from the lettering. Compare the same cheek and nose shadow in both versions to check that the face lighting held.' },
    presetId: 'hard-editorial',
    ...creativeCapstoneStudy
  }
];

presets.push(
  { ...recipe('sn04-wall', 'SN-04 background spot', 'Creative',
    'Keep the Lapgood key fixed and resize a pool of light behind the portrait.',
    'Moving the snoot away from the wall widens its footprint and reduces the light at the centre. Match the centre before comparing edges.',
    ['Put the V100N in the Lapgood 80 cm with a compatible Bowens speedlight bracket.', 'Fit the SN-04 to the AD300Pro II via AD-AS. Aim at the same wall mark from both positions.', 'Move A from 0.60 to 1.20 m off the wall, then raise its output until the centre matches.'],
    baseLights().map(light => ({ ...sn04Study.labLights.find(item => item.id === light.id), on: sn04Study.labStartingFlashes.includes(light.id) }))),
    background: sn04Study.labBackground, room: normalizeRoom(sn04Study.labRoom) },
  { ...recipe('ambient-only', 'Ambient-only reference', 'Foundation',
    'All four flashes are off so you can inspect the room-light contribution before building a flash setup.',
    'A baseline shows what the camera records without flash. The lab’s ambient level is illustrative; take an actual test frame in your room.',
    ['Switch all flash sources off without changing camera exposure.', 'Inspect the face and background for unwanted continuous-light contribution.', 'Adjust ambient or camera exposure, then return to the one-light preset and begin with the key.'],
    [{ on: false }, { on: false }, { on: false }, { on: false }]), ambient: 0.12 },
  recipe('butterfly', 'Butterfly · Paramount', 'Classic',
    'One centred softbox above the lens casts a small shadow under the nose.',
    'Set the height by checking both eye sockets and the length of the nose shadow.',
    ['Keep A centred above the camera axis.', 'Lower the key until the eyes are readable.', 'Check that the nose shadow stays above the lip.'],
    [{...frontKey, z: 2.05}, {}, {}, {}]),
  recipe('split', 'Split lighting', 'Classic',
    'One softbox beside a straight face divides it into a lit and a shaded half.',
    'Moving the key forward brings the far cheek back into direct light.',
    ['Start at −90° with only A on.', 'Move to −75°, then −60°.', 'Watch for the first light below the far eye.'],
    [sideKey, {}, {}, {}]),
  recipe('single-rembrandt', 'One-light Rembrandt', 'Foundation',
    'One gridded softbox makes the whole portrait. No fill, rim, or background flash is active.',
    'With a turned face, light the less visible cheek for short lighting. Read the triangle separately from which cheek faces the camera.',
    ['Use AD300 + S65T with its fabric grid.', 'Move the key sideways and raise it modestly; turn the face to find a lit triangle on the far cheek.', 'Keep the other three flashes off and judge how the unlit background affects separation.'],
    [{ x: -1, y: -0.5, z: 1.7, grid: true, beam: 60 }, { on: false }, { on: false }, { on: false }]),
  recipe('three-light', 'Add a third light for separation', 'Classic',
    'A soft key and weak fill gain a narrow hair accent; the background remains unlit by a dedicated flash.',
    'The third source solves dark hair merging with the backdrop. Compare it on and off rather than assuming the portrait needs it.',
    ['Keep AD300 + S65T key and V100 + Lapgood 80 cm fill exactly as in the two-light preset.', 'Add Sigma + SR adapter + AK-R1 snoot as a restrained hair accent.', 'Leave the Nikon background flash off so only one new contribution is introduced.'],
    [{}, { on: true }, { on: false }, crownAccent()]),
  { ...recipe('low-key', 'Low key with a small accent', 'Creative',
    'A controlled soft key and restrained Sigma accent describe the subject against a dark background.',
    'The key stays correctly exposed. Darkness comes from keeping light off unwanted surfaces, not simply underexposing the entire portrait.',
    ['AD300 + S65T + grid: work close and aim across the face.', 'Leave frontal fill and background flash off.', 'Sigma + SR adapter + AK-R1 snoot: add a small edge only if the dark hair needs separation.'],
    [{ x: -0.7, y: -0.65, z: 1.65, grid: true, beam: 55 }, { on: false }, { on: false }, { on: true, ev: -2 }]), background: 0.04 },
  { ...recipe('high-key', 'Bright background, shaped face', 'Classic',
    'A soft key and fill shape the face while Nikon and Sigma share the background coverage.',
    'Two background sources can distribute light more evenly than one. Their job is coverage; the face still has its own exposure and shape.',
    ['AD300 + Lapgood 80 cm: create a soft face key. V100 + S65T: weak fill.', 'Bare Nikon and Sigma: light opposite sides of a light-colored backdrop, aimed away from the face.', 'Increase background exposure only until the desired tone is reached; watch flare and washed-out edges.'],
    [{ size: 0.8 }, { on: true, size: 0.65, ev: -1.8 }, { on: true, x: 0.8, y: 0.8, z: 1.1, ev: -0.4, target: [-0.45, 1.8, 1.25], beam: 85 }, { on: true, role: 'Background left', x: -0.8, y: 0.8, z: 1.1, ev: -0.4, modifier: 'bare', size: 0.07, target: [0.45, 1.8, 1.25], beam: 85 }]), background: 0.75 }
);

const additionalLessons = [
  {
    id: 'first-observation', labShortcut:'azimuth', labForm: 'feminine', title: 'Meet one light', eyebrow: 'Begin here', duration: '15 min', lightCount: 1,
    summary: 'Make a prediction, move one light, and learn to notice the result before adding equipment.',
    firstFrame: [
      ['Set up low.', 'Check that your stand and bracket support the combined load. On firm, level ground, fully spread and lock the legs of a conventional light stand. Add low ballast as the stand maker directs. Secure the flash, bracket and softbox while the stand is low. Check each lock. If the setup is unstable, stop and use the lab.'],
      ['Test the link.', 'A transmitter on the camera sends a signal to a compatible receiver on the flash. For a radio kit, set the flash to receive, match the channel and wireless ID if used, and enable its group on the transmitter in manual mode. Start at low output. Wait for ready, then press the transmitter’s test button. No flash? Check power, receiver mode, group and compatibility before changing exposure.'],
      ['Photograph the room light.', 'Set the camera to manual with Auto ISO off. The lab starts at ISO 100, f/5.6 and 1/160 s. Use a slower shutter if needed to stay within normal sync for your camera and trigger. Take a picture with flash disabled. For this exercise, aim for a dim face so you can see what the flash adds. If the face is already bright, reduce the room light.'],
      ['Add the flash.', 'Enable the group and take the same picture. If the flash fired on test but the frame is unchanged, check that the camera allows flash, the transmitter is seated and the flash has recycled. If a dark band crosses the picture, try a slower shutter and repeat the room-light check.'],
      ['Set the cheek brightness.', 'Keep the camera and stand still. Increase manual flash output in small steps if the lit cheek is too dark, or lower it if skin detail disappears. Save this frame as your reference. The lab’s 0 EV is a relative starting point and has no fixed equivalent on a real flash.']
    ],
    sections: [
      { heading: 'Start with a question', text: 'Place one softbox beside a seated subject and switch off the other flashes. Ask one question: what happens to the far cheek when I move the key farther to the side? Make a prediction before touching the stand. A lighting lesson begins with a visible cause and effect, not a perfectly finished photograph.' },
      { heading: 'Keep a useful baseline', text: 'Choose a neutral background and leave room between it and the subject. Keep camera position, framing, white balance, and exposure fixed during the comparison. Make a reference picture before every experiment. If available, use the AD300’s modeling lamp to help aim, but judge flash exposure from a test frame. Modeling-lamp brightness does not indicate the final flash contribution.' },
      { heading: 'Use the lab, then the room', text: 'Open the one-light lab and move the active source. Notice the nose shadow, shaded cheek, and background. Repeat the same movement with your actual light. The study character uses approximate anatomy and materials; your face, room bounce, modifier beam, and skin will produce differences. Treat a mismatch as an observation to investigate rather than evidence that one picture is wrong.' }
    ],
    exercise: { title: 'Make three intentional frames', steps: [
      'Start with A at −45° and only the 65 cm softbox on. Before moving the light, choose Keep frame (or Keep when ready) and wait for frame 1. Predict what will happen to the cheek on image right.',
      'In Lights, set Direction around subject to −75°. Keep height, distance and output fixed. Keep a second frame and compare the same cheek with frame 1.',
      'Choose Reset starting setup to return A to −45°. Raise Light centre height from 1.65 m to 2.30 m. Choose Replace frame 2 (under Replace or clear on phones) and compare with frame 1 again. Look under the brow and chin.',
      'Repeat with a sitter only within a stable working range. The 2.30 m setting is for the simulator. Try a smaller height change in the room or stay in the lab. Start each move at the same place and record one shadow that distinguishes the two moves.'
    ], success: 'You can point to a visible change and name the single movement that caused it.' },
    quiz: { question: 'The lit cheek looks right. You want a deeper shadow on the opposite cheek. Which move should you try first?', options: ['Move A closer to the camera axis.', 'Lower A without changing its direction.', 'Move A farther around the face.'], answer: 2, hints: ["Moving toward the lens tends to brighten both cheeks. Which direction hides the far one?", "Height changes the brow shadow. Try changing the angle around the face.", null], explanation: 'Move A from −45° toward −75°. The far cheek turns away from the light. Raising A instead mainly changes the shadow under the brow.' },
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labPose: 'neutral'
  },
  {
    id: 'two-light-fill', title: 'Key and fill with two lights', eyebrow: 'Open the shadows', relatedLessonIds: ['combined-flash-reading','classic-shaping','clamshell-beauty','third-light'], duration: '25 min', lightCount: 2,
    summary: 'Keep the key’s shape while using a second source to choose how deep the shadows should be.',
    sections: [
      { heading: 'Name the problem first', text: 'Build a single-light portrait you like. If the shaded cheek is too dark for the intended mood, that is a reason to add fill. Do not move the key merely to brighten the far side if you already like its direction. Fill gives a separate control over shadow depth while preserving the key’s main pattern.' },
      { heading: 'Keep the fill visually quiet', text: 'Fit the second softbox to a separate Bowens speedlight bracket near the camera axis. Aim it at the face. The large apparent size and frontal direction help lift existing shadows without adding a strong competing direction. Keep AD300 + S65T 65 cm unchanged from the baseline, and add V100 + Lapgood 80 cm as fill. Begin with weak fill and increase it gradually. Equal power fractions on two different flashes do not guarantee equal contributions at the face.' },
      { heading: 'Measure the two lights separately', optional: true, text: 'Make key-only, fill-only and combined pictures. At one meter mark, a fill reading two stops below the key means the key adds four units of light for every one from the fill. The key-to-fill ratio there is 4:1. The lab starts B at −2 EV, but its position and diffuser affect how much light reaches the face. The slider alone cannot tell you the measured ratio.' },
      { heading: 'Compare a 5:1 cheek ratio with a 4:1 source ratio', optional: true, text: 'Imagine the lit cheek gets four units from the key and one from the fill. The shaded cheek gets the same one unit of fill and no key. Five units against one gives 5:1 across the face. Now let one unit of key reach the shaded cheek too. The same bright side against two units gives 5:2, or 2.5:1. Look for detail in the far eye before deciding how much fill to keep.' }
    ],
    exercise: { title: 'Find your preferred shadow depth', steps: ['Choose Without B and use Keep frame for the key alone. Predict what frontal fill will change.', 'Choose Full setup. B starts at −2 EV. Keep a second frame. Save setup stores the whole scene in either view.', 'Compare B at −3, −2 and −1 EV in Full setup. Leave A in place.', 'Start at −3 EV and step up. Stop at the weakest setting where you can trace the far eyelid and still see the nose shadow. Record what changed at the next brighter setting, if available.'], success: 'You can point to the eyelid detail the fill recovered and the nose shadow that still gives the face shape.' },
    quiz: {
      question: 'Your sitter wants more detail around the eye on image right than in the darkest frame, but more cheek shadow than in the brightest. Which frame fits both requests?',
      photos: [
        {src:'./assets/lessons/practice-fill-2.webp',label:'Frame 1',alt:'The eye on image right is visible above a softly shaded cheek. A shadow still follows the nose.',width:400,height:500},
        {src:'./assets/lessons/practice-fill-1.webp',label:'Frame 2',alt:'The cheeks are closest in brightness here. The shadow beneath the eye on image right is faint.',width:400,height:500},
        {src:'./assets/lessons/practice-fill-3.webp',label:'Frame 3',alt:'The deepest shadow falls below the eye and across the cheek on image right. The nose shadow is prominent.',width:400,height:500}
      ],
      options: ['Frame 1', 'Frame 2', 'Frame 3'], answer: 0,
      hints: [null, 'The eye is clear. Which frame keeps more shadow on the cheek without going all the way back to the darkest version?', 'Check the shadow around the eye on image right. Which frame opens it a little more?'],
      explanation: 'Frame 1 uses B at −2 EV. It opens the eye more than frame 3 at −3 EV and keeps more cheek shadow than frame 2 at −1 EV. The key stayed fixed. A different brief could favor either extreme.'
    },
    presetId: 'soft-loop', labFocus: 'B', labShortcut: 'without', labForm: 'feminine', labPose: 'neutral', labView: 'portrait'
  },
  {
    id: 'third-light', title: 'Three-point lighting with a hair light', eyebrow: 'Key, fill and separation', relatedLessonIds: ['two-light-fill','rim-flare-test','four-light-separation','read-both-sides-of-an-edge'], duration: '25 min', lightCount: 3,
    summary: 'Introduce a hair or shoulder accent only when it gives the subject a useful edge against the background.',
    sections: [
      { heading: 'Find a specific missing edge', comparison:{
        id:'crown-detail',title:'Trace the same hairline with D off and on',
        caption:'Compare the upper right edge of the hair, then the strip of skin above the ear. The accent also catches the temple. A brighter line on skin is spill.',
        images:[
          {src:'./assets/lessons/crown-without.webp',label:'A + B · Without D',alt:'The dark hair fades into the wall above the ear on image right.',width:400,height:500},
          {src:'./assets/lessons/crown-combined.webp',label:'A + B + D · Full setup',alt:'The crown is a little brighter. A narrow highlight catches the image-right temple and ear.',width:400,height:500}
        ]
      }, text: 'Keep the key and fill from your two-light portrait. Look for dark hair or clothing merging into the background. This is a reason to introduce a third source behind and to the side of the subject. If the subject is already clearly separated, a rim may be decorative rather than necessary. Make that choice deliberately.' },
      { heading: 'Check D by itself', text: 'Choose D only. A broad bright patch on the temple means the accent is lighting skin too. In this reference, D sits farther behind the sitter at about +149°, 0.68 m away on the floor and 1.82 m high. Its 24° beam aims 1.43 m above the floor. Trace the crown, then look for a thin line at the ear. Switch to Full setup and decide if the edge helps.',
        comparison: {
          id: 'crown-coverage', title: 'Where does the snoot land?',
          caption: 'Matched crops from two recipes at +0.5 EV. Lesson 47 uses a lower, wider beam aimed at Hair / crown for this example. Lesson 32 moves D higher and farther behind, raises its aim and narrows the beam. Several settings change between recipes. Between the last two frames only A and B switch on. Look for the remaining strip of spill on the temple.',
          images: [
            {src:'./assets/lessons/crown-spill.webp',label:'Lesson 47 · D only · 32° beam',alt:'A bright patch reaches from the hair onto the image-right forehead, temple and ear.',width:400,height:500},
            {src:'./assets/lessons/crown-isolated.webp',label:'Lesson 32 · D only · 24° beam',alt:'A narrow band outlines the crown with a thin highlight at the ear. Most of the face stays black.',width:400,height:500},
            {src:'./assets/lessons/crown-combined.webp',label:'Lesson 32 · Full setup · A + B + D',alt:'The two front lights reveal the face while the crown keeps the highlight visible in the D-only view.',width:400,height:500}
          ]
        }
      },
      { heading: 'Aim before raising power', text: 'This exercise uses the Sigma with the SR adapter and AK-R1 snoot. Keep the subject, camera, key, and fill fixed. Start with the accent off, identify one missing edge, then aim at the crown. Turn only that source on and off to compare the same portrait. If the highlight misses, correct aim before changing output. Watch the ear, cheek, shoulder, and background as well as the hair. A hair light targets the hair; a broader shoulder rim is a different choice. With long hair, compare an accent on the crown with one aimed farther down the lengths. A small beam may cover only one of these areas; a broader source can illuminate more of the hairstyle, with more risk of spill. Keep the beam out of the lens.' },
      { heading: 'Judge the edge, then choose the tool', text: 'Keep enough texture in the lit hair that it reads as hair, not a distracting bright patch. In real photographs, inspect the hair and camera highlight warnings; the simulator’s compressed highlights do not predict sensor clipping or lens flare. A snoot is useful for a small accent, while a zoomed head or gridded softbox can cover a broader area. Any suitable flash can take this role. In this recipe, D is the Sigma accent and C stays off: the letters identify units, not the order of adding them. Leave the accent off if the original edge works better.' }
    ],
    exercise: { title: 'Find the smallest useful hair accent', steps: ['Choose Without D. Keep the frame with A and B alone and identify one hair edge that needs separation.', 'Predict where the crown highlight will appear. Choose D only and trace the lit patch. Return to Full setup. If the highlight misses the crown, adjust Aim height before changing output.', 'Compare D on and off at unchanged camera exposure. Adjust only its output and stop before the highlight competes with the face.', 'As a separate test, keep all lights fixed and compare Straight-on reference with Three-quarter turn. Inspect hair, ear, cheek, and nose; correct accent spill with aim before changing output.', 'Repeat with the real setup. Inspect hair texture, highlight warnings, and spill; keep the accent off if the simpler portrait is stronger.'], success: 'You can show exactly what the accent adds while the face stays consistent, and explain whether that addition helps.' },
    quiz: { question: 'The hair stays dark but the temple is bright with D alone. How do you test the beam placement?', options: ['Raise D’s power without moving the beam.', 'Lower both front lights and check the hair.', 'Aim D higher and check it alone.'], answer: 2, hints: ["More power will brighten the temple too. Find where the beam lands first.", "The spill comes from D. Isolate it before changing the front lights.", null], explanation: 'The patch on the temple shows where D lands. Redirect it toward the hair before deciding how much power you need.' },
    presetId: 'three-light', labFocus: 'D', labShortcut: 'without', labForm: 'feminine', labPose: 'neutral', labView: 'portrait'
  },
  {
    id: 'narrow-beams', relatedLessonIds: [sn04Study.id], title: 'Choose a grid or a snoot', eyebrow: 'Creative beam control', duration: '25 min', lightCount: 2,
    summary: 'Control the illuminated area independently from the source’s apparent size and overall power.',
    sections: [
      { heading: 'Three different decisions', text: 'Direction decides which surfaces face the light. Apparent size controls the gradualness of shadow edges. Beam spread determines which parts of the scene receive light at all. A grid, snoot, or carefully aimed zoom head mainly changes that third decision. It can also reduce output, so compare with similar exposure on the intended surface.' },
      { heading: 'Use the accessory that fits the job', text: 'Use the S65T fabric grid when you want a broad soft source with reduced spill. Use the AK-R1 grid for a controlled small-source patch. Use its AK-R1 snoot for a smaller localized accent, such as a hair highlight or a pool on the background. The grid and snoot do not project sharply focused patterns; a projection attachment would be a different tool. Do not expect the snoot to draw a perfectly crisp theatrical spotlight circle.' },
      { heading: 'Share the kit deliberately', text: 'Here C is the Nikon with the SR adapter and AK-R1 attachments. The separate SN-04 fits the AD300Pro II via AD-AS. Try it in the wall spot lesson. The example V100 accepts the magnetic accessories directly. The workshop owner also tested the SR adapter on the Nikon and Sigma. Check the fit on your own flashes. With one adapter, only one of those rectangular heads uses that adapter at a time. Different pieces can work simultaneously: for example, the gel holder/grid on V100 and the separate snoot on Sigma. Move the accessory to the role rather than giving one flash a permanent identity.' }
    ],
    exercise: {
      title: 'Control a background patch',
      steps: [
        'Open the lab. Only C is on, with the Nikon aimed at the backdrop and Grid selected. The camera frames the wall to the right of the sitter. Find the centre of the lit patch and its outer edge.',
        'In Lights, change C’s Modifier from Grid to Snoot. Leave position, aim, exposure and Relative output unchanged. Compare the centre and the outer margin. Try Bare as a third view, then return to Grid.',
        'In your room, aim one flash at a neutral wall. Mark the stand and camera positions and fix white balance. Photograph each attachment in turn. Adjust output if necessary to match the patch centres before comparing widths; the physical accessories can transmit different amounts of light.',
        'Restore the portrait key. Aim the patch beside the shadow cheek. Choose the attachment that separates the cheek while keeping the rest of the wall as dark as you want.',
        'Optional softness test. Put a hand a fixed distance in front of the wall. Compare the transition across its cast shadow with each attachment. This is a different edge from the outside of the beam.'
      ],
      success: 'At similar centre brightness, you can show which beam covers the intended patch and where the other one spills beyond it.'
    },
    quiz: {
      question: 'The centres are about equally bright. You need a small patch behind one cheek with as little light as possible on the surrounding wall. Which frame fits?',
      photos: [
        {src:'./assets/lessons/practice-pool-snoot.webp',label:'Frame 1',alt:'A compact gray pool sits on an otherwise dark wall.',width:400,height:500},
        {src:'./assets/lessons/practice-pool-grid.webp',label:'Frame 2',alt:'A gray pool with a similar centre covers much more wall, reaching the shoulder outline on the lower left.',width:400,height:500}
      ],
      options: ['Frame 1', 'Frame 2', 'Both cover the same area.'], answer: 0,
      hints: [null, 'Trace the edge of the patch toward the shoulder. How much surrounding wall also lights up?', 'Compare the widths across the middle of the two patches.'],
      explanation: 'The snoot in frame 1 confines the patch. The grid in frame 2 covers a larger area. To judge shadow softness, compare a shadow cast by an object in the beam.'
    },
    presetId: 'rembrandt', labFocus: 'C', labShortcut: 'modifier', labView: 'body', labPose: 'neutral', labStartingFlashes: ['C'],
    labCamera: { position: [0, -2.1, 1.25], target: [0.55, 1.8, 1.25], focalLength: 65 },
    labLights: [{ id: 'C', role: 'Background patch', x: 1.15, modifier: 'grid', beam: 40, size: 0.08, target: [0.8, 1.8, 1.25] }]
  },
  {
    id: 'low-key', title: 'Make darkness intentional', eyebrow: 'Low-key portraiture', duration: '25 min', lightCount: 2,
    summary: 'Expose the face deliberately while keeping the background and unwanted surfaces dark.',
    sections: [
      { heading: 'Dark does not mean underexposed', text: 'Low-key photographs place much of the frame in dark tones, but the important facial highlights can still be well exposed. Start with the key only and decide which part of the face should remain readable. Lowering the camera exposure for the entire scene can hide the face along with the background; it does not solve uncontrolled spill.' },
      { heading: 'Control the room', text: 'Use a close, carefully aimed key and the S65T grid. Increase the subject-to-background distance if the room allows. Check the ambient-only frame and reduce room light that competes with the intended shadows. Pale walls can bounce flash into the shaded cheek, so aim away from them or change the setup’s position. Software shows direct light. GPU mode estimates wall bounce. Check the shadow in your own room before adding fill.' },
      { heading: 'Add a small amount of information', text: 'If hair disappears completely, try a restrained Sigma accent through the SR adapter and AK-R1 snoot. Leave frontal fill and the background flash off at first. Decide whether a partially lost edge supports the mood or makes the pose unclear. A hint of highlight may be enough. Use the photograph’s overall hierarchy: eyes and face should receive attention before a bright shoulder or a wall patch.' }
    ],
    exercise: { title: 'Darken the background without losing the face', steps: ['Open the reference with only A on. At the starting 1.80 m, find the wall beside the image-right ear and the bright cheek below the image-left eye.', 'Under Room & windows, open Room dimensions. Set Subject to back wall to 0.70 m and compare those same two areas. Predict what will happen when you restore 1.80 m.', 'Return to 1.80 m. With a sitter, make the same pair by increasing the gap behind them while keeping the camera and gridded softbox in the same positions relative to their face.', 'If a dark edge now disappears, decide whether you want it visible. For the third frame, restore 1.80 m, open Lights, select D and switch it on at −2 EV. Compare Full setup and Without D. Check the temple and ear for spill as you trace the edge of the hair. Return to Full setup. Keep D at −2 EV and raise only Aim height from 1.37 m to 1.49 m for frame four. Check how much of the bright patch on the temple remains. Choose the version that draws attention to the eyes.'], success: 'You can point to a cheek that holds its brightness and a patch of wall that darkens with greater separation.' },
    quiz: { question: 'A low-key background is still too bright. Which is the most targeted first adjustment?', options: ['Reduce spill or move the wall farther away', 'Lower the camera exposure and leave the key fixed', 'Move the key farther back and restore cheek brightness'], answer: 0, explanation: 'Control the light reaching the background while preserving the desired face exposure.' },
    presetId: 'low-key', labFocus: 'A', labShortcut: 'backdropY', labView: 'portrait', labForm: 'feminine', labPose: 'neutral', labStartingFlashes: ['A']
  },
  {
    id: 'high-key', title: 'Make a bright backdrop without losing shape', eyebrow: 'High-key portraiture', duration: '30 min', lightCount: 4,
    summary: 'Treat backdrop brightness and facial lighting as separate tasks, and control excessive spill and flare.',
    sections: [
      { heading: 'Start with a light surface', text: 'A white or light neutral backdrop is the practical starting point. Build a soft face exposure with AD300 + Lapgood 80 cm and a weaker V100 + Godox S65T 65 cm fill on a separate Bowens bracket. Then use Nikon and Sigma as background sources, aimed across different regions of the backdrop. Two sources can improve coverage; they do not guarantee an even result without testing their aim and distance.' },
      { heading: 'Raise only what needs raising', text: 'Increase the background lights until the desired tone is reached in the finished frame. A pure-white background may require the backdrop to record brighter than the face, but there is no universal power fraction or meter offset for every material and room. Check the image and histogram. Excessive background output can bounce around the subject, reduce contrast, wash out edges, and create lens flare.' },
      { heading: 'Keep the face dimensional', text: 'High key does not require equal key and fill or a shadowless face. Keep a gentle difference between the cheeks and watch the chin line. Move the subject away from the backdrop when possible and aim the background sources away from the face. If one side of the wall is darker, correct that source’s coverage rather than raising all four lights. Pale clothing and hair may need particular attention to retain separation.' }
    ],
    exercise: { title: 'Find the minimum useful background exposure', steps: ['Start with A and B on the face. Both wall lights are off. Keep this frame and pick a patch of wall on each side of the head.', 'In Lights, switch C on. Which patch brightened more? C aims across the wall. A patch closer to C can still be brighter, since light falls off with distance even within the beam. Check that the lit cheek stayed steady.', 'Select D and switch it on. Alternate Without D and Full setup. Does the extra light even out the wall without losing the edge of the face?', 'Finish the lab comparison when both wall patches look evenly lit. With a real camera, raise the wall lights in small steps. Check the histogram and clipping warnings. Compare a dark fold of clothing with the wall lights off and on. If the fold loses contrast, check for flare and shield the lens from stray light.'], success: 'The backdrop is as bright and even as intended while the face retains shape and clear edges.' },
    quiz: { question: 'Why can excessive background flash hurt a high-key portrait?', options: ['It moves the key shadow higher on the face', 'It makes the key appear smaller to the sitter', 'Spill or flare can flatten the face'], answer: 2, explanation: 'Light bouncing from a bright backdrop or entering the lens can wash out contrast and edges.' },
    presetId: 'high-key', labFocus: 'C', labShortcut: 'on', labView: 'portrait', labForm: 'feminine', labPose: 'neutral', labStartingFlashes: ['A', 'B']
  }
];

additionalLessons.push(
  {
    id: 'feathering', title: 'Aim the light across the face', eyebrow: 'Feathering', duration: '20 min', lightCount: 1,
    summary: 'Rotate the softbox without moving its stand to explore which surfaces receive its light.',
    sections: [
      { heading: 'Separate position from aim', text: 'Imagine a line from the centre of the diffuser through the sitter. With direct aim it passes through the face. In this exercise the stand stays on camera left while the box turns to point past the sitter on camera right. The face still receives light from the diffuser. In the lab, Horizontal aim offset moves the point the softbox faces. Direction around subject moves the stand itself.' },
      { heading: 'Watch more than the face', text: 'Compare the cheek, shoulder, wall, and any light reaching the lens. A useful aim can preserve the facial illumination while reducing background spill. An extreme turn may lose the face or send light toward another reflective surface in the room. A grid can make the transition more controlled, but first learn how the ungridded box behaves.' },
      { heading: 'Recheck exposure and apparent size', text: 'Rotating the box can reduce face exposure and make its visible surface narrower. Feathering therefore does not guarantee softer shadows. Judge brightness, shadow-edge transition, and unwanted spill separately. After observing the aim change at fixed power, restore a similar face exposure and compare the background again. Keep a reference frame so a darker result does not accidentally become your only evidence that the light improved.' }
    ],
    exercise: {
      title: 'Compare aim points on one stand mark',
      steps: [
        'Start with A’s ungridded 65 cm softbox aimed at the face. At 0.00 m Horizontal aim offset, note the lit cheek and the patch of wall just left of the head. Predict which will darken when the box turns across the sitter.',
        'Use Find A’s horizontal aim offset. Move the slider right from 0.00 m to +1.20 m. Keep Relative output at 0.0 EV. Compare those same two patches and the shaded cheek, then return the offset to 0.00 m to check your observation.',
        'For the third frame, move left from 0.00 m to −1.20 m. Check the lit cheek again. With the stand on camera left, this turn costs much more light at the face.',
        'Repeat one pair of aims in your room. Mark the stand feet and keep camera exposure and flash output fixed for both frames. If the face exposure changes, adjust only flash output for a third frame and compare the wall again.',
        'For the two-target exercise, place two identical neutral targets side by side at the sitter’s position. On the same stand mark, turn the softbox in small steps until the targets record more evenly. Then use flash output to restore the chosen exposure.'
      ],
      success: 'You can change how much light reaches the wall and check what that turn costs at the face.'
    },
    quiz: {
      question: 'You turn the softbox and the wall gets darker. The lit cheek also dims. How can you tell whether the new aim reduced spill relative to the face?',
      options: ['Compare the wall at the two unequal cheek exposures.', 'Move the stand closer until the wall brightens.', 'Restore the cheek with flash power and compare the wall.'],
      answer: 2, explanation: 'Hold the new aim and stand position. If the wall stays darker after you match the cheek, the turn helped. Check shadow softness separately at the nose.'
    },
    presetId: 'single-light', labFocus: 'A', labView: 'portrait', labForm: 'feminine', labPose: 'neutral', labShortcut: 'aimX'
  },
  {
    id: 'ambient-hss', title: 'Balance flash with the world outside', eyebrow: 'Ambient light and HSS', duration: '30 min', lightCount: 1,
    summary: 'Compare normal sync and Auto FP at the same aperture. Two flash-off frames show how much ambient light each exposure records.',
    labPreparation: 'Rehearse normal-sync window and flash balance at 1/160 s and 1/80 s. Make the 1/200 s and 1/800 s photographs with your camera.',
    sections: [
      {heading: 'Make two exposure decisions', text: 'Set the background with the flash off, then add light for the face. At normal sync, a slower shutter increases ambient exposure while a fixed short flash pulse gives much the same exposure. Aperture and ISO affect both. Rehearse at 1/160 s and 1/80 s in the lab. In the room, try one stop slower with flash off, restore the shutter, then compare three manual flash powers.'},
      {heading: 'Cross the sync limit on the Nikon Z f', text: 'Auto FP lets you keep a wide aperture in bright light at a cost in flash reach. Mount the SB-5000 directly on the shoe and select manual flash. Use camera M, Auto ISO off, Silent mode off and e1 Flash sync speed at 1/200 s (Auto FP). Select 1/3 STEP and use the main command dial. Exactly 1/200 s uses normal sync. At 1/800 s, Auto FP engages. X locks the sync speed.'},
      {heading: 'Compare paired frames at each shutter', text: 'Compare the distant background in flash-off frames 1 and 3. At fixed aperture and ISO, 1/800 s records two stops less steady daylight than 1/200 s. Across each row, compare the same cheek patch to see what flash adds at that shutter.',
        illustration: {
          src: './assets/lessons/auto-fp-four-frames.svg', width: 360, height: 210,
          alt: 'Down the flash-off column, compare frame 1 at 1/200 second with frame 3 at 1/800 second for ambient change. Across each row, compare frame 1 to 2 and frame 3 to 4 for the flash lift on the cheek.',
          caption: 'Read down for the background and across for the cheek. Use four camera photographs.'
        }
      },
      {heading: 'Check the file and the flash', text: 'Read the actual shutter in playback or EXIF. The SB-5000 can show FP whenever Auto FP is configured, and the shooting display may brighten for composition. Judge exposure and bands in the files. Electronic front-curtain supports 1/800 s and tops out at 1/2000 s. With mechanical shutter and compatible flash, the limit is 1/8000 s. For off-camera HSS with the AD300 or V100, verify the whole Godox transmitter chain. The Sigma’s simple optical slave confirms ordinary firing only. The lab models normal sync. Test Auto FP output and curtain effects on camera.'}
    ],
    exercise: {
      title: 'Make four exposures at one manual flash setting',
      steps: [
        'Use steady daylight and a still sitter or stand-in. Mark the camera and subject. Choose an unclipped cheek patch and a distant background patch beyond appreciable flash reach. Fix the framing, focus, aperture, ISO and white balance. Aim the on-camera SB-5000 forward and fix the head zoom.',
        'At 1/200 s, use a trial flash exposure to choose a manual fraction that visibly lifts the cheek without clipping it. Record the fraction and distance. Make frame 1 with the flash off. For frame 2, switch it on at that fraction, wait for its ready light and photograph again.',
        'Set 1/800 s. Shoot frame 3 with the flash off. For frame 4, switch the flash on at the same manual fraction and head zoom. Keep the position and aperture fixed. Wait for the ready light. Record the file number and actual shutter for every frame, then compare the four pictures with identical processing.',
        'Compare the off frames for the ambient change. At each shutter, judge how much the on frame lifts the cheek. For a numerical comparison, subtract off from on for the same unclipped cheek patch in one linear RAW channel at each shutter. Check the full frames for bands and the distant patch for spill.',
        'For a separate portrait, keep 1/800 s and the chosen aperture. Adjust the flash power to get the cheek brightness you want. Record the setting, or the available limit if the flash cannot reach it.'
      ],
      fieldRecord: {
        caption: 'Record the actual shutter and observations from each file. Hold the manual flash fraction fixed in frames 2 and 4.',
        columns: ['Frame / target', 'File / actual shutter', 'Flash fraction', 'Matte cheek', 'Background / bands'],
        rows: [
          ['1 · 1/200 s · off', '', '', '', ''],
          ['2 · 1/200 s · on', '', '', '', ''],
          ['3 · 1/800 s · off', '', '', '', ''],
          ['4 · 1/800 s · on', '', '', '', '']
        ]
      },
      success: 'You can show the two-stop ambient change with the flash-off pair and explain how much flash lift the same setting delivered at each shutter.'
    },
    quiz: {
      question: 'At 1/800 s outdoors, how do you check how much light the flash adds to the cheek?',
      options: ['Compare flash off and on at 1/800 s.', 'Compare both flash-on frames at different shutters.', 'Compare both flash-off frames at different shutters.'],
      answer: 0, explanation: 'At one shutter speed the daylight contribution stays steady if the sun holds. Compare the same cheek patch with flash off and on. Repeat at 1/200 s to see how the flash contribution differs.'
    },
    presetId: 'single-light', labWindows: true, labFocus: 'A', labView: 'portrait', labPose: 'neutral', labShortcut: 'without'
  },
  {
    fieldPhotos:{slots:['Window only · 1/30 s','Window + flash · 1/30 s'],prompt:'Choose two moving-hand photographs with the same gesture and framing. Compare the moving fingertips with a stationary eye. Find a crisp edge and any daylight trail.'},
    id: 'motion-duration', title: 'Freeze movement or let it leave a trace', eyebrow: 'Flash duration and slow shutter', duration: '30 min', lightCount: 1,
    summary: 'Learn when the flash pulse controls motion sharpness and when ambient exposure creates a second, blurred image.',
    labPreparation: 'Check whether daylight alone registers on the stationary raised hand. Photograph a moving hand in your room to judge sharpness and any trail.',
    sections: [
      { heading: 'Look for two edges', text: 'Follow the fingertips while the eye stays still. The daylight trail shows the path of the hand. A short pulse can add a sharp outline at one point on that path.', comparison: {
        id:'moving-hand',title:'Same wrist movement at 1/30 s · simulation',
        caption:'This illustration averages 84 wrist positions through a 14° turn. The second frame adds an ideal brief flash at the start. The lab pose is stationary. Verify the result with your camera because real pulse duration and hand speed vary.',
        images:[
          {src:'./assets/lessons/moving-hand-window.webp',label:'Window only · 1/30 s',alt:'Simulated moving fingertips blur across the window light beside a stationary eye.',width:320,height:400},
          {src:'./assets/lessons/moving-hand-combined.webp',label:'Window + flash · 1/30 s',alt:'A brief simulated flash adds a defined hand to the same daylight trail.',width:320,height:400}
        ]
      }},
      { heading: 'A short exposure can come from the light', text: 'In a room where ambient records very dark, a brief flash pulse can define how long a moving subject is visibly illuminated. A shutter at 1/160 s can therefore record a sharp hand if the flash pulse is short enough. These electronically controlled flashes generally shorten the pulse at lower manual output, but duration depends on the unit, mode, and power setting. Increasing flash power is not automatically the best way to stop motion.' },
      { heading: 'Read duration specifications carefully', text: 'The AD300Pro II lists normal-mode durations as long as 1/220 s using the t0.1 measurement, and provides a separate Freeze mode with a shorter published duration range. Do not assume the shortest advertised value applies at maximum output. The t0.1 value includes more of the pulse tail than t0.5, so figures using different methods are not directly comparable. HSS spreads illumination across shutter travel rather than behaving like one brief normal-sync pulse; it is a different motion-control situation.' },
      { heading: 'Ambient can add a ghost', text: 'If room light also exposes a moving hand, it can leave a blurred trace around the flash-lit image. For a clean freeze, reduce that ambient contribution and test a lower flash setting with suitable exposure. For intentional movement, slow the shutter and allow more ambient to record while keeping a flash-lit reference. The lab renders a static study character and does not simulate flash duration, motion blur, HSS, or front/rear-curtain timing; this lesson’s result must be judged in real photographs.' }
    ],
    exercise: { title: 'Compare a frozen hand and a motion trace', steps: [
      'Support the camera and focus on the near eye. Ask a seated sitter to repeat a gentle wrist movement between two marks while keeping their head still.',
      'In steady window light at 1/30 s, make one frame without flash. Repeat the gesture with a modest manual flash. Keep the aperture, ISO, framing and daylight fixed.',
      'Inspect the fingertips beside the stationary eye. Which edge appears only when the flash fires? Keep the flash on and change only the shutter to 1/160 s within normal sync. Repeat the gesture.',
      'Switch off the flash at 1/160 s and check how much movement daylight still records. For a separate duration test, darken the room until the hand disappears without flash. Compare two flash powers at that same shutter speed, allowing for different brightness.'
    ], success: 'You can distinguish a daylight trail from a soft flash-lit edge and choose a change to test your diagnosis.' },
    quiz: { question: 'A flash-lit hand has a sharp edge and a faint trail. The trail fades at 1/160 s while flash power stays fixed. What did the faster shutter reduce?', options: ['Daylight recorded during the gesture.', 'The length of the manual flash pulse.', 'Defocus from the hand moving toward the lens.'], answer: 0, hints: [null, "The manual flash setting stayed fixed. Compare the two flash-off frames.", "Look at the sharp edge within the blur. What can register a moving hand for the rest of the exposure?"], explanation: 'Within normal sync, a faster shutter cuts continuous exposure. A short flash can still draw a sharp hand. Check a flash-off frame to see the daylight contribution.' },
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'hair-tuck', labShortcut: 'without'
  }
);

const bookReference = (topic, pages) => citeBook('grey', `${topic} (printed pp. ${pages})`);
const canonPosingReference = { label: 'Laura Tillinghast / Canon: Posing tips for successful portraits', url: 'https://www.usa.canon.com/learning/training-articles/training-articles-list/posing-tips-for-successful-portraits' };
const references = {
  first: [{ label: 'Strobist: Lighting 101', url: 'https://strobist.blogspot.com/2006/03/lighting-101.html' }],
  gear: [
    { label: 'Godox AD300Pro II specifications', url: 'https://godox.com/product-e/AD300ProII.html' },
    { label: 'Godox V100 specifications', url: 'https://www.godox.com/product-b/Flash/V100.html' },
    { label: 'Nikon SB-5000 specifications', url: 'https://www.nikonusa.com/p/sb-5000-af-speedlight/4815/overview' },
    { label: 'Nikon SB-5000 Reference Manual · illumination patterns E-2 (PDF p. 130) and FX guide numbers H-27 (PDF p. 192)', url: 'https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf' },
    { label: 'Sigma EF-530 DG Super guide-number table · PDF p. 1', url: 'https://www.sigma-global.com/en/support/download/ef-530_dg_super_guidenumber_en.pdf' }
  ],
  size: [{ label: 'Strobist: Apparent light size', url: 'https://strobist.blogspot.com/2016/07/lighting-102-apparent-light-size.html' }],
  posing: [
    canonPosingReference,
    { label: 'Gary Small / Nikon: Take better portraits', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/take-better-portraits' },
    { label: 'Lindsay Adler / Profoto: Pose, chin angle, and artistic portrait light', url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/lighting-artistic-portraits-Profoto-D2/ImportedBlogPage' },
    { label: 'Ana Mireles / Shotkit: Portrait pose starting points (27 examples)', url: 'https://shotkit.com/portrait-poses/' }
  ],
  perspective: [
    { label: 'Nikon: Understanding focal length and field of view', url: 'https://www.nikonusa.com/learn-and-explore/c/products-and-innovation/understanding-focal-length' },
    { label: 'Nikon: Perspective and camera distance (archived lens brochure, final spread)', url: 'https://www.nikonusa.com/fileuploads/pdfs/Nikkor%20lens%20Broch_061017.pdf' }
  ],
  window: [
    { label: 'Nikon School: Shooting with window light', url: 'https://nikonschool.co.uk/hints-and-tips/shooting-with-window-light' },
    { label: 'David Tejada / Nikon: Ambient first, then flash', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/flash-photography-the-easy-way' }
  ],
  feathering: [
    { label: 'Gavin Hoey / Adorama: What feathering changes', url: 'https://www.adorama.com/alc/what-does-feathering-light-mean/' },
    { label: 'Strobist: Restricting light and controlling spill', url: 'https://strobist.blogspot.com/2007/11/lighting-102-41-restricting-light.html' },
    bookReference('Feathering the light', '65–68')
  ],
  distance: [{ label: 'Strobist: Distance', url: 'https://strobist.blogspot.com/2016/07/lighting-102-distance.html' }],
  beam: [
    { label: 'Strobist: Restricting light', url: 'https://strobist.blogspot.com/2007/11/lighting-102-41-restricting-light.html' },
    bookReference('Background placement and emphasis', '39–45')
  ],
  classic: [{ label: 'Hannah Couzens / Profoto: Rembrandt lighting', url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-rembrandt-light' }],
  clamshell: [{ label: 'Hannah Couzens / Profoto: Clamshell lighting', url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-clamshell-lighting' }],
  two: [{ label: 'Nikon: Lighting with two speedlights', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/lighting-with-two-speedlights' }],
  roles: [{ label: 'Fujifilm: How to light a studio', url: 'https://www.fujifilm-x.com/en-gb/learning-centre/how-to-light-a-studio/' }],
  color: [{ label: 'David Tejada / Nikon: A gel on the background flash', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/adding-a-gel-to-the-background-flash-for-effect' }],
  highkey: [
    { label: 'Profoto: A high-key portrait with controlled edges', url: 'https://www.profoto.com/int/en/still-photography/tips-tricks/how-to-create-a-high-key-portrait' },
    { label: 'David Tejada / Nikon: Controlling light spill', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/controlling-the-light-spilling-onto-the-subject' }
  ],
  creative: [{ label: 'Sarah Edmunds / Godox: Creative lighting progression', url: 'https://godox.com/solutions-photography/1682.html' }],
  sync: [
    { label: 'Nikon Z f reference guide · e1 Flash Sync Speed and Auto FP', url: 'https://onlinemanual.nikonimglib.com/zf/en/csme_flash_sync_speed_236.html' },
    { label: 'Nikon SB-5000 Reference Manual · manual flash, printed C-5–C-7 (PDF pp. 62–64) · Auto FP and indicator, E-31 (PDF p. 159)', url: 'https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_%28En%2901.pdf#page=159' },
    { label: 'Nikon Z f Reference Guide · Exposure · M and the 1/3 STEP shutter-dial position', url: 'https://onlinemanual.nikonimglib.com/zf/en/exposure_38.html' },
    { label: 'Godox: Balancing ambient with off-camera flash', url: 'https://www.godox.com/solutions-photography/5009.html' }
  ],
  duration: [
    { label: 'Godox AD300Pro II: t0.1 duration and Freeze mode', url: 'https://godox.com/product-e/AD300ProII.html' },
    { label: 'Nikon: Lighting with two speedlights', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/lighting-with-two-speedlights' }
  ]
};

const fickStudies = [...fickEarlyStudies, ...fickMiddleLessons, ...fickLateStudies];

const workshops = makeWorkshops(presets,createReferenceScene,references);
const pathway = [
  ['first-observation', 1, references.first],
  ['know-your-lights', 1, references.gear],
  ['shadow-direction', 1, references.roles],
  ['key-height-study', 1, [
    { label: 'Neil van Niekerk: Key position and nose shadows in loop and butterfly lighting', url: 'https://neilvn.com/tangents/portrait-lighting-patterns-loop-lighting-butterfly-lighting/' },
    bookReference('Nose-shadow control', '74–75')
  ]],
  ['rebuild-key-from-two-views', 1, [citeBook('fick', 'printed pp. 15–16')]],
  ['relative-size', 1, references.size],
  ['front-diffuser-test', 1],
  ['softbox-distance-study', 1, [
    { label: 'David Tejada / Nikon: Diffusing a light source to make it larger', url: 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/diffusing-a-light-source-to-make-it-larger' },
    bookReference('Softbox distance', '26–33')
  ]],
  ['face-body-contours', 1, [...references.roles, ...references.size]],
  ['posing-and-light', 1, references.posing],
  [crossedArmPractice.id, 1, [canonPosingReference]],
  [shoulderPractice.id, 1, shoulderPractice.references],
  ['lean-from-hips', 1, leanFromHipsPractice.references],
  ['hand-shadow-study', 1, references.posing],
  ['broad-short-study', 1, [
    { label: 'Hannah Couzens / Profoto: Broad lighting', url: 'https://www.profoto.com/gb/en/still-photography/tips-tricks/how-to-create-broad-lighting/ImportedBlogPage' },
    { label: 'Hannah Couzens / Profoto: Short lighting', url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-short-lighting' }
  ]],
  ['camera-perspective', 1, references.perspective],
  ['place-cast-shadow', 1],
  ['feathering', 1, references.feathering],
  ['portrait-prop-reflection', 1, reflectionPractice[0].references],
  ['distance-falloff', 1, references.distance],
  ['two-seat-falloff', 1, minimalistPractice[1].references],
  ['exposure-control', 1, references.two],
  ['bounce-surface', 1, [
    citeBook('tuck', 'printed pp. 68–69'),
    { label: 'Neil Freeman / Nikon School · Your essential guide to Nikon on-camera flash', url: 'https://nikonschool.co.uk/hints-and-tips/your-essential-guide-to-nikon-on-camera-flash' }
  ]],
  ['window-flash-balance', 1, references.window],
  ['classic-shaping', 1, [...references.classic, {label: 'Profoto · How to create Rembrandt lighting', url: 'https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-rembrandt-light'}]],
  ['passive-card-fill', 1, [citeBook('tuck', 'printed pp. 68–71')]],
  ['two-light-fill', 2, references.two],
  [flashMeterPractice.id, 2, flashMeterPractice.references],
  ['fill-shadow-direction', 2, studioArtPractice[0].references],
  ['balance-both-cheeks', 2, cheekBalancePractice.references],
  ['clamshell-beauty', 2, references.clamshell],
  ['third-light', 3, [...references.roles, bookReference('Hair-light placement and spill', '50–55')]],
  ['rim-flare-test', 2, studioArtPractice[2].references],
  ['four-light-separation', 4, references.roles],
  ['narrow-beams', 2, references.beam],
  [sn04Study.id, 2, sn04Study.references],
  [backgroundShadowEdge.id, 2, backgroundShadowEdge.references],
  ['low-key', 2, references.distance],
  ['high-key', 4, references.highkey],
  ['color-spill', 4, references.color],
  [skinColorPractice.id, 2, skinColorPractice.references],
  ['ambient-hss', 1, references.sync],
  ['motion-duration', 1, references.duration],
  ['movement-endpoint', 1, studioArtPractice[1].references],
  ['mood-brief', 2, [citeBook('jade', 'guide pp. 7–9')]],
  ...fickStudies.map(lesson => [lesson.id, lesson.lightCount, lesson.references]),
  ['creative-capstone', 4, references.creative],
  ...[...patternLessons,...workshops].map(lesson => [lesson.id, lesson.lightCount, lesson.references])
];

// Each brief turns a lesson into one controlled visual experiment.
const studyBriefs = {
  'first-observation': {
    lookFor: 'Watch the cheek below the eye on image right as the light moves sideways. After resetting, watch the shadow beneath the brow as the light moves up.',
    change: 'Keep the starting frame first. Move A’s Direction around subject from −45° to −75°. Reset starting setup, then raise Light centre height from 1.65 m to 2.30 m.',
    keepFixed: 'Keep the subject, camera, exposure, white balance, modifier, and other flashes unchanged while comparing one movement at a time.'
  },
  'know-your-lights': {
    lookFor: 'When the light gets dimmer, does the nose shadow move? With a wall target, compare the centre and edge.',
    change: 'Lower the output by one stop. If comparing two flashes, match the centre brightness before timing them.',
    keepFixed: 'Keep the camera settings, subject, light position and aim fixed. Compare the same two areas in both frames.'
  },
  'shadow-direction': {
    lookFor: 'Follow the nose shadow and far cheek as the key moves; the shadow direction reveals where illumination originates.',
    change: 'Start at 0°. Move A’s Direction around subject to −30°, −60° and −90°. Choose one direction before trying different heights.',
    keepFixed: 'Keep head position, camera, modifier, output, and exposure fixed; change direction and height in separate sets of frames.'
  },
  'relative-size': {
    lookFor: 'Watch the shadow beside the nose on image right. Does its edge soften even if the darkest part stays dark?',
    change: 'In Lights, select A and switch Softbox diameter from 65 cm to 80 cm at the reference position. Use the second drawing to set up the matched-angle pair in the room.',
    keepFixed: 'Keep camera, pose, lighting direction and aim fixed. In each physical pair, match brightness at the same lit patch of cheek.'
  },
  'face-body-contours': {
    lookFor: 'Compare both sides of the shirt just above the waistband. Use the sleeve hems to check that the pose holds.',
    change: 'Move A’s Direction around subject from 0° to −75°. For a second study, compare apparent source sizes at one angle.',
    keepFixed: 'Keep the character, camera, 65 cm softbox, floor distance, height, output and Upper body aim fixed for the first pair. Leave B, C and D off.'
  },
  'posing-and-light': {
    lookFor: 'Compare the nose shadow, shaded cheek, eye area, and arm-to-torso gap; identify which change came from the pose alone.',
    change: 'Compare the body poses with Straight-on reference. For the fixed-shoulder study, switch directly from Three-quarter turn to Three-quarter, face turned back.',
    keepFixed: 'Keep the same character, framing, key position, aim point, modifier, output, and camera exposure; leave the other lights off.'
  },
  'camera-perspective': {
    lookFor: 'Compare the visible ear and the span from the nearer eye to the nostril in the near 85 mm and far 170 mm portraits.',
    change: 'Move the camera from 1.05 m to 2.10 m at 85 mm, then change to 170 mm from the far mark.',
    keepFixed: 'Keep the subject, pose, key position, aim, output, modifier, and exposure unchanged; restore a recorded camera reference between experiments.'
  },
  'feathering': {
    lookFor: 'Compare the wall just left of the head with the lit cheek on image left. At +1.20 m the wall darkens while that cheek stays close to its starting brightness. Check the shaded cheek separately.',
    change: 'On A, move Horizontal aim offset right from 0.00 m to +1.20 m, then back. The slider sets the aim point in metres across the sitter.',
    keepFixed: 'Keep Direction around subject at −45°, Distance on floor at 1.13 m and Light centre height at 1.65 m. Leave the 65 cm softbox ungridded and Relative output at 0.0 EV.'
  },
  'distance-falloff': {
    lookFor: 'Compare the wall just left of the ear on image left and the lit cheek below the eye on that side. Use the near frame as the reference for both patches.',
    change: 'Move A from 1.13 m to 2.25 m on the floor and raise its centre from 1.65 m to 2.05 m. At that far mark, try +0.9 EV for the wall, then +2.0 EV for the cheek.',
    keepFixed: 'Keep the 65 cm softbox at −45° aimed at Face. Leave the sitter, 1.80 m wall gap, pose, camera and exposure fixed. Leave B, C and D off.'
  },
  'exposure-control': {
    lookFor: 'Watch the lit cheek below the image-left eye darken and recover. Trace the edge of the nose shadow in all three frames.',
    change: 'Under the portrait, change Aperture from f/5.6 to f/8. Then in Lights raise only A’s Relative output from 0 to +1.0 EV.',
    keepFixed: 'Use ISO 100 and 1/160 s. Keep the 65 cm key, camera and subject in place. Leave other flashes, room ambient and windows off.'
  },
  'window-flash-balance': {
    lookFor: 'Watch every surface receiving daylight, including the face; distinguish its changing brightness from the fixed flash contribution at normal sync.',
    change: 'Start with window light alone, compare two normal-sync shutter speeds, then add one flash and adjust only its contribution.',
    keepFixed: 'Keep window position, size, strength, warmth, pose, framing, aperture, and ISO unchanged during shutter comparisons; leave the other flashes off.'
  },
  'classic-shaping': {
    lookFor: 'Read the nose-to-cheek shadow relationship and the small lit triangle; the pattern depends on the face as well as placement.',
    change: 'Set A’s Direction around subject from −45° to −57°. Return to −45° before comparing Straight-on reference with Three-quarter turn as a separate pose test.',
    keepFixed: 'Keep camera, exposure, modifier, and key distance steady; compare light movements and pose changes in separate sets of frames.'
  },
  'two-light-fill': {
    lookFor: 'Watch the shaded cheek brighten while the nose shadow remains readable; decide how much depth the portrait should retain.',
    change: 'B is already on. Choose Without B for the key alone, then Full setup to see the fill at −2 EV. Vary only B’s output.',
    keepFixed: 'Keep the key’s position and output, subject, camera exposure, and framing unchanged; leave accent and background flashes switched off.'
  },
  'clamshell-beauty': {
    lookFor: 'Follow the dark band immediately below the jaw, then inspect the smaller shadow under the nose. Which still shows the direction of the key with fill on?',
    change: 'In Lights, B starts selected and off. Switch it on at −2 EV and toggle it to compare with the upper key alone. Then try smaller changes to Relative output.',
    keepFixed: 'Keep the upper key, camera, head position, and both softboxes stationary; judge each comparison at the same camera exposure.'
  },
  'third-light': {
    lookFor: 'For the pictured crown, choose Female and turn Hair on under Hair & tone. With hair off, set D’s Aim at to Shoulder and judge the shoulder edge. Check the ear, cheek and backdrop for spill.',
    change: 'Compare Without D, D only and Full setup. Check the forehead and ear before adjusting D’s output.',
    keepFixed: 'Keep the subject, camera exposure, key, and fill unchanged; leave background light C off throughout this three-light comparison.'
  },
  'four-light-separation': {
    lookFor: 'Watch the backdrop change while the face and hair keep their earlier shape; identify any contribution reaching an unintended surface.',
    change: 'All four lights start on. Choose Without C to see A, B and D. Select Full setup to restore C before adjusting its output.',
    keepFixed: 'Keep the subject, camera, key, fill, and hair accent unchanged; compare the fourth source against the same three-light reference.'
  },
  'narrow-beams': {
    lookFor: 'Trace the area each beam covers at similar centre brightness. Which one leaves more of the surrounding wall dark?',
    change: 'Only C is on. Compare Grid, Snoot and Bare at fixed output. With real attachments, measure the centre again and adjust power separately to match it.',
    keepFixed: 'Keep that flash’s position, aim, and camera exposure fixed; switch the other sources off so their spill cannot mask the comparison.'
  },
  'low-key': {
    lookFor: 'Compare the wall beside the image-right ear with the bright cheek below the image-left eye.',
    change: 'In Room & windows, open Room dimensions and change Subject to back wall from 1.80 m to 0.70 m. Then restore 1.80 m.',
    keepFixed: 'Leave only A on. Keep its gridded softbox, aim and output fixed, along with the camera, pose and backdrop material.'
  },
  'high-key': {
    lookFor: 'Compare backdrop evenness, the chin line, and pale edges; a brighter wall should not erase the face’s remaining shape.',
    change: 'Begin with A and B. Switch on C, then select D and switch it on. Compare the two sides of the wall after each change.',
    keepFixed: 'Keep the subject, camera exposure, key, and fill fixed; preserve subject-to-background distance while comparing each background source’s contribution separately.'
  },
  'color-spill': {
    lookFor: 'Watch whether a colored background becomes pale when neutral lights return; distinguish white spill from the gel source’s own brightness.',
    change: 'B is selected. Try Without B (A, C and D), B only, then Full setup. Watch the blue wall on both sides of the head.',
    keepFixed: 'Keep white balance, camera exposure, subject position, and the chosen gel unchanged during each comparison; change background and rim arrangements separately.'
  },
  'ambient-hss': {
    lookFor: 'Watch the cheek on image left and the wall beside it. Without A shows what the left-wall window lights. A only shows the flash contribution.',
    change: 'Choose Without A. Under the portrait, change Shutter from 1/160 s to 1/80 s. Choose A only and return to 1/160 s. Compare both shutter speeds again in Full setup.',
    keepFixed: 'Leave the window, A’s output, f/5.6 and ISO 100 fixed. The window exposure changes with shutter speed. Take the faster-than-sync test to your real camera.'
  },
  'motion-duration': {
    lookFor: 'Start at 1/160 s in the dark room. Choose Without A and check that the raised fingers disappear. In the pictured comparison, look for those same fingertips and the eye beside them.',
    change: 'In Room & windows, choose Add window once under Windows and daylight. This returns to Full setup. Select Without A, then change Shutter beneath the portrait from 1/160 s to 1/30 s for the window-only crop. At 1/30 s choose A only for the flash crop.',
    keepFixed: 'Match the female model, Hand near temple, Hair on and Chestnut. Keep A’s output, f/5.6 and ISO 100 fixed. Reset starting setup restores the dark room at 1/160 s. Test a moving hand and judge any trail in your own photographs.'
  },
  'creative-capstone': {
    lookFor: 'Identify the strongest visual choice in each portrait, and explain why every active source improves that intended mood or shape.',
    change: 'Make one deliberate revision after each reference photograph, predict its effect, and compare it before changing another part of the setup.',
    keepFixed: 'Keep a recorded baseline for every portrait, including actual units, modifiers, distances, camera exposure, and trigger settings, so comparisons remain reproducible.'
  }
};

const lessonById = new Map([...workshops, ...patternLessons, sn04Study, ...coreLessons, ...additionalLessons, ...visualStudies, ...studioArtPractice, leanFromHipsPractice, crossedArmPractice, shoulderPractice, backgroundShadowEdge, ...minimalistPractice, ...decodedPractice, ...fickStudies, ...moodPractice, cheekBalancePractice, ...reflectionPractice, flashMeterPractice, skinColorPractice].map(lesson => [lesson.id, lesson]));
export const lessons = pathway.map(([id, lightCount, sources]) => {
  const lesson = lessonById.get(id);
  return {
    ...lesson,
    introduction: introductions[id],
    lightCount,
    studyBrief: lesson.studyBrief || studyBriefs[id],
    comparison: lessonComparisons[id] || lesson.comparison,
    references: sources ?? lesson.references
  };
});

export function createReferenceScene(preset, lesson) {
  const scene = structuredClone(preset);
  if (lesson?.labCamera) Object.assign(scene.camera, structuredClone(lesson.labCamera));
  if (lesson?.labRoom) scene.room = normalizeRoom({...scene.room, ...lesson.labRoom});
  if (lesson?.labBackground !== undefined) {
    scene.background = lesson.labBackground;
    delete scene.backdropPreset;
  }
  for (const { id, ...settings } of lesson?.labLights || []) {
    const light = scene.lights.find(source => source.id === id);
    if (light) Object.assign(light, structuredClone(settings));
  }
  if (lesson?.labWindows) {
    scene.room = normalizeRoom(scene.room);
    scene.windows = [normalizeWindow({ id: 'window-1', ...(lesson.labWindows === true ? {} : lesson.labWindows) }, scene.room)];
  }
  if (lesson?.labStartingFlashes) {
    for (const light of scene.lights) light.on = lesson.labStartingFlashes.includes(light.id);
  }
  return scene;
}

presets.forEach(preset => { preset.lightCount = preset.lights.filter(light => light.on).length; });
