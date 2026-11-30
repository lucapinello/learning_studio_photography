# Workshop quality plan

Build a useful learning experience around visible, controlled experiments. A more realistic picture is valuable only when the learner can explain which change produced it.

## Release checkpoint

The current upgrade replaces the primary ellipsoid mannequin with two rigged MakeHuman/MPFB characters. The female character has fuller proportions, fitted clothing and a long ponytail. Both bodies have one subdivision level, seven authored poses, a common eye-height anchor and optional hair. Assets and rebuild inputs are recorded in `ASSET_LICENSES.md` and the character manifest.

The GPU path tracer supports sampled area shadows and approximate room reflections. Browsers without suitable WebGL use the same posed meshes in a progressive software renderer with direct light. Neither path is a calibrated flash meter or a photographic skin model. Keep these distinctions clear in lessons and UI.

CPU and shader-mapping regressions cover near-skin hair traversal, fractional coverage, exposure relationships, area-source semantics, finite window energy, real GLB imports and pose restoration. The actual software portrait has been visually checked. The available review browser cannot create a WebGL context, so GPU image quality still needs validation on a supported device.

## Review journeys

1. A beginner opens **Meet one light**, predicts a shadow change, launches the lab, moves only A, returns to the lesson and resumes the same experiment. The experiment's **Look for / Change / Keep fixed** instructions should stay easy to find.
2. A learner selects the female character and a pose, then studies a hair accent. Model choice should remain predictable, and **full / without / solo** must explain what is compared. Saving and exporting should clearly describe whether they capture the whole setup or the displayed comparison.
3. A returning learner finds a tutorial, opens its lesson, returns to the filtered catalogue, saves an observation and restores a notebook. No observation or kit should disappear silently.
4. On a narrow screen, model and pose selection, exposure, light controls and the studio plan should be discoverable without horizontal page overflow. Keyboard focus and labels should work in every inspector panel.

## Priorities for subsequent passes

- Validate the GPU portrait on a browser with actual WebGL support. Check all-off darkness, one-light shadows, softbox size, continuous-light shutter behavior, hair edges, all poses and repeated navigation. Do not present shader unit tests as GPU visual evidence.
- Investigate remaining neck/shoulder faceting in the software preview. One body subdivision level is already applied. Large ray offsets or hidden fill are not acceptable substitutes for understanding geometry, normals and visibility.
- Test the redesigned panel layout with concrete beginner tasks. Prefer fewer context switches and clearer experiment instructions over extra visual decoration.
- Improve progressive lessons so adding fill, an accent or a background source can preserve a learner's chosen baseline when appropriate. Distinguish this from loading a controlled reference recipe.
- Preserve reading-room filters when returning from a lesson, and make exported setups easy to restore.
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
