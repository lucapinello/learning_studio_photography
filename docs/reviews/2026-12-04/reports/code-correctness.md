> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Correctness engineer** (bugs, data integrity, security). Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. Screenshots and scripts named below were working files of the review session and are not included in this folder.

# Correctness review: bugs, data integrity and security

_The full report for this reviewer contains reproduction detail for one security finding (BUG-02). Because this repository is public, the full report went to the owner directly and this page is assembled from the structured findings, with that one finding described in general terms._

## Verdict

Careful code for a hand-maintained project with no build step: text is escaped consistently, the kit model is strictly normalised and the renderer cleans up after itself. The weak spot is everything that enters through a saved or imported setup. One path silently replaces the kit and the rendering preference (BUG-01), the same path is not fully sanitised (BUG-02, detail withheld here), merged notes grow on every export and import round trip (BUG-03), and setups that pass import validation can still crash the lab (BUG-09). A single `normalizeScene()` step at every entry point resolves most of this group.

## What is already excellent

- Text escaping is consistent: 16 text fields carrying markup (notes, setup names, file names, kit and modifier names, light names and roles) stayed inert on 12 screens
- normalizeKit() is a strict single gate (id regex, bounded strings, integer sizes, rebuilt assignments); prototype keys cannot get through
- Renderer lifecycle is clean: 15 lab visits created 15 WebGL contexts and 15 workers, all released, with DOM nodes and listeners back to baseline; 30 rapid route flips plus 8 engine switches gave zero errors
- Degradation chain GPU to software to mannequin really works: forced WebGL context loss, failed GPU module, failed worker and failed vendor bundle all ended in a usable picture, and Retry GPU preview recovered in about 12 s
- Notebook import is atomic and conservative: never truncates, rejects whole files on violation, caps sizes, keeps the local kit; cross tab reconciliation replays edits and handles duplicate setups
- Math layer is numerically hardened (EV clamp, distance floor, room and window clamps): 44 of 49 hostile but accepted setups rendered with no hang and no NaN
- Zero third party requests, 318 links all https with rel noopener, no eval or Function, so a strict Content Security Policy works unchanged (verified with zero violations)
- Dependency injected seams and field-photo-view.js (magic number sniffing, blob URLs, textContent, AbortController cleanup) are exemplary and make the code testable

## Findings

### BUG-01 · Opening a saved or imported setup silently replaces your kit and your rendering preference

- **Kind / severity / effort / confidence:** defect / critical / S / high
- **Where:** #journal > Saved setups > Open in lab. dist/app.js:636-653 (kit replaced and persisted at 648-651, render preference at 646-647). Import notice at dist/app.js:791.
- **Evidence:** Confirmed on LOCAL and LIVE (scripts/21-kit-overwrite.cjs, scripts/22-kit-overwrite-own.cjs). Case 1: I saved my own kit (first light renamed "My Godox AD300Pro II (serial 1234)", a note, softbox "Octa 90" 90 cm, Use my kit on) and chose Fast preview. I imported a setup file exported from the default lab. The import report said "Lighting setup added to Saved setups. Your current setup and kit were kept." I clicked Open in lab. localStorage kit afterwards: useCustom false, first light "Godox AD300Pro II", no modifiers; the Your kit page shows the example kit with Use my kit unchecked; stored render preference changed from preset fast to preset high (128 samples, 5 bounces, scale 1). No dialog, no toast, no undo. Case 2 (own data only): save a setup with the example kit, later build a 5 light custom kit with notes, then open the older setup: stored kit goes back to 4 example lights with useCustom false. Code: `if (setup.kit) { saved.kit = normalizeKit(setup.kit); persist(); }` and `if (scene.render) renderSettings = normalizeRenderSettings(scene.render); persistPreview();`. README.md:137 says opening a setup "restores those assignments", and docs/QUALITY_PLAN.md:17 sets the bar "No observation or kit should disappear silently."
- **Recommendation:** Never write a setup's kit into saved.kit. Keep it as a session-only kit that kitScene() uses while that setup is open, and show one line in the lab guide: "Shown with the kit saved in this setup. Your kit is unchanged." Offer an explicit button "Use this kit as mine" that stores the previous kit for one-click undo (the same pattern as Undo removal). Do the same for rendering: apply scene.render to the open session at most and do not call persistPreview() from openSavedSetup. Add a regression test: open a setup whose kit differs, assert stored kit and stored preview are byte-identical before and after.
- **Checkable claim:** On the live site, after saving a custom kit, importing an exported lighting-setup.json and clicking Open in lab changes localStorage["learning-studio-photography-v1"].kit to the kit inside the file (useCustom false, example names) with no confirmation.

### BUG-02 · Security: imported setup files are not fully sanitised (detail sent to the owner privately)

- **Kind / severity / effort / confidence:** defect / high / S / high
- **Where:** Setup import and saved-setup path (dist/app.js and the modules that read a stored scene)
- **Evidence:** Reproduced on a local copy and on the live site. Reproduction detail is withheld from this public copy until a fix ships; the owner has the full write-up.
- **Recommendation:** Pass every scene through one normalizeScene() step at every entry point (import, saved setup, stored preview), escape values wherever they are written into markup, and add a Content Security Policy (see BUG-19).
- **Checkable claim:** Withheld in the public copy.

### BUG-03 · Syncing two devices by export and import makes a differing note grow about 2.6 times per round trip

- **Kind / severity / effort / confidence:** defect / high / M / high
- **Where:** Field notes > Import notebook / setup. dist/notebook-merge.js:66-74 (mergeObservation).
- **Evidence:** The app tells learners to "export a backup to carry them to another device", so desk plus studio phone is the expected workflow. When the two devices hold different text for one lesson, each import appends the other side inside "--- Imported observation from notebook ---" markers, and the appended block already contains a copy of the local text. Measured through the real UI on LIVE with two clean browsers and no editing after the first save (scripts/30-live-confirm.cjs, claim note-pingpong): note length [device A, device B] = [47, 58], then [183, 319], [580, 977], [1635, 2690] after three round trips. In Node against the real module (scripts/03-merge-node.mjs): after 7 round trips 80,319 and 130,007 characters with 986 marker blocks, and round 8 is refused with "Combining an observation would exceed the note limit. Nothing was imported". The existing test at tests/notebook-merge.test.mjs:22 only re-imports into the same side, so it cannot see this.
- **Recommendation:** Treat a note as an ordered set of segments. Split both texts on the marker lines, drop segments whose exact text the local note already contains, and append only the new ones. Then A plus [B] and B plus [A] are equal as sets and further syncs change nothing. Add the two device ping-pong as a test. Longer term store notes as {text, updatedAt} so the newer edit can simply win and markers are only needed for true conflicts.
- **Checkable claim:** Starting from two browsers that hold different text for the same lesson note, three export and import round trips through Field notes grow that note from under 60 characters to more than 1,600 characters on each device without further editing.

### BUG-04 · Typing a room dimension applies every keystroke, so an interim digit permanently moves the camera and lights

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** #lab > Room & windows > Room dimensions. dist/studio-controls.js:126-146 (edit commits number fields on every input event), 24-45 (resizeStudioRoom clamps camera, lights, windows).
- **Evidence:** Confirmed on LOCAL and LIVE. Default lab scene, Room depth field, select all, type 3.6: after the keystroke "3" the room is 3.0 m deep and the camera is clamped; the final state is camera at 0.00, -1.10 (85 mm, explicit position, top of the head cropped), light B moved from depth -1.20 to -1.10, toast "Room resized. Adjusted camera, lights to fit." Setting the same field to 3.6 in a single step gives camera -1.65 at 83 mm with normal head and shoulders framing and no light moved (scripts/10-depth-typing.cjs, two screenshots). Second case: light A at x 2.30, type width 4.8: A ends at x 1.90 although a 4.8 m room allows 2.30 (scripts/09-room-typing.cjs). Any depth from 3.1 to 3.9 m, a typical home studio, triggers it with the stock camera. Third case, LOCAL and LIVE: in the butterfly lesson studio (#lab/butterfly-lighting) typing a ceiling of 2.6 lowers the key from 2.05 m to 1.90 m although a 2.6 m ceiling allows 2.50 (scripts/34-butterfly-ceiling.cjs), which changes the one variable that lesson is about. The comment at line 144 says "Preserve partial typed values until change/blur", which is the intent the handler does not meet.
- **Recommendation:** For number fields do not call resizeStudioRoom on input events. Commit on change, blur or Enter only. If live preview while typing is wanted, keep a snapshot of the scene taken when the field received focus and derive every preview from that snapshot, so the final value is applied to the original positions. Add a test that types 3.6 key by key and expects the same scene as a direct set.
- **Checkable claim:** On the default lab scene, selecting the Room depth field and typing 3.6 leaves the camera 1.10 m in front of the sitter, while setting the field to 3.6 in one step leaves it at 1.65 m.

### BUG-05 · Back and Forward always land at the top of the page, so you lose your place in the 53 lesson library

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** #learn, #lesson/&lt;id>. dist/app.js:937-966 (navigate re-renders the page and ends with window.scrollTo({top:0})).
- **Evidence:** LOCAL and LIVE (scripts/23-back-scroll.cjs): scroll the library to the High key card (scrollY 4761), open it, press Back: #learn is shown with scrollY 0. Scroll a lesson to 2500, go to Your kit, press Back: the lesson is at scrollY 0. Every route change rebuilds main.innerHTML, so the browser cannot restore the position itself. The reading room already has its own restore code (reading-room.js restoreStudy), so the need is known, but the most used list has none.
- **Recommendation:** Before each navigation store scrollY for the entry being left (history.replaceState({...history.state, y}) works with the existing state markers). After rendering, if the navigation is a history traversal, restore y instead of scrolling to the top. Keep scroll to top for new navigations and keep the existing focus handling.
- **Checkable claim:** On the live site, scrolling the lesson library to the High key card, opening the lesson and pressing Back returns to #learn with window.scrollY equal to 0.

### BUG-06 · Only one experiment is kept in memory: Back then Forward replaces a free lab experiment with a lesson reference

- **Kind / severity / effort / confidence:** defect / medium / M / high
- **Where:** dist/app.js:65-69 (visitStudio), 535-537 (openLab), 549-559 (preparePreset).
- **Evidence:** LOCAL and LIVE (scripts/08-routing-state.cjs R2, scripts/30-live-confirm.cjs history-loss). In a tab opened at #lab/first-observation choose another recipe (the URL becomes #lab, title "Light lab"), set light A to +1.5 EV and direction -120. Press Back: the lesson 01 reference is loaded. Press Forward: the URL is #lab again but it now shows "Studio 01 · Meet one light" with A at 0 EV. The edited free recipe is gone and the same URL shows different content than before. The round trip lesson to lab to lesson to Resume, with Back and Forward, works correctly (R1), so release 0.7.49 fixed the common case and left this one.
- **Recommendation:** Keep experiments in a Map keyed by "free" or the lesson id, each holding {scene, selected, experimentStart, currentPreset}. When a route switches experiment, store the outgoing one and restore the incoming one if it exists. This is also the natural place to add session autosave (BUG-24).
- **Checkable claim:** In a tab opened at #lab/first-observation, choosing another recipe, setting light A to +1.5 EV, pressing Back and then Forward shows #lab titled "Studio 01 · Meet one light" with light A at 0 EV.

### BUG-07 · When browser storage fails, Mark lesson complete, Save kit and Import still report success

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** dist/app.js:864 (complete ignores persist() and then toasts success), 575-590 (kit onChange ignores persist()), 791 and 794 (import), 648-651 (open setup).
- **Evidence:** Simulated a full quota (setItem throws QuotaExceededError) and blocked storage (localStorage getter throws SecurityError), scripts/05-storage-failure.cjs, and confirmed the first case on LIVE. Typing a note and Save observation correctly warn: "Browser storage is unavailable. Export your notes to keep them." But Mark lesson complete shows the toast "Lesson completed. Keep experimenting." and the button "Completed ✓", and Save kit shows "Your kit is active. Open a lesson or the light lab." After a reload the lesson is not complete and the kit is the old one. The warning toast is written and replaced in the same tick, so the learner never sees it.
- **Recommendation:** Make every caller use the boolean that persist() already returns. On failure keep a persistent banner (not a 2.6 s toast): "Not saved in this browser. Storage is full or blocked. Export notebook". Distinguish QuotaExceededError (suggest removing saved setups) from SecurityError (private mode or blocked storage). Do not print success text after a failed save.
- **Checkable claim:** With localStorage.setItem throwing QuotaExceededError, clicking Mark lesson complete shows the toast "Lesson completed. Keep experimenting." and after a reload the lesson is not marked complete.

### BUG-08 · One malformed saved setup in storage stops Field notes from rendering and locks you out of Export notebook

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** dist/app.js:35-42 (readNotebook checks only container types), 627-635 (savedSetupCard), 654 (journalPage builds one template string), 44-45 (startup).
- **Evidence:** LOCAL and LIVE (scripts/04-storage-robustness.cjs, scripts/30-live-confirm.cjs journal-crash). With the notebook key holding {"completed":[],"notes":{...},"setups":[{"name":"old entry","date":"x"}]} the route #journal throws "TypeError: Cannot read properties of undefined (reading 'lights')". The navigation bar highlights Field notes but the previous page stays on screen, and the Export notebook, Import and Remove setup buttons do not exist, so the notebook cannot be backed up or repaired without developer tools. The same happens with setups:[null]. Related: unparseable JSON under the key is silently replaced by an empty notebook on the first save, with no copy kept; an array value such as [1,2] leaves junk keys "0" and "1" in the notebook forever.
- **Recommendation:** Validate on read with the same checks used on import: keep valid setups, move rejects to a quarantine key and say so in Field notes. Coerce notes to strings. Render each saved setup card inside try/catch. Render the Export button before the lists so it survives a rendering error. Before discarding unparseable storage, copy the raw string to a dated backup key.
- **Checkable claim:** If localStorage["learning-studio-photography-v1"] contains a setups entry without a scene, opening #journal on the live site throws a TypeError and no Export notebook button is rendered.

### BUG-09 · Setups that pass import validation can still crash the lab for the rest of the session

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** dist/notebook-merge.js:19-25 (validScene); crash sites dist/app.js:344 (hairTone[0].toUpperCase()), dist/studio-plan.js:53 (aimFrame target.map), dist/mesh-cpu-renderer.js:138.
- **Evidence:** Fuzz of 49 setups that the real import accepts, each opened in the lab (scripts/16-fuzz-import.cjs). 44 are tolerated, including x = 1e300, ev = 1e308, size = 1e9, iso = 1e300, 400 windows and a room of 1e9 metres: no hang and no NaN text, because the math modules clamp. Two classes break the lab. (a) subject.hairTone that is a number or an empty string: TypeError at app.js:344; the URL becomes #lab but the Field notes page stays on screen, no portrait exists, and the lab still fails on the next visit in the same tab because the broken scene stays in memory (confirmed on LIVE). (b) light.target that is not an array (5, "abc", {}): "TypeError: target.map is not a function"; the lab is half built, the Camera and Room panels are empty and the status stays "Loading detailed portrait…".
- **Recommendation:** The normalizeScene() step from BUG-02 fixes both. In addition wrap labPage() so that a rendering error restores the previous good scene and shows "This setup could not be opened" instead of leaving a dead route.
- **Checkable claim:** A setup JSON identical to an exported one except that scene.subject.hairTone is the number 5 is accepted by Import, and Open in lab then changes the URL to #lab while the Field notes heading stays on screen and no #portrait canvas exists.

### BUG-10 · The app can export notebooks that its own import refuses

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** dist/notebook-merge.js:45-52 (checkedSetup: name 1 to 100 characters) versus 60-64 (readStandaloneSetup: any string); dist/app.js:780 (export is pretty printed) versus 785 (file size limit 2,000,000 bytes); lesson note textarea has no length limit while import caps a note at 200,000 characters.
- **Evidence:** Three asymmetries. (a) LIVE: I imported a valid exported setup whose file name has 117 characters ("Setup imported. Open it from Saved setups."), exported the notebook, and imported that notebook in a clean browser: "The notebook contains an invalid saved setup. Nothing was imported." An empty or blank name, for example from a file called ".json", behaves the same way (checked in Node against the real module, scripts/03-merge-node.mjs). tests/notebook-merge.test.mjs:185-190 asserts that a 101 character name is preserved, so the test suite locks the inconsistency in. (b) LOCAL: with 400 saved setups in the app's own shape the stored notebook is 1,127,275 characters, Export notebook writes 2,078,992 bytes, and import answers "File is too large." (scripts/29-export-too-big.cjs). Each saved setup carries a full kit copy (38 percent of a default setup) and recipe prose (18 percent). (c) Node: a note of 200,001 characters is refused on import ("An imported observation exceeds the note limit") but nothing stops it being typed. In every case the learner finds out only when restoring on another device.
- **Recommendation:** Use one validator for both import paths and make the standalone path repair instead of preserve: trim the name, fall back to "Imported setup", cut at 100 characters. Apply the size limit to the parsed compact JSON (mergeNotebook already does) or raise the file check to cover indentation. Enforce the note limit while typing, with a counter near the limit. Add a property test: any notebook the app can hold must export and import into an empty notebook without error.
- **Checkable claim:** Importing a valid exported setup whose file name is longer than 100 characters succeeds, and the notebook then exported from that browser is rejected in a clean browser with "The notebook contains an invalid saved setup. Nothing was imported."

### BUG-11 · If any one of the 44 startup modules fails to load, the page is blank with no message

- **Kind / severity / effort / confidence:** defect / medium / S / high
- **Where:** dist/index.html:27 (&lt;main id="main">&lt;/main>) and :30 (module script without error handling); dist/app.js:1-22 (static imports).
- **Evidence:** The eager graph behind app.js is 44 JavaScript requests, 578 KB, four levels deep (scripts/13-import-graph.mjs). I answered a single one (kit-ui.js, then course.js) with HTTP 503 in my own browser on LOCAL and LIVE: &lt;main> stays empty, the page shows only the header and footer, there is no text, no retry and no console message a learner could act on (shots/static-import-fails-kit-ui.png). The same empty page appears with JavaScript disabled (no noscript) and would appear in a browser too old for the syntax used. The lazily loaded reading room handles the identical failure well ("The reading map could not load." plus a reload button), so the pattern exists but not for the entry point.
- **Recommendation:** Put a loading line inside &lt;main> in index.html and a &lt;noscript> sentence. Add onerror on the module script tag (it fires when any static import fails) and a small inline timer: if main is still empty after about 8 seconds show "The workshop could not load. Check your connection and reload" with a Reload button. Consider bundling the eager graph with the esbuild that is already a devDependency, which turns 44 points of failure into one.
- **Checkable claim:** When the request for kit-ui.js returns HTTP 503 while the live site loads, the &lt;main> element stays empty and no error or retry message is shown.

### BUG-12 · Stalled downloads never time out, and a failed model download gives no reason and no retry

- **Kind / severity / effort / confidence:** defect / medium / M / high
- **Where:** dist/portrait-renderer.js:96-113 (initialize awaits the module with no timeout), dist/character-source.js:25-44 (fetch without abort or progress), dist/app.js:655-677 (readingPage), 755-770 (printHandout awaits image.decode() of every image).
- **Evidence:** LOCAL and LIVE with the model requests left unanswered: after 30 s (45 s on LOCAL) the lab still shows the "Preparing your portrait" overlay and "Software · Loading detailed model…", with no progress figure although the default model is 5.2 MB gzip, and no fallback. A stalled renderer module gives "Loading software portrait…" forever. When the model answers 404 the fallback chain works and draws the simplified mannequin, but the only text is "Compatibility preview · simplified mannequin": the reason line and the retry button stay hidden, and after the network recovers moving a slider keeps the mannequin. Only leaving the lab and coming back reloads the model (scripts/11-load-failures.cjs). Stalled reading data shows "Loading the reading map…" for 20 s and more. With one lesson image stalled, Print this lesson stays "Preparing lesson for print…" and disabled (scripts/31), and the page load event never fires because the hidden print copy loads every image eagerly.
- **Recommendation:** Give fetchCharacterBuffer an AbortController, byte progress in the overlay ("3.1 of 5.2 MB") and a no-progress timeout of about 20 s. On timeout or failure draw the mannequin and say why next to the status line, with a Retry button outside the collapsed Advanced rendering section. Race the print image wait and the reading import against a timeout and offer "Print without waiting" or "Try again".
- **Checkable claim:** With both .glb model requests never answered, the live lab still shows the "Preparing your portrait" overlay and the status "Software · Loading detailed model…" after 30 seconds and offers no fallback.

### BUG-16 · The kit editor discards an unsaved draft on navigation without warning

- **Kind / severity / effort / confidence:** improvement / medium / S / high
- **Where:** #equipment. dist/kit-ui.js:49-58 (draft lives in the mounted editor), 141-142 (destroy drops it); dist/app.js:946 (navigate destroys the editor).
- **Evidence:** LIVE: type a note for a light (status line: "Unsaved changes. Select Save kit to apply them."), click Learn in the header, return to Your kit: the note is gone and no dialog appeared (scripts/30-live-confirm.cjs kit-draft). Notes are up to 1,200 characters per light and an inventory holds 24 lights, so a single stray click can cost real typing. Lesson notes autosave, so the two editors behave differently.
- **Recommendation:** Either autosave the kit like notes (simplest and consistent), or keep the dirty draft in memory across navigation and restore it with a line "You have unsaved kit changes" plus Save and Discard. Add a beforeunload guard while the draft is dirty.

### BUG-19 · No Content Security Policy: a tested meta policy runs the whole app with zero violations and blocks the imported payload

- **Kind / severity / effort / confidence:** improvement / medium / S / high
- **Where:** dist/index.html (no CSP meta tag). The live document is served with cache-control: max-age=600 and no security headers that the page could rely on.
- **Evidence:** I injected this policy into index.html in my own browser on LOCAL (scripts/18-csp-trial.cjs, scripts/19-csp-export.cjs): default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'. Result: zero securitypolicyviolation events across home, a lesson, reading room, kit, field notes, about, the lab with the software renderer and with the GPU path tracer, the 3D plan, kept frames, notebook, kit and setup export, Save portrait PNG and the field photo viewer. The BUG-02 payload did not run under it (violation: script-src-attr, source app.js line 362). The injected image element is still inserted (the screenshot shows a broken image icon in the Hair and tone summary), so the policy complements the escaping fix and does not replace it. A LIVE tour made 100 requests, all to the site's own host, so nothing external needs allowing. No eval or Function constructor exists in dist or the vendor bundle.
- **Recommendation:** Add the policy as a &lt;meta http-equiv="Content-Security-Policy"> in dist/index.html. Keep 'unsafe-inline' for styles because the templates use style attributes. A meta policy cannot set frame-ancestors, which is acceptable for a site without accounts. Add one browser test that fails on any securitypolicyviolation event.

### BUG-23 · app.js (95 KB: router, every HTML sink, lab state) has no automated test, and CI never opens a browser

- **Kind / severity / effort / confidence:** improvement / medium / M / high
- **Where:** .github/workflows/pages.yml (node --check and node --test only); tests/ (53 files, none loads dist/app.js); package.json devDependencies (esbuild only).
- **Evidence:** All 346 tests pass and the syntax check passes while the 18 browser level defects in this report reproduce on the live site. They sit in app.js or in DOM event glue (for example the edit handler in studio-controls.js) that pure module tests cannot reach. Two cheap structural guards are also missing: nothing fails if one file is imported under two different ?v= URLs, which would silently create two module instances with separate state (my scan finds 0 today, scripts/13-import-graph.mjs), and nothing checks that lesson reference scenes fit their room (BUG-13).
- **Recommendation:** Add one Playwright job in the existing workflow: chromium only, software engine, a static server on dist. About ten journeys cover this report: payload and fuzz import, open setup keeps the kit, typed room depth equals direct set, Back restores scroll, storage failure messaging, two device note merge, lab visit leak counters, CSP violations. Add two Node tests: one URL per module and reference scenes inside the room. The scripts in my output folder were written so they can be lifted with little change.

### BUG-24 · Autosave the current experiment per lesson so reload, Back and Forward resume it

- **Kind / severity / effort / confidence:** idea / medium / M / high
- **Where:** Lab state in module variables, dist/app.js:54-75 (scene, selected, experimentStart, currentPreset).
- **Evidence:** A free lab edit survives in-tab navigation but a reload returns the first recipe at 0 EV (scripts/08-routing-state.cjs R3: -4.5 EV before, 0 after). README.md:13 documents "A reload starts the reference again", and the lab tells learners "Resume lasts in this tab". On a phone in a studio, a tab that is discarded in the background is a reload, so the experiment a learner is physically copying can vanish between two exposures. BUG-06 is the same single slot limitation seen through history navigation.
- **Recommendation:** Mirror {scene, selected, experimentStart, presetId} to sessionStorage (or localStorage with a timestamp) on each draw, debounced, keyed by lesson id or "free". On load restore it and show a small chip "Resumed your last experiment · Start fresh". Validate it with the same normalizeScene() as imports.

### BUG-25 · One normalizeScene() choke point, then shareable setup links instead of files

- **Kind / severity / effort / confidence:** idea / medium / L / medium
- **Where:** Scene handling across dist/notebook-merge.js, dist/app.js (openSavedSetup, readNotebook, setupSnapshot) and the renderers.
- **Evidence:** Scene data enters the app from five places (presets, import of a setup, import of a notebook, localStorage, and in future a link) and each trusts a different subset of fields. Kit data shows the alternative: normalizeKit() is a single strict gate and I could not get a single kit field to misbehave: 16 text fields carrying markup stayed inert on 12 screens (scripts/27-escaped-sinks.cjs). A default exported setup is 2.8 KB of JSON, of which 56 percent is kit copy and recipe prose; the lighting itself would compress into a URL comfortably.
- **Recommendation:** Write normalizeScene(input) that returns a whitelisted, typed, clamped scene with a version number, and route every entry and exit through it (this closes BUG-02 and BUG-09 and gives a home for future migrations). Then add "Copy link to this setup": the normalized scene, compressed with CompressionStream and base64url encoded in the hash. On a static site that makes sharing one click, avoids file imports for the common case, and never touches the recipient's kit.

### BUG-13 · Lesson 17 reference scene puts light C 10 cm behind the back wall

- **Kind / severity / effort / confidence:** defect / low / S / high
- **Where:** #lab/place-cast-shadow. dist/course.js:799-803 (createReferenceScene applies labRoom without clamping the lights).
- **Evidence:** My scan of all 16 presets and 53 lesson reference scenes against every control range (scripts/07-scan-reference-scenes.mjs) found exactly one value the lab cannot represent. Lesson 17 sets the wall 0.70 m behind the sitter, but light C stays at depth 0.80 and still aims at [0, 1.8, 1.25], the old wall. On LIVE the plan draws C on the far side of the REAR / BACKDROP line, the floor distance slider sits at its maximum 0.75 while the readout says "1.00 m", and Aim at shows Face. C starts off, so the lesson works, but "All 4 flashes on" turns on a light that is outside the room.
- **Recommendation:** After applying labRoom in createReferenceScene, clamp lights and aim points the way addProgressiveLessonSource and resizeStudioRoom already do. Add the scan as a Node test so every future lesson scene must fit its room and its control ranges.
- **Checkable claim:** In the live lab at #lab/place-cast-shadow the plan description lists "C: x 0.60, depth 0.80" while the Subject to back wall field reads 0.7.

### BUG-14 · Floating point artifacts in slider limits, and sliders that disagree with their readouts

- **Kind / severity / effort / confidence:** defect / low / S / high
- **Where:** dist/app.js:314 (height max is room.height-.1), dist/studio-controls.js:8 (bounds), 68 (numeric writes raw min, max, value), 86-88 (step 0.05 for values shown with two decimals).
- **Evidence:** LIVE and LOCAL DOM (scripts/20-slider-readout.cjs). Light height, camera height, look-at height and window height sliders have max="2.6999999999999997"; window position has min="-1.7499999999999998" and value "2e-16". The light height slider cannot reach 2.70 (asked for 2.7, got 2.69) although dragging the height handle in the 3D view can. Look at height: slider value 1.1, readout "1.12 m", on every default lab; 0.9 against 0.89 in body framing; camera distance 0.95 against "0.96 m" in detail framing and 2.1 against "2.08 m" in body framing. The first ArrowRight on Look at height therefore moves 1.12 to 1.15. With a 4.1 m deep room the Subject to back wall field at its own maximum is invalid: value 3.5, max 3.4999999999999996, validation message "Value must be less than or equal to 3.5."
- **Recommendation:** Round limits once where they are computed (Math.round(v * 100) / 100 in bounds() and windowLimits()), write attributes through one formatter, and give each range a step that matches its readout (0.01 for look-at height and camera distance, the same fix QUALITY_PLAN line 99 records for the light distance slider).
- **Checkable claim:** On the live default lab the max attribute of #ctl-height is "2.6999999999999997" and the Look at height slider has value "1.1" while its readout says "1.12 m".

### BUG-15 · Two light controls can show something the scene does not use

- **Kind / severity / effort / confidence:** defect / low / S / high
- **Where:** dist/app.js:304 (targetValue derives the Aim at option from coordinates), 923 (aim sliders do not refresh it), 925 (out of range softbox diameter returns silently).
- **Evidence:** LIVE (scripts/30-live-confirm.cjs aim-select, scripts/33-live-extra.cjs). (a) Move Aim height to 1.40: the Aim at select still reads Face. Toggle the unrelated Fabric grid checkbox: the select jumps to Hair / crown. (b) With Use my kit on, type 5 in Softbox diameter and leave the field: the field keeps showing 5, the scene keeps 0.65 (exported setup confirms), the fit line says "Softbox · 65 cm", and no message explains the 0.1 to 2.4 range.
- **Recommendation:** Update the Aim at select in the aim slider handler and add a "Custom aim" option for positions that match no preset. For the diameter field restore the accepted value on change or blur and show the allowed range, as the room fields in studio-controls.js already do.
- **Checkable claim:** After moving the Aim height slider to 1.40 in the live lab the Aim at select still reads Face, and it changes to Hair / crown only when another control such as Fabric grid is toggled.

### BUG-17 · Two tabs: simultaneous edits to one note, and a stale kit editor, resolve by silent last writer wins

- **Kind / severity / effort / confidence:** defect / low / M / high
- **Where:** dist/notebook-merge.js:162-195 (reconcileTabs), dist/app.js:111-123 (syncNotebook), 133-137 (the storage listener re-renders only #journal).
- **Evidence:** The cross tab design is good: a note typed in tab A appears in an idle tab B, a setup saved in A and a note saved in B both survive, and a removal in A updates Field notes in B (scripts/06-two-tabs.cjs). Two gaps remain, both confirmed on LIVE. (a) The same lesson note edited in both tabs within the same second: both tabs end up showing "A: first tab text" and the text typed in B is gone, replaced under the cursor. (b) Your kit open in both tabs: A renames a light and saves; B's editor still shows the old name, and when B saves a note its whole stale draft overwrites A's rename (stored name back to "Godox AD300Pro II").
- **Recommendation:** In syncNotebook, when a note changed on both sides since the common base, keep both using the same marker format the import uses, and never replace the content of a textarea that has focus. On storage events call kitEditor.redraw() when the editor is clean, or show "The kit changed in another tab. Reload it" when it is dirty.
- **Checkable claim:** With the same lesson open in two tabs of the live site, typing different text into the note in each tab within one second leaves both tabs showing only one of the two texts.

### BUG-18 · The last 300 ms of typing in a note is lost on reload or tab close

- **Kind / severity / effort / confidence:** defect / low / S / high
- **Where:** dist/app.js:935 (300 ms debounce before persist), 946 (the only flush is inside navigate).
- **Evidence:** LIVE: fill the note with "saved sentence. ", wait, type "LAST" and reload at once: the note reads "saved sentence. " after the reload (scripts/30-live-confirm.cjs debounce). On a phone the same happens when the browser is sent to the background right after typing, because timers stop.
- **Recommendation:** Flush on pagehide and on visibilitychange when the document becomes hidden: clearTimeout(noteTimer), copy the textarea into saved.notes, persist().
- **Checkable claim:** Typing "LAST" into a lesson note on the live site and reloading within 300 ms leaves the note without "LAST" after the reload.

### BUG-20 · Export setup includes your whole kit inventory and notes without saying so

- **Kind / severity / effort / confidence:** improvement / low / S / high
- **Where:** #lab > Export setup. dist/app.js:95-101 (setupSnapshot adds kit: clone(saved.kit)), 888.
- **Evidence:** LIVE: the exported lighting-setup.json has the keys format, version, presetId, scene, kit. The kit holds every inventory light with its notes (in the default export light D carries "Working firing arrangement confirmed by the owner."), 1,083 of 2,824 bytes. A setup file is the thing learners are most likely to post or send to someone, while the About page only says the kit "travels with notebook or kit exports". docs/QUALITY_PLAN.md:16 asks that saving and exporting describe what they capture. Together with BUG-01 the embedded kit is also what overwrites the recipient's kit.
- **Recommendation:** Export only what the scene needs to be readable: the display names of the four assigned lights and the two softbox sizes, no notes and no unassigned inventory. If the full kit is wanted, add a checkbox "Include my kit names and notes" that is off by default, and state the content under the button.

### BUG-21 · Import errors show raw JavaScript engine messages

- **Kind / severity / effort / confidence:** defect / low / S / high
- **Where:** Field notes > Import notebook / setup. dist/app.js:782-796 (catch at 795 shows error.message).
- **Evidence:** LIVE toasts for wrong files: a text file gives "Unexpected token 'h', "hello there" is not valid JSON"; a file containing null gives "Cannot read properties of null (reading 'format')"; an empty file gives "Unexpected end of JSON input"; a kit file exported from Your kit gives "This is not a supported notebook or setup." with no hint that kits are imported on the kit page. After a failed import the file input keeps its selection, so choosing the corrected file with the same name may not fire a change event until the page is re-rendered (argued from the code at 782-796; a browser file dialog cannot be driven headless).
- **Recommendation:** Parse inside its own try/catch and say "This file is not valid JSON. Choose a notebook or setup exported from this site." Check that the parsed value is an object before reading data.format. Recognise the kit format and either import it or say where to import it. Reset the file input value in a finally block.
- **Checkable claim:** Importing a text file containing "hello there" in Field notes on the live site shows a toast that begins with "Unexpected token".

### BUG-22 · Renderer recovery has no final failure state: a latent unbounded retry loop and a promise that never settles

- **Kind / severity / effort / confidence:** defect / low / S / medium
- **Where:** dist/portrait-renderer.js:114-126 (recover maps a failed "basic" mode to "basic" again), 127-151 (draw retries after recover); dist/simulator.js:123-154 (errors inside the frame callback neither resolve nor reject).
- **Evidence:** Using the module's own injection points in Node (scripts/32-recover-loop.mjs): with loadGpu and loadCpu rejecting and renderCompatibility rejecting, one renderPortrait call invoked the compatibility renderer 5,000 times in 119 ms before my script stopped it. The loop runs on microtasks, so in a browser it would freeze the tab. It is not reachable today only because the shipped simulator throws inside requestAnimationFrame and setTimeout callbacks, which means its promise stays pending forever instead: the status reads "Compatibility preview · simplified mannequin" over an empty canvas with an uncaught error in the console. Medium confidence because I could not produce either end state in the shipped app without the BUG-09 inputs.
- **Recommendation:** In recover(), if the failed mode is "basic", set a terminal "failed" mode, show "The preview could not be drawn" with a reload hint, and return. In simulator.renderPortrait wrap the scheduled work in try/catch and reject the promise.
- **Checkable claim:** Calling createPortraitRenderer with loaders that reject and a renderCompatibility function that rejects makes a single renderPortrait call invoke renderCompatibility thousands of times without yielding to the event loop.

