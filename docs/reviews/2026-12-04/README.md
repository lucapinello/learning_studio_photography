# Site and code review, 4 December 2026

Ten reviewer agents, each playing a different person, worked through the live site and the repository: a first-flash novice, an intermediate with their own three-light kit, four expert portrait photographers (lessons 1 to 18, lessons 19 to 36, lessons 37 to 53, and the syllabus as a whole), a visual designer, an interaction designer for the Light lab, a software architect and a correctness engineer. **No site code was changed.** This page is the combined write-up. Each reviewer's own report is in [`reports/`](reports/) and every finding is listed in [`FINDINGS.md`](FINDINGS.md).

| | |
|---|---|
| Version reviewed | 0.7.50 (`622e4a3`). The live site moved to 0.7.51 during the review (see section 8) |
| Findings | 246: 63 defects, 156 improvements, 27 ideas |
| Severity | 2 critical (one behaviour, flagged independently by two reviewers; see section 3.1), 52 high, 143 medium, 49 low |
| Effort | 117 small, 97 medium, 30 large, 2 extra large |

## 1. The short version

The hard part is already right. The physics is honest, every lesson changes one thing and names what to keep fixed, and the lab shows the consequence at once. The expert reviewers recomputed the numbers and checked the equipment facts and found no false physics and no wrong specification. The code underneath is clean and well tested (all 348 tests pass on 0.7.51).

What holds the site back is mostly what is missing around that core:

1. **No way in for a beginner with boxes on the floor.** The course opens by moving a softbox. It never says how to put that softbox on a stand safely, how to make the flash fire, or what to set on the camera. Exposure and triggering first appear in lesson 22, and safety never appears. Five reviewers raised this independently.
2. **53 lessons in one flat list, in the order they were written.** Lesson 2 is a bench test of four specific flashes, the capstone is lesson 51 and is followed by two beginner patterns, and there are no modules, no core path and no map.
3. **The pictures undersell the teaching.** One CG head with red-brown irises and no catchlight in any eye, several reference setups that contradict their own lesson, and no real photograph anywhere.
4. **The lab hides its best feature.** The portrait is the smallest pane on the screen, the exact values that lessons ask for cannot be typed, nothing can be undone, a reload loses the experiment, and nothing answers "how much brighter is the key than the fill?".

One behaviour needs your decision before anything else: opening any saved setup silently replaces the visitor's kit. The project README says a saved setup restores its kit, so this is by design and not a coding slip, but it happens with no warning and no undo, right after an import notice that says the kit was kept (section 3.1).

### If you only do ten things

1. Stop the silent kit overwrite (ask first, or offer an undo), stop notes growing on every sync, and fix the security finding (BUG-01, BUG-03, BUG-02). About a day.
2. Add an opening module, "From the box to your first frame": safe stands and softboxes, make every light fire, first manual flash exposure (SYL-01, EXA-01, NOV-01, SYL-03).
3. Move lesson 2 out of the numbered path and group the 53 lessons into modules with a short core path (SYL-04, SYL-06, NOV-02, UIV-02).
4. Correct the reference setups that contradict their lessons and re-render them: hair light, loop and Rembrandt key height, high key, broad against short (EXB-01, EXB-02, EXC-01, EXA-03).
5. Give the eyes a catchlight and a natural iris colour (EXA-04, EXB-06, UIV-01).
6. Make the portrait the largest thing in the lab and let people type exact values (UIL-01, UIL-04).
7. Add undo, and autosave the current experiment (UIL-02, UIL-08).
8. Add a reading at the face (per-light level and key to fill ratio) and name lighting ratios in the lessons (UIL-05, INT-02, EXB-04).
9. Add a browser boot test to CI, stamp versions at deploy time, and choose a licence (ARCH-01, ARCH-04, ARCH-05).
10. Photograph the eight classic setups on your own kit and show the photographs beside the renders (EXA-26, EXB-25, UIV-29).

## 2. What is already excellent

Keep these; several reviewers singled them out without being asked.

**Teaching**

- One variable at a time. Every lesson has a "Look for / Change / Keep fixed" brief, and the lab honours it.
- The numbers are true. Lesson 20's wall match is exact, lesson 22 restores 98.2 percent as its text says, and "A only" plus "B only" equals the full setup within 1 percent. The lesson 28 calculator works.
- Lesson 1 delivers a real "oh" moment within ten minutes.
- Honest statements of limits (relative EV, no room bounce, "check clipping in your real photograph").
- The apparent size readout in the lab ("Box spans 30.3° there") teaches the idea that most courses only assert.
- The introductions added in 0.7.51 are, in the novice's words, exactly the voice a beginner needs.

**Light lab**

- A live draft render while dragging, and Full setup / Without X / X only on a truly additive model.
- Keep frame and Compare, with labels that name the one setting that differs.
- "Add fill / accent / background light to my setup" keeps the learner's own room, camera and key.
- On a phone the portrait stays pinned while sliders scroll; "Return to lesson" becomes "Resume your experiment".

**Design**

- Text contrast from 8.3:1 to 17:1, a visible focus ring, a skip link and reduced-motion support.
- A consistent dark diagram style, careful empty states and a working lesson print handout.

**Code**

- 63 modules with no import cycles, a pure math core, and data normalised at the boundary.
- A renderer fallback chain (GPU, software, mannequin) that really works under forced failures; 15 lab visits released every WebGL context and worker.
- Atomic notebook import, zero third-party requests, a reproducible vendor bundle, and tests that encode the teaching contract.

## 3. Fix or decide first

The "Checked" column says how far each item was confirmed: **Source** means I confirmed it myself in the code, **Seen** means I saw it in a screenshot of the live site, **Reviewer** means one reviewer reproduced it with a script and I did not repeat it.

### 3.1 The visitor's data

| Finding | What happens | Fix | Effort | Checked |
|---|---|---|---|---|
| BUG-01, INT-01 (critical) | Opening a saved or imported setup overwrites the stored kit and the rendering preference with the ones inside the setup. No warning, no undo. Kit edits made since that setup was saved are gone. This is the documented behaviour (the project README says that opening a saved setup restores its kit), so it is a design question and not a coding slip. The objection is that it is silent: the import notice says "Your current setup and kit were kept", and the action it then suggests (open the setup from Saved setups) replaces the kit. | In `openSavedSetup` (`dist/app.js:636-653`) stop writing `saved.kit` and the render setting without asking. Apply the setup's kit to the lab session only, or ask, with "keep my kit" as the default, or keep the restore and add an undo. | S | Source; also reproduced on live 0.7.51 by a reviewer |
| BUG-02 (high) | A security finding. It is not described in this public folder; the owner has the detail. | Small, and described privately. A Content Security Policy is worth adding in the same release (BUG-19: the reviewer ran the whole app under a strict policy with zero violations). | S | Source |
| BUG-03 (high) | Syncing two devices by export and import: when the same note differs, each import appends the other copy inside the note, so it grows about 2.6 times per round trip. | In `mergeObservation` (`dist/notebook-merge.js:66-74`) recognise an already merged block and keep one copy of each side. | M | Source |
| BUG-08, ARCH-12 | One malformed saved setup in browser storage stops Field notes from rendering and hides Export, so the visitor cannot get their notes out. | Validate stored data on load the way imports are validated, and wrap each page render so one bad record cannot blank the page. | S | Reviewer (two, independently) |
| BUG-09 | A setup that passes import validation can still crash the lab until the page is reloaded. | One `normalizeScene()` step at every entry point (BUG-25). | S | Reviewer |
| BUG-07 | When browser storage is full or blocked, "Mark lesson complete", "Save kit" and Import still report success. | Check the result of the write and say so. | S | Reviewer |
| BUG-10 | The app can export a notebook that its own import then refuses. | Share the limits between export and import, and test the round trip. | S | Reviewer |
| BUG-11, ARCH-11 | If any one of the 44 startup modules fails to load, the page stays blank with no message. | A loading line inside `<main>`, a `<noscript>` sentence, and an error handler on the module script. | S | Reviewer (two, independently) |

### 3.2 Reference setups that contradict their own lesson

| Finding | Problem | Fix | Checked |
|---|---|---|---|
| EXB-01 (high), EXC-06 | The "hair light" in lessons 32 and 34 (and in four presets) stands 0.67 m from the sitter, 16 degrees above its aim point and 117 degrees round from the camera. On its own it lights forehead, temple, the side of the nose and the ear. | Move light D behind and above: about 150 degrees round, 1.0 m away, 2.2 m high, about +1.5 EV. Re-render both lesson images. The reviewer tried this in the lab: it then lights hair, a neck rim and the shoulder tops only. | Source (preset coordinates) |
| EXB-02 (high) | The loop and Rembrandt reference keys are 1.65 m and 1.70 m high, only 20 and 22 degrees above the face, so the pictures do not show the shadow shapes the lesson defines. | Raise the key to about 2.05 m (36 degrees), with loop at -35 degrees and Rembrandt at -50, and re-render. | Source (computed from the presets) |
| EXC-01 (high) | The high-key lesson never shows high key. The wall stays light grey in every frame, and the lab can reach neither the goal nor the failure. | A white backdrop (about 0.9 reflectance), background 1 to 1.5 stops over the key, plus one deliberately overdone frame that shows the wrap and flare to avoid. | Seen |
| EXA-03 (high) | Lesson 15 compares broad and short light with the head turned only 13 degrees and the key mirrored across the camera axis, and never states the rule. | Turn the face clearly away from the camera, keep the key in one place, and say the rule in one line. | Reviewer |
| EXB-03 | In the flare lesson the "rear" flash stands beside the sitter and draws a broad patch, not a rim. | Place it behind the sitter. | Reviewer |
| EXB-07 | The window "balance" lesson shows the flash overpowering the window by 2.6 stops. | Re-render with the two matched. | Reviewer |
| BUG-13 | In lesson 17, light C sits 10 cm behind the wall. | Move it inside the room. | Reviewer |
| EXA-06 | The lab accepts a 65 cm softbox centred 10 cm below the ceiling. | Limit height by modifier size and warn about clearance. | Reviewer |
| EXA-08, EXA-09 | Two pose names promise more than the model does: "Three-quarter turn" turns the head 13 degrees, and "Chin forward and down" pitches it 9 degrees. | Re-pose or rename. | Reviewer |
| EXA-19, EXB-21, INT-27 | Four reference links point to a complete PDF of a commercially published book on a personal website. | Link the publisher or the author instead. | Source (`dist/course.js`, `dist/book-reading.js`) |

The hair accent today, in the lab (the dark frame is light D alone), and the reviewer's test of the higher, rear position:

![Lesson 32 in the lab: full setup, and light D alone](img/hair-light-now.jpg)

![Light D moved to about 150 degrees, 1.0 m away and 2.2 m high](img/hair-light-proposed.jpg)

The reviewer's key height test for lesson 25. Raising only the key to 2.05 m draws the shapes the lesson describes:

![Key height test for the loop and Rembrandt lesson](img/rembrandt-key-height.jpg)

### 3.3 Small visible defects, each an hour or two

<img src="img/hero-button-phone.jpg" width="230" align="right" alt="Home on a 360 px wide phone: the primary button wraps onto four lines">

- **NOV-06** On phones narrower than 430 px the primary hero button wraps onto four lines (right).
- **UIV-06, NOV-14** Four name fields in the kit editor are unstyled browser-default inputs.
- **UIV-19** The home heading reads "Your learning journey0 / 53": a missing space.
- **UIV-20, INT-25** The "Illustrated only" filter does nothing now that all 53 lessons are illustrated.
- **UIV-07** The "Matte target in frame" diagram in lesson 2 renders 760 px wide instead of 420.
- **UIV-09** Printing any page that is not a lesson gives a blank sheet.
- **EXB-28, UIV-24** On lessons 32 and 34 a first-time visitor meets a disabled primary button.
- **NOV-13** In Your kit, the count menu snaps back to its old value.
- **UIV-27, UIL-23** In the plan view the zoom chevron sits on top of "Fit room".
- **UIL-13** In "B only" view the legend and plan show the key as off while its chip says On.
- **ARCH-10, UIL-11** Keyboard focus jumps to the top of the page after changing Modifier, Aim at or On.
- **BUG-04, INT-12** Typing a room dimension applies every keystroke, so a half-typed number moves the camera and lights for good, and the first compare click afterwards does nothing.
- **BUG-05** Back and Forward always land at the top of the page.
- **UIV-08, NOV-24** No favicon, no social preview image, and five destinations share one browser tab title.
- **INT-14** Search matches substrings without ranking, so multi-word lighting terms return noise.
- **SYL-10** "XR" and "SR adapter" are used but never defined.
- **NOV-04** The button that jumps to the named control is missing on lessons 1 and 4, where a beginner needs it most.
- The README says 133 web resources; the reading room header says 134.

<br clear="right">

## 4. Themes

### 4.1 From the box to a first frame

Raised by the novice and by all four expert reviewers. A learner who has just unpacked a flash cannot start, because the course assumes the light is on a stand, fires, and is correctly exposed.

- Add an opening module of three short lessons (SYL-01): safe stands, brackets and softboxes; make every light fire (transmitter, channel, group, and what the older flashes need); a first manual flash exposure. For the last one the experts suggest: camera in M, about 1/160 s, ISO 100, f/8, take a frame with the flash off to confirm it is black, then raise flash power until the face is right (EXA-01, NOV-01).
- Teach safety, which currently appears nowhere in 53 lessons (SYL-03): weight the stand, put a leg under the load, use a boom and sandbag for the overhead butterfly key, mind cables and ceiling clearance. Lesson 1 already raises a softbox to 2.30 m (EXA-05, EXC-05, NOV-08).
- Give triggering and groups for two to four mixed flashes a proper lesson. Today it is one paragraph (SYL-02, EXB-05).
- Add a glossary with tap-to-define, built from the new introductions (NOV-07), and a hero that says who the course is for, that it is free, and what you need (NOV-05).
- List what the lessons need but the kit page leaves out: stands, brackets, a transmitter (SYL-13).

### 4.2 Course shape

- Give each lesson a `module`, a `core` flag and a `needs` list, and show the library as a course map with chapters (SYL-06, UIV-02). Lesson ids and URLs stay as they are; only order and grouping change (SYL-04).
- Put the classic one-light patterns together (today they are lessons 3, 15, 25, 52 and 53), and end on the capstone (EXA-18, EXC-02).
- Lesson 2, "Know your four lights": move it into the kit area, or rewrite it as a hands-on familiarisation with whatever lights the learner owns (EXA-02, NOV-02, SYL-05).
- Merge near duplicates: 8 with 20, 27 with 29, and the posing lessons 9 to 14 into one stronger lesson that says what each pose is for and what to say to the sitter (SYL-07, EXA-12).
- Offer a short core path (the novice suggested five lessons, "One flash, one weekend") and a way in for people past the basics (INT-13). "Continue learning" should name the next lesson (NOV-21).
- Name lighting ratios. Lessons 27 to 30 teach everything except the word (EXB-04, INT-15, SYL-09).
- Gaps the experts noted: deeper skin tones, groups, full length, a shoot workflow, spectacles, "the flash did not fire", and corrective lighting (SYL-08, EXB-27, EXA-28).

### 4.3 Craft notes from the experts

Beyond the reference setups in 3.2:

- Lesson 6 demonstrates apparent size with a 65 to 80 cm swap that changes the picture by under one level; open with bare flash against softbox (EXA-07). Lesson 16's perspective pair differs by about 8 percent (EXA-13). The feathering study is weak (EXA-14).
- Give key height as an angle above the eyes as well as in metres (EXA-10).
- Motion lesson: no rear-curtain sync, no flash duration figures, and a subject too slow to show the effect. Split it in two (EXC-03). High-speed sync lesson: it omits the Auto FP behaviour change and the ND filter alternative, and uses an on-camera flash (EXC-04, SYL-12).
- Low key needs negative fill (EXC-10). Cross lighting is used but never named (EXB-11). The flare lesson omits the lens hood and flagging (EXB-12). Black and white is taught as a channel mixer (EXC-12). The capstone is two unrelated assignments (EXC-11).
- Framing names differ from trade usage: "Head and shoulders" is waist-up, so the face is small exactly where fill and clamshell are judged (EXB-19, INT-24).

### 4.4 The pictures

<img src="img/hero-face-eyes.jpg" width="300" align="right" alt="The hero render at 2x: red-brown irises and no catchlight">

- **Eyes (six reviewers).** No rendered eye has a catchlight and the irises render red-brown. `dist/character-model.js:31` clamps every material, eyes included, to a roughness of at least 0.32, so nothing can reflect a light sharply. Catchlights are how photographers read a lighting setup, so this is a teaching gap as well as a cosmetic one. Now: a "catchlight clock" diagram for each classic pattern. Next: a glossy cornea, a corrected iris colour, and renders at twice the size (EXA-04, EXB-06, EXC-07, UIV-01, NOV-09, INT-17).
- Lesson pictures are made with the direct-light engine, so shadows are pure black and harsher than the path-traced lab (EXA-15, EXB-17).
- There are only two pale faces. Exposure and ratio read differently on deeper skin tones (EXA-16, SYL-08).
- Renders are 400 x 500 with no `srcset`, so they are soft on high-density screens (UIV-13).
- **Real photographs.** The learners, the experts and the visual designer all asked for them. Eight plates of the classic setups shot on your own kit, shown beside the matching render, would do more for trust than any rendering improvement (EXA-26, EXB-25, UIV-29, EXC-15). A slot for the learner's own photograph beside the lab frame closes the loop (NOV-25, INT-28).
- Replace the hero image with a four-frame direction strip (key at 0, 30, 60 and 90 degrees). It shows what the course is about in one glance (UIV-01).

<br clear="right">

The three comparison frames in the high-key lesson (EXC-01); the wall stays grey in all of them:

![The high-key lesson's comparison frames](img/high-key-comparison.jpg)

### 4.5 The Light lab

The lab as it opens from a lesson on a 1280 x 720 laptop (the portrait is the sliver at the bottom left) and on a 390 x 844 phone (no portrait on the first screen):

<img src="img/lab-laptop-first-view.jpg" width="620" alt="The lab on a 1280 x 720 laptop"> <img src="img/lab-phone-first-view.jpg" width="200" alt="The lab on a phone">

**Layout**

- The portrait is the smallest pane, 12 to 14 percent of the screen (UIL-01, UIV-26). On a phone, "Studio placement" hides it, so lights are placed blind (UIL-07, NOV-17, NOV-03). Make the stage the fixed centre of a shell that fills the viewport, and keep a picture-in-picture portrait on phones.
- Lesson steps and the controls they name are never on one screen. Add a sticky step line with a "Show me" jump (UIL-06).

**Control**

- Typed values and double-click to reset. 32 of 53 lessons ask for values the sliders cannot land on (UIL-04, INT-18, NOV-19).
- Undo, with Ctrl or Cmd+Z. Several one-click actions destroy work (UIL-02).
- Dragging a light on the plan changes direction and distance together. Add a polar handle with a live readout (UIL-03).
- Autosave the experiment per lesson. A reload, a closed tab or another lesson's lab discards it today (UIL-08, BUG-06, BUG-24).
- Remember the room. Every recipe resets it to 5.0 x 4.8 x 2.8 m (INT-10).
- Kept frames: two slots, lost on reload, without their setup (INT-19, UIL-09).

**Instruments**

- A reading at the face: level per light, key to fill ratio, key elevation (UIL-05, INT-02, EXB-24).
- Reflectors, V-flats and flags (INT-09), and a calibration from relative EV to power fractions for the learner's own lights (INT-03).
- A setup sheet that can leave the lab: top-view diagram, per-light table, camera block (INT-04), and a one-page stand-side card in place of the current reprint of the lesson (INT-05, EXB-26).

### 4.6 Look, layout and finding things

The lesson library at 1440 x 900:

![The lesson library: 53 identical text cards](img/library-wall.jpg)

- **Library.** A flat wall of 53 identical text cards, 23 screens long on a phone. Make it a chaptered course map with compact rows, thumbnails and visible progress, and remove the 53 "Open studio in new tab" rows (UIV-02, NOV-16).
- **Lesson page.** The figure and the experiment brief sit below the fold behind utilities. Put them side by side under the title with one primary action (UIV-03).
- **Reading room.** 188 tall cards at once: 58 screens on a desktop and 150 on a phone. Use an index with a sticky filter bar, expandable rows, paging, a level filter and ranked search (UIV-04, INT-21).
- **Design tokens.** 9 colour tokens against 82 hex literals, 31 font sizes and 25 button renderings. Consolidate them (UIV-05). The primary button has no hover or active state (UIV-17), state is often signalled only by a 1 px border (UIV-22), cyan means too many things (UIV-16), reading lines run to 88 to 107 characters (UIV-10), and the header is 104 px tall (UIV-25).
- **Names.** Use one name for each thing; the lab has several (UIV-12, NOV-18).

### 4.7 Your kit, and other people's gear

- 29 of 53 lessons are written around one person's kit (SYL-14), and owner-specific wording reaches strangers: "confirmed by the owner", "your XR", "on the Nikon Zf" (NOV-15). With a custom kit active, lesson prose still describes the original four flashes (INT-20).
- Map lights by role (key, fill, accent, background), not by slot. Today a three-light kit cannot run the three-point lesson without re-assigning slots lesson by lesson (INT-07).
- The kit can describe only two softboxes and two snoot names: no umbrella, no gridded reflector (INT-08). Check clearance when a larger modifier replaces the reference box (INT-11).
- The kit editor is framed around the example gear (NOV-12) and discards a draft (BUG-16). "Export setup" includes the whole kit inventory (BUG-20).

### 4.8 Code health and release safety

- **CI can publish a blank site.** It runs a syntax check and the unit tests, but nothing loads `app.js` (ARCH-01). A boot smoke test closes that gap. A zero-dependency prototype is in [`extras/`](extras/): it boots the app and renders every route in about a third of a second, and it passes on 0.7.50 and 0.7.51.
- **Version stamps.** Every release hand-edits `?v=` strings. Half of all file touches in the history are these bumps, and one was missed in 0.7.50 (ARCH-03, ARCH-04). Stamp once at deploy time; a prototype is in `extras/`. A tab left open across a release also mixes old and new code (ARCH-02): add a `version.json` check and a "new version, reload" notice.
- **Licence.** There is none for the code or the lessons, so nobody can legally reuse, translate or contribute (ARCH-05).
- **One record per lesson.** A lesson is assembled from six id-keyed places across 18 modules (ARCH-06).
- **`app.js`** is a 95 KB untested shell with 27 mutable module variables, 14 HTML templates and a 36-branch click handler. Extract a notebook store, lab state, one module per page and a route table, in that order, with the smoke test as the safety net (ARCH-07).
- **Formatting.** 856 lines are longer than 200 characters and there is no formatter or linter. One formatting commit makes every later diff readable (ARCH-08).
- Smaller items: no user-journey test (ARCH-13); every commit is a release, with no tags or changelog (ARCH-15); the home page loads 44 modules, 578 KB (ARCH-16); a redundant 5.2 MB `.glb.gz` sits beside a file that Pages already compresses (ARCH-17); three.js is 24 releases behind (ARCH-20); stalled downloads never time out (BUG-12).

## 5. Bigger ideas

1. **A meter in the lab.** A reading at the face per light, the ratio, and a two-patch probe (UIL-05, INT-02, EXB-24).
2. **Real photograph plates** beside the renders (section 4.4).
3. **Per-light render buffers.** Render each light once; then on, off, solo, output and gel changes are instant sums. The lab is already additive (UIL-25).
4. **A setup sheet and shareable setup links** (INT-04, INT-23, BUG-25). Links only after step 1 of section 6 has shipped.
5. **Sitter's view inset and catchlight clock** (EXA-27), a top-view lighting glyph per lesson for the library (UIV-30), and a light dome control (UIL-27).
6. **A lab that notices.** It marks a step done when the learner has done it (NOV-26) and lists what differs from the starting setup (UIL-26).
7. **New lessons:** corrective lighting, spectacles, "the flash did not fire", a fault gallery (EXA-28, EXB-27, EXC-15).
8. **A translatable course**, once each lesson is a single record (ARCH-24).

## 6. Suggested order of work

1. **A day: safety net.** BUG-01, BUG-02, BUG-03, BUG-08, BUG-11, the CI boot test, and the small defects in 3.3.
2. **Content.** The opening module and safety, lesson 2, modules and a core path, lighting ratios, and the corrected reference setups with new renders.
3. **The lab.** Stage-first layout, typed values, undo and autosave, then the meter.
4. **The pictures.** Eyes, skin tones, larger renders, real photographs.
5. **Engineering.** Deploy-time version stamp, licence, formatter, one record per lesson, splitting `app.js`.

Step 1 comes first. Steps 2 to 5 are independent of each other.

## 7. Decisions that are yours

- **Saved setups.** Should opening one ever replace the visitor's kit without asking? The project README says a saved setup restores its kit; two reviewers called the silent replacement critical (BUG-01, section 3.1).
- **Audience.** Is this your notebook that others may read, or a course for anyone with a flash? Sections 4.1, 4.2 and 4.7 depend on the answer.
- **Licence** for the code and for the lessons (ARCH-05).
- **Lesson order.** Reordering keeps ids and URLs, but lesson numbers that people remember would change (SYL-04).
- **Real photographs** need a sitter and their consent to publish.
- **The linked book PDF** (EXA-19): keep, or replace with a link to the publisher.

## 8. How this was done, and how far to trust it

- **Who is speaking.** This page was written by the agent that coordinated the review. "I" and "me" below mean that agent, not the owner of the repository.
- **Method.** Each reviewer had a written persona and scope, drove the live site with a scripted browser (phone, laptop and desktop sizes), read the source, and recorded a re-checkable claim for every defect. Destructive tests ran on a local copy of 0.7.50.
- **Checked by me:** BUG-01, BUG-02 and BUG-03 in the source; the hair light and key height figures, recomputed from the presets in `dist/course.js`; the roughness clamp behind the missing catchlights; the four book links; the redundant model file; the CI workflow; the missed version stamp (the prototype guard fails on 0.7.50 and passes on 0.7.51); the missing licence and Content Security Policy; and the items marked **Seen**.
- **Not checked by me:** everything marked **Reviewer**, and most medium and low findings. A planned second pass, in which independent agents try to refute each finding, was dropped to keep the cost down. Treat those items as "reproduced once by a script" until someone repeats them.
- **By design, not by accident.** Two reviewers rated the kit overwrite (BUG-01, INT-01) critical and called it a bug. The project README states that opening a saved setup restores its kit, and `docs/QUALITY_PLAN.md` asks only that no kit disappears silently. Read it as a design question (should a restore ever happen without asking?) and keep the severity in mind as the reviewers' view, not a measured fact.
- **Version drift.** The live site moved from 0.7.50 to 0.7.51 while reviewers were working. That release adds an introduction to each lesson. Reviewers who were still running re-checked against it. As far as they could tell it resolves none of the findings here except the missed version stamp (ARCH-03).
- **Limits.** No GPU, so the path tracer ran slowly in software and nobody judged its speed. No real phone: touch was emulated. No studio and no flash. The external reading links were not checked. Two expert reviewers (lessons 37 to 53, and the syllabus) ran on reduced budgets and returned findings without a long-form report. Craft judgements are opinions from simulated experts; the ones in section 3.2 are checks of a lesson against its own definition.
- **Not reviewed.** Seven more reviews were planned and cancelled to save budget: accessibility, a full QA sweep, performance and findability, simulator physics, learning design, use on a phone in the studio, and product strategy. Accessibility and the physics audit would be the most useful to run next.

## 9. Where everything is

| File | What it is |
|---|---|
| [`FINDINGS.md`](FINDINGS.md) | All 246 findings in one table, most severe first |
| [`all-findings.json`](all-findings.json) | The same as data, with `where`, `evidence` and `recommendation` for each finding, and a one-line re-checkable `claim` for 61 of the 63 defects (two are withheld in this public copy) and 8 of the improvements |
| [`extras/`](extras/) | Three small prototypes from the software architect: a boot smoke test, an import graph guard and a deploy-time version stamp |
| [`evidence/`](evidence/) | The 259 screenshots that findings cite, as WebP copies (8.6 MB). Evidence only: it does not need to be merged into `main` |
| [`img/`](img/) | The nine figures used on this page |

| Report | Scope | Findings | Critical / high / medium / low |
|---|---|---|---|
| [`novice.md`](reports/novice.md) | First-time visitor with a first flash, on a phone and a laptop | 26 | 0 / 4 / 14 / 8 |
| [`intermediate.md`](reports/intermediate.md) | Own three-light kit, ten lessons worked step by step in the lab | 28 | 1 / 4 / 18 / 5 |
| [`expert-foundations.md`](reports/expert-foundations.md) | Portrait photographer, lessons 1 to 18 | 28 | 0 / 9 / 15 / 4 |
| [`expert-multilight.md`](reports/expert-multilight.md) | Portrait photographer, lessons 19 to 36 | 28 | 0 / 6 / 16 / 6 |
| [`expert-creative.md`](reports/expert-creative.md) | Portrait photographer, lessons 37 to 53 | 15 | 0 / 2 / 13 / 0 |
| [`expert-syllabus.md`](reports/expert-syllabus.md) | Course order, coverage and equipment facts | 15 | 0 / 5 / 8 / 2 |
| [`ui-visual.md`](reports/ui-visual.md) | Look, layout and information architecture | 30 | 0 / 5 / 16 / 9 |
| [`ui-lab.md`](reports/ui-lab.md) | Interaction design of the Light lab | 27 | 0 / 9 / 14 / 4 |
| [`code-architecture.md`](reports/code-architecture.md) | Structure, CI, maintainability, licensing | 24 | 0 / 6 / 15 / 3 |
| [`code-correctness.md`](reports/code-correctness.md) | Bugs, data integrity, security | 25 | 1 / 2 / 14 / 8 |

Finding IDs are stable. To work on one, look it up in `FINDINGS.md`, then open the reviewer's report or `all-findings.json` for the evidence and the proposed fix. The screenshots that findings cite are in `evidence/`. Scripts that the reports name were working files of the review session and are not included (they are not this repository's `scripts/` folder). A screenshot cited as `shots/<name>.png` is `evidence/<reviewer>/<name>.webp`.

**ID prefixes.** NOV novice, INT intermediate, EXA expert on lessons 1 to 18, EXB expert on lessons 19 to 36, EXC expert on lessons 37 to 53, SYL syllabus, UIV visual design, UIL Light lab interaction, ARCH architecture, BUG correctness.

**Line numbers.** File and line references are from 0.7.50. On 0.7.51, references in `dist/app.js` move by at most one line (`openSavedSetup`, for example, starts at `dist/app.js:637`), references in `dist/course.js` by up to two, and references in `dist/styles.css` after line 463 by nine. The other files keep their line numbers.
