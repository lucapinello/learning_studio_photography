// The capture sequence is an original field exercise. Its two book references
// cover neutral targets in RAW processing and the appearance of mixed sources.
export const skinColorPractice = {
  id: 'skin-color-series',
  title: 'Keep skin color consistent across a portrait series',
  eyebrow: 'Two-light field exercise',
  duration: '15 min',
  presetId: 'soft-loop', labFocus: 'B', labShortcut: 'solo', labView: 'detail', lightCount: 2,
  relatedLessonIds: ['color-spill', 'exposure-control'],
  summary: 'When one cheek changes color between portraits, use a neutral reference to decide whether to adjust the whole series or the light at the sitter.',
  labPreparation: 'Rehearse A only, B only and Full setup with the two softboxes. Check the color of your flashes and any reflection from the cloth with a physical target and RAW photographs.',
  references: [
    { label: 'Christian Hough · chapter 6, figs. 6.1–6.4 · PDF viewer pp. 261–265', url: 'https://www.crowood.com/book/studio-photography-and-lighting/' },
    { label: 'Kirk Tuck · Minimalist Lighting · printed pp. 26–27', url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ' },
    { label: 'Nikon Z f Reference Guide · White Balance, Studio Flash Lighting', url: 'https://onlinemanual.nikonimglib.com/zf/en/white_balance_36.html' }
  ],
  studyBrief: {
    lookFor: 'Compare the same matte patch beside the key-lit cheek, then compare both cheeks. Does a tint follow the cloth onto the shadow cheek?',
    change: 'Isolate each flash in the lab. In the room, keep both flashes on for three portraits with the cloth away, beside the shadow cheek, then away again.',
    keepFixed: 'Keep the camera, exposure, sitter, card position and angle, stands and flash outputs fixed. Apply the same reference white balance to all three RAW files.'
  },
  sections: [
    {
      heading: 'See where each softbox reaches',
      text: 'In the Soft loop portrait setup, B is the V100N fill in the Lapgood 80 cm softbox on a Bowens speedlight bracket. Choose Find “B only”, then activate B only under the portrait. Under Lights select A, the AD300Pro II key in the 65 cm softbox, then choose A only. Compare the cheek on image left with the cheek on image right. Choose Full setup to see the contributions together.'
    },
    {
      heading: 'Place the card and cloth on opposite sides',
      text: 'For the physical test, put a matte neutral white-balance card beside the key-lit cheek, visible in the photograph. Pick an evenly lit, unclipped patch. Bring the colored cloth close to the shadow cheek for the middle frame. Look through the camera to keep the cloth just outside the picture. Position it where it catches light without shading the face.',
      illustration: {
        src: './assets/lessons/skin-color-cloth-plan.svg', width: 340, height: 312,
        alt: 'Overhead view with the camera at the bottom. The neutral card is in frame beside the key-lit cheek on image left. The cloth goes just outside the opposite frame edge beside the shadow cheek.',
        caption: 'Both flashes stay on for the cloth test. The card stays in the picture for all three frames. Only the middle frame uses the cloth beside the sitter.'
      }
    }
  ],
  exercise: {
    title: 'Trace a color change back to its source',
    steps: [
      'Set the Z f to RAW and manual exposure. Choose Flash or a measured Preset manual white balance. Mark the camera, sitter, card and stands. With the cloth away, make a no-flash frame and check that little ambient light reaches the card.',
      'Check the physical sources first. Photograph the card with the AD300Pro II alone, the V100N alone and both together using neutral modifiers. Set up so the same patch is readable with either flash and unclipped with both. At one reference white balance, compare its color separately from its brightness. If the flashes differ in color, inspect their modifiers and retest with a matched source or correction gel.',
      'Leave both flashes on and make three portraits. For frame 1, leave the cloth away. For frame 2, place it just outside the frame beside the shadow cheek. For frame 3, move the cloth away again. Hold the camera, card angle, sitter, stands and both manual outputs fixed.',
      'In your RAW converter, sample the neutral patch in frame 1. Copy that white balance to frames 2 and 3. Inspect the same card patch and both cheeks in all three. If a tint appears only on the shadow cheek in frame 2 and clears in frame 3, move or block that reflection. If the first and last frames disagree, check the marks and repeat. If all three match, record no visible cloth effect in this setup.',
      'When the lighting changes for a new series, photograph a fresh reference card.'
    ],
    success: 'You can say whether a color difference followed one flash or the cloth, or whether the three cloth-test frames showed no visible change.'
  },
  quiz: {
    question: 'The reference target and key-lit cheek match in both frames. The other cheek turns green only when a green cloth is placed beside it. What should you change first?',
    options: ['Move or block the green cloth and repeat the frame.', 'Warm the entire series until the green cheek looks neutral.', 'Use the key-lit cheek as the white-balance target.'],
    answer: 0,
    explanation: 'The change follows the cloth and one side of the face. Removing that reflected light preserves the color of the reference target and the opposite cheek.'
  }
};
