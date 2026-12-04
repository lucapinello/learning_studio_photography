> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Expert portrait photographer: multi-light** (lessons 19 to 36). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 18 screenshots this report cites are in [`../evidence/expert-multilight/`](../evidence/expert-multilight/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Lessons 19 to 36: flash, metering and multi-light review

Reviewer: a simulated expert in multi-light flash portraiture (expert panel, finding prefix EXB)

## 1. Who I am and what I did

In this role I assisted on commercial sets for eight years and have shot corporate and editorial portraits for fifteen more, and I am the person other photographers call about flash: guide numbers, sync, TTL versus manual, Godox X and Nikon CLS, metering, ratios, grids, snoots and flags. I teach multi-light workshops, so I read this material with one question: would every number, term and instruction survive contact with a real small studio and with the owner's exact kit.

What I exercised, and where:

- **Text.** Dumped the full lesson objects for lessons 19 to 36 from `dist/course.js` (repo checkout, version 0.7.50) and read every word: summary, study brief, sections, exercise steps, success line, quiz, explanation, captions, alt text, references. Also read the 20 book assignments attached to these lessons (`book-*.js`), the meter calculator (`flash-meter-check.js`), `equipment.js`, `kit.js`, `light-math.js`, `camera.js`, the display mapping in `mesh-cpu-renderer.js`, and the eight presets these lessons load.
- **The live site changed while I was reviewing.** At 04:27 UTC the live site was serving version 0.7.51 (`index.html` loads `app.js?v=0.7.51`), one release ahead of the repo checkout and of the LOCAL mirror (0.7.50). I diffed live against the repo: the lesson bodies are identical, and the new release adds `lesson-introductions.js` (one opening paragraph per lesson, shown as the lede in place of the catalogue summary) plus small layout changes. I saved the live files and audited the 18 new introductions for my lessons. Every one is accurate, and they are a real improvement (they define falloff, stop, negative fill, clamshell, three-point and rim in plain words).
- **Arithmetic.** Recomputed every number in lessons 20, 21, 22, 28 and 36 by hand, then measured the same quantities in the lab (table in section 7.2).
- **Illustrations.** Opened all 34 rendered frames and all 8 diagrams used by my lessons, built contact sheets, enlarged the ones that carry a named pattern, and measured cheek and wall patches.
- **LIVE lesson pages, desktop 1440 x 900.** Lessons 20, 22, 25, 27, 28, 31, 32, 34, 35 and 36, plus the "Classic setups" strip on the home page.
- **LIVE lab, software engine, desktop.** Loaded the reference setups and ran the core written lab steps for lessons 20, 21, 22, 23 (the direction rehearsal), 24, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35 and 36, saving the portrait canvas before and after each step and measuring patches. I then ran three experiments of my own in the same lab (a higher key for lesson 25, a real overhead hair light for lesson 32, a real rear rim for lesson 33), and I rendered the lesson 27 reference with the GPU path engine (key only, and key plus fill) to compare its look with the lesson illustrations.
- **Hardware facts.** Checked the AD300Pro II, SN-04 and AD-AS, the S65T box contents, the V100, the Godox XR receiver, SB-5000 bounce zoom, the Sigma EF-530 slave behaviour and the Zf sync speed against manufacturer and retailer pages by web search.

What I did not cover: no real camera, flash or meter was fired (everything about real light is my professional judgment plus the lab); the GPU renderer was sampled on one lesson and only for its look (it runs on a CPU emulator here, so I report nothing about its speed or grain); no phone or tablet viewport; no lessons outside 19 to 36 except where mine point to them; I could not open the external article, video and PDF links from this container.

One process note for transparency. A shell command of mine briefly wrote one helper script into the repo's `scripts/` folder (the `cd` ran in the background). I moved it out about four minutes later. `git status --short` is empty again and `HEAD` and `origin/main` are unchanged. Nothing else in the repository was touched.

## 2. Verdict in one paragraph

The writing in lessons 19 to 36 is more accurate than most paid flash courses: I recomputed every figure (inverse square, the 98 percent aperture rounding, the combined meter reading, tenths of a stop, the SN-04 path length) and found no arithmetic error, and the lab reproduced every numeric promise to within about a tenth of a stop. The weakness is not the words. It is where the reference lights stand, and therefore what the pictures show. The key for "Loop and Rembrandt" sits only 22 degrees above the face, so the famous shadows run sideways. The "hair light" in the three-point and four-light references is a low side kicker 65 cm from the head that lights the forehead, temple, ear and nose. The "rim" in the flare lesson is beside the sitter, not behind. A student who copies those marks will build something a working photographer would not call by those names. Add three gaps in craft vocabulary that every multi-light shooter needs (lighting ratios, catchlights, radio groups), no grip or safety advice anywhere, and renders that cannot show a catchlight, and you have a course that is rigorous about exposure and one-variable testing but not yet trustworthy as a picture reference for the classic setups. All of it is fixable, and the lab already draws the textbook patterns when the lights are moved to professional positions (I show the frames below).

## 3. What is already excellent (keep it)

1. **The numbers are honest and exact.** "Using the displayed numbers, the preview gives about 98% of the starting flash exposure when you double A at f/8" (lesson 22) is a sentence only someone who did the arithmetic writes: (5.6/8) squared times 2 is 0.98, and the lab gives 0.979. "The light travels diagonally to that mark, so doubling the wall gap does not quite double its path" (lesson 36) is right: 0.671 m becomes 1.237 m, a factor of 1.84.
2. **Match one patch, then compare the other.** Lesson 20 (match the wall, then match the cheek), lesson 23 (match a gray target with flash power before judging bounce direction) and lesson 36 (match the centre of the spot before comparing its edge) isolate one variable the way I make assistants do it. Lesson 20 is one of the clearest treatments of subject-to-background control I have seen in a free resource.
3. **Prediction before measurement.** Lesson 28 makes the learner write a predicted combined reading before firing both flashes, gives a calculator that reports the error in stops, explains tenths on the meter display, and offers a linear RAW route with the baseline subtracted. That is real metering literacy.
4. **The correct warning about fill.** Lesson 27: a fill two stops under "does not directly equal a final lit-cheek-to-shadow-cheek ratio, because both lights can illuminate the lit cheek." Many books get this wrong.
5. **Diagnostic lessons with a control.** Lesson 29 (isolate the fill to find the shadow it draws), lesson 33 (card out, card in, card out again, with a dark fold as the test patch and the shoulder as the control) and lesson 26 (no card, white, black at the same marks, "allowing a tie") are proper experiments, not recipes.
6. **Trigger realism, verified.** The three hardest gear statements in lessons 22 and 23 are correct against current documentation: the SB-5000 on a Godox XR receiver must stay in TTL mode while the transmitter commands manual output; a TTL preflash fires the Sigma's simple optical slave early; the SB-5000 has a setup option that locks the zoom head to wide or tele during bounce.
7. **"Full setup / Without X / X only".** This is exactly how I debug a set (I switch groups off at the transmitter). Building that habit in the lab is the most transferable skill in the course.
8. **The right attitude to gear.** "Four lights are a capacity, not a quota." "Leave the accent off if the original edge works better." "the letters identify units, not the order of adding them." Keep every one of these.
9. **Honest limits.** "The lab’s 14° beam is illustrative." "the simulator’s compressed highlights do not predict sensor clipping or lens flare." "Judge catchlights in your camera photographs." The course never claims the renderer is a camera.
10. **"Compare your photographs" in lesson 36 and the progressive "Add fill to my setup" build.** Putting the learner's own camera frames beside each other in the lesson, and adding one light to the learner's own lab setup instead of replacing it, are exactly how a studio build works. Extend both (EXB-25, EXB-28).

## 4. Findings, most important first

Screenshot names below (`shots/<name>.png`) refer to the copies in `../evidence/expert-multilight/` (`<name>.webp`). "LIVE" means the public site at version 0.7.51. Unless I say otherwise, lab frames were made with the software engine at desktop size. The three reference-position defects come first because one round of re-rendering fixes all of them; after that the order is by importance. Every defect was checked at least twice, and I name the origin (LIVE, LOCAL or repo file) in its evidence.

### EXB-01 (defect, high). The reference "hair light" is a low side kicker that lights the forehead, temple, ear and nose

**Where.** Lesson 32 "Three-point lighting with a hair light", lesson 34 "Four-light portrait with a background light", presets `three-light` and `classic-four` (`dist/course.js`, light D in `baseLights`), image `hair-accent-on.webp`, and step 3 of the home page "Classic setups" strip.

**Evidence.** Light D stands at x 0.60, y 0.30, z 1.55 and aims at the crown (0.04, 0.02, 1.37). That is 0.65 m from the head, only 16 degrees above it, and 117 degrees around the sitter (27 degrees behind the shoulder line). On LIVE `#lab/third-light`, choosing "D only" shows what the snooted Sigma actually lights: a bright strip of forehead and temple skin along the hairline, a fleck on the flank of the nose, the tip of the ear, and some hair (`shots/evidence-L32-hair-accent-solo.png`; 210 of the 1,656 lit pixels are bright skin tone). The caption says "The snooted Sigma lights that small patch while the wall stays dark", and the lesson text warns "Watch the ear, cheek, shoulder, and background as well as the hair." The reference commits the spill the lesson warns about. On the home page strip the 86 px thumbnails for "Add fill" and "Add a hair light" are indistinguishable (`shots/live-home-classic-guide.png`).

**Why it matters.** Three-point lighting is the best known classic setup and the hair light is the light beginners most often get wrong. A hair light has to come from above and behind so the skull shades the face. From this position no amount of aiming keeps it off the face, and at 65 cm a snooted speedlight is also uncomfortably close to a sitter's eye.

**Recommendation.** Move D in `baseLights` to about 150 degrees, 1.0 m on the floor, 2.2 m high (x 0.50, y 0.87, z 2.20), still aimed at "Hair / crown", and raise it about 1.5 EV for the longer throw. I tested exactly that on LIVE: "D only" then lights the crown and side hair, a thin neck rim and the tops of the shoulders, with no bright skin pixel on the face (`shots/evidence-L32-real-hair-light-position-test.png`). I confirmed the reference result twice on LIVE and once on the LOCAL mirror with identical pixel counts. Re-render `hair-accent-on.webp` and `background-flash-on.webp`, preferably with the lighter hair tone or a darker wall so the effect is visible at thumbnail size. Add one sentence of field craft: "From the sitter's chair, look back at the flash. If you can see the front of the flash from where the nose is, the nose can see the flash." Teach the low side position separately and call it by its trade name, a kicker.

### EXB-02 (defect, high). The loop and Rembrandt pictures contradict the lesson's own definition because the key is too low

**Where.** Lesson 25 "Loop and Rembrandt lighting": images `classic-loop-45.webp` and `classic-triangle-57.webp`, lesson `labLights`, presets `single-rembrandt` and `rembrandt` (key height 1.70 m).

**Evidence.** The text says "Adjust its position until the nose casts a short downward shadow that stays separate from the cheek shadow." The reference key is 1.12 m away on the floor and 1.70 m high with the face at 1.25 m: 22 degrees above the face. In `classic-loop-45.webp` the nose shadow runs sideways toward image right with a flat, horizontal lower edge level with the nostril; it does not point down toward the corner of the mouth. In `classic-triangle-57.webp` the "triangle" is a wide, dim patch with a horizontal base and visible curved banding, and the far eye sits in shadow (`shots/evidence-L25-lesson-illustrations-2x.png`). Nothing in the "Change" field mentions height. I repeated the exercise on LIVE and then raised only the key: at 2.05 m (36 degrees above the face) the lab draws the textbook shapes, a short loop angled toward the mouth corner at -35 degrees and a clean downward triangle bounded by a diagonal nose shadow at -50 degrees (`shots/evidence-L25-loop-height-test.png`, `shots/evidence-L25-rembrandt-height-test.png`). I checked the two image files in the repo and reproduced both the reference and the raised-key result on LIVE in two separate sessions.

**Why it matters.** These two frames are the definition pictures for the two most named patterns in portraiture. A learner who matches them on a real face will set the key at eye-plus-a-little height, get a sideways nose shadow, and conclude they cannot make a loop. The baseline key in the foundation presets is even lower (1.65 m, 19 degrees), which is why the one-light illustrations in my range show a lateral nose shadow.

**Recommendation.** Set the lesson 25 reference key to 2.05 m at 1.12 m floor distance. Use -35 degrees for the loop frame and -50 degrees for the Rembrandt frame, re-render both, and add height to the study brief ("Raise A until the nose shadow points at the corner of the mouth, then swing it sideways until the shadows meet"). Add the three working criteria: the triangle is no wider than the eye and no longer than the nose; the far eye still receives light; some faces (low nose bridge, full cheeks) will not make one. In a room with a 2.4 m ceiling a 65 cm box centred at 2.05 m still fits. Longer term, raise the baseline key in the classic path presets to about 1.95 m.

### EXB-03 (defect, medium). The "rear flash" in the flare lesson stands beside the sitter and draws a broad patch, not a rim

**Where.** Lesson 33 "Keep the rim, remove the haze": `labLights` for D (role "Shoulder rim"), images `rim-sleeve-with-d.webp`.

**Evidence.** The text says "Set up a soft key and a rear flash behind the sitter on camera right." The reference keeps D at 117 degrees, 0.67 m, 1.55 m and only re-aims it at the shoulder. On LIVE `#lab/rim-flare-test`, "D only" lights the top and front of the shoulder, the deltoid, part of the chest and the arm (`shots/evidence-L33-rim-position-test.png`, left frame; also visible as the pale chest area in `rim-sleeve-with-d.webp`). With D at 150 degrees, 1.20 m, 1.70 m the same lab shows a thin line along the trapezius, neck and outer arm, which is what the word rim means (middle and right frames). In numbers: the reference "D only" frame has 5,213 lit pixels, 3,429 of them shirt; the rear position has 1,325 and 594. Same counts on LIVE and LOCAL.

**Why it matters.** The lesson is about flare, and flare comes from a light that points back toward the lens. A light 27 degrees behind the shoulder line barely does. The learner rehearses a setup that would not produce the problem the field exercise then asks them to find.

**Recommendation.** Move the lesson 33 reference D to about 150 degrees, 1.2 m, 1.7 m aimed at the shoulder, and re-render the two sleeve crops. Keep the excellent four-frame card protocol unchanged.

### EXB-04 (improvement, high). Lighting ratios are never named, although lessons 27 to 30 teach everything except the word

**Where.** Lessons 27, 28, 29, 30 and the lab.

**Evidence.** Across all 53 lessons the word "ratio" appears in three lessons (6, 16, 27) and there is no 2:1, 3:1 or 5:1 anywhere in lessons 19 to 36. Yet lesson 28 computes exactly the quantity (key f/8 plus fill f/4 gives 1.25 times the key) and lesson 27 states the right caveat. The lab is already consistent with ratio arithmetic. On LIVE `#lab/two-light-fill` I measured the lit and shadow cheeks after inverting the display curve: fill B at 0, -1, -2, -3 EV gives 1.6:1, 2.7:1, 4.7:1 and 8.6:1 (classical key-plus-fill to fill arithmetic predicts 2:1, 3:1, 5:1, 9:1; the small shortfall is geometry). `shots/evidence-L27-fill-levels-lab.png`.

**Why it matters.** Ratio is the working language for fill. Every book in the reading room, every meter manual and every workshop will say "3:1". Without the term the learner cannot connect this course to anything else, and cannot write down a look to repeat it.

**Recommendation.** Add a five-row table to lesson 27 or 28: fill equal to key, 2:1, flat and open; one stop under, 3:1, the classic portrait; one and a half under, about 4:1; two under, 5:1, clearly modelled; three under, 9:1, low key. State the convention once (lit side receives key plus fill, shadow side receives fill only) and note that some authors quote the light-to-light figure instead (two stops is then "4:1"). Rename lesson 28's outcome to "meter a lighting ratio", and let its calculator (which I tested on LIVE and which is arithmetically right: 8 and 4 give f/8.94, +0.32 stop; 8 and 8 give f/11.31, +1.00 stop) print the ratio as well, for example "B is 2.0 stops under A: 5:1". See EXB-24 for the lab readout that would make this click.

### EXB-05 (improvement, high). Nothing teaches how to trigger and control two to four flashes, and the one paragraph that tries is written only for the owner

**Where.** Lesson 22 section "Check the whole trigger chain"; lessons 27 to 34 assume independent control of each light.

**Evidence.** Across all 53 lessons the word "group" never appears in lesson text, and "transmitter" appears in two lessons (22 and 42). No lesson names a transmitter, a channel, a wireless ID or a group letter. Lesson 22 says "The SB-5000 uses your XR" and "The Sigma fires successfully in your setup, but that alone does not establish remote TTL or HSS." Both statements are correct for the owner, but a public reader cannot know that XR is a Godox receiver, and the owner still gets no procedure. The Equipment page says of the letters A to D: "They do not certify four independently controlled radio groups."

**Why it matters.** From lesson 27 onward every exercise asks the learner to change one light or switch one light off. On a real set that means group buttons on a transmitter. A learner who has never assigned groups will walk to each flash and lose the one-variable discipline the course is built on.

**Recommendation.** Add a short lesson before lesson 27, "Wire the set: channel, groups and solo". Content: which unit sits on the Zf (a Godox X transmitter, or the V100N acting as sender, in which case it cannot also be the fill); same channel and ID on the AD300Pro II, the V100N and the XR; group letters that match the lab (A key, B fill, C on the XR); manual mode per group and power changes from the camera position; group on and off as the real-world twin of "Without X" and "X only"; the SB-5000 on the XR stays in TTL mode with its zoom set by hand and its standby timer off; the Sigma on its optical slave is not a radio group, its power is set on its own back panel, its sensor must see another flash, and any TTL preflash on the set fires it early. Then rewrite lesson 22's paragraph in role-first language with the owner's units as the worked example.

### EXB-06 (improvement, high). No picture in the course can show a catchlight, and the eyes render dark red

**Where.** Every rendered frame in lessons 19 to 36; the renderer's eye material.

**Evidence.** In every frame that shows a face there is no specular highlight in either eye, including the bare flash on the lens axis in `fill-front-solo.webp`, where a real eye shows a pinpoint in the pupil. The irises average RGB (73, 32, 24) in `classic-loop-45.webp`, a dark oxblood red (in the one GPU-engine frame I rendered they look a muted brown, but there is still no catchlight). The lessons know this: "Judge catchlights in your camera photographs" (25), "check for a second catchlight as the lower source comes on" (31). "Catchlight" appears in only five of the 53 lessons.

**Why it matters.** The catchlight is the first thing I read in any portrait: it tells me where the key is, how big it is, whether the fill is visible, and whether the eyes are alive. It is also the working rule for key height (raise the key until the catchlights reach ten or two o'clock; if they vanish the key is too high). Clamshell is defined by its two catchlights. Without them the renders teach shadow shape only, and the red irises make every close crop slightly unsettling.

**Recommendation.** Short term: add one diagram (catchlight clock positions for butterfly, loop, Rembrandt, split and clamshell, and the "too high" case) to lessons 25 and 31, and correct the iris albedo to a neutral brown. Medium term: give the cornea a glossy material and reflect each active source's shape in it, even as a simple analytic highlight in the software renderer. Best: a real eye close-up photograph for each classic setup (see EXB-25).

### EXB-07 (improvement, medium). "Balance a window with one flash" demonstrates a flash that overpowers the window by more than two stops from the same side

**Where.** Lesson 24, exercise step 3 and image `window-flash-160.webp`.

**Evidence.** On LIVE `#lab/window-flash-balance` the lit cheek reads 0.276 (window, 1/80 s), 0.138 (window, 1/160 s) and 0.965 with A switched on "at the reference output of 0.0 EV" (scene-linear units after inverting the display curve). The shutter step is exactly one stop, which is correct. But the flash then contributes about six times the window on that cheek (2.6 stops more), from the same side of the room as the window (`shots/evidence-L24-window-flash-lab.png`). The lesson's own words are "add one flash only for the contribution the portrait needs" and "the flash may only need a quiet supporting role."

**Why it matters.** The picture shows flash as key with daylight as an afterthought, while the text describes daylight as key with flash as fill. Those are two different jobs with different power settings, and the learner sees only the one the text does not describe. The window frames are also visibly blue beside the neutral flash frame, and the lesson never mentions colour.

**Recommendation.** Make the reference a true balance. Expose the window properly first (in the lab, ISO 400 and 1/80 s at f/5.6 does it), put A on the shadow side or near the lens, and start it two stops under the window on the cheek. Keep the current frame as a labelled second case, "flash as key, window as fill". Add two sentences on colour: daylight from open sky is bluer than flash, pick which one is neutral, and gel the flash if the mix bothers you (the gels are in the AK-R1 kit).

### EXB-08 (improvement, medium). Clamshell: the lower light sits below the reach of most stands, a reflector is never offered, and butterfly comes 21 lessons later

**Where.** Lesson 31; preset `clamshell` (B centre height 0.65 m).

**Evidence.** The text says "Use the V100 with the Godox S65T 65 cm on its own Bowens bracket below the lens and tilt it up." The reference puts the centre of that 65 cm box at 0.65 m. Most light stands do not collapse below roughly 0.9 to 1.0 m. The body never mentions a reflector, although the new 0.7.51 introduction does ("a weaker light or reflector below it") and lesson 26 has just taught the white card. The upper box needs a stand directly in front of the sitter or a boom, and the words boom, sandbag and counterweight appear nowhere in the course. The upper key is 29 degrees above the face. Butterfly, which clamshell is built on, is lesson 52.

**Recommendation.** Open the exercise with the white card from lesson 26 held at chest height as the lower source, then swap in the flash "when you want a separate control". Say how to get a box that low (a floor stand, a chair, or the box on the floor leaning on its bracket). Add one line on the upper stand: offset it and tilt the box, or boom it with a sandbag on the stand. Raise the reference key to about 40 degrees. Move lessons 52 and 53 next to lesson 25 (see EXB-15).

### EXB-09 (improvement, medium). The SN-04 lesson asks for a monolight hidden at face height directly behind the head, and never mentions the snoot's own grid

**Where.** Lesson 36; preset `sn04-wall` (A at x 0, y 1.20 or 0.60, z 1.25).

**Evidence.** "Keep A hidden behind the sitter and aim it at the wall" with "the flash height of 1.25 m". The AD300Pro II with its reflector, the AD-AS ring and the SN-04 is, by my estimate, well over 30 cm long and points 14 to 27 degrees off the lens axis. At face height behind a 15 cm wide head it will peek out on one side as soon as the sitter moves; the lab cannot show this because fixtures are invisible in the portrait. Retail listings for the SN-04 include a removable honeycomb grid, which changes both the size and the edge of the pool, and the lesson does not mention it. The geometry and the +1.6 EV compensation are correct (I measured -1.64 stops after the move and -0.1 stop after the correction).

**Recommendation.** Tell the learner to hide the unit behind the torso (about 1.0 m), tilt it up to the mark, and expect an ellipse; or keep 1.25 m and warn that it only hides in a tight frame. Add the honeycomb as a third test ("snoot alone, snoot plus grid"). For public readers retitle to "Resize a snoot spot on the wall" with the SN-04 as the worked example.

### EXB-10 (improvement, medium). The metering lesson needs three sentences of meter craft and a no-meter shortcut

**Where.** Lesson 28.

**Evidence.** The lesson fixes "its dome facing the camera for every reading" and explains why. That is self-consistent for the additivity test. It does not mention the other standard convention (for ratios, read each light with the dome or flat disc pointed at that light; for camera exposure, dome toward the lens with everything firing), which is what meter manuals and most books describe, so the learner will meet a contradiction on the next page they read. The owner's kit has no flash meter, and the RAW route needs analysis software. The record table (`exercise.fieldRecord`) is rendered only in the print packet (`app.js:706`), not on screen.

**Recommendation.** Add: "Two conventions exist. Dome to camera with all lights firing sets the aperture. Dome toward one light at a time compares lights for a ratio. Use either, never mix them inside one comparison." Add the aperture trick for people without a meter: "To set a fill two stops under an f/8 key, open the lens to f/4, fire the fill alone and adjust it until a gray card looks normally exposed, then return to f/8." Show the record table on screen and save it with the lesson note.

### EXB-11 (improvement, medium). Two equal softboxes at plus and minus 65 degrees is copy lighting, and the lesson never says so

**Where.** Lesson 30 "Balance two lights across the cheeks".

**Evidence.** Both boxes sit at 65 degrees either side, 1.20 m away and 1.55 m high (14 degrees above the face), matched to within 0.1 EV. The lesson does hedge ("small shadows can still sit on either side beneath the nose and under the brows") and the quiz asks the right question. What it does not say is that equal lights from both sides is how flat artwork is copied, that on a face it gives two nose shadows, a darker centre line and two competing catchlights, and that most portrait teaching treats it as the thing to avoid.

**Recommendation.** Keep the exercise (matching two lights by eye is useful) but reframe it: "This is cross lighting. See why portrait photographers usually avoid it, and when a wrap of two large sources close to the lens axis does flatter." Add a third frame with both boxes at about 35 degrees and raised to 1.9 m so the learner sees the version that works.

### EXB-12 (improvement, medium). The flare lesson omits the lens hood, the look-back test, and the barn doors the owner already has

**Where.** Lesson 33; AK-R1 references across the course.

**Evidence.** "Hood" appears in none of the 53 lessons. "Barn door" appears in none either, although the AK-R1 kit includes barn doors and they are the standard way to keep a rear light off the lens. The lesson offers only the near-lens card and a grid.

**Recommendation.** Add an order of defence: fit the lens hood; stand at the camera and look at the front element or look back from the lens position, and if you can see the lit face of the flash it can flare; close a barn door or clip a card on the lens side of the flash; then use the near-lens flag for what is left. Keep the card test as the proof.

### EXB-13 (improvement, medium). Lesson 22 lacks the Zf and Godox details that decide whether the first frame works

**Where.** Lesson 22 "Make exposure repeatable".

**Evidence.** "start at 1/160 s, ISO 100, f/5.6, with Auto ISO off" is sound (Zf sync is 1/200 s). But 1/160 s is not a click on the Zf shutter dial: the dial must be at 1/3 STEP with the speed set on the command dial, or at X, which locks the flash sync speed chosen in Custom Setting e1. The lesson never says how to judge the first exposure (histogram and highlight warning appear in other lessons, not here), never fixes white balance to Flash, and does not warn that silent mode disables flash or that a mirrorless viewfinder showing the effect of f/5.6 at 1/160 s in a dim room goes black unless the camera detects a flash. The Godox displays can show output either as fractions or as a 1.0 to 10.0 scale in tenths, which the lesson's "1/8 to 1/4" example does not prepare the owner for (check the display option on your units).

**Recommendation.** Add a "first frame checklist" box: shutter dial to X or 1/3 STEP; Auto ISO off; white balance Flash; silent mode off; viewfinder set for easy viewing if it is dark; ambient-only frame is black; then key alone, read the histogram and the highlight warning on the cheek. Explain both Godox power displays in one line (one whole number equals one stop). I am confident of the dial and sync facts; treat the silent mode and viewfinder menu names as "check on your body".

### EXB-14 (improvement, medium). Bounce lesson: start with the frame that needs the most power, and flag the head

**Where.** Lesson 23.

**Evidence.** The series runs direct, wall, ceiling, matching each to the direct frame with flash power. Bounce usually costs two to three stops, so a direct frame set at a comfortable power often cannot be matched ("If full power cannot reach the reference, record the shortfall"). With the head swivelled 90 degrees at short range, the edge of the beam still reaches the sitter directly, which muddies the comparison. The V100N (100 Ws, with a modelling lamp that shows the lit patch) is the stronger bounce flash in the owner's kit and is not mentioned.

**Recommendation.** Reverse the order: make the ceiling or wall frame first near full power, then match the direct frame down to it. Add a flag: a black card or the AK-R1 barn door on the sitter's side of the head so only the wall is lit. Mention the pull-out bounce card for a catchlight, and name the V100N as the alternative.

### EXB-15 (improvement, medium). Teaching order: stops before falloff, butterfly before clamshell, and two merges

**Where.** Lessons 19 to 36 and 52, 53.

**Evidence and recommendation.** (a) Lessons 20 and 21 use "+0.9 EV", "+2 EV" and "a two-stop loss" before lesson 22 defines manual power in stops; put 22 first. (b) Butterfly (52) and split (53) are one-light patterns that lesson 25 links to and lesson 31 depends on; renumber them to follow 25. (c) Lesson 19 (reflection on a bottle) interrupts the one-light sequence; move it after 36 and pair it with the far more common portrait problem, glare on spectacles, which only lesson 31 touches. (d) Merge 29 into 27 as its second exercise ("where to put the fill"); it is eight minutes long and uses the same preset. (e) Merge 36 into 35 as the distance exercise for a snoot, or keep it as the owner's field sheet. (f) Lesson 25 is doing four jobs in 30 minutes (two patterns, head turn, broad and short, grid and feathering); lessons 15 and 18 already cover the last two, so cut them here and spend the time on key height and the triangle criteria. (g) Lesson 35's header says "2 lights" but the lab and both pictures use one.

### EXB-16 (improvement, medium). No grip or safety advice anywhere in the course

**Where.** All lessons; most relevant to 31, 32, 34 and 36.

**Evidence.** The words "sandbag", "boom", "counterweight" and "safety" never occur in the 53 lessons ("safely seated" appears once, in lesson 43). The exercises put an 80 cm softbox above a seated person's head (31), a flash 65 cm from an eye (32), four stands in a small room (34) and a monolight directly behind a chair (36). The only related sentence is "Maintain a clear route around the camera and subject" (34).

**Recommendation.** One short checklist reused in every multi-light lesson: weight the stand when the box is above head height or tilted forward; put one stand leg under the load; raise from the top section last; tell the sitter before the first pop and ask about sensitivity to flashes; never fire a bare or snooted flash at close range toward the eyes.

### EXB-17 (improvement, medium). The lesson pictures are made with the weaker engine: black shadow sides, hard edges, and a display curve that flattens ratios

**Where.** All rendered frames in lessons 19 to 36; `dist/mesh-cpu-renderer.js:21-25`; the lab's two engines.

**Evidence.** The lesson illustrations are direct-light software renders with `ambient: 0`, so the unlit side is black: key alone in the lab ("Without B", software engine) reads RGB 20, 16, 13 on the shadow cheek against 190, 172, 159 on the lit cheek. I rendered the same reference once with the GPU path engine (64 samples, CPU emulated here, so ignore speed and grain): the shadow cheek rises to RGB 58, 48, 40, the nose shadow gains a real penumbra, and the far arm becomes visible (`shots/evidence-GPU-vs-software-L27.png`, `shots/evidence-GPU-vs-software-face-zoom.png`). That frame looks like a softbox in a small pale room. The software frame looks like a hard light in a black studio. Most visitors with a working GPU get the first in the lab and the second in every lesson picture. Separately, the software display mapping (`v/(1+v)` then sRGB) compresses upper midtones: a measured 2.24 stop scene difference between cheeks (B at -2 EV) displays as 1.58 stops, where a camera's tone curve would add midtone contrast.

**Why it matters.** The image description for the lesson 27 key-only picture says the opposite cheek and neck "fall into deep shadow". In the learner's own room, and in the lab on a GPU, it does not go black, so the first real frame looks "wrong" against the reference. Fill then seems to do more in the pictures than it does on set.

**Recommendation.** Re-render the lesson illustrations with the GPU path engine (or add the same room return and penumbra sampling to the software path used by the render scripts) so the pictures match both the lab default and a real room. Print the measured cheek ratio under each fill picture so the learner calibrates on a number. Offer "black studio" and "small pale room" as a visible switch and say which one each illustration used. A physics audit of the simulator was planned and did not run; my point is what the learner will see on set.

### EXB-18 (defect, low). Lesson 25 lists the same reference twice and has no loop reference

**Where.** Lesson 25 `references` in `dist/course.js`; "Further exploration" on LIVE `#lesson/classic-shaping`.

**Evidence.** Confirmed in the repo data and in the rendered links on LIVE: "Hannah Couzens / Profoto: Rembrandt lighting" and "Profoto · How to create Rembrandt lighting" both point to `https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-rembrandt-light`. Neither covers loop lighting. Lesson 52 already cites a loop and butterfly article that would fit.

**Recommendation.** Remove the duplicate and add one loop reference.

### EXB-19 (improvement, low). Framing names are one notch off trade usage

**Where.** Lab "Framing" select; captions in lessons 24, 27, 31, 32, 34 ("Head and shoulders").

**Evidence.** `CAMERA_FRAMING.portrait` spans 0.60 m and shows the sitter from the top of the head to about the navel. Photographers call that a half-length or waist-up portrait. "Hair and face detail" (0.34 m) is a tight headshot from 0.96 m, and "Upper body" (1.25 m at 50 mm) is a three-quarter length.

**Recommendation.** Rename to "Tight headshot", "Half-length (waist up)" and "Three-quarter length", or reframe the first preset to end at mid-chest.

### EXB-20 (improvement, low). "The S65T grid" and "its deflector plate" are optional purchases

**Where.** Lessons 25, 31, 35; presets `single-rembrandt` and `rembrandt` ("Use AD300 + S65T with its fabric grid").

**Evidence.** Retail listings for the S65T give the box contents as inner diffuser, front diffuser and bag, with the grid marked "Yes (Not Included)" and a beauty dish plate sold separately. The owner may well own the grid (a book note says "its fitted grid"). A public reader with the same softbox may not.

**Recommendation.** Say "the optional fabric grid (sold separately)" once in each lesson, and offer the no-grid alternative that already exists in the course: feather the box, or flag the wall side with a black card.

### EXB-21 (improvement, medium, outside my lane). Five lesson reference lists and thirteen reading assignments link to a full book PDF on a personal web site

**Where.** Reference lists of lessons 4, 8, 18, 32 and 35, and the 13 Grey assignments in `dist/book-reading.js`; `SOURCES.md:113` calls it the "supplied PDF".

**Evidence.** A PDF on a personal website (the address is in the cited source files) is used as the link for Christopher Grey's Amherst Media book. The other four books link to a publisher or store page. I could not open the file from here, so I cannot confirm who hosts it or with what permission.

**Recommendation.** For a public resource, link to the publisher or a retailer and keep page numbers, as the other books do. If the hosting is authorised, say so in `SOURCES.md`.

### EXB-22 (improvement, low). Background and accent lessons need three working numbers: zoom, tone and where the bright part goes

**Where.** Lessons 32 and 34.

**Evidence.** "bare SB-5000 for the background" does not say what zoom to set, although zoom decides whether the wall gets a wash or a hot centre (24 mm against 200 mm on this flash). The snooted Sigma should be zoomed long so less light is wasted in the snoot. Neither lesson says how bright a background reads against the key (the same incident reading as the key renders the paper at its true tone; each stop under darkens it one stop). The lab's picture puts the bright side of the wall behind the shadow side of the face, which is the classic checkerboard, but the text never names the principle.

**Recommendation.** Add those three sentences.

### EXB-23 (improvement, low). The modelling lamp is the fastest teacher in the room and lessons 19 to 36 never use it

**Where.** Lessons 25, 29, 31, 32.

**Evidence.** The term "modeling lamp" appears in lesson 1 only. The AD300Pro II has a 12 W lamp and the V100 a 2 W lamp.

**Recommendation.** In lesson 25 add: "Darken the room, switch on the modelling lamp and walk the stand while you watch the nose shadow. Fire a frame only when the shadow looks right." Same for aiming the hair light and the snoot.

### EXB-28 (improvement, low, outside my lane). A first-time visitor to the three-light and four-light lessons finds the main button disabled

**Where.** LIVE `#lesson/third-light` and `#lesson/four-light-separation`, button "Add accent to my setup" and "Add background light to my setup".

**Evidence.** With a fresh profile on LIVE the primary green button is disabled on both lessons; the note reads "Start with only A + B on, then add source D. You can also load the lesson reference." (and "A + B + D ... source C" on lesson 34). On lesson 27 the same control ("Add fill to my setup") is enabled. These two lessons are steps 3 and 4 of the home page "Classic setups" strip, so many people will arrive on them directly.

**Recommendation.** Keep the progressive build, it is the right idea. When its precondition is not met, make "Load reference setup" the primary button, or let the button say "Set up A + B for me, then add D".

## 5. Top 5 changes I would make first

1. **Move three reference lights and re-render five frames** (EXB-01, EXB-02, EXB-03). Key for lesson 25 up to 2.05 m with loop at -35 degrees and Rembrandt at -50 degrees; hair light D to about 150 degrees, 1.0 m, 2.2 m; lesson 33 rim to about 150 degrees, 1.2 m, 1.7 m. The lab already draws the correct result in each case. Render the new frames with the GPU path engine so they also gain soft shadow edges and room return (EXB-17). This removes every place where a picture in my range teaches the wrong look.
2. **Give fill its language** (EXB-04). One ratio table in lesson 27 or 28, the convention stated once, the measured ratio printed under each fill picture.
3. **Add the missing set-up lesson** (EXB-05, EXB-13): channel, groups, solo from the transmitter, the Sigma's optical slave, the first frame checklist for the Zf. Rewrite the trigger paragraph in lesson 22 so a stranger can follow it.
4. **Make the eyes teach** (EXB-06): a catchlight clock diagram in lessons 25 and 31 now, neutral brown irises now, a rendered or photographed catchlight next.
5. **Fix the order and the grip** (EXB-15, EXB-08, EXB-16): lesson 22 before 20 and 21; butterfly and split next to lesson 25 and before clamshell; a reflector as the first clamshell lower source at a height a stand can reach; one reusable stand and sitter safety checklist.

## 6. Bigger ideas that would make this amazing

### EXB-24 (idea). A meter in the lab: per-light readings and a live ratio

The engine is already linear and additive: on LIVE `#lab/combined-flash-reading`, A only (0.761) plus B only (0.085) equals both (0.847) on the lit cheek to within one percent after inverting the display curve. Expose that. Let the learner tap a point on the face (or choose "lit cheek" and "shadow cheek") and show each active light's contribution as an f-number relative to the camera aperture, their sum, and the lit to shadow ratio as "4.7:1". Lesson 28 could then be rehearsed without owning a meter, lessons 27 to 30 would become a ratio trainer, and lesson 34 could show "background reads one stop under the key". I have not seen a free lighting simulator do this.

### EXB-25 (idea). Real photograph plates for the eight classic setups, shot by the owner on this exact kit

For each classic setup: the final portrait, an eye close-up, a wide photograph of the set, and the recorded settings (group, power, distance, height, meter reading or histogram). Place the photograph beside the lab render with the same marks, and give every classic lesson the "Compare your photographs" panel that lesson 36 already has. Anyone learning with this kit will shoot these anyway, and "simulation beside photograph, same floor plan" is the single most persuasive thing this site could publish. It also answers everything the renderer cannot show: catchlights, skin sheen, hair sheen, flare, room fill, colour between four different flash models.

### EXB-26 (idea). A set card for every multi-light lesson

One phone-sized card per lesson: a to-scale floor plan with softbox footprints, distance and height for each stand, group letter, modifier, starting power, the build order (ambient check, key, fill, separation, background), and the record table from `exercise.fieldRecord` as fields that save with the lesson note. On a real set I work from exactly this kind of card.

### EXB-27 (idea). Two lessons I get asked about every week

"Glasses without glare" (the same law of reflection as lesson 19: raise the key, tip the temples, turn the head, flag what remains) and "The flash did not fire" (a troubleshooting tree: channel or ID mismatch, group switched off, unit asleep, silent shutter, shutter above sync, an optical slave fired by a preflash, recycle not finished).

## 7. Role-specific sections

### 7.1 Lesson scorecard

Scores are 1 (poor) to 5 (excellent). "Accuracy" covers the text and the reference setup together, because the learner copies both.

| # | Lesson | Accuracy | Practical value | Clarity | Illustration | Verdict | One-line fix |
|---|---|---|---|---|---|---|---|
| 19 | Move a reflection off a bottle label | 5 | 3 | 4 | 3 | Revise, move after 36 | Add a real photo pair and the spectacles case; it interrupts the one-light sequence here. |
| 20 | Use distance to control falloff | 5 | 5 | 4 | 4 | Keep | Teach lesson 22 first, since this one already works in EV and stops. |
| 21 | Give one sitter room to move | 5 | 4 | 4 | 4 | Keep, or fold into 20 | Retitle "Depth of light"; say the face-height key is for the arithmetic, not a portrait recipe. |
| 22 | Make exposure repeatable | 5 | 4 | 3 | 4 | Revise | Add the first frame checklist for the Zf; rewrite the trigger paragraph role-first. |
| 23 | Choose the bounce surface for a portrait | 5 | 4 | 4 | 3 | Revise | Shoot the bounce frames first, flag the head, name the V100N; needs real photographs. |
| 24 | Balance a window with one flash | 5 | 3 | 4 | 3 | Revise | Make the reference a real balance (window as key, flash two stops under) and mention colour. |
| 25 | Loop and Rembrandt lighting | 3 | 3 | 3 | 2 | Revise and re-render | Key to 2.05 m, loop at -35 degrees, Rembrandt at -50 degrees, add the triangle criteria. |
| 26 | Shape the shadow cheek with a card | 5 | 5 | 5 | 4 | Keep | Give a card size (A1 foam board or larger) and warn that a real room is more open than the render. |
| 27 | Key and fill with two lights | 5 | 4 | 4 | 4 | Keep, absorb 29 | Add the ratio table and print the measured ratio under the picture. |
| 28 | Predict the combined flash reading | 5 | 3 | 3 | 4 | Revise | Name the ratio, add both meter conventions and the no-meter aperture trick, show the record table on screen. |
| 29 | Find the shadow made by the fill | 5 | 4 | 4 | 4 | Merge into 27 | Becomes "where to put the fill", the second exercise of lesson 27. |
| 30 | Balance two lights across the cheeks | 4 | 2 | 4 | 4 | Revise | Call it cross lighting, show why it flattens, add the near-axis version that flatters. |
| 31 | Build clamshell and beauty light | 4 | 3 | 4 | 3 | Revise | Reflector first, a lower height a stand can reach, key at about 40 degrees, teach butterfly before it. |
| 32 | Three-point lighting with a hair light | 3 | 3 | 4 | 2 | Revise and re-render | Move D above and behind; teach the low side position separately as a kicker. |
| 33 | Keep the rim, remove the haze | 4 | 4 | 4 | 3 | Revise | Put the rim behind the sitter; add hood, look-back test and barn doors before the card. |
| 34 | Four-light portrait with a background light | 4 | 4 | 4 | 3 | Revise | Inherit the corrected hair light; add zoom, background tone against the key, and the checkerboard idea. |
| 35 | Choose a grid or a snoot | 4 | 4 | 4 | 4 | Keep, absorb 36 | Add barn doors and measured beams of the real AK-R1 pieces; the header says 2 lights but one is used. |
| 36 | Resize an SN-04 wall spot | 5 | 3 | 4 | 4 | Merge into 35, or keep as the owner's field sheet | Hide the unit behind the torso; test the included honeycomb. |

**Quizzes.** All 18 quiz questions and explanations are factually sound, and several target a real misconception well (lesson 24: a slower shutter brightens daylight "wherever it reaches the scene", not only the background; lesson 27: equal power fractions do not mean equal exposure; lesson 33: fix the card position before judging the fabric). Two are too easy to test the lesson: lesson 25 asks which change alters a pattern "without moving the stand" (turning the face) and never tests the loop or Rembrandt definition; lesson 34 offers "Four is always more professional than three" as a distractor. I would add one picture-diagnosis question per pattern lesson, for example "the nose shadow runs sideways instead of toward the mouth corner: what do you change?" (raise the key).

**Terminology.** Mostly standard and careful (key, fill, negative fill, feathering, broad and short, clamshell, Paramount, normal sync against HSS). The exceptions: "hair accent" for a light in a kicker position (EXB-01); "rim" for a side light (EXB-03); "Head and shoulders" for a half-length frame (EXB-19); "SR adapter" for the Godox S-R1; "XR" used without saying it is a Godox receiver (EXB-05). The missing words are ratio, kicker, catchlight (rare), flag (two lessons only), barn doors, hood and group.

### 7.2 Numbers I recomputed and then measured in the lab

Lab values are scene-linear patch means after inverting the display curve (`v/(1+v)` then sRGB), on LIVE with the software engine.

| Lesson | Claim in the lesson | My calculation | Lab measurement |
|---|---|---|---|
| 20 | "+2.0 EV" restores the cheek at the far mark | Path 1.199 m to 2.388 m, factor 1.99, 1.99 stops | Cheek 0.787 near, 0.821 far at +2.0 EV (+0.06 stop) |
| 20 | "+0.9 EV" restores the wall | 0.93 stop for distance plus 0.08 for angle, about 1.0 | Wall 0.044 near, 0.044 far at +0.9 EV; cheek 1.04 stops down |
| 21 | "about 1.17 and 0.64 stops" | 2 x log2(1.5) = 1.17; 2 x log2(1.25) = 0.64 | 1.17 and 0.65 stops; frame 3 equals frame 1 within 0.01 stop |
| 22 | "about 98%" after f/8 and +1 EV | (5.6/8)^2 x 2 = 0.98 | 0.844 to 0.826 (0.979); 1/80 s changes nothing |
| 24 | 1/80 s "records twice" the window | One stop | 0.138 to 0.276 (2.00 times) |
| 27 | Fill at -2 EV | Key plus fill to fill is 5:1 | 4.7:1 on the cheeks (2.7:1 at -1 EV, 1.6:1 at 0 EV, 8.6:1 at -3 EV) |
| 28 | f/8 with f/4 gives "about f/9", "0.32 stop" | sqrt(80) = 8.94; log2(1.25) = 0.32 | Additivity holds: 0.761 + 0.085 = 0.846 against 0.847 |
| 28 | f/8 plus 0.3 stop is "about f/8.88" | 8 x 2^0.15 = 8.877 | Not a lab quantity |
| 28 | Two f/8 readings give "about f/11", nominal f/11 is "about f/11.31" | sqrt(128) = 11.31 | Not a lab quantity |
| 36 | Path "does not quite double"; -1.4 to +0.2 EV recovers the centre | 0.671 m to 1.237 m (factor 1.84); 1.77 stops less 0.12 for angle, 1.65 | Centre 1.64 stops down after the move, 0.10 stop down after +1.6 EV; cheek unchanged |

I found no arithmetic error and no disagreement between a lesson number and the lab.

### 7.3 Errors and misleading statements

There is no wrong physics and no wrong arithmetic in the prose of lessons 19 to 36. Everything below is a statement that the reference setup or the picture contradicts, or an instruction that will not work as written.

| # | Lesson | Exact quote | What is correct | Basis |
|---|---|---|---|---|
| 1 | 32 `third-light` (caption) | "The snooted Sigma lights that small patch while the wall stays dark." | In the reference the Sigma also lights a strip of forehead and temple, the ear and the flank of the nose. A hair light must come from above and behind the head. | LIVE lab "D only" frame; standard hair light practice (light above and behind, face shielded by the skull). |
| 2 | 25 `classic-shaping` (text against its picture) | "Adjust its position until the nose casts a short downward shadow that stays separate from the cheek shadow." | The pictured loop at -45 degrees has a sideways shadow with a horizontal lower edge, because the key is 22 degrees above the face. A loop needs the key roughly 30 to 45 degrees above the eye line. | The lesson's own image; LIVE lab at 2.05 m shows the downward loop. |
| 3 | 25 `classic-shaping` (caption) | "At −57° the shadows meet and a triangular patch of light remains below the eye." | True as geometry, but the patch has a horizontal base, is much wider than the eye and leaves the far eye in shadow, so it is not the pattern photographers mean by Rembrandt. | Established criteria: triangle no wider than the eye, no longer than the nose, far eye lit. |
| 4 | 33 `rim-flare-test` | "Set up a soft key and a rear flash behind the sitter on camera right." | The lab reference for this lesson keeps the flash beside the sitter (117 degrees around, 0.3 m behind the shoulder line), where it lights the front of the shoulder and chest and poses little flare risk. | Preset coordinates; LIVE lab "D only" frame. |
| 5 | 24 `window-flash-balance` | "If the window already gives the intended shape, the flash may only need a quiet supporting role." | The illustrated third frame and exercise step 3 use the flash at 0.0 EV, which puts about six times the window's light on the lit cheek from the same side. The demonstration is flash as key, not flash in a supporting role. | LIVE lab measurement 0.138 against 0.965. |
| 6 | 31 `clamshell-beauty` | "Use the V100 with the Godox S65T 65 cm on its own Bowens bracket below the lens and tilt it up." | Workable, but the reference centre height of 0.65 m is below the minimum height of most light stands, and the classic and simpler lower source (a reflector) is not offered in the body text. | Preset `clamshell`; common stand specifications; standard clamshell practice. |
| 7 | 36 `sn04-spot-size` | "Keep A hidden behind the sitter and aim it at the wall." with "the flash height of 1.25 m" | A monolight with reflector, adapter and snoot at face height directly behind a head is only hidden in a tight frame with a still sitter. Hide it behind the torso and tilt up. | Dimensions of the unit against a head about 15 cm wide; fixtures are invisible in the lab portrait. |
| 8 | 28 `combined-flash-reading` | "Turning its dome toward each flash in turn would change how it receives the light." | True, and right for this additivity test. But pointing the dome or flat disc at each light in turn is the standard way to meter a ratio, so the sentence needs its counterpart or the learner will think that method is wrong. | Meter manufacturers' ratio procedures; common studio practice. |
| 9 | 25, 35 | "Use the S65T grid when a soft key spills onto the wall." and "Use the S65T fabric grid when you want a broad soft source with reduced spill." | The S65T ships with two diffusers and a bag; the grid is an optional purchase. Correct for an owner who bought it, imprecise for the public. | Retail box contents (grid "Not Included"). |
| 10 | 24, 27, 31, 32, 34 (captions) | "Head and shoulders" | The frame spans 0.60 m and runs from the top of the head to about the navel: a half-length portrait. | `CAMERA_FRAMING.portrait` in `dist/camera.js`; the images. |
| 11 | 30 `balance-both-cheeks` | "Let each softbox light its own side of the face." | As an exercise, fine. As a portrait setup, equal lights 65 degrees either side is cross (copy) lighting and is normally avoided on faces; the lesson should say so. | Standard portrait practice. |
| 12 | 22 `exposure-control` | "The SB-5000 uses your XR" | Correct for the owner (Godox XR receiver, flash kept in TTL mode). Opaque to anyone else: the product is never introduced. | Godox XR product documentation. |

Statements I checked and can confirm as correct, because they are the ones I expected to be wrong: the XR TTL-mode requirement, the Sigma preflash warning, the SB-5000 bounce zoom lock, the AD-AS adapter for the SN-04, the 1/512 minimum and the 12 W bi-colour lamp of the AD300Pro II, and 1/160 s as a safe speed under the Zf's 1/200 s sync.

### 7.4 Illustration review

I looked at every picture, enlarged, and asked whether a student would learn the right thing from it.

**What all the lesson renders share.** They are software-engine frames. No frame that shows a face has a catchlight. The irises are a dark red (about RGB 73, 32, 24). Skin is matte with no sheen, so a soft key and a bare flash differ only in shadow edge. The unlit side is black because the presets have no room return. The GPU path engine does visibly better on the last two points and on shadow softness (`shots/evidence-GPU-vs-software-face-zoom.png`), which is the best argument for re-rendering the illustrations with it (EXB-17). To my eye, shadow edges from the 65 and 80 cm boxes read harder than those boxes look at 1.2 m in a real room (the chin shadow in the clamshell key-only frame is a crisp black band where I would expect a gradient several centimetres wide). There are small mesh artifacts at the hairline (black specks in `hair-accent-on.webp`) and curved banding inside the lesson 25 triangle. At half-length size the model is serviceable. In the detail crops, which is where the named patterns are taught, the eyes are distracting. Three-frame comparisons display each frame at 243 px wide on a 1440 px desktop, too small to read a nose shadow edge without opening "Compare at full size".

**Pictures that teach well (protect them).**

- Lesson 20, three frames: the wall patch and the cheek trade places exactly as the caption says. The best picture set in my range.
- Lesson 21, four frames: the second pair visibly changes less.
- Lesson 22: f/8 darkens both cheek and wall, +1 EV restores both, the shadow does not move.
- Lesson 27, fill off and on: clear, and the pair that should carry a ratio label.
- Lesson 29, bare fill alone at +65 and 0 degrees: the strongest "now I see it" picture in the range.
- Lesson 30, four frames: clean logic even though I question the setup.
- Lesson 31: the neck band under the chin is the right thing to point at.
- Lesson 34: the wall gradient is obvious and honest about being uneven.
- Lessons 35 and 36: pool size and centre brightness are unambiguous.
- Diagrams: the two ray diagrams in lesson 19 are geometrically correct (the normal bisects the card and camera directions); the bounce diagram in 23 is clear; the three card plans in 26 with floor marks are exactly what I would tape to a wall; the tenths diagram in 28 is right; the flag diagram in 33 is correct and elegant.

**Pictures that mislead.**

- Lesson 25, both frames: sideways loop, wide dim "triangle" (EXB-02). The most important pair in the range is the weakest.
- Lesson 32, `hair-accent-on.webp`: the accent is a strip on the forehead and temple plus a small hair patch. It changes under 1 percent of the pixels (a region about 55 by 98 px of the 400 by 500 frame) and is invisible in the home page strip (EXB-01).
- Lesson 33, sleeve crops: a broad lit band with an odd dark shape on the chest (the arm's own shadow). It reads as a side light, not a rim (EXB-03).
- Lesson 24, third frame: flash dominates where the text describes a supporting role (EXB-07).
- Every key-only frame overstates contrast (black shadow side) and every fill frame understates it (display curve). Print the ratio under the fill frames (EXB-17).

**Lessons that need a real photograph.**

- 25 Loop and Rembrandt: one real face, two frames, with catchlights. Nothing else will teach the triangle properly.
- 31 Clamshell: the two catchlights and the under-chin fill are the whole point.
- 32 Hair light: sheen on real hair is specular; the renderer shows a brown patch.
- 33 Flare: the lab cannot show veiling flare at all. A card-out and card-in pair is the lesson.
- 23 Bounce: there is no rendered picture and the lab cannot bounce in the software engine. A direct, wall, ceiling triptych is the natural illustration.
- 26 Card fill: a no card, white, black triptych from a real pale room.
- 19 Bottle: one frame with the stripe on the lettering and one with it moved.
- 24 Window and flash: to show the colour difference honestly.

### 7.5 Fit with the owner's kit: what works and what will surprise you on set

What works as written: AD300Pro II in the S65T or the Lapgood through a Bowens bracket; the V100N in the other box on a speedlight bracket; SN-04 on the AD300Pro II through the AD-AS ring (retailers describe the ring as fitting onto the standard reflector); AK-R1 pieces directly on the V100N and, through the one S-R1 adapter (the site calls it "the SR adapter"), on the SB-5000 or the Sigma; 1/160 s on the Zf; the 1/512 floor and 0.1 stop steps of the AD300Pro II, which make close softbox work at f/5.6 and ISO 100 easy and leave room for the +2 EV steps in lessons 20 and 21.

What will surprise you:

1. **Something has to sit on the Zf.** No lesson says what. If the V100N is the sender it cannot also be the fill in lessons 27 to 34.
2. **1/160 s is not on the Zf shutter dial.** Use the 1/3 STEP position and the command dial, or the X position (flash sync speed from Custom Setting e1).
3. **The SB-5000 on the XR** stays in TTL mode on its own screen, wants its zoom set by hand (24 to 35 mm for a wash on the wall, 105 to 200 mm for a hot centre), and should have its standby timer switched off so it does not sleep on the receiver.
4. **The Sigma on its optical slave** is not a radio group. Set its power on its back panel, keep its sensor in sight of another flash, and keep every other light in manual, because one TTL preflash fires it early. Its recycle is 4 to 6 s at full power, so keep it in low power roles (hair, background), which is what the course does.
5. **The V100N inside the 80 cm box** should be zoomed to its widest setting (or wear the dome) so it fills the box. Its 2 W lamp is too weak to preview a shadow through two diffusers in a bright room; darken the room.
6. **The clamshell lower box** at a 0.65 m centre needs a floor stand, a chair or the floor. A normal stand will not go that low.
7. **The hair light** as drawn in the lab is 65 cm from the head. Move it up and behind (EXB-01). A stand that reaches 2.2 m, or a boom, is the piece of grip the kit list does not mention. Four lights need four stands, one of them low and one of them tall.
8. **The SN-04 behind the sitter** shows at face height. Drop it behind the torso and tilt up. Try its honeycomb.
9. **No flash meter is in the kit.** Lesson 28 needs one (a basic incident flash meter with tenths is enough) or the RAW route. The aperture trick in EXB-10 gets you a two-stop fill without either.
10. **The S65T grid** that lessons 25 and 35 call for is a separate purchase if it did not come with yours.
11. **Four different flash models will not match in colour.** Expect the Sigma and the SB-5000 to differ slightly from the Godox units. It matters most when the Sigma lights hair or skin. Lesson 41 has the method; do it early.
12. **The fill box and the camera want the same place.** In the reference the edge of the 80 cm fill box is on the lens axis, and in the tight framing the camera stands in front of the fill. The default top view draws lights as dots (only the 3D view draws the softbox disc to scale), so the plan does not warn you. Slide the box sideways until it clears the frame, or raise it over the camera.
13. **Barn doors and gels in the AK-R1 kit are never used in lessons 19 to 36.** They are the right tools for lesson 33 (flare), lesson 23 (bounce spill) and lesson 24 (colour).

### 7.6 What I would teach differently

**Order.** My sequence for this stretch of the course:

1. Exposure and manual power (22), with the first frame checklist. New: wire the set (channel, groups, solo).
2. Distance: falloff to the background (20), depth of light for a moving sitter (21).
3. One-light patterns in one block: butterfly (52), loop and Rembrandt (25), split (53), broad and short (15), each with key height and a catchlight.
4. Fill, from free to costly: what the room gives and the card (26), a second light and where to put it (27 with 29), ratios and metering (28). Cross lighting (30) as a cautionary side lesson.
5. Clamshell (31), now that butterfly and the card are known.
6. Separation: rim and kicker with flagging (33), hair light (32), background light (34), then beam control (35 with 36).
7. Location light with one flash: bounce (23), window and flash (24).
8. Reflections: bottle (19) and spectacles.

**Craft I would add.**

- **Key height by the face, not by the tape.** Raise the key until the nose shadow points at the corner of the mouth and the catchlights sit at ten or two o'clock. If the catchlights vanish, come down.
- **Ratios as numbers and as looks.** 2:1 open, 3:1 classic, 5:1 modelled, 9:1 low key, and the two ways to set them (meter, or the aperture trick).
- **Build order on every set.** Ambient frame is black; key alone; fill alone; both; separation alone; background alone; everything. The course does this in lesson 34. Make it the ritual from lesson 27 on.
- **Flag before you grid, grid before you power down.** Black card, barn door, grid, then output. And the look-back test: if the subject's nose or the lens can see the front of a flash, that flash is lighting it.
- **The small white room is a fill card you did not ask for.** Lesson 26 hints at it. Say it plainly, and show black fabric on the shadow-side wall as the cheapest contrast control there is.
- **Checkerboard separation.** Bright background behind the shadow side of the face, darker behind the lit side. One sentence in lesson 34.
- **Hair colour sets hair light power.** Blond and grey need about a stop less than the key, dark hair a stop more. Start there, then judge texture.
- **The modelling lamp and the group buttons are your two fastest teachers.** Walk the stand with the lamp on; solo each group from the transmitter.
- **Grip and people.** Weight the stand, one leg under the load, warn the sitter before the first pop.

**Merge, cut, split.**

- Merge 29 into 27. Merge 36 into 35 (or keep 36 as an owner-only field sheet). Fold 21 into 20 if the lesson count needs trimming.
- Split nothing, but slim 25: drop the broad and short paragraph (lesson 15 owns it) and the grid and feathering paragraph (lesson 18 owns it) and spend the time on height and the triangle.
- Reframe 30 rather than cut it. Matching two lights by eye is a useful drill; presenting equal cross lights as a portrait setup without a warning is not.
- Add two: "Wire the set" before 27, and "Glasses without glare" beside 19.
