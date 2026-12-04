import { fickEarlyReadings } from './fick-early-studies.js?v=0.7.58';
import { fickMiddleReadings } from './fick-middle-studies.js?v=0.7.43';
import { fickLateReadings } from './fick-late-studies.js?v=0.7.41';

// Original reading prompts for selected pages of John Fick's 2012 book.
export const decodedBook = {
  id: 'fick-decoded',
  author: 'John Fick',
  title: 'Lighting for Studio Photography DECODED',
  url: 'https://www.johnfickphotography.com/studio-lighting-decoded',
  copyUrl: 'https://zaktiller.wordpress.com/wp-content/uploads/2014/06/ebookstudiolighting_secured.pdf',
  guidedStudyIds: [...fickEarlyReadings, ...fickMiddleReadings, ...fickLateReadings].map(reading => reading.lessonId),
  coverage: 'Selected text, diagrams and paired portraits checked in the 136-page 2012 Juicekitchen publication. The cover counts as PDF page 1. Printed page numbers are one lower. The supplied PDF opens at the cited plate for each guided study.',
  topicMap: [
    { topic: "Build a repeatable test portrait", pages: "Printed pp. 7–26 · PDF pp. 8–27", note: "Read how the camera, meter and diagram symbols fit together, then use a facial shadow to assess the setup." },
    { topic: "Infer a setup from the face", pages: "Printed pp. 29–52 · PDF pp. 30–53", note: "These pages alternate headshots and labeled plans. Cover the plan and use the nose shadow, hairline or backdrop to predict the lights." },
    { topic: "Choose which lighting jobs to keep", pages: "Printed pp. 55–118 · PDF pp. 56–119", note: "This part is mainly editorial photographs and diagrams. Try the one-light study on pp. 55–56 before comparing the two-flash plan on p. 70 or the beauty setup on pp. 117–118." },
    { topic: "Turn a commission into a test shot", pages: "Printed pp. 121–132 · PDF pp. 122–133", note: "Compare the planning notes and finished photographs. Write a different brief and decide what the first frame must demonstrate." }
  ],
  readings: [
    {
      id: 'fick-isolate-meter', title: 'Verify which flashes the meter saw', pages: 'Printed pp. 13–14 · PDF pp. 14–15',
      lessonId: 'combined-flash-reading', fit: 'Extra equipment',
      takeaway: 'Fick’s four-light example takes separate key and fill readings. Later readings involve optical triggering, so the diagram also identifies which heads fire together.',
      exercise: 'Turn off every unused head. Take two solo readings at the same mark, then fire the active pair. If the result surprises you, check each firing group before changing output.',
      kitNote: 'Use the AD300Pro II and V100N with their established manual triggering arrangement and a flash meter. Leave the other two flashes off.'
    },
    {
      id: 'fick-two-views', title: 'Read one stand from two views', pages: 'Printed pp. 15–16 · PDF pp. 16–17',
      lessonId: 'rebuild-key-from-two-views', fit: 'Current kit',
      takeaway: 'The overhead diagram locates a source around the sitter. Fick’s perspective view adds information about elevation and aim.',
      exercise: 'Rebuild a single key from your own diagram and identify the first facial shadow to betray an incorrect height.',
      kitNote: 'Use A and the S65T. Record the centre of the box relative to your sitter’s eyes.'
    },
    fickEarlyReadings[0],
    {
      id: 'fick-card-surfaces', title: 'Compare white and black beside one key', pages: 'Printed p. 26 · PDF p. 27',
      lessonId: 'passive-card-fill', fit: 'Adaptable',
      takeaway: 'Two portraits show how changing the surface beside the sitter affects the cheek opposite the softbox.',
      exercise: 'Place equal-size white and matte black cards at the same mark, photographing a no-card reference first. Compare the shadow cheek.',
      kitNote: 'Use the AD300Pro II and one softbox with real cards. The lab has no movable reflector.'
    },
    fickEarlyReadings[1],
    {
      id: 'fick-one-pool', title: 'Read a small pool of light', pages: 'Printed pp. 55–56 · PDF pp. 56–57',
      lessonId: 'narrow-beams', fit: 'Current kit',
      takeaway: 'The seated portrait and its single-snoot diagram show how a narrow lit area can isolate a face and leave a visible wall shadow.',
      exercise: 'Aim a narrow beam at one cheek, then move its aim toward the jacket. Mark where the pool ends in each frame.',
      kitNote: 'Try the AD300Pro II with the SN-04 via AD-AS, or the V100N with the AK-R1 snoot. Test each spot on the wall before bringing in the sitter.'
    },
    {
      id: 'fick-cast-shadow', title: 'Choose where the cast shadow appears in the frame',
      pages: 'Printed pp. 61–62 · PDF pp. 62–63', lessonId: 'place-cast-shadow', fit: 'Adaptable',
      takeaway: 'On p. 61, a dark shadow follows the bent elbow against a bright circular field. The facing plan places one spotlight head on the camera axis.',
      exercise: 'Use a plain wall for this variation. Keep the sitter and a small flash on fixed marks. Make two frames from different angles on the same camera-to-sitter arc. In which frame does the head largely hide its shadow? Compare the wall visible inside the bent elbow too.',
      kitNote: 'One bare flash on a stand casts the shadow. The two camera marks are an original workshop exercise. The source photograph’s sharply outlined circle requires a suitable optical spotlight.'
    },
    fickMiddleReadings[0],
    {
      id: 'fick-crosslight', title: 'Trace two directions on a boxer', pages: 'Printed pp. 69–70 · PDF pp. 70–71',
      lessonId: 'face-body-contours', fit: 'Adaptable',
      takeaway: 'A side softbox and a second flash across the figure reveal different planes of the boxer’s arms and torso.',
      exercise: 'Pose a sitter with one bent arm. Compare the key-only, rim-only and combined frames at the elbow and shoulder.',
      kitNote: 'Try the AD300Pro II in the S65T and a V100N behind the opposite shoulder. Keep the camera position fixed.'
    },
    {
      id: 'fick-cover-portrait', title: 'Separate curl, cheek and backdrop', pages: 'Printed pp. 79–80 · PDF pp. 80–81',
      lessonId: 'third-light', fit: 'Adaptable',
      takeaway: 'The cover portrait separates dark curls from a dark wall with two softboxes, a background snoot and a white reflector.',
      exercise: 'Read the bright curls, the cheek and the wall as three separate landmarks. Predict which changes when each active source is removed.',
      kitNote: 'Use the S65T and Lapgood on separate mounts. With the AD300Pro II in a box, use the AK-R1 snoot on an adapted speedlight for the wall. Use a physical white card to test passive fill.'
    },
    fickMiddleReadings[1],
    {
      id: 'fick-prop-and-sitter', title: 'Give a prop its own light', pages: 'Printed pp. 93–94 · PDF pp. 94–95',
      lessonId: 'four-light-separation', fit: 'Adaptable',
      takeaway: 'A portrait with a gramophone pairs four lights with two distinct subjects competing for attention in the frame.',
      exercise: 'Place a textured object beside a sitter. Adjust a separate narrow light until the object is legible while the face stays dominant.',
      kitNote: 'Use a real object and compare on the camera. The studio plan contains a single model.'
    },
    {
      id: 'fick-five-to-four', title: 'Budget two flashes for the backdrop', pages: 'Printed pp. 107–108 · PDF pp. 108–109',
      lessonId: 'high-key', fit: 'Extra equipment',
      takeaway: 'The white-background fashion example gives two of its five flashes to the wall. The other three serve the sitter.',
      exercise: 'Design a four-flash variation. Keep both wall lights and decide which subject-light role could be dropped or filled by a white card.',
      kitNote: 'The original uses a fifth flash and two background umbrellas. Test your own backdrop coverage at its centre and edges.'
    },
    {
      id: 'fick-mobile-brief', title: 'Choose one light for a location brief', pages: 'Printed pp. 127–128 · PDF pp. 128–129',
      lessonId: 'creative-capstone', fit: 'Current kit',
      takeaway: 'A daytime street-fashion assignment uses one portable softened flash to move quickly between textured surroundings.',
      exercise: 'Choose two nearby backgrounds. Keep one flash and record the placement and exposure that preserve your intended face-to-background balance at each.',
      kitNote: 'Take the battery-powered AD300Pro II and S65T. Daylight and the actual surroundings belong in the camera test.'
    },
    ...fickLateReadings
  ]
};
