// Fixed crops, one sitter and one ungridded softbox. Direction is measured
// from the camera axis. The reference positions mirror render-lesson-studies.
const radius = Math.hypot(.8, .8);
export const frontKey = {x: 0, y: -radius};
export const sideKey = {x: -radius, y: 0};
const portrait = (name, label, alt) => ({src: './assets/lessons/' + name + '.webp', width: 400, height: 500, label, alt});
const front = portrait('direction-0', '0° · centred at 1.65 m high', 'Both cheeks are bright. A small shadow sits directly below the nose.');
const oblique = portrait('direction-60', '−60° · a patch of light remains', 'A small tapering patch of lit cheek is visible below the eye on image right.');
const side = portrait('direction-90', '−90° · split lighting', 'The boundary runs down the middle of the face. The image-right cheek and eye fall into deep shadow.');
export const directionStudy = {
  title: 'Read the face before looking at the stand',
  caption: 'Start under the nose. As A travels to camera left, follow the shadow to image right. Find the last frame with light under the far eye. These four views share a centre height of 1.65 m.',
  images: [front, portrait('direction-30', '−30° · loop lighting', 'A small nose shadow falls to image right. Lit skin separates it from the dark outer cheek.'), oblique, side]
};

const common = {
  lightCount: 1, duration: '12 min', labFocus: 'A',
  labForm: 'feminine', labPose: 'neutral', labView: 'detail'
};
export const patternLessons = [{
  ...common, id: 'butterfly-lighting', presetId: 'butterfly', labShortcut: 'height',
  title: 'Butterfly lighting with one softbox', eyebrow: 'Paramount lighting',
  summary: 'Place the key above the lens and find the height that gives a centred nose shadow while keeping both eyes readable.',
  comparison: {
    title: 'How high can the key go?',
    images: [portrait('butterfly-high', '0° · 2.05 m high', 'The nose shadow sits below both nostrils. Darker bands frame the eyes and cross the neck.'), front],
    caption: 'Lowering the key lightens the eye sockets and shortens the chin shadow. Look for the small centred shadow in both portraits. The lower source is also a little closer to the face.'
  },
  studyBrief: {
    lookFor: 'Start beneath the nose. Is the shadow centred? Can you still see both upper lids?',
    change: 'Lower A with Light centre height from 2.05 m to 1.65 m. Compare the eyes and the shadow under the jaw. Try a height between the two.',
    keepFixed: 'Keep Direction around subject at 0°, floor distance at 1.13 m and Aim at Face. Leave output, pose and camera alone.'
  },
  sections: [
    {heading: 'Line up with the nose', text: 'Butterfly, also called Paramount lighting, gets its name from the short, approximately symmetrical shadow just below the nose. With a straight face, centre the softbox above the camera and angle it down. A slight turn of the head can move the shadow sideways even when the stand stays put.'},
    {heading: 'Read the eyes as well as the shadow', text: 'A higher source can sculpt the cheeks and put a heavy shadow under the brow. If an eye disappears, lower the key a little. Holding the stand on its floor mark changes the light path as you lower it, so compare shadow shape first. Match cheek brightness with power for a separate test.'},
    {heading: 'When would you add fill?', text: 'If you like the nose shadow but the neck is too dark, try the clamshell lesson. Its second, weaker source comes from below. That lesson has its own slightly offset key, so compare its upper light alone with its own two-light frame.'}
  ],
  exercise: {
    title: 'Choose a height for a beauty portrait',
    steps: [
      'Keep the starting frame with A at 0° and 2.05 m high. Look below each brow and at the gap between the nose shadow and the upper lip.',
      'Lower the light to 1.65 m. Keep a second frame. Compare the shadow under the nose and the band below the jaw.',
      'Try 1.85 m. Choose the frame that keeps definition under the cheekbones and light in the eyes. Record why.',
      'With a sitter, keep the lens clear of the lower edge of the softbox. Check the catchlights in your photograph and adjust for the sitter’s brow and chin.'
    ],
    success: 'The nose shadow stays close to the centre and you can explain why you chose that height.'
  },
  quiz: {question: 'The shadow is centred but both eyes are dark beneath the brows. What is the first controlled test?',
    options: ['Move the key far to one side', 'Lower the centred key slightly', 'Brighten the background'],
    answer: 1, explanation: 'Lowering the key gives it a clearer path under the brows while preserving the left and right balance.'},
  relatedLessonIds: ['clamshell-beauty', 'classic-shaping', 'key-height-study'],
  references: [{label: 'Neil van Niekerk · Loop and butterfly lighting', url: 'https://neilvn.com/tangents/portrait-lighting-patterns-loop-lighting-butterfly-lighting/'}]
}, {
  ...common, id: 'split-lighting', presetId: 'split', labShortcut: 'azimuth',
  title: 'Split lighting with a side key', eyebrow: 'One light from the side',
  summary: 'Divide the face into light and shade. Then bring the key forward until a patch of light appears beneath the far eye.',
  comparison: {
    title: 'When does the far cheek catch the key?',
    images: [side, oblique],
    caption: 'Read across the lips and the bridge of the nose. At −90° the darker half has very little detail. At −60° look for the small triangle on the cheek to image right.'
  },
  studyBrief: {
    lookFor: 'Follow the line down the forehead, nose and lips. Can you find any direct light below the far eye?',
    change: 'Move A’s Direction around subject from −90° toward −60°. Pause at −75° and watch the eye on image right.',
    keepFixed: 'Keep the head straight, A at 1.65 m high, floor distance at 1.13 m, aim at Face and all other lights off.'
  },
  sections: [
    {heading: 'Start beside the sitter', text: 'Place a single key directly to one side of a face looking at the camera. In split lighting the transition runs close to the middle of the face. The exact position depends on the head turn and how much of the softbox the far cheek can see.'},
    {heading: 'Read the change toward Rembrandt', text: 'Bring the light around toward the camera in small steps. First look for the return of the far eye, then a small patch below it. When the nose shadow meets the cheek shadow around a lit triangle, you have moved into Rembrandt lighting. A bright gap between the two shadows points toward loop lighting.'},
    {heading: 'Keep detail where it matters', text: 'The direct software preview can leave the shaded half almost black. Pale walls often lift that side in a room. Decide whether the far eye needs detail. Move the key forward to change the pattern, or keep its position and try a weak return from a white card in the room.'}
  ],
  exercise: {
    title: 'Find the boundary between two patterns',
    steps: [
      'Keep a frame at −90°. Trace where light ends on the forehead and lips. Check whether the nearer eye has enough detail.',
      'Set Direction around subject to −75°, then −60°. Compare the far cheek at each angle. Which is the first to show a distinct patch of light?',
      'Return to −90° and try +90° to reverse the lit side. Keep exposure fixed. Choose the side that best reveals the expression.',
      'With a sitter, repeat the side view and ask for a small turn toward the key. Watch the shadow boundary move before adding any fill.'
    ],
    success: 'You can distinguish the divided face from a lit triangle and choose which portrait fits the intended mood.'
  },
  quiz: {question: 'Which observation most clearly separates split from Rembrandt lighting on this face?',
    options: ['The shadow under the nose points downward', 'The far eye shows a reflection from the key', 'The far cheek loses its lit triangle'],
    answer: 2, explanation: 'Both looks can use one flash and the same wall. The placement of light across the face distinguishes them.'},
  relatedLessonIds: ['classic-shaping', 'broad-short-study', 'low-key'],
  references: [{label: 'Dawn M. Wayand · Loop, Rembrandt and split lighting', url: 'https://www.adorama.com/alc/3-essential-lighting-styles-better-portraiture/'}]
}];
