// Portrait frames use the workshop renderer. The apparent-size diagrams use
// measured diffuser diameters and distances on a common scale.
function image(file, label, alt) {
  return { src: './assets/lessons/' + file, label, alt, width: 400, height: 500 };
}

const keyDirection = {
  focus: {label: 'Brow and cheek', x: 54, y: 51, scale: 2.1},
  title: 'What changes when you move the light sideways or up?',
  caption: 'Compare the first two faces. Moving the light sideways darkens the cheek on image right. Now compare the first and third faces. Raising the light from its starting position deepens the shadows under the brows and chin.',
  images: [
    image('key-height-165.webp', 'Starting position · A at −45°', 'Front-facing portrait with a lit image-left cheek. The image-right eye and the cheek below it are still visible.'),
    image('key-direction-minus75.webp', 'Farther to the side · A at −75°', 'The same face with most of the image-right cheek and eye in deep shadow. The image-left cheek and ear are still lit.'),
    image('key-height-230.webp', 'Higher · back at −45°, now 2.30 m', 'The light returns to the starting side. The eyebrows cast deeper shadows and a dark band extends below the chin.')
  ]
};

const apertureAndFlash = {
  title: 'Stop down, then bring the lit cheek back',
  caption: 'Look below the image-left eye. At f/8 the cheek and wall darken together. Doubling A’s manual output brings both close to their starting tones. Follow the edge of the nose shadow across all three frames. It stays in the same place. ISO 100, 1/160 s, the 65 cm key, the pose and the camera position stay fixed. The preview models the exposure change. In your photographs, focus on the same eye and check how stopping down changes depth of field.',
  images: [
    image('key-height-165.webp', 'f/5.6 · A at 0 EV', 'A soft key lights the image-left cheek of a front-facing portrait. The nose casts a short shadow toward image right.'),
    image('exposure-f8-zero.webp', 'f/8 · A at 0 EV', 'The face, shirt and wall are darker. The nose shadow still falls toward image right.'),
    image('exposure-f8-plus-one.webp', 'f/8 · A at +1 EV', 'The cheek, shirt and wall return close to their first-frame brightness with the nose shadow in the same position.')
  ]
};

const featheringAim = {
  title: 'Turn the softbox and compare the cheek with the wall',
  caption: 'Start with the wall just left of the sitter’s temple and the lit cheek below the image-left eye. At +1.20 m that part of the wall darkens while the lit cheek stays close to its original brightness. The shaded cheek on image right darkens a little. Return to zero before trying −1.20 m. Turning the same box the other way now costs much more light on the face. Only the horizontal aim point moves. The ungridded 65 cm key stays on its camera-left stand at 0 EV.',
  images: [
    image('fill-off.webp', '0.00 m · aim at the face', 'A direct softbox lights the cheek on image left. The wall beside the temple is gray.'),
    image('feather-aim-plus120.webp', '+1.20 m · aim past the sitter to camera right', 'The wall on image left darkens while the lit cheek remains nearly as bright. The cheek on image right falls a little farther into shadow.'),
    image('feather-aim-minus120.webp', '−1.20 m · aim past the sitter to camera left', 'The lit cheek and shirt are noticeably darker than at zero. The wall just left of the temple is closer to its original tone.')
  ]
};

const keyHeight = {
  focus: {label: 'Upper lids', x: 50, y: 49, scale: 2.7},
  title: 'Follow the shadow from brow to eye',
  caption: 'The 65 cm softbox stays over the same spot on the floor. Raising it steepens the light angle and increases its distance from the face. Compare the shadow above each eye, then look under the nose and chin.',
  images: [
    image('key-height-165.webp', 'Light centre at 1.65 m', 'Front-facing portrait. Both eyes are visible, with a small nose shadow and a narrow shadow under the chin.'),
    image('key-height-195.webp', 'Light centre at 1.95 m', 'The shadow reaches down over the upper lids while light still catches the eye on image left. The chin shadow extends farther down the neck.'),
    image('key-height-230.webp', 'Light centre at 2.30 m', 'Same portrait with darker eye sockets and a larger shadow spreading from the chin across the neck.')
  ]
};

const apparentSize = {
  title: 'Which diffuser face looks wider from the sitter’s position?',
  caption: 'Both drawings use one scale. Imagine looking straight at the centre of each flat diffuser from the point marked Sitter. The outer rays reach its two edges. At 1.20 m the 80 cm face spans a wider angle. In the second drawing, both edges of the nearer 65 cm face lie on the rays to the 80 cm face. The indicated angles are rounded to one decimal place.',
  images: [
    { src: './assets/lessons/apparent-size-distance.svg', width: 400, height: 350, label: 'Keep both diffuser centres 1.20 m away', alt: 'Scale drawing. The 65 cm face spans 30.3 degrees and the 80 cm face spans 36.9 degrees from the same point 1.20 m away. The smaller face ends inside the outer rays.' },
    { src: './assets/lessons/apparent-size-angle.svg', width: 400, height: 350, label: 'Move the 65 cm diffuser closer to match the angle', alt: 'On the same scale, the 65 cm face at 0.8125 m and the 80 cm face at 1.00 m both span 43.6 degrees. Their corresponding edges lie along the same two rays.' }
  ]
};

const broadShort = {
  title: 'Which cheek catches the key?',
  caption: 'The nose points toward image right in both frames. Follow the wider cheek from the visible ear on image left to the nose. At −45° most of that cheek catches the key. At +45° its outer edge falls into shadow and the narrower cheek catches the light.',
  images: [
    image('cheek-minus45.webp', 'Broad light · A at −45°', 'The turned face has its image-left ear and broad camera-facing cheek lit. The far side beside the nose is dark.'),
    image('cheek-plus45.webp', 'Short light · A at +45°', 'The face keeps the same turn. The image-left ear is dark and the narrower, image-right cheek is lit.')
  ]
};

const cheekBalance = {
  title: 'Which softbox lights each cheek?',
  caption: 'Use the solo frames to find the area below each outer eye. In the two Full setup frames, raising B brings up the cheek on image right. The cheek on image left stays nearly the same brightness. Both softboxes stay at their marked positions for all four pictures.',
  images: [
    image('cheek-balance-a-only.webp', 'A only · A at 0 EV', 'The 65 cm softbox lights the image-left cheek. The nose casts a shadow toward the image-right cheek.'),
    image('cheek-balance-b-only.webp?v=0.7.26', 'B only · B at +0.1 EV', 'The 80 cm softbox lights the image-right cheek and the nose shadow falls toward image left.'),
    image('cheek-balance-weak-b.webp?v=0.7.26', 'Full setup · B at −2 EV', 'Both cheeks are visible. The cheek below the eye on image right is noticeably darker than the one on image left.'),
    image('cheek-balance-matched-b.webp?v=0.7.26', 'Full setup · B at +0.1 EV', 'The two cheeks are now close in brightness. The skin below the eye on image right is lighter than in the previous frame.')
  ]
};

const keyAndFill = {
  title: 'Watch the shadow cheek as fill comes on',
  caption: 'These renders use the Soft loop reference with the female model, Straight-on reference pose and Head and shoulders framing. In the lab, compare Without B with Full setup while keeping the key and camera fixed. For a closer look, compare the same patch of cheek below the eye on image right.',
  images: [
    image('fill-off.webp', 'Key alone · Without B', 'A single softbox lights the image-left cheek. The opposite cheek and side of the neck fall into deep shadow.'),
    image('fill-on.webp', 'Key plus fill · B at −2 EV', 'The same portrait with more detail visible in the shadow cheek and neck. The nose still casts a shadow to image right.')
  ]
};

const frontAndProfile = {
  title: 'Compare the outline with a fixed key',
  caption: 'Start with Upper body framing and the one-light reference. Leave Aim at set to Face for these frames. Change Pose from Straight-on reference to Side profile. Compare the visible width of the shoulders and where the nose and lips meet the wall behind the subject.',
  images: [
    image('pose-front.webp', 'Straight-on reference', 'Front view with both shoulders visible and the nose outlined by shadows on the face.'),
    image('pose-profile.webp', 'Side profile', 'The same subject turns to the side. The shoulders overlap in the frame and the nose and lips form the face outline.')
  ]
};

export const seatedStudy = {
  id:'seated-study',
  title:'Turn the shoulders while the key stays put',
  caption:'Compare each model with the same model in the next frame. In the angled pose, follow the arm across the lap and look for the darker side of the shirt. The face has turned back toward the camera, so its light changes less than the light on the torso.',
  images:[
    image('seated-feminine.webp','Female · seated square','The sitter faces forward with a gap inside each elbow and hands resting above the knees.'),
    image('seated-turn-feminine.webp','Female · seated at an angle','The nearer arm crosses the teal shirt, the legs point right and the face turns back toward the camera.'),
    image('seated-masculine.webp','Male · seated square','The blue shirt is lit across the chest and both forearms frame the waist.'),
    image('seated-turn-masculine.webp','Male · seated at an angle','One forearm runs diagonally across the lap. The sleeve on image right falls into shadow.')
  ]
};

export const seatedLeanStudy = {
  id:'seated-lean-study',
  title:'Follow the hand as the sitter leans in',
  caption:'Compare three frames of the same sitter at a time. Look first at the shoulder line, then at the space between the raised hand and the cheek. The stand and camera stay fixed. The softbox still points toward the face.',
  images:['Female','Male'].flatMap((name,i)=>{
    const form=i?'masculine':'feminine';
    return [
      image('seated-relaxed-'+form+'.webp',name+' · relaxed','One knee angles out on image right. The hand on that side hangs beside the thigh.'),
      image('seated-lean-'+form+'.webp',name+' · leaning forward','Both hands rest near the knees, one farther forward. The shoulders come toward the lens.'),
      image('seated-elbow-'+form+'.webp',name+' · elbow on knee','The elbow on image left rests just behind the knee. The hand turns edge-on below the cheek.')
    ];
  })
};

export const catchlightStudy = {
  id:'clamshell-catchlights',
  title:'Find the second reflection',
  caption:'These matching crops show the eye on image left in the female model’s Hair and face detail view. Find the pale reflection just under the upper lid. With B on, a fainter reflection appears lower in the eye.',
  images:[
    image('catchlight-upper.webp','A alone · upper key','A pale reflection touches the upper edge of the iris.'),
    image('catchlight-pair.webp','A with B at −2 EV','A second reflection appears beneath the pupil while the upper reflection stays in place.')
  ]
};

export const hipArmShape = {
  id: 'hand-on-hip',
  title: 'Follow the space inside the elbow',
  caption: 'These matching crops show the arm on image right. Look at the sliver of gray wall beside the hanging arm, then find the triangle of wall inside the bent elbow. Follow the hand down to the waistband to see where the fingertips overlap the trousers.',
  images: [
    image('hip-arm-neutral.webp', 'Straight-on reference', 'An arm hangs beside a teal shirt. A narrow strip of gray wall shows between the arm and the waist, and the hand hangs beside the trousers.'),
    image('hip-arm-bent.webp', 'Hand on hip', 'The elbow extends toward image right around a triangle of gray wall. The thumb lies across the teal shirt and the fingers rest against the dark trousers.')
  ]
};

export const fixedShoulderTurn = {
  id: 'fixed-shoulder-turn',
  title: 'Follow the nose shadow above the collar',
  caption: 'Compare left and right within one model’s row. In Three-quarter turn, the nose points toward image right and its shadow reaches the dark cheek. In Three-quarter, face turned back, the nose points toward the key on image left. A shorter shadow sits beside the nose, with more lit skin visible on the image-right cheek. Follow the slant of the collar to check that the shoulders held their angle.',
  images: [
    image('cheek-minus45.webp', 'Female · Three-quarter turn', 'The teal collar slopes down to image right. The nose points right, and the dark shadow beside it meets the darker cheek.'),
    image('face-turn-female.webp', 'Female · Three-quarter, face turned back', 'The teal collar keeps its slant. The nose points left and the shadow beside it is shorter.'),
    image('face-turn-male-start.webp', 'Male · Three-quarter turn', 'Above the angled blue collar, the nose points toward image right. A broad dark patch extends from the nose into the cheek shadow.'),
    image('face-turn-male.webp', 'Male · Three-quarter, face turned back', 'The blue collar keeps its angle. The nose points left and a smaller shadow sits beside it, with more light on the cheek.')
  ]
};

const clamshellFill = {
  focus: {label: 'Chin and neck', x: 50, y: 71, scale: 2.1},
  title: 'Find the lower fill under the chin',
  caption: 'Follow the dark band beneath the jaw. At −2 EV the neck brightens and the jaw still has a clear edge. At −0.5 EV the underside of the chin and nose catch more light. Decide where you would stop. The camera and upper key stay fixed, so the whole face also brightens.',
  images: [
    image('clamshell-upper.webp', 'Upper key A alone', 'Front-facing portrait with shadows below the nose and lower lip, and a dark band across the upper neck.'),
    image('clamshell-lower-fill.webp', 'Upper key A and lower fill B at −2 EV', 'The same face with a brighter upper neck and a shallower shadow below the nose. The jawline is still visible.'),
    image('clamshell-strong.webp', 'Stronger lower fill · B at −0.5 EV', 'The chin blends more closely into the neck. The underside of the nose is lighter and the face is brighter overall.')
  ]
};

const hairAccentFrame = image('hair-accent-on.webp?v=0.8.2', 'A + B + D · Sigma hair accent on',
  'A narrow highlight runs along the image-right crown. A thin highlight reaches the temple. The wall behind the head is dark gray.');

const shoulderRim = {
  title: 'What does D add to the shoulder?',
  caption: 'These matched lab crops enlarge the outer sleeve on image right in the Head and shoulders portrait. A alone leaves a dark outline. Adding D draws a light band around the shoulder while the gray wall stays steady. Use that band as your reference when you test the near-lens card in real photographs.',
  images: [
    image('rim-sleeve-without-d.webp', 'Without D · A alone', 'The outer edge of the teal sleeve is dark against the gray wall.'),
    image('rim-sleeve-with-d.webp', 'Full setup · A + D', 'A pale teal highlight follows the curve at the top of the shoulder and down the outer sleeve. The wall keeps its tone.')
  ]
};

const hairAccent = {
  title: 'Find the small change at the hairline',
  caption: 'Follow the crown from the part toward image right. The snooted Sigma adds a highlight along the hair with a trace of spill on the temple. Watch for a fine line at the ear. To reproduce the pair, choose Load reference setup, the female model with Chestnut hair on, Straight-on reference and Head and shoulders. Select D and compare Without D with Full setup. Add accent to my setup uses your own portrait as the starting frame.',
  images: [
    image('fill-on.webp', 'A + B · Without D', 'The soft key and fill light the face. The dark hair above the image-right ear meets the gray wall with little separation.'),
    hairAccentFrame
  ]
};

const backgroundFlash = {
  title: 'Follow the light onto the wall',
  caption: 'The bare Nikon brightens the gray wall, most visibly on image right. Compare the cheek and the edge of the hair against that brighter background. To reproduce the pair, choose Load reference setup, the female model with Chestnut hair on, Straight-on reference and Head and shoulders. Select C and compare Without C with Full setup. Add background light to my setup keeps your own starting portrait.',
  images: [
    { ...hairAccentFrame, label: 'A + B + D · Without C' },
    image('background-flash-on.webp?v=0.8.2', 'A + B + D + C · Nikon background flash on', 'The wall behind the head and image-right shoulder is lighter. The central cheek and highlighted patch of hair keep their earlier brightness.')
  ]
};

const softboxDistance = {
  focus: {label: 'Nose shadow', x: 51, y: 59, scale: 2.6},
  title: 'Which shadow edge would you keep?',
  caption: 'Check the lit cheek on image left. At nearly the same brightness, follow the shadow down from the nostril toward the lip. Which transition covers more skin? Enlarge the pair if the difference looks small.',
  images: [
    image('softbox-113.webp', 'Near · 1.13 m on floor · 0 EV', 'Tilted head with a bright image-left cheek. The nose shadow has a soft lower edge, and the wall beside the head is dark gray.'),
    image('softbox-225.webp', 'Far · 2.25 m on floor · +2 EV', 'The same cheek stays bright. The bottom of the nose shadow has a narrower transition, and the wall is lighter gray.')
  ]
};

const wallOrCheek = {
  focus: {label: 'Wall and lit cheek', x: 26, y: 54, scale: 2.2},
  title: 'Choose what to match when the light moves',
  caption: 'Look at the gray wall just left of the image-left ear and the lit cheek below the eye on that side. In both far portraits A is 2.25 m away on the floor and 2.05 m high. At +0.9 EV the wall patch nearly matches the near reference. At +2 EV the cheek recovers and the wall is lighter.',
  images: [
    { ...softboxDistance.images[0], label: 'Near reference · 1.13 m · 0 EV', alt: 'The tilted face has a bright cheek below the image-left eye. A patch of dark gray wall sits just left of the ear on that side.' },
    image('softbox-225-wall-match.webp', 'Far · match the wall · +0.9 EV', 'The wall beside the image-left ear stays close to the near reference. The cheek below the eye and the teal shirt are darker.'),
    { ...softboxDistance.images[1], label: 'Far · match the cheek · +2 EV', alt: 'The image-left cheek is bright again. The gray wall beside the ear is visibly lighter than in the near reference.' }
  ]
};

const windowAndFlash = {
  title: 'Separate the shutter change from the flash change',
  caption: 'Follow the cheek on image left and the wall beside it across the two window-only frames. Both darken at 1/160 s. At that same shutter speed, adding A makes the eye on image right visible and brightens the wall too. In frame four, A stays on while the shutter returns to 1/80 s. Compare the daylight on the cheek with frame three. All four frames use the same left-wall window, female model with Chestnut hair on, Straight-on reference and Head and shoulders framing.',
  images: [
    image('window-only-80.webp', 'Window only · 1/80 s', 'Daylight lights the image-left side of the face and shirt. The image-right eye is in deep shadow.'),
    image('window-only-160.webp', 'Window only · 1/160 s', 'The lit cheek, shirt and gray wall grow darker. The nose shadow stays on the same side.'),
    image('window-flash-160.webp', 'Window + A · 1/160 s', 'The softbox adds light to the face and shirt. Both eyes can now be seen, and the wall behind the sitter is lighter.'),
    image('window-flash-80.webp', 'Window + A · 1/80 s', 'Both eyes remain visible. More daylight reaches the image-left side of the face and the wall.')
  ]
};

const leanFromHips = {
  title: 'Read the ear and collar against the hip',
  caption: 'Start at the top of the trousers, then look up to the near shoulder and ear. In the forward lean, both move toward image left and the chin stays level. In the third frame the torso is upright again and the chin tips toward the collar. The +45° camera, crop and single softbox stay fixed.',
  images: [
    image('hip-lean-reference.webp?v=0.7.26', 'Straight-on reference', 'The female sitter stands upright in a teal shirt. Her chin sits above the collar and the waistband and upper thighs are visible.'),
    image('hip-lean-forward.webp', 'Lean slightly forward', 'The head and collar move toward image left over the hips. The chin stays level and the torso slopes forward above the trousers.'),
    image('hip-lean-chin-down.webp', 'Chin forward and down', 'The torso returns upright above the thighs. The face tips down and the gap between the chin and the collar becomes smaller.')
  ]
};

const castShadowView = {
  title: 'Find the head outline on the wall',
  caption: 'Follow the backdrop beside the shoulders. At −15°, the sitter hides most of the cast head. At +10°, its rounded outline appears on image right. Farther down that side, gray wall shows through the opening inside the shadow of the bent arm. Both crops use the same bare flash, Hand on hip pose and camera distance.',
  images: [
    image('cast-shadow-camera-minus15.webp', 'Camera at −15°', 'A sitter in a teal shirt stands with a hand on the hip. A small rounded shadow appears beside the neck on image left. Lit gray wall shows inside the bent elbow on image right.'),
    image('cast-shadow-camera-plus10.webp', 'Camera at +10°', 'A rounded head shadow appears beside the sitter’s image-right shoulder. Farther right, a triangle of lit wall shows inside the shadow of the arm.')
  ]
};

const stationaryHand = {
  title: 'Can the window alone expose the raised fingers?',
  caption: 'Find the two highest fingertips and the eye beside them. Daylight alone records the raised fingers. With the 65 cm softbox alone, more of the iris shows and the thumb casts a narrow shadow beside the eye. These are matching crops of a stationary hand at 1/30 s, f/5.6 and ISO 100. Try the same flash-off check on the part of your sitter that will move.',
  images: [
    image('stationary-hand-window.webp?v=0.7.46', 'Without A · window only', 'Two fingertip edges catch daylight beside the temple. The eye to their right is visible, with a dark iris and a streak of shadow across the brow.'),
    image('stationary-hand-flash.webp?v=0.7.46', 'A only · 65 cm softbox', 'Flash lights the fingertips and shows the brown iris. A narrow shadow runs down the cheek beside the eye.')
  ]
};

const handShadow = {
  title: 'Trace the hand’s shadow down the cheek',
  caption: 'The female model faces the camera in both portraits. Raising the hand beside the image-left temple adds a dark strip down the outside of the lit cheek toward the jaw. The nose keeps its original shadow on image right. Look at visible skin below the eye, clear of the fingers.',
  images: [
    image('hand-down.webp', 'Hand down · straight-on reference', 'The image-left cheek is lit from below the outer eye down to the jaw. The nose casts a shadow to image right.'),
    image('hand-temple.webp?v=0.7.46', 'Hand near temple · same key', 'Fingers sit beside the image-left hairline. The outer cheek beneath them turns darker, with a strip of shadow continuing toward the jaw. The nose shadow stays on the same side.')
  ]
};

const gelSpill = {
  title: 'Find the blue light on the wall and face',
  caption: 'In Lights, select B, the gridded V100 aimed at the gray backdrop. Compare Without B, B only and Full setup at the same camera exposure. On the wall to image right, the blue becomes lighter and grayer when the neutral lights return. Compare the lit cheek in the first and last frames. The pictures use the female model, Straight-on reference and Head and shoulders. The software approximates the gel in RGB and shows direct light. Lock white balance on your camera and test the actual gel and wall.',
  images: [
    image('gel-without-b.webp', 'Without B · neutral lights', 'The AD300 key, Nikon fill and Sigma accent light the sitter. The gray wall is slightly brighter on image right.'),
    image('gel-b-only.webp', 'B only · blue background light', 'The gridded V100 makes a blue patch on the wall behind the head and shoulders. The sitter is a dark silhouette.'),
    image('gel-full.webp', 'Full setup · all four lights', 'The face keeps its earlier skin tone in front of the blue patch. The blue on the wall to image right is less saturated than in the B-only view.')
  ]
};

const viewpointAndCrop = {
  title: 'Two camera marks and one crop',
  caption: 'Compare the second and third frames first. Both use the far camera position. At 170 mm you see the central half-width and half-height of the 85 mm view enlarged. Now compare the first and third portraits. Head size is similar, but the nearer eye and nose sit a little farther apart relative to the visible ear in the closer frame. The head, light and camera aim stay fixed.',
  images: [
    image('camera-near-85.webp', 'Near mark · 1.05 m · 85 mm', 'A close three-quarter portrait with the image-left ear visible and the head turned toward image right.'),
    image('camera-far-85.webp', 'Far mark · 2.10 m · 85 mm', 'The camera has moved back on the same line. More of the torso and gray backdrop surround the smaller face.'),
    image('camera-far-170.webp', 'Far mark · 2.10 m · 170 mm', 'A tighter view of the same far-camera portrait. The head is similar in size to the near portrait, with a subtly shorter eye-to-nostril span relative to the ear.')
  ]
};

const wallBalance = {
  title: 'Compare the wall on both sides of the face',
  caption: 'Look halfway down each frame at two patches of wall equally far from the centre, just outside the shoulders. Start with the face lights alone. Turn on C. The wall on image right brightens more. Now turn on D and compare Without D with Full setup. Bringing in the Sigma makes those patches nearly equal. Check the lit cheek as a control. The pictures use the female model with Chestnut hair, Straight-on reference and Head and shoulders framing. The display shows relative tones; check clipping and lens flare in your own photographs.',
  images: [
    image('high-key-face-only.webp', 'A + B · no wall lights', 'A softly lit face against an even, mid-gray backdrop. Both wall flashes are off.'),
    image('high-key-one-wall-light.webp', 'Add C · one background flash', 'The face is lit by the soft key and fill. The light-gray wall is darker on the left of the portrait than on the right.'),
    image('high-key-two-wall-lights.webp', 'Full setup · two background flashes', 'The wall to either side of the shoulders reaches a similar light-gray tone. The lit cheek and shadow side of the face keep their earlier tones.')
  ]
};

const lowKeyWall = {
  title: 'The nearer wall brightens while the lit cheek holds its tone',
  caption: 'Look just outside the ear on image right. With the wall 1.80 m behind the subject, it is almost black there. At 0.70 m the same dark surface catches more of the key and appears gray. The bright cheek under the image-left eye stays in place at the same brightness. The first two frames use just the gridded 65 cm key. Compare frames one and three for the effect of D at the same wall distance. The bright strip on the temple is spill. In frame four only the aim rises. Notice how little of the hair edge remains. In your room, check how much light the wall also reflects back onto the face.',
  images: [
    image('low-key-wall-180.webp', 'Starting setup · wall at 1.80 m', 'The wall beside the shadow-side ear is nearly black. Light from image left describes the opposite cheek.'),
    image('low-key-wall-070.webp', 'Wall at 0.70 m', 'A charcoal-gray patch now outlines the ear on image right. The bright cheek and forehead retain their earlier tones.'),
    image('low-key-hair.webp', '1.80 m · D at 1.37 m · spill', 'The wall is dark again. D catches the temple and ear on image right.'),
    image('low-key-crown.webp', '1.80 m · D aimed higher at 1.49 m', 'The temple darkens with the beam aimed higher. The outline on the crown is very faint.')
  ]
};

const torsoContours = {
  title: 'Follow the light across the shirt',
  caption: 'The female model holds the same straight-on pose in both crops. At 0°, teal fabric is visible on both sides just above the waistband. At −75°, the side nearest the key on image left stays lit, and the fabric darkens toward the far sleeve on image right. Follow the gap between each arm and the waist to check the outline. Both frames use A’s 65 cm softbox aimed at Upper body, 1.13 m away on the floor and 1.65 m high.',
  images: [
    image('torso-front.webp', '0° · front light across both sleeves', 'Front-lit teal shirt from collar to waistband. Both sleeve hems and both sides of the waist are visible, with a narrow gap between each arm and the shirt.'),
    image('torso-side.webp', '−75° · near sleeve lit, far sleeve shaded', 'The image-left shoulder, sleeve and waist catch light. The shirt darkens across the torso toward the nearly black image-right sleeve. The arm-to-waist gaps keep the same shape.')
  ]
};

const classicShadows = {
  focus: {label: 'Nose and cheek shadows', x: 61, y: 61, scale: 2.4},
  title: 'Follow the nose shadow into the cheek',
  caption: 'Trace the nose shadow toward image right. At −45° a strip of lit skin separates its tip from the cheek shadow. At −57° the shadows meet and a triangular patch of light remains below the eye. Both pictures are the same crop of the female model in Straight-on reference. Move only A’s Direction around subject; the gridded 65 cm box stays at 1.12 m on the floor and 1.70 m high, aimed at Face.',
  images: [
    image('classic-loop-45.webp', '−45° · nose shadow stays separate', 'The shadow points down and right from the nose, with a lighter gap before the outer cheek goes dark.'),
    image('classic-triangle-57.webp', '−57° · shadows meet', 'The nose shadow reaches the darker outer cheek. Above their meeting point, lit skin tapers below the image-right eye.')
  ]
};

const beamCoverage = {
  title: 'Watch the edge of the pool move inward',
  caption: 'The centre of each pool is about equally bright, but the grid lights a patch almost three times as wide as the snoot at mid-frame. Both use the same Nikon flash position, wall aim and output. The angles shown are the workshop’s beam settings. Measure your own accessories on a wall. For softness, look separately at the transition across a shadow cast by an object.',
  images: [
    image('wall-grid.webp', 'Grid · 40° beam', 'An isolated broad gray pool covers much of the wall on image right and fades into darkness at the edge.'),
    image('wall-snoot.webp', 'Snoot · 14° beam', 'A much smaller gray pool falls at the same aim point. Its centre remains about as bright as the gridded pool.')
  ]
};

export const lessonComparisons = {
  'feathering': featheringAim,
  'exposure-control': apertureAndFlash,
  'relative-size': apparentSize,
  'low-key': lowKeyWall,
  'narrow-beams': beamCoverage,
  'classic-shaping': classicShadows,
  'face-body-contours': torsoContours,
  'high-key': wallBalance,
  'camera-perspective': viewpointAndCrop,
  'color-spill': gelSpill,
  'window-flash-balance': windowAndFlash,
  'motion-duration': stationaryHand,
  'place-cast-shadow': castShadowView,
  'lean-from-hips': leanFromHips,
  'first-observation': keyDirection,
  'key-height-study': keyHeight,
  'softbox-distance-study': softboxDistance,
  'distance-falloff': wallOrCheek,
  'posing-and-light': frontAndProfile,
  'hand-shadow-study': handShadow,
  'broad-short-study': broadShort,
  'mood-brief': keyAndFill,
  'two-light-fill': keyAndFill,
  'balance-both-cheeks': cheekBalance,
  'clamshell-beauty': clamshellFill,
  'third-light': hairAccent,
  'rim-flare-test': shoulderRim,
  'four-light-separation': backgroundFlash
};

export const visualStudies = [
  {
    id: 'bounce-surface', title: 'Choose the bounce surface for a portrait',
    eyebrow: 'One-speedlight field exercise', duration: '20 min', presetId: 'single-light',
    labView: 'detail', labPose: 'neutral', labFocus: 'A', labShortcut: 'azimuth',
    labLights: [{id:'A', x:0, y:-1.4, z:1.55, modifier:'bare', size:0.08, beam:90, grid:false}],
    labPreparation: 'Rehearse reading the nose shadow with one bare flash on a stand. Use the camera and a real room for the bounce comparison.',
    relatedLessonIds: ['exposure-control', 'passive-card-fill'],
    summary: 'Keep one speedlight on the camera. Compare direct flash, a side-wall bounce and a ceiling bounce at matched face exposure. Choose the surface that gives the eyes and cheeks the light you want.',
    studyBrief: {
      lookFor: 'Trace the nose shadow. Compare detail under each brow and the tone of the wall beside the same shoulder.',
      change: 'In the lab, move stand A from 0° to −60° to practise reading direction. In the room, leave the flash mounted and swivel or tilt its head toward each surface.',
      keepFixed: 'Keep sitter, camera, framing, exposure, flash head zoom and white balance fixed. Adjust manual flash power to match the same matte patch beside the face.'
    },
    sections: [
      {
        heading: 'Find the patch that lights the face',
        text: 'Swivel the head toward a matte neutral side wall or tilt it toward a neutral ceiling. The area the flash lights becomes a source as seen by the sitter. A patch off to one side can move the nose shadow sideways. A patch almost overhead can leave deep shadows under the brows. Look at the actual eyes and shadow edge before choosing a surface.',
        illustration: {
          src: './assets/lessons/speedlight-bounce.svg', width: 400, height: 575,
          alt: 'Camera and sitter stay fixed. Direct flash faces the sitter. An overhead plan shows a swiveling head lighting a side-wall patch. A side view shows a tilted head lighting a ceiling patch. Light spreads from each patch toward the sitter and elsewhere.',
          caption: 'Follow the flash head to the lit patch, then follow light from that patch to the face. A distant or dark surface may return too little light to match the direct frame, even at full flash power.'
        }
      },
      {
        heading: 'Set a reference you can match',
        text: 'Place a small matte neutral or gray target beside the cheek, facing the camera, and keep its angle fixed. Leave room for it in every frame. On the SB-5000, check the zoom value on the flash after each head turn. Its bounce setting can select wide or tele coverage. Use the same displayed zoom for all three flash frames. Use the same RAW processing to compare an unclipped patch on the target. Adjusting flash power to match that patch lets you judge changes in facial shadow and background spill without guessing how much output the bounce cost.'
      },
      {
        heading: 'Rehearse reading direction in the lab',
        text: 'The reference starts with one bare stand light in front of the face at 0°. In Lights, move A’s Direction around subject to −60°. Keep its floor distance, height and output fixed. Find which side of the nose now carries its shadow. This rehearsal uses a direct stand light. The mounted flash head, illuminated wall or ceiling patch, and resulting exposure belong to the physical test.'
      }
    ],
    exercise: {
      title: 'Compare four frames from one camera position',
      steps: [
        'Seat a sitter near a matte neutral side wall and a low neutral ceiling. Switch off the other flashes. Mount a compatible swiveling speedlight, such as the SB-5000, directly on the Nikon Zf. Use manual flash, a fixed head zoom, manual camera exposure at normal sync and fixed white balance. Mark the camera and sitter. Keep the pose, target and framing fixed for the series.',
        'Frame 1 · Flash off. Make an ambient-only frame. If the face is already strongly lit, lower the room light or choose a new camera exposure and repeat this frame before proceeding.',
        'Frame 2 · Direct. Point the flash head toward the sitter. Set a manual power that leaves the target and lit cheek below clipping. Record the power and the target reading. Note the nose shadow, both eye sockets and the wall beside the shoulder.',
        'Frame 3 · Side wall. Swivel the head toward a patch of neutral wall to one side of the sitter. Allow the flash to recycle, test, and adjust only manual flash power until the target matches frame 2. Record the wall patch and final power. Compare the same facial and background details.',
        'Frame 4 · Ceiling. Tilt or swivel the head toward a ceiling patch in front of the sitter. Match the target again using flash power. Record the patch and power, then pick the frame that gives you the eye detail and shadow direction you want. If full power cannot reach the reference, record the shortfall. To try a different room position or camera exposure, begin a fresh series.'
      ],
      success: 'Your notes identify the patch and power for each flash frame, including any exposure match you could not reach. Point to the sitter’s nose shadow or eye detail to explain why you chose one direction for this portrait.'
    },
    quiz: {
      question: 'The ceiling-bounce frame is darker than the side-wall frame and the eyes look deeply shaded. What would make the comparison fair?',
      options: ['Match face exposure with flash power, then compare brows.', 'Move the sitter toward the wall until the cheeks match.', 'Tilt the head back until the eye sockets brighten equally.'],
      answer: 0, explanation: 'Matching the target separates an overall exposure change from a change in direction. If the eyes remain too dark at matched exposure, try a different bounce patch or use the wall.'
    }
  },
  {
    id: 'hand-shadow-study',
    title: 'Place a hand near the temple',
    eyebrow: 'One-light posing study',
    duration: '8 min',
    summary: 'Raise one hand and follow its cast shadow across the cheek while the head, key and camera hold still.',
    presetId: 'single-light', labFocus: 'A', labShortcut: 'pose', labView: 'detail', labForm: 'feminine', labPose: 'neutral',
    studyBrief: {
      lookFor: 'Trace the lit outer cheek from below the image-left eye toward the jaw. Watch the same patch of skin as the hand comes up.',
      change: 'Choose Find the pose control, then switch from Straight-on reference to Hand near temple.',
      keepFixed: 'Keep Hair and face detail framing, the face direction, A’s 65 cm softbox, its height and position, and the camera exposure fixed.'
    },
    sections: [
      { heading: 'Separate the hand from its shadow', text: 'The fingers enter the outline of the portrait beside the hairline. Farther down, you can still see the surface of the cheek. Less of the softbox reaches that skin with the hand raised. Trace the shadow down toward the jaw, then check the nose to see which part of the lighting pattern stayed in place.' },
      { heading: 'Direct a small gesture', text: 'With a sitter, ask them to brush back a strand of hair, pause comfortably, then relax the fingers. Look through the camera for fingertips covering the eye and for the shadow beside the eye. Have them move the hand a few centimetres while leaving the head still. Choose the gesture that keeps the expression readable.' }
    ],
    exercise: {
      title: 'Keep the key still and change the hand',
      steps: [
        'Open the reference. The comparison uses the female model with Chestnut hair on, Hair and face detail framing and a single softbox on image left.',
        'Choose Find the pose control and switch from Straight-on reference to Hand near temple. Watch the outer cheek beneath the image-left eye, then check the nose shadow. Return to Straight-on reference to verify which shadow disappears.',
        'Choose the male model and repeat the same two poses. Describe the change using a facial landmark you can find on both sitters.',
        'In the studio, take a frame with the hand lowered, then one with relaxed fingers near the temple. Hold head angle, key and camera fixed. Move the hand if its shadow distracts from the eye.'
      ],
      success: 'You can point to a patch of visible cheek shaded by the raised hand and a separate nose shadow that persists in both frames.'
    },
    quiz: {
      question: 'The outer cheek darkens when the hand comes up. Which check best isolates the cause?',
      options: ['Increase the flash output and compare the wall.', 'Lower the hand with the face, camera and key fixed, then compare the same cheek.', 'Turn the head and measure the width of the cheek.'],
      answer: 1, explanation: 'Changing just the arm pose reveals which cheek shadow follows the gesture. The unchanged nose shadow provides a second landmark.'
    }
  },
  {
    id: 'softbox-distance-study', labShortcut: 'distance',
    title: 'Move the softbox back',
    eyebrow: 'One-light field study',
    duration: '12 min',
    summary: 'Move one softbox along the same line and match the lit cheek. Pick the distance that gives the nose shadow the edge you want.',
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'head-tilt',
    studyBrief: {
      lookFor: 'Follow the lower edge of the nose shadow into the lit skin. Which frame shows a wider transition?',
      change: 'Move A back from 1.13 m to 2.25 m on the floor. Raise its centre from 1.65 m to 2.05 m to preserve the angle, then increase Relative output to +2.0 EV.',
      keepFixed: 'Keep the 65 cm softbox at −45°, aimed at Face. Use the same subject, Gentle head tilt, camera, wall and exposure in both frames.'
    },
    sections: [
      { heading: 'Keep the light on the same line', text: 'Distance on floor measures across the floor from the subject. The starting softbox centre sits 40 cm above the Face aim point. When you almost double the floor distance, raising the centre to 80 cm above that point keeps the angle of the arriving light nearly the same. The sitter now sees a smaller bright surface, even though it is still the same 65 cm box.' },
      { heading: 'Match one patch of skin', text: 'Moving the box back reduces the light reaching the face at the original output. Before comparing shadow edges, bring the brightness of the lit cheek back to its starting value. About two stops of extra flash output works for this pair. In a studio, meter or compare a patch of skin clear of highlights and adjust for the actual distance and modifier.' },
      { heading: 'Choose the edge first', text: 'The closer box fills more of the sitter’s view, so the transition under the nose is wider. Backing it away makes that edge crisper. Choose the edge that suits the face, then note the wall tone. Lesson 20 uses these same positions to explore the wall.' }
    ],
    exercise: {
      title: 'Make two portraits with the same cheek brightness',
      steps: [
        'Open the reference setup. It uses Gentle head tilt and Hair and face detail framing. The pictures use Hair on and Chestnut. Only A is on, with a 65 cm softbox, Aim at set to Face, Direction around subject at −45° and Relative output at 0.0 EV.',
        'At the starting 1.13 m Distance on floor and 1.65 m Light centre height, note the cheek brightness, the shadow under the nose and the tone of the wall. Predict what will happen to the cheek if you double the distance without changing power. Set Distance on floor to 2.25 m and Light centre height to 2.05 m. Check your prediction before adjusting output.',
        'Set Relative output to +2.0 EV. Check the lit cheek against the near frame. Trace the lower edge of the nose shadow in both pictures. Where does it fade more gradually?',
        'In the studio, mark two stand positions along the same line from the sitter. Raise the farther softbox to keep it at the same angle from their face. Match the lit cheek with the flash power, then choose a distance for the edge you want. Note the wall tone for lesson 20.'
      ],
      success: 'At similar cheek brightness, you can point to the wider shadow transition and explain which distance you would use for this face.'
    },
    quiz: {
      question: 'You like the cheek exposure but want a softer edge under the nose. You have one fixed-size softbox. What would you try?',
      options: ['Back it away and raise the output.', 'Bring it closer and lower the output.', 'Leave it in place and raise the output.'],
      answer: 1, explanation: 'The closer box appears larger from the face and gives a wider transition. Reduce flash power to restore the cheek brightness before judging the edge.'
    }
  },
  {
    id: 'key-height-study', labShortcut:'height',
    title: 'Read the shadow under the brow',
    eyebrow: 'One-light field study',
    duration: '10 min',
    summary: 'Use the brow, nose and chin to find a key height that leaves the eyes as readable as you want them.',
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'neutral',
    studyBrief: {
      lookFor: 'Follow the lower edge of the brow shadow. Note how much of the upper eyelid it covers and where the chin shadow ends on the neck.',
      change: 'Raise A from 1.65 m to 1.95 m, then 2.30 m. At which height does the brow begin to obscure the eye?',
      keepFixed: 'Use the straight-on pose, Hair and face detail framing, the same face aim, floor position, modifier, output and camera exposure.'
    },
    sections: [
      { heading: 'Read three landmarks', text: 'Start at the lit eye. Can you see the fold of the upper lid beneath the brow? Now find the bottom edge of the nose shadow and the point where the chin shadow meets the neck. Those three landmarks make a more precise comparison than asking whether the whole face looks too dark.' },
      { heading: 'Try height before adding fill', text: 'If the forehead has light but the eyes disappear into the sockets, lower the source in small steps while watching the lid. The useful height will depend on the sitter’s brow and chin angle. If the shadow lands where you want it but is still too deep, that is a good point to start a separate fill experiment.' },
      { heading: 'Account for the stand movement', text: 'When the stand base stays fixed, raising the softbox also moves it farther from the face. Expect the face to darken as the light rises at fixed output. Compare where each shadow lands first. In the real studio, take another pair with the lit cheek exposure matched if you want to judge the shadow shape at similar brightness.' }
    ],
    exercise: {
      title: 'Choose a working height',
      steps: [
        'Open the lab. Source A starts at −45°, 1.65 m high, with a 65 cm softbox aimed at the face. Check that B, C and D are off.',
        'In Lights, set Light centre height to 1.95 m. Check the upper lid on image left. Predict how much of it will still be visible at 2.30 m, then raise the key and check.',
        'Lower A until you like the balance between visible eyelids and jaw definition. Record the height and one shadow that guided your choice.',
        'Repeat with a sitter. Record the centre of the modifier relative to their eye level so you can reproduce the result if they sit or stand.'
      ],
      success: 'You can name the height you chose, show how much of the upper lid remains visible and trace the shadow that separates the jaw from the neck.'
    },
    quiz: {
      question: 'The pose and exposure stayed fixed. Why can the higher frame also look darker?',
      options: ['Moving the key up shortens the pulse at the same power setting.', 'The diffuser looks larger from the face as the stand rises.', 'The light is farther away and strikes at a steeper angle.'],
      answer: 2, explanation: 'With the stand base fixed, raising the head changes both its angle and its distance from the face. The shadow boundaries help you recognize the directional change.'
    }
  },
  {
    id: 'broad-short-study', labShortcut: 'azimuth',
    title: 'Broad and short lighting',
    relatedLessonIds: ['classic-shaping','split-lighting'],
    eyebrow: 'One-light field study',
    duration: '12 min',
    summary: 'Keep a three-quarter pose and compare broad and short lighting by moving one softbox around the sitter.',
    presetId: 'single-light', labFocus: 'A', labView: 'detail', labForm: 'feminine', labPose: 'three-quarter',
    studyBrief: {
      lookFor: 'Trace the cheek that spans more of the frame. Compare its visible ear and outer edge in the two portraits.',
      change: 'Set A’s Direction around subject to −45° and then +45°. Keep the same Distance on floor.',
      keepFixed: 'Use the Three-quarter turn, Hair and face detail framing, and the same key height, face aim, modifier and exposure.'
    },
    sections: [
      { heading: 'Name the cheeks from the camera', text: 'Look through the camera at a turned face. One cheek usually occupies a wider strip between the nose and the outer edge of the face. That is the broad side. Here the nose points toward image right, so the wider cheek and the more visible ear are on image left.' },
      { heading: 'Choose where the eye travels', text: 'Lighting the broad side draws attention to that larger cheek plane. Lighting the short side brings more shadow toward the camera. Follow the transition from ear to cheek to nose in each frame. Either choice can suit the same sitter, depending on which part of the expression you want the viewer to notice.' },
      { heading: 'Repeat the comparison with a person', text: 'Have the sitter fix their gaze on a marker. Put two marks on the floor at equal distances from them, one on each side of the camera axis. Move the same softbox between marks, keep its centre height fixed and aim it at the same place on the face. Check both frames for small head movements before judging the cheek light.' }
    ],
    exercise: {
      title: 'Make two portraits of one head turn',
      steps: [
        'Open the lab with the Three-quarter turn and Hair and face detail framing. Notice which cheek looks wider before checking the light controls.',
        'In Lights, select A. At the reference direction of −45° trace the light from the image-left ear toward the nose.',
        'Move Direction around subject to +45°. Keep Distance on floor, Light centre height, aim and exposure fixed. Compare the cheek rim and the side of the nose.',
        'Record which frame better serves your intended portrait and name the facial feature that led to your decision.'
      ],
      success: 'You can identify broad or short light from the lit cheek and the viewpoint, even if the studio plan is hidden.'
    },
    quiz: {
      question: 'Look from the nose to each ear. Which lighting pattern do you see on this sitter?',
      photos: [image('practice-turned.webp','Find the wider cheek','The nose points toward image right. The wider cheek on image left falls into shadow near the ear. The narrower cheek on image right catches the light.')],
      hints: ['Compare the outer edge of the wider cheek with the cheek on the other side of the nose.', null, 'Look for a sideways difference between the cheeks. Clamshell uses a light above and fill below the lens.'],
      options: ['Broad lighting', 'Short lighting', 'Clamshell lighting'],
      answer: 1, explanation: 'Short lighting places the key on the smaller visible side of a turned face. The name depends on the camera’s view of that face.'
    }
  }
];
