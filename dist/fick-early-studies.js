import { citeBook } from './book-citations.js?v=0.9.1';

export const fickEarlyStudies = [{
  id: 'fill-the-umbrella', title: 'How much of the umbrella is working?',
  eyebrow: 'One-flash field study', duration: '15 min', lightCount: 1,
  summary: 'Look at a shoot-through umbrella from the sitter’s mark. Measure how much fabric lights up when you slide the flash, then check the nose shadow in a portrait.',
  presetId: 'single-light', labFocus: 'A', labShortcut: 'size', labView: 'detail', labForm: 'masculine', labPose: 'neutral',
  fieldPhotos: {
    groups: [{
      id: 'canopy', heading: 'Compare the canopy photographs',
      slots: ['Canopy · 20 cm', 'Canopy · 40 cm'], clearLabel: 'Clear canopy photographs',
      prompt: 'Use the two unclipped photographs made from the sitter’s eye mark. Measure each gap from the flash face to the centre of the fabric. Keep flash power, flash zoom, camera exposure and processing fixed. Follow the same rib from center to rim in each file. Estimate the fraction within one stop of each frame’s centre brightness.'
    }, {
      id: 'portrait', heading: 'Compare the portraits',
      slots: ['Portrait · 20 cm', 'Portrait · 40 cm'], clearLabel: 'Clear portrait photographs',
      prompt: 'Use the two portraits made from the camera mark. With the pose and camera exposure fixed, match the lit cheek by adjusting flash power as needed. Compare the same nose-shadow edge. A similar edge in both files is a result worth recording.'
    }]
  },
  labPreparation: 'Compare the shadow from two softbox diameters in the lab. Use a real shoot-through umbrella to test flash-to-fabric spacing.',
  references: [citeBook('fick', 'printed p. 23')],
  relatedLessonIds: ['first-observation', 'feathering'],
  studyBrief: {
    lookFor: 'Find the boundary between bright and dim fabric. In the portraits, compare the transition from lit skin to shadow beside the nose.',
    change: 'In the studio compare two softbox sizes as a stand-in for the lit area. In the room, slide the flash along the umbrella shaft from 20 to 40 cm behind the centre of the fabric. Photograph the canopy from the sitter’s mark each time.',
    keepFixed: 'Keep the canopy, sitter and camera marks, flash direction, manual zoom and output fixed for the coverage test.'
  },
  comparison: {
    title: 'Follow the beam out to the fabric',
    caption: 'Original side views of one 90 cm canopy, with the flash pointing at its centre. The drawings use an ideal 60° beam. Real heads fade toward the edge and translucent fabric scatters some light. Use the bright footprint in your own photograph.',
    images: [
      { src: './assets/lessons/fick-umbrella-near.svg', label: '20 cm from flash to fabric centre', alt: 'A fixed-angle cone from the nearer flash meets a small central patch of the canopy, about 22 cm across in this drawing.', width: 360, height: 248 },
      { src: './assets/lessons/fick-umbrella-far.svg', label: '40 cm from flash to fabric centre', alt: 'The flash is farther back on the same axis. Its cone meets a wider patch of the same canopy, about 42 cm across in this drawing.', width: 360, height: 248 }
    ]
  },
  sections: [
    { heading: 'Read the fabric from the sitter’s mark', text: 'Imagine drawing a circle around the bright part of the fabric in each test frame. Which circle looks larger from the sitter’s mark? A large umbrella can still act like a small source if only its centre glows. A wider bright area at the same distance can soften a shadow edge. A patch of light on the wall beside the umbrella is spill and adds no area to the glowing fabric itself.' },
    { heading: 'Rehearse the portrait observation', text: 'Open the lab on the male model. In Lights, A starts with the 65 cm S65T softbox. Change Softbox diameter to 80 cm · Lapgood and compare the nose-shadow edge at the same exposure. Both modeled boxes emit across their faces. To find out how much of a particular umbrella your flash actually fills, do the fabric test below.' }
  ],
  exercise: {
    title: 'Photograph the fabric, then photograph the sitter',
    steps: [
      'Add a translucent shoot-through umbrella and a compatible bracket to your kit. Set a manual speedlight on the concave side, pointing along the shaft. Mark the canopy and the sitter at a comfortable portrait distance. Keep the canopy pointed at the face and lock the flash zoom.',
      'With the sitter out of the frame, photograph the canopy from their eye mark. Start with the flash face 20 cm from the fabric centre. Set the camera exposure so the bright centre keeps detail. Keep that exposure and flash power for a second fabric photograph at 40 cm. Keep the canopy on its original mark as you reposition the flash.',
      'Use the fixed exposures to compare centre brightness. To judge spread, follow the same rib in each image and estimate the fraction within one stop of its own centre. For a visual estimate, match the centres on copies and keep the originals unchanged. Record any spill beyond the rim. If both frames look solid white, reduce camera exposure and repeat both.',
      'Return the sitter and portrait camera to their marks. Make portraits at both spacings with unchanged camera exposure, matching the lit cheek by adjusting flash output between frames if necessary. Record that adjustment. Compare the width of the nose-shadow transition. If the two portraits look alike, keep that result alongside the canopy photographs.'
    ],
    fieldRecord: {
      caption: 'Shoot-through umbrella · flash face to fabric centre',
      columns: ['Camera file', 'Manual flash power', 'Lit fraction of rib / rim spill', 'Nose-shadow edge at matched cheek brightness'],
      rows: [
        ['Canopy · 20 cm', '', '', '—'], ['Canopy · 40 cm', '', '', '—'],
        ['Portrait · 20 cm', '', '—', ''], ['Portrait · 40 cm', '', '—', '']
      ]
    },
    success: 'You can show which spacing filled more of your fabric and whether that change made a visible difference to the portrait at matched cheek brightness.'
  },
  quiz: {
    question: 'Both portraits look similar. Which pair of frames tells you whether the flash filled more of the umbrella?',
    options: ['Unclipped canopy views at fixed exposure from the sitter’s mark.', 'Two portraits at matched cheek brightness from the camera mark.', 'Two canopy views with different flash zoom settings.'],
    answer: 0, explanation: 'With the same camera settings and flash power, you can compare the extent of the bright patch across the actual canopy before judging its effect on the face.'
  }
}, {
  id: 'read-both-sides-of-an-edge', title: 'Light the wall or light the hair?',
  eyebrow: 'Three-light separation study', duration: '10 min', lightCount: 3,
  summary: 'Trace the outline of a head. Use the same rear flash to brighten the wall just outside the hair or to put a highlight just inside it.',
  presetId: 'three-light', labFocus: 'D', labShortcut: 'without', labView: 'portrait', labForm: 'feminine', labPose: 'neutral',
  labRoom: { backdropY: 1.8 }, labBackground: 0.12,
  labLights: [{ id: 'D', role: 'Separation', x: .60, y: .30, z: 1.55, target: [0, 1.8, 1.25], beam: 32, ev: 0.5 }],
  references: [citeBook('fick', 'printed pp. 43–46')],
  relatedLessonIds: ['third-light', 'rim-flare-test'],
  studyBrief: {
    lookFor: 'Start where the image-right hairline meets the wall above the ear. Follow that boundary up toward the crown. Which side gets brighter?',
    change: 'In Lights, switch D’s Aim at from Backdrop to Hair / crown. Choose Without D at each aim to identify what D added, then return to Full setup.',
    keepFixed: 'Leave D on the same stand mark at +0.5 EV with a 32° snoot. Keep the key, fill, camera, wall distance and head position fixed.'
  },
  comparison: {
    title: 'Which side of the outline is brighter?',
    caption: 'Two registered crops of the female workshop model with Chestnut hair. Backdrop aim reveals the wall around the dark crown. Hair / crown aim darkens the wall and lights the hair, temple and edge of the nose. Switch to D only to see the spill.',
    images: [
      { src: './assets/lessons/fick-edge-wall.webp', label: 'D aimed at Backdrop', alt: 'Dark hair lies against a round patch of brighter wall that extends outside the crown and both sides of the head.', width: 400, height: 500 },
      { src: './assets/lessons/fick-edge-hair.webp', label: 'D aimed at Hair / crown', alt: 'The wall patch disappears. Light follows the hair above the image-right ear and reaches onto the forehead and temple.', width: 400, height: 500 }
    ]
  },
  sections: [
    { heading: 'Read a contour in two places', text: 'Look a little outside the hairline, then a little inside it. Bright wall behind dark hair creates separation even when the hair stays dark. Illuminating the hair itself puts the accent on the sitter and can leave the wall subdued. Check the ear and cheek as well. A highlight there tells you the beam has reached beyond the intended hair.' },
    { heading: 'Check your guess by switching off D', text: 'Park the rear stand on camera right. Aim D at the wall and alternate between the full setup and the frame without D. Watch one spot just beyond the crown. Now aim D at the hair and repeat the comparison at the same spot. If the bright area follows the strands as the sitter turns slightly, you have another clue about which surface caught the light.' }
  ],
  exercise: {
    title: 'Give one rear flash two different jobs',
    steps: [
      'Open the lab. In Hair & tone, choose Hair on and Chestnut to match the pictures. D is selected and starts aimed at Backdrop. A and B light the face. Look just outside the image-right temple, then select Without D below the portrait. Return to Full setup and identify the patch that comes back.',
      'Under Lights, change D’s Aim at to Hair / crown. Leave Direction around subject, output and beam spread alone. Compare Full setup with Without D again. Choose D only. Follow the highlight above the image-right ear onto the temple. Check the edge of the nose too. Return to Full setup. Compare the tighter crown accent in lesson 32 after finishing this pair.',
      'Switch Aim at back to Backdrop. Pick the version you would use for dark hair against this wall and put the reason in your notebook. For a second sitter, change to the male model and repeat both aims at the same settings.',
      'In the studio, keep the portrait key and fill in place and mark the rear stand. Make a rear-flash-off frame and one at each aim with the same manual exposure. Watch the wall, hair and ear separately. Write down which surface received extra light in each frame.'
    ],
    success: 'You can point to extra light on either side of a hairline and use the rear-flash-off frame to identify which source put it there.'
  },
  quiz: {
    question: 'Only the rear light changes between these two portraits. Where does it add most of the visible light?',
    photos: [
      {src:'./assets/lessons/practice-crown-off.webp',label:'Rear light off',alt:'Dark hair sits against an even dark gray background. The eyes and cheek are lit.',width:400,height:500},
      {src:'./assets/lessons/practice-crown-on.webp',label:'Rear light on',alt:'The gray area outside the head brightens, especially near the crown. The hair remains dark and the cheek looks much the same.',width:400,height:500}
    ],
    hints: ['Compare the cheek below the eye on image right in both frames.', null, 'Trace the hairline. Is the brighter patch inside or outside that line?'],
    options: ['The cheek receiving the fill.', 'The wall behind the hair.', 'The hair strands at the crown.'],
    answer: 1, explanation: 'The patch sits on the background side of the contour. Removing the rear head confirms its contribution there.'
  }
}];

export const fickEarlyReadings = [{
  id: 'fick-umbrella-footprint', title: 'Find the working area of an umbrella', pages: 'Printed p. 23',
  lessonId: 'fill-the-umbrella', fit: 'Extra equipment',
  takeaway: 'How much of the canopy glows from the sitter’s point of view? Predict what changing the flash position will do to the shadow under the nose.',
  exercise: 'Hold one shoot-through canopy at a marked distance from the sitter. Change head-to-fabric spacing and photograph the bright patch, then test whether a portrait shadow changes at matched cheek brightness.',
  kitNote: 'Add a translucent shoot-through umbrella and matching bracket to a manual speedlight. The lab compares fully lit softboxes.'
}, {
  id: 'fick-wall-or-hair', title: 'Decide which side of a hairline to light', pages: 'Printed pp. 43–46',
  lessonId: 'read-both-sides-of-an-edge', fit: 'Current kit',
  takeaway: 'Before looking at the plans, pick one bright point near the hairline. Decide whether it belongs to hair or to the wall behind it.',
  exercise: 'Keep one rear stand parked. Try the snoot on the wall and then on the hair. Remove that source from each setup and point to the part of the contour it lit.',
  kitNote: 'Use the S65T on A, the Lapgood 80 cm on B with its own bracket, and the shared SR adapter and AK-R1 snoot on D with the usual manual triggering arrangement.'
}];
