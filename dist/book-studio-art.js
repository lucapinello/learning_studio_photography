const publisherUrl = 'https://www.crowood.com/book/studio-photography-and-lighting/';

export const studioArtBook = {
  id: 'hough-studio-art',
  author: 'Christian Hough',
  title: 'Studio Photography and Lighting: Art and Techniques',
  url: publisherUrl,
  coverage: 'The Crowood Press, 2013 ebook, ISBN 9781847975638. Selected readings from all six chapters. The supplied PDF has 300 viewer pages and no running print folios. Use the chapter and figure in another edition. The publisher link opens the title listing.',
  topicMap: [
    { topic: "Choose a source and modifier", pages: "PDF pp. 11–75 · ch. 1", note: "Use the modifier examples on pp. 69–74 to distinguish a narrow beam from a small light source." },
    { topic: "Build the face before adding lights", pages: "PDF pp. 76–183 · chs. 2–3", note: "Start with the facial shadow patterns on p. 76. From p. 133, look for what a third source contributes to the subject or background." },
    { topic: "Read the shadow edge from a softbox", pages: "PDF viewer pp. 171–174 · ch. 3, fig. 3.10", note: "Look at the portrait on p. 171, then find Hough’s reason for removing the front diffuser on p. 173. The exercise uses one light to test that choice." },
    { topic: "Separate a figure from its background", pages: "PDF pp. 184–208 · ch. 4", note: "These figure studies include artistic nudity. The lighting decisions around pp. 198–203 also apply to a clothed sitter against a bright or graduated wall." },
    { topic: "Control the reflection seen from the camera", pages: "PDF pp. 209–259 · ch. 5", note: "The product examples show why a change in camera angle, background or modifier can change the shape reflected in a surface." },
    { topic: "Keep the result consistent across a series", pages: "PDF pp. 260–283 · ch. 6", note: "The RAW examples separate capture choices from later changes to exposure, highlights and skin color. Compare the original frames before adjusting a series." }
  ],
  readings: [
    {
      id: 'hough-softbox-grid', title: 'Separate beam coverage from shadow softness',
      pages: 'PDF viewer pp. 69–71 · chapter 1, figs. 1.46–1.48', lessonId: 'narrow-beams',
      takeaway: 'A fabric grid can narrow the area illuminated by a softbox while the diffuser still acts as a broad source for a subject inside its beam.',
      exercise: 'Set a person or stand-in beside a wall. Compare grid off and on at matched cheek brightness. Judge the patch on the wall separately from the edge of the nose shadow.',
      fit: 'Current kit', kitNote: 'Use the S65T and its fitted grid with the AD300. Check the fit before positioning the light.'
    },
    {
      id: 'hough-fill-direction', title: 'Find the light making a second shadow',
      pages: 'PDF viewer pp. 104–108 · chapter 2, fig. 2.12', lessonId: 'fill-shadow-direction',
      takeaway: 'A small fill far from the lens axis can cast its own visible shadow. Moving it toward the viewing direction can hide much of that shadow behind the feature casting it.',
      exercise: 'Look for one nose-shadow edge from each flash. Switch B off to identify its edge, then restore B and move it around the sitter toward the lens axis at fixed distance.',
      fit: 'Current kit', kitNote: 'Use the AD300 as the key and the V100 as B. Set both to manual in the studio.'
    },
    {
      id: 'hough-movement-zone', title: 'Light the place a gesture will finish',
      pages: 'PDF viewer pp. 128–130 · chapter 2, fig. 2.18', lessonId: 'movement-endpoint',
      takeaway: 'Hough rehearsed a seated model’s head movement to find where her face would finish in the light. He also discusses focus when a sitter moves toward the camera.',
      exercise: 'Adapt the rehearsal to one sideways step. With the sitter facing the camera, photograph one held finish and three arrivals from a mark 30 cm to camera right at the same depth. Keep the key fixed. Compare the eye on image left and the lit cheek beneath it in all four photographs.',
      fit: 'Current kit', kitNote: 'Use one softbox for the workshop exercise. Hough’s photograph used a large silver umbrella and a separate background light. Test focus and motion with the camera.'
    },
    {
      id: 'hough-rim-flare', title: 'Shade the lens while keeping the rim on the shoulder',
      pages: 'PDF viewer pp. 134–137 and 163–166 · chapter 3, figs. 3.1 and 3.8', lessonId: 'rim-flare-test',
      takeaway: 'Read the troubleshooting text on p. 137 for flare from a hair or rim light, then p. 166 for using flags to keep stray light from reaching the camera.',
      exercise: 'Photograph the shoulder with the rim off, then on. Leave it on for two more frames. In the first, use a matte black card beside the lens to shield it from the rim source. In the second, remove the card. Check the same dark patch for haze and the shoulder for its bright edge.',
      fit: 'Adaptable', kitNote: 'Use your key and one rear accent. Keep the card outside the picture and clear of the light falling on the shoulder. Check flare in the camera files.'
    },
    {
      id: 'hough-colour-ground', title: 'Choose the wall tone under a gel',
      pages: 'PDF viewer pp. 138–141 · chapter 3, fig. 3.2', lessonId: 'color-spill',
      takeaway: 'The tone of the receiving background affects the appearance of a gelled light.',
      exercise: 'Place light and dark neutral paper side by side against the wall. With a single gel on B, compare the two colors at one exposure. Then add the neutral key and check which sample changes most.',
      fit: 'Adaptable', kitNote: 'Use the gel holder on the V100. Two neutral paper samples provide a low-cost comparison.'
    },
    {
      id: 'hough-front-diffuser', title: 'Test what the front diffusion panel changes',
      pages: 'PDF viewer pp. 171–174 · chapter 3, fig. 3.10 · front panel p. 173', lessonId: 'front-diffuser-test',
      takeaway: 'Figure 3.10 shows one finished portrait. In the setup on pp. 172–174, Hough describes using a medium softbox with its front diffuser removed to give the shadows more definition.',
      exercise: 'Photograph a sitter with both panels fitted. Remove only the front panel and adjust flash output until the same cheek patch matches the first frame. Photograph the result and compare the edge below the nose. Refit the front panel and restore the original output for a third frame.',
      fit: 'Current kit', kitNote: 'Godox’s English lighting catalogue, 40th edition, shows the S65T’s removable inner and front diffusers on printed pp. 169–170 (PDF viewer p. 86). Leave the inner panel fitted and the grid off for this original one-light exercise.'
    },
    {
      id: 'hough-shadow-edge-distance', title: 'Use distance to control a plain card’s shadow edge',
      pages: 'PDF viewer pp. 189–192 · chapter 4, One Light Setup 2 · fig. 4.2 on p. 190, focusing optics on p. 191',
      lessonId: 'background-shadow-edge',
      takeaway: 'Hough projects a patterned insert through a focused spotlight. On p. 191 he explains why placing a cutout in front of a standard reflector gives a different result.',
      exercise: 'For this workshop variation, keep your background flash fixed. Compare one portrait without a card with two using the same straight edge, 12 cm and 45 cm from the wall. Align the edge midpoint and judge its width beside the same shoulder.',
      fit: 'Adaptable', kitNote: 'Use a face softbox, a manual background flash, and an opaque card on a separate support. Hough’s pictured patterned projection uses a focusing spotlight.'
    },
    {
      id: 'hough-separate-meter-readings', title: 'Turn two individual readings into a prediction',
      pages: 'PDF viewer pp. 198–199 · chapter 4, fig. 4.4', lessonId: 'combined-flash-reading',
      takeaway: 'Hough meters key and fill individually in a three-light setup and adjusts the fill after judging the result.',
      exercise: 'Use two softboxes at a fixed meter position. Record A and B separately. Predict their combined reading, then check it by firing both.',
      fit: 'Extra equipment', kitNote: 'Use a flash meter for the f-number comparison. The lesson also includes a linear RAW alternative with a matte neutral target.'
    },
    {
      id: 'hough-opposing-gradients', title: 'Separate the shoulders with a background gradient',
      pages: 'PDF viewer pp. 200–203 · chapter 4, fig. 4.5', lessonId: 'four-light-separation',
      takeaway: 'A dark part of a figure can separate against a lighter part of the wall without outlining the entire subject with a rim light.',
      exercise: 'Photograph a sitter wearing a dark shirt on gray. Keep the face light fixed. Aim the background patch below one shoulder, then higher behind the head. Compare where the outline becomes readable.',
      fit: 'Current kit', kitNote: 'Use the AD300 key and a second flash aimed only at the wall. A clothed portrait works for this exercise.'
    },
    {
      id: 'hough-glossy-surfaces', title: 'Trace the modifier in a glossy surface',
      pages: 'PDF viewer pp. 239–242 · chapter 5, fig. 5.14', lessonId: 'portrait-prop-reflection',
      takeaway: 'A curved, shiny object can show the outline of its light source as a reflection.',
      exercise: 'Set a metal flask on a table. From the same camera position, rotate the softbox and watch the bright reflected stripe. Compare with the diffuse shadow on a matte card beside the flask.',
      fit: 'Adaptable', kitNote: 'One softbox and a reflective household object are enough. Inspect the reflection in-camera.'
    },
    {
      id: 'hough-neutral-reference', title: 'Keep skin color consistent across a series',
      pages: 'PDF viewer pp. 261–265 · chapter 6, figs. 6.1–6.4', lessonId: 'skin-color-series', lessonIds: ['skin-color-series', 'exposure-control'],
      takeaway: 'Hough explains how Auto white balance can vary across a series and how one photographed neutral card supplies a repeatable RAW setting.',
      exercise: 'Use the workshop’s cloth test to practice Hough’s reference method. Leave both flashes on. Record the cloth away, beside the shadow cheek outside the frame, then away again. Sample the matte card in the first frame and apply its white balance to all three. Compare the same patch and both cheeks. To explore Auto separately, try it on copies of the files.',
      fit: 'Adaptable', kitNote: 'Use a neutral white-balance target, the Nikon’s RAW capture and your usual RAW converter.'
    }
  ]
};
