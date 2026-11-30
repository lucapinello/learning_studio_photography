# Workshop quality plan

Build a useful learning experience around visible, controlled experiments. A more realistic picture is valuable only when the learner can explain which change produced it.

## Release checkpoint

The current upgrade replaces the primary ellipsoid mannequin with two rigged MakeHuman/MPFB characters. The female character has fuller proportions, fitted clothing and a long ponytail. Both bodies have one subdivision level, seven embedded poses, three additional poses built from the rig, a common eye-height anchor and optional hair. Assets and rebuild inputs are recorded in `ASSET_LICENSES.md` and the character manifest.

The GPU path tracer supports sampled area shadows and approximate room reflections. Browsers without suitable WebGL use the same posed meshes in a progressive software renderer with direct light. Neither path is a calibrated flash meter or a photographic skin model. Keep these distinctions clear in lessons and UI.

CPU and shader-mapping regressions cover near-skin hair traversal, fractional coverage, exposure relationships, area-source semantics, finite window energy, real GLB imports and pose restoration. Reviewers inspected the actual direct-light software image and the WebGL2 shader output under Chromium with ANGLE/SwiftShader. Physical GPU appearance and performance still need a device check.

## Review journeys

1. A beginner opens **Meet one light**, predicts a shadow change, launches the lab, moves only A, returns to the lesson and resumes the same experiment. The experiment's **Look for / Change / Keep fixed** instructions should stay easy to find.
2. A learner selects the female character and a pose, then studies a hair accent. Model choice should remain predictable, and **full / without / solo** must explain what is compared. Saving and exporting should clearly describe whether they capture the whole setup or the displayed comparison.
3. A returning learner finds a tutorial, opens its lesson, returns to the filtered catalogue, saves an observation and restores a notebook. No observation or kit should disappear silently.
4. On a narrow screen, model and pose selection, exposure, light controls and the studio plan should be discoverable without horizontal page overflow. Keyboard focus and labels should work in every inspector panel.

## Priorities for subsequent passes

- Validate the GPU portrait on a physical device with WebGL2 support. Check all-off darkness, one-light shadows, softbox size, continuous-light shutter behavior, hair edges, all poses and repeated navigation. Do not present shader unit tests as GPU visual evidence.
- Investigate remaining neck/shoulder faceting in the software preview. One body subdivision level is already applied. Large ray offsets or hidden fill are not acceptable substitutes for understanding geometry, normals and visibility.
- Test the redesigned panel layout with concrete beginner tasks. Prefer fewer context switches and clearer experiment instructions over extra visual decoration.
- Continue reviewing progressive lesson baselines. Fill, accent and background lessons now offer a separate additive path; validate further adaptations against the learner's current kit and scene.
- Recheck filter, focus and scroll restoration after changing Reading room navigation, and preserve setup import and notebook recovery.
- Continue the tutorial map by filling specific educational gaps. Keep reviewed written pages, indexed/unwatched videos, course references and book reading pointers distinct. Use original summaries, practical kit adaptations and links; do not copy copyrighted photographs or articles.
- Check long hair and fuller body contours from camera directions as well as different light directions. Preserve the distinction between moving the camera and orbiting the planning diagram.

## Working rules

Read the current repository and check for concurrent edits before changing files. Make one coherent improvement at a time, run relevant checks and verify the affected UI. Preserve notebook formats, personal notes, kit profiles and existing source attributions. Do not force-push or put credentials, email, purchase records or restricted commercial assets into this public project.

Record concrete changes and evidence below as work proceeds. Claims about success should identify the path actually exercised: source review, numerical test, software image, GPU image, browser interaction or deployed-site check.

## Review record

- November 29, 2026: Artist review approved both characters and all seven revised female poses, including side/back hair clearance. Physics review exercised actual software mesh shading and GPU source mappings. A source-based learner audit identified missing lesson context, model-preference resets, unsaved notes and notebook import conflicts; the completed UI pass adds a persistent lesson guide, experiment resume, prominent subject controls, keyboard-accessible inspector tabs, note autosave and conflict-preserving notebook import. Desktop interaction checks covered lesson → experiment → return → resume, comparison state, model preferences, window controls and immediate note navigation. A 390 × 844 iframe check verified mobile view switching, 3D placement and room panels; a configuration-selector overflow was fixed and the content width matches the viewport. The release suite passed 138 tests. GPU visual verification remains outstanding because the review browser lacks WebGL.

### Reported GPU face defect and startup follow-up

A user screenshot showed black eyelash/eye regions and solid hair-card artifacts on the GPU path. Inspection and a Float32 reproduction found a mismatch: the transparent continuation advances about 2 micrometres near the face, while the pinned BVH shader accepted hits up to 10 micrometres behind the ray. The adapter now rejects negative hit distances while keeping the triangle-edge tolerance and close underlying skin. Passing this numerical regression is not GPU visual evidence. A supported-device screenshot remains required.

The landing page now uses a 7 KB rendered still and starts no 3D renderer. The lab shows a loading overlay, explicit GPU/Software status and an optional software engine choice. Same-lab recipe switches retain the renderer canvas; immutable model downloads survive renderer lifetimes; material-only changes avoid geometry rebuilding. Browser screenshots verified the landing still, loading overlay, software model and engine information.

The GPU shadow BVH now builds in a module worker with serialized, latest-snapshot updates. A browser fixture accepted a button click while building, completed a 131,841-vertex sphere in 1.43 s with 134 UI timer ticks, and returned the expected ray intersection. This verifies worker delivery and responsiveness, not GPU pixels. A separate lifecycle regression covers a failed older build with a newer queued scene and keeps the fallback loader visible after canvas replacement. First-use skin flattening and driver shader compilation can still cause short pauses.

Release 0.4.1 validation: 151 automated tests passed, along with JavaScript syntax and whitespace checks. Browser screenshots covered first-load overlay, the lightweight course home, both software-rendered models, same-lab preset reuse, and explicit engine selection. GPU pixels still require a supported-device check; no shader/worker test is presented as a substitute.

### Reading-room return journey · November 29, 2026

Reproduced on the deployed app: searching “feathering” with Source = Godox returned 3 entries; opening a linked lesson and using Reading room reset the list to all 143. The reading room now retains all five filter fields in page-session memory, with separate views for lesson-scoped catalogues. General navigation resumes the latest view; lessons offer an explicit “Return to your reading results” link. Clear filters still clears every field. Notebook, notes, kit formats and character assets are unchanged. Reloading the whole page resets this temporary catalogue state; no search text is placed in public URLs or notebook exports.

Validation before publication: 151 existing tests passed, JavaScript syntax and whitespace checks passed. The cloud review browser could not access the local HTTP preview (authentication response), so interaction verification of the change is deferred to the deployed page. GPU images and model poses were not revalidated in this navigation-only pass. Next: check the deployed return/clear/scoped-filter journeys, then prioritize GPU visual validation and progressive-light lesson baselines.

Deployed verification completed: `d56c0f3` implemented the return flow; `e83986e` versions the changed app/reading-module references after the review browser continued to use cached older scripts. Both Pages workflows succeeded. On the fresh live release, the Godox + feathering query retained exactly 3 results through the new return link; a first-lesson catalogue retained Godox + indexed video + Current kit (1 result) through browser Back; clearing filters returned all 143 entries and stayed cleared after another lesson round trip. A desktop screenshot confirmed the restored controls and result cards. All 151 tests and syntax checks also passed on an isolated committed snapshot, excluding concurrent uncommitted character/renderer changes, which were preserved. No mobile or GPU rendering claim is made for this pass. Temporary filters intentionally reset on a full reload. Next priorities remain GPU visual checks, progressive-light baselines, and restoring the exact catalogue scroll/focus position; SOURCES.md also has stale catalogue counts (132 versus the current 143).

### Drag recheck and progressive lessons · November 29, 2026

Release 0.5.2 fixes three drag edge cases: layout movement during a captured gesture, hidden equipment stealing overlapping-icon selections, and drawing/hit-test scaling in short canvases. Move camera now immediately selects the camera and its Height handle. Browser interaction verified floor and height movement at rotation 90° / elevation 55°, separate camera aim and lens values, a 390 × 844 narrow layout, and an actual 225 px-high planning canvas in a 1280 × 460 window. Narrow-layout checks used mouse gestures inside an iframe; touch/cancel behavior has automated pointer coverage rather than a physical-device claim.

The fill, accent and background lessons now offer Add to my setup separately from Load reference setup. They add only the new source to a compatible active-source baseline and explain missing kit assignments. Existing light geometry/output, camera, subject, room, windows and backdrop remain intact. Reset restores the inherited starting scene; Resume retains subsequent adjustments. Browser checks followed A → A+B → A+B+D → A+B+D+C while retaining a moved key, 1.40 m camera height, hand-on-hip pose and f/4. Without B and Resume retained an adjusted fill output; choosing the reference explicitly restored the recipe.

Software rendering now preserves a pending refinement or completed image when only GPU sample/bounce settings change. Real scene, shadow detail, resolution, canvas size and pixel ratio changes still redraw. Status replay keeps rebuilt loading UI synchronized with a retained image. A real-controller regression covers pending model loading, all three refinement passes, status replay and invalidating changes. Catalogue documentation now reflects the existing 143 resources (102 reviewed, 16 indexed, 12 references, 13 book pointers).

All 182 automated tests, JavaScript syntax and whitespace checks passed. GPU visual validation still requires WebGL-capable hardware. Next priorities: GPU image review, software neck/shoulder shading investigation, and exact reading-room scroll/focus restoration.


### Illustrated lessons and virtual review · Release 0.6.0

The course now has 25 lessons. Six use paired workshop renders. The two new lessons cover key elevation and broad versus short lighting. Eight WebP files total 65,976 bytes. The browser loads them as each figure approaches the viewport. Side profile and Over the shoulder bring the studio to nine poses on both rigs.

Agents reviewed the app as a first-time learner, a returning learner and a working portrait photographer. The learner reviews led to fixes for keyboard skip navigation, the “posing” search, narrow-screen lesson navigation and the key-height reading list. In a 390 × 844 browser viewport, a reviewer filtered the catalogue to two-flash illustrated lessons, ran the fill experiment, switched lessons with the keyboard and returned to the original filtered result.

The photographer reviewed the actual rendered pairs and all four new pose/model combinations. The daylight exercise now starts with its window on and flash off. The clamshell exercise starts with the upper light on and the lower fill selected at −2 EV, ready to switch on. The captions name the settings used for each comparison, and the clamshell exercise distinguishes shadows visible in the software renderer from catchlights to check with a camera. GPU appearance still needs a check on a device with WebGL.


### Softbox distance, startup and reading position · Release 0.6.1

Move the 65 cm softbox back is the 26th lesson and the seventh illustrated study. It includes two new software renders at 1.13 m and 2.25 m on the floor. The second setup raises the source to preserve its elevation angle and adds 2 EV to match the lit cheek. A virtual photographer checked the matched cheek, the difference in the lower nose-shadow edge and the lighter backdrop at the farther distance. The new images total 18,338 bytes. The live controls for the near setup were checked in the preview.

Opening a lesson from the Reading room now remembers the resource, the selected study link and its position in the viewport. A virtual learner tested the second Study link in the Nikon Flash Photography the Easy Way entry. The explicit return link and browser Back restored keyboard focus within that entry on desktop and at 390 × 844. Pressing Tab advanced to the next resource, and a fresh visit opened at the top.

The Reading room now imports its catalogue only when opened. The initial static JavaScript dependency graph went from 32 modules and 478,449 source bytes to 24 modules and 300,469 source bytes with the new lesson included. These counts measure source size before HTTP compression. All 188 automated tests passed.

A matched software-render experiment isolated visible bands in the shadow under the chin. With the same model, material, camera and light, more softbox samples made the bands finer. At 64 samples the broad bands were visibly reduced. Adding more skin and clothing triangles with the original sample counts changed mean RGB values by 0.23 on a 0–255 scale in the tested crop. Prioritize selective, higher-sample refinement of soft shadows and keep the inexpensive interactive pass. Verify GPU appearance on compatible hardware, test placement on a physical touchscreen, and add a raised-arm or hair-tuck pose with a hand-shadow exercise.
### Lesson control discovery · November 30, 2026

Virtual reviews used independent novice, returning-learner and working-photographer agents. The novice's source finding was reproduced on the published release: select Camera in the lab, open Read the shadow under the brow, then Try this in the lab; Camera stays selected and hides the light-height controls. New lesson reference launches and lesson resets now select the relevant inspector: Lights for lighting studies, Camera for viewpoint studies, Room & windows for the daylight baseline. Resume keeps the learner's chosen panel and experiment; unrelated preset browsing keeps its panel. No notebook or character formats change.

The photographer inspected the actual key-height and broad/short image pairs and their generation settings; both illustrate the described shadow changes. This was a virtual image/source review, not a GPU check. Follow-up findings: name the pictured female model in the fill-comparison caption, and add recovery for accidental Saved setup removal (currently immediate). Existing neck/shoulder faceting and GPU visual validation remain open. Concurrent uncommitted reading-room navigation and softbox-image work was preserved in the original checkout; this pass uses an isolated worktree.

Local browser automation was unavailable (the installed Chromium wrapper has no executable), so the live cloud browser supplies interaction evidence. Publication and post-release checks are recorded below once completed.

Published verification: commit `5695ca4` passed the Test and publish GitHub Pages workflow (run 46357518712). All 188 automated tests, syntax and whitespace checks passed. Live desktop browser interaction confirmed Camera → key-height launch selects Lights; changing A from 1.65 to 1.66 m, choosing Camera and using Return/Resume retains both Camera and 1.66 m. Reset from Room selects Lights and restores 1.65 m. The camera-perspective lesson opens Camera; the window-flash lesson opens Room & windows. A screenshot showed the fuller female software portrait and the selected Lights panel. Mobile and GPU rendering were not revalidated in this pass.

### Saved setup recovery and distance control · November 30, 2026

The virtual returning learner opened the illustrated softbox-distance lesson and found that the pictured 1.13 m starting distance appeared as 1.15 m to a keyboard or screen-reader user. The floor-distance slider now steps by 0.01 m, matching the two-decimal readout. Field notes now offers Undo removal for saved setups. It restores the setup, kit, and original list position. Consecutive removals can be undone in reverse order during the same page session, including after an in-app visit to another page.

The staged release passed 188 tests, syntax and whitespace checks. In a 390 × 844 headless Chromium viewport, a virtual learner imported three distinct test setups, removed the middle and first, navigated to Learn and back, and undid both. The original list order and complete serialized setups survived reload. Focus moved to Undo after removal and to the restored setup after recovery.

### Illustrated comparisons, light placement and render noise · Release 0.7.0

The virtual novice found a mismatch in Meet one light. Its illustrations now show the first requested sideways move from −45° to −75° at fixed height and floor distance. Matched software frames also illustrate the lower fill in clamshell, the small hair accent and independent background source, and a three-frame window/shutter/flash comparison. The two consecutive accent lessons share their middle frame. The hand-near-temple exercise adds a tenth pose to both MakeHuman rigs. A virtual photographer checked the cheek below the outer eye and the fixed nose shadow on both models. Each reference uses app-generated portraits and names the controls the reader needs to reproduce it.

At the room boundary, radial light movement now stops along the selected ray. In desktop and 390 px Chromium views, moving the −45° source out to its stop preserved −45° and stopped at 3.39 m. The centimeter stepping, Resume and Reset passed on the published predecessor.

Two render defects were evaluated independently. On the textured software portrait, selective final refinement reduced mean 8-bit RGB error in the chin/neck/shoulder crop from 0.896 to 0.594 against 64 uniform samples. The first preview was identical (63–64 ms after mesh preparation); full final shading took about 4.8 s versus 3.5 s previously and 24.4 s for the reference. Small residual bands remain. On the real WebGL shader running through ANGLE/SwiftShader in Chromium, increasing the same trace from 32 to 64 to 128 samples reduced backdrop grain. The fresh Balanced preset targets 64. Refine grain continues the current trace to the target shown; an existing 32-sample preference is respected. At 64/64, keyboard activation continued from 64/128, retained focus, and reached 128/128. Software mode hides the GPU action. These timings and images are from CPU emulation, so physical GPU/phone performance and physical touch still need separate checks. See the two measured comparison strips linked in SOURCES.md.

### Book assignments and controlled portrait comparisons · Release 0.7.1

The Reading room has a book-only view at `#reading/books`. It adds 28 assignments across Hough (7), Tuck (7), Jade (6) and Fick (8) to the previous 13 Grey assignments. All assignments link to a workshop lesson. Each gives the locator appropriate to the edition, a practical exercise and an equipment note. The Jade preview provides selected text through guide p. 45, with gaps. Its later diagram collection was outside the review. The four new maps link to book details with the author, publisher or distributor. Source images and downloadable copies are not bundled.

The new assignments include a two-view key reconstruction, isolating an off-axis fill, controlling a cheek shadow with real cards, matching illumination across two seats, prelighting a movement endpoint, placing a reflection on a prop beside a sitter, and testing an editorial brief. The two-seat plans show the exact source and seat distances. The Hough solo-fill comparison and Fick reconstruction use original portraits. The Fick exercise also has original floor and elevation diagrams. The close hand-shadow pair was rerendered uniformly at 64 samples. The no-card/white/black, group and movement experiments specify which comparisons require the actual room, camera or sitter.

Virtual novice and returning learners tested search, book/author and page filtering, selecting a study, Back and the explicit return link at 1280 and 390 px. Both return paths restored the original filters and keyboard focus. A virtual photographer traced exercises from all four sources into the lab, inspected the original images, and checked that the subject, source, settings and captions match. Hough’s fill starts at +65°, Fick’s exercise reproduces −60° at 1.40 m and 1.80 m centre height, and Jade’s comparison starts with B at −2 EV. The Tuck card experiment opens a one-key baseline.

The preceding 0.7.0 release passed both GitHub Actions jobs. The published headshot reached a stable 256-sample image in headless Chromium with WebGL2 via SwiftShader, including the eyelids, irises and brows. Physical GPU timings, physical touchscreen placement and evaluation against real portraits remain open.

The full-size comparison viewer lets the learner alternate matched images in the same position. In a 390 px mobile-width view, the clamshell portrait increased from 172 to 350 px wide. Keyboard, Escape, Close, original focus restoration, two/three/four-frame navigation and 844 × 390 landscape layout passed in Chromium. Printed lessons retain the static figures. The book view search also retains the first click on a study when the text field loses focus.

### Viewpoint, gel spill and field practice · Release 0.7.2

The camera study now opens at its pictured 85 mm, 1.05 m baseline. The first move doubles the camera distance. The second doubles virtual focal length at that fixed far position. Cropping the far 85 mm file to its central half-width and half-height produces the same viewing rays as 170 mm there. This gives Zf owners with an 85 mm prime a reproducible camera exercise. The three original 400 × 500 portraits total 23,496 bytes. The color-spill lesson adds a further three portraits (22,312 bytes) at fixed exposure: without the blue B source, with B only, and the full four-light scene. In the illustrated cheek patch the first and last frames both measured RGB (195, 177, 164). The wall patch in those panels changed from neutral gray to blue. These are display values from the direct-light model.

Four physical exercises label their launch button “Plan the light in the lab” and specify what belongs in the room. A virtual returning learner reproduced a custom-kit case at 390 px: clearing an assigned solo flash left a dark portrait with the missing source selected. Resume now shows the remaining active lights and retains the saved light position. Reassigning the flash restores both sources. The original 32° placement remained intact. The preceding 0.7.1 release passed both GitHub jobs and a fresh public browser verified 41 book assignments, author counts of 7/7/6/8, the Fick four-frame viewer and both prop diagrams.

During post-release WebGL checks, switching from the neutral pose to Hand near temple unexpectedly activated the direct-light fallback. A genuine worker build followed by a skinned-geometry refit reproduced the failure in the pinned BVH library. Its deserializer left the triangle lookup referencing an empty indirect index, although the worker had returned the correct table. The worker client now uses that returned table for refitting. A regression deforms the mesh after a real worker build and checks the updated intersections.

The lab can also save the displayed portrait as a PNG. Full setup and Without B exports were compared against contemporaneous canvas screenshots in Chromium for both software and WebGL via SwiftShader. All RGB pixels agreed on the tested 128 × 160 canvas, at full opacity. The filename distinguishes the displayed comparison from the complete setup that JSON export saves. Loading or replaced canvases suppress export until an image is drawable. Physical-device download dialogs remain unverified.

Both full neutral → Hand near temple → neutral round trips completed at 64 samples with the corrected WebGL renderer, one per rig. The source stayed at −45° and 0 EV. Reviewers saw a new outer-cheek shadow and a stable opposite cheek. The source comparison is in [the cross-rig image](images/webgl-hand-poses.webp). Two dark pinpoints seen in one earlier high-sample backdrop did not reproduce in two later 512-sample renders; their cause remains open.

Each book has a shareable `#reading/books/<id>` page with an edition note. Desktop and mobile checks covered all five titles, reload, an unknown book, filter reset and focus on return from a lesson. A separate Chromium sweep opened all 34 lessons at 390 px and 1280 px, decoded all 43 figure placements across the 19 illustrated lessons, and verified the observation field and quiz on every page. The sweep recorded no script errors or horizontal page overflow.

### Match the two sides of a high-key backdrop · Release 0.7.3

The new pair in Make a bright backdrop without losing shape compares Without D with Full setup from the same preset. Before adding the second wall light, the left and right wall patches beside the shoulders were about 160 and 195 on a 0–255 display scale. With D they were both about 204. The lit cheek stayed near 179. This demonstrates a local improvement in evenness without suggesting the full wall is uniformly white or predicting sensor clipping. The 400 × 500 pair totals 19,578 bytes. Virtual photographer checks covered D's −0.4 EV starting value, both comparison buttons, on-screen captions and a 390 px layout. The 0.7.2 code release passed both GitHub validation and Pages deployment jobs.

Next useful checks include testing the latest release on a physical WebGL2 device and touchscreen, reading the remaining indexed tutorials where accessible, and reviewing classic-shaping, narrow-beam and low-key exercises for distinct visual examples. Use paired images only when they isolate a visible teaching point. The near-temple study still benefits from extra GPU samples, especially on the shadow cheek.

### Recognize a Rembrandt triangle · Release 0.7.4

In an 18-frame study, the same gridded 65 cm key was tested at six angles and three heights on the straight-on reference model. At a height of 1.70 m and a floor distance of 1.12 m, moving the light from −45° to −57° closes the gap between the nose and cheek shadows. The two selected detail views show a lit triangle under the eye on the darker side. Learners can repeat the change with the direction control and use the shadow edges as the reference when trying another face.

On the published 0.7.3 site, the mobile reading-room check opened all 43 lesson links from all 41 assignments. Each return restored the correct assignment, focus and scroll position. Across all 34 lesson pages, the 390 px and 1280 px checks loaded 45 figure placements, found every quiz and observation field, and reported no page errors or horizontal overflow.

### Follow a book exercise through the lab · Release 0.7.5

The virtual novice and returning-learner reviews traced Hough and Tuck assignments through the lesson, lab and back. On 0.7.4, visiting the lab discarded the assignment and the lesson's return link disappeared on narrow screens. In the corrected journeys, the initiating Study link regained focus on its own book page and its vertical position was restored to within one pixel at 390 and 1280 px. The Fick reconstruction now opens and resets to its illustrated −60°, 1.40 m floor distance and 1.80 m centre height. Reviewers displaced the light, rebuilt the footprint at the wrong height, and reset to the exact reference.

The narrow-beam exercise opens with source C illuminating the wall beyond the shoulder. A virtual photographer compared matched views of the modeled 40° grid and 14° snoot. At the same threshold on the centre row, the wall patches measured 216 and 74 pixels wide, with the centre patch at about 86/255 in each. The two original 400 × 500 views illustrate beam coverage. Their pixel widths are specific to this composition. No manufacturer's beam angle or change in portrait shadow softness is inferred.

A second check of the two previously observed dark backdrop points used independent random seeds on Chromium WebGL2 through SwiftShader. The mean difference between the two flat-wall patches fell from 2.31 to 1.10 to 0.62 display levels at 32, 128 and 256 samples. Both floating buffers and exported images were checked. All six buffers were finite, and neither reported point reproduced. Their original cause is still unknown. Physical GPU and physical touch testing remain open.

The public 0.7.4 release passed validation and deployment and loaded all 34 lessons at 390 and 1280 px, with 47 figures across 21 illustrated lessons. Next check the distance between the mobile experiment instructions and the named controls, especially B only in the fill study, and the keyboard focus after switching comparisons.

The new Predict the combined flash reading exercise draws on Hough chapter 4, figure 4.4 (PDF pp. 198–199), and Fick printed pp. 13–14 (PDF pp. 14–15). At fixed ISO, meter position and dome orientation, separate f/8 and f/4 readings predict about f/9 together. Two f/8 contributions predict about f/11. The Soft loop lab rehearses source isolation. A flash meter or an unclipped linear RAW patch can verify the prediction in the actual room. The two new book entries bring the catalogue to 43 assignments, including the 13 earlier Grey readings.

### Reach the named lab control from the lesson brief · Release 0.7.6

In the public Hough fill exercise at 390 × 844, the guide told the learner to select B only on the first screen, but that button began 1,395 px down the page. The guide now links straight to that comparison. Five exercises offer a shortcut to their specific source and control: solo B in Hough's fill, Without D for the high-key wall, A's direction for both key reconstruction and classic shaping, and C's modifier for the beam study. The shortcut uses the source named in the experiment if the learner explored a different light. A disabled comparison falls back to Full setup without switching a flash on.

Comparison buttons now sit immediately beneath the portrait. In the 390 px virtual novice check, the shortcut was visible before scrolling. Activating it put the complete portrait and all three controls on screen, with focus on B only and the full setup still displayed. Pressing Enter selected B only and retained keyboard focus. Fick's control showed A at −60° and the beam study focused C's Grid selector. At 844 × 390 the guide action required a short initial scroll, then the portrait and buttons fit together. Phone and tablet checks also covered Studio placement, the Camera inspector, an intentionally disabled source, and a keyboard adjustment to the direction slider.

The public 0.7.5 release passed both GitHub jobs and all 215 automated tests. The 390 and 1280 px sweeps decoded 49 figure placements across 22 illustrated lessons, visited all 35 quizzes and observation fields, and recorded no page errors. The next comparison to evaluate on the actual model is how a low-key portrait can retain a visible facial highlight against a dark wall.

### Lift the chin and separate the wall · Release 0.7.7

Slight chin lift is the eleventh pose available on both MakeHuman models. The neck and head supply 4° and 6° of upward rotation while the shoulders and root stay fixed. Original matched pictures in the posing lesson show both models with the chin down, neutral and slightly raised. The visible chin-to-collar gap and underside of the nose change in both rows. The lab guide names the same landmarks. Each rig returned to its neutral geometry in the regression checks. A virtual photographer inspected hair and neck continuity. Both neutral → lift → neutral sequences reached 32/32 samples on Chromium through SwiftShader with fixed lighting and camera. There was no fallback. The jaw moved about 18 px relative to the fixed shoulders in these 256 × 320 views. Physical WebGL2 GPU timings and real sitter comparisons remain open.

The low-key lesson begins in Room & windows with only its gridded key on. The learner changes the subject-to-wall distance while holding the model, exposure and light fixed. In the 384 × 480 direct-light preview, the wall patch beside the shadow-side ear measured 2.1 → 40.9 → 2.1 on the 0–255 scale at 1.80 → 0.70 → 1.80 m. The lit cheek remained at 185.4. The restored PNG was identical to the starting frame. The two original 400 × 500 lesson images and the real lab control were checked by a virtual photographer at 390 and 1280 px. Bounced light in a real room can change the face.

The published 0.7.6 release passed its validation and deployment jobs. A fresh browser opened all 43 book assignments and followed all 45 lesson links. The five targeted control shortcuts preserved keyboard focus. The full 35-lesson desktop and mobile sweeps decoded every illustration. The next checks include whether a modifier-diameter comparison shows clearer penumbra at matched cheek exposure, and which existing physical-room lessons can benefit from diagrams without implying simulated card bounce or motion blur.
