import { editions } from './book-citations.js?v=0.9.1';
export const lightGuideBook = {
  ...editions.jade,
  coverage: 'Lara Jade Education. Page numbers refer to selected preview passages through guide p. 45, with gaps. These studies exclude the later collection of lighting diagrams.',
  topicMap: [
    { topic: "Translate a brief into a lighting choice", pages: "Guide pp. 7–9 and 22", note: "Read for how an intended mood changes the first setup, then use the prelighting passage to plan a test before the sitter arrives." },
    { topic: "Read source size, fill and aim", pages: "Guide pp. 15–16 and 29", note: "The visible passages discuss the source as the subject sees it, what fill contributes, and how angling a modifier changes its effect." },
    { topic: "Balance two sides of a face", pages: "Guide p. 18 · Symmetry", note: "Jade considers two sources with equal roles. Compare their separate contributions before deciding how evenly to light the cheeks." },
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
    {id:'symmetry-cheeks',title:'Give each light one cheek to illuminate',pages:'Guide p. 18 · Symmetry',lessonId:'balance-both-cheeks',fit:'Current kit',
      takeaway:'Jade describes lighting both sides of a subject evenly as a reason to give two sources equal roles.',
      exercise:'With two softboxes on opposite sides, compare the lit cheek from each source alone. Make two combined portraits with different right-side output. Choose one after checking the nose shadows and both eye sockets.',
      kitNote:'The 65 cm and 80 cm softboxes can make this test. Adjust manual power by the cheek photographs. The angles and lab settings are a workshop adaptation of the text on p. 18.'},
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
