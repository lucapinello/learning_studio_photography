> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Interaction designer** (the Light lab). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 42 screenshots this report cites are in [`../evidence/ui-lab/`](../evidence/ui-lab/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Light lab interaction review

Reviewer: a simulated interaction designer (finding prefix UIL)
Target: Learning Studio Photography 0.7.50, Light lab (`#lab` and `#lab/<lessonId>`)

Screenshots named `shots/<name>.png` below are in [`../evidence/ui-lab/`](../evidence/ui-lab/) as `<name>.webp`, and the machine-readable findings are in [`../all-findings.json`](../all-findings.json). The reviewer's scripts and running notes are not included.

---

## 1. Who I am and what I did

In this role I have spent 12 years designing the interaction layer of professional creative tools (3D editors, photo editors, simulators), and I judge a tool by one question: does the user operate the subject, or do they operate the interface?

What I exercised:

- **Routes**: `#lab` and `#lab/two-light-fill` in depth; `#lab/key-height-study`; `#lab/first-observation` entered the way a learner does, from `#lesson/first-observation` through "Try this in the lab"; `#lesson/shadow-direction` into the lab; `#journal` (to reopen a saved setup); `#equipment` (only as the target of "Use your own lights").
- **Viewports**: desktop 1440x900, laptop 1280x720, phone 390x844 with touch events. Spot checks at 1366x768, 1536x864, 1920x1080, 2560x1440, 1100x800, 1024x768, tablet 820x1180 and phone landscape 844x390.
- **Origin**: every behaviour reported here was confirmed on LIVE (the published site). I used LOCAL (the byte-identical mirror) for the heavy repeated loops first, then re-ran the checks on LIVE. Where a number comes from one origin only, I say so.
- **Engine**: the software renderer for all interaction work, plus one run with the default engine to read the first-load overlay and the GPU status wording. I report no render speeds: this container has no GPU.
- **Method**: 32 Playwright scripts with real mouse, keyboard and touch events (drags on the plan canvas, slider drags, key presses, CDP touch swipes), 124 screenshots of which I opened and read the ones cited here, and a full read of the lab code (`dist/app.js` lab sections, `dist/studio-plan.js`, `dist/studio-controls.js`, `dist/study-state.js`, `dist/kept-frames.js`, `dist/kept-frame-view.js`, `dist/render-controls.js`, `dist/studio-feedback.js`, `dist/light-math.js`, the lab rules in `dist/styles.css`). About an hour of browser sessions.
- **Timing**: I could not run real first-time users. Step counts are measured; times are Keystroke-Level Model estimates (key or click 0.2 s, pointing 1.1 s, mental preparation 1.35 s, drag = point + 0.2 s + point, wheel scroll 1.5 s, typing 0.28 s per character) and exclude render waits.

What I did not cover: real hardware GPU rendering, a real finger on a real phone (touch emulation only, flagged where it matters), macOS scrollbars and Safari, the custom kit mode (an edited kit behind "Use your own lights"), screen reader output, and the physics of the light model. I did not audit lesson content beyond how the lab guide presents it.

---

## 2. Verdict in one paragraph

The Light lab has the hard parts right: a believable rendered sitter, lights you can drag on a plan, a draft image that follows your hand, colour-coded sources, three compare views, and a phone layout that pins the portrait while you scroll controls. What it does not have yet is the frame of a tool. It is laid out as a long web page: the portrait, which is the subject of every lesson, is the smallest pane on screen (12.4 to 13.8 percent of the viewport at every desktop size I measured, while the schematic plan takes 24 to 43 percent); on laptop screens 36 to 45 percent of the first screen is header; lesson steps and the controls they name are never visible together; three to eight light controls hide behind a second scrollbar inside the inspector. State is fragile: nothing can be undone (Ctrl+Z does nothing), several one-click actions wipe work with no way back, a reload discards the whole experiment, and a kept frame remembers the picture but not the setup. The direct manipulation is real but uninstructed: dragging a light changes direction and distance together with no guide, no snap and no readout at the cursor, which quietly breaks the site's own rule, "Change one thing. See what it does." And the instruments a lighting student needs (what each light contributes at the face, how far under the key the fill is, how high the light sits relative to the eyes) are missing, while 32 of 53 lessons ask for exact numbers that can only be reached by nudging sliders that move less than one pixel per step. None of this needs a rewrite. A stage-first layout, an undo stack with autosave, a constrained plan gizmo with a readout, typed values, and a small light mixer with an "at the face" reading would move this from a good demo to the best free lighting trainer I know of.

---

## 3. What is already excellent (keep it)

1. **The picture follows the hand.** While I dragged light A across the plan on LIVE, the portrait re-rendered as a coarse draft (status "Software · Rendering detailed model · 70% · 77 × 96 · direct light") and the inspector values tracked the drag (Direction −45.00° to 0.00° to 45.00°). Progressive refinement after release is the right model. Protect this at all costs.
2. **The apparent-size readout.** Under the distance slider: "To aim point 1.20 m · Box spans 30.3° there". That one line teaches "softness is apparent size" better than a paragraph. It is the best piece of instrumentation in the lab and the pattern to copy for everything else.
3. **The phone "monitor".** In Portrait mode on a 390x844 screen the portrait and four live values ("A · Key", "From sitter 1.13 m", "To aim point 1.20 m", "0.0 EV") stay pinned at the top (260 px, 31 percent of the screen) while Relative output, Direction, Distance and Height all fit underneath on one screen (`shots/ph-01-at-sliders.png`). This is the best layout in the product. Desktop should learn from it.
4. **Selection drives the inspector.** Click a light on the plan and the Lights tab opens on that light; click the camera and the Camera tab opens. Colours are consistent across chips, plan icons and legend (A green, B cyan, C orange, D violet).
5. **Compare as a first-class idea.** "Full setup / Without B / B only" directly under the portrait, with the pane header echoing the view ("B only") and PNG filenames carrying it. Disabled when the source is off. The idea is exactly right; my findings are about making it instant and less entangled with selection.
6. **Flip-in-place frame comparison with honest labels.** "Compare my frames" alternates two kept frames in the same position, with Left and Right arrow keys, and the frame rows surface the first setting that differs ("Frame 1 Full setup · A 0 EV · A −45°" against "Frame 2 Full setup · A 0 EV · A +45°"). A blink comparison is the right way to see a small shadow change.
7. **Honest limits.** Lights clamp 0.1 m inside the walls; the distance slider's maximum follows the room along the current direction; resizing the room moves equipment inside. The camera and room number fields accept typed values and commit on Enter.
8. **3D height editing is well constrained.** In 3D view, Shift-drag on a light changed only its height (1.65 m to 2.66 m, direction and distance unchanged, LIVE), and the Height handle shows the value while you drag. That constraint logic is what the top view needs too.
9. **Draft awareness for exports.** The button reads "Save draft PNG" until refinement finishes, then "Save portrait PNG". Small, careful, correct.
10. **The "Find" shortcut idea.** A lesson button that scrolls to the named control and selects the right light ("Find “Without B”") is a smart bridge between text and tool. It needs a visible landing (UIL-16) and one per step, but keep the idea.
11. **Tab semantics and in-place updates in the Camera tab.** Inspector tabs support Left, Right, Home, End; camera sliders update without replacing their DOM node, so focus is never lost there. That is the model for the Lights tab.

---

## 4. Findings, most important first

Severity and effort follow the brief. "LIVE" or "LOCAL" names the origin where I confirmed the behaviour.

### UIL-01. The lab opens on its own chrome, and the portrait is the smallest pane on screen
*improvement · high · effort L · confidence high*

**Where.** `#lab` and `#lab/<lessonId>`, all desktop sizes. `dist/styles.css:647` (`.lab-workspace #portrait.portrait-canvas{width:min(100%,42vh)}`), `dist/styles.css:650` (plan height), `dist/app.js:362-372` (page markup order).

**Evidence (LIVE, `scripts/24-sizes.cjs`, `scripts/01-first-screens.cjs`).**

| Viewport | Portrait | Share of screen | Plan canvas | Share of screen | Header above the workspace | Lab controls below the fold at load |
| --- | --- | --- | --- | --- | --- | --- |
| 1280x720 | 302x378 | 12.4% | 472x462 | 23.7% | 322 px (45%) | 18 |
| 1366x768 | 323x403 | 12.4% | 527x512 | 25.7% | 322 px (42%) | 17 |
| 1440x900 | 378x473 | 13.8% | 575x563 | 25.0% | 322 px (36%) | 15 |
| 1920x1080 | 454x567 | 12.4% | 840x823 | 33.3% | 322 px (30%) | 11 |
| 2560x1440 | 605x756 | 12.4% | 1351x1184 | 43.4% | 322 px (22%) | 0 |

- The portrait is capped at 42 percent of the viewport height in width, so its share never grows. The plan grows with every extra pixel. On a 2560x1440 monitor the schematic is 3.5 times the area of the photograph (`shots/size-1920x1080.png` shows the same imbalance at 1080p).
- At the default "Head and shoulders" framing the face is 91 px wide at 1440x900 (166 px with "Hair and face detail"). On the phone monitor it is about 46 px. The nose shadow that lessons 1 to 4 ask you to read is a handful of pixels.
- First screen at 1440x900 (`shots/first-desktop-lab.png`): the eye lands on the white headline "Change one thing. See what it does.", then the portrait, then the lime A icon and the lime slider fills. The compare row is cut by the fold (y 871 to 909); the Height slider (y 980), the status line (y 981), "Keep frame" (y 1035) and exposure (y 1141) are below it.
- First screen of a lesson lab at 1280x720 (`shots/first-laptop-lab_two-light-fill.png`): 62 px of hair. The portrait starts at y 658 of 720. With "Exercise steps" open it starts at y 880 or lower (`shots/l1-laptop-steps-open.png`): a first-time learner's first lab screen is all text.
- Phone (`shots/first-phone-lab.png`, `shots/first-phone-lab_two-light-fill.png`): the portrait starts at y 536 in the free lab and at y 978 (off screen) in a lesson lab; the first light slider is at y 1739 and y 2181.
- Once the workspace is scrolled to the top of the window, the layout does fit one screen (`shots/find-two-light-fill-screen.png`). The design works; the page just does not start there, and the proportions are inverted.
- There is no way to enlarge the portrait on desktop (the "Enlarge" button exists only under 720 px; click and double-click on the canvas do nothing, LIVE), while the plan has "Expand view".

**Why it matters.** Everything a learner is asked to judge is in the portrait. A tool should give its largest, calmest surface to the subject and let instruments surround it. Here the learner scrolls past a title, a recipe, a subject bar and (in lessons) a text block before every session, and then studies a face the size of a postage stamp next to a floor plan the size of a poster.

**Recommendation.** Make the lab a viewport-height application shell with the portrait as the hero: (1) drop the H1 and intro paragraph inside the lab and merge recipe, save and reset into one 44 px bar; (2) move Model, Pose, Framing and Hair into the inspector as a "Scene" tab; (3) size the portrait by height, about 70 to 80 percent of the viewport height at 4:5, and give the plan the remaining width, not the other way round; (4) put the compare control, the status and Keep on the portrait as overlays instead of rows under it; (5) add an enlarge and a 2x loupe on the portrait. Full proposal in section 9.

---

### UIL-02. Nothing can be undone, and several one-click actions destroy work
*improvement · high · effort M · confidence high*

**Where.** Whole lab. `dist/app.js:936` (the only lab keydown handler: Escape for the hair popover, arrows on tabs), `dist/app.js:842` and `846` (all-off, all-on), `856` and `568-571` (reset), `401` and `542-559` (recipe change), `930` (framing).

**Evidence (LIVE unless noted).**
- Ctrl+Z and Meta+Z after a slider change, after dragging the camera on the plan and after "Flashes off": no effect (`scripts/04`, `08`, `26`).
- "Reset starting setup": no confirmation, no toast. In one click it reverted lights, selection, compare view, pose, aperture, backdrop, an added window and the camera (50 mm at 30° back to 85 mm at 0°) (`scripts/14-state-reset.cjs`, `scripts/28-dialog-keys.cjs`).
- Choosing another "Reference recipe": replaces the scene, no confirmation. Browser Back afterwards leaves the lab.
- "Flashes off" with A, B and D on: all four off, portrait pure black (mean RGB 0, 0, 0), no empty-state message, no toast (`shots/all-off.png`). "All 4 flashes on" then switches C on as well, so the pair is not reversible.
- Changing Framing resets a custom camera silently (UIL-15).
- Escape during a plan drag does not cancel: A stayed at the dragged position (x 0.41 instead of −0.80).
- "Clear frames" and a window's "Remove" have no undo either.
- Lesson 1 itself uses the destructive reset as its undo: "Choose Reset starting setup to bring A back to −45°."

**Why it matters.** Undo is what makes exploration cheap. A learner who knows that any move can be taken back tries ten things; a learner who has lost a four-light setup to one stray click tries two. In a tool whose motto is to change one thing, the missing "put that one thing back" is the most expensive omission.

**Recommendation.** Add a scene history: push a snapshot (`sceneSnapshot()` already exists at `dist/app.js:94`) on every committed change (pointerup on the plan, `change` on a slider or select, any button action), cap it at about 100 entries, bind Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z, and add Undo and Redo buttons to the lab bar. After Reset, a recipe change, "Flashes off", "All 4 flashes on" and a framing change, show a toast with an "Undo" button. Make Escape cancel a drag in progress. Show a neutral overlay on the portrait when no source is contributing ("No light is on").

---

### UIL-03. Dragging a light changes two things at once, with no guide, snap or readout
*improvement · high · effort M · confidence high*

**Where.** Studio plan, top view. `dist/studio-plan.js:270-303` (pointer handlers), `37` (`clampFloorPosition`), `162-178` (direction fan).

**Evidence (LIVE, `scripts/03-task-a-drag.cjs`, `scripts/27-live-plan-confirm.cjs`).**
- Dragging A from the left of the sitter to the mirrored spot, the way a hand does it, took the distance from 1.13 m to 1.06 m on the way while the direction went from −45° to 0° (`shots/a-02-mid-drag.png`). A slightly diagonal 90 px drag with Shift held moved A from −45.00° and 1.13 m to 6.75° and 0.94 m. Shift and Alt constrain nothing in top view.
- During the drag the plan shows the icon, a dashed aim line and a fan. It shows no distance, no angle, no arc at the current radius, no ghost of the start position, no snap. The numbers are 500 px away in the inspector, and not visible at all in Expand view or on the phone.
- Lesson 1, step 2: "Set Direction around subject to −75°. Keep the light height, distance and output fixed." The plan's help text invites the opposite: "Drag a light or camera on the floor."
- Discoverability: the pointer turns into a move cursor over a light or the camera, and the line under the plan says what can be dragged, but nothing highlights on hover and nothing on the canvas itself marks the icons as handles. The aim point and the camera target are drawn as dots that look like handles and cannot be dragged; the sitter cannot be selected. Raising a light has no affordance in top view at all (the Height handle exists only in 3D). Double-click and right-click do nothing. Clicking empty floor does not deselect.
- At a wall the light simply stops 0.1 m inside it, which is correct, but with no cue that a limit was hit.
- The fan for an ungridded softbox is always a 180 degree half disc (`studio-plan.js:174`), so it does not help to judge coverage.

**Why it matters.** The plan is the most inviting affordance in the lab, and it teaches the wrong habit: every drag is a confounded experiment. Best-in-class tools make the constraint the default and freedom the modifier (Blender: G then X or Y, Shift for fine, Ctrl to snap; Figma: guides and distance labels while you move).

**Recommendation.** Give the selected light a polar gizmo in top view: a faint ring at its current radius (dragging along it changes direction only), a spoke through the sitter (dragging along it changes distance only), free drag from the icon centre with Shift to lock to the dominant axis. Snap direction to 15 degrees and distance to 0.05 m, with Alt to disable. Draw a ghost at the start position and a small label at the cursor: "−75° · 1.13 m · h 1.65 m". Make the aim dot draggable (that is feathering, lesson 18) and let the camera target be dragged. Escape cancels.

---

### UIL-04. Lessons ask for exact values that the sliders cannot give
*improvement · high · effort M · confidence high*

**Where.** Lights tab sliders. `dist/app.js:302` (`range()`), `313-314`.

**Evidence.**
- 32 of 53 lessons name an exact metre, degree or EV target in their lab brief or steps (counted from `dist/course.js`): "to −75°", "to 2.30 m", "to −57°", "to +0.9 EV", "to 2.25 m", "to 3.00 m", "to +10°", "raise B’s Relative output to +0.1 EV".
- The value next to each slider is an `<output>`: not editable. On LIVE, typing "-3" with the slider focused left it at −2, and double-clicking the value or the thumb changed nothing.
- Resolution on the 286 px desktop track: direction 0.79 px per degree, distance 0.87 px per centimetre, height 1.1 px per centimetre, EV 3.6 px per 0.1. A mouse cannot land on −75° or 2.25 m except by luck.
- Keyboard (LIVE and LOCAL, identical): arrows move one step (1°, 0.01 m, 0.1 EV). Page Up and Page Down move 10 percent of the range, which gives 0.8 EV, 36°, 0.33 m and 0.26 m. Shift, Ctrl and Alt with arrows are the same single step. Home and End jump to −6 EV and +2 EV. Going from 1.13 m to 2.25 m by keyboard is 3 Page Up plus 13 arrows, and a phone has no arrow keys at all (325 px track for 329 distance steps).
- There is no reset to the starting value anywhere. Lesson 18 asks to "return the offset to 0.00 m"; lesson 30 asks to "switch B between −2 and +0.1 EV".
- Display precision is off in both directions: Direction shows "−45.00°" for a 1 degree control, and a dragged light shows "18.43°" beside a slider that can only hold 18 or 19.
- No slider has a tick or an end label: no 0, no ±45, no ±90, no "camera left" or "camera right".

**Why it matters.** The numeric field is the contract between lesson text and tool. Professional editors make a value three things at once: a readout, a text field and a scrub handle, with a known way back to default (Lightroom: double-click the label; Blender: Backspace over the field; Figma: drag the label, Shift for a larger step).

**Recommendation.** Replace each `<output>` with an inline number field (click or Enter to type; Up and Down to step; Shift for 10 steps, Alt for a tenth). Double-click the label to return to the lesson's starting value, and show a small dot when a value differs from the start. Make Page Up and Page Down meaningful (1 EV, 15°, 0.25 m). Add ticks at 0, ±45, ±90 and 180 on Direction with "camera left" and "camera right" end labels, and a tick at the eye line on Height. Show integer degrees. On phones add minus and plus steppers beside the value.

---

### UIL-05. The lab has no instrument for the things lessons ask you to judge
*improvement · high · effort M · confidence high*

**Where.** Lights tab and portrait pane. `dist/studio-feedback.js:15` (`quickReadout`), `dist/light-math.js:40` (`relativeIrradiance`, already available).

**Evidence (LIVE, `scripts/06-task-bc.cjs`).**
- With the fill (B) selected, the only EV value visible on the page is B's own "−2.0 EV". The key's output is not shown; the A/B/C/D chips say only "On" or "Off". To set "two stops under the key" you must click A, read, click B.
- A text search of the workspace for a ratio or a "stops under" readout finds none. The only meter-like tool is a manual calculator in lesson 28.
- "Relative output" is the output of the source, not the light arriving at the face. In lesson 20 the learner moves A from 1.13 m to 2.25 m and the face loses about two stops (the lesson itself then asks for "+2.0 EV for the cheek"), yet the only number on screen still reads "0.0 EV". Lesson 27's text says "A measured fill contribution two stops below key is a useful first experiment"; the lab cannot measure a contribution.
- Height is given in metres ("Light centre height 1.65 m"). The quantity that defines loop, Rembrandt and butterfly light is the angle above the eye line, and it changes when the light moves closer at constant height. No readout shows it.

**Why it matters.** Studio lighting is taught with a flash meter in the hand: key reads f/8, fill reads f/4, that is two stops. A simulator that hides its own meter makes learners guess from pixel brightness on a 91 px face. The model already computes what is needed (`2^ev / d²` times beam and incidence).

**Recommendation.** Add a light mixer strip above the inspector: one row per source with on/off, solo, output (editable) and an "at face" reading in stops relative to the key (for example "B −2.2"). Show a one-line summary: "Fill is 2.2 stops under key at the face". Add "19° above eye line" beside Height and "45° camera left" beside Direction. Optional and delightful: a catchlight clock ("catchlight at 10 o'clock").

---

### UIL-06. Lesson steps and the controls they name are never on one screen
*improvement · high · effort M · confidence high*

**Where.** `#lab/<lessonId>` guide. `dist/app.js:321-339` (`exerciseSteps`, `labLessonGuide`), `442-480` (`findLabControl`).

**Evidence (LIVE, `scripts/12-lesson-guide.cjs`, `scripts/19-lesson1-lab.cjs`).**
- `#lab/two-light-fill` at 1440x900: the guide is 263 px tall closed and 540 px with "Exercise steps" open. From the end of the steps to the "Without B" row: 663 px. To "Keep frame": 864 px. At 1280x720: 568 px and 770 px. On the phone the B output slider is 1470 px below the steps.
- After "Find “Without B”" the page scrolls so the workspace fills the window, and the guide and the steps are off screen. Nothing in the guide is sticky; steps have no state (no current step, no check marks).
- There is one "Find" button per lesson, not per step, and 15 of 53 lessons have none (including lesson 1 and lesson 4, whose brief names "Light centre height").
- Net cost per step: read at the top, scroll 600 to 900 px down, act, scroll back up. For a four-step exercise that is eight scrolls and four acts of remembering text.

**Why it matters.** A guided exercise works when instruction, control and result share one glance. Here the learner alternates between a reading page and a tool page that happen to be the same document.

**Recommendation.** Replace the block above the workspace with a slim sticky step strip (40 px): "Lesson 27 · Step 2 of 4 · Choose Full setup. B starts at −2 EV. Keep a second frame." with Previous, Next, "Show me" and a disclosure for the Look for / Change / Keep fixed brief. Give every step its own target (a `labShortcut` per step). Where a step names a value, show a quiet check when the scene reaches it ("Direction −75° ✓"). Start the page scrolled to the workspace.

---

### UIL-07. On a phone, "Studio placement" hides the portrait: you place lights blind
*improvement · high · effort M · confidence high for the layout; touch feel needs a real-device check*

**Where.** Phone and every width up to 1100 px. `dist/styles.css:287` (`.lab-workspace[data-mobile-view=studio] .preview-pane{display:none}`).

**Evidence (LIVE, 390x844 touch emulation, `scripts/11-phone.cjs`).**
- In "Studio placement" the preview pane is `display:none` (portrait 0x0). I touch-dragged A across the plan: no portrait, and no numbers either, because the inspector is below the plan (`shots/ph-04-plan-mid-drag.png`).
- To see the result: tap "Portrait". To adjust again: tap "Studio placement". Two mode switches per adjustment. The switch itself is not sticky: it sits at page y 476, the sliders at y 1739.
- Plan scale on the phone is 56.7 px per metre. Icons are 28 px wide with a 48 px hit area; in the default layout C and D are 28 px apart and B and the camera 36 px apart, so their hit areas overlap.
- A vertical swipe that starts on the plan does not scroll the page (`touch-action:none`, 350 of 844 px).

**Why it matters.** The lab is meant to be used next to real lights with a phone in hand. Direct manipulation without feedback is not direct manipulation.

**Recommendation.** Keep the portrait visible in both modes: in "Studio placement" show the live portrait as a picture-in-picture thumbnail (about 120x150) in a corner of the plan, tap to swap. Show the cursor readout from UIL-03 above the finger. Default the plan zoom to "fit the set" (sitter, lights, camera plus margin) so the icons separate, and let the selected light win hit testing.

---

### UIL-08. A reload, a closed tab or another lesson's lab discards the experiment
*improvement · high · effort S · confidence high*

**Where.** `dist/app.js:54` (`let scene = ...`), the comment at `62-64` ("A new tab or reload still starts fresh"), `549-559` (`preparePreset`). The only storage writes are the preview preferences and the notebook.

**Evidence (LIVE).**
- I set A to 123° and reloaded: back to −45° (`scripts/14`). There is no `beforeunload` handler and no sessionStorage or localStorage copy of the working scene.
- I set A to 100° and 2.20 m in the free lab, opened lesson 3 and pressed "Try this in the lab": the scene was replaced with no confirmation and no toast, and returning to `#lab` did not bring it back (`scripts/25-lesson-replaces-scene.cjs`).
- The only warning is one line inside the lesson guide: "Resume lasts in this tab. Save setup to reopen it later from Field notes." The free lab has no such line.
- Phone browsers routinely evict background tabs. Switching to the camera app to shoot the real setup and coming back is precisely the in-studio flow.

**Why it matters.** Twenty minutes of placement should not depend on never touching F5.

**Recommendation.** Autosave the working scene (debounced, about 500 ms) to localStorage under one key for the free lab and one per lesson. On load, restore silently for `#lab` and show a small banner for `#lab/<lessonId>`: "Resumed your experiment from 14:32. Start fresh". Before a lesson replaces a modified free-lab scene, keep the previous scene as an automatic snapshot (UIL-09) and say so.

---

### UIL-09. Comparing costs a render every time, and kept frames remember the picture but not the setup
*improvement · medium · effort L · confidence high*

**Where.** Compare row and kept frames. `dist/study-state.js:6-10`, `dist/kept-frames.js`, `dist/kept-frame-view.js`.

**Evidence.**
- Each toggle between "Full setup" and "Without B" starts a new render; going back to a view I had just seen rendered again from the first draft pass (LIVE, `scripts/06`). With the GPU engine a change restarts at "GPU · Refining light · 0 samples / 64". No finished image is cached per view, so there is no instant flick between two states: you compare the present with a memory.
- Kept frames: two slots. When both are used, "Keep frame" disappears and you choose "Replace frame 1" or "Replace frame 2". The panel lists text only, no thumbnails (`shots/k-01-panel-two-framesL.png`).
- "Compare my frames" is a modal that shows one frame at a time (`shots/dialog-two-frames.png`). The flip in place is good; there is no side by side, no wipe, and the caption is one long sentence in which the reader must find what differs.
- A kept frame cannot restore its lighting: the only actions are Replace, Compare and Clear. "Reloading this tab clears its frames."
- Compare is tied to the selected light: selecting A while viewing "B only" silently returns to "Full setup"; clicking B on the plan while viewing "Without A" does the same (LIVE). You cannot watch "without the fill" while you move the key.

**Why it matters.** Lesson 30 literally asks for an A/B flip: "leave Full setup selected and switch B between −2 and +0.1 EV". Colour tools solved this long ago: a still carries its grade, you can wipe against it, and one key flashes before and after (gallery stills in grading tools, the backslash key in Lightroom, render slots in Blender).

**Recommendation.** Turn kept frames into snapshots: image plus scene, shown as a thumbnail filmstrip under the stage, at least 8 slots, persisted with the autosave. Click a snapshot to load its setup (undoable), hold a key (backslash) or press and hold the thumbnail to flash it over the live portrait, drag two into a side-by-side or wipe view, and highlight the differing settings in the caption. Cache the last finished image for each compare view so that returning to it is instant. Replace selection-bound compare with per-light Solo and Mute on the mixer rows (UIL-05). The larger version of this is the light-mix idea in UIL-25.

---

### UIL-10. "Expand view" enlarges the plan and removes everything that makes it useful
*improvement · medium · effort M · confidence high*

**Where.** "Expand view" button, `dist/app.js:829-840`.

**Evidence (LIVE, `shots/live-expanded.png`, `shots/live-expanded-drag.png`; first seen on LOCAL, `shots/x-02-expanded-dragL.png`).** At 1440x900 the dialog is 1397x864 and modal. The portrait is covered by the plan canvas, the inspector cannot be reached, and the dialog text contains no number. The room is drawn about 633 px wide inside a 1395 px canvas, leaving roughly 380 px of empty margin on each side. I dragged A in the expanded view: the light moved, with no picture and no values on screen.

**Why it matters.** A bigger plan is only worth having if I can still see what the light does.

**Recommendation.** Make the expanded state a split view: plan on the left, live portrait on the right (the empty margins already have the room), the selected light's readouts along the bottom. Or drop the modal and offer a "plan large / portrait large" toggle in the normal layout.

---

### UIL-11. Keyboard focus is lost after toggling a light, changing the modifier or picking a light
*defect · medium · effort S · confidence high*

**Where.** Lights tab. `dist/app.js:423` (`refreshControls` replaces the `#light-controls` markup), called from `897`, `912-921`, `922`, `924`, `435-441`, `842-846`.

**Evidence (LIVE and LOCAL, `scripts/05-shortcuts-focus.cjs`, `scripts/17-live-confirm.cjs`).** Focus the "On" checkbox and press Space: the light turns off and `document.activeElement` becomes `body`. Press Space again: the page scrolls (scrollY 787 on LIVE) and the light stays off. Focus the Modifier select and press Arrow Down: Softbox becomes Bare and focus is lost; a second Arrow Down does nothing. The same happens after "Aim at", after Enter on a light chip, after "View this light only" and after "All 4 flashes on".

**Claim.** In the Light lab on desktop, pressing Space on the focused "On" checkbox in the Lights tab moves focus to the document body, so a second Space scrolls the page instead of switching the light back on.

**Why it matters.** Arrowing through Softbox, Bare, Grid, Snoot while watching the portrait is the most natural way to compare modifiers, and it works for exactly one step.

**Recommendation.** In `refreshControls`, remember the focused element's `data-control`, `data-action` and `data-id` before replacing the markup and re-focus the matching element afterwards. Better: stop re-rendering the whole panel and update values in place, as `studio-controls.js` already does for the camera ("dragging a range never replaces its DOM node").

---

### UIL-12. The inspector scrolls inside the page: light controls hide below an inner fold
*improvement · medium · effort M · confidence high (how visible the scrollbar is on macOS was not verified)*

**Where.** `dist/styles.css:229` (`#inspector-panel{max-height:calc(100dvh - 7rem);overflow-y:auto;scrollbar-width:thin}`), `dist/app.js:313-314` (control order).

**Evidence (LIVE).**
- The Lights panel content is 1197 px tall; the panel shows 788 px at 1440x900 and 608 px at 1280x720. Hidden behind the inner scroll: Horizontal aim offset, Aim height, Softbox diameter, Fabric grid and Gel color at 1440x900; Height, Modifier and Aim at as well at 1280x720; Softbox diameter, Fabric grid and Gel color are still hidden at 1920x1080.
- The panel is cut mid-control with no fade and no count. The scrollbar is styled thin on a transparent track; on systems with overlay scrollbars it will not show until you scroll.
- A wheel movement over the inspector scrolls the inspector, not the page (page 0, panel 200 px). After 200 px the A/B/C/D chips and the "On" switch are out of view (`shots/a-05-after-wheel-over-inspector.png`): while editing gel or grid you cannot see which light you are editing.
- Order: the three global buttons ("View this light only", "All 4 flashes on", "Flashes off") sit above the light's own first control. Modifier and its dependants are split by aim controls: Modifier, Aim at, fit note, Horizontal aim offset, Aim height, then Softbox diameter and Fabric grid (`shots/tab-lights-all.png`).

**Recommendation.** Group the light panel into four collapsible sections that fit without an inner scroller at 720 px: Position (Direction, Distance, Height), Aim (Aim at and offsets, collapsed by default), Modifier (type, size, grid or beam), Output and colour (EV, gel). Keep a sticky one-line header with the light's letter, name and on/off. Move "All 4 flashes on" and "Flashes off" to the mixer header or an overflow menu. Remove the inner scroller on desktop.

---

### UIL-13. In "B only" view the plan and the legend say the key is off while the chip says it is on
*defect · medium · effort S · confidence high*

**Where.** Legend under the stage and plan icons. `dist/app.js:517` (legend built from the comparison scene), `400` (`getState:displayScene` for the plan).

**Evidence (LIVE, `shots/c-03-B-only.png`).** With A and B on and "B only" selected: the chip reads "A Key On" (aria-label "Source A, Key, on"), the legend reads "A · Key (off)", and the plan dims A exactly like the switched-off C and D. The same view has three names: "B only" (compare row), "View this light only" (inspector button, which becomes "Restore full setup"), and "Solo" (help text: "Solo hides other flashes, windows and ambient.").

**Claim.** With sources A and B switched on in the Light lab, choosing "B only" makes the legend under the stage read "A · Key (off)" while the A chip in the Lights tab still reads "On".

**Recommendation.** In filtered views label hidden sources "(hidden in this view)" and draw them with a dashed outline, not with the "off" opacity. Use one word everywhere (I suggest "Solo" and "Mute", which every mixer user knows) and show a badge on the portrait itself while a filtered view is active.

---

### UIL-14. Saving and reopening a setup happens on another page
*improvement · medium · effort M · confidence high*

**Where.** Header buttons. `dist/app.js:865-870` (save uses `prompt()`), `362-363` (Import and "Use your own lights" are links).

**Evidence (LIVE, `scripts/08-task-de.cjs`).**
- "Save setup" opens a native browser prompt ("Name this lighting study") and then a toast "Setup saved in Field notes." Nothing in the lab lists saved setups.
- To return to the saved state: navigation "Field notes", then "Open in lab" on a card that has a name, "1 active source · 12/4/2026" and no thumbnail (`shots/e-02-field-notes.png`). Three clicks, one native dialog, two page changes. After reopening, the lab does not show the setup's name; the recipe select still reads "One light, clear shadows · 1 light".
- "Reset starting setup" returns to the recipe, not to what I just saved, unless I reopen the saved setup first. The label can be read as "reset to the start" or as "redefine the start".
- "Import" is an `<a href="#journal">` and "Use your own lights" is an `<a href="#equipment">`. Both look like the buttons beside them and both leave the lab.
- In lesson mode "Save setup" moves from the header into the guide.

**Recommendation.** Add a "Setups" popover in the lab bar: current name, Save, Save as, and a list of saved setups with thumbnails and "Open". Replace the prompt with an inline name field. Rename the reset to "Revert to start" and, after a save, offer "Revert to last save". Mark the two links as navigation (arrow icon) or open the kit editor and the import picker in place.

---

### UIL-15. Camera controls live in three places, and Framing silently overwrites a custom camera
*improvement · medium · effort S · confidence high*

**Where.** Camera tab (`dist/studio-controls.js`), exposure row under the portrait (`dist/app.js:368`), Framing select in the subject bar (`dist/app.js:930`), warning inside the collapsed "Pose & framing guidance" (`dist/app.js:370`).

**Evidence (LIVE, `scripts/08-task-de.cjs`).** I set a custom camera (60 mm, direction 20°, height 1.40 m), changed Framing to "Upper body" (the camera became 50 mm, 0°, 2.08 m) and back to "Head and shoulders" (85 mm, 0°, 1.70 m). My camera was gone and no toast appeared. The only notice, "Framing presets reset the camera position and lens.", is inside a closed disclosure below the stage. Aperture, ISO and Shutter sit under the portrait, not in the Camera tab. "Reset camera to selected framing" is below the fold (y 942 at 900 px). The focal slider is continuous from 18 to 200 with no stops at 35, 50, 85, 105 and 135. "Move camera" does not move anything: it selects the camera and opens the tab.

**Recommendation.** One Camera group: lens (with prime chips), position, exposure, and framing presets as buttons labelled as presets ("Head and shoulders 85 mm"). When a preset overwrites a custom camera, toast "Camera set to Upper body framing. Undo". Rename "Move camera" to "Camera" or make it a real placement tool.

---

### UIL-16. "Find" scrolls to the control but does not show it to mouse users
*defect · medium · effort S · confidence high*

**Where.** Lesson guide shortcut, `dist/app.js:442-480`.

**Evidence (LIVE, `scripts/13`, `scripts/17`, `shots/find-two-light-fill-screen.png`).** After clicking "Find “Without B”" with the mouse, the "Without B" button is focused but `:focus-visible` is false and its computed outline is `none`. On screen it looks identical to its neighbours among roughly 40 controls. Activated from the keyboard, the same button gets a 2 px outline.

**Claim.** On `#lab/two-light-fill`, clicking "Find “Without B”" with a mouse leaves the "Without B" button without any visible highlight (computed outline-style none, `:focus-visible` false).

**Recommendation.** Add a 1.5 second pulse (ring plus background flash) on the found control regardless of input method, and keep the step text visible (UIL-06).

---

### UIL-17. Phone inspector: a long column of full-width sliders in the scroll path, with small switches
*improvement · medium · effort M · confidence medium (touch emulation, needs a real-device check)*

**Where.** Phone lab, Portrait mode.

**Evidence (LIVE, 390x844, `scripts/11-phone.cjs`).**
- From the top of the page to the first light slider: 1317 px (1.56 screens) in the free lab, more in a lesson. On the way: compare help text, status, Save, Keep, Advanced rendering, exposure, legend, guidance.
- The inspector is 1258 px tall; sliders are 325 px wide on a 390 px screen. In emulation, a vertical swipe that started on the Direction track at 80 percent of its width changed the value from −45° to 114° while the page also scrolled 153 px. With no undo, an accidental edit cannot be taken back. Real browsers may guard vertical swipes better than emulation does; a tap on the track will still jump the value.
- Targets: the "On" checkbox is 18x18 px (its label 48x24), "Fabric grid" 18x18, slider tracks 16 px high. Light chips (159x56) and tabs (87x49) are fine.
- The enlarged portrait (339x424) is not sticky, so it is for looking, not for adjusting.

**Recommendation.** On phones turn the inspector into a bottom sheet under the pinned portrait: light chips as a row, a segmented control (Position, Aim, Modifier, Output) and one group of three controls at a time, each with minus and plus steppers. Make on/off a 44 px switch on the chip. Add Undo to the top bar.

---

### UIL-18. No keyboard shortcuts, and the plan cannot take focus
*improvement · medium · effort M · confidence high*

**Evidence (LIVE and LOCAL, `scripts/05-shortcuts-focus.cjs`).** I pressed 40 candidate keys with focus on the page body (1 to 4, A to D, S, M, F, K, brackets, backslash, question mark, arrows, Delete, Ctrl+S, Ctrl+Z and others): none changed the scene, the selection or the view. The plan canvas has no `tabindex`. Reaching the first light slider takes 42 Tab stops from the logo. The only tooltip in the lab is on the plan zoom select.

**Recommendation.** A small, discoverable set: 1 to 4 select a light, Shift+1 to 4 toggle it, S solo, backslash hold-to-compare, Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z, K keep frame, arrows nudge the selected light when the plan has focus (Left and Right direction by 1°, Up and Down distance by 0.05 m, Shift for 5x), brackets for output ±0.1 EV, T and 3 for top and 3D, F to fit the set, question mark for a cheat sheet. Make the plan focusable with a visible ring so the arrows have a home.

---

### UIL-19. Plan navigation: zoom without pan, a crowded 3D view, and piles you cannot pick apart
*improvement · medium · effort M · confidence high*

**Evidence.**
- Plan zoom (125, 150, 200 percent) magnifies around the room centre, not the sitter; dragging empty floor does not pan and the wheel scrolls the page (LIVE). At 200 percent light C is already clipped at the top edge in the default layout and the wall label is gone (`shots/p-05-zoom-2L.png`, `shots/live-zoom-200.png`).
- "Fit room" is the only fit. All equipment sits within about 1.3 m of the sitter, so at 1440x900 the action uses roughly a 260 px square of a 575x563 canvas.
- 3D default view: sitter, camera, four lights and the Height handle share a cluster about 200 px across; the camera, light B and the label "CAMERA · 85 mm" overlap (`shots/live-3d.png`), and with the key on the other side the Height handle lands on the camera label (`shots/p-06-3dL.png`).
- Piles: with B dropped on A and B selected in the inspector, dragging the pile moved A and switched the selection to A (LIVE). The higher light always wins; the selected one does not.
- At "Hair and face detail" framing the camera icon sits on light B and its label is partly covered (`shots/framing-detail.png`).
- "Reset view" in 3D also resets the plan zoom.

**Recommendation.** Default to "fit the set"; add wheel or pinch zoom at the cursor and space-drag or two-finger pan; keep "Fit room" as a button. In 3D, frame the set, not the room. Give the selected item hit-test priority and draw it on top; nudge overlapping labels apart.

---

### UIL-20. Between 721 and 1100 px the plan and the portrait become either-or, even with room for both
*improvement · medium · effort M · confidence high*

**Evidence.** At 1024x768 (LIVE and LOCAL): the "Portrait / Studio placement" switch appears, the plan pane is `display:none`, and the portrait is 295 px wide inside a 606 px pane, with about 155 px of empty margin on each side (`shots/mid-1024x768.png`). Phone landscape 844x390 (LIVE): portrait 150x187, inspector panel 278 px high for 1197 px of content (`shots/ls-phonelandscape-at-sliders.png`). Tablet portrait 820x1180 is, ironically, the best desktop-like layout in the product: portrait 416x521 beside the inspector with the sliders in view at load (`shots/ls-tablet-top.png`), but again without the plan.

**Recommendation.** Keep portrait and plan side by side down to about 760 px (portrait at natural size, plan in the leftover width), or stack the plan under the portrait when the viewport is tall. On landscape phones size the portrait by height and place the inspector beside it.

---

### UIL-21. "Keep frame" during refinement stores a blocky draft and reports success
*defect · low · effort S · confidence high*

**Where.** `dist/kept-frames.js:143-166`, `dist/portrait-renderer.js:34-38`.

**Evidence (LIVE, `shots/live-kept-draft-dialog.png`).** I clicked "Keep frame" while the status read "Software · Refining detailed model · 10% · 179 × 224 · direct light · Wait for a sharper PNG." The message was "Frame 1 kept. Keep a second frame to compare." The kept image is the pixelated draft; its row and its dialog caption ("1 of 2 · Full setup · A 0 EV ... Direct-light software") do not say draft. Clicked a moment earlier, before any image exists, the message is "The portrait is updating. Try again when the image is ready." In neither case does the button wait for the finished image. The neighbouring button does distinguish drafts ("Save draft PNG").

**Claim.** Clicking "Keep frame" while the status line reads "Refining detailed model · 10% · 179 × 224" stores the low-resolution draft and shows "Frame 1 kept." with no draft label in the frame list or the compare dialog.

**Recommendation.** Arm the button: "Keeping when ready", then capture automatically at the end of refinement. If the user insists on a draft, label it "draft" in the row and the caption.

---

### UIL-22. Lesson mode sticks to "Light lab" and has no exit
*improvement · low · effort S · confidence high*

**Evidence (LIVE, `scripts/18-lesson-sticky.cjs`, `shots/sticky-lesson-on-plain-lab.png`).** After `#lab/two-light-fill`, going to Learn and then clicking "Light lab" in the navigation shows `#lab` with the title "Studio 27 · Key and fill with two lights" and the full lesson guide. The same URL shows two different modes. The only way out is to pick a recipe in "Starting setup", which also throws the setup away.

**Recommendation.** Add "Leave lesson (keep this setup)" to the guide, and reflect the mode in the URL.

---

### UIL-23. The "Plan zoom" chevron is drawn over its own label
*defect · low · effort S · confidence high*

**Where.** `dist/styles.css:671` (`.plan-pane .plan-zoom select{... padding:.35rem .45rem ...}` overrides the global `select{padding-right:2rem}`).

**Evidence (LIVE, `shots/zoom-select-crop.png`, 3x device scale).** The select is 66 px wide with 7.2 px of right padding; the chevron sits on the letters "om" of "Fit room" and on the percent sign of "200%".

**Claim.** At 1440x900 on `#lab`, the dropdown arrow of the "Plan zoom" select overlaps the last letters of "Fit room" because the select has only 7.2 px of right padding.

**Recommendation.** `padding:.35rem 1.8rem .35rem .45rem`.

---

### UIL-24. A batch of small clarity issues in labels, units and feedback
*improvement · low · effort S · confidence high*

- **The status line speaks renderer.** "Software · Detailed model ready · 384 × 480" followed by a sample range, "GPU · Refining light · 12 samples / 64", "Wait for a sharper PNG." The learner needs one thing: can I judge this picture yet? Use a pill on the portrait ("Draft", "Refining 40%", "Final") with a thin progress bar, and move the technical line into Advanced rendering.
- **Permanent help text** under the compare row (three lines) and under EV, plus a disclaimer at the end of the panel, cost height on every visit. Move them to an info popover.
- **"Look at height"** shows "1.12 m" on a slider with a 0.05 step; the first arrow press moves it by 0.03.
- **"Room ambient fill"** has no value readout and no unit.
- **Target samples and Light bounces** stay enabled when the engine is "Software · direct light", where they do nothing.
- **Room numbers** clamp silently (typing 20 gives 10), while render numbers refuse with a toast ("Enter a value within the shown range. Your previous setting was kept."). Pick one behaviour.
- **Disabled "Without D" and "D only"** give no reason. Add "Switch D on to compare".
- **Aperture** is offered in whole stops (f/1.8, 2.8, 4, 5.6, 8, 11) while flash output moves in tenths.
- **Softbox diameter** offers two sizes in the default kit (65 and 80 cm); a lesson about apparent size deserves at least 30, 65, 80 and 120.
- **Model labels** are asymmetric: "Female · curves & long hair" and "Male model".
- **The legend** under the stage looks like a set of controls and is not. Either make each entry select and toggle its light, or remove it once the mixer exists.
- **"Top view"** appears twice in the plan header (as a text label and as the pressed button) whenever the plan pane is wider than 580 px, for example at 1920x1080 and in the expanded view.
- **Direction** has no sign legend; −180 and +180 are the same place at opposite ends of the slider.

All items in this batch were confirmed on LIVE (`scripts/23b-number-inputs-live.cjs`, `scripts/31-small-checks.cjs`, `scripts/15-auto-load.cjs`).

---

### UIL-25. Idea: mix lights after rendering, so on, off, solo and output are instant
*idea · high value · effort L · confidence medium*

Light adds linearly. The software renderer already loops per source with a linear strength and colour (`dist/mesh-cpu-renderer.js:197`, `strength:evToFactor(l.ev)*exp`, `color:hexToLinear(l.gel)`). Store one linear buffer per source (four float RGB images at 384x480 are about 2 MB each) plus one for windows and ambient, then recombine in a few milliseconds whenever output, on/off, solo, mute, gel or camera exposure changes. Only geometry changes (position, aim, modifier, pose, camera) need a new trace. That makes the EV slider, the compare views and the whole of lessons 27 to 34 feel instantaneous, and it gives the "at the face" meter almost for free. Production renderers ship exactly this as a light mix or light groups. For the GPU path, accumulate per source in turn, or show the software mix while the GPU image refines.

### UIL-26. Idea: a change tracker that enforces the motto
*idea · medium value · effort M · confidence medium*

Show a dot on every control that differs from the starting setup (or from the selected snapshot) and one line under the portrait: "Changed since start: A direction −45° to −75°". When a second variable differs, say so gently: "2 changes: A direction, A distance". This turns "Change one thing. See what it does." from a headline into behaviour, and it exposes the confound that a free drag creates.

### UIL-27. Idea: a light dome, and dragging on the portrait
*idea · medium value · effort L · confidence medium*

Photographers think "45 degrees to the side, 30 degrees up". Offer a small dome pad (azimuth by elevation at constant distance) for the selected light: one drag, one concept, with the classic positions marked (loop, Rembrandt, butterfly, split). The advanced version is to drag on the portrait itself to move the selected light around the face at constant distance, the way highlight-placement tools let you click the model where the light should land. Both are ways of operating the subject instead of the interface.

---

## 5. Top 5 changes I would make first

1. **Stage-first shell (UIL-01, UIL-06, UIL-12).** Viewport-height lab, portrait sized by height, one 44 px bar, a sticky step strip instead of the guide block, inspector grouped without an inner scroller. This is the change every visit will feel.
2. **State safety (UIL-02, UIL-08).** Undo and redo with Ctrl/Cmd+Z, an Undo toast after destructive actions, autosave and restore of the working scene. Small code, large trust.
3. **Typed and resettable values (UIL-04) plus the focus fix (UIL-11).** Every number is a field, a stepper and a reset; panel updates stop stealing focus.
4. **A plan gizmo that teaches (UIL-03) and a meter that tells (UIL-05).** Ring and spoke constraints with a cursor readout; a four-row light mixer with on, solo, output and "at face" stops.
5. **Phone: never hide the portrait (UIL-07, UIL-17).** Picture-in-picture in Studio placement, a bottom-sheet inspector with steppers, larger switches.

---

## 6. Bigger ideas that would make this amazing

- **Snapshots as the spine of a session (UIL-09).** A filmstrip of states with thumbnails; click to return, hold to flash, drag two to wipe. Combined with autosave it becomes a visual history of the experiment, and it is the natural home for "starting setup", "last save" and "lesson reference".
- **Light mix buffers (UIL-25).** Instant on, off, solo and output. This is the one architectural investment that changes how the lab feels.
- **Change tracker (UIL-26).** The motto, enforced by the tool.
- **Auto-checked steps.** The lesson strip knows the scene; "Direction −75° ✓" and "Only A is on ✓" make exercises feel like a coach, and a mismatch ("distance also changed") is a teaching moment.
- **Side elevation strip.** A thin side view under the plan showing each light's height against the sitter's eye line, draggable. It removes the need to enter 3D just to raise a light, and it makes "angle above the eyes" visible.
- **Diagram export.** The plan plus the mixer values is a lighting diagram. A "Copy diagram" button (PNG with distances, angles, heights, outputs) is what the owner will tape to a stand, and it is how a free resource spreads.
- **My real frame in the same strip.** The site already has a field photo viewer. Letting a learner drop a real test frame beside the lab portrait in the snapshot strip closes the loop between simulator and studio.

---

## 7. Task walkthroughs with step counts

Start state: `#lab` at 1440x900, page at the top, first-time user. "Pointer actions" are clicks or drags. Times are Keystroke-Level Model estimates without render waits. All steps were executed on LIVE with real events.

| Task | Shortest path a first-timer finds | Pointer actions | Scroll | Mode or page switches | Est. time | Hesitations and dead ends |
| --- | --- | --- | --- | --- | --- | --- |
| (a) Move the key to the other side and raise it | Drag A across the plan. Scroll to the Height slider at y 980 (the wheel over the inspector scrolls the inner panel). Drag Height. | 2 drags; 3 if the distance drift is corrected | about 120 px (inner panel) | 0 (1 if 3D view is used for height, 2 with the return to top view) | 10 to 15 s | Nothing in top view says how to raise a light. The drag changed the distance from 1.13 to 1.06 m without saying so. No snap to the mirrored angle; landing on exactly +45° needs arrow keys. |
| (b) Switch on a fill and set it two stops under the key | Click chip B. Click "On" (18x18 box). B already reads −2.0 EV. To verify against the key: click A, read 0.0, click B. If needed drag Relative output. | 2 clicks minimum; 4 clicks and 1 drag to verify and adjust | 0 | 0 (2 selection changes to read the key) | 5 to 15 s | The key's output is invisible while B is selected. "Two stops under" has no readout. EV is output, not light at the face (B is 1.26 m away, A 1.13 m). The compare view resets when the selection changes. |
| (c) Compare the portrait with and without the fill | Quick: click "Without B", wait, click "Full setup", wait. With frames: "Without B", "Keep frame" (y 1035), "Full setup", "Keep frame", "Compare my frames", then flip. | 2 clicks quick; 5 clicks plus flips with frames | about 150 px to reach the row and Keep | 1 modal dialog | 8 s quick, about 20 s with frames, plus 2 renders | Each toggle re-renders; there is no instant flick outside the dialog. Two slots only. Keeping too early stores a draft. |
| (d) Change lens and camera position, then get back to where I was | Click the Camera tab. Drag "Lens focal length". Drag the camera icon on the plan. To return: Ctrl+Z (nothing), then scroll to "Reset camera to selected framing" (y 942) and click. | 1 click, 2 drags, 1 click | about 90 px | 1 tab switch | about 12 s to change, 5 s to reset | Reset only returns to the framing default. If "where I was" was a custom camera there is no way back except retyping numbers. Changing Framing also wipes a custom camera without notice. |
| (e) Save a setup, change things, return to the saved state | Click "Save setup", type a name in the native prompt, Enter. Change things. Click "Field notes" in the navigation, click "Open in lab". | 3 clicks plus typing | 0 | 1 native dialog, 2 page changes | about 6 s to save, about 6 s plus two page loads to return | Nothing in the lab shows that a save exists. "Reset starting setup" sounds like the way back and instead returns to the recipe, with no undo. "Import" also leads to Field notes. The reopened lab does not show the setup's name. |

Phone (390x844) deltas for the same tasks: (a) a plan drag needs "Studio placement" (portrait hidden) and then "Portrait" to see the result, so 2 mode switches per try; by sliders it takes 1.56 screens of scrolling to reach them, after which all four position sliders sit on one screen under the pinned portrait. (b) and (c) need about 1.5 screens of scrolling between the compare row and the light controls. (e) is the same three taps.

---

## 8. Control-by-control audit

Ranges and steps are read from the live DOM (the reviewer's inventory files, which are not included). "Keys" covers arrows, Page Up and Down, Home and End on the focused control.

| Control | Type, range, step | Label and units | Keys, typing, reset | Verdict and fix |
| --- | --- | --- | --- | --- |
| Save setup | button (header in the free lab, inside the guide in lessons) | clear | native `prompt()` for the name | Works, wrong place and wrong dialog. In-lab Setups popover, same position in both modes, Ctrl/Cmd+S. |
| Export setup | button, downloads `lighting-setup.json` | clear | n/a | Fine. Move into the Setups popover. |
| Import | link to `#journal` styled as a button | says "Import", does "go to Field notes" | n/a | Misleading. Open the file picker in place. |
| Reference recipe / Starting setup | select, 16 recipes | good names with light count | arrows change the recipe at once | Replaces the scene with no warning or undo. Add an Undo toast; show the opened setup's name. |
| Reset starting setup | button | ambiguous verb | n/a | Destructive; keeps model, tab, plan view and zoom. Rename "Revert to start", add Undo. |
| Use your own lights | link to `#equipment` styled as a button | clear | n/a | Leaves the lab (the scene survives in the tab). Mark as navigation. |
| Model | select, 2 | asymmetric labels | arrows | Rarely changed; move to a Scene tab. |
| Pose | select, 14, flat | good names | arrows re-render at each step | Group by family; thumbnails would help. |
| Framing | select, 3 | clear | arrows | Silently resets the camera (UIL-15). Make them camera presets with Undo. |
| Hair & tone | popover: Hair on/off, tone (3) | clear, summary shows the tone | Escape closes | Right amount of disclosure. Keep. |
| Portrait canvas | canvas 4:5 | header shows "1 flash · 0 windows" or the view name | no click, no zoom, no loupe on desktop | Needs enlarge, loupe, hold-to-compare and a view badge. |
| Full setup / Without X / X only | 3 toggle buttons | good, but the UI has three names for one mode | focus kept after a click | Bound to selection; re-renders; disabled with no reason given. Per-light Solo and Mute; cache views. |
| Status line | text | renderer vocabulary | n/a | Replace with a pill and a progress bar on the portrait. |
| Save portrait PNG / Save draft PNG | button | label follows state, good | n/a | Keep. |
| Keep frame, Replace frame 1/2, Compare my frames, Clear frames | buttons, 2 slots | clear; rows name the differing setting | dialog: Close, Previous, Next; Left and Right arrows flip | No thumbnails, no state, drafts kept silently, Clear has no undo. Snapshots filmstrip (UIL-09). |
| Refine grain to N samples (GPU) | button | clear | n/a | Good idea. Keep. |
| Advanced rendering | disclosure: Quality preset, Preview engine, Target samples 8 to 512, Light bounces 1 to 6, Resolution 50 to 100% in 1% steps, Light / surface detail | clear, long explanatory text | number fields validate with a toast | Correct to hide. Disable the GPU-only fields in software mode. |
| Aperture, ISO, Shutter | selects (f/1.8 to f/11; 100 to 800; 1/30 to 1/200 s) | clear | arrows | Aperture and ISO in whole stops; separated from the Camera tab. Move into Camera, add thirds. |
| Legend under the stage | text with colour dots | wrong "(off)" in filtered views | not interactive | Fix the wording (UIL-13) or let the mixer replace it. |
| Pose & framing guidance | disclosure | fine | n/a | Hides the one warning that matters. Surface the camera-reset notice at the point of action. |
| Top view / 3D view | 2 toggle buttons (plus a duplicate text label on wide screens) | clear | n/a | Fine. Add a side view. |
| Move camera | button | promises an action | n/a | Only selects the camera and opens the tab. Rename or make it a tool. |
| Plan zoom | select: Fit room, 125%, 150%, 200% | chevron overlaps the text (UIL-23) | arrows | No pan, centred on the room. Fit set, wheel zoom, pan. |
| Expand view | button, opens a modal | clear | Escape restores, focus returns to the button | Hides the portrait and the inspector (UIL-10). |
| Plan canvas | pointer drag of lights and camera | help text below | not focusable, no keys | Unconstrained, no readout (UIL-03). |
| 3D Rotation, Elevation, Reset view | sliders −180 to 180 and 10 to 80, step 1 | clear, values shown | standard slider keys | Fine as a keyboard path for orbit. Reset view also resets the zoom. |
| Height handle (3D) | drag grip with value | "Height" and metres | Shift-drag on the icon also works | Good constraint. Crowded in the default view. |
| Inspector tabs | 4 tabs | clear | Left, Right, Home, End | Good. Keep. |
| Light chips A to D | 4 buttons | letter, role, On or Off | Enter selects, then focus is lost | No output shown; cannot toggle from the chip. Add switch, EV, Solo. |
| On | checkbox 18x18 | "On" | Space toggles once, then focus is lost (UIL-11) | Too small, loses focus. Put a switch on the chip. |
| View this light only | button, becomes "Restore full setup" | duplicate of "X only" | focus lost | Merge into Solo. |
| All 4 flashes on / Flashes off | buttons | clear | focus lost | Destructive global actions inside a per-light panel. Move to the mixer header with Undo. |
| Relative output | slider −6 to +2 EV, step 0.1 | good; the help line is good | arrow 0.1; Page 0.8; Home −6; End +2; no typing; no reset | Add field, reset, Page = 1 EV, "at face" reading. |
| Direction around subject | slider −180 to 180, step 1 | "−45.00°", no sign legend | arrow 1°; Page 36°; no typing | Integer display, ticks, "camera left" label, snap in the plan. |
| Distance on floor · from sitter | slider 0.1 to the room limit, step 0.01 | good, plus "To aim point ... Box spans ..." | arrow 1 cm; Page 0.33 m | Keep the readout. Add a field; Page = 0.25 m. |
| Light centre height | slider 0.1 to ceiling minus 0.1, step 0.01 | metres only | arrow 1 cm; Page 0.26 m | Add elevation above the eye line and an eye-line tick. |
| Modifier | select: Softbox, Bare, Grid, Snoot | the fit note below is useful | one arrow step, then focus is lost | Fix focus; keep with size and grid in one group. |
| Aim at | select: Face, Hair / crown, Shoulder, Upper body, Backdrop | good semantic presets | focus lost | Keep the presets; add a draggable aim dot. |
| Horizontal aim offset, Aim height | sliders −1.5 to 1.5 m and 0.6 to 1.7 m, step 0.01 | metres, abstract for "feathering" | arrow 1 cm | Hidden below the inner fold. Show the turn in degrees as well. |
| Softbox diameter | select 65 or 80 cm (number field 0.1 to 2.4 m with a custom kit) | clear | focus kept | Two sizes are thin for a size lesson. |
| Fabric grid, Grid beam spread | checkbox 18x18; slider 20 to 100°, step 1 | value shown with two decimals | focus lost on toggle | Fix focus and precision. |
| Beam spread (bare, grid, snoot) | slider 8 to 120°, step 1 | "14.00°" | standard | Integer display. |
| Gel color | select, 6 | clear | arrows | Hidden below the inner fold at all common sizes. |
| Camera direction | slider −180 to 180, step 1 | "0°" (integer, good) | updates in place, focus kept | Good. |
| Distance to aim point on floor | slider 0.1 to the room limit, step 0.05 | clear | standard | Good. |
| Camera height, Look at height | sliders, step 0.01 and 0.05 | "1.12 m" is off the look-at grid | standard | Align the steps. |
| Lens focal length | slider 18 to 200 mm, step 1 | "85 mm" | arrow 1 mm; 1.48 px per mm | Add prime chips 35, 50, 85, 105, 135. |
| Exact position and aim | disclosure, 4 number fields, step 0.05 | metres with a coordinate note | type and Enter | Correct to hide. Keep. |
| Reset camera to selected framing | button | clear | n/a | Good, but below the fold; pair with Undo. |
| Room width, depth, ceiling, subject to back wall | number fields, step 0.1, metres | clear, with the summary "5.0 × 4.8 × 2.8 m" | type, Enter commits, clamps silently | Good. Say when a value was clamped. |
| Windows | Add window (max 4), Daylight on, Remove, Wall, Daylight color, 4 geometry sliders in 0.05 steps, Relative daylight −8 to 8 EV | clear | focus moves to the new window's first field | Good. Remove needs Undo. |
| Room ambient fill | slider 0 to 0.25, step 0.005 | no value, no unit | standard | Add a readout. |
| Backdrop material, Reflectance | select of 5 plus custom; slider 1 to 90% in 0.5% steps | "18%" | standard | Good. |

What sits behind disclosure, and whether that is right: Advanced rendering (right), Exact position and aim (right), Hair & tone (right), room and window sections (right), Exercise steps (debatable: the steps are the task, so the current step should always be visible), Pose & framing guidance (wrong place for the camera-reset warning). What is always visible and should not be: three lines of compare help, the EV help line, the closing disclaimer, the global flash buttons.

---

## 9. Proposed lab layout

### Principles

1. **The lab is an application, not an article.** It fills the viewport and does not scroll while you work. Anything read once (recipe description, model notes, disclaimers) moves behind an info button.
2. **Largest surface to the subject.** The portrait is sized by height. The plan takes what is left.
3. **Instruments ring the subject.** Compare, status, exposure and keep are overlays on the portrait. The light mixer is always visible. The inspector shows one object at a time, in groups that fit.
4. **Primary controls** (always one click away): select light, on/off, solo, output, direction, distance, height, compare, keep, undo. **Secondary** (one disclosure): modifier, size, aim, camera lens and position, exposure. **Tertiary** (a tab): gel, aim offsets, room, windows, backdrop, subject, rendering.
5. **One strip for the lesson, one strip for snapshots.**

### Desktop (reference 1440x900; at 1280x720 the portrait becomes about 438x548)

```
+------------------------------------------------------------------------------------------------------------------------------+
| (o) Learn  Light lab  Your kit  Reading room  Field notes | Setup: One light, clear shadows v | Undo Redo | Setups v  (i)    |  44 px
+------------------------------------------------------------------------------------------------------------------------------+
| LESSON 27 · Step 2 of 4 · Choose Full setup. B starts at -2 EV. Keep a second frame.  [Show me] [<] [>] [Brief v] [Leave]    |  40 px
+------------------------------------------------+----------------------------------------+------------------------------------+
| [Full | Solo B | Mute B]             ( Final ) | [Top] [Side] [3D]    Fit set v   [-][+]| LIGHTS                 all on/off v|
|                                                |                                        | (A) Key   [on] [S]   0.0 EV    0.0 |
|                                                |            REAR / BACKDROP             | (B) Fill  [on] [S]  -2.0 EV   -2.2 |
|                                                |    . . . . . . . . . . . . . . . .     | (C) Bkgd  [  ] [S]  -1.0 EV     -- |
|                                                |    .          (C)                .     | (D) Hair  [  ] [S]   0.0 EV     -- |
|                  PORTRAIT                      |    .            (D)              .     | Fill is 2.2 stops under key at face|
|                 582 x 728                      |    .         [sitter]            .     | - - - - - - - - - - - - - - - - - -|
|                                                |    .       .    |    .           .     | B · Fill · Godox V100         [on] |
|        click: 2x loupe                         |    .  (A)       |       (B)*     .     | v Position                         |
|        hold \ : flash selected snapshot        |    .            |   18° · 1.26 m .     |   Direction  [  18° ] ====o======= |
|                                                |    .          [cam]              .     |   Distance   [1.26 m] ===o======== |
|                                                |    . . . . . . . . . . . . . . . .     |   Height     [1.30 m] ==o========= |
|                                                |  ring through B: drag = direction only |   2° above eye line                |
|                                                |  side view:  A o 1.65     B o 1.30     | > Aim          Face · offset 0.00  |
| 85 mm · f/5.6 · ISO 100 · 1/160  [Keep] [<->]  |              eye line 1.25 ----------  | v Modifier     Softbox · 80 cm     |
|                                                |                                        | > Colour       Neutral             |
+------------------------------------------------+----------------------------------------+------------------------------------+
| SNAPSHOTS  [Start] [1 Mute B] [2 B -2 EV] [+]    vs Start: B output -2.0 to -1.0 EV (1 change)    [Lights] [Camera] [Scene]  |  72 px
+------------------------------------------------------------------------------------------------------------------------------+
```

Notes on the desktop wireframe:

- **Sizes at 1440x900**: bars of 44, 40 and 72 px; portrait 582x728 (33 percent of the screen, up from 13.8); plan about 478 px wide; right column 348 px. Without a lesson the 40 px strip disappears and the portrait gains that height.
- **Portrait overlays**: compare control top left, status pill top right, exposure summary bottom left (a click opens a popover with aperture, ISO and shutter), Keep and enlarge bottom right. A badge appears while a filtered view is active.
- **Plan**: default zoom "fit the set". The selected light shows its ring, spoke and aim dot, and a label at the cursor while dragging. A side strip shows heights against the eye line and is draggable, so 3D becomes optional.
- **Light mixer**: four rows, always visible. A click on a row selects; the switch toggles without selecting; S solos; the EV value is a field; the last column is stops at the face relative to the key.
- **Inspector**: tabs at the bottom of the column (Lights, Camera, Scene). Each tab is a set of groups that fit at 720 px without an inner scrollbar. Scene holds room, windows, backdrop, model, pose and hair.
- **Snapshots strip**: "Start" is the starting setup; numbered thumbnails are kept frames with state; the change tracker line sits beside them.
- **Render cost**: a 582x728 portrait wants the full 512x640 render for the final pass (today's "High quality" resolution); drafts can stay small. The light-mix idea (UIL-25) pays for this by removing most re-renders.

### Phone (390x844)

```
+--------------------------------------+
| =  Lab · L27 · step 2/4    Undo  ... |   44 px
+--------------------------------------+
| [Full|Solo B|Mute B]       ( Final ) |
|                                      |
|              PORTRAIT                |
|              300 x 375               |   pinned, about 46% of the height
|                                      |   tap: enlarge   hold: flash snapshot
|                        +-----------+ |
|                        | plan  PiP | |   tap: swap plan and portrait
|                        +-----------+ |
+--------------------------------------+
| (A) 0.0   (B) -2.0   (C) off (D) off |   chips: tap = select, switch = on/off, EV under the letter
+--------------------------------------+
| [Position] [Aim] [Modifier] [Output] |   one group at a time
| Direction        [-]   18°   [+]     |
| =========o========================== |
| Distance         [-]  1.26 m [+]     |
| ======o============================= |
| Height           [-]  1.30 m [+]     |
| =======o============================ |
+--------------------------------------+
| Step 2: Choose Full setup...  [Show] |   56 px, swipe up for the brief and all steps
+--------------------------------------+
```

Notes on the phone wireframe:

- The portrait never leaves the screen. When the user swaps, the plan becomes the pinned area (358x358, fit the set) and the portrait becomes the 120x150 thumbnail; the drag readout appears above the finger.
- No long scroll: chips select the light, the segmented control selects a group of at most three controls. Steppers give exact values without arrow keys.
- The step strip sits at the bottom, in thumb reach; "Show" pulses the right control and switches to the right group.
- Undo is in the top bar. Save, export, recipe and scene settings are behind the menu.

---

## 10. Interaction quick wins

Each is under about two hours of focused work unless noted.

1. **Start at the workspace.** On lab load, scroll `.lab-workspace` to the top of the viewport and hide the H1 and intro paragraph inside the lab.
2. **Autosave and restore** the working scene in localStorage (UIL-08).
3. **Undo toast** after Reset, a recipe change, "Flashes off", "All 4 flashes on", a Framing change, Clear frames and Remove window: keep the previous scene in a variable and offer "Undo" for 8 seconds. Single level now, full history later.
4. **Keep focus** after a panel refresh: re-focus by `data-control`, `data-action` and `data-id` (UIL-11).
5. **Typed values**: make each light `<output>` an inline number input that writes through the same `updateControl` path (UIL-04). Half a day for all sliders.
6. **Double-click a label to reset** that control to the starting scene's value (`experimentStart.scene` already holds it).
7. **Page Up and Page Down** steps of 1 EV, 15° and 0.25 m; Shift+Arrow for 10 steps.
8. **Integer degrees** with "camera left / right" words and end labels on the Direction slider.
9. **EV on the chips** ("A · Key · On · 0.0 EV") and "B is 2.0 EV under A" in the inspector header.
10. **"Find" pulse** (UIL-16), and a target per step where the data exists.
11. **Fix the legend wording** in filtered views and unify "only", "solo" and "view this light only" (UIL-13).
12. **Arm "Keep frame"** to capture when the render is final; label drafts (UIL-21).
13. **Selected light wins** hit testing and is drawn last; Escape cancels a drag (`dist/studio-plan.js:261-303`).
14. **Chevron padding** on the plan zoom select (UIL-23).
15. **Portrait enlarge on desktop**: reuse the comparison dialog to show the live portrait at window height.
16. **Sticky light header** in the inspector (letter, name, on/off) so the selected light stays visible.
17. **Move the global flash buttons** out of the per-light panel.
18. **Toast on Framing** when it overwrites a custom camera.
19. **Empty-state overlay** on the portrait when nothing is lit.
20. **Disable GPU-only fields** in software mode; add a value to "Room ambient fill".

---

## 11. Larger interaction investments

In the order I would schedule them.

1. **Application-shell layout** (UIL-01, UIL-12, UIL-20). Several days. CSS grid shell, portrait sized by height, overlays, Scene tab, grouped inspector, side by side down to about 760 px.
2. **History and snapshots** (UIL-02, UIL-09, UIL-14). Several days. Undo and redo stack, snapshot filmstrip with state and thumbnails, in-lab Setups popover, hold-to-compare with cached images.
3. **Plan gizmo** (UIL-03, UIL-19). Several days. Ring and spoke constraints, snapping, cursor readout, ghost, draggable aim and camera target, fit the set, zoom at the cursor and pan, side elevation strip, keyboard nudging on a focusable plan.
4. **Light mixer and meter** (UIL-05). About half a week. Mixer rows with switch, solo and output; "at face" stops from `relativeIrradiance`; elevation and side words; a ratio line.
5. **Step-driven lesson strip** (UIL-06). About half a week plus content work: per-step targets and optional auto-checks for the 53 lessons.
6. **Phone inspector** (UIL-07, UIL-17). Several days. Picture-in-picture, bottom sheet with groups and steppers, larger switches. Then a real-device pass on iOS Safari and Android Chrome.
7. **Light mix buffers** (UIL-25). A major renderer initiative with the largest payoff in feel.
8. **Change tracker** (UIL-26) and **light dome** (UIL-27). After the above; both become easy once history and the mixer exist.

---

## Appendix A. First screens: what fits, how big, where the eye goes

| Screen | What fits without scrolling | Portrait versus the rest | Where the eye goes |
| --- | --- | --- | --- |
| Desktop 1440x900, `#lab` (`shots/first-desktop-lab.png`) | Navigation, headline, 5 header buttons, recipe, subject bar; the whole portrait; the plan to 82 percent of its height; chips, On, 3 global buttons, Relative output, Direction, the top of Distance. Cut or hidden: compare row, Height, Modifier, status, Keep frame, exposure. | Portrait 378x473 (13.8%); plan 575x563 (25%); header 322 px (36%). | The headline (largest, whitest), then the portrait, then the lime A icon and the lime slider fills on the right. The lime accent pulls attention to the plan and the sliders, away from the face. |
| Desktop 1440x900, `#lab/two-light-fill` (`shots/first-desktop-lab_two-light-fill.png`) | As above plus the lesson guide (263 px). The portrait starts at y 640, so only its top 260 px show. No slider is visible. | Guide and header take 600 px (67%). | Headline, then the coloured "Look for / Change / Keep fixed" labels, then the top of the head. |
| Laptop 1280x720, `#lab` (`shots/first-laptop-lab.png`) | The portrait minus its last 19 px; the top 282 px of the plan; chips, On, global buttons, the label of Relative output. No slider track. | Portrait 302x378 (12.4%); header 45%. | Headline, portrait, A icon. |
| Laptop 1280x720, `#lab/two-light-fill` (`shots/first-laptop-lab_two-light-fill.png`) | Header, guide, subject bar, 62 px of hair. | Portrait effectively absent. | Headline, guide text. |
| Phone 390x844, `#lab` (`shots/first-phone-lab.png`) | Navigation, headline, 5 buttons, recipe, 4 subject selects, the Portrait / Studio placement switch, the monitor with the 192x241 portrait, the top of the compare row. | Portrait 14% of the screen, starting at y 536. | Headline and button cluster, then the lime "Keep frame" button, then the portrait. |
| Phone 390x844, `#lab/two-light-fill` (`shots/first-phone-lab_two-light-fill.png`) | Navigation, headline, recipe, the whole guide, the top of the subject bar. No portrait. | Portrait at y 978, off screen. | Headline, guide. |

## Appendix B. Evidence index

Note for readers of this copy: this appendix lists the reviewer's working files. Only the screenshots that findings and reports cite (in [`../evidence/ui-lab/`](../evidence/ui-lab/)) and the three prototypes (in [`../extras/`](../extras/)) are included in the review folder.

- First screens and geometry: `scripts/01-first-screens.cjs`, `scripts/24-sizes.cjs`.
- Control inventory: `scripts/02-control-inventory.cjs` and the four `inventory-*.json` files; tab images `shots/tab-lights-all.png`, `shots/tab-camera-all.png`, `shots/tab-room-all.png`, `shots/tab-backdrop-all.png`, `shots/advanced-rendering-open.png`.
- Tasks: `scripts/03-task-a-drag.cjs` (a), `scripts/06-task-bc.cjs` (b, c), `scripts/07-kept-frames.cjs`, `scripts/28-dialog-keys.cjs`, `scripts/08-task-de.cjs` (d, e).
- Keyboard and focus: `scripts/04-keyboard-sliders.cjs`, `scripts/05-shortcuts-focus.cjs` (both run on LOCAL and LIVE with identical results).
- Plan: `scripts/09-plan-manip.cjs`, `scripts/10-plan-3d.cjs` (LOCAL); `scripts/17-live-confirm.cjs`, `scripts/27-live-plan-confirm.cjs` (LIVE).
- Phone and mid widths: `scripts/11-phone.cjs`, `scripts/20-landscape-tablet.cjs`, `scripts/16-tabs-shots.cjs`.
- Lesson guide: `scripts/12-lesson-guide.cjs`, `scripts/13-find-highlight.cjs`, `scripts/18-lesson-sticky.cjs`, `scripts/19-lesson1-lab.cjs`.
- State: `scripts/14-state-reset.cjs`, `scripts/25-lesson-replaces-scene.cjs`, `scripts/26-all-off.cjs`.
- Default engine wording: `scripts/15-auto-load.cjs`.

## Appendix C. Things I checked that are fine

- No console errors, page errors or failed requests in the lab sessions where I logged them (first screens, control inventory, tasks, kept frames, phone, state, default engine), on LIVE and LOCAL.
- No horizontal overflow at 1440, 1280 or 390 px.
- Slider drags update the portrait continuously and keep focus on the slider (the DOM node is not replaced for output, direction, distance and height).
- In-tab navigation keeps the work: the scene survived a trip to Your kit and back, and the kept frames survived a trip to Field notes and back.
- Opening a saved setup restores lights, camera and pose exactly, and "Reset starting setup" then returns to that saved state.
- Escape closes the expanded plan and returns focus to the "Expand view" button.
- The default-engine loading overlay is calm and clear: "Preparing your portrait", a stage line, and "The studio controls remain available. First use may take longer."
