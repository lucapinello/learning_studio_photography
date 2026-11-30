// The two reading assignments provide examples of metering sources separately.
// The prediction and measurement exercise is original to this workshop.
export const flashMeterPractice = {
  id: 'combined-flash-reading',
  title: 'Predict the combined flash reading',
  eyebrow: 'Two-flash metering exercise',
  duration: '15 min',
  lightCount: 2,
  presetId: 'soft-loop', labFocus: 'B', labView: 'portrait', labPose: 'neutral',
  relatedLessonIds: ['two-light-fill', 'exposure-control'],
  summary: 'Meter two flashes separately at one mark. Predict how much brighter that point will be when both fire, then check your prediction.',
  labPreparation: 'Rehearse with A only, B only and Full setup. The flash-meter readings and RAW values in this exercise come from your own equipment.',
  references: [
    { label: 'Christian Hough, Studio Photography and Lighting · chapter 4, fig. 4.4, PDF pp. 198–199', url: 'https://www.crowood.com/book/studio-photography-and-lighting/' },
    { label: 'John Fick, Lighting for Studio Photography DECODED · printed pp. 13–14', url: 'https://www.johnfickphotography.com/studio-lighting-decoded' }
  ],
  studyBrief: {
    lookFor: 'How many stops does the meter reading rise above the key-only reading when you add the fill?',
    change: 'First set the fill two stops below the key at the meter. Then raise only the fill until it matches the key, and measure both combinations.',
    keepFixed: 'Mark the meter at the sitter’s face position. Keep its dome facing the camera for every reading. Hold the modifiers, stands, ISO and sync-speed setting fixed.'
  },
  sections: [
    {
      heading: 'Add the light reaching one point',
      text: 'At fixed ISO and shutter speed, the amount of flash light represented by a meter reading is proportional to the square of its f-number. If A alone reads f/8 and B alone reads f/4, A contributes four times as much light at that mark. Together they give √(8² + 4²), about f/9. That is only 0.32 stop above A alone. With two f/8 contributions, the prediction becomes √(8² + 8²), about f/11 or one stop above A alone.'
    },
    {
      heading: 'Keep the measurement geometry fixed',
      text: 'Leave the meter where it is while switching sources. Turning its dome toward each flash in turn would change how it receives the light. These readings describe two contributions at one point. To find out how the lit and shaded cheeks compare, photograph them together and examine a patch on each.'
    },
    {
      heading: 'Check the same principle with a RAW file',
      text: 'Without a flash meter, place a matte neutral card at the face mark. Lock manual camera exposure and card angle. Record no flash, A only, B only and both. In a RAW analysis tool, average the same unclipped patch in one linear, black-level-corrected sensor channel for all four frames. The predicted combined value is A only + B only − no flash. Subtracting the baseline counts room light once. To reproduce the two cases, set the B-only signal above baseline to one quarter of A’s, then equal to A’s. JPEG values, camera histograms and the tone-mapped lab portrait do not give this linear measurement.'
    }
  ],
  exercise: {
    title: 'Measure a quarter-strength fill, then an equal fill',
    steps: [
      'Use the AD300Pro II in the 65 cm S65T and the V100N in the 80 cm softbox, both in manual mode. Mark one face position and let each flash recycle between readings. Set the flash meter to the camera ISO and a normal-sync shutter speed. Make room light negligible for the flash readings.',
      'With B off, adjust A until the fixed meter reads f/8. With A off, adjust B until it reads f/4. Write down your prediction for both together, then fire both. Record B’s power setting and the joint reading to the precision your meter displays. About f/9 is the target.',
      'Leave A unchanged. Meter B alone again and raise its output until B also reads f/8. Predict the joint reading, then fire both. Check for about f/11. If either result differs substantially, repeat the individual readings at the same mark and confirm both flashes fired and recycled.',
      'Now photograph a sitter with the two fill settings at the same camera exposure. Compare the shadow cheek. Record that visual observation separately from the measured increase at the mark.'
    ],
    success: 'You can predict the combined meter reading from two individual readings, verify it at one mark and describe the separate effect of fill on a portrait.'
  },
  quiz: {
    question: 'At the same mark and dome orientation, A alone reads f/8 and B alone reads f/4. What is the predicted reading with both flashes?',
    options: ['About f/5.6', 'About f/9', 'About f/16'],
    answer: 1,
    explanation: 'The fill supplies one quarter as much light as the key at the meter. The total is 1.25 times the key alone, a gain of about one third of a stop.'
  }
};
