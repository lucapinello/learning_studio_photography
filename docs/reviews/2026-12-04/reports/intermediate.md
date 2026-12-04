> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Intermediate learner** (own three-light kit, wants to improve real shoots). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 30 screenshots this report cites are in [`../evidence/intermediate/`](../evidence/intermediate/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Intermediate learner review: controlled two, three and four light portraits

Finding ids in this report (INT-01 to INT-28) match [`../all-findings.json`](../all-findings.json), which holds the full evidence, repro steps and screenshot paths. Screenshots named `shots/<name>.png` are in [`../evidence/intermediate/`](../evidence/intermediate/) as `<name>.webp`; the reviewer's notes, scripts and PDFs are not included.

## 1. Who I am and what I did

In this role I am 41, four years into photography and fluent in manual exposure. I own a Godox AD200Pro, a Neewer Vision 4, a Godox TT685 II, a 90 cm octabox, a 105 cm shoot-through umbrella, a 7 inch reflector with a 20 degree grid, a 5-in-1 reflector and a V-flat, and I shoot in a 3.2 x 4.0 m room with a 2.4 m ceiling. I can make a decent one-light portrait; I came for repeatable ratios, clean low key and high key, and some gel work.

What I exercised, over roughly two hours of scripted sessions (46 scripts, about 170 screenshots; the key ones viewed directly or as montages):

- **Origins and versions.** LIVE is the primary target. Important: **LIVE moved from 0.7.50 to 0.7.51 while I was working** (at about 05:10 UTC I found `index.html` loading `app.js?v=0.7.51`). I downloaded the live files and diffed them against the repo: 0.7.51 adds `lesson-introductions.js` (a new opening paragraph per lesson, used on the lesson page, in the lab guide and in print), moves "Print this lesson", indexes the introductions in lesson search and adjusts narrow-screen CSS. Nothing else changed. Every defect below was confirmed on LIVE 0.7.51 at least once; the heavy lab loops ran on LOCAL (0.7.50, identical lab code). Code line numbers refer to the repo at 0.7.50.
- **Kit onboarding (LIVE, 1440 x 900):** built my three-light kit and modifiers in Your kit, saved it, swept all 53 lessons to see what adapts, opened the lab with my kit, set the room to 3.2 x 4.0 x 2.4 m, and computed with the app's own room code whether each lesson's reference fits my room.
- **Ten lessons worked in the lab exactly as written (software engine):** 20, 22, 27, 28, 31, 32, 34, 38, 39, 40, using Full setup, Without, Only, Keep frame and Compare my frames. I measured portrait patches by inverting the software renderer's display curve, so I can state changes in stops. These are displayed image levels from the simulator, not photographic measurements.
- **Study routine (LIVE 0.7.51):** notes, completion, progress, "Continue learning", resume, Save setup, Field notes, Export setup, import into a fresh profile, export and re-import of the whole notebook, and a friend's setup imported into my profile.
- **Print:** five lesson handouts rendered with print media emulation, full-page screenshots and `page.pdf()`; "Print the course" measured.
- **Planning a real shoot:** a three-light plan in my room with my kit; what can be exported; top, 3D and expanded plan views.
- **Reading room, lesson library and search** for ratios, gels, low key, high key, hair light.
- **Viewports:** desktop 1440 x 900, laptop 1280 x 720 and 1366 x 768, tablet 820 x 1180 and 1180 x 820 with touch emulation.
- **GPU path:** two spot checks only (high key and clamshell) under CPU emulation, to see whether the path tracer changes my conclusions. I report nothing about its speed or grain.

What I did not cover: a real GPU, a real tablet or phone (touch emulation is not a finger), external article and video links (unreachable from the review machine), accessibility, the other 43 lessons beyond a kit-adaptation sweep, the "Compare your camera photos" viewer, and any real flash. I do not own a flash meter, so lesson 28's studio part is judged on paper.

## 2. Verdict

This is the most honest and most carefully engineered lighting course I have used, and its core loop (one deliberate change, isolate each light, compare two frames) is exactly how I should have been learning. The exercises are numerically true to the lab: lesson 20's wall match is exact to 0.00 stop, lesson 22 restores 98.2 percent as the text promises, and adding one light at a time on top of my own setup works beautifully. But for someone at my level it stops one step short of being a tool that improves my next shoot. The lab will not tell me a ratio or a number I can dial into a flash, it cannot hand me a diagram, the printout is the lesson text and not a shoot sheet, the kit editor only really fits the owner's four flashes and two softboxes, and there is no path that lets me start at two lights. And there is one bug that must be fixed before anyone else relies on Your kit: opening any saved setup silently overwrites the kit.

## 3. What is already excellent (keep it)

1. **The lessons are true to the simulator, to the decimal.** Lesson 20: far position at +0.9 EV gives the same wall patch as the near reference (58 against 58, 0.00 stop) with the cheek 1.05 stops down; +2.0 EV restores the cheek within 0.04 stop and lifts the wall 1.10 stops. Lesson 22: f/8 costs 1.03 stops, +1.0 EV restores 98.2 percent ("about 98%" in the text). Lesson 39: one background light brightens the right wall by 2.49 stops and the left by 1.41; two make them equal. Lesson 40: removing the key raises right-wall saturation from 0.48 to 0.62. Someone tested these properly.
2. **Full setup / Without X / X only.** Light-by-light isolation is the single best teaching device here, and the model is additive (A only plus B only equals Full setup within 1 percent), so what I learn transfers.
3. **The progressive chain on my own setup.** From my own one-light scene (my room, my key at 0.90 m and 1.75 m high, f/8), "Add fill to my setup", "Add accent to my setup" and "Add background light to my setup" each added exactly one source and kept my room, camera and key. This is the "controlled two, three, four lights" journey I came for.
4. **Kept-frame labels and captions.** The tray names the one thing that differs ("Frame 1 Full setup · A 0 EV · f/5.6" against "Frame 2 Full setup · A 0 EV · f/8"), flips registered frames with the arrow keys, and carries a complete recipe line. Downloaded PNGs have self-explaining names ("portrait-four-light-separation-female-straight-on-reference-only-a-software-...png").
5. **Honesty about limits.** "EV is a relative model setting, not a flash power fraction or TTL compensation." "The simulator does not reproduce your room's indirect bounce." "The display shows relative tones; check clipping and lens flare in your own photographs." I trust the rest more because of these.
6. **Compact recipes that fit a small room.** All 53 lesson reference setups keep every active light in place in my 3.2 x 4.0 x 2.4 m room.
7. **The "Classic setups" strip** (#01, #27, #32, #34 plus Butterfly, Loop and Rembrandt, Split, Broad and short, Clamshell, Rim light, Low key, High key). It is the only map for someone at my level and it gave me five of my next lessons in one glance.
8. **Notebook import.** Merging a notebook reports what happened ("The imported kit is now your current kit.", "1 duplicate setup was already saved."), appends rather than overwrites notes, and never silently drops anything. This care is exactly what is missing in the one place described in INT-01.
9. **Reading cards and the per-lesson reading view.** One-sentence takeaway, honest review state ("Index verified · video not watched"), and a "Try one change" practice. Nine entries for the low-key lesson is the right amount.
10. **Lesson 28's calculator and printable record table**, and the "Portrait challenge" with "One possible solution" in lessons 38 and 40. More of both, please.
11. **Layout holds up on my laptop and a tablet.** At 1280 x 720, one scroll puts portrait, compare buttons, plan and the main sliders in view with a sticky inspector; at 820 x 1180 there is no horizontal overflow and the portrait sits beside the controls.

## 4. Findings, most important first

### Critical

**INT-01. Opening a saved setup silently replaces my kit.**
- Where: Field notes, "Open in lab"; `dist/app.js:648-651` in `openSavedSetup()`.
- Evidence (LIVE 0.7.51 and LOCAL 0.7.50): I saved a two-light kit, saved a setup, then added a third light with the note "Tested 3 Dec: 1/16 bare at 1.0 m reads f/8 at ISO 100." and saved the kit. Opening the older setup put the kit back to two lights; the third light and its note were deleted, with no message. Separately, I imported a friend's setup; the report said "Lighting setup added to Saved setups. Your current setup and kit were kept."; pressing "Open in lab" replaced my whole custom kit with the four example flashes and switched "Use my kit in the light lab" off.
- Why it matters: Your kit is where I am told to keep "Triggering, compatible modifiers, tested settings". Losing it by opening an old study breaks trust, and it makes sharing setups dangerous. The quality plan itself says "No observation or kit should disappear silently."
- Recommendation: never write `saved.kit` when opening a setup. Render with my kit; if the stored kit differs, ask (keep mine by default) and offer Undo. Add a regression test.

### High

**INT-02. The lab has no meter.** No key to fill ratio, no per-light contribution, no readout for a patch. Lesson 28's lab guide asks me to "First set the fill two stops below the key at the meter" and then says the readings "come from your own equipment"; lesson 20 asks "How much darker is the lit cheek?" with nothing to read. By sampling pixels I found that in the lesson 27 reference "B at −2 EV" is only 1.71 stops under the key at the forehead, and the lit to shadow cheek ratio runs 4.19:1 (key alone), 2.93:1 (B −3), 2.33:1 (B −2), 1.74:1 (B −1). A learner cannot get those numbers. Recommendation: a virtual incident meter at the face (each source alone, total, f-numbers with tenths, key to fill in stops and as a ratio), a two-patch spot probe on the portrait, and a "hold key exposure" toggle.

**INT-15. Lighting ratios are never named or taught.** The word appears once in a lighting sense, in lesson 27 ("does not directly equal a final lit-cheek-to-shadow-cheek ratio"). No lesson states 2:1, 3:1 or 4:1, explains the two conventions, or gives a starting range for fill, hair light or a white background; lesson 39 says "there is no universal power fraction or meter offset". The reading room has one entry out of 188 that mentions a ratio. Recommendation: a lesson after 28, "Set and repeat a lighting ratio", with a printable table and honest starting ranges marked as starting points, built on the meter from INT-02.

**INT-04. No lighting diagram or setup sheet can leave the lab.** The export-type controls are "Save setup", "Export setup" (JSON with x, y, z) and "Save portrait PNG". The plan has lettered dots and no labels for modifier, distance, direction, height or output. The only complete human-readable recipe is the caption inside "Compare my frames", which disappears on reload. For lesson 34's five-frame record I had to assemble my own contact sheet. Recommendation: "Setup sheet" for print and PNG/PDF with a labelled diagram, per-light table, camera block, solo frames and a notes area; `keptFrameMetadata()` already has the numbers.

**INT-07. A three-light kit cannot run the three-point lesson without re-assigning slots.** A blank three-light kit lands on A, B, C. Lesson 32 then says "D · Hair accent [em dash] Unassigned, stays off" and "In Your kit, move the light from C to D and save."; in the lab the D panel reads "No light assigned" and the compare buttons are disabled. After moving the light to D, lessons 34, 39 and 40 complain about C. Eight lessons use slot D, and the letters mean different jobs per recipe. Three lights is the most common kit above two. Recommendation: map by role, or offer a one-click per-lesson mapping that leaves the saved kit alone, and offer reduced versions when a lesson needs more lights than I own.

### Medium

**INT-12. First click on Full setup / Without / Only is lost after typing a room dimension (defect).** LIVE 0.7.51 and LOCAL, five runs, also with a 110 ms human-like press: type a value in "Subject to back wall", press Enter, wait, click "Without A". Events: mousedown, focusout, mouseup, no click; `aria-pressed` stays "false"; the second click works. The number field commits again on focusout (`studio-controls.js:126-130`) and `refreshControls()` (`app.js:422`) rebuilds the comparison bar under the pointer. This is exactly lesson 38's step 2. Fix: skip unchanged focusout commits and update the buttons in place.

**INT-14. Search matches substrings without ranking (defect).** "low key" in "Search lessons" gives "27 of 53 lessons" starting with 03, 04, 05; the low-key lesson is 21st. "ratio" gives 14 lessons, none about ratios (separation, duration, illustration). In the reading room "low key" gives 26 and "low-key" gives 3; "intermediate" gives 0 because level is not indexed. Rare single words work ("gel" returns 35, 40, 41, 50, 51). Fix: word-boundary and phrase matching, title-weighted ranking, index level and format.

**INT-13. No way in for someone past the basics.** The hero offers "Start with one light"; filters are text, flash count and "Illustrated only". After I completed 27, 32 and 38, "Continue learning" pointed to lesson 01, because `nextLesson()` returns the lowest-numbered incomplete lesson. 45 different eyebrow labels on 53 lessons means nothing is grouped; 34 lessons are one-light; Butterfly (#52) and Split (#53) come after the capstone (#51). Recommendation: three or four named tracks with counts and minutes, a one-question placement that marks foundations as known, and a "Continue" that follows the track.

**INT-05. The printed lesson is a reprint, not a shoot sheet.** Each handout is two clean A4 pages of the lesson: images, brief, all prose, steps, quiz answer, sources. For the light stand it lacks a diagram, positions and heights, output per light, camera settings, a shot list and room for notes, and the steps it prints are lab clicks ("In Lights, switch C on."). Only 7 of 53 lessons have a fill-in table. "Print the course" is 128 pages. Recommendation: a one-page "Studio card" print target generated from the preset and brief.

**INT-08. Your kit knows two softboxes and two snoot names.** My umbrella had to become "Instead of Lapgood 80 cm" (the lab then offers it a "Fabric grid"), my gridded reflector went into the "Snoot on A" label, and my reflector and V-flat have no place. With my kit, the clamshell lesson puts a 105 cm umbrella above the lens and a 90 cm octabox below it at 0.65 m. Recommendation: a modifier inventory with types and sizes that drives the lab's Modifier list.

**INT-10. My room is forgotten.** I set 3.2 x 4.0 x 2.4 m; choosing another recipe or opening a lesson put it back to "5.0 × 4.8 × 2.8 m". Only the progressive chain and saved setups keep a room. Recommendation: "My studio" in Your kit (room, wall distance, wall tone, sitter eye height), applied to every new reference, with a note about anything that moved.

**INT-11. No clearance or line-of-sight check when my larger modifiers are substituted.** My 90 cm octabox was accepted with its centre at 2.30 m under a 2.40 m ceiling. My 105 cm fill, dropped into the reference fill position (0.40 m right of the lens axis, 1.20 m in front of the sitter, camera at 1.70 m), would by my geometry hang across the lens axis about 0.36 m in front of the camera; even the stock 80 cm box clears the axis by only 6 cm. The portrait renders as if nothing were there. Recommendation: draw modifiers to scale in the top view, warn softly, and consider moving the reference fill behind or above the camera.

**INT-16. High key step 4 has nothing to show.** "Raise only background output in small increments and stop before contrast and edges become washed out." In the software preview the cheek, shadow cheek and jaw-edge patches are bit-identical from −0.4 EV to +2.0 EV on the background lights (wall 3.0 stops over the lit cheek); the GPU path lifts shadows by about 5 levels out of 255. There is no histogram although the lesson says "Check the image and histogram." Recommendation: reword the step to what the lab shows and add a histogram with clipping warnings, or add a first-bounce and flare term.

**INT-17. Hair and rim accents barely register, and there are no catchlights.** In the lesson 32 reference, switching D on raises the hair patch by 0.83 stop (RGB 46 to 64, still dark) and the temple skin beside it by 1.89 stops (RGB 126 to 186): the "hair light" mostly paints the forehead. A classic hair light from behind needed +2 EV, the slider maximum, to show a thin rim. Neither renderer shows catchlights in the clamshell lesson. Recommendation: move the reference accent further behind and higher, give hair a back-lit response, allow more EV for accents, render catchlights.

**INT-18. Exact values cannot be set by dragging.** Lesson 20 asks for 2.25 m; the 286 px distance slider reaches 82 percent of its 330 values by mouse and not 2.25 (2.24 or 2.26). There is no numeric entry or stepper for light distance, height or output; the keyboard works but a tablet has none. Recommendation: editable value readouts and plus and minus steppers.

**INT-19. Kept frames: two slots, flip view only, lost on reload, not saved with a setup.** Lessons 20, 27 and 39 have three states and lesson 34 has five. Recommendation: four to six slots, side-by-side and contact-sheet views, a "Build lighting record" button, thumbnails stored with saved setups.

**INT-20. With my kit active, the prose still describes the owner's flashes.** The "Your kit for this reference" box and the size substitution are good, but body text is untouched: 26 mentions of the example gear in "Know your four lights", 15 in "Choose a grid or a snoot", 12 in the four-light lesson. Reading cards stay tagged "Current kit" (meaning the example kit). Recommendation: write in roles with the example in brackets, collapse brand-specific notes, rename the tag "Example kit".

**INT-21. Reading room: 188 cards in one 52,555 px list.** The level is printed on each card but cannot be filtered or sorted; the first card a newcomer sees is an Advanced colour tutorial. Recommendation: open grouped and collapsed, add a Level filter, mark two or three "start here" picks per topic.

**INT-09. No reflectors, V-flats, flags or wall bounce.** The two lessons about my reflector and V-flat (26, 48) are field-only, clamshell cannot use a reflector below, and my white side walls 1.6 m from the sitter are not modelled. Recommendation: a passive panel object and a room wall tone with one bounce.

**INT-03. EV cannot be turned into power fractions.** "Names and rated output are descriptive." I leave the lab with 0.0, −2.0 and −1.0 EV and no idea whether the fill starts at 1/32 or 1/8. Recommendation: one calibration reading per light and modifier in Your kit.

**INT-23. No share link.** A custom setup lives at "#lab"; sharing means a JSON file and a walk through Field notes, which then triggers INT-01. Recommendation: "Copy link" with the scene in the URL fragment.

**INT-28. Nowhere to put my real photograph next to the lab frame.** The photo comparison viewer exists for four lessons. Recommendation: "Add my photo" on any lesson with a studio step and on saved setups, with three debrief prompts.

**INT-27 (outside my lane, low confidence). Check the rights for the linked full PDF of Christopher Grey's book** on a personal host, used by thirteen reading pointers and several lesson references.

### Low

**INT-06 (defect).** With my kit, the print handout of lesson 20 says "ungridded 65 cm softbox" in step 1 and "Keep the 90 cm softbox" in the brief on the same sheet (`app.js:698` skips `adaptSize`).

**INT-25 (defect).** "Illustrated only" leaves the count at "53 of 53 lessons"; all lessons are illustrated now.

**INT-22.** Saved setup cards show a name, "2 active sources" and a date. No thumbnail, recipe line, rename or note.

**INT-24.** "Head and shoulders" is waist-up, so the face where I judge fill is about 100 px wide (80 px on my laptop).

**INT-26.** Small frictions: the kit count menu jumps back to "2 lights"; completion cannot be undone; a hair tone chosen once follows me into later "reference" setups; direction shows two decimals ("116.57°"); a switched-off light is clamped by a temporary wall move, announced as "Room resized. Adjusted lights to fit." and not restored; two em dashes in the interface (kit box and reading coverage list); arriving at lesson 32 or 34 directly, the primary button is disabled and the working one is secondary.

## 5. Top 5 changes I would make first

1. **Stop the kit being overwritten when a saved setup is opened (INT-01)**, and fix the two small bugs I hit in the same sitting: the lost compare click after a room edit (INT-12) and the mixed softbox sizes in print (INT-06). A day of work, and it removes the only thing here that can hurt a user.
2. **Give the lab a meter and the course a ratios lesson (INT-02, INT-15).** A probe at the face that reads each light, the total and the key to fill ratio turns lessons 20, 27, 28, 31 and 39 from "look" into "look and measure", and it is the one feature that would change my next shoot.
3. **Let a setup leave the lab as a sheet (INT-04, INT-05, INT-19).** One "Setup sheet" for free lab work and one "Studio card" per lesson: diagram, per-light table, camera block, shot list, notes. Add the contact sheet of solo frames.
4. **Make Your kit true for other people's gear (INT-07, INT-08, INT-10, INT-20).** Role-based mapping for one to three lights, a real modifier inventory, my room remembered, prose written in roles. Without this the second goal of the project, a resource for people with different gear, stays out of reach.
5. **Add tracks with a placement shortcut and fix search (INT-13, INT-14, INT-21).** "Two to four lights" as a named track of about nine lessons, a "Continue" that follows it, and a search where "low key" finds the low-key lesson first.

## 6. Bigger ideas that would make this amazing

- **Calibrate once, plan forever (INT-03).** One meter reading (or one RAW card frame) per light and modifier, and the lab speaks in my power fractions and f-numbers. Combined with the meter, the plan I make on Thursday evening becomes the settings I dial in on Saturday.
- **Shoot plan mode.** My kit, my room and a chosen recipe produce a studio card; after the shoot I drop my photograph next to the lab frame and answer three prompts (INT-28). Plan, shoot, debrief is the routine of anyone past the beginner stage, and nothing online supports it end to end.
- **Bracket this control.** One button that renders a ladder of five frames while stepping a single control (fill from −4 to 0 EV, key height from 1.4 to 2.0 m, wall distance from 0.7 to 2.5 m) as a labelled contact sheet. It is the fastest way to learn to see a ratio, and it prints.
- **Reverse-engineering challenges.** Show me a rendered portrait made with two to four lights and let me rebuild it: place the lights, then reveal the answer light by light with a score for direction, ratio and background tone. Lesson 05 ("Rebuild a key from two views") already has the seed; the multi-light version is what an intermediate will come back for every week.
- **Reflectors, flags and wall tone (INT-09).** Even a one-bounce model would let clamshell use a reflector, would make negative fill visible, and would tell me the truth about low key in a small white room.
- **Histogram and clipping overlay (INT-16)** with a spot reading in stops, so high key and low key become things I measure and not only things I squint at.
- **Share links and a small recipe gallery (INT-23).** A link that opens my exact setup in a friend's browser, and later a page of community recipes that all open in the lab.

## 7. Role-specific sections

### Where the course meets my level and where it loses me

**It meets my level here:**
- The "Classic setups" strip and the progressive chain 01, 27, 32, 34. Adding one light at a time on top of my own key, in my own room, is the method I want.
- Light-by-light isolation and the five-frame record in lesson 34. This is how working photographers debug a set, and I had never been made to do it.
- Lessons 20, 38 and 40. Distance against wall tone, subject to wall distance for low key, and white spill diluting a gel are the three things I get wrong at home, and each is shown with one change and a clear control patch.
- Lesson 28's arithmetic (f/8 plus f/4 is about f/9, only a third of a stop) is the missing link between "fill at minus two" and what a meter says. It is the most useful ten minutes of reading in the course for me.
- The portrait challenges in lessons 38 and 40, with a withheld "One possible solution". They treat me as someone who can make a judgment.
- The refusal to oversell the simulator.

**It loses me here:**
- **The front door.** Everything says "Start with one light", "Continue learning" drags me back to lesson 01, and 34 of 53 lessons are one-light. The 0.7.51 introductions lean further toward beginners ("One stop is a doubling or halving of exposure."), which is right for them and slow for me. I need a door marked "you can already light a face with one softbox".
- **No numbers to stand on.** The course is so careful not to give a false rule that it gives me no starting points at all: no ratio names, no "try the fill about two stops under", no range for a white background. And the lab, which could show me, has no readout. I can see that B at −2 EV looks right; I cannot learn that it is a 2.3:1 cheek ratio.
- **The owner's shelf.** Lesson 02 is about four flashes I do not own, and the multi-light lessons keep telling me which Godox adapter goes on which Nikon. With my kit active the box at the top adapts and the story below does not.
- **Three lights.** The lesson called "Three-point lighting" told me my third light was in the wrong slot.
- **The hair light.** The reference accent paints my model's forehead more than her hair, and nothing I did at sensible output made hair glow. For three and four light portraits this is the light I most wanted to practise.
- **My passive kit.** A 5-in-1 reflector and a V-flat are how most home studios make fill and negative fill. The lab has neither, so clamshell with a reflector, the commonest version, cannot be tried.
- **The last metre.** I cannot print a diagram, I cannot print a shot list, and I cannot send a setup to a friend without a file and a hazard.

### Notes on the ten lessons I worked

All ten were opened from the lesson page and followed step by step in the lab (LOCAL 0.7.50, software engine, example kit so the text matches; key behaviours re-checked on LIVE 0.7.51 and with my kit). Stops are computed from portrait patches by inverting the software display curve.

| Lesson | Steps matched the controls? | Result matched the claim? | Doable at home with my gear? | Comment |
| --- | --- | --- | --- | --- |
| 20 Use distance to control falloff | Yes. Starting values are exactly as written (Female, Gentle head tilt, Hair and face detail, A only, 65 cm, −45°, 1.13 m, 1.65 m, 0.0 EV). But 2.25 m cannot be reached by dragging (2.24 or 2.26); arrow keys needed. | Yes, precisely. At +0.9 EV the wall is identical (0.00 stop) and the cheek is 1.05 stops down; at +2.0 EV the cheek is back within 0.04 stop and the wall is 1.10 stops up. | Partly. 2.25 m at 45 degrees needs 1.59 m to the side; my half-width is 1.6 m, and a 2.05 m centre puts the top of my 90 cm octabox at 2.5 m under a 2.4 m ceiling. I would scale to about 0.8 m and 1.6 m. | The best lesson of the ten. It asks "How much darker is the lit cheek?" and the lab cannot answer. Three states, two frame slots. +2.0 EV is the top of the slider. |
| 22 Make exposure repeatable | Yes. | Yes. f/8 costs 1.03 stops on cheek and wall; +1.0 EV restores 98.2 percent; 1/160 to 1/80 changes nothing. | Yes, trivially. | Below my level, but clean. The trigger section is about the owner's AD300, V100, SB-5000 and Sigma. |
| 27 Key and fill with two lights | Yes: Without B, Full setup, B at −3, −2, −1 EV. The primary button builds on my own key ("Add fill to my setup"). | Yes. Shadow cheek opens while the nose shadow stays; cheek ratio 4.19:1, then 2.93, 2.33, 1.74:1. | Yes with AD200 and Vision 4. The site cannot warn me if the fill I need is below a unit's lowest power, because ratings are only labels. | No ratio readout. The face is about 100 px wide in the default framing. With my 105 cm box the reference fill position is in front of the lens. |
| 28 Predict the combined flash reading | The lab part is only "Rehearse with A only, B only and Full setup". The calculator on the lesson page works (8 and 4 give f/8.94, +0.32 stop; 8 and 8 give f/11.31, +1.00 stop). | Calculator yes. The lab cannot show a reading, so "set the fill two stops below the key at the meter" cannot be rehearsed. | Needs a flash meter, which I do not own, or the RAW card method, which is doable but fiddly. | The lesson I needed most. It never says the word ratio. Its printable record table is the best handout element on the site. |
| 31 Build clamshell and beauty light | Yes: A on, B selected and off at −2 EV, as written. | Partly. The band under the chin opens dramatically (0.007 to 0.26 linear). The "shadow that starts to fall upward" is not visible at the default framing, only in a 5x crop, and the whole face brightens by 0.9 stop at B 0 EV because nothing holds exposure. No catchlights in either renderer. | Yes, but I would use my reflector underneath, which the lab cannot represent. With my kit the lesson puts a 105 cm umbrella above and a 90 cm octabox at 0.65 m below. | Open this lesson in "Hair and face detail". |
| 32 Three-point lighting with a hair light | With the example kit, yes, through "Load reference setup" (the primary button is disabled until only A and B are on). With my three-light kit the lesson is blocked until I move a light to slot D. | Narrowly. Wall and cheeks do not change, as claimed, but the accent adds 0.83 stop to the hair and 1.89 stops to the temple skin beside it; at +2 EV it is a hot patch on the forehead. | Yes with the TT685 and a grid. I would place it higher and further behind than the lab's 1.55 m at 0.67 m. | The lab under-sells the hair light. A hair tone I chose once followed me into this "reference". |
| 34 Four-light portrait with a background light | Yes. Each solo frame needs select then "X only", and five PNG downloads. | Yes. C on: right wall +1.97 stops, left +1.09, cheeks 0.00. | I own three lights. With a reflector as fill it works in real life, but neither kit nor lab can say so. | The five-frame record is the most valuable exercise for my level. I had to build the contact sheet myself. |
| 38 Make darkness intentional | Yes. Opens on Room & windows with "Subject to back wall" ready. The first compare click after typing is swallowed (INT-12). | Yes. Wall beside the ear goes from RGB 1 at 1.80 m to RGB 40 at 0.70 m; the cheek does not move. Step 4's accent at −2 EV is invisible. | Yes, with a caveat: my walls are white and 1.6 m to each side, so my real shadows will be more open than this direct-light picture. | A sound principle, and honest about room bounce. |
| 39 Make a bright backdrop without losing shape | Yes: A and B on, C and D off at −0.4 EV. | Wall claims yes (C alone: right +2.49, left +1.41 stops; C plus D: equal). Step 4, "stop before contrast and edges become washed out", has nothing to show. | With three lights I can do key, reflector fill and two background lights in reality; in the lab D is unassigned for me. | Give me a starting range for wall against face, and a histogram. |
| 40 Place color where you want it | Yes. | Yes. Without A the right wall regains blue (saturation 0.48 to 0.62); Without C the left does (0.62 to 0.76) and the shadow cheek drops from 158 to 127. | Yes, with two or three lights and a gel on the speedlight. | The lab at its best for me. Five fixed gel colours, no CTO strengths, no camera white balance. |

### The lab as a shoot-planning tool: gaps

What I tried to do for a real Saturday shoot (three lights, my room, white wall 1.2 m behind the sitter), and what happened:

| I wanted to | What the lab gave me | Gap |
| --- | --- | --- |
| Get a lighting diagram out | A top view and a good 3D view on screen; dots with letters; "Expand view" | No labels for modifier, distance, direction, height or output; no save, copy or print (INT-04) |
| Share the setup with a friend by link | "Export setup" as `lighting-setup.json`; the address stays "#lab" | No link; import goes through Field notes and opening it overwrites the friend's kit (INT-23, INT-01) |
| Read a key to fill ratio | Nothing | No meter, no ratio, no patch probe, no histogram (INT-02, INT-16) |
| Turn relative EV into power fractions or meter readings | "EV is a relative model setting, not a flash power fraction or TTL compensation." | No calibration, ratings are labels (INT-03) |
| Turn plan positions into stand heights and distances | For the selected light: "Distance on floor · from sitter 1.13 m", "Light centre height 1.65 m", "To aim point 1.20 m · Box spans 41.1° there", direction in degrees | Useful and correct, but one light at a time; no table of all lights; face height fixed at 1.25 m (seated) with no standing option; figures are 0.90 and 0.83 scale (INT-04, INT-10, INT-24) |
| Keep my room | Room & windows accepts 3.2 x 4.0 x 2.4 m | Reset by every recipe and lesson (INT-10) |
| Use my modifiers | Octabox as a 90 cm "softbox"; umbrella as a 105 cm "softbox"; gridded reflector as "Grid" with a beam slider | No umbrella or dish type, no names in the Modifier list, no clearance or lens-blocking check (INT-08, INT-11) |
| Use my reflector and V-flat | Nothing | No passive surfaces, no wall bounce (INT-09) |
| Plan a hair light | A rim appears only at +2 EV, the slider maximum | Weak hair response, no catchlights (INT-17) |
| Set a gel look | Blue, Red, Warm orange, Violet, Green / cyan | No correction strengths, no custom colour, no camera white balance |
| Save and find the plan again | "Save setup" with a prompt; a card with name, count, date | No thumbnail or recipe line; kept frames are not saved with it (INT-22, INT-19) |
| Take it to the studio | "Save portrait PNG" | No setup sheet, no shot list (INT-04, INT-05) |

What would be most valuable, in order: the meter and ratio readout; the setup sheet; role-based kit mapping with my room remembered; calibration to my power fractions; passive reflectors and wall tone.

### My feature wishlist, ranked

1. **Virtual incident meter and ratio readout** in the lab, with a two-patch probe in stops (INT-02).
2. **Setup sheet and one-page Studio card**: labelled diagram, per-light table, camera block, shot list, notes (INT-04, INT-05).
3. **Safe saved setups**: opening one never changes my kit (INT-01). Listed third only because it is a fix, not a feature; do it first.
4. **A ratios lesson** with a printable table and starting ranges (INT-15).
5. **Role-based kit mapping for one to three lights**, per-lesson, without editing my kit (INT-07).
6. **My studio remembered**: room, wall distance, wall tone, sitter eye height (INT-10).
7. **Modifier inventory**: umbrella, octabox, dish, gridded reflector, with honest "modelled as" notes (INT-08).
8. **Calibration to my lights**: power fractions and f-numbers from one reading each (INT-03).
9. **More kept frames, contact sheet, "Build lighting record"** (INT-19).
10. **Tracks and a placement shortcut**, with search that finds "low key" first (INT-13, INT-14).
11. **Reflector, V-flat and flag objects, plus wall tone** (INT-09).
12. **Histogram and clipping overlay**; exposure hold while changing fill (INT-16, INT-02).
13. **Readable hair light and catchlights** (INT-17).
14. **Type-in values and steppers** for distance, height and output (INT-18).
15. **Copy link** for a setup (INT-23).
16. **My photo next to the lab frame**, with three debrief prompts (INT-28).
17. **Bracket this control** ladder and **reverse-engineering challenges** (section 6).
18. **Gels**: CTO and CTB strengths, custom colour, camera white balance.
