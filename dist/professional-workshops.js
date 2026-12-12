import {fromEyes,eyeHeight} from './field-plan.js?v=1.0.4';
import {workshopScenes} from './workshop-scenes.js?v=1.0.4';

// Each assignment asks for a deliverable, a controlled test and a decision
// the photographer can defend. Equipment positions come from the lab itself.
const briefs = {
  'corporate-headshot': {
    title:'Corporate headshots for a team', minutes:35, reading:'two', related:['two-light-fill','rebuild-key-from-two-views'],
    summary:'Photograph two colleagues for the same staff page. Match the light and scale while letting their expressions differ.',
    predict:'With B switched off, which eye do you expect to lose first?',
    cue:'Choose a reference for the team',
    images:[['Directory choice · A + B','A man with angled shoulders has light in both eyes and a gentle shadow down the image-right cheek.'],['Key alone · A','The image-right eye and cheek are much darker. The nose shadow still points the same way.']],
    observe:'These two frames show one sitter. Compare the eye on image right. A little fill reveals the eyelid while keeping one cheek darker. Take that balance into the next sitting.',
    proof:{
      id:'directory-proof', title:'Would these portraits work on the same staff page?',
      caption:'Compare the eye line and the size of each head first. Then follow the shadow beside each nose. The faces have different shapes, so look for the same direction and a similar depth of shadow. Use this pair as a guide when you line up your own files.',
      images:[
        {src:'./assets/lessons/corporate-headshot-reference.webp',width:400,height:500,label:'First sitter',alt:'The first sitter faces the camera with turned shoulders, a gentle shadow on image right and both eyes visible.'},
        {src:'./assets/lessons/corporate-headshot-second.webp',width:400,height:500,label:'Second sitter',alt:'The second sitter has the same head turn and light direction. Both eyes remain visible above a softly shaded cheek.'}
      ]
    },
    change:'Keep the reference. Choose Without B and inspect the far eye. Restore Full setup before trying a weaker fill.',
    fixed:'Hold the head turn, camera distance, key height and exposure constant while testing B.',
    build:'Start with A alone. Turn the shoulders slightly and ask for the eyes back to camera. Move A until a short nose shadow points toward the cheek. Add B near the lens at low power. Stop as soon as you can see the far eyelid.',
    fix:'If a new sitter has deeper eye sockets, lower the key a little relative to their eyes. Lifting the whole exposure can wash out the brighter cheek. For glasses, change the reflection angle and recheck both pupils.',
    variation:'For a warmer annual report, invite a small forward lean. Refocus and line up the eyes at the same height in the crop.',
    assignment:'Deliver a matching staff-page pair',
    steps:['Photograph one sitter with and without fill. Choose a reference and mark the chair, camera and stand positions. Record the light height above the eyes.',
      'Seat a second person or change the chair height and reseat the first. Rebuild from the eye line and match the size of the head in the frame.',
      'Export two equal rectangles. Put them side by side at directory size and compare eye level, background tone and cheek contrast.'],
    slots:['First sitter','Second sitting'], success:'At directory size, the eye lines and head sizes agree. Both portraits show readable eyes, similar cheek contrast and a natural expression.',
    quiz:['The second sitter is taller and the nose shadow is shorter. Which measurement should you restore first?',1,'The wattage of the fill','Key height above the eyes','The width of the background','Raising the eye line makes a fixed key relatively lower. Restore the vertical separation before changing output.']
  },
  'dramatic-monochrome': {
    title:'Dramatic black-and-white portrait', minutes:30, reading:'classic', related:['classic-shaping','monochrome-separation'],
    summary:'Build drama with one gridded key. Keep just enough light on the far cheek to hold the expression.',
    predict:'Will the lit triangle grow or shrink as A approaches the side of the head?',
    cue:'How much of the far eye belongs in the print?',
    images:[['Small patch · −56°','In grayscale, a patch of light sits just below the eye on image right. Darker areas surround it.'],['Near split · −84°','The face divides into light and dark, with very little visible under the far eye.']],
    observe:'Trace the light below the eye on image right. Both examples use the same grayscale conversion. The lab starts in color, so compare the shape of the shadow there.',
    change:'Move A from about −56° to −84°. Return slowly until the cheek catches light again.',
    fixed:'Keep the face straight, A at the same height and radius, and use one monochrome conversion for the pair.',
    build:'Start with the gridded key beside the sitter. Bring it toward the lens on an arc. Stop when the eye appears, then move a little more until you see a small triangle under it. Keep an eye on the cheekbone highlight.',
    fix:'If the shadow side vanishes, first bring the key forward. Raising the black point later can turn an empty shadow gray without restoring the eye. Check your raw file for detail before increasing contrast.',
    variation:'For a more graphic print, let the far eye disappear deliberately. Keep a clean dividing line at the lips and a readable outline on the lit side.',
    assignment:'Make two small monochrome proofs',
    steps:['Shoot RAW. Make the split frame first, then walk the key forward until you can trace the far cheek. Keep your framing and exposure.',
      'Apply one neutral black-and-white conversion to both files. Disable automatic contrast adjustments for this comparison.',
      'Print or view the pair at the same size. Cover the far eye in the lighter version for a moment. Which expression do you want to keep?'],
    slots:['Cheek visible','Deep split'],success:'You can point to the eye or cheek detail that changes the expression and show that it came from the light position.',
    quiz:['The lit cheek is at its limit and the far eye has disappeared. What is the most direct correction?',0,'Bring the key forward.','Increase the exposure of both cheeks.','Move the key behind the sitter.','A more frontal angle lets light reach past the nose. A global increase also brightens the cheek that is already at its limit.']
  },
  'beauty-campaign': {
    title:'Beauty and cosmetic photography', minutes:40, reading:'clamshell', related:['clamshell-beauty','butterfly-lighting'],
    summary:'Make lip color and skin texture legible in a close beauty crop. Decide how much lower fill preserves the shape of the face.',
    predict:'Which disappears first as B brightens, the lip shadow or the jawline?',
    cue:'Where does the lower lip end?',
    images:[['Restrained fill · B at −2.5 EV','A tilted face has a visible shadow below the lower lip and a clear boundary between chin and neck.'],['Strong fill · B at −0.3 EV','The lower face brightens and the shadow under the lip fades. Chin and neck become closer in tone.']],
    observe:'Compare the narrow shadow under the lip and the boundary at the jaw. The stronger lower light also raises total exposure.',
    change:'Raise B from −2.5 to −0.3 EV, then back it down until the lower lip stands out again.',
    fixed:'Leave the upper key, facial tilt, exposure, white balance and framing alone.',
    build:'Begin with the large upper box and a clear path for the lens. Check for a short shadow below the nose. Add the smaller lower box a little at a time. Inspect the lip edge before you judge the smoothness of the cheeks.',
    fix:'If the chin blends into the neck, lower B’s output. For a bright streak on gloss, rotate the face a few degrees in a separate take. Check the highlight at full size for lost color.',
    variation:'Repeat with a white card below the chin in place of the lower flash. Match the lit cheek before comparing the lip edge and the highlight on the product.',
    assignment:'Deliver a beauty crop and a texture check',
    steps:['Agree on the product and close-up with the sitter. Photograph a neutral card under the upper light and lock white balance. Include both eyes and the chin in the crop.',
      'Photograph the actual product with restrained lower fill, then stronger fill. Keep the head angle, camera settings and upper key fixed. Check that highlights retain color.',
      'Compare the lip and cheek at 100%, then at the final crop size. Export the finished portrait without smoothing and a close crop that shows the product texture.'],
    slots:['Lower fill restrained','Lower fill strong'],success:'The product has visible color and texture, the lip edge reads and the jaw remains distinct from the neck.',
    quiz:['The upper key gives a good nose shadow. After adding B the lip loses its lower edge. What should change?',2,'Move both boxes closer.','Increase the lower light further.','Reduce B.','A weaker lower source lets the upper key describe the lip again while retaining some fill.']
  },
  'cinematic-portrait': {
    title:'Cinematic portrait with a cool edge', minutes:35, reading:'color', related:['color-spill','rim-flare-test'],
    summary:'Suggest a doorway just outside the frame with a narrow blue edge. Let the neutral key carry the expression.',
    predict:'If the cool light vanishes, where will the outline merge into the wall?',
    cue:'Does the blue belong to an unseen light source?',
    images:[['Cool edge · A + B','A narrow blue edge outlines the image-right side of the neck and shoulder against a dark wall.'],['Neutral key · A','The same dark shoulder merges into the wall near the neck. The lit cheek is still neutral.']],
    observe:'Follow the blue edge from ear to shoulder. Does the skin near the nose stay neutral? Choose Compare at full size, then Homepage crop to see both frames as they appear in a wide composition.',
    change:'Choose Without B, then Full setup. Find the first place where blue returns along the silhouette.',
    fixed:'Keep the key, the head turned toward it, the dark wall, camera position and white balance steady.',
    build:'For the homepage look, use the female model with Light hair, the three-quarter turn back and the 85 mm camera in the reference. Leave room in the direction of her gaze. Imagine a cool doorway behind the opposite shoulder. Put the gelled grid there, aimed across the shoulder. Raise it from minimum output until you can follow the outline.',
    fix:'If the blue reaches the nose or casts a second facial shadow, move the accent farther behind the sitter and aim it away from the lens. If the blacks look milky, shield the lens from direct spill and retest.',
    variation:'Replace blue with warm amber and imagine a practical lamp at the same mark. Keep the neutral key identical. Which version suggests a different time of day?',
    assignment:'Make two stills from an imagined scene',
    steps:['Write one sentence about where the character is looking and what could be lighting them. Leave space for that gaze.',
      'Shoot A alone and then add B. Repeat the gesture and keep the same exposure and color balance.',
      'Crop both stills to the same wide rectangle in your editor. Ask someone where they imagine the second source is.'],
    slots:['Neutral key','Cool edge'],success:'The eye draws attention first, the blue edge has a plausible direction and the dark wall retains its depth.',
    quiz:['The blue looks right on the shoulder but spills across the nose. What should you test first?',1,'Warm the camera white balance.','Aim B farther behind the cheek.','Add more saturation to the blue gel.','Changing the beam path keeps the edge while clearing the face. White balance shifts both lights.']
  },
  'environmental-portrait': {
    title:'Environmental portrait at work', minutes:40, reading:'window', related:['window-flash-balance','exposure-control'],
    summary:'Balance flash and a visible window so a workplace helps tell the story without competing with the sitter.',
    predict:'Which changes more at a slower shutter speed, the window or the lit cheek?',
    cue:'When does the window take over?',
    images:[['Window held back · 1/200 s','A standing sitter fills the left of the picture with a muted window rectangle beside the bent arm.'],['More daylight · 1/60 s','The window on image right becomes brighter while the flash-lit face stays close to its earlier tone.']],
    observe:'Compare the rectangle on image right, then the flash-lit cheek. The lab uses a plain opening as a stand-in for the workroom. The assignment adds real tools and surroundings.',
    change:'At normal sync change Shutter from 1/200 s to 1/60 s. Check the opening before looking at the face.',
    fixed:'Hold aperture, ISO, head position, manual flash output and window brightness steady.',
    build:'Choose one clue to the sitter’s occupation. Frame it beside the face with clear space around the head. Start without flash and choose a shutter speed that holds the window. Add one soft key from the window side until the expression reads.',
    fix:'A bright rectangle touching the head looks like part of the silhouette. Move the camera sideways first. If the opening still dominates, shorten the exposure within normal sync and check the flash-lit cheek again.',
    variation:'Make a wider frame showing the hands using a tool. If your 85 mm needs more room, step back or choose a shorter lens and check the near hand for exaggerated size.',
    assignment:'Show a person and a clue to their work',
    steps:['Choose one ordinary object that explains the work. Ask the sitter to show how they use it and remove distractions from the edges.',
      'Make a fast and a slow normal-sync frame with the same flash power. Use a shutter speed your camera and trigger can sync cleanly. Ask the sitter to hold the gesture for the slower exposure.',
      'Choose the photograph where the face reads first and the object second. Show a second crop without the object to someone else. Can they still tell what the sitter does?'],
    slots:['Window restrained','More room light'],success:'A viewer can identify the work from one clue. The window stays separate from the head and the face remains the first point of attention.',
    quiz:['The flash-lit face is right but the window is too bright at 1/60 s. What is the first controlled test?',0,'Try a faster synced shutter.','Reduce manual flash output.','Open the lens by one stop.','A shorter exposure reduces continuous light. At normal sync the whole short flash pulse can still reach the sensor.']
  },
  'fine-art-profile': {
    title:'Fine-art portrait in profile', minutes:30, reading:'posing', related:['split-lighting','posing-and-light'],
    summary:'Use the contour of a profile and the empty space in front of it to make a quiet, graphic portrait.',
    predict:'How far forward can the key move before the outline becomes a broad cheek?',
    cue:'Can you trace the profile without seeing the whole cheek?',
    images:[['Grazing key · −106°','A narrow highlight traces the forehead, nose and lips of a left-facing profile against a dark background.'],['Key forward · −55°','The cheek, ear and neck are broadly visible, giving the same face a fuller shape.']],
    observe:'Look at the line from brow to upper lip, then the area of lit cheek. Decide whether the outline or the volume carries the picture.',
    change:'Move A from about −106° to −55°. Watch the eye and cheek emerge as the key moves toward the camera.',
    fixed:'Keep the side profile, the negative space in front of the nose, the grid, floor distance and exposure fixed.',
    build:'Start with the face in profile and the key just behind the sitter on the side they face. Aim across the forehead and lips. Bring the box forward until you can follow the line of the nose without lighting the entire cheek.',
    fix:'If a second eyelash or the far cheek breaks the outline, adjust the head by a few degrees with the light fixed. If the nose disappears instead, bring the key forward before changing power.',
    variation:'Leave extra space behind the head in a second composition. Compare the sense of looking into the frame with the tension of looking out of it.',
    assignment:'Make a pair of profile prints',
    steps:['Agree on a comfortable head turn. Set a distant point for the gaze, frame the profile and keep the lens at roughly eye level.',
      'Photograph the narrow outline, then swing the same light forward to reveal the cheek. Keep both exposures and crops consistent.',
      'View the pair small enough that fine skin detail disappears. Choose the print whose outline still carries the gesture.'],
    slots:['Contour','Volume'],success:'Forehead, lips and chin are individually readable, with deliberate space in front of the gaze and a clear reason for the chosen lighting angle.',
    quiz:['A profile has become a broad patch of lit cheek. How can you narrow it without turning the sitter?',2,'Increase flash power.','Bring the key toward the lens.','Move A a little behind the sitter.','The more grazing angle lights the contour while less of the visible cheek faces the softbox.']
  },
  'editorial-fashion': {
    title:'Editorial fashion portrait', minutes:50, reading:'creative',related:['creative-capstone','posing-and-light'],
    summary:'Keep the punch of a hard key while giving an editor a clean garment outline, readable texture and room to crop.',
    predict:'When you remove the large box, will the edge under the chin move or simply darken?',
    cue:'Can you still read the garment in the shadows?',
    images:[['Hard key with soft support · all four','The bent arm is clear of the waist. The shirt and both hands remain visible below a crisp chin shadow.'],['Without A · no broad fill','The neck shadow deepens and the image-right side of the shirt loses detail under the raised elbow.']],
    observe:'Look below the bent elbow and along the waist. A lifts the cloth in shadow while B still draws a sharp line beneath the chin.',
    change:'Choose Without A, then restore Full setup. Watch the shadow inside the bent arm. Here B is the key and A supplies fill.',
    fixed:'Keep the hand on the hip, the bare key, the back lights, the camera and the crop unchanged.',
    build:'Start with bare B. Direct the elbow away from the waist until a triangle of wall shows through. Add A low in power to recover the dark fabric. Aim the snoot on C at the hair, then use D to place a pool of light on the wall.',
    fix:'If the garment looks flat, compare B alone with the filled frame. Reduce A until the seams have depth again. If a hand disappears against the garment, adjust the wrist or camera before adding another flash.',
    variation:'Try one frame with the arm hanging straight and the weight shifted to one leg. Check whether the garment takes on a cleaner line without the triangle.',
    assignment:'Deliver a vertical fashion selection',
    steps:['Choose a garment with a visible seam or weave. Ask the sitter to hold a comfortable bend and clear the fingers from the frame edge.',
      'Build the look one source at a time. Shoot with and without the broad fill. With three flashes, leave out C and keep the hair against a lighter part of the wall.',
      'Lay a 4:5 crop over both files. Check the hem, fingertips and fabric texture. Try a 10% tighter crop. If it cuts off the fingers, step back and reshoot.'],
    slots:['All lights','Fill off'],success:'The outline reads at page size. At full size you can still see the chosen fabric detail, and the crop keeps the fingertips intact.',
    quiz:['The chin shadow is right, but you lose the fabric under the elbow. Which change would reveal the seam and keep that shadow edge?',0,'Increase fill A’s output slightly.','Move hard key B closer to the lens.','Aim the hair light C at the shirt.','Leave hard key B fixed. Increase the output of broad fill A and check the seam at full size. Stop if the chin shadow starts to disappear.']
  },
  'window-light-portrait': {
    title:'Natural window-light portrait', minutes:25,reading:'window',related:['window-flash-balance','passive-card-fill'],
    summary:'With every flash off, turn the face toward a window until the near eye comes alive. Keep the shoulders in place.',
    predict:'Which direction should the nose point to let the window reach the far cheek?',
    cue:'What changes when only the head turns?',
    images:[['Turned toward the window','The nose points to image left. Light reaches the cheek beneath the eye nearest the window.'],['Turned away','The nose points to image right and a broad dark area spreads across the eye and mouth on that side.']],
    observe:'Start at the bridge of the nose and trace the shadow toward the mouth. The collar keeps the same slant in both pictures.',
    change:'Change Three-quarter, face turned back to Three-quarter turn. Return to the first pose and check the lit eye.',
    fixed:'Leave the left window, shoulders, camera, exposure and all four flash switches alone.',
    build:'Use one window with diffuse daylight. Switch off room lamps. Angle the shoulders away from the opening and turn the chin back a few degrees at a time. Stop where the window lights an eye and the opposite cheek still has shape.',
    fix:'If the far eye disappears into shadow, turn the face toward the opening before raising ISO. If the light is too direct, use a sheer curtain and reset exposure. Check the shutter speed for subject movement.',
    variation:'Keep the face in place and bring a white card toward the shadow cheek. Photograph the change. The card is a field exercise, so keep it out of the first pair.',
    assignment:'Finish before the daylight changes',
    steps:['Seat the sitter beside a window, keep their shoulders still and pick two gaze marks. Meter the lit cheek and lock exposure.',
      'Make the two turns close together. Refocus on the near eye. If clouds change the light, repeat both frames.',
      'Choose a portrait for a quiet personal print. Write down the time, window direction, distance to the glass and the gaze mark.'],
    slots:['Toward glass','Away from glass'],success:'The eye is sharp, the lit cheek holds detail and the change in shadow follows the head turn with the daylight held steady.',
    quiz:['A cloud passes between exposures. How do you keep the comparison useful?',1,'Brighten only the second image.','Repeat both turns in steady light.','Change the shutter and pose together.','A change in daylight can mimic a change in pose. Repeating the pair keeps the head turn as the main difference.']
  },
  'gel-portrait': {
    title:'Colored-gel portrait with neutral skin',minutes:40,reading:'color',related:['color-spill','narrow-beams'],
    summary:'Keep a blue background saturated while opening the shadow cheek. Find how much white fill the wall can tolerate.',
    predict:'Can increasing white fill change the blue even if the gelled flash stays fixed?',
    cue:'Why does the blue turn pale?',
    images:[['Restrained white fill · C at −2.6 EV','A deep blue circle glows behind the head. One cheek is clearly darker than the other.'],['Heavy white fill · C at 0 EV','The face brightens on both sides. The blue disk is paler, especially near its edges.']],
    observe:'Compare blue just outside the ear, then the outer edge of the disk. The gel and its power are unchanged. Neutral light from C reaches the wall as well as the face.',
    change:'Raise C from −2.6 EV to 0 EV. Choose Reset starting setup and compare the same patch of blue.',
    fixed:'Keep the gel, B’s aim and output, gridded key, white balance, sitter and camera fixed.',
    build:'Start with gridded A on the face. Switch on the gelled V100 at B, aimed at the wall behind the head. Check the disk with B alone. Bring up the 80 cm fill at C only until the shadow eye reads.',
    fix:'If the blue washes out, switch off C before reaching for a stronger gel. Turn the white box across the sitter and away from the wall. Compare the face as well as the wall after each correction.',
    variation:'Use A and B only for a more graphic version. In another take move the blue disk sideways, leaving the neutral key on its original mark.',
    assignment:'Deliver a color-consistent pair',
    steps:['Lock white balance. Photograph a neutral card under A, then photograph the gelled wall with the other flashes off.',
      'Make two portraits with B fixed and two levels of white fill. Record which white source reaches the background.',
      'Apply the same white balance to both files. Compare one skin patch and one wall patch. Pick the strongest blue that still leaves a readable shadow eye.'],
    slots:['Low white fill','High white fill'],success:'The backdrop reads as blue, the cheek looks neutral against the card reference and you can name the light responsible for any loss of saturation.',
    quiz:['The gel stays on B. The blue fades only when C fires. Which action addresses the cause?',2,'Change the camera white balance.','Increase power on every source.','Keep C off the wall.','The test isolates neutral spill from C. Feathering or blocking that spill lets the gel define the wall color.']
  },
  'linkedin-portrait': {
    title:'A LinkedIn portrait that reads small',minutes:25,reading:'posing',related:['corporate-headshot','shadow-direction'],
    summary:'Compose for a round profile picture. Use one broad light and test the eyes and expression at thumbnail size.',
    predict:'At thumbnail size, can you see both eyes without enlarging the portrait?',
    cue:'Which face still reads inside a small circle?',
    circle:true,
    images:[['Key near camera · −28°','Two clear eyes and a softly shaded cheek sit inside an even circular crop.'],['Key far to the side · −78°','Most of the image-right eye and cheek fall into heavy shadow within the same circle.']],
    observe:'Look at the small circles first. Can you read both eyes quickly? Enlarge either frame to see the full rectangular source. The crop stays centred on the same point.',
    change:'Move A from about −28° to −78° and compare the eye on image right. Reset before testing a new expression.',
    fixed:'Keep the large softbox, height, radius, head position and final crop fixed.',
    build:'Start with one 80 cm box near the lens axis. Angle the shoulders, then invite the sitter to look directly into the lens. Keep enough space around the hair and chin to allow a circular crop. Leave a little shadow on one cheek.',
    fix:'If an eye disappears when the portrait shrinks, bring the key closer to the camera axis. If the circle clips the chin, widen the crop before you add more space above the head.',
    variation:'Make a calm version and a more animated one. Keep the lighting identical. At small size, which expression would make the sitter comfortable introducing themselves?',
    assignment:'Deliver a square file and a circle proof',
    steps:['Choose a quiet background and set focus on the near eye. Make one side-lit frame and one with the box closer to the lens axis.',
      'Export equal squares, then preview each with a circular mask at about 80 pixels across. Keep the full-resolution originals.',
      'Ask the sitter to pick the expression they recognize. Export the agreed square with space for the round crop.'],
    slots:['Soft frontal key','Side key'],success:'Both eyes and the expression read at small size, and the circle clears the hairline and chin without losing the shoulders.',
    quiz:['A face looks clear full-size, but the shadow eye disappears in the icon. What should you test?',1,'Sharpen the background.','Move the box toward the lens.','Make the key smaller and more lateral.','A more frontal direction lets light reach the shadow eye. Check the result at the size viewers will actually see.']
  },
  'musician-portrait': {
    title:'Low-key musician portrait',minutes:35,reading:'beam',related:['low-key','narrow-beams'],
    summary:'Give a dark press portrait one deliberate edge. Aim a snoot so the performer separates from the wall without a second key.',
    predict:'Where would you expect the dark collar to disappear if D were switched off?',
    cue:'Can the shoulder carry the edge?',
    images:[['Narrow accent · A + D','A narrow highlight runs along the image-right ear and jaw into the shoulder against black.'],['Key only · A','The right side of the head and jaw recedes into the background. The lit eye remains in place.']],
    observe:'Trace the image-right ear down to the collar. Cover the bright edge with a finger and ask whether the face still anchors the picture.',
    change:'Compare Without D and Full setup. Follow the outline at the jaw before looking at the brightest spot on the ear.',
    fixed:'Keep the key, dark wall, chin angle, white balance, shutter and camera position unchanged.',
    build:'With the gridded key alone, make the expression readable. Position a snooted flash behind the opposite shoulder. Check D only for spill on the nose, then return to Full setup. Stop when the collar separates from the wall.',
    fix:'If the ear becomes the brightest feature, aim the snoot lower toward the shoulder or feather it behind the head. If the dark wall turns gray with D, check for flare at the lens.',
    variation:'For an instrument portrait, angle the accent down toward the edge of the instrument. Check a reflective finish from the camera position before deciding how much light to add.',
    assignment:'Make a press photograph with one accent',
    steps:['Ask the musician to choose a gesture or object that feels familiar. Place it so the face remains readable. Take the key-only frame.',
      'Add the narrow accent and make the same composition. Ask for a small movement to check whether the beam is too restrictive.',
      'Compare both at press-kit size. Mark the edge you would keep and the brightest highlight you would reduce.'],
    slots:['Key only','Key and accent'],success:'The performer separates from the wall, the lit eye draws attention before the ear and the darkest areas remain intentional.',
    quiz:['The accent separates the shoulder, but a bright ear steals attention. What is the first local adjustment?',0,'Aim D lower.','Darken the entire exposure.','Raise the key and accent together.','Moving the small beam toward the collar changes the accent without sacrificing exposure on the face.']
  },
  'commercial-high-key': {
    title:'High-key commercial portrait',minutes:50,reading:'highkey',related:['high-key','four-light-separation'],
    summary:'Deliver a bright, even backdrop for a layout while protecting pale hair, shoulder edges and facial shape.',
    predict:'Which patch of wall depends most on D? Make a prediction before switching it off.',
    cue:'Which corner still needs the second wall light?',
    images:[['Both wall lights · A + B + C + D','A pale backdrop extends to both sides of the head. The hairline and teal sleeves have distinct edges.'],['Without D · one wall light','The wall becomes less even across the frame. The lower right corner darkens most. A broad patch to the left of the head also dims.']],
    observe:'Which of the four corners darkens most without D? Compare the larger area to the left of the head, then trace the hairline. A bright wall can still have a gradient. The software preview compresses highlights, so judge clipping on your own file.',
    change:'Choose Without D to leave C on the wall. Return to Full setup and check the lower right corner. Notice how much of the wall receives light from both beams.',
    fixed:'Keep A and B, the pose, the wall distance, camera exposure and C’s aim unchanged.',
    build:'Work on the face first with A, then add B until the shadow cheek has detail. Aim C from camera right toward the left half of the wall. Add D from the other side to cover the right half. Compare corners after each addition.',
    fix:'If a shoulder fades, turn off the wall lights and verify the edge. Bring them back at lower power or increase the sitter’s distance from the wall. Recheck the corners before increasing exposure on the face.',
    variation:'With three flashes, centre one bare background light behind the sitter and test a tighter crop. Compare the usable area against the crossed pair before promising a wide layout.',
    assignment:'Deliver a clean master and a layout proof',
    steps:['Set a light backdrop and make a face-only reference. Mark the sitter’s position and keep exposure manual. Build the two wall lights one at a time.',
      'Photograph the single-wall-light and paired versions. Inspect the four corners at equal zoom and check the hair and both shoulders for spill.',
      'Export a clean original and a proof with a line of dark type in the proposed copy area. Keep the edge detail even if the designer needs a separate white cutout.'],
    slots:['One wall light','Two wall lights'],success:'The copy area is evenly bright, the hair and shoulders retain their edges and the face still shows a shaped cheek.',
    quiz:['The wall looks even but the pale hair loses its outline as both rear flashes fire. Which test isolates the cause?',2,'Open the aperture further.','Increase power on the lighter corner.','Compare with the wall lights off.','A face-only reference shows whether rear spill is erasing the edge. Adjust the wall lights independently of the key and fill.']
  }
};

// Compute the field card from the same room coordinates as the reference.
// Angles run from the lens axis, with positive values toward camera right.
function referenceCard(plan,scene) {
  const {position,target,shutter,iso,aperture,focalLength}=scene.camera;
  const m=n=>Math.abs(n).toFixed(2)+' m';
  const shift=n=>m(n)+(n<0?' left':' right');
  const power=n=>(n>0?'+':'')+n+' EV';
  const rows=[
    ['Camera',`Nikon Zf · ${focalLength} mm · f/${aperture} · 1/${shutter} s · ISO ${iso}. Centre the lens ${m(position[1])} from the sitter’s floor mark, ${m(position[2])} high (${fromEyes(position[2],plan.labPose)}). ${target[0]?'Aim '+shift(target[0])+' of centre.':'Aim straight ahead.'} Place the backdrop ${m(scene.room?.backdropY??1.8)} behind the sitter.`]
  ];
  for(const l of scene.lights.filter(l=>l.on)){
    const angle=Math.round(Math.atan2(l.x,-l.y)*180/Math.PI);
    const modifier=l.modifier==='softbox'?(l.grid?'gridded ':'')+Math.round(100*l.size)+' cm softbox'+(l.grid?' · '+l.beam+'°':''):
      (l.modifier==='bare'?'bare head':l.modifier)+' · '+l.beam+'°';
    const [x,y,z]=l.target;
    const aim=(y>1?'wall':'sitter')+(x?', '+shift(x):'')+', '+m(z)+' high ('+fromEyes(z,plan.labPose)+')';
    rows.push([l.id+' · '+l.name,`${modifier}${l.gel!=='#ffffff'?' with blue gel':''} · ${power(l.ev)}. ${angle}° at ${m(Math.hypot(l.x,l.y))} on the floor, centre ${m(l.z)} high (${fromEyes(l.z,plan.labPose)}). Aim at the ${aim}.${Math.abs(l.x)<.18&&l.y<0?" Keep the stand off the lens axis with a rated, counterweighted boom.":""}`]);
  }
  for(const w of scene.windows||[]){
    rows.push(['Window',`${w.wall==='back'?'Rear':'Left'} wall · ${m(w.width)} wide by ${m(w.windowHeight)} high. Centre ${m(w.height)} above the floor${w.offset?', '+shift(w.offset)+' of the wall centre':''} · ${power(w.ev)}.`]);
  }
  return {heading:'Camera and light positions',optional:true,rows,
    text:`The lab opens with the first lighting setup. The model’s eyes are at ${eyeHeight(plan.labPose).toFixed(2)} m. Measure your sitter’s eye height, then use the offsets below. Use ${plan.labForm==='feminine'?'light hair':'chestnut hair'} to match the reference. ${plan.lightCount?'Angles start at the camera. Negative means camera left. Measure from the sitter to the point below the light centre. ':''}EV values describe the simulation. Set real exposure with test frames.`};
}

// Each centre is registered to the paired photographs, in percentages.
const details={
  'corporate-headshot':['Far eyelid and cheek',63,36,2.85],
  'dramatic-monochrome':['Light below the eye',56,39,2.85],
  'beauty-campaign':['Lower lip and jaw',51,55,2.85],
  'cinematic-portrait':['Cool edge at the ear', 81, 35, 2.7],
  'environmental-portrait':['Window and lit cheek',54,33,1.62],
  'fine-art-profile':['Brow, nose and lip',45,37,2.85],
  'editorial-fashion':['Elbow and waist',69,60,2.55],
  'window-light-portrait':['Nose shadow',45,36,2.85],
  'gel-portrait':['Ear and blue wall',69,35,2.6],
  'linkedin-portrait':['Eyes at the same scale',45,35,2.85],
  'musician-portrait':['Ear and collar',53,40,2.85],
  'commercial-high-key':['Hair against the wall',50,26,2.1]
};
export function makeWorkshops(presets,createReferenceScene,references){
  return workshopScenes.map(plan=>{
    const b=briefs[plan.id];
    const scene=createReferenceScene(presets.find(p=>p.id===plan.presetId),plan);
    const [question,answer,one,two,three,explanation]=b.quiz;
    const [label,x,y,scale]=details[plan.id];
    return {...plan,chapter:'Professional portrait workshops',eyebrow:'Professional workshop',
      title:b.title,summary:b.summary,duration:b.minutes+' min',references:references[b.reading],relatedLessonIds:b.related,
      comparison:{title:b.cue,focus:plan.id==='cinematic-portrait'
        ? {label,x,y,scale,wide:['./assets/home/cinematic-portrait.webp','./assets/home/cinematic-key.webp']}
        : {label,x,y,scale},caption:b.observe,circle:b.circle,images:b.images.map(([label,alt],i)=>({
        src:'./assets/lessons/'+plan.id+(i?'-test':'-reference')+'.webp',width:400,height:500,label,alt
      }))},
      studyBrief:{lookFor:b.predict,change:b.change,keepFixed:b.fixed},
      sections:[referenceCard(plan,scene),{heading:'Build the portrait',text:b.build,comparison:b.proof},
        {heading:'What to correct',text:b.fix},{heading:'Try another version',text:b.variation,optional:true}],
      exercise:{title:b.assignment,steps:b.steps,success:b.success},
      fieldPhotos:{slots:b.slots,prompt:b.success},
      quiz:{question,options:[one,two,three],answer,explanation}
    };
  });
}
