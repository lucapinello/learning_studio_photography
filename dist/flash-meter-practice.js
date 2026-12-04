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
    { label: 'John Fick, Lighting for Studio Photography DECODED · printed pp. 13–14', url: 'https://www.johnfickphotography.com/studio-lighting-decoded' },
    { label: 'Sekonic L-758 Series Operating Manual · printed pp. 21 and 44, PDF viewer pp. 27 and 50', url: 'https://sekonic.com/content/Files/manual/L-758/l-758_operating_manual_en.pdf#page=27' }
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
      heading: 'Read the ratio in both directions',
      text: 'Using f/8 for A and f/4 for B gives 4:1 for A alone compared with B alone. Both together compared with B alone give 5:1 at this same mark. Swap the two solo readings in the checker. A to B becomes 1:4 and the joint aperture stays the same. These numbers describe a single position. In lesson 30 you will move the meter and leave both flashes on.'
    },
    {
      heading: 'Read tenths of a stop on the meter',
      text: 'Check how your meter displays aperture. On a Sekonic L-758 set to show tenths, a small 3 beside f/8 adds 0.3 stop. That reading corresponds to about f/8.88. Enter 8.9 in a decimal f-number field. For the f/8 and f/4 pair, the calculated f/8.94 can appear as f/8 plus 0.3 stop. On a whole-stop display the nominal f/11 label represents about f/11.31. Entering 11 can therefore give a small rounding difference. Record the reading as displayed.',
      illustration: {
        src: './assets/lessons/meter-stop-tenths.svg', width: 360, height: 226,
        alt: 'A large f/8 and a smaller 3 represent f/8 plus three tenths of a stop, equivalent to about f/8.88. Enter 8.9 as a decimal f-number.',
        caption: 'The large digits give the base aperture. The small digit counts tenths of a stop when that display option is active.'
      }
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
      'Use the AD300Pro II in the 65 cm S65T and the V100N in the Lapgood 80 cm softbox on a Bowens speedlight bracket, both in manual mode. Mark one face position and let each flash recycle between readings. Set the meter to single-flash measurement at the camera ISO and a normal-sync shutter speed. Make room light negligible for the flash readings.',
      'With B off, adjust A until the fixed meter reads f/8. With A off, adjust B until it reads f/4. Write your prediction before the joint reading. Enable both flashes, wait for them to recycle and fire them together once. Record B’s power setting and the measured aperture as displayed.',
      'Leave A unchanged. Meter B alone again and raise its output until B also reads f/8. Write your prediction, then fire both once together and record the joint reading. If a difference persists on a repeat, check the dome position, ambient light and whether both flashes recycled and fired.',
      'Now photograph a sitter with the two fill settings at the same camera exposure. Compare the shadow cheek. Record that visual observation separately from the measured increase at the mark.'
    ],
    fieldRecord: {
      caption: 'Incident readings at one face mark. Write your prediction before firing both flashes together.',
      columns: ['Fill setting', 'A alone (f/)', 'B alone (f/)', 'Your prediction (f/)', 'Both measured (f/)'],
      rows: [['Weaker fill', '', '', '', ''], ['Equal fill', '', '', '', '']]
    },
    success: 'You can predict the combined meter reading from two individual readings, verify it at one mark and describe the separate effect of fill on a portrait.'
  },
  quiz: {
    question: 'At the same mark and dome orientation, A alone reads f/8 and B alone reads f/4. What is the predicted reading with both flashes?',
    options: ['About f/5.6', 'About f/9', 'About f/16'],
    answer: 1,
    explanation: 'The fill supplies one quarter as much light as the key at the meter. The total is 1.25 times the key alone, a gain of about one third of a stop.'
  }
};
