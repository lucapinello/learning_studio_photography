// Page locators follow the 2009 Amherst Media print layout.
export const minimalistBook = {
  id: 'tuck-studio',
  author: 'Kirk Tuck',
  title: 'Minimalist Lighting: Professional Techniques for Studio Photography',
  url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ',
  coverage: 'Amherst Media, 2009. Print ISBN 978-1-58428-250-1. Selected passages and illustrated examples reviewed in the 128-page PDF. Its one-based viewer pages match the printed numbers. Other ebook layouts may differ.',
  topicMap: [
    { topic: "Make space for the camera and sitter", pages: "Printed pp. 13–24 and 116–120", note: "Use the first group for working distances and the later pages for organizing a small room." },
    { topic: "Choose and shape a source", pages: "Printed pp. 25–84", note: "Read for light direction around p. 29, power-source choices around p. 49, modifiers around p. 74 and incident metering around p. 83. The gear examples date to 2009." },
    { topic: "Give the backdrop a job in a portrait", pages: "Printed pp. 85–93 and 109–115", note: "Compare what an extra portrait light adds on p. 88, then inspect the edge of a subject against white on pp. 112–113." },
    { topic: "Plan reflections on a tabletop", pages: "Printed pp. 94–108", note: "Establish the camera angle before placing lights. The physical examples include translucent acrylic and plated food." }
  ],
  readings: [
    {
      id: 'tuck-mixed-color',
      title: 'Check each source against the same neutral target',
      pages: 'Printed pp. 26–27',
      lessonId: 'skin-color-series', lessonIds: ['skin-color-series', 'color-spill'],
      takeaway: 'Tuck’s mixed-light examples show why correcting the face can leave the background tinted when different sources light each area.',
      exercise: 'Adapt the mixed-light check to the two softboxes in this workshop. With the cloth away, photograph the same matte card patch beside the key-lit cheek with the AD300Pro II alone, the V100N alone and both together. Use one reference white balance to compare color separately from brightness. Then try the workshop’s three-frame cloth test with both lights on.',
      fit: 'Adaptable',
      kitNote: 'Use a neutral reference and a triggering method already tested with each flash. The lab cannot measure the color of your units.'
    },
    {
      id: 'tuck-two-seats',
      title: 'Give two seats similar face exposure',
      pages: 'Printed pp. 33–35',
      lessonId: 'two-seat-falloff',
      takeaway: 'Distance changes the exposure difference between nearer and farther subjects in a group.',
      exercise: 'Mark two seats for a family portrait. Put the same gray card at cheek height in each seat, facing the camera. Make a pair with the AD300 and S65T close to the nearer seat. Back the softbox away along the same line, restore the near-card brightness using flash power, and repeat. Which position brings the two cards closer in brightness?',
      fit: 'Adaptable',
      kitNote: 'Use one physical flash, two seat marks and one matte card. Both readings come from the same camera position.'
    },
    {
      id: 'tuck-bounce-surface',
      title: 'Compare a direct flash with wall and ceiling bounce',
      pages: 'Printed and PDF pp. 68–69 · Practical Example, p. 69',
      lessonId: 'bounce-surface',
      takeaway: 'Tuck compares a flash aimed at the subject with the same flash aimed at a nearby white wall. The illuminated patch of wall becomes the source the sitter sees.',
      exercise: 'Make a flash-off reference. From the same camera mark, aim one Speedlight directly at the sitter, then at a neutral side wall, then at a neutral ceiling. Keep camera exposure fixed and adjust only flash power to match a matte patch by the face in the three flash frames. Compare the nose shadow and the shadow under the brows.',
      fit: 'Adaptable',
      kitNote: 'Use the Zf and SB-5000 in a room with suitable bounce surfaces. Record the surface color and each flash setting.'
    },
    {
      id: 'tuck-passive-fill',
      title: 'Turn a white card over to change the shadow cheek',
      pages: 'Printed pp. 68–71',
      lessonId: 'passive-card-fill',
      takeaway: 'A white surface can return key light to the face. A dark panel can intercept light returning from a pale room.',
      exercise: 'With one fixed softbox, make a portrait with the room as it is. Place a white card on the shadow side for frame two. Use a matte black face of the same size in exactly the same position for frame three. Compare the cheek under the far eye across the three frames.',
      fit: 'Adaptable',
      kitNote: 'White board and dark cloth over the same board are enough for the physical comparison.'
    },
    {
      id: 'tuck-second-flash-background',
      title: 'Give the second flash the wall',
      pages: 'Printed pp. 87–88',
      lessonId: 'four-light-separation',
      takeaway: 'A separate wall light can uncover a dark outline while reflecting panels handle face fill.',
      exercise: 'Start with the AD300 key. In the lab leave B and D off and switch the wall light C on. Track the wall directly behind the shadow-side ear and the cheek below it. If the cheek changes more than the wall, isolate C and correct its aim.',
      fit: 'Current kit',
      kitNote: 'Use the SB-5000 as the wall source with an established trigger. In the four-light reference C targets the background.'
    },
    {
      id: 'tuck-pose-rehearsal',
      title: 'Rehearse the portrait from the sitter’s mark',
      pages: 'Printed pp. 90–92',
      lessonId: 'posing-and-light',
      takeaway: 'A self-timer test and a demonstrated pose can settle technical and communication problems before the session.',
      exercise: 'Sit on the subject’s mark and make a self-timer frame with one key. Note where the nose shadow falls. When the sitter arrives, demonstrate one small head turn and ask which direction feels comfortable. Compare the shadow before moving the stand.',
      fit: 'Current kit',
      kitNote: 'Use the Zf self-timer or a helper for the rehearsal. Judge expression with the person.'
    },
    {
      id: 'tuck-edge-reflections',
      title: 'Find the source in a glossy curve',
      pages: 'Printed pp. 105–107',
      lessonId: 'portrait-prop-reflection',
      takeaway: 'A shiny curved object reveals lit surfaces outside the camera frame. Their reflections can define its edges.',
      exercise: 'Before the sitter arrives, place a glossy mug on the seat as a stand-in. Lock the camera and key. Move a white strip beside the mug until a narrow highlight follows its edge, then withdraw the strip. Check where that highlight goes on the real object.',
      fit: 'Adaptable',
      kitNote: 'This tabletop drill uses a glossy household object and white card. Inspect the physical reflection from the taking position.'
    },
    {
      id: 'tuck-white-backdrop',
      title: 'Keep a hair edge against white',
      pages: 'Printed pp. 112–113',
      lessonId: 'high-key',
      takeaway: 'A bright backdrop can send light back around the subject and reduce contrast at the outline.',
      exercise: 'Fix the key and the sitter’s position. Make a short series at increasing wall-light outputs. Compare the same strand of dark hair and the same small patch of white behind it on every frame. Choose the lowest setting that gives the background you want.',
      fit: 'Current kit',
      kitNote: 'Use the Zf files to assess hair texture, clipping and flare. The lab preview compresses highlights.'
    }
  ]
};
