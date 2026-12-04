> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Software architect** (structure, CI, maintainability, licensing). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 8 screenshots this report cites are in [`../evidence/code-architecture/`](../evidence/code-architecture/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included, except the three prototypes in [`../extras/`](../extras/).

# Code architecture review: Learning Studio Photography

Finding prefix: ARCH. Machine-readable findings: [`../all-findings.json`](../all-findings.json) (24 findings).

## 1. Who I am and what I did

In this role I am a staff frontend engineer and long-time open source maintainer who has rescued several fast-growing vanilla JavaScript projects. I value boring, legible, testable code, and I judged every recommendation against this project's reality: a single maintainer, static hosting, no backend.

What I actually exercised:

- **Source reading.** `dist/app.js` completely (all 974 lines). In full: `portrait-renderer.js`, `lesson-library.js`, `studio-plan.js`, `studio-controls.js`, `kit.js`, `kit-ui.js`, `notebook-merge.js`, `study-state.js`, `progressive-study.js`, `reading-room.js`, `character-source.js`, `preview-preferences.js`, `studio-feedback.js`, `render-quality.js`, `render-controls.js`, `light-math.js`, `camera.js`, `room.js`, `print-readings.js`, `studio-book-map.js`, `pose-directions.js`. `course.js`: lines 1 to 60 and 596 to 821 plus its overall structure. The remaining modules (renderers, content, reading data) were skimmed for exports, interfaces and lifecycle code.
- **Measurement scripts** (working files, not included): import graph by two independent methods, graph analysis (closure, depth, cycles, version monotonicity), line metrics, AST metrics with acorn, duplication with jscpd, CSS metrics, test profile, lesson id scatter, version churn over the last 49 commits, stale-URL history over 48 commit transitions, diff noise, export usage, module groups.
- **Tests.** Ran the suite (346 pass, 0 fail, 10.7 s wall) and `npm run check` (2.0 s), timed each file, read 14 of the 54 test files in full or in large part and the test names of all 54, and classified all 54.
- **Tooling trials on scratch copies only**: Prettier, ESLint, a rebuild of the vendor bundle from the lockfile, `npm audit` and `npm outdated`, and three prototypes I leave for the owner (a boot smoke test, an import graph guard, a deploy-time stamping script).
- **Browser** (Playwright, Chromium, desktop 1440 x 900, software renderer): network profiles of LIVE `#learn` (first visit and a return visit 10 minutes 20 seconds later) and LIVE `#lab`; version skew reproductions with a real browser cache against a local server that mimics the GitHub Pages cache policy, and against the LIVE origin; robustness probes on LOCAL and LIVE (one blocked module, a malformed stored setup, focus after re-render, listener counts across 96 navigations, 15 routes).
- **Docs and delivery**: README, the workflow, package files, the first 48 lines and the outline of `docs/QUALITY_PLAN.md`, outlines of `SOURCES.md` and `ASSET_LICENSES.md`, and the git log of the 50 commits available.

What I did not cover: the GPU renderer path, phone and tablet layouts, real devices, lesson accuracy, accessibility beyond one focus defect I ran into, performance timings, renderer physics, the full git history (the clone is shallow, 50 commits), and the body of `QUALITY_PLAN.md` and `SOURCES.md`. The brief says 53 test files; this commit has 54. The work took about 55 minutes of wall time, starting shortly before the live redeploy described below.

### Baseline drift during the review (important for everyone on the panel)

The brief states that LIVE is byte-identical to `dist/` at version 0.7.50. That held when I started (LIVE files had `last-modified: Fri, 04 Dec 2026 01:55:01 GMT`). **At 04:21:32 GMT on 2026-12-04 LIVE was redeployed as 0.7.51.** I crawled the live module graph and compared it with the checkout: 59 files unchanged, 8 changed (`styles.css`, `app.js`, `course.js`, `progressive-study.js`, `kept-frame-view.js`, `lesson-library.js`, `reading-room.js`, `resources.js`) and 1 new (`lesson-introductions.js`, 14.5 KB). My static analysis is of the 0.7.50 checkout (commit 622e4a3); I re-ran the import graph on the live 0.7.51 files; every behaviour I say I confirmed on LIVE was confirmed on 0.7.51. The live snapshot is in `data/live-snapshot/`.

## 2. Verdict in one paragraph

The engineering core is much better than the packaging suggests, and the packaging is where the risk is. Inside: a clean dependency graph with no cycles, small pure math modules, a consistent widget contract, careful lifecycle and teardown, a renderer fallback chain with injected loaders, an atomic notebook merge, and a test suite that encodes the pedagogy itself. Static analysis finds almost nothing (ESLint recommended: 0 errors; 0.12% duplicated lines). Around that core: a pipeline that will happily publish a blank site because nothing ever loads `app.js` before deploying; a hand-maintained cache-busting scheme that consumes half of all source file touches, slipped once in 48 commit transitions, and cannot protect a tab left open across one of the many daily releases; a 95 KB shell with 27 mutable globals and page templates written as single lines up to 5,961 characters; lesson content assembled from six id-keyed places; and no license, so the "free resource" cannot legally be reused. None of this needs a framework or a bundler. About one day of work makes the current release pace safe; a few weeks of incremental, verifiable steps make the project pleasant to extend.

## 3. What is already excellent (keep it)

1. **The module graph.** 63 first-party modules, 125 import edges, 0 cycles, nothing imports the shell. The pure core (`camera.js` imported by 12 modules, `room.js` by 9, `light-math.js`, `daylight-math.js`) has no dependencies at all.
2. **Normalise at the boundary.** `normalizeRoom`, `normalizeWindow`, `normalizeKit`, `normalizeRenderSettings`, `normalizePreviewPreferences` are small, defensive, pure and tested. This is the single best habit in the code base.
3. **One widget contract.** `attachPlan`, `mountStudioControls`, `mountKitEditor`, `mountKeptFrames`, `mountFieldPhotoView` all take a container plus callbacks and return `{redraw, destroy}` (or a detach function). Newer modules use `AbortController` signals and revoke object URLs.
4. **Listener and lifecycle hygiene.** After 96 route changes including 24 lab mounts, `window` has the same 4 listeners as at start (`storage`, `beforeprint`, `afterprint`, `hashchange`), `#main` the same 4, the whole document 13, with no page errors. The whole code base contains one `console.warn` and no debug noise.
5. **Renderer orchestration.** `createPortraitRenderer({loadGpu, loadCpu, renderCompatibility, warmCharacter})` (portrait-renderer.js:6) gives a GPU, software, mannequin fallback chain with revision-based cancellation, and the injected loaders make 12 lifecycle tests possible without a browser.
6. **`notebook-merge.js`.** Atomic merge ("Rejected imports therefore cannot partially replace existing work"), size limits, prototype-pollution guards, deduplication, and a two-tab reconcile. 16 tests.
7. **Tests that encode the teaching contract.** Every preset must fit the real kit (two softboxes, one SR adapter, one AK-R1: course.test.mjs:618-634); SVG diagrams are parsed and checked against the formula they illustrate (wall-edge-geometry.test.mjs, fick-umbrella-geometry.test.mjs); lesson reference scenes must equal the numbers in the pictures; real GLB characters are posed and ray-tested.
8. **Illustrations come from the product.** `scripts/render-lesson-studies.mjs` renders lesson pictures in Node with the lab's own software renderer from the same `createReferenceScene(preset, lesson)` data.
9. **A reproducible, locally bundled vendor layer.** I rebuilt `dist/vendor` from `package-lock.json` in a scratch copy: all three files are byte identical to the committed ones. Licenses are emitted next to the bundle.
10. **Clean static analysis without any tooling.** ESLint 9 recommended: 0 errors on 63 modules (no unused variables, no undefined globals). 212 exports, of which 37 exist deliberately as test seams and only 9 are unreferenced outside their module. 7 unused class names out of 229 in the CSS, 2 orphan images out of 120.
11. **Reorder-safe persistence.** Notes, completion and saved setups are keyed by lesson id; export formats carry `format` and `version`; no backend, no analytics.
12. **Honesty norms.** "Claims about success should identify the path actually exercised" (QUALITY_PLAN.md:34) and descriptive commit subjects. Keep both.

## 4. Findings, most important first

Each finding has a matching entry with full evidence in [`../all-findings.json`](../all-findings.json).

### ARCH-01 (improvement, high, effort S): CI can publish a blank site

- **What.** The two CI gates are a syntax check and unit tests. Nothing loads `app.js`, so a link error or a page that throws for one lesson deploys.
- **Where.** `.github/workflows/pages.yml:25-28`, `scripts/check.mjs`, `tests/` (0 files import `dist/app.js`).
- **Evidence.** On a scratch copy I changed one import name in `app.js` line 9 to `mountKitEditors` (`kit-ui.js` exports `mountKitEditor`). `npm run check` exited 0; the suite reported 346 pass. In a browser the page is empty: `SyntaxError: The requested module './kit-ui.js?v=0.7.47' does not provide an export named 'mountKitEditors'`. Screenshot: `shots/ci-gap-broken-import-blank-page.png`.
- **Why it matters.** 45 commits reached `main` on 2026-11-30, a median 9 minutes apart, each one a deploy. This is the gate that protects learners from the release pace.
- **Recommendation.** Add a boot smoke test now. My prototype `../extras/boot-smoke.proto.test.mjs` (70 lines, no dependencies) imports the real `app.js` under `node:test` with a small DOM stub and drives 113 routes through the real router. It passes on 0.7.50 in 0.32 s and fails on both broken copies I made. Then add one real-browser job that opens six routes and fails on any `pageerror` or an empty `#main`.

### ARCH-02 (defect, medium, effort S): a tab left open across a release mixes versions, and Reading room links to new lessons silently land on the home page

- **What.** GitHub Pages ignores query strings, so an old shell that lazily imports `reading-room.js?v=<old>` receives new code, which imports its dependencies under new URLs. The page then holds two copies of the course, and the shell does not know lessons the new code links to.
- **Where.** `dist/app.js:663` (lazy import), `dist/app.js:171` (`if(!l){location.hash='learn';return;}`), `dist/reading-room.js:1`.
- **Evidence.** LIVE returns identical bytes for `reading-room.js?v=0.7.50`, `?v=0.7.51` and `?v=anything-at-all`. Reproduced three ways: (1) real browser cache against a server with the Pages cache policy: load 0.7.49, deploy 0.7.50, click Reading room: 7 modules loaded twice, Reading room lists 53 lessons, the shell knows 51, and "Study: Butterfly lighting with one softbox" lands on `#learn` with no message (run twice); (2) against the LIVE origin with a 0.7.49 shell: same 7 duplicates, "Study: Split lighting with a side key" lands on `#learn`, empty toast, no error; (3) for the release that happened during this review: a 0.7.50 shell that opens the Reading room after 04:21 GMT downloads `course.js` again as `?v=0.7.51` (38,193 bytes). Screenshots: `shots/skew-B-1-reading-room-new-code-in-old-tab.png`, `shots/skew-B-2-after-clicking-study-link.png`, `shots/skew-live-bounce-after-click.png`.
- **Why it matters.** Learners keep a lesson tab open for a whole studio session; releases arrive many times a day.
- **Recommendation.** Publish `version.json` with each deploy; compare it with the running version before each of the 6 dynamic imports and when the tab becomes visible; if different, show a toast with a Reload button. Replace the silent redirect for an unknown lesson with a visible panel.

### ARCH-03 (defect, medium, effort S): the hand-maintained `?v=` scheme slipped in 0.7.50 and nothing checks it

- **What.** `kept-frame-view.js` changed bytes in 0.7.50 while `app.js` kept importing it as `./kept-frame-view.js?v=0.7.48`.
- **Where.** `dist/app.js:20`, `dist/kept-frame-view.js:2`.
- **Evidence.** git: same URL in 0.7.48, 0.7.49, 0.7.50; file sha256 `7025ff485876` then `d43e669fa27e`. Real-cache reproduction: visit 0.7.49, deploy 0.7.50, reload two seconds later: the page runs `app.js?v=0.7.50` with 37 modules from cache, and `lesson-library.js` is loaded under two URLs (`?v=0.7.50` new, `?v=0.7.48` old). No page error in this instance. It is the only slip in 48 commit transitions, and no tree ever referenced a file under two URLs, so the discipline was good; but the only `?v=` in `tests/` is a YouTube URL. LIVE 0.7.51 re-versioned the file, so the instance is healed there.
- **Why it matters.** The scheme only works if every bump is perfect, forever, and nothing tells you when one is missed.
- **Recommendation.** Until ARCH-04 lands, copy `../extras/import-graph.proto.test.mjs` into `tests/`. It passes on 0.7.49 and fails on 0.7.50 with exactly this slip.

### ARCH-04 (improvement, high, effort M): stop writing version strings by hand

- **What.** 89 version strings are maintained by hand (84 import specifiers, 5 in `index.html`), plus 8 on lesson image URLs; 10 modules have none.
- **Evidence.** In the last 49 commits, 221 of 430 touches of dist source files (51.4%) changed nothing but a version string. The median release touches 10 source files, 5 of them pure bumps. The benefit is small: LIVE sends `cache-control: max-age=600` on everything, and on a return visit 10 minutes 20 seconds later all 55 home page requests went back to the network.
- **Why it matters.** Half of every release diff is noise, each bump is a chance to slip (ARCH-03), and whoever makes the change spends attention on bookkeeping.
- **Recommendation.** Remove every `?v=` from the sources and stamp one release id at deploy time. I verified this: `../extras/stamp-site.proto.mjs` stamped 127 URLs in 29 files; against its output all 346 tests pass, the boot smoke test passes, and a real browser renders 7 routes (including a finished lab render) with one stamp on all 48 module requests and no errors. Details and options in section 8.

### ARCH-05 (improvement, high, effort S): no license

- **What.** No `LICENSE` file; `package.json` has `"private": true` and no license field; the README has no license section. `ASSET_LICENSES.md` covers third-party material only.
- **Why it matters.** Without a license, the lessons and code are all rights reserved. A teacher cannot adapt a handout, a translator cannot publish, a contributor does not know the terms. This is the cheapest high-impact change for the second goal (a free resource for others).
- **Recommendation.** Choose a code license (MIT or Apache-2.0) and a content license (CC BY 4.0, or a share-alike or non-commercial variant if preferred). Add `LICENSE`, `LICENSE-CONTENT.md`, the `license` field, a README section and one line on the About page. Add `CONTRIBUTING.md` and two issue templates at the same time.

### ARCH-06 (improvement, high, effort L): a lesson lives in six places

- **What.** A lesson record is assembled at `course.js:788-797` from its body (in `course.js` or one of 17 other modules), the `pathway` array (order, light count, references, sometimes by positional index into another module such as `studioArtPractice[0].references`), the `studyBriefs` map, `lessonComparisons[id]` in `visual-studies.js`, behaviour keyed by lesson id inside `app.js`, `lesson-library.js` and `progressive-study.js`, and, since LIVE 0.7.51, `lesson-introductions.js`.
- **Evidence.** Lesson id literals appear in 31 of 63 modules; `app.js` names 11 lesson ids, including the full text of three portrait challenges (app.js:219-235). Release 0.7.50 added two lessons and touched 36 files (27 of them text files). The README describes the task as "Add a lesson to `dist/course.js`".
- **Why it matters.** The 53 lessons are the product. Today only someone who knows all six places can add or move one safely.
- **Recommendation.** One record per lesson in one file, one syllabus file for order, one schema. Full proposal in section 10.

### ARCH-07 (improvement, high, effort L): `app.js` is a 95 KB untested shell

- **What.** 27 of the code base's 31 top-level `let` bindings, 14 `innerHTML` templates, a click handler that is one 36-link if/else-if ladder with 74 decision points (app.js:797-895), `updateControl` with 50 decision points that mutates the scene in place (app.js:896-933), and a router that is an if/else chain with hand-listed teardown (app.js:937-966).
- **Why it matters.** No test can import the file, so routing, persistence glue, import, export, print and every page render are unprotected, and every feature touches the same file.
- **Recommendation.** Extract a notebook store, a lab state module, one module per page and a route table, in that order, with the boot smoke test as safety net. Section 14 gives the sequence.

### ARCH-08 (improvement, high, effort M): source form

- **What.** 856 lines over 200 characters, 87 over 500, 7 over 2,000. `app.js` line 679 is 5,961 characters; `styles.css` line 3 is 11,014.
- **Evidence.** In the last 49 commits git displayed 170,692 characters to convey 34,613 changed ones on long lines (4.9x; `app.js` 6.6x). One commit changed 12 characters inside a 2,696-character line. Prettier on a scratch copy: 2.8 s, 11,245 JS lines become 20,391, all 346 tests pass. ESLint: 0 errors.
- **Why it matters.** Unreviewable diffs, guaranteed merge conflicts between parallel agents, and expensive whole-line rewrites for tiny edits.
- **Recommendation.** One mechanical formatting commit with `.git-blame-ignore-revs`, then split the page templates by hand as they move into page modules. Section 9 has the numbers.

### ARCH-09 (improvement, medium, effort M): lesson numbers are array positions

- **What.** The visible number is `lessons.indexOf(lesson)+1` (app.js:27, lesson-library.js:28) and the README presents it as stable. So new lessons can only be appended.
- **Evidence.** 0.7.50 added Butterfly (#52) and Split (#53) after the capstone (#51), while Loop and Rembrandt is #25; 0 lessons were renumbered. `nextLesson()` (app.js:141) leads a learner from the capstone to two beginner patterns. Tests pin positions (`lessons[33]`, `lessons[51]`, "#39").
- **Recommendation.** A syllabus with parts; derived numbers or part-scoped codes; id-based tests. Then move the two lessons next to their siblings.

### ARCH-10 (defect, medium, effort S): focus is lost when the light panel re-renders

- **What.** Changing Modifier, Aim at or On with the keyboard sends focus to `BODY`.
- **Where.** `dist/app.js:423`, called from `:897`, `:920`, `:922`, `:924`. Confirmed on LOCAL and LIVE.
- **Why it matters.** A keyboard or screen reader user loses their place after every change; it is a direct consequence of re-rendering by `innerHTML`.
- **Recommendation.** Restore focus by `data-control` after the re-render (the comparison bar already does this at app.js:424-432), then move to in-place updates like `studio-controls.js`.

### ARCH-11 (defect, medium, effort S): start-up is all or nothing and silent

- **What.** One failed request among the 45 the home page needs leaves an empty page with no message. Confirmed on LOCAL and LIVE by blocking `studio-feedback.js` (1.1 KB). Screenshot: `shots/blocked-module-live.png`.
- **Where.** `dist/index.html:27` and `:30`; `dist/app.js:1-22`. There is no `window` error handler anywhere in `dist`.
- **Recommendation.** A placeholder and `<noscript>` inside `<main>`, plus a tiny inline script that shows "The workshop could not load. Reload" when the module graph fails.

### ARCH-12 (defect, medium, effort S): stored data is not validated on load and page renders have no error boundary

- **What.** A saved setup without a scene makes Field notes throw; the page stays on the previous view (or empty on direct load) and the only Export button is unreachable. Confirmed on LOCAL and LIVE. Screenshots: `shots/corrupt-setup-journal-live.png`, `shots/corrupt-setup-journal-direct-live.png`.
- **Where.** `dist/app.js:35-42`, `:627-634`, `:946-951`; the validator that would catch it is `validScene` in `dist/notebook-merge.js:19-25`, used only for imports.
- **Honest scope.** The app does not write such an entry today. The realistic trigger is a future change of the scene shape, because the stored object has no schema version and no migration step.
- **Recommendation.** Validate setups on load with the import validator, add a version and `migrate()`, and wrap page dispatch in try/catch with an error panel that can download the raw notebook.

### ARCH-13 (improvement, medium, effort M): tests stop at the shell

- **What.** 346 tests protect math, renderer internals and lesson data; none protects routing, page rendering, persistence glue or a user journey. 65 of 330 test blocks (19.7%) contain a regex assertion on text or a position pin.
- **Where.** `tests/classic-patterns.test.mjs:18-22`, `:35-38`, `:71-73`; `tests/course.test.mjs:57`; `tests/lesson-library.test.mjs:126-129`.
- **Recommendation.** Five browser journeys with the software renderer and a lab focus check; id-based assertions. Coverage map in section 11.

### ARCH-14 (improvement, medium, effort S): CI hardening

- **What.** No pinned Node, no check that `dist/vendor` matches the lockfile (it does today), no generic asset check (2 orphans: `two-seats-back.svg`, `two-seats-close.svg`), no size budget, no check of about 210 external URLs.
- **Recommendation.** The pipeline in section 12.

### ARCH-15 (improvement, medium, effort S): release practice

- **What.** 45 commits on one day, all straight to production, no tags, no changelog file, version invisible in the UI. The spacing (median 9 minutes) is shorter than the host's 10 minute cache lifetime.
- **Recommendation.** Batch into fewer releases, tag them, generate `CHANGELOG.md` from the commit subjects, show the version on the About page.

### ARCH-16 (improvement, medium, effort M): everything loads on the home page

- **What.** The static closure of `app.js` is 44 modules and 577,859 bytes; LIVE home page: 55 requests, 309 KB on the wire. About 153 KB of that source is lab, kit, persistence and fallback renderer code.
- **Where.** `dist/app.js:1-22`; `LIGHT_COLORS` imported from `simulator.js` at `app.js:11` and `studio-plan.js:2`.
- **Recommendation.** A route table with dynamic imports; move `LIGHT_COLORS` to a constants module; import the compatibility renderer lazily.

### ARCH-17 (improvement, medium, effort S): 10 MB of duplicate `.glb.gz`

- **What.** Pages already gzips `.glb` (5,238,087 bytes against 5,230,548 for the sidecar), yet both copies are committed and deployed; `manifest.json` and `metadata.json` are byte identical.
- **Recommendation.** Generate the sidecars at deploy time instead of committing them.

### ARCH-18 (improvement, medium, effort M): docs for three audiences

- **What.** README (4,277 words) mixes user manual, developer notes and feature history; `QUALITY_PLAN.md` (22,302 words) is the changelog; there is no `AGENTS.md` or `CONTRIBUTING.md`.
- **Recommendation.** Section 13.

### ARCH-19 (improvement, low, effort S): unknown routes and titles

- **What.** `#nonsense` shows the home page silently, `#lesson/does-not-exist` silently redirects, `#lab/does-not-exist` shows a toast. `#journal`, `#about`, `#reading` and `#equipment` share the generic title.
- **Recommendation.** One not-found view and a title per route in the route table.

### ARCH-20 (improvement, low, effort M): pinned, patched renderer libraries

- **What.** three 0.163.0 (latest 0.187.0), three-gpu-pathtracer 0.0.23 (0.0.30), three-mesh-bvh 0.7.4 (0.10.0); the GPU path uses private fields and shader string replacement (`dist/mesh-renderer.js:142-198`), guarded by tests.
- **Recommendation.** Keep the pin; write the upgrade playbook; try an upgrade twice a year.

### ARCH-21 (improvement, low, effort S): small duplication and layering smells

- **What.** `esc` in 4 modules, `clamp` in 9, two `option()` helpers with different escaping contracts (`app.js:303` and `render-controls.js:3` do not escape; `kit-ui.js:4` and `studio-controls.js:69` do), `LIGHT_COLORS` in the fallback renderer, the frame viewer dialog in `lesson-library.js`.
- **Recommendation.** `ui/html.js`, `core/vec.js`, `ui/frame-viewer.js`, a constants module.

### ARCH-22, ARCH-23, ARCH-24 (ideas)

An illustration provenance manifest; type checking through JSDoc and `tsc --checkJs` with no build output; translation-ready content. See section 6.

## 5. Top 5 changes I would make first

1. **Make releases safe (half a day).** Add the boot smoke test and the import graph guard to `tests/`, pin Node in CI, add `version.json` and the "new version, reload" check, and give `<main>` a failure message. (ARCH-01, 02, 03, 11)
2. **License and contributor basics (one hour of decisions, one hour of files).** `LICENSE`, `LICENSE-CONTENT.md`, `CONTRIBUTING.md`, `AGENTS.md`, issue templates. (ARCH-05, 18)
3. **One mechanical commit, then one pipeline change.** Format and lint everything; then delete all hand-written `?v=` and stamp at deploy time. This removes half of the file touches from every future release. (ARCH-08, 04)
4. **One record per lesson and a syllabus.** Collapse the six places into one file per lesson, derive numbers from the syllabus, and move Butterfly and Split where they belong. (ARCH-06, 09)
5. **Carve the shell.** Notebook store, lab state, page modules, route table with lazy routes, and five browser journeys to protect them. (ARCH-07, 13, 16, 10, 12, 19)

## 6. Bigger ideas that would make this amazing

- **"Open exactly this picture in the lab."** With the provenance manifest (ARCH-22) every lesson image can carry the exact scene that produced it. A learner clicks a picture and the lab opens in that state. The data already exists in the render scripts.
- **Shareable setups.** A saved setup is a small JSON object. Encoding it in the URL hash would let a learner send "my clamshell attempt" to a friend or attach it to an issue. This needs the lab state module from ARCH-07 and nothing else.
- **Offline studio mode.** A service worker would let the lab work in a basement studio with no signal. It only becomes safe after ARCH-04 and ARCH-02, because a service worker multiplies version skew if releases are not stamped.
- **A lesson scaffolder.** `npm run lesson:new <id>` creating the lesson file, a test stub and a render entry. For agent-driven work, a scaffold is worth more than a paragraph of instructions.
- **Branch previews.** The project ships many small releases, and they are currently reviewed in production. A preview URL per branch (any free static host with previews, or a second Pages project) lets the owner look before learners do.
- **Translation.** (ARCH-24) Once content has a license and lives in data files, community translation becomes possible; it is the largest reach multiplier for a free course.
- **Types without a build.** (ARCH-23) Nine typedefs (Scene, Light, Camera, Room, Window, Kit, Lesson, Setup, Notebook) checked by `tsc --noEmit` give agents a contract to code against.

## 7. Architecture map

### Modules, responsibilities, dependencies

| Group | Modules | Source bytes | Responsibility | Depends on | In the home page download |
| --- | --- | ---: | --- | --- | ---: |
| Shell | `app.js` | 94,764 | Router, 7 pages, lab light controls, notebook glue, print, import and export | every other group | 94,764 |
| Lesson UI | `lesson-library.js`, `flash-meter-check.js`, `progressive-study.js`, `field-photo-view.js` (lazy) | 30,079 | Library search, classic guide, comparison viewer dialog, meter widget, add-one-light logic, photo comparison | course content, kit, core math | 17,920 |
| Lab UI | `studio-plan.js`, `studio-controls.js`, `studio-feedback.js`, `render-controls.js`, `kept-frame-view.js`, `kept-frames.js`, `study-state.js` | 62,526 | Plan canvas with dragging, room, camera and window controls, readouts, render options, kept frames, comparison states | core math; render (two constants); lesson UI (the dialog) | 62,526 |
| Kit | `kit.js`, `kit-ui.js`, `equipment.js` | 30,840 | Kit model and validation, editor, gear specifications and advice | none outside the group | 30,840 |
| Persistence | `notebook-merge.js`, `preview-preferences.js`, `render-quality.js` | 15,369 | Import merge, tab reconcile, preference normalisation | kit | 15,369 |
| Render | `portrait-renderer.js`, `simulator.js`, `mannequin.js`, `character-source.js`, `pose-directions.js`; lazy: `mesh-renderer.js`, `mesh-cpu-renderer.js`, `character-model.js`, `mesh-bvh-worker.js` | 115,869 | Renderer choice and lifecycle, GPU path tracer adapter, software tracer, GLB loading and poses, fallback mannequin | core math, vendor | 44,498 |
| Core math | `light-math.js`, `daylight-math.js`, `camera.js`, `room.js` | 10,007 | Exposure, falloff, beam, window irradiance, camera pose, room normalisation | nothing | 10,007 |
| Course content | `course.js` and 17 content modules | 301,935 | 53 lessons, 16 presets, comparisons, practice data | core math (`camera.js`, `room.js`) | 301,935 |
| Reading | `reading-room.js` and 13 data modules | 234,233 | Reading room UI, 188 entries, books, print readings | course content | 0 (lazy) |
| Vendor | `vendor/mesh-vendor.js`, `vendor/mesh-bvh-worker.js` | 1,456,966 | three, three-mesh-bvh, three-gpu-pathtracer | nothing | 0 (lazy) |

Shape of the graph: 125 import edges (116 static, 6 dynamic, 3 `new URL`), no computed specifiers, no cycles. Fan-out: `app.js` 24, `course.js` 18. Fan-in: `camera.js` 12, `room.js` 9, `render-quality.js` 5. First paint: the static closure of `app.js` is 44 modules, with a longest chain of 4 levels. The layering is sound; the three small violations are listed in ARCH-21.

### Who owns which state

| State | Owner | Lifetime | Persisted | Changed by |
| --- | --- | --- | --- | --- |
| Scene (lights, camera, room, windows, subject, view, ambient, backdrop) | `let scene`, app.js:54 | tab | only through Save setup or Export | `updateControl` in place (app.js:896-933); replaced by studio controls `onChange` (:401), `preparePreset` (:549), `extendStudy` (:560), `openSavedSetup` (:636), `resetExperiment` (:568), kit changes (:575-590) |
| Experiment start snapshot | app.js:70 | tab | inside saved setups | the same four loaders |
| Lesson context: `activeLessonId`, `currentPreset`, `selected`, `comparisonMode`, `inspectorTab`, `mobileView`, `cameraSelected`, `exerciseOrigin`, `planView` | app.js:46-75, plus `history.state.studioLesson` (:66-68) | tab | no | click ladder, `navigate` |
| Notebook `saved` (completed, notes, setups, kit) | app.js:43-45 | permanent | `localStorage['learning-studio-photography-v1']` through `persist()` (:124) with `reconcileTabs` | click ladder, input handler, kit editor callback, import |
| Preview preferences (engine, render settings, model, hair) | app.js:50-53, :74 | permanent | `localStorage['learning-studio-photography-preview-v1']` through `persistPreview()` (:102) | change handler (:934), `updateControl` |
| Library filters | lesson-library.js:1 | tab | no | `mountLessonLibrary` |
| Reading room views and return origin | reading-room.js:11-14, plus history markers | tab | no | `renderReadingRoom`, `enterReadingRoute` |
| Kept frames | kept-frame-view.js:4-5 (module singleton) | tab | no | `mountKeptFrames` |
| Renderer records | closure inside portrait-renderer.js:7-8 | per canvas | no | `renderPortrait` |

### How the lab, the lessons and the renderers talk

- **Lesson to lab.** Buttons carry the setup as data attributes (`data-action="preset" data-id data-focus data-view data-form data-pose data-lesson`, app.js:271). The click ladder calls `loadPreset`, then `preparePreset` rewrites the module variables, then `openLab` renders `labPage()`.
- **Lab to renderer.** `requestDraw()` (app.js:514) batches with `requestAnimationFrame` and calls `renderPortrait(canvas, displayScene(), {engine})`. `displayScene()` (app.js:93) is a pure derivation: kit applied, comparison applied, subject and render settings added. This part is good.
- **Renderer to lab.** Not callbacks: the DOM. `portrait-renderer.js:28-50` writes `canvas.dataset.renderStatus`, `.renderer`, `.captureReady`, `.gpuRetry` and finds its status elements with selectors inside `.preview-pane`; `app.js:482-484` watches `data-gpu-retry` with a `MutationObserver` and reads `canvas.dataset.renderer` (:849). It works and is tested with fakes, but the contract is a set of strings spread over two files.
- **Plan and studio controls.** Clean callbacks (`getState`, `onMove`, `onChange`).
- **Reading room and router.** `navigate()` hands `(oldHash, newHash, history.state, activeLessonId)` to `enterReadingRoute` (app.js:944), a 34-line state machine with 24 decision points that decides whether a return restores scroll and focus.

### Seams and tangle

Seams worth keeping and copying: the widget contract; the injected-loader factory; pure normalisers; pure state transforms (`comparisonScene`, `applyBackdrop`, `resizeStudioRoom`, `editStudioCamera`, `addProgressiveLessonSource`); delegated events on `#main` (4 listeners for the whole app).

The tangle is concentrated in four places:

1. **`app.js` globals plus `innerHTML` pages plus the click ladder.** Any change to the lab touches the same variables, the same templates and the same handler.
2. **Two ways to change the scene.** In place (`l.ev=Number(t.value)`, app.js:898) and by replacement (`scene=next`, app.js:401).
3. **Re-render by `innerHTML`.** It destroys focus (ARCH-10) and is patched locally in one place (app.js:424-432) while `studio-controls.js` solved it properly.
4. **Lesson knowledge inside behaviour.** Eleven lesson ids in `app.js`, thirteen in `lesson-library.js`.

### Routing, event lifecycle and error handling today

- **Routing.** One function, `navigate()` (app.js:937-966): `hash.split('/')`, an if/else chain, hand-listed teardown of five mounted things, then focus and scroll rules. Unknown pages fall through to the home page (ARCH-19).
- **Event lifecycle.** Four delegated listeners on `#main` and four on `window`, registered once. Widgets attach to their own containers and remove their listeners in `destroy()`. Observers are disconnected. This is solid.
- **Error handling.** `try/catch` exists around `localStorage`, JSON import and the two lazy route imports (which have retry buttons). There is no `window` error or `unhandledrejection` handler, no placeholder in `<main>`, and `navigate()` calls page functions unguarded. Result: load failures give an empty page (ARCH-11) and render failures give a stale or empty page (ARCH-12).

## 8. Import graph and cache-busting analysis

### The numbers

- 63 first-party modules and 2 vendor files. 123 module import specifiers: 84 carry `?v=` (54 modules, 22 distinct version strings from 0.5.0 to 0.7.50), 39 carry none (10 modules: `camera.js`, `room.js`, `light-math.js`, `daylight-math.js`, `book-reading.js`, `nikon-extra-reading.js`, `reading.js`, `portrait-reading.js`, `vendor/mesh-vendor.js`, `vendor/mesh-bvh-worker.js`).
- `index.html` adds 5 more: `app.js?v=0.7.50` and four stylesheets with four different versions (`field-photo.css?v=0.7.42`, `styles.css?v=0.7.50`, `reading-room.css?v=0.7.41`, `studio-controls.css?v=0.7.1`). 8 lesson image URLs also carry hand-written versions.
- First paint: 44 modules, 577,859 bytes of source (200,042 at gzip level 9), longest static chain 4. LIVE 0.7.51 measured: 55 requests, 309,128 bytes; 45 JavaScript requests, 241,369 bytes.
- Lazy entry points (6 sites): `field-photo-view.js` (app.js:192), `reading-room.js` (app.js:663, 13 extra modules, 233 KB), `print-readings.js` (app.js:733), `mesh-renderer.js` and `mesh-cpu-renderer.js` (portrait-renderer.js:6), `character-model.js` (mesh-cpu-renderer.js:262).

### Modules loaded under more than one URL

The headline: **in every release tree I could check (49 trees from 0.7.7 to 0.7.50, and LIVE 0.7.51) no module is imported under two URLs.** Two independent extraction methods agree. Duplicate instances appear only when two releases meet in one browser, and that I reproduced:

| Situation | Modules loaded under two URLs | How produced | Demonstrated consequence |
| --- | --- | --- | --- |
| Cold load of any single release | none | static analysis, two methods; LIVE network profile | one instance per module |
| Warm cache: visit 0.7.49, 0.7.50 deploys, reload within the 10 minute cache lifetime | `lesson-library.js` (`?v=0.7.50` new, `?v=0.7.48` old bytes, pulled in by the cached `kept-frame-view.js?v=0.7.48`) | real browser cache, server with `Cache-Control: max-age=600` and ETag like Pages | Duplicate download. Two instances with separate module state (`const filters`, lesson-library.js:1). The kept-frames viewer runs the old dialog code next to new lesson code. No error this time |
| Tab opened on 0.7.49, Reading room first opened after 0.7.50 deployed | `course.js`, `visual-studies.js`, `minimalist-practice.js`, `fick-early-studies.js`, `studio-book-map.js`, `book-minimalist.js`, `book-decoded.js` | same server; also against the LIVE origin with a 0.7.49 shell | Two copies of the course in one page (51 and 53 lessons). Reading room links to the two new lessons land on `#learn` with no message |
| Tab opened on 0.7.50 before 04:21 GMT, Reading room opened after the real 0.7.51 deploy | `course.js` (`?v=0.7.50` and `?v=0.7.51`) | LIVE, initial load fulfilled from the 0.7.50 files | A second 38 KB download and a second lesson array. No visible break for this pair of releases |

Why the query string cannot prevent rows 3 and 4: on LIVE, `reading-room.js?v=0.7.50`, `?v=0.7.51` and `?v=anything-at-all` return the same bytes. A version in the URL names nothing on a host that keeps one copy of each file.

Which module state would be split if a stateful module were duplicated: `lesson-library.js` (`filters`), `reading-room.js` (`readingViews`, `studyOrigin`), `kept-frame-view.js` (the kept frames store), `portrait-renderer.js` (renderer records and the GPU-unavailable flag), `character-source.js` (the model byte cache, so a 7 MB character buffer could be held in memory twice).

### How versions are bumped today, and what it costs

When a module changes, its `?v=` is edited in every importer; those importers have changed, so their own `?v=` must be edited in their importers, and so on up to `index.html`. `package.json`, `package-lock.json` and `QUALITY_PLAN.md` are edited too. Measured over the last 49 commits:

- 857 file touches; 430 touches of dist source files; **221 of those (51.4%) are pure version bumps**; 502 bump lines.
- Median release: 17 files, 10 dist source files, 5 pure bumps (maximum 11).
- Accuracy: 1 slip in 48 transitions (`kept-frame-view.js`, 0.7.50). No automated check exists.

### What the host does

Every response on LIVE carries `cache-control: max-age=600` and a weak ETag; there is no way to set headers on GitHub Pages. On my return visit 10 minutes 20 seconds after the first, none of the 55 requests was served without the network: 42 came back as cheap revalidations (17.8 KB in total) and 13 as full bodies (94.7 KB; I cannot attribute those 13 with confidence, the review network may be involved, and `curl` with `If-None-Match` gets a clean 304). So hand-written versions protect only the 10 minutes after a deploy, and only against stale files, not against mixed releases in an open tab.

### Options

| Option | Source files | Deploy step | Stale files within 10 minutes | Open tab across a release | Cost |
| --- | --- | --- | --- | --- | --- |
| A. Keep hand versions, add the guard test | 89 strings by hand | none | protected unless a bump is missed (guard catches it) | not protected | half of all file touches stay |
| B. No versions at all | clean | none | not protected | not protected | none |
| C. One stamp per release, applied at deploy | clean | 40-line copy and stamp | protected | not protected, needs the reload check | every release re-downloads 241 KB for a returning visitor |
| D. Import map with content hashes, generated | clean | same script plus hashing | protected, unchanged files stay cached | not protected, needs the reload check | more moving parts |

**Recommendation: A today (ten minutes), then C plus the `version.json` reload check.** C is verified by `../extras/stamp-site.proto.mjs` (ARCH-04). D is a later refinement if release size ever matters.

## 9. Code health metrics

| Metric | Value | Comment |
| --- | --- | --- |
| First-party modules, lines, bytes | 63 modules, 11,245 lines, 895,622 bytes of JS; 4 CSS files, 794 lines, 76,262 bytes | Formatted with Prettier the same code is 20,391 JS lines and 4,769 CSS lines |
| `app.js` line lengths | 974 lines; median 48, p90 153, p99 1,255, max 5,961 | 142 lines over 120; 72 over 200; 21 over 500; 10 over 1,000; 49% of bytes in lines over 200 |
| `course.js` line lengths | 821 lines; median 95, p90 438, max 1,557 | 351 lines over 120; 174 over 200; 49 over 500; 62% of bytes in lines over 200 |
| `styles.css` line lengths | 727 lines; max 11,014 (line 3), then 1,643 (line 4) | Line 3 is a minified base layer; 720 lines of appended overrides follow |
| Longest lines | `styles.css:3` 11,014; `app.js:679` 5,961; `app.js:314` 3,596; `reading-room.css:1` 3,088; `app.js:181` 2,696; `app.js:575` 2,340; `app.js:367` 2,057; `reading-room.js:160` 1,915; `course.js:183` 1,557 | About, light controls, lesson page, kit page, lab page templates |
| Whole tree | 2,254 lines over 120; 856 over 200; 87 over 500; 15 over 1,000; 7 over 2,000 | |
| Functions | 1,073; median 1 line, p90 16 lines, p99 69 lines | Many are one-line arrows |
| Functions over 80 lines | 10: `createPortraitRenderer` 215, `attachPlan` 210, `mountPhotoSet` 178, `redraw` 154, `createMeshPortraitRenderer` 147, `createMeshCpuPortraitRenderer` 122, `renderReadingRoom` 100, click handler 99, `mountKitEditor` 95, `render` 91 | Most are factory closures, which is acceptable; `redraw` (studio-plan.js:106, 91 decision points) and the click handler are the real ones |
| Functions over 3,000 characters | 30 | The honest size measure here: `labPage` is 12,256 characters in 48 lines; `aboutPage` 6,137 in 3 lines |
| Longest if/else-if ladders | 36 links (click handler, app.js:797), 11 (`updateControl`, app.js:896), 8 (`editStudioCamera`) | |
| Real block nesting | maximum 6 (pixel loops in `simulator.js:56`, `mesh-cpu-renderer.js:41`) | Nesting is not a problem; ladders are |
| Top-level mutable bindings | 31: `app.js` 27, `reading-room.js` 3, `kept-frame-view.js` 1 | |
| Comments | 255 comments, 35 JSDoc blocks, 2.36% of source characters | `app.js`: 8 comments, 0.6%. The comments that exist are good: they explain why |
| Types | none; no `@ts-check` | |
| Duplicated blocks (jscpd) | 0.12% of lines at 60 tokens (3 clones); 1.05% of tokens at 35 tokens (20 clones) | All small vector and escape helpers, plus pose constants in `mannequin.js` and `studio-plan.js` |
| ESLint 9 recommended | 0 errors | Warnings from my extra rules: 825 max-len over 200, 16 complexity over 25, 11 no-shadow, 10 function length, 2 prefer-const |
| Exports | 212; 166 used by other modules; 37 test seams; 9 unreferenced outside their module | |
| CSS | `styles.css`: 853 rules, 2,191 declarations, 41 media blocks, 18 distinct breakpoints (720 px used 12 times), 93 selectors declared more than once in the same context, 7 `!important`; 7 unused class names of 229 | Unused: `book-note`, `lab-grid`, `portrait-frame`, `portrait-tools`, `pose-field`, `reading-filters`, `study-brief-title` |
| Diff noise, last 49 commits | 82 edits on lines over 500 characters; 170,692 characters shown for 34,613 changed (4.9x); `app.js` 6.6x | 11 of 49 commits edited an `app.js` line over 1,500 characters |
| Agent reading cost | `app.js`, `course.js` and `styles.css` together are 281,228 bytes, roughly 70,000 tokens at 4 characters per token; `QUALITY_PLAN.md` roughly 35,000 | Every task starts by paying this |

Readability, reviewability and merge risk, concretely:

- **Readability.** The lesson page is one expression: `main.innerHTML=` followed by 2,696 characters (app.js:181). To find where the quiz is rendered you search inside a line. Many file viewers and agent tools truncate or wrap lines of this length, and one `grep` hit prints the whole line.
- **Reviewability.** The LIVE 0.7.51 change to the lesson page replaced `${esc(l.summary)}` with `${esc(l.introduction)}`. In `git diff` that is a 2.7 KB line removed and a 2.7 KB line added. Neither the owner nor a reviewing agent can see the change without a word-level diff.
- **Merge risk.** With one line per page template, any two branches that touch the lesson page conflict, and the conflict is a pair of 2.7 KB lines. Parallel agents are effectively impossible on `app.js` today.
- **Formatter limits.** Prettier fixes statements, objects and CSS, but it never reflows a template literal: after formatting, `app.js` still has a 5,967-character line and 80 lines over 120. The page templates need to be split by hand once, one element per line, ideally while moving into page modules.

## 10. Content as code: today, and a proposed content model

### Today

- 53 lessons, about 36,600 words inside the lesson objects, about 690 per lesson. 13 fields are always present; 14 optional `lab*` and related fields are used by 2 to 52 lessons.
- Only 23 of 53 lessons are defined inline in `course.js`; 30 come from 17 other modules. Lesson id literals appear in 31 of 63 modules.
- **To add a lesson** you touch: the lesson body; the `lessonById` list if it lives in a new module (course.js:787); the `pathway` entry with a hand-typed light count and references (course.js:605-666); a study brief, inline or in the map (course.js:669-785); comparison images in `visual-studies.js`; since 0.7.51 an introduction in `lesson-introductions.js`; reading-map entries in up to five files; a render script entry; tests; then the version cascade, `package.json`, the README and `QUALITY_PLAN.md`. Real cost: 36 files for two lessons, 44 files for five.
- **To reorder** you edit `pathway`, but the visible number changes for every later lesson (ARCH-09) and a dozen position-pinned assertions fail.
- **To translate** is not feasible yet: prose, labels, alt texts and advice sentences are string literals in code; `adaptSize` (app.js:286-290) rewrites prose with a regex that expects "65 cm softbox"; 142 regex assertions match English text (ARCH-24).
- Facts are duplicated. "Which lights join later" exists as `{'high-key':'D','low-key':'D','narrow-beams':'A'}` in app.js:248 and as a different, fuller map in tests/course.test.mjs:277-280.

### Proposed model (keeps ES modules, needs no build)

One file per lesson, one object, everything in it:

```js
// content/lessons/high-key.js
import { p } from '../text.js';          // joins one-sentence-per-line text into a paragraph

export default {
  id: 'high-key',                          // permanent: URLs, notes and saved setups use it
  title: 'Make a bright backdrop without losing shape',
  eyebrow: 'High-key portraiture',
  minutes: 30,
  lights: { opening: ['A', 'B'], later: ['C', 'D'] },   // replaces lightCount, app.js:248 and the test map
  tags: ['classic-pattern'],               // drives the Classic setups guide instead of lesson-library.js:34-45
  introduction: p`
    First sentence of the introduction.
    Second sentence, on its own line, so a diff shows one sentence.`,
  summary: p`...`,
  brief: { lookFor: p`...`, change: p`...`, keepFixed: p`...` },
  lab: {
    preset: 'high-key', focus: 'C', shortcut: 'on', inspector: 'lights',
    view: 'portrait', form: 'feminine', pose: 'neutral',
    startingFlashes: ['A', 'B'], lights: [], camera: null, room: null
  },
  comparison: { title: '...', caption: p`...`, images: [{ file: 'high-key-face-only.webp', label: '...', alt: '...' }] },
  sections: [{ heading: '...', text: p`...` }],
  exercise: { title: '...', steps: ['...'], success: '...' },
  quiz: { question: '...', options: ['...'], answer: 1, explanation: '...' },
  challenge: null,                         // the three in app.js:219-235 move here
  widgets: [],                             // for example ['flash-meter'] instead of app.js:183
  references: [{ label: '...', url: 'https://...' }],
  related: ['low-key']
};
```

Plus:

- `content/syllabus.js`: ordered parts, each with lesson ids. The display number is derived from it. This is the only place that defines order.
- `content/schema.js`: one validator (required fields, id format, quiz index, lights refer to A to D, preset exists, every image file exists). One test runs it over all lessons; it replaces the ad hoc checks at tests/course.test.mjs:254-274 and gives a new lesson a clear error message.
- `content/presets.js`: the 16 recipes stay as code; they are geometry.
- Reading-map entries keep referring to lessons by id (that is a legitimate relation), with one test that every referenced id exists.
- Later, for translation: keep `lab`, `lights`, `quiz.answer`, ids and files language-neutral; move text to `content/lessons/<id>.<locale>.js`.

Why modules and not Markdown or JSON: the tests and the Node render scripts import lessons directly today, and that property is valuable. Plain objects can be exported to JSON for translators with a ten-line script whenever needed.

Migration without a big bang: write `schema.js` first and run it against today's assembled `lessons` array; then move lessons one module at a time, comparing the assembled array before and after with `assert.deepEqual`.

## 11. Test coverage map

54 files, 346 tests, 5,509 lines, about 1,600 assertions. Wall time 10.7 s on a shared 4-core machine (serial sum 20 s); `mesh-renderer.test.mjs` takes 8.2 s, `crossed-arms` 2.6 s, `mannequin` 1.8 s. I read 14 files in full or in large part and the test names of all.

| What is protected | Files | Tests | Notes |
| --- | ---: | ---: | --- |
| A. Light, exposure and geometry math (pure) | 9 | 87 | `light-math`, `daylight-math`, `physics`, `room`, `studio-plan` (35 tests), `render-quality`, `gpu-refinement`, `preview-preferences`, `modifier-fit` |
| B. Renderer internals against the real vendor bundle and real GLB characters | 11 | 86 | `mesh-renderer`, `mesh-cpu`, `mesh-physics`, `mesh-worker`, `coverage-shadow`, `software-hair-detail`, `software-update`, `crossed-arms`, `mannequin`, `renderer-performance`, `character-source` |
| C. Lesson, preset and illustration contract | 18 | 78 | `course` (37 tests), `content`, `classic-patterns`, the practice and Fick study files, `progressive-study` |
| D. Diagram geometry parsed from SVG text | 2 | 2 | `wall-edge-geometry`, `fick-umbrella-geometry` |
| E. Reading room data | 3 | 15 | `resources`, `reading`, `print-readings` |
| F. State, persistence and kit logic without DOM | 5 | 45 | `notebook-merge`, `kit`, `kit-preferences`, `study-state`, `kept-frames` |
| G. Widget logic through hand-made DOM fakes | 6 | 33 | `lesson-library`, `portrait-lifecycle`, `reading-return`, `fick-study-path`, `field-photo-view`, `flash-meter-check` |

**Not protected at all:**

- `app.js`: hash routing, all seven page renders, the click ladder, `updateControl`, `readNotebook`, `persist`, `syncNotebook`, the storage event, notebook and setup import and export end to end, print packets, focus and scroll handling.
- Anything in a real browser: markup validity, layout, CSS, focus (ARCH-10), drag on the plan canvas, dialogs, the lazy routes, GPU and software rendering to pixels.
- Module linking and boot (ARCH-01), the import graph (ARCH-03), asset references in general, external links.
- User journeys: lesson to lab and back, notes across reloads, kit to lab, reading room and return.

**Brittle by design:**

- Position pins: `lessons[33]`, `lessons[34]`, `lessons[45]`, `lessons[51]`, `lessons[52]` and lesson numbers 3, 21, 27, 31, 32, 34, 52, 53 in `classic-patterns.test.mjs`; "#39 is high-key" in `lesson-library.test.mjs:126-129`.
- Copy pins: 142 `assert.match` or `doesNotMatch` calls; `modifier-fit.test.mjs` has 16 regexes on advice sentences; `course.test.mjs:57` finds a section by its heading text `'Give the arms a deliberate shape'`.
- Markup pins: `assert.match(results.innerHTML,/Lesson <\/span>39<\/span>/)`.
- Hand-made DOM: `reading-return.test.mjs` builds about 50 lines of fake `location`, `history`, `document` and links per case. These tests are valuable for logic but say nothing about the real page.
- Shared module state between tests: `lesson-library` tests end by clicking Clear filters to reset `filters`.

I found no test that asserts on JavaScript source text; the `readFileSync` calls read images (WEBP signature) and SVG diagrams, which is legitimate.

**What to add, in order of value per hour:**

1. Boot smoke (prototype provided, 0.3 s).
2. Import graph guard (prototype provided), replaced after stamping by "exactly one stamp".
3. Five browser journeys with the software renderer, plus the lab focus check: lesson to lab and back with resume; note autosave, reload, export, import; kit creation reflected in the lab; reading room filter, study link, return; phone viewport switch without horizontal overflow.
4. Content schema test (section 10) and "every referenced asset exists, no orphans".
5. Unit tests for the notebook store and the lab state once extracted.

## 12. Tooling and delivery

**Today.** `package.json` has three scripts (`test`, `check`, `build:vendor`). The workflow `.github/workflows/pages.yml` has a `validate` job (checkout, `npm run check`, `node --test tests/*.test.mjs`, upload `dist`) and a `deploy` job on `main`. No `setup-node` (the README asks for Node 20 or later; there is no `engines` field or `.nvmrc`), no `npm ci`, no lint or format check, no browser, no size budget, no link check. `check.mjs` runs `node --check` on `dist/*.js` only. The deploy job checks out the repository although it only needs the artifact.

**Proposed pipeline** (still one workflow, still no bundler):

```yaml
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v4                      # or the current major
        with: { node-version: 22 }
      - run: npm ci                                    # needed only for format, lint and vendor check
      - run: npm run format:check && npm run lint
      - run: npm run check
      - run: npm test                                  # units + boot smoke + content schema + asset check
      - run: npm run build:vendor && git diff --exit-code dist/vendor
      - run: node scripts/build-site.mjs dist _site "${GITHUB_SHA::7}"   # copy, stamp, version.json, gzip sidecars
      - run: DIST=_site node --test tests/boot-smoke.test.mjs
      - run: node scripts/size-budget.mjs _site          # modules and bytes on the home page
      - uses: actions/upload-pages-artifact@v4
        with: { path: _site }
  browser:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci && npx playwright install --with-deps chromium
      - run: node --test e2e/                            # five journeys, software renderer
```

A separate weekly scheduled workflow should check the roughly 210 external URLs and open an issue; link rot must not block a push.

**Dependencies.** `npm outdated` on 2026-12-04: three 0.163.0 (latest 0.187.0), three-gpu-pathtracer 0.0.23 (0.0.30), three-mesh-bvh 0.7.4 (0.10.0), esbuild 0.24.2 (0.28.2). `npm audit`: one moderate advisory in esbuild's development server (GHSA-67mh-4wv8-2f99), not used here. Nothing shipped is flagged. The GPU renderer uses private fields of the path tracer and patches its shader text, with a guard that throws on mismatch and tests that exercise it, so the pin is deliberate and safe; an upgrade is a small project (ARCH-20).

**Release practice.** Commit subjects are full descriptive sentences, which is excellent raw material for a changelog. But there are no tags, no merge commits, no pull requests, and 45 commits reached `main` in one day. Recommendation in ARCH-15.

## 13. Repository health for a public resource

| Item | Status | Recommendation |
| --- | --- | --- |
| License for code | missing | `LICENSE` (MIT or Apache-2.0), `license` field |
| License for lessons and illustrations | missing | `LICENSE-CONTENT.md` (CC BY 4.0 or a variant), stated on the About page |
| Third-party provenance | strong: `ASSET_LICENSES.md` (162 lines), `dist/vendor/LICENSES.txt`, `dist/assets/characters/CC0-1.0.txt` | keep |
| Contribution guide, issue templates, code of conduct, security policy | missing | `CONTRIBUTING.md`, two issue templates (content error, bug); the rest when contributors appear |
| Guide for coding agents | missing; the rules are at QUALITY_PLAN.md:30-34 | `AGENTS.md`, under 80 lines |
| README | 214 lines, 4,277 words, title is the repository slug, no screenshot, 24 lines over 400 characters, layout table omits 37 of 67 dist files, never says that `dist/` is the hand-edited source | split by reader (ARCH-18) |
| `docs/QUALITY_PLAN.md` | 660 lines, 22,302 words, 67 headings: a short plan followed by a per-release log | keep lines 1 to 34 as the plan; move the record to `CHANGELOG.md` |
| Changelog, tags | missing | generate from commit subjects, tag releases |
| `.gitignore` | sensible; ignores exported notebooks and setups, which protects the owner's notes | add `_site/` once the stamp step exists |
| Formatter, linter, editor config | missing | `.editorconfig`, Prettier, ESLint |
| Weight | 287 tracked files, 28.0 MB; characters 23.6 MB; `.glb.gz` duplicates 10.05 MB; `.git` 22 MB for a 50-commit shallow clone | generate sidecars at deploy (ARCH-17) |
| Source folder name | the hand-edited source is called `dist/` | rename to `src/` when the stamp step produces the real output folder; agents are trained never to edit `dist` |

Suggested split of the docs by reader:

- `README.md` (under 120 lines): what it is, one screenshot, the live link, quick start, license, links.
- `docs/user-guide.md`: today's README lines 9 to 66 and the feature notes.
- `docs/architecture.md`: the module map and state table from section 7.
- `docs/content-guide.md`: how to add, reorder and illustrate a lesson.
- `AGENTS.md`: working rules, where things live, checks to run, formatting rules, "never write a `?v=`".
- `CHANGELOG.md`: the per-release record that is now inside `QUALITY_PLAN.md`.

## 14. Engineering roadmap: now, next, later

### Principles

1. The source folder is always directly servable. Local development never needs a build.
2. The deploy step may copy, stamp and compress. It never transforms code.
3. No framework. Standardise the patterns the best modules already use.
4. Every step is small, shippable alone and verified by a test that exists before the step.

### Target structure

```
src/                         today's dist/, renamed once the deploy step writes _site/
  index.html
  app/
    main.js                  boot: stores, router, global handlers
    router.js                route table: pattern, title, lazy page module, not-found
    store/notebook.js        load, validate, migrate, persist, tab sync (storage injected)
    store/lab-state.js       scene, selection, comparison, experiment start; pure updates
    store/preview.js         renderer and model preferences
    pages/                   home.js lesson.js lab.js kit.js journal.js reading.js about.js
    ui/                      html.js (esc, option, range), toast.js, frame-viewer.js
  lab/                       studio-plan.js studio-controls.js kept-frames.js ...
  render/                    portrait-renderer.js mesh-*.js simulator.js mannequin.js character-*.js
  core/                      light-math.js daylight-math.js camera.js room.js vec.js
  content/
    syllabus.js  schema.js  presets.js  text.js
    lessons/<id>.js          one record per lesson
    reading/                 reading map data
  styles/                    tokens.css base.css lesson.css lab.css kit.css reading.css print.css
  assets/  vendor/
tests/                       units, boot smoke, schema, assets, size budget
e2e/                         five browser journeys
scripts/                     build-site.mjs, build-vendor.mjs, render scripts
docs/                        architecture.md content-guide.md user-guide.md quality-plan.md
AGENTS.md CONTRIBUTING.md CHANGELOG.md LICENSE LICENSE-CONTENT.md
```

### Now (about one day in total; risk close to zero)

| Step | Effort | Risk | Verified by |
| --- | --- | --- | --- |
| Add boot smoke test and import graph guard to `tests/` | 1 hour | none: tests only | they pass on the current tree and fail on my two broken copies |
| Pin Node in CI (`setup-node`, `engines`), run `npm test` | 15 minutes | none | CI |
| `LICENSE`, `LICENSE-CONTENT.md`, `CONTRIBUTING.md`, `AGENTS.md` | 2 hours | none in code; needs the owner's decision | review |
| Failure placeholder and `<noscript>` in `index.html` | 1 hour | low | block one module in a browser |
| `version.json` and the reload prompt before lazy imports | 2 hours | low | a version skew script (not included) |
| Focus restore in `refreshControls` | 30 minutes | low | browser focus check |
| Validate saved setups on load; try/catch around page dispatch with a rescue panel | 2 hours | low | seed a bad setup |
| Stop committing `.glb.gz`; generate at deploy | 1 hour | low | LIVE lab still loads the sidecar |

### Next (one to three weeks of work; each step alone)

| Step | Effort | Risk | Verified by |
| --- | --- | --- | --- |
| One formatting commit (Prettier, ESLint, `.editorconfig`, `.git-blame-ignore-revs`) | half a day | low: 346 tests passed on my formatted copy | suite, boot smoke |
| Deploy-time stamp; delete all `?v=` | half a day | medium: changes the pipeline | boot smoke on `_site`, a browser pass (done on the prototype) |
| Five browser journeys in CI | 1 day | none | they run |
| Rename `dist/` to `src/` | 2 hours | low but touches every test import | suite |
| Notebook store out of `app.js`, with tests | 1 day | medium | new unit tests, journeys |
| Lab state out of `app.js`; pure updates replace `updateControl` | 2 days | medium | journeys, lab unit tests |
| Page modules and route table, lazy lab, kit, journal and about; not-found view; titles | 3 days | medium | boot smoke over 113 routes, journeys |
| Content schema; one record per lesson; syllabus; derived numbers | 3 to 4 days | medium | `deepEqual` of the assembled lessons before and after each move |
| Docs split; `CHANGELOG.md`; tags; version on the About page | 1 day | none | review |
| CI extras: vendor reproducibility, asset check, size budget, weekly link check | half a day | none | CI |

### Later (optional, larger)

| Step | Effort | Risk |
| --- | --- | --- |
| JSDoc typedefs and `tsc --checkJs` on core, stores and content | several days, incremental | low |
| Illustration provenance manifest and "open this picture in the lab" | several days | low |
| Split `styles.css` by area, expand the minified base layer, settle on four breakpoints | 2 days | medium (visual regressions; needs screenshots) |
| Renderer upgrade playbook and a first upgrade attempt | several days | medium to high (needs a real GPU) |
| Lesson bodies loaded on demand; index only on the home page | 2 days | low |
| Service worker for offline studio use | several days | medium; only after stamping and the reload check |
| Translation-ready content and UI strings | major | medium |

## Appendix: where everything is

Note for readers of this copy: this appendix lists the reviewer's working files. Only the screenshots that findings and reports cite (in [`../evidence/code-architecture/`](../evidence/code-architecture/)) and the three prototypes (in [`../extras/`](../extras/)) are included in the review folder.

All paths are under the reviewer's working folder.

- Running notes: `notes.md`.
- Prototypes the owner can copy: `../extras/boot-smoke.proto.test.mjs`, `../extras/import-graph.proto.test.mjs`, `../extras/stamp-site.proto.mjs`.
- Analysis scripts: `scripts/import-graph.mjs`, `graph-analysis.mjs`, `groups.mjs`, `line-metrics.mjs`, `ast-metrics.mjs`, `css-metrics.mjs`, `test-profile.mjs`, `lesson-id-scatter.mjs`, `version-churn.mjs`, `stale-url-history.mjs`, `diff-noise.mjs`, `unused-exports.mjs`, `crawl-live.mjs`.
- Browser scripts: `scripts/net-profile.cjs`, `skew-server.cjs`, `skew-demo.cjs`, `skew-live.cjs`, `skew-live-bounce.cjs`, `robustness.cjs`, `ci-gap-browser.cjs`, `stamped-browser.cjs`.
- Data: `data/import-graph.json`, `data/first-paint-closure.json`, `data/ast-metrics.json`, `data/line-metrics.json`, `data/test-profile.json`, `data/test-per-file.txt`, `data/version-churn.json`, `data/stale-url-history.json`, `data/diff-noise.json`, `data/skew-demo.json`, `data/robustness-*.json`, `data/net/*.json`, `data/eslint.json`, `data/jscpd/`, `data/live-snapshot/` (LIVE 0.7.51 modules), `data/tree-0.7.49/` (previous release exported with `git archive`).
- Screenshots: `shots/ci-gap-broken-import-blank-page.png`, `shots/blocked-module-live.png`, `shots/blocked-module-local.png`, `shots/corrupt-setup-journal-live.png`, `shots/corrupt-setup-journal-direct-live.png`, `shots/skew-B-1-reading-room-new-code-in-old-tab.png`, `shots/skew-B-2-after-clicking-study-link.png`, `shots/skew-live-bounce-after-click.png`.
- Scratch copies used for trials (never the repository): `tools/format-trial/`, `tools/ci-gap/`, `tools/ci-gap2/`, `tools/vendor-repro/`, `tools/stamped-site/`.

The repository itself was not modified: `git status --short` is empty and HEAD is still 622e4a3.
