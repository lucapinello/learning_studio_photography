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
  labPreparation: 'Rehearse switching between A only, B only and Full setup. Check actual source color and white balance with a physical target and RAW photographs.',
  references: [
    { label: 'Christian Hough · chapter 6, figs. 6.1–6.4 · PDF viewer pp. 261–265', url: 'https://www.crowood.com/book/studio-photography-and-lighting/' },
    { label: 'Kirk Tuck · Minimalist Lighting · printed pp. 26–27', url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ' },
    { label: 'Nikon Z f Reference Guide · White Balance, Studio Flash Lighting', url: 'https://onlinemanual.nikonimglib.com/zf/en/white_balance_36.html' }
  ],
  studyBrief: {
    lookFor: 'Compare the same neutral patch and both cheeks. Does the shift cover the frame, or appear mainly on the side facing the fill or a colored surface?',
    change: 'Isolate the two flashes, then introduce a colored surface beside the sitter to test for reflected spill.',
    keepFixed: 'Keep the camera exposure, white balance, target position and angle, sitter, stands and RAW processing fixed within each comparison.'
  },
  sections: [
    {
      heading: 'Give the series one reference frame',
      text: 'Put a matte photographic white-balance target beside the face in the sitter’s light. In your RAW converter, sample an evenly lit, unclipped patch. Copy that white balance to the frames made under the same lighting. Skin itself has color and makes a poor neutral reference.'
    },
    {
      heading: 'Locate a cast before correcting it',
      text: 'A global white-balance change affects both cheeks. If the target and key-lit cheek already match your reference and only the fill side is tinted, inspect that light and nearby reflective surfaces. If the sources differ, use a matching source or a correction gel and retest. For colored bounce, move the surface or block its reflection.'
    }
  ],
  exercise: {
    title: 'Trace a color change back to its source',
    steps: [
      'Set the Z f to RAW and manual exposure. Choose Flash as a fixed white-balance starting point, or use a measured Preset manual setting. A no-flash frame should show little ambient light on the card. Mark the sitter, the target and the stands. Use bare or neutral modifiers for this first comparison.',
      'Photograph the same card patch with A alone, B alone and both together. Keep the geometry fixed. Make the patch bright enough to examine in both single-source frames without clipping. Apply one reference white balance to all three and compare the patch color separately from brightness.',
      'With both lights on, make two portraits of the same sitter. For the second, bring a colored cloth close to the shadow cheek, just outside the frame. Compare that cheek, the opposite cheek and the target. Remove the cloth or flag its reflection and repeat.',
      'If you change the actual lighting for the next setup, make a fresh target frame before photographing the rest of that series.'
    ],
    success: 'You can identify which light or surface changed the skin color, and produce two frames in the same setup with matching skin color.'
  },
  quiz: {
    question: 'The reference target and key-lit cheek match in both frames. The other cheek turns green only when a green cloth is placed beside it. What should you change first?',
    options: ['Move or block the green cloth and repeat the frame.', 'Warm the entire series until the green cheek looks neutral.', 'Use the key-lit cheek as the white-balance target.'],
    answer: 0,
    explanation: 'The change follows the cloth and one side of the face. Removing that reflected light preserves the color of the reference target and the opposite cheek.'
  }
};
