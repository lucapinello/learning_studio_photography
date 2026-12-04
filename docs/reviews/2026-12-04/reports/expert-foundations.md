> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Expert portrait photographer: foundations** (lessons 1 to 18). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 27 screenshots this report cites are in [`../evidence/expert-foundations/`](../evidence/expert-foundations/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Expert review of lessons 01 to 18 (foundations, posing, viewpoint, feathering)

Reviewer: a simulated portrait studio owner and lighting and posing teacher. Finding prefix: EXA.

## 1. Who I am and what I did

In this role I have run a portrait studio for 22 years and I teach lighting and posing workshops. I read faces for a living: where the nose shadow points, what the catchlight says, whether a shoulder or a chin is working for the sitter or against them.

What I exercised, honestly stated:

- **Every word of lessons 01 to 18.** I dumped the lesson objects from `dist/course.js` in Node (99 KB of text) and read all of it: introductions, study briefs, sections, exercises, success lines, quizzes with explanations, captions, alt text and references. I then collected the extra material attached to these lessons in the other modules (book assignments, reading-room entries, practice modules: 120 entries) and read the book assignments and practice prompts in full. I skimmed, but did not read line by line, the 64 reading-room entries that only link out.
- **The live site changed under the panel.** The brief says the live site is byte-identical to the repository at 0.7.50. It no longer is: LIVE now loads `app.js?v=0.7.51`. I checksummed every script and stylesheet: 8 files differ and one file is new (`lesson-introductions.js`, 14.5 KB). I loaded both lesson arrays in Node and compared all 53 lessons field by field: the only content change is a new introduction paragraph per lesson, now shown as the lede in place of the summary. The lab code is unchanged apart from version strings, and the LOCAL mirror still serves 0.7.50. Everything below describes what LIVE 0.7.51 shows; where I cite a source line I checked that the file is identical on LIVE. I also fetched all 47 lesson images and both character files from LIVE and confirmed they are byte-identical to the repository copies I analysed.
- **All illustrations for my range.** 42 raster files and 5 SVG diagrams. I opened every one, built contact sheets and 2x to 3x zooms (the important ones are among the screenshots cited below), measured pixel values, and analysed the two character files directly (pose rotations, scale, materials).
- **LIVE, desktop 1440 x 900.** The rendered text of all 18 lesson pages; full-page screenshots of lessons 01, 02, 03, 06, 07, 10, 15, 16 and 18; figure screenshots of 04, 11, 13, 14 and 17; the home, About and Your kit pages.
- **Lab reference setups on LIVE (software engine, fresh profile) for ten lessons:** 01, 03, 06, 08, 09, 14, 15, 16, 17 and 18. I followed the written steps, saved the portrait canvas before and after each step, and sampled pixels. I added a few teacher's variants to see what the lab can show that the lesson does not ask for. I also ran the lesson 01 setup twice through the default GPU path (software-emulated WebGL in this container, 64 of 64 samples) to compare the two engines.
- **Kit facts.** I checked the Godox, Nikon and Sigma claims in lesson 02 and on the kit page against manufacturer and retailer pages by web search.

What I did not cover: lessons 19 to 53 except where they collide with mine (20, 22, 25, 52, 53), phone and tablet layouts, a hardware GPU, touch input, printing, and the external article links (not reachable from this container). I could not open the third-party PDF behind three of my lessons' references (host blocked here), so my comment on it rests on the URL, the book's publication record and the repository's own notes. I have not photographed anything for this review: every statement about a real set comes from my own practice and from geometry, not from a test shoot.

Screenshot names below (`shots/<name>.png`) refer to the copies in `../evidence/expert-foundations/` (`<name>.webp`).

## 2. Verdict

The physics in these eighteen lessons is honest and almost entirely correct, the one-change-at-a-time method is exactly how I teach, and four of the studies (key height, softbox distance, cast shadow, the apparent-size diagrams) are as clear as anything in print. But as a beginning for someone who has just unboxed an AD300Pro II and a softbox, the block does not yet work: a newcomer is told to "Repeat with a sitter" in lesson 01 and is not told how to get a correctly exposed flash frame, or how to make the flash fire, until lesson 22. Lesson 02 is a laboratory bench test, not a second lesson. The portrait craft is taught so cautiously that the rules a student needs on set are withheld (short lighting narrows a face, the catchlight tells you when the key is too high, show the edge of a hand and not its back), and the pictures cannot carry that craft because the rendered faces have no catchlights, no skin sheen, pure black shadows, one pale skin tone and hands that no posing teacher would show. The lighting-direction half of this range is close to excellent. The posing half needs real photographs and real rules, and seven of the eighteen lessons should be merged into their neighbours.

## 3. What is already excellent (keep it)

1. **"Your experiment at a glance": Look for, Change, Keep fixed.** This three-column brief on every lesson, repeated at the top of the lab, is the best single device on the site. It is how a good assistant thinks. Do not dilute it.
2. **Predict before you move.** Lesson 01: "Make a prediction before touching the stand." This habit separates photographers who learn from photographers who fiddle.
3. **Lesson 04, key height.** The two pictures (1.65 m and 2.30 m) teach exactly the right thing: the nose shadow lengthens toward the mouth, the sockets fill with shadow, the chin shadow drops onto the neck. And the text catches the trap most courses miss: "When the stand base stays fixed, raising the softbox also moves it farther from the face. A darker second frame is expected at fixed output." I checked the geometry: 1.20 m becomes 1.58 m, about three quarters of a stop.
4. **Lesson 08, softbox distance.** Numbers, lab and pictures agree to the decimal. On LIVE the readout says "To aim point 2.39 m · Box spans 15.5° there", +2.0 EV restores the cheek (181 to 182 on the red channel) and the wall rises from 58 to 84. The lesson teaches two effects of one move (edge and wall) and tells the student which is easier to see. That is honest teaching.
5. **Lesson 06 text.** The sections "Softness is not low contrast" and "Spread is a third variable" are correct and rarely said this clearly. The two scale diagrams are accurate: 30.3 and 36.9 degrees at 1.20 m, 43.6 degrees matched at 0.8125 m and 1.00 m. I recomputed all of them.
6. **The lab's angular readout.** "To aim point 1.20 m · Box spans 30.3° there" in the Lights panel is a quiet gem: it turns apparent size into a number the student can chase.
7. **Lesson 17, cast shadow and camera position.** I verified the geometry by hand (the head shadow lands 0.11 m to the right of the sitter on a wall 0.70 m behind; a camera 15 degrees to the left hides it, a camera 10 degrees to the right reveals it). The two pictures are the clearest pair in my range and the quiz tests the idea, not vocabulary.
8. **Scientific humility in lesson 07.** A quiz whose right answer is "This setup showed no clear change at that edge." teaches students not to see what they expect. Keep that attitude everywhere.
9. **Respectful language about bodies.** "Describe a clearer edge or a gentler gradient, rather than judging a body against an ideal." Keep it, and add the craft rules beside it. They are not in conflict.
10. **The record-keeping lesson (05).** Floor plan plus side elevation, with height written relative to the eyes, is how a setup survives until tomorrow. Both diagrams are clean.
11. **Kit research.** Every hardware claim I checked was right: Godox mount on the AD300Pro II with Bowens through the S3 bracket, the SN-04 needing the AD-AS adapter, the S65T's two diffusers, the guide numbers and recycle times. Someone did this carefully.
12. **"Compare your camera photos"** on lesson 07 (three slots: fitted, removed, refitted). Putting the learner's own files beside the reference is the right direction for the whole course.

## 4. Findings, most important first

Each finding has the same id in [`../all-findings.json`](../all-findings.json). "Confirmed on LIVE" means I saw it on the live 0.7.51 site. Source lines were checked to be identical on LIVE.

### EXA-01. There is no first flash frame: exposure and triggering arrive in lesson 22 (improvement, high)

- **Where:** lessons 01 to 21, compared with lesson 22 (`exposure-control`) and lesson 42.
- **Evidence:** lesson 01 step 4 begins "Repeat with a sitter." Lesson 01 also says "Keep camera position, framing, white balance, and exposure fixed during the comparison." and never says how to arrive at an exposure. I searched all 53 lessons. The first starting exposure is in lesson 22: "start at 1/160 s, ISO 100, f/5.6, with Auto ISO off. Take a frame without flash." The trigger chain is explained only in lesson 22 ("The AD300 and V100 have Godox X receivers. The SB-5000 uses your XR"). "Silent mode off" appears only in lesson 42. No lesson explains trigger channel or group, and no lesson gives a starting flash power. Lesson 02 uses "manual exposure at normal sync" as if it had been taught.
- **Why it matters:** this is the first hour of every beginner I have taught. The flash does not fire, or the frame is white, or it is black, or room light contaminates it. A course that sends the learner to the stand in lesson 01 and explains exposure 21 lessons later loses them on day one.
- **Recommendation:** add a "First flash frame" lesson before the current lesson 01, or as lesson 02: (1) mount the head and the box and weight the stand; (2) camera to M, Auto ISO off, 1/160 s, ISO 100, f/8, silent shutter off; (3) flash off, take a frame: it must come out black, otherwise dim the room; (4) trigger on the camera, same channel and group as the head, head in manual; (5) start near 1/8 power and adjust the flash, not the camera, until skin sits right of centre on the histogram without clipping; (6) write the result down as a personal starting point. Move the essentials of lesson 22 here and leave lesson 22 for the stop arithmetic.

### EXA-02. Lesson 02 is a bench test of the two older speedlights, not a second lesson (improvement, high)

- **Where:** `#lesson/know-your-lights`.
- **Evidence:** "For a numeric comparison, average one unclipped, black-level-corrected linear RAW channel in each square. Subtract each square’s no-flash baseline. Divide edge by centre only when both corrected readings are clearly above noise." The exercise compares only the SB-5000 and the Sigma EF-530 inside the 80 cm box (the field record has exactly those two columns), runs five procedures including three timed recycle trials per flash, and is labelled 25 min. The 0.7.51 introduction asks "Which flash would you put inside a softbox for a busy portrait session?" For this kit the answer is the AD300Pro II (300 Ws, 0.01 to 1.5 s recycle, bare tube, modelling lamp), and the lesson never tests it.
- **Why it matters:** it is correct metrology and the wrong lesson. A newcomer needs four things about each light: how to switch it to manual, how to set its power, how to make it fire from the camera, and what goes on the front of it. Nobody needs linear RAW channels before they have lit a face.
- **Recommendation:** rewrite lesson 02 as hands-on familiarisation: one card per light (power control and range, how it is triggered, which modifiers mount and with which bracket, modelling lamp or not), ending with a four-line personal exposure table ("this light, this box, 1.2 m: f/8 at what power?"). Move the present patch test to an optional appendix called "Bench tests" and say plainly that it needs RAW analysis software and about 90 minutes.

### EXA-03. Lesson 15 compares broad and short light unfairly and withholds the rule everyone needs (improvement, high)

- **Where:** `#lesson/broad-short-study`, images `cheek-minus45.webp` and `cheek-plus45.webp`, lab pose "Three-quarter turn".
- **Evidence:** I read the pose out of both character files: the "three-quarter" clip turns the body 25 degrees and leaves the head only 13 degrees from the camera axis. The study then puts the key at -45 and +45 degrees, mirrored about the camera and not about the nose. So the "Broad light" frame is lit from 58 degrees off the nose (half the face in shadow, nose shadow across the far cheek) and the "Short light" frame from 32 degrees off the nose (a gentle loop on the mask of the face while the near ear goes dark). The pair mixes two variables: which side is lit, and how far round the light is. On LIVE I added the fair comparison: with the key at +71 degrees (58 degrees off the nose on the other side) the lab shows textbook short lighting, the broad cheek in shadow with a lit triangle (`shots/sheet-lab-l15.png`, third frame). The text meanwhile says: "Either choice can suit the same sitter, depending on which part of the expression you want the viewer to notice." The new introduction promises the student will "see how the balance of light and shade changes the apparent width of the face", and nothing in the lesson says which way.
- **Why it matters:** this is the most used decision in portrait lighting. Short lighting turns the shadow side toward the camera and makes a face read narrower and more sculpted. Broad lighting makes it read wider and flatter. A student who finishes this lesson cannot say that, and the pictures suggest that broad is the dramatic one.
- **Recommendation:** (1) use a real head turn of 35 to 45 degrees for this study; (2) mirror the key about the nose, or better, keep the light still and turn the face from one side to the other, because that is how it is done on set ("nose toward the light is short, nose away from it is broad"); (3) state the working rule and its exceptions in plain words: short light for most faces and for round faces, broad for a narrow face, to keep spectacle reflections away, or for a flatter and lighter look; (4) keep the neutral language about choice, after the rule.

### EXA-04. No rendered eye has a catchlight and no skin has a highlight (defect, high)

- **Where:** every portrait render in lessons 01 to 18; `dist/character-model.js:31`; `dist/mesh-cpu-renderer.js:215`; the lab portrait in both engines.
- **Evidence:** I scanned all 42 raster files of my lessons. In the 39 portrait renders not one pixel reaches 225 in all three channels, and the brightest pixel in every file is lit skin (highest channel value anywhere: 214). The zoom of lesson 03's 0 degree and -30 degree frames shows maroon irises, flat sclera and no highlight (`shots/zoom-lesson03-eyes-no-catchlight.png`). The cause is in code: `mat.roughness=clamp(finite(mat.roughness,.6),.32,.95)` raises the eye material from its authored 0.13 to 0.32, and the software shader adds specular light with a weight of 0.035. On the GPU path (LIVE, 64 of 64 samples) the eyes show a pale patch on the side of the iris opposite the light: lower right for a key at upper left, bottom for a key above the lens (`shots/sheet-gpu-eyes-zoom.png`). Lesson 03's card says "The nose shadow, cheek shadow, and catchlights reveal where the light actually is." Its exercise says "Check catchlights in your camera photographs.", which concedes that the pictures cannot show one. The word catchlight appears in 5 of 53 lessons and is explained in none of my 18.
- **Why it matters:** the catchlight is the most reliable record of a key light there is. Its clock position gives direction and height, its shape gives the modifier, its size gives apparent size. It is also what makes a portrait look alive. I teach key height with one sentence: raise the light until the catchlight leaves the eye, then bring it back to 10 or 2 o'clock. None of that can be shown here, and maroon irises without a glint are the main reason the faces look uncanny.
- **Recommendation:** exempt the eye material from the roughness clamp and draw a true mirror reflection of each area light on the cornea (in the software renderer: reflect the view ray at an eye hit and test it against each softbox disc, which is cheap). Make it crisp and correctly placed. Change the iris to a neutral hazel or grey. Then use it: add a catchlight clock to lessons 03 and 04 and a zoomed eye inset to the lab.

### EXA-05. No safety or rigging guidance anywhere, while lesson 01 sends a softbox to 2.30 m over a sitter (improvement, high)

- **Where:** all lessons; lesson 01 step 3 and lesson 04 step 2.
- **Evidence:** I searched all 53 lessons and every live script for sandbag, counterweight, ballast, topple and boom. No lesson contains any of them. The only mention is a reading-room kit note: "No stands, booms, or ballast have been confirmed." Lesson 01 says "Now raise Light centre height from 1.65 m to 2.30 m." and then "Repeat with a sitter." An AD300Pro II on an S3 bracket with the S65T is roughly 2 kg at the top of a stand whose tilt joint must sit near 2.5 m, leaning toward a seated person.
- **Why it matters:** a top-heavy stand falling on a sitter is the classic small-studio accident. In my workshops nobody raises a light above head height without weight on the stand.
- **Recommendation:** put four lines in the first lesson and repeat them wherever a light goes above 2 m: weight the base (a sandbag over the leg that points toward the load), point one leg under the softbox, raise the thick sections first, never leave a raised stand unattended with a sitter beneath it. Add "do not fire a bare flash into eyes at arm's length" and "rest speedlights after bursts at full power".

### EXA-06. The 2.30 m key height cannot be reached in an ordinary room, and the lab hides that (defect, medium)

- **Where:** lessons 01 and 04; lab, Room and windows, Ceiling height; Lights, Light centre height.
- **Evidence (confirmed twice on LIVE, from the lesson 01 and lesson 04 labs):** I set Ceiling height to 2.4 m. The Light centre height maximum became 2.30 (ceiling minus 0.10 m), the control accepted 2.30 and no warning appeared anywhere in the lab (`shots/lab-l01-ceiling24-page.png`). A 65 cm box aimed down 43 degrees at eyes 1.25 m high has its top rim 0.24 m above its centre, at 2.54 m, and the flash head behind the box rises higher still when the box tilts down. In a room with a 2.4 to 2.5 m ceiling the instructed position is impossible. The lab's default room is 2.8 m high, so the lesson pictures never meet the problem.
- **Why it matters:** the owner may hit the ceiling in lesson 01 and wonder what they did wrong.
- **Recommendation:** teach the angle, not the number: "about 45 degrees above the eye line". Tell learners with low ceilings to lower the sitter (a low stool, or a cushion on the floor) or to bring the stand closer: at 0.9 m on the floor the same angle needs a centre height of only about 2.1 m. In the lab, limit a softbox centre to the ceiling minus half its diameter and show a one-line note when a light is close to the ceiling.

### EXA-07. The keystone concept, apparent size, is demonstrated with a change nobody can see (improvement, high)

- **Where:** `#lesson/relative-size`, exercise step 1 and the lab.
- **Evidence (confirmed on LIVE, repeated on the mirror with the identical result):** step 1 says "Change Softbox diameter from 65 cm · S65T to 80 cm · Lapgood." I did. The two lab portraits differ by a mean of 0.85 levels out of 255 per channel, and the nose-shadow edge (10 to 90 percent) widens from 12 px to 14 px (`shots/sheet-lab-l06.png`). The same position with Modifier set to Bare gives a 2 px edge, a crisp chin shadow and a completely different face. The lesson has two diagrams and no picture of a face. 30.3 against 36.9 degrees is a 22 percent change, and in my experience students do not reliably see softness differences below about a factor of two.
- **Why it matters:** this is the idea the whole course leans on, and its first experiment teaches the learner that size makes no visible difference.
- **Recommendation:** open with the big contrast (bare flash, then the 65 cm box, same position, cheek matched) as a rendered pair and as lab step 1. Then the 65 against 80 comparison, described as the subtle case. Then the matched-angle exercise. Fold lesson 07 in as an optional experiment and send the reader straight on to lesson 08.

### EXA-08. "Three-quarter turn" is a 25 degree body turn with the head 13 degrees off camera (defect, medium)

- **Where:** lab Pose selector; lessons 10, 15 and 16; `dist/pose-directions.js:40` (`const threeQuarter = {bodyYaw: radians(25), headYaw: radians(13)};`); both character files.
- **Evidence:** direct analysis of `portrait-female.glb` and `portrait-male.glb`: the "three-quarter" clip differs from "neutral" in exactly two bones, Root (25 degree yaw) and head (counter-rotated so the face ends 13 degrees from the camera axis). Arms, shoulders and weight are unchanged, so the figure turns like a statue on a turntable.
- **Why it matters:** in portrait language a three-quarter view of the face is about 45 degrees (the far ear gone, the far eye near the edge of the face, the nose still inside the cheek line), and a three-quarter turn of the body is about 45 degrees. Thirteen degrees is what older books call a seven-eighths view. A student who learns "three-quarter" from this selector will under-turn every sitter, and the broad and short study built on it is weak for the same reason.
- **Recommendation:** make the pose a real three-quarter (body about 40 degrees, face 35 to 40 degrees) and offer the present one as "Slight turn". Add the two rules that go with the view: keep the nose inside the far cheek line, and keep a sliver of skin beyond the far eye.

### EXA-09. "Chin forward and down" only nods the head 9 degrees (defect, medium)

- **Where:** lab Pose selector; lesson 10 figure `chin-pitch-both-rigs.webp`; lesson 13.
- **Evidence:** in both character files the "chin-down" clip differs from "neutral" in one channel only, a 9 degree pitch of the head bone. Nothing moves forward. The selector cue reads "Bring the chin gently forward, then a little down." The lesson 10 picture labelled "Chin forward and down" shows the chin tucking toward the collar with less neck visible (`shots/sheet-lesson10-chin.png`).
- **Why it matters:** the forward part is the whole technique: forehead and jaw go toward the lens first, which tightens the skin under the jaw, then a small tip down. A plain tuck does the opposite on a real person and compresses the neck. The picture teaches the wrong half of the cue.
- **Recommendation:** either rename the pose "Chin down" or author the forward movement (neck and head forward 2 to 3 cm, then a 5 degree tip) and show it from the side as well as from the front.

### EXA-10. The reference key is low for the patterns it names, and the height rule is given in centimetres (improvement, medium)

- **Where:** lesson 03 text and comparison labels; the reference preset (key centre 1.65 m, eyes 1.25 m, 1.13 m away).
- **Evidence:** "begin with the light centre roughly 30–50 cm above the eyes". At the lesson's own distance that is 15 to 24 degrees of elevation, and the reference is 19.5 degrees. The frame labelled "−30° · loop lighting" shows a nose shadow that runs sideways along the nostril. On LIVE I raised the same key to 2.05 m (35 degrees): the shadow turned into the classic small loop pointing at the corner of the mouth (`shots/sheet-lab-l03.png`, third frame). Lesson 04, the height lesson, never mentions the catchlight.
- **Why it matters:** centimetres only mean something at one distance. A learner who keeps the light 40 cm above the eyes at 2 m has it 11 degrees up, which is close to flat.
- **Recommendation:** state the height as an angle (30 to 45 degrees above the eye line as the classical start, somewhat lower for a big box close in) with two checks the student can see: the nose shadow points down toward the mouth corner and never crosses the lip line, and the catchlight sits near 10 or 2 o'clock. Re-render the lesson 03 loop frame at about 35 degrees or relabel it.

### EXA-11. Lesson 11's two pictures show rendering and rig artefacts, not posing (defect, medium)

- **Where:** `#lesson/crossed-arm-view`, `crossed-arm-left.webp` and `crossed-arm-right.webp` (confirmed on the LIVE page, `shots/live-figure-crossed-arm-view.png`).
- **Evidence:** both frames show a streaked dark-brown patch roughly 50 to 60 px wide (in the 400 px image) on the lower forearm beside the hand. It is a banded shadow, and it reads as a patch of fur (`shots/zoom-lesson11-forearms.png`). The upper hand grips the forearm with four splayed, hooked fingers. In the +32 degree frame two or three fingertips of the tucked hand poke out from under the upper forearm, and the near shoulder reads as a bulging dome because its shadowed half is solid black against the wall (`shots/zoom-lesson11-crossed-arms.png`).
- **Why it matters:** this lesson is about hands and wrists. Hands are the hardest thing in posing and the first thing a generic rig gets wrong. A student learns nothing graceful from these frames and may learn to accept ugly hands.
- **Recommendation:** replace both pictures with real photographs (two frames of one person from two camera marks is a ten minute shoot), or cut the lesson and keep its idea as one paragraph in lesson 10.

### EXA-12. The posing block teaches how to detect a pose change, not what the pose is for (improvement, high)

- **Where:** lessons 09 to 14.
- **Evidence:** lessons 11 to 14 are four micro lessons of 8 to 10 minutes whose success lines are diagnostic ("You can pick out the lean from the shoulder’s movement over the hip"). The rules a posing student needs appear in none of them. I searched the lessons for the nose and cheek-line rule (0 lessons) and for "slim" or "narrow" applied to a face (0 in this block). The lesson 11 quiz makes "show its broad back" the stated goal for a hand, where classical practice prefers the edge of the hand. Lesson 10's reference pose is a figure square to the camera with arms hanging and fingers splayed, the stance a posing teacher corrects first, and the text never says so. Every lesson says "sitter" and lesson 03 says "seated subject", yet every figure stands and no lesson teaches a seated pose. The pictures of hands (on the hip, at the temple, crossed arms) are stiff flat hands (`shots/sheet-lesson14-hand.png`).
- **Why it matters:** students do not need help noticing that a shoulder moved. They need to know why to ask for it and what words to use.
- **Recommendation:** merge 09, 11, 12, 13 and 14 into a rewritten lesson 10 with four drills, each with a reason and a spoken cue: turn the body away from the key and the face back toward it; let the near shoulder drop; lean toward the lens from the hips, forehead first; give the hands something to do and show their edge. Add the seated portrait (front edge of the stool, feet staggered, long spine, lean over the belt). Add the standard views of the face (full, three-quarter, profile) with the nose and far-eye rules. Illustrate with real photographs.

### EXA-13. Lesson 16 proves the perspective rule with a pair that barely differs, and skips camera height (improvement, medium)

- **Where:** `#lesson/camera-perspective`; lab Camera tab.
- **Evidence:** the lesson's pair is 1.05 m against 2.10 m, both framed tight. By geometry the nose-to-ear magnification changes by about 8 percent, and the success line itself says "one modest change". On LIVE I set 35 mm at 0.45 m against 135 mm at 1.75 m (same head size): the near frame shows the big nose, small ear and looming shoulders every teacher uses to make this point (`shots/sheet-lab-l16b.png`). Camera height gets one clause, "Camera height changes the viewing level". I set 1.75 m and 0.85 m in the lab and the two frames show exactly the craft that is missing (high camera: eyes and forehead, smaller jaw and body; low camera: jaw and nostrils, bigger body). The course's standard face view, "Hair and face detail", puts the camera 0.95 m from the sitter with an 85 mm lens.
- **Why it matters:** the rule is stated correctly ("Camera position determines geometrical perspective.") but a student has to feel it once to believe it, and camera height is half of viewpoint.
- **Recommendation:** lead with the dramatic pair, then the modest realistic one. Add a second study on camera height with rules of thumb (lens at eye level or slightly above for head and shoulders, chest height for three-quarter length, waist height for full length; higher slims and favours the eyes, lower adds weight and authority). Give working distances: about 1.5 to 2.5 m for head and shoulders, which is why 85 to 135 mm lenses are portrait lenses. Consider 135 mm at about 1.7 m as the default close view so the camera is not inside the softbox's space.

### EXA-14. The feathering study changes a dark wall by half a stop (improvement, medium)

- **Where:** `#lesson/feathering`, its three images and the lab.
- **Evidence (confirmed on LIVE):** at +1.20 m aim offset the lit cheek goes from 179 to 177 and the wall left of the temple from 58 to 49 on a 0 to 255 scale (58 to 48 in the lesson images). That is about half a stop on a wall that is already dark grey, and the three frames look alike at page size (`shots/sheet-lab-l18.png`). With Fabric grid on, the same turn takes the wall to black. The lesson covers horizontal feathering only.
- **Why it matters:** the text is right and careful ("Feathering therefore does not guarantee softer shadows.") but the student sees almost nothing happen.
- **Recommendation:** stage the study where feathering earns its keep: the sitter 0.7 to 1.0 m from a mid-grey or white wall, or a gridded box, so the wall moves by a stop or more. Add the two uses professionals rely on daily: tilting the box up or down to take light off a white shirt or a bald head, and feathering the key toward a reflector on the shadow side so one light does two jobs. Keep the two-target exercise. It is good.

### EXA-15. Lesson pictures come from the direct-light engine: shadows are RGB 0 and differ from what the default lab shows (improvement, medium)

- **Where:** all renders in my range (`scripts/render-lesson-studies.mjs` uses the software renderer); the lab's default engine.
- **Evidence:** shadow areas in the lesson images measure (0, 0, 0) while the wall behind is 54 to 58. For the lesson 01 setup on LIVE the GPU path gives (69, 55, 45) beside the nose and (48, 39, 31) on the neck, where the software path gives (28, 23, 19) and (14, 10, 8), with equal lit values (`shots/sheet-gpu-compare.png`). The GPU numbers were measured under software-emulated WebGL in this container, so treat the exact values as indicative. The difference in kind (bounce fill against none) is by design.
- **Why it matters:** a learner whose browser runs the default GPU engine should see a softer, filled face in the lab (that is what the emulated GPU path shows here) and a cut-out black shadow in the lesson, and in a small room with pale walls their own photograph will look like neither. Lesson 01 warns about "room bounce" once, in passing.
- **Recommendation:** render the lesson pictures with a modest, stated amount of room fill (the lab already has a "Room ambient fill" control) or with the GPU engine, and say in lesson 01 what a white-walled room does to the shadow side and how to check it (turn the flash away from the sitter and look at what still arrives, or hang black cloth).

### EXA-16. Two pale faces and nothing else (improvement, medium)

- **Where:** lab Model selector (two options); all illustrations.
- **Evidence:** the character files record the same blend for both models (caucasian 0.75, african 0.10, asian 0.15) with the materials "young_caucasian_female" and "young_caucasian_male2". Lit cheek values are about (193, 177, 164) in every picture. The lab offers hair tone but not skin tone.
- **Why it matters:** exposure, contrast and above all the role of highlights change with skin tone. On deep skin the highlights carry the form, which is exactly what this renderer cannot draw. A free public course on lighting faces should not teach only one kind of face.
- **Recommendation:** add at least two deeper skin tones as material variants, with a proper highlight term, and a short section on exposing and shaping deep and very pale skin.

### EXA-17. The lab never shows the stand or the softbox in the camera's view, so the 0 degree exercises cannot be done as written (improvement, medium)

- **Where:** lessons 03 and 09 (key at 0 degrees with the camera in front); lab portrait.
- **Evidence (confirmed on LIVE):** in `#lab/face-body-contours` the key sits at 0 degrees, 1.13 m from the sitter, between the camera (2.1 m) and the sitter. I lowered it to 0.95 m, onto the lens axis (camera height 0.89 m). The portrait still shows the sitter unobstructed (`shots/sheet-lab-l09.png`). Lesson 03's exercise says "Photograph the sitter with A at 0°, −30°, −60° and −90°. Keep the floor distance and height fixed." With a straight stand at 0 degrees the pole is in the middle of the frame, and in the close view the photographer's head blocks the lower part of the box.
- **Why it matters:** the first real frame of lesson 03 fails for a reason the lab cannot reveal.
- **Recommendation:** say how it is done: put the stand just beside the lens and reach over with a boom arm, or raise the box and shoot from under it, or accept 5 to 10 degrees off axis. In the lab, draw lights that fall inside the frame (a flat silhouette is enough) or flag "light A is in the picture".

### EXA-18. The order: the classic one-light patterns are scattered over lessons 03, 15, 25, 52 and 53, and lesson 08 is repeated as lesson 20 (improvement, high)

- **Where:** the numbered path; the home page "Classic setups" row.
- **Evidence:** butterfly is lesson 52 and split is lesson 53, after the capstone (51). Loop and Rembrandt are lesson 25. Broad and short is lesson 15. Lesson 20 repeats lesson 08's experiment exactly (1.13 m to 2.25 m, 1.65 m to 2.05 m, +2.0 EV, "Gentle head tilt") and asks a second question of the same pictures. Six posing lessons (09 to 14) sit between softbox distance (08) and the next lighting idea (15).
- **Why it matters:** the project log (`docs/QUALITY_PLAN.md`) says 52 and 53 were appended to preserve the first 51 numbers. For a learner the numbers are the path. The patterns are the vocabulary of every book in the reading room and they belong in week one.
- **Recommendation:** see "What I would teach differently" for the full order. In short: direction and height, then the four patterns on a full face, then facial views with broad and short, then quality (size, distance together with falloff, feathering), then viewpoint, then posing. Keep the lesson ids and change the path order.

### EXA-19. Three lesson references deep-link to a full PDF of a commercial book on a personal website (defect, medium)

- **Where:** references of lessons 04, 08 and 18 in `course.js` (a PDF on a personal website, with `#page=76` and `#page=28` anchors; the address is in the cited source files); `book-reading.js`; `SOURCES.md` line 113 ("supplied PDF").
- **Evidence:** the cited work is Christopher Grey's Studio Lighting Techniques for Photography, a 127 page Amherst Media paperback (ISBN 9781584282716) that is still sold. The link target is neither the publisher nor the author. I could not open the host from this session, so I cannot confirm what the file contains today. The site's own page references run to printed page 116, which indicates the whole book.
- **Why it matters:** a public teaching site that sends readers to what looks like an unlicensed copy of an in-print book takes on a legal and reputational risk it does not need, and it is unfair to an author this course leans on.
- **Recommendation:** cite the book by title, edition and page, link to the publisher or a library record, and remove the PDF link everywhere.

### EXA-20. Every exercise assumes a patient sitter, and none mentions a stand-in, a tripod or a large screen (improvement, medium)

- **Where:** exercises of lessons 01 to 18.
- **Evidence:** 13 of the 18 exercises call for a sitter. "stand-in" first appears in lesson 37. A tripod is first mentioned in lesson 33, although every comparison needs a fixed camera. Reviewing on a computer or tablet is mentioned in no lesson, while lesson 07 asks the learner to compare shadow-edge widths "at the same magnification". The best advice on this point is hidden in a book assignment: "Sit on the subject’s mark and make a self-timer frame with one key." Durations (8 to 25 min) cover the reading and the lab, not the studio half; lesson 03 asks for seven lighting positions with a person in 20 minutes.
- **Why it matters:** beginners practise alone. Seven lighting positions, each with the stand moved and the box re-aimed, is a lot to ask of a friend, and judging a nose-shadow edge on a camera screen is guesswork.
- **Recommendation:** in the first lesson offer three ways to practise without a model (yourself with the self-timer or the phone app, a wig head, a patient relative for the final frame only), require a tripod for every comparison, and recommend reviewing on a laptop or tablet. Show two durations per lesson, for example "lab 15 min, studio 40 min".

### EXA-21. Lesson 10 reads like a control manual (improvement, medium)

- **Where:** `#lesson/posing-and-light`, body sections; also lessons 11 to 13.
- **Evidence:** "Choose Reset starting setup for the female model in Upper body framing and Straight-on reference. In Lights, select A. Move Direction around subject from −45° to +45° and change Aim at from Face to Upper body." All four sections of lesson 10 open with instructions of this kind, and the page is 7,528 px tall on desktop. Lesson 12 has to explain its own label: "Straight-on reference names the relaxed pose in the selector."
- **Why it matters:** the reader came to learn why a turned shoulder matters and has to dig for it between button names.
- **Recommendation:** lesson text teaches the idea and the words to say to a person. Lab clicks live in the lab guide and the exercise steps. Rename "Straight-on reference" to "Neutral stance".

### EXA-22. Figure scale and framing labels (improvement, low)

- **Where:** `dist/character-model.js:26` (`const scale=1.25/Math.max(.1,faceHeight)`), lab Framing selector, About page.
- **Evidence:** the female model is 1.495 m raw and is scaled by 0.90. The male is 1.62 m raw and is scaled by 0.83. Both stand about 1.34 m tall so that the eyes sit at 1.25 m, and the male head ends up smaller than the female head. "Upper body" framing spans 1.25 m and shows the figure from the knees up. The About page discloses the "teaching scale"; the lessons that give camera distances and lens lengths (11, 13, 16) do not.
- **Why it matters:** a life-size adult fills these frames 10 to 20 percent more tightly, and "upper body" means waist-up to most photographers.
- **Recommendation:** seat life-size figures on a stool instead of shrinking standing ones, or add one line to lessons 11, 13 and 16. Rename "Upper body" to "Three-quarter length" and "Hair and face detail" to "Close-up".

### EXA-23. Lesson 07 looks for the diffuser's effect where it is smallest (improvement, low)

- **Where:** `#lesson/front-diffuser-test`.
- **Evidence:** the exercise fixes on "a clear, unclipped matte cheek patch" and "the lower nose-shadow edge". On a double-diffused 65 cm box the visible changes when the front panel comes off are a hotter centre, harder and brighter highlights on skin, a changed catchlight and a different spill pattern. The shadow edge changes least. The lab cannot model any of it: "The lab has no separate diffusion-panel controls."
- **Recommendation:** make it an optional experiment inside lesson 06 and add a second thing to look at: the highlight on the forehead and the reflection in the eye.

### EXA-24. No method for laying out angles and distances on a real floor (improvement, low)

- **Where:** lessons 03, 05, 08 and 15.
- **Evidence:** "Photograph the sitter with A at 0°, −30°, −60° and −90°. Keep the floor distance and height fixed." "Put two marks on the floor at equal distances from them". Nothing says how.
- **Recommendation:** one boxed tip in lesson 03, reused later: tie a string to the chair leg and knot it at 1.2 m, swing it and put tape on the floor at 0, 30, 60 and 90 degrees (a folded sheet of paper gives 90 and 45; thirds of the right angle by eye are good enough here). Measure light-to-cheek distance with the same string. Take a phone picture of the whole set before moving anything: it is the fastest record there is, and it belongs in lesson 05.

### EXA-25. Quizzes are sound but most can be answered without the lesson (improvement, low)

- **Where:** quizzes of lessons 01, 02, 09, 10, 16 and 18.
- **Evidence:** distractors such as "Four flashes cannot be synchronized", "The flash brand", "Add three more lights at once" and "Only when all four flashes are active". I found no wrong answer key and no wrong explanation in any of the 18 quizzes. The better ones (04, 08, 12, 13, 17) ask the learner to reason from a picture.
- **Recommendation:** replace throwaway options with the mistakes students really make (lesson 16: "The longer lens flattens the face"; lesson 18: "Yes, the edge of a softbox is softer than its centre") and, where possible, ask from a picture.

### EXA-26. Idea: publish "shot in the studio" pairs beside the renders (idea, high)

- **What:** for the ten or twelve comparisons that carry this range (key direction, key height, bare against box, near against far, broad against short, close against distant camera, high against low camera, hand near the face, crossed arms, feathered against direct), the owner photographs the pair with the real kit and the page shows it next to the render with a small "shot in the studio" tag and the settings.
- **Why:** it fixes at one stroke what the renderer cannot do (catchlights, skin, hands, room bounce, expression), it proves the exercises work with the named kit, and it turns the owner's own learning into the site's best content. The lesson 07 photo slots already point this way. A self-portrait with the self-timer or a sitter who has given written consent is enough.
- **First step:** one afternoon, one sitter, lessons 03, 04, 06 and 15.

### EXA-27. Idea: a "sitter's view" inset and a catchlight clock in the lab (idea, medium)

- **What:** a small round inset that looks from the sitter's cheek back toward the lights. A softbox appears as a disc of its true angular size, a bare flash as a dot, and the walls and ceiling as the room they are. Beside it, an eye close-up with a clock face showing where each light's reflection falls.
- **Why:** it makes "apparent size" visible without any face rendering at all, it shows why moving a box back hardens the light, and it gives the learner the same check I use on set: look at the eye. The geometry is already computed for the "Box spans 30.3° there" readout.

### EXA-28. Idea: one lesson on corrective lighting and posing (idea, medium)

- **What:** a single reference lesson with a table: round face (short light, three-quarter view, slightly high camera), narrow face (broad light or full face), deep-set eyes (lower the key until the catchlights return), spectacles (raise the key or move it round, tip the frames down a few millimetres, check from the camera), prominent nose (face the lens, lower the key a little, longer lens), soft jawline (forehead toward the lens, camera slightly high), bald head (no hair light, feather the key down, lower camera), strong skin texture (bigger and more frontal source).
- **Why:** this is the content of the classical portrait books in one page, it is what people search for, and the lab can demonstrate most of it once a real three-quarter view and a camera-height control are in the lessons.

## 5. Top 5 changes I would make first

1. **Give the newcomer a first flash frame.** A new opening lesson (camera to M, 1/160 s, ISO 100, f/8, black frame without flash, trigger, starting power, weight on the stand), and lesson 02 rewritten as hands-on familiarisation with a personal exposure table. Findings EXA-01, EXA-02, EXA-05.
2. **Put the catchlight back in the eye and teach with it.** Fix the eye material and draw a true reflection of the light, change the iris colour, add a catchlight clock to lessons 03 and 04, and state key height as an angle with the two visible checks. Findings EXA-04, EXA-10, EXA-06.
3. **Rebuild lesson 15.** A real three-quarter view, a fair comparison made by turning the face, and the rule in plain words: short narrows, broad widens. Findings EXA-03, EXA-08.
4. **Reorder and merge.** Butterfly, loop, Rembrandt and split straight after key height; lesson 06 opened with bare flash against softbox; lessons 07, 08 with 20, 09 and 11 to 14 merged as listed in the scorecard. Findings EXA-18, EXA-07, EXA-12.
5. **Real photographs where the rig fails.** Hands first (lessons 11 and 14), then the posing core and the ten key lighting pairs. Findings EXA-11, EXA-12, EXA-26.

## 6. Bigger ideas that would make this amazing

- **Studio pairs, a sitter's-view inset with a catchlight clock, and a corrective lighting lesson** (EXA-26, EXA-27, EXA-28 above).
- **A small-room default.** Most readers work in a 3 x 4 m room with a 2.4 m white ceiling. A "small room" switch that sets those walls, turns on realistic bounce and enforces the ceiling would make the lab predict the learner's first photograph instead of a black studio's.
- **A printable floor template and session card.** One page per lesson: the arc with tape marks, the frames to make, the two durations, the kit, a place to write power and aperture. The print button already exists.
- **Two faces more.** One deep skin tone and one older face with texture would do more for credibility than any further refinement of the present two.
- **"Say this" lines.** Every posing drill should end with the sentence to say to a real person. The pose selector's cue lines ("Bring the chin gently forward, then a little down.") are a start; they belong in the lesson text.

## 7. Lesson scorecard

Sections 7 to 12 are the role-specific sections my brief asked for.

Scores run from 1 (poor) to 5 (excellent). "Illustration" judges whether the pictures teach the right thing, not how handsome they are.

| # | Lesson | Accuracy | Practical value | Clarity | Illustration | Verdict | One-line fix |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Meet one light | 5 | 3 | 4 | 3 | keep | Precede it with a first flash frame; give the height as an angle, not 2.30 m; add stand safety. |
| 02 | Know your four lights | 5 | 2 | 2 | 2 | revise | Replace with hands-on familiarisation and an exposure table; move the patch test to an appendix. |
| 03 | Learn to read a shadow | 4 | 3 | 4 | 3 | keep | Raise the key for the loop frame, add a catchlight clock, show how to tape the floor, say how to shoot at 0 degrees. |
| 04 | Read the shadow under the brow | 5 | 4 | 5 | 4 | keep | Add the catchlight as the height gauge and the low-ceiling workaround. |
| 05 | Rebuild a key from two views | 5 | 4 | 4 | 4 | keep | Add the phone picture of the set, the string and the tape marks. |
| 06 | Softness is about apparent size | 5 | 3 | 4 | 3 | revise | Open with bare flash against softbox on a face; keep the diagrams; call 65 against 80 the subtle case. |
| 07 | Test the front diffuser on your softbox | 4 | 2 | 4 | 3 | merge | Optional experiment inside 06; look at the forehead highlight and the eye as well as the shadow edge. |
| 08 | Move the softbox back | 5 | 4 | 5 | 4 | merge | Join with lesson 20 into one lesson: edge, wall and power from one move. |
| 09 | Shape face and body contours | 4 | 2 | 3 | 2 | merge | Becomes the "direction on a body" section of the rewritten lesson 10. |
| 10 | Let the pose change the light | 4 | 3 | 2 | 2 | revise | Rules and spoken cues in the text, lab clicks out of it, real photographs, a seated pose. |
| 11 | Choose a camera angle for folded arms | 4 | 2 | 3 | 1 | merge | One drill in lesson 10 with two real photographs; teach the edge of the hand. |
| 12 | Release the shoulder closest to the camera | 4 | 3 | 3 | 3 | merge | One drill in lesson 10 with its reason (a raised shoulder crowds the jaw). |
| 13 | Lean from the hips with the chin level | 4 | 3 | 3 | 3 | merge | One drill in lesson 10, shown from the taking position, with the reason for the lean. |
| 14 | Place a hand near the temple | 4 | 3 | 4 | 1 | merge | Hands drill in lesson 10 with a real photograph; hand on the shadow side, edge to camera. |
| 15 | Broad and short lighting | 3 | 3 | 3 | 2 | revise | True three-quarter view, turn the face instead of moving the stand, state the rule. |
| 16 | Choose the viewpoint, then the framing | 5 | 3 | 3 | 2 | revise | Lead with a dramatic near and far pair; split off a camera-height lesson; give working distances. |
| 17 | Move the camera to place the cast shadow | 5 | 4 | 4 | 5 | keep | List the other ways to manage a wall shadow; place it next to lesson 37. |
| 18 | Aim the light across the face | 5 | 3 | 4 | 2 | revise | Stage it near a pale wall so the effect is a stop; add vertical feathering and feathering toward a reflector. |

Totals: keep 5, revise 6, merge 7, cut 0. After the merges this range would be about twelve stronger lessons, plus one new opening lesson and one new camera-height lesson.

## 8. Errors and misleading statements

Nothing in these lessons is dangerously wrong, and I found no false statement of physics. What follows is everything I would not let stand in my own teaching notes. "Basis" names what the correction rests on.

| # | Lesson | Exact quote or label | What is wrong or misleading | Correction | Basis |
| --- | --- | --- | --- | --- | --- |
| 1 | 15 | "Either choice can suit the same sitter, depending on which part of the expression you want the viewer to notice." | True and empty. It withholds the effect the 0.7.51 introduction promises ("changes the apparent width of the face"). | Short lighting narrows and sculpts the face and is the usual default; broad lighting widens and flattens it. | Established portrait practice (Grey; Zeltsman; Hunter, Biver and Fuqua). |
| 2 | 15 | "Broad light · A at −45°" and "Short light · A at +45°" | The head is turned 13 degrees, so the two keys are 58 and 32 degrees off the nose. The pair compares side light with near-frontal light as much as broad with short. | Mirror about the nose (-45 and +71 here) or turn the face. | Character file analysis; LIVE lab frames in `shots/sheet-lab-l15.png`. |
| 3 | 10, 15, 16 and lab | Pose label "Three-quarter turn", cue "Angle the body and face to the camera." | Body 25 degrees, head 13 degrees, no other change. | A three-quarter view of the face is about 45 degrees; name this one "Slight turn". | `dist/pose-directions.js:40`; both character files; classical usage. |
| 4 | 10, 13 and lab | Pose label "Chin forward and down", cue "Bring the chin gently forward, then a little down." | The rig only pitches the head down 9 degrees. The picture shows a tuck. | Forward first, then down; or call it "Chin down". | Character file analysis; headshot practice. |
| 5 | 03 | "−30° · loop lighting" | The nose shadow in the frame runs sideways because the key is only 19.5 degrees above the eye line. | In loop lighting the small nose shadow points down toward the corner of the mouth. Raise the key to about 35 degrees for this frame. | Classical definition; LIVE lab test at 2.05 m. |
| 6 | 03 | "For a seated subject, begin with the light centre roughly 30–50 cm above the eyes, aimed toward the face." | A height in centimetres holds at one distance only; at the lesson's 1.13 m it is 15 to 24 degrees, which is on the low side. | Give an angle (30 to 45 degrees above the eye line) and the two visible checks: nose shadow and catchlight. | Geometry; established practice. |
| 7 | 03 | "A near-side key gives broad lighting when it illuminates the cheek most visible to the camera; illuminating the smaller visible cheek gives short lighting." | "near-side key" is not a term in use and the sentence is hard to parse. | "Broad: the key lights the side of the face turned toward the camera. Short: it lights the side turned away." | Standard terminology. |
| 8 | 03 | "The nose shadow, cheek shadow, and catchlights reveal where the light actually is." | No picture on the site shows a catchlight and no lesson explains how to read one. | Show it and teach the clock positions. | Pixel scan of all renders (EXA-04). |
| 9 | 01 | "Place one softbox beside a seated subject and switch off the other flashes." | "Beside" is 90 degrees, which is split lighting. The reference is 45 degrees to the front. | "in front of the sitter and to one side". | The lesson's own preset. |
| 10 | 01, 04 | "Now raise Light centre height from 1.65 m to 2.30 m." followed by "Repeat with a sitter." | Not possible with a 65 cm box under a 2.4 to 2.5 m ceiling: the top rim would be at 2.54 m. | Teach the angle and offer the lower-seat workaround. | Geometry; LIVE lab ceiling test. |
| 11 | 06 | "Change Softbox diameter from 65 cm · S65T to 80 cm · Lapgood." | Correct step, invisible result (mean change 0.85 of 255 levels). Presented as the demonstration of the concept. | Demonstrate with bare flash against the box first. | LIVE lab measurement. |
| 12 | 09 | "Use the folds and shading of a shirt to read the shape of the torso" | The rendered shirt has no folds. | Drop "folds" or use a photograph of real fabric. | The two torso images. |
| 13 | 11 | "You want to show its broad back while keeping the sitter comfortable in the same pose." | Makes the back of the hand the goal. | The edge of the hand usually photographs better than its back or palm; say so, then let the student choose. | Classical posing practice. |
| 14 | 12 | "Straight-on reference names the relaxed pose in the selector. The camera keeps its oblique view." | The lesson has to apologise for a label. | Rename the pose "Neutral stance". | Plain reading. |
| 15 | 14 | "With a sitter, ask them to brush back a strand of hair, pause comfortably, then relax the fingers." | The cue is good. The picture beside it shows a rigid flat hand as tall as the face. | Replace the picture. | The image itself. |
| 16 | 02 | "Either older speedlight can carry the small AK-R1 snoot via your SR adapter." | The Godox part is the S-R1, and "your" assumes the reader owns it. | "with the Godox S-R1 adapter". | Godox product naming. |
| 17 | lab | Framing label "Upper body" | Shows the figure from the knees up. | "Three-quarter length". | Standard framing terms. |
| 18 | 03, 09 | "Photograph the sitter with A at 0°, −30°, −60° and −90°. Keep the floor distance and height fixed." | At 0 degrees a straight stand is in the picture. | Boom arm, shoot from under the box, or 5 to 10 degrees off axis. | Studio practice; LIVE lab test. |
| 19 | 18 | "At +1.20 m that part of the wall darkens while the lit cheek stays close to its original brightness." | True (58 to 48), and about half a stop on a dark wall: easy to miss. | Stage it where the wall moves a full stop. | Pixel measurement. |
| 20 | all | "sitter", "seated subject" | Every figure stands, at a scale of about 1.34 m. | Seat a life-size figure, or say once in each lesson that the figure stands in for a seated person. | Character scale in `dist/character-model.js:26`. |

Terminology I checked and found in line with professional usage: key, fill, hair accent (hair light), background light, camera left and image left, loop, Rembrandt triangle, split, broad and short (as defined in lesson 15's first section), feathering, apparent size, spill, grid, snoot, normal sync. One caution for readers who follow the references: Light: Science and Magic uses "contrast" for what lesson 06 calls hardness. A one-line note in lesson 06 would spare confusion.

## 9. Illustration review

Almost all portrait pictures in my range are 400 x 500 renders from the direct-light software engine (16 to 64 samples). I judged each on one question: does a student learn the right thing from it?

**Pictures that teach well. Protect these.**

- `key-height-165.webp` with `key-height-230.webp` (lessons 01 and 04): the best face pair. Longer nose shadow, darker sockets, chin shadow on the neck. Exactly right.
- `softbox-113.webp` with `softbox-225.webp` (lesson 08): the lighter wall is obvious and the crisper nose shadow is visible when you look for it.
- `cast-shadow-camera-minus15.webp` with `cast-shadow-camera-plus10.webp` (lesson 17): clear, correct, memorable.
- `apparent-size-distance.svg` and `apparent-size-angle.svg` (lesson 06): accurate scale drawings with the numbers on them.
- `rebuild-floor.webp` and `rebuild-elevation.webp` (lesson 05): this is how a lighting diagram should look.
- `front-diffuser-fitted.svg` and `front-diffuser-removed.svg` (lesson 07): the cutaway makes clear which panel comes off.
- `direction-0.webp`, `direction-60.webp`, `direction-90.webp` (lesson 03): good for "which side goes dark and when".

**Pictures that are honest but too faint to teach.**

- `camera-near-85.webp` against `camera-far-170.webp` (lesson 16): the difference is about 8 percent and most readers will not find it.
- `fill-off.webp`, `feather-aim-plus120.webp`, `feather-aim-minus120.webp` (lesson 18): three near-identical frames.
- `rebuild-180.webp` against `rebuild-150.webp` (lesson 05): correct and subtle; acceptable because the lesson is about detecting a small error.
- `near-shoulder-lifted.webp` against `near-shoulder-relaxed.webp` (lesson 12) and the `hip-lean` trio (lesson 13): the movement is visible; the reason for it is not.
- `torso-front.webp` against `torso-side.webp` (lesson 09): the gradient is there, on a headless torso in a shirt without a single fold.
- `direction-30.webp` (lesson 03): labelled loop lighting, shows a sideways nose shadow.

**Pictures that mislead.**

- `cheek-minus45.webp` with `cheek-plus45.webp` as the broad and short pair (lesson 15): an unfair comparison on a 13 degree head turn (EXA-03).
- `chin-pitch-both-rigs.webp` (lesson 10): the "Chin forward and down" panels show a tuck (EXA-09).
- `crossed-arm-left.webp` and `crossed-arm-right.webp` (lesson 11): a streaked, fur-like shadow on the forearm, hooked fingers, and a shoulder that reads as a bulging dome (EXA-11).
- `hand-temple.webp` (lesson 14): it does show the cast shadow, which is the lesson's point, and it shows a hand pose I would stop a student from using: flat, rigid, fingers splayed, as large as the face, between the key and the eye, with striped finger shadows across the eye.
- `hip-arm-bent.webp` (lesson 10) and both cast-shadow frames: the hand on the hip presents its full back with spread fingers. The elbow gap, which is the point, reads well.
- `pose-front.webp` (lesson 10): square shoulders, arms hanging, fingers apart. Fine as a reference, but nowhere called what it is: the stance to move away from.

**What every face picture lacks.**

- **Catchlights.** None, in any frame (EXA-04). The irises are maroon, around RGB (95, 43, 36), which reads as red eyes.
- **Skin.** No highlight on forehead, nose or cheek anywhere, so "shine", the thing a larger source tames, cannot be shown. Lesson 06 says as much in its last section.
- **Fill.** Shadows are (0, 0, 0). Real small rooms never give that.
- **Variety.** One pale woman and one pale man, both expressionless, neither looking at the lens in the oblique views.

**Lessons that need a real photograph, in order of need:** 11 and 14 (hands), 10 (the posing core), 15 (broad and short on a real face), 03 and 04 (a real catchlight at two key heights), 06 (bare flash against softbox on skin), 16 (near against far), 07 (front diffuser: highlights and catchlight).

## 10. What I would teach differently

**The order I would use for this part of the course** (lesson ids stay; only the path changes):

1. **Get a frame.** New "First flash frame" lesson. Then lesson 02 rewritten as "Know your four lights" with the exposure table.
2. **Direction.** 01 Meet one light. 03 Read a shadow, now with the catchlight clock. 04 Key height. Then the named patterns while the ideas are fresh: 52 Butterfly, 25 Loop and Rembrandt, 53 Split. Then 15, renamed "Views of the face, broad and short". Then 05 Record the setup.
3. **Quality.** 06 Apparent size (with 07 as an option). 08 and 20 as one lesson. 18 Feathering. The reflector and black-card lesson (26) follows naturally here.
4. **Viewpoint.** 16 Distance and lens. New: camera height and angle. 17 with 37 (shadows on the wall).
5. **Posing.** 10 rebuilt with the drills from 09 and 11 to 14. New short lessons on hands and on the seated portrait.
6. Lesson 22 keeps the stop arithmetic and metering, and no longer has to carry first-day setup.

**Craft that is missing and that I teach in the first two days:**

- **Read the eye.** Catchlight at 10 or 2 o'clock; no catchlight means the key is too high or the brow is too deep for that height; two catchlights mean a second source or a reflector is visible to the eye.
- **Nose shadow rules.** In loop it points to the mouth corner. It never crosses the lip line. In Rembrandt the lit triangle is no wider than the eye and no longer than the nose.
- **Light the mask of the face first,** then decide what happens to ears, hair and shoulders.
- **Short by default.** Turn the nose toward the light. Use broad on purpose.
- **Turn the body away from the key and the face back toward it.** It keeps the brightest tone on the face instead of the chest. Lesson 10's "Three-quarter, face turned back" is this move, unnamed and unexplained.
- **Views of the face.** Full, three-quarter, profile. In three-quarter keep the nose inside the cheek line and a sliver of skin beyond the far eye.
- **Hands.** Edge to camera, soft curve in the fingers, never nearer the lens than the face, never flat against the face. Give them a job.
- **If it bends, bend it a little.** Weight on the back foot, shoulders at an angle to the lens, a gap between arm and waist (lesson 10 teaches the gap well).
- **The seated portrait.** Front edge of the stool, feet staggered, long spine, lean over the belt, then the chin.
- **Camera height.** Eye level or just above for head and shoulders; lower as the framing widens.
- **The room is a light.** In a small pale room the walls fill the shadow side. Learn to see it and to remove it with black cloth.
- **Expression.** Light and pose are perhaps a third of a portrait. Talk, demonstrate the pose yourself (lesson 10 says this, and it is right), shoot the moment after the pose. One paragraph somewhere should say that out loud.
- **Working method.** Tripod, self-timer stand-in, review on a big screen, change the flash and not the camera, write the setup down.

**Lessons I would merge, cut or split:** merge 07 into 06, 08 with 20, and 09, 11, 12, 13, 14 into 10. Split 16 into distance-and-lens and camera-height. Cut nothing outright. Replace 02.

## 11. Fit with the owner's kit (lessons 01 to 18)

What will work as written, and what will surprise the owner on set:

- **Mounting.** The AD300Pro II has the small Godox mount; both softboxes are Bowens. The site correctly names the S3 bracket. One bracket means one boxed flash at a time, which is all lessons 01 to 18 need. The lesson 07 cutaway draws the head attached straight to the box; a bracket should be in the drawing.
- **The key should be the AD300Pro II in every one-light lesson.** A speedlight inside a double-diffused 65 or 80 cm box at 1.2 m will sit near full power for f/8 at ISO 100 and recycle in 2 to 4 seconds (the Sigma slower still). The AD300Pro II will sit several stops below full and recycle at once. My rough expectation for the AD300Pro II in the S65T at 1.2 m is f/5.6 to f/8 somewhere between 1/16 and 1/4 power: an estimate from similar heads, to be replaced by the owner's own first test frame.
- **Speedlights in a softbox (lesson 02).** Set the zoom to its widest and pull down the wide panel so the head fills the box. Lesson 02 fixes 50 mm for the bare test and then says only "Keep the same box, diffusers, head zoom and insertion depth."
- **Modelling light.** Only the AD300Pro II has a useful one (12 W). Through two diffusers it shows the shadow pattern only in a darkened room. The V100's 2 W lamp will not, and the SB-5000 and the Sigma have none that stays on. Lesson 01's caution about judging exposure from the lamp is correct.
- **Triggering.** The kit list shows no transmitter. The V100N can command the AD300Pro II from the hot shoe, but then it is not available as an off-camera light. For the two-light lessons that follow this range the owner needs a separate Godox X transmitter for Nikon. The first-frame lesson should say which unit sits on the camera.
- **Nikon Zf.** Silent photography disables flash; the site says so only in lesson 42. Sync at 1/160 s is safely inside the 1/200 s limit. If the viewfinder goes dark at the flash exposure, the view mode setting in the custom settings menu is the place to look (please check the exact item in the Zf manual; I am working from memory of Nikon Z bodies).
- **Stands and ceiling.** Lessons 01 and 04 need a stand whose tilt joint reaches about 2.5 m, weight on its base, and a ceiling of at least 2.6 m (the box rim alone reaches 2.54 m, and the flash head behind a tilted box sits higher). Lesson 08's far position (centre 2.05 m, tilt 20 degrees, top rim 2.36 m) just fits under 2.4 m. The 0 degree frames of lessons 03 and 09 need a boom arm or a compromise.
- **Lesson 06 at 0.8125 m.** Fine optically. At that distance the edge of the S65T will be inside the frame for anything looser than a tight head and shoulders, and the head-to-shoulder falloff is steep. Measure with a string from cheek to diffuser.
- **Lesson 07.** The front panel of a box like the S65T lifts off in seconds, so the test is practical. Expect something like two thirds of a stop to a stop more light with it off (my experience with similar boxes, not a measurement of this one).
- **Grids.** Lesson 18 mentions a grid as the next step. Retailer listings show the S65T grid as a separate purchase, so check what is in the bag before planning around it.
- **Lens.** Lesson 16 names an 85 mm prime. Its closest focus (about 0.8 m on Nikon's 85 mm f/1.8 lenses) is only just inside the lab's 0.95 m close view; the lesson's own caution about focus distance is right.

## 12. Lab verification log

LIVE 0.7.51, desktop, software engine, fresh profile each time. Status line in every run: "Software · Detailed model ready · 384 × 480 · 8–24 softbox samples · direct light". No console errors, page errors or failed requests in any run.

| Lesson | Steps I ran | Does the lab show what the lesson promises? | Evidence |
| --- | --- | --- | --- |
| 01 | -45 to -75 degrees; Reset starting setup; height 1.65 to 2.30 m | Yes. Far cheek sample falls from (130, 109, 95) to (0, 0, 0); the height frame matches the lesson picture. | `shots/sheet-lab-l01.png` |
| 01 extra | Ceiling height 2.4 m | Height limit becomes 2.30 m, no warning (EXA-06). | `shots/lab-l01-ceiling24-page.png` |
| 03 | 0, -30, -60, -90 degrees | Yes, the four frames match. Extra: at -30 degrees and 2.05 m the nose shadow becomes a true loop (EXA-10). | `shots/sheet-lab-l03.png` |
| 06 | Softbox diameter 65 to 80 cm | The step runs; the change is invisible: mean difference 0.85 of 255, edge 12 px to 14 px. Extra: Bare gives a 2 px edge (EXA-07). | `shots/sheet-lab-l06.png` |
| 08 | Distance 2.25 m, height 2.05 m, then +2.0 EV | Yes, exactly. Cheek 181, then 119, then 182. Wall 58, then 42, then 84. Readout "Box spans 15.5° there". | `shots/sheet-lab-l08.png` |
| 09 | Reference; then key lowered onto the lens axis | Reference loads as described. The key never appears in the camera's view (EXA-17). | `shots/sheet-lab-l09.png` |
| 14 | Straight-on reference to Hand near temple, both models | Yes: the cheek shadow appears and the nose shadow stays. The hand itself is the problem (EXA-12). | `shots/sheet-lab-l17-l14.png` |
| 15 | -45 to +45 degrees | Yes, as pictured. Extra: +71 degrees and the "face turned back" pose give the comparison the lesson needs (EXA-03). | `shots/sheet-lab-l15.png` |
| 16 | 1.05 m to 2.10 m at 85 mm, then 170 mm | Yes. Extra: 35 mm at 0.45 m against 135 mm at 1.75 m, and camera height 1.75 m against 0.85 m (EXA-13). | `shots/sheet-lab-l16a.png`, `shots/sheet-lab-l16b.png` |
| 17 | Camera direction -15 to +10 degrees | Yes, matches the pictures. | `shots/sheet-lab-l17-l14.png` |
| 18 | Aim offset 0, +1.20 m, -1.20 m | Yes, the numbers match the caption: cheek 179, 177, 140; wall 58, 49, 55. The effect is small. Extra: with the fabric grid the wall goes to black (EXA-14). | `shots/sheet-lab-l18.png` |
| 01 on GPU | Default engine, 64 of 64 samples, key at -45 and 0 degrees | Pattern present, with bounce fill the lesson pictures lack; pale patch in the iris on the side away from the light (EXA-04, EXA-15). Measured under software-emulated WebGL. | `shots/sheet-gpu-compare.png`, `shots/sheet-gpu-eyes-zoom.png` |

