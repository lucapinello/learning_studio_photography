export const lightGuideBook = {
  id: 'jade-light-guide',
  author: 'Lara Jade',
  title: 'The Light Guide',
  url: 'https://www.larajadeeducation.com/pdf-guides/light-guide',
  coverage: 'The author identifies this as her studio handbook. Locators refer to the visible page numbers in the supplied Scribd preview. Selected text was accessible through guide p. 45, with gaps. The individual setups in the later diagram collection were outside the reviewed material.',
  topicMap: [
    { topic: "Translate a brief into a lighting choice", pages: "Guide pp. 7–9 and 22", note: "Read for how an intended mood changes the first setup, then use the prelighting passage to plan a test before the sitter arrives." },
    { topic: "Read source size, fill and aim", pages: "Guide pp. 15–16 and 29", note: "The visible passages discuss the source as the subject sees it, what fill contributes, and how angling a modifier changes its effect." },
    { topic: "Approach a lighting diagram", pages: "Guide p. 45", note: "The visible introduction gives a way to question a setup before trying it. The assignments here cover that introduction; the individual diagrams that follow were outside the preview review." }
  ],
  readings: [
    {id:'mood-criteria',title:'Give a mood brief a visible test',pages:'Guide pp. 7–9',lessonId:'mood-brief',fit:'Current kit',
      takeaway:'Start with the intended impression and decide how you will recognize it in a photograph.',
      exercise:'Write down two details that must remain readable. Make a comparison pair, hide the settings and choose the frame that delivers both details.',
      kitNote:'Keep the AD300Pro II and S65T fixed. Use the V100 only if the second criterion needs more light.'},
    {id:'source-at-face',title:'Compare the softbox as seen by the sitter',pages:'Guide p. 15',lessonId:'softbox-distance-study',fit:'Current kit',
      takeaway:'The size of the source as seen from the subject helps explain the width of a shadow edge.',
      exercise:'Match cheek brightness at the two marked distances. Point to the transition below the nose before looking at the backdrop.',
      kitNote:'Use one 65 cm octabox for both frames.'},
    {id:'fill-contribution',title:'Identify what the second source contributes',pages:'Guide pp. 16–18',lessonId:'two-light-fill',fit:'Current kit',
      takeaway:'Identify light roles by comparing their effects on the subject.',
      exercise:'Label an A-only, B-only and combined frame. Which source sets the nose-shadow direction, and which makes its dark side easier to read?',
      kitNote:'Use the two softboxes. Camera position and exposure should agree across the three frames.'},
    {id:'prelight',title:'Rehearse before the sitting',pages:'Guide p. 22',lessonId:'creative-capstone',fit:'Current kit',
      takeaway:'A stand-in lets the photographer evaluate the light before the subject arrives.',
      exercise:'Give yourself two test frames with a stand-in. Record the problem after the first and the single adjustment you made for the second.',
      kitNote:'Start with the AD300Pro II. Record any additional flash by group so you can repeat the setup.'},
    {id:'modifier-aim',title:'Distinguish rotating the softbox from moving its stand',pages:'Guide p. 29',lessonId:'feathering',lessonIds:['feathering','bounce-surface'],fit:'Current kit',
      takeaway:'Aiming a directional modifier across a subject changes which part of the beam reaches it.',
      exercise:'Mark the stand feet. Rotate the softbox away in small steps while comparing the two cheeks and the backdrop.',
      kitNote:'The S65T works for the rotation test. Start without the grid, then repeat with the grid as a separate trial. The same page also discusses using a wall or ceiling to return light to the sitter. Follow the bounce study to try that in your room.'},
    {id:'read-plan',title:'Read a diagram as a set of jobs',pages:'Guide p. 45',lessonId:'rebuild-key-from-two-views',fit:'Current kit',
      takeaway:'Read the purpose of each source before trying to reproduce the arrangement.',
      exercise:'Sketch your own reference setup from above. Hand the sketch to a partner and compare the resulting nose shadow. Add the missing height and aim information for a second attempt.',
      kitNote:'One light and a marked chair are enough to find out what your sketch left unspecified.'}
  ]
};
