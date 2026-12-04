# All findings (246)

Every finding from the ten reviewers, most severe first. IDs link to nothing on their own: open the reviewer's report and search for the ID to read the evidence and the proposed fix. The same data is in [`all-findings.json`](all-findings.json), which also lists the screenshots for each finding (stored in [`evidence/`](evidence/)).

ID prefixes: NOV novice, INT intermediate, EXA expert on lessons 1 to 18, EXB expert on lessons 19 to 36, EXC expert on lessons 37 to 53, SYL syllabus, UIV visual design, UIL Light lab interaction, ARCH architecture, BUG correctness.

Kinds: **defect** (something is wrong today), **improvement** (works, could be better), **idea** (new capability). Effort: S (under an hour or two), M (a day or so), L (several days), XL (a project).

## Critical (2)

| ID | Kind | Effort | Area | Finding | Report |
|---|---|---|---|---|---|
| BUG-01 | defect | S | bug | Opening a saved or imported setup silently replaces your kit and your rendering preference | [code-correctness](reports/code-correctness.md) |
| INT-01 | defect | S | bug | Opening a saved setup silently replaces my kit (later kit edits and whole inventories are lost) | [intermediate](reports/intermediate.md) |

## High (52)

| ID | Kind | Effort | Area | Finding | Report |
|---|---|---|---|---|---|
| ARCH-01 | improvement | S | testing-ci | CI can publish a blank site: nothing loads app.js before deploying | [code-architecture](reports/code-architecture.md) |
| ARCH-04 | improvement | M | code-quality | Half of all source file touches are mechanical ?v= bumps; generate the stamp at deploy time instead | [code-architecture](reports/code-architecture.md) |
| ARCH-05 | improvement | S | docs | No license for the code or the 53 lessons, so nobody can legally reuse, translate or contribute | [code-architecture](reports/code-architecture.md) |
| ARCH-06 | improvement | L | code-quality | One lesson is assembled from six id-keyed places across 18 modules; adding two lessons touched 27 text files | [code-architecture](reports/code-architecture.md) |
| ARCH-07 | improvement | L | code-quality | app.js is a 95 KB untested shell: 27 mutable module variables, 14 innerHTML templates, a 36-branch click ladder | [code-architecture](reports/code-architecture.md) |
| ARCH-08 | improvement | M | code-quality | Source form: 856 lines over 200 characters, diffs show 4.9 times more text than changed, no formatter or linter | [code-architecture](reports/code-architecture.md) |
| BUG-02 | defect | S | security | Security finding (detail sent to the owner privately) | [code-correctness](reports/code-correctness.md) |
| BUG-03 | defect | M | bug | Syncing two devices by export and import makes a differing note grow about 2.6 times per round trip | [code-correctness](reports/code-correctness.md) |
| EXC-01 | defect | M | simulator-fidelity | High-key lesson never shows high key, and the lab can show neither the goal nor the failure | [expert-creative](reports/expert-creative.md) |
| EXC-03 | improvement | L | pedagogy | Motion lesson has no rear-curtain sync, no figures for the owner's flashes, a subject too slow to test, and no motion in its picture | [expert-creative](reports/expert-creative.md) |
| EXA-01 | improvement | M | onboarding | No first flash frame: starting exposure and triggering are first taught in lesson 22 | [expert-foundations](reports/expert-foundations.md) |
| EXA-02 | improvement | M | curriculum | Lesson 02 is a RAW-analysis bench test of the two older speedlights, placed as the second lesson | [expert-foundations](reports/expert-foundations.md) |
| EXA-03 | improvement | M | pedagogy | Lesson 15 compares broad and short light unfairly (13 degree head turn, key mirrored about the camera) and never states the rule | [expert-foundations](reports/expert-foundations.md) |
| EXA-04 | defect | M | simulator-fidelity | No rendered eye has a catchlight and no skin has a highlight; the eye material is clamped rough | [expert-foundations](reports/expert-foundations.md) |
| EXA-05 | improvement | S | curriculum | No stand safety or rigging guidance in any lesson while lesson 01 raises a softbox to 2.30 m over a sitter | [expert-foundations](reports/expert-foundations.md) |
| EXA-07 | improvement | M | pedagogy | Lesson 06 demonstrates apparent size with a 65 to 80 cm swap that changes the portrait by under one level | [expert-foundations](reports/expert-foundations.md) |
| EXA-12 | improvement | L | curriculum | Posing block (lessons 09 to 14) teaches how to detect a pose change, not what the pose is for; merge and add the rules | [expert-foundations](reports/expert-foundations.md) |
| EXA-18 | improvement | M | curriculum | Path order scatters the classic one-light patterns (03, 15, 25, 52, 53) and repeats lesson 08 as lesson 20 | [expert-foundations](reports/expert-foundations.md) |
| EXA-26 | idea | L | feature | Publish "shot in the studio" photograph pairs beside the renders for the key comparisons | [expert-foundations](reports/expert-foundations.md) |
| EXB-01 | defect | M | content-accuracy | Reference "hair light" in lessons 32 and 34 is a low side kicker that lights forehead, temple, ear and nose | [expert-multilight](reports/expert-multilight.md) |
| EXB-02 | defect | M | content-accuracy | Loop and Rembrandt illustrations contradict the lesson definition because the reference key is only 22 degrees above the face | [expert-multilight](reports/expert-multilight.md) |
| EXB-04 | improvement | S | pedagogy | Lighting ratios are never named although lessons 27 to 30 teach everything except the word | [expert-multilight](reports/expert-multilight.md) |
| EXB-05 | improvement | M | curriculum | No lesson teaches triggering and group control for two to four flashes; the one paragraph is written only for the owner | [expert-multilight](reports/expert-multilight.md) |
| EXB-06 | improvement | L | simulator-fidelity | No rendered frame can show a catchlight and the irises render dark red | [expert-multilight](reports/expert-multilight.md) |
| EXB-25 | idea | L | pedagogy | Publish real photograph plates for the eight classic setups, shot on the owner kit | [expert-multilight](reports/expert-multilight.md) |
| SYL-01 | improvement | M | onboarding | No route from boxes to a first frame: exposure and triggering first appear at lesson 22 | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-02 | improvement | M | curriculum | Triggering guidance for the mixed four-flash kit is one paragraph and omits the transmitter, groups and the Sigma method | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-03 | improvement | S | curriculum | No safety teaching anywhere in 53 lessons | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-04 | defect | M | curriculum | Lesson order is the order of writing: capstone at 51, beginner patterns at 52 and 53, posing before exposure | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-06 | improvement | M | curriculum | No modules, prerequisites, core path or checkpoints: 53 lessons in one flat list | [expert-syllabus](reports/expert-syllabus.md) |
| INT-02 | idea | L | feature | The lab has no meter: no key to fill ratio, no per-light reading, no way to answer its own "how much darker" questions | [intermediate](reports/intermediate.md) |
| INT-04 | idea | M | feature | No lighting diagram or setup sheet can leave the lab | [intermediate](reports/intermediate.md) |
| INT-07 | improvement | M | onboarding | A three-light kit cannot run the three-point lesson without re-assigning slots, lesson by lesson | [intermediate](reports/intermediate.md) |
| INT-15 | improvement | M | curriculum | Lighting ratios are never named or taught, in the lessons or in the reading room | [intermediate](reports/intermediate.md) |
| NOV-01 | improvement | M | onboarding | No "before lesson 1" guide: how to fire the flash, camera mode and starting settings, sync speed, flash power | [novice](reports/novice.md) |
| NOV-02 | improvement | S | curriculum | Lesson 2 "Know your four lights" follows the first win and is about four flashes the newcomer does not own | [novice](reports/novice.md) |
| NOV-03 | improvement | M | mobile | On a phone the lab opened from a lesson shows no portrait on the first screen and the named control is two screens away | [novice](reports/novice.md) |
| NOV-05 | improvement | S | onboarding | Home hero does not say who the course is for, that it is free, what is needed, or that it is written around one specific kit | [novice](reports/novice.md) |
| UIL-01 | improvement | L | interaction | The lab opens on its chrome and the portrait is the smallest pane on screen | [ui-lab](reports/ui-lab.md) |
| UIL-02 | improvement | M | interaction | Nothing can be undone and several one-click actions destroy work | [ui-lab](reports/ui-lab.md) |
| UIL-03 | improvement | M | interaction | Dragging a light on the plan changes direction and distance together, with no guide, snap or readout | [ui-lab](reports/ui-lab.md) |
| UIL-04 | improvement | M | interaction | Lessons ask for exact values that the sliders cannot give: no typing, no reset, sub-pixel steps | [ui-lab](reports/ui-lab.md) |
| UIL-05 | improvement | M | feature | No instrument shows what each light contributes at the face: no key readout, ratio, meter or elevation angle | [ui-lab](reports/ui-lab.md) |
| UIL-06 | improvement | M | pedagogy | Lesson steps and the controls they name are never on one screen; steps have no state | [ui-lab](reports/ui-lab.md) |
| UIL-07 | improvement | M | mobile | On a phone, "Studio placement" hides the portrait, so lights are placed blind | [ui-lab](reports/ui-lab.md) |
| UIL-08 | improvement | S | interaction | A reload, a closed tab or opening a lesson lab discards the current experiment | [ui-lab](reports/ui-lab.md) |
| UIL-25 | idea | L | feature | Idea: per-light render buffers so on, off, solo, output and gel changes are instant | [ui-lab](reports/ui-lab.md) |
| UIV-01 | improvement | L | visual-design | The hero and all lesson imagery show one uncanny CG head with red-brown irises and no catchlights | [ui-visual](reports/ui-visual.md) |
| UIV-02 | improvement | L | navigation-ia | The lesson library is a flat wall of 53 identical text cards with no chapters, pictures or visible completion | [ui-visual](reports/ui-visual.md) |
| UIV-03 | improvement | M | visual-design | On lesson pages the figure and the experiment brief are below the fold behind utilities and a crowded action row | [ui-visual](reports/ui-visual.md) |
| UIV-04 | improvement | L | navigation-ia | The reading room renders 188 tall cards at once: 58 screens on desktop and 150 on a phone | [ui-visual](reports/ui-visual.md) |
| UIV-29 | idea | XL | product | Idea: pair each classic render with a real photograph shot on the owner kit | [ui-visual](reports/ui-visual.md) |

## Medium (143)

| ID | Kind | Effort | Area | Finding | Report |
|---|---|---|---|---|---|
| ARCH-02 | defect | S | bug | A tab left open across a release runs new lazy code inside the old shell; Reading room links to new lessons silently land on the home page | [code-architecture](reports/code-architecture.md) |
| ARCH-03 | defect | S | testing-ci | The hand-maintained ?v= scheme slipped in 0.7.50 (kept-frame-view.js changed under an unchanged URL) and no test guards it | [code-architecture](reports/code-architecture.md) |
| ARCH-09 | improvement | M | curriculum | Lesson numbers are array positions, so new lessons can only be appended: Butterfly and Split sit after the capstone as #52 and #53 | [code-architecture](reports/code-architecture.md) |
| ARCH-10 | defect | S | accessibility | Keyboard focus jumps to the top of the page after changing Modifier, Aim at or On in the lab | [code-architecture](reports/code-architecture.md) |
| ARCH-11 | defect | S | bug | Start-up is all or nothing and silent: one failed module request out of 45 leaves an empty page with no message | [code-architecture](reports/code-architecture.md) |
| ARCH-12 | defect | S | bug | Stored data is validated on import but not on load, and page renders have no error boundary: one malformed saved setup blanks Field notes and hides Export | [code-architecture](reports/code-architecture.md) |
| ARCH-13 | improvement | M | testing-ci | The 346 tests protect math, renderer internals and lesson data very well, but no user journey, and a fifth of them pin positions or copy | [code-architecture](reports/code-architecture.md) |
| ARCH-14 | improvement | S | testing-ci | CI hardening: pin Node, verify the vendor bundle, check assets, links, format and a size budget | [code-architecture](reports/code-architecture.md) |
| ARCH-15 | improvement | S | other | Every commit is a production release: 45 on one day, a median 9 minutes apart, no tags, no changelog, version invisible in the UI | [code-architecture](reports/code-architecture.md) |
| ARCH-16 | improvement | M | performance | The home page statically loads the whole application: 44 modules and 578 KB of source, a quarter of it lab, kit and fallback renderer code | [code-architecture](reports/code-architecture.md) |
| ARCH-17 | improvement | S | performance | 10 MB of duplicate .glb.gz files are committed and deployed although GitHub Pages already gzips .glb | [code-architecture](reports/code-architecture.md) |
| ARCH-18 | improvement | M | docs | Docs: README is a 4,277 word hybrid, QUALITY_PLAN.md is a 22,302 word log, and there is no short guide for contributors or coding agents | [code-architecture](reports/code-architecture.md) |
| ARCH-22 | idea | M | testing-ci | Idea: an illustration provenance manifest so a lesson setup cannot drift from its picture | [code-architecture](reports/code-architecture.md) |
| ARCH-23 | idea | M | code-quality | Idea: type checking without a build step (JSDoc typedefs plus tsc --checkJs in CI) | [code-architecture](reports/code-architecture.md) |
| ARCH-24 | idea | XL | feature | Idea: make the course translatable; today English prose is embedded in logic, markup and tests | [code-architecture](reports/code-architecture.md) |
| BUG-04 | defect | S | bug | Typing a room dimension applies every keystroke, so an interim digit permanently moves the camera and lights | [code-correctness](reports/code-correctness.md) |
| BUG-05 | defect | S | navigation-ia | Back and Forward always land at the top of the page, so you lose your place in the 53 lesson library | [code-correctness](reports/code-correctness.md) |
| BUG-06 | defect | M | bug | Only one experiment is kept in memory: Back then Forward replaces a free lab experiment with a lesson reference | [code-correctness](reports/code-correctness.md) |
| BUG-07 | defect | S | bug | When browser storage fails, Mark lesson complete, Save kit and Import still report success | [code-correctness](reports/code-correctness.md) |
| BUG-08 | defect | S | bug | One malformed saved setup in storage stops Field notes from rendering and locks you out of Export notebook | [code-correctness](reports/code-correctness.md) |
| BUG-09 | defect | S | bug | Setups that pass import validation can still crash the lab for the rest of the session | [code-correctness](reports/code-correctness.md) |
| BUG-10 | defect | S | bug | The app can export notebooks that its own import refuses | [code-correctness](reports/code-correctness.md) |
| BUG-11 | defect | S | bug | If any one of the 44 startup modules fails to load, the page is blank with no message | [code-correctness](reports/code-correctness.md) |
| BUG-12 | defect | M | bug | Stalled downloads never time out, and a failed model download gives no reason and no retry | [code-correctness](reports/code-correctness.md) |
| BUG-16 | improvement | S | interaction | The kit editor discards an unsaved draft on navigation without warning | [code-correctness](reports/code-correctness.md) |
| BUG-19 | improvement | S | security | No Content Security Policy: a tested meta policy runs the whole app with zero violations | [code-correctness](reports/code-correctness.md) |
| BUG-23 | improvement | M | testing-ci | app.js (95 KB: router, every HTML sink, lab state) has no automated test, and CI never opens a browser | [code-correctness](reports/code-correctness.md) |
| BUG-24 | idea | M | feature | Autosave the current experiment per lesson so reload, Back and Forward resume it | [code-correctness](reports/code-correctness.md) |
| BUG-25 | idea | L | feature | One normalizeScene() choke point, then shareable setup links instead of files | [code-correctness](reports/code-correctness.md) |
| EXC-02 | defect | S | curriculum | Learning path ends capstone, then butterfly, then split | [expert-creative](reports/expert-creative.md) |
| EXC-04 | improvement | S | content-accuracy | HSS lesson never says that Auto FP changes how shutter speed affects flash, and offers no ND alternative | [expert-creative](reports/expert-creative.md) |
| EXC-05 | improvement | S | content-accuracy | Butterfly lesson gives no way to hold a softbox on the lens axis; boom and sandbag are never mentioned | [expert-creative](reports/expert-creative.md) |
| EXC-06 | defect | M | simulator-fidelity | Hair light D is placed as a low side kicker: reference pictures show a hot ear and a lit nose that the captions ignore | [expert-creative](reports/expert-creative.md) |
| EXC-07 | improvement | M | simulator-fidelity | No eye in the lesson illustrations has a catchlight, and irises render maroon | [expert-creative](reports/expert-creative.md) |
| EXC-08 | improvement | S | content-accuracy | Kit fit gaps in lessons 37 to 53: gels, barn doors, speedlights inside softboxes, modeling lamp, missing items | [expert-creative](reports/expert-creative.md) |
| EXC-09 | improvement | S | content-accuracy | High key withholds the working starting point for a white background | [expert-creative](reports/expert-creative.md) |
| EXC-10 | improvement | S | content-accuracy | Low key never mentions negative fill or moving the key closer | [expert-creative](reports/expert-creative.md) |
| EXC-11 | improvement | M | pedagogy | Capstone is two unrelated assignments and stops short of a creative project | [expert-creative](reports/expert-creative.md) |
| EXC-12 | improvement | M | curriculum | Black and white is taught as a channel-mixer exercise on a render, not as lighting | [expert-creative](reports/expert-creative.md) |
| EXC-13 | improvement | L | curriculum | Per-lesson scorecard and verdicts for lessons 37 to 53, with illustration notes | [expert-creative](reports/expert-creative.md) |
| EXC-14 | improvement | S | content-accuracy | Statements in lessons 37 to 53 that mislead by hedging, omission or mismatch with their picture | [expert-creative](reports/expert-creative.md) |
| EXC-15 | idea | L | feature | Real photograph slots, a fault gallery and brief cards for the creative block | [expert-creative](reports/expert-creative.md) |
| EXA-06 | defect | S | simulator-fidelity | Lab accepts a 65 cm softbox centred 10 cm below the ceiling; the 2.30 m height in lessons 01 and 04 cannot be reached in a 2.4 m room | [expert-foundations](reports/expert-foundations.md) |
| EXA-08 | defect | M | content-accuracy | Pose "Three-quarter turn" is a rigid 25 degree body turn with the head 13 degrees off camera | [expert-foundations](reports/expert-foundations.md) |
| EXA-09 | defect | S | content-accuracy | Pose "Chin forward and down" only pitches the head down 9 degrees; the picture shows a tuck | [expert-foundations](reports/expert-foundations.md) |
| EXA-10 | improvement | S | content-accuracy | Reference key is low for the patterns it names and the height rule is given in centimetres | [expert-foundations](reports/expert-foundations.md) |
| EXA-11 | defect | M | visual-design | Lesson 11 illustrations show a fur-like banded shadow on the forearm and hooked, splayed fingers | [expert-foundations](reports/expert-foundations.md) |
| EXA-13 | improvement | M | pedagogy | Lesson 16 shows perspective with a pair that differs by about 8 percent and gives camera height one clause | [expert-foundations](reports/expert-foundations.md) |
| EXA-14 | improvement | M | pedagogy | Feathering study moves a dark wall by about half a stop; no vertical feathering or feathering toward a reflector | [expert-foundations](reports/expert-foundations.md) |
| EXA-15 | improvement | M | simulator-fidelity | Lesson pictures use the direct-light engine: shadows are RGB 0 and differ from the default lab view and from a real room | [expert-foundations](reports/expert-foundations.md) |
| EXA-16 | improvement | L | visual-design | Only two pale faces: no deeper skin tones and no way to show how highlights carry form on them | [expert-foundations](reports/expert-foundations.md) |
| EXA-17 | improvement | M | simulator-fidelity | Lab never shows stands or modifiers in the camera view, so 0 degree exercises in lessons 03 and 09 fail on a real set | [expert-foundations](reports/expert-foundations.md) |
| EXA-19 | defect | S | docs | References in lessons 04, 08 and 18 deep-link to a full PDF of a commercial book on a personal website | [expert-foundations](reports/expert-foundations.md) |
| EXA-20 | improvement | S | pedagogy | Exercises assume a patient sitter; no stand-in, tripod or large-screen review advice; durations ignore the studio half | [expert-foundations](reports/expert-foundations.md) |
| EXA-21 | improvement | M | writing | Lesson 10 body text is written as lab control instructions | [expert-foundations](reports/expert-foundations.md) |
| EXA-27 | idea | L | feature | Add a "sitter’s view" inset and a catchlight clock to the lab | [expert-foundations](reports/expert-foundations.md) |
| EXA-28 | idea | M | curriculum | Add one reference lesson on corrective lighting and posing | [expert-foundations](reports/expert-foundations.md) |
| EXB-03 | defect | S | content-accuracy | The "rear flash" in the flare lesson stands beside the sitter and draws a broad patch, not a rim | [expert-multilight](reports/expert-multilight.md) |
| EXB-07 | improvement | M | pedagogy | "Balance a window with one flash" demonstrates a flash that overpowers the window by about 2.6 stops from the same side | [expert-multilight](reports/expert-multilight.md) |
| EXB-08 | improvement | S | pedagogy | Clamshell lesson: lower box sits below normal stand height, no reflector option, no boom or sandbag note, and butterfly is taught 21 lessons later | [expert-multilight](reports/expert-multilight.md) |
| EXB-09 | improvement | S | content-accuracy | SN-04 lesson asks for a monolight hidden at face height behind the head and never mentions the snoot honeycomb | [expert-multilight](reports/expert-multilight.md) |
| EXB-10 | improvement | S | pedagogy | Metering lesson needs both dome conventions, a no-meter shortcut and its record table on screen | [expert-multilight](reports/expert-multilight.md) |
| EXB-11 | improvement | S | pedagogy | Two equal softboxes at plus and minus 65 degrees is cross (copy) lighting and the lesson never says so | [expert-multilight](reports/expert-multilight.md) |
| EXB-12 | improvement | S | pedagogy | Flare lesson omits the lens hood, the look-back test and the barn doors already in the AK-R1 kit | [expert-multilight](reports/expert-multilight.md) |
| EXB-13 | improvement | S | pedagogy | Exposure lesson lacks the Zf and Godox details that decide whether the first frame works | [expert-multilight](reports/expert-multilight.md) |
| EXB-14 | improvement | S | pedagogy | Bounce lesson should start with the frame that needs the most power and flag the flash head | [expert-multilight](reports/expert-multilight.md) |
| EXB-15 | improvement | M | curriculum | Teaching order: stops before falloff, butterfly before clamshell, and several small merges | [expert-multilight](reports/expert-multilight.md) |
| EXB-16 | improvement | S | curriculum | No grip or sitter safety advice anywhere in the course | [expert-multilight](reports/expert-multilight.md) |
| EXB-17 | improvement | M | simulator-fidelity | Lesson pictures are made with the weaker engine: black shadow sides, hard edges and a display curve that flattens ratios | [expert-multilight](reports/expert-multilight.md) |
| EXB-21 | improvement | S | product | Five lesson reference lists and thirteen reading assignments link to a full book PDF on a personal web site | [expert-multilight](reports/expert-multilight.md) |
| EXB-24 | idea | L | feature | Add a meter to the lab: per-light readings and a live lit to shadow ratio | [expert-multilight](reports/expert-multilight.md) |
| EXB-26 | idea | M | feature | A phone-sized set card for every multi-light lesson, with the record table as saved fields | [expert-multilight](reports/expert-multilight.md) |
| EXB-27 | idea | M | curriculum | Two missing lessons: spectacles without glare, and "the flash did not fire" | [expert-multilight](reports/expert-multilight.md) |
| SYL-05 | improvement | S | pedagogy | Lesson 2 is a kit bench test that needs RAW analysis and accessories not yet introduced | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-07 | improvement | M | curriculum | Near-duplicate and very thin lessons: 8 repeats 20, 29 repeats a step of 27, 11 to 14 are four short notes | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-08 | idea | L | curriculum | Coverage map: strong on light quality and separation, silent on skin tones, groups, full length and workflow | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-09 | improvement | M | curriculum | Exposure tools are assumed, not taught: no meter basics, no histogram method, no ratio notation | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-10 | defect | S | writing | The shorthand 'XR' and 'SR adapter' is never defined and the product names never appear | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-12 | improvement | M | curriculum | The outdoor and HSS lesson uses an on-camera SB-5000 and leaves off-camera HSS with the AD300Pro II as homework | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-13 | improvement | M | feature | Your kit records lights and softboxes but not the stands, brackets, transmitter and receiver the lessons depend on | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-14 | improvement | L | product | 29 of 53 lessons are written around one person's kit in the body text | [expert-syllabus](reports/expert-syllabus.md) |
| INT-03 | idea | L | feature | Relative EV cannot be turned into power fractions or meter readings for my lights (no calibration in Your kit) | [intermediate](reports/intermediate.md) |
| INT-05 | improvement | M | feature | The printed lesson is a reprint of the lesson text, not a sheet to work from at the light stand | [intermediate](reports/intermediate.md) |
| INT-08 | improvement | M | onboarding | Your kit can describe only two softboxes and two snoot names: no umbrella, gridded reflector, dish or modifier list | [intermediate](reports/intermediate.md) |
| INT-09 | idea | L | simulator-fidelity | No reflectors, V-flats, flags or wall bounce in the lab, so reflector fill and negative fill cannot be planned | [intermediate](reports/intermediate.md) |
| INT-10 | improvement | M | feature | My room is forgotten: every recipe and every lesson resets the lab to 5.0 x 4.8 x 2.8 m | [intermediate](reports/intermediate.md) |
| INT-11 | improvement | M | simulator-fidelity | No clearance or line-of-sight check when my larger modifiers replace the reference boxes | [intermediate](reports/intermediate.md) |
| INT-12 | defect | S | bug | First click on Full setup / Without / Only does nothing right after typing a room dimension | [intermediate](reports/intermediate.md) |
| INT-13 | improvement | M | curriculum | No way in for someone past the basics: no levels or tracks, and 'Continue learning' always returns to lesson 01 | [intermediate](reports/intermediate.md) |
| INT-14 | defect | S | navigation-ia | Lesson and reading search match substrings without ranking, so multi-word lighting terms return dozens of unrelated hits | [intermediate](reports/intermediate.md) |
| INT-16 | improvement | M | simulator-fidelity | High-key step 4 asks me to stop "before contrast and edges become washed out", but nothing on the subject changes | [intermediate](reports/intermediate.md) |
| INT-17 | improvement | L | simulator-fidelity | Hair and rim accents barely register in the lab, and neither renderer shows catchlights | [intermediate](reports/intermediate.md) |
| INT-18 | improvement | S | interaction | Exact values the exercises ask for cannot be set by dragging; there is no numeric entry for light distance, height or output | [intermediate](reports/intermediate.md) |
| INT-19 | improvement | M | feature | Kept frames: two slots, flip view only, gone on reload, not saved with a setup | [intermediate](reports/intermediate.md) |
| INT-20 | improvement | M | writing | With my kit active, lesson prose and reading tags still describe the owner's four flashes | [intermediate](reports/intermediate.md) |
| INT-21 | improvement | S | navigation-ia | Reading room: 188 cards in one long list in data order, with the level shown but not filterable | [intermediate](reports/intermediate.md) |
| INT-23 | idea | M | seo-sharing | A setup cannot be shared by link; sharing means sending a JSON file through Field notes | [intermediate](reports/intermediate.md) |
| INT-27 | improvement | S | other | Check the rights for the linked full-book PDF of Christopher Grey's Studio Lighting Techniques | [intermediate](reports/intermediate.md) |
| INT-28 | idea | M | feature | Close the loop: compare the lab frame with my real photograph for any saved setup | [intermediate](reports/intermediate.md) |
| NOV-04 | improvement | S | pedagogy | Lessons 1 and 4 lack the "Find A’s direction" jump button that lesson 3 already has | [novice](reports/novice.md) |
| NOV-06 | defect | S | mobile | Primary hero button wraps onto four lines on phones narrower than 430 px | [novice](reports/novice.md) |
| NOV-07 | improvement | M | writing | No glossary: definitions now exist in lesson introductions but arrive late or never, and home and lab still speak jargon | [novice](reports/novice.md) |
| NOV-08 | improvement | S | curriculum | No safety or space guidance for a real softbox, and lesson 1 asks for a 2.30 m light without mentioning the ceiling | [novice](reports/novice.md) |
| NOV-09 | improvement | L | visual-design | Study faces feel uncanny (brick red irises, no catchlights) and the site shows no real photograph of the goal | [novice](reports/novice.md) |
| NOV-10 | improvement | M | interaction | Free play in the lab does not reward a newcomer: default framing makes the face tiny and recipes look alike | [novice](reports/novice.md) |
| NOV-11 | improvement | S | pedagogy | Lesson 1 asks to compare with "the starting frame" but never tells the learner to keep one | [novice](reports/novice.md) |
| NOV-12 | improvement | L | feature | Your kit is framed around the example gear and the course only half adapts to a one-light kit | [novice](reports/novice.md) |
| NOV-15 | improvement | S | writing | Owner-specific wording leaks into public text ("confirmed by the owner", "your XR", "on the Nikon Zf") | [novice](reports/novice.md) |
| NOV-16 | improvement | M | navigation-ia | Home library is 23 phone screens of 53 equal cards with no stages and no one-flash path | [novice](reports/novice.md) |
| NOV-17 | improvement | M | mobile | On a phone "Studio placement" hides the portrait, so dragging a light is blind | [novice](reports/novice.md) |
| NOV-18 | improvement | M | writing | Lab labels and helper text address power users at first contact, and the lab has several names | [novice](reports/novice.md) |
| NOV-25 | idea | M | feature | Idea: finish lesson 1 with the learner's own photo beside the render | [novice](reports/novice.md) |
| NOV-26 | idea | M | feature | Idea: let the lab notice when an exercise step is completed | [novice](reports/novice.md) |
| UIL-09 | improvement | L | interaction | Comparing costs a full render each time, and kept frames store the picture but not the setup | [ui-lab](reports/ui-lab.md) |
| UIL-10 | improvement | M | interaction | "Expand view" enlarges the plan but covers the portrait and the inspector, with no readouts | [ui-lab](reports/ui-lab.md) |
| UIL-11 | defect | S | accessibility | Keyboard focus is lost after toggling a light, changing the modifier or selecting a light | [ui-lab](reports/ui-lab.md) |
| UIL-12 | improvement | M | interaction | The inspector scrolls inside the page: three to eight light controls hide below an inner fold | [ui-lab](reports/ui-lab.md) |
| UIL-13 | defect | S | interaction | In "B only" view the legend and plan show the key as off while its chip says On | [ui-lab](reports/ui-lab.md) |
| UIL-14 | improvement | M | navigation-ia | Saving and reopening a setup happens on another page; header links look like buttons | [ui-lab](reports/ui-lab.md) |
| UIL-15 | improvement | S | interaction | Camera controls live in three places and Framing silently overwrites a custom camera | [ui-lab](reports/ui-lab.md) |
| UIL-16 | defect | S | interaction | The lesson "Find" shortcut scrolls to the control but gives mouse users no visible highlight | [ui-lab](reports/ui-lab.md) |
| UIL-17 | improvement | M | mobile | Phone inspector is a long column of full-width sliders in the scroll path with 18 px switches | [ui-lab](reports/ui-lab.md) |
| UIL-18 | improvement | M | interaction | The lab has no keyboard shortcuts and the plan canvas cannot take focus | [ui-lab](reports/ui-lab.md) |
| UIL-19 | improvement | M | interaction | Plan navigation: zoom without pan, a crowded 3D view, and overlapping icons where the selected light loses | [ui-lab](reports/ui-lab.md) |
| UIL-20 | improvement | M | visual-design | Between 721 and 1100 px wide the plan and portrait become either-or although both would fit | [ui-lab](reports/ui-lab.md) |
| UIL-26 | idea | M | pedagogy | Idea: a change tracker that shows what differs from the start and warns about a second variable | [ui-lab](reports/ui-lab.md) |
| UIL-27 | idea | L | feature | Idea: a light dome control for direction and elevation, and dragging on the portrait | [ui-lab](reports/ui-lab.md) |
| UIV-05 | improvement | L | code-quality | Design tokens have drifted: 9 color tokens against 82 hex literals, 31 rendered font sizes, 25 button renderings | [ui-visual](reports/ui-visual.md) |
| UIV-06 | defect | S | bug | Four name fields in the kit editor render as unstyled browser-default inputs | [ui-visual](reports/ui-visual.md) |
| UIV-07 | defect | S | bug | The "Matte target in frame" diagram in lesson 02 renders 760 px wide instead of the intended 420 px | [ui-visual](reports/ui-visual.md) |
| UIV-08 | defect | S | seo-sharing | No favicon, no social preview image, and five destinations share one tab title | [ui-visual](reports/ui-visual.md) |
| UIV-09 | defect | S | bug | Printing any page that is not a lesson produces a blank sheet | [ui-visual](reports/ui-visual.md) |
| UIV-10 | improvement | S | visual-design | Reading measure is 88 to 107 characters per line on desktop and 25 inside the experiment brief | [ui-visual](reports/ui-visual.md) |
| UIV-11 | improvement | M | navigation-ia | Course wayfinding is a flat rail of 53 numbered links, and the numbering puts two beginner patterns after the capstone | [ui-visual](reports/ui-visual.md) |
| UIV-12 | improvement | M | navigation-ia | Navigation labels, page headings, tab titles and routes use different names for the same places | [ui-visual](reports/ui-visual.md) |
| UIV-13 | improvement | M | visual-design | Lesson renders are 400x500 px with no srcset, so they are upscaled 1.86x on high-density screens | [ui-visual](reports/ui-visual.md) |
| UIV-14 | improvement | M | visual-design | Two illustration systems: 17 cream diagrams with Arial and 8 dark diagrams with DejaVu Sans | [ui-visual](reports/ui-visual.md) |
| UIV-15 | improvement | M | visual-design | Heading levels have no stable size: H1 at 72, 56, 54 and 30 px; H2 at 43, 26.4, 25.6 and 23 px | [ui-visual](reports/ui-visual.md) |
| UIV-16 | improvement | M | visual-design | Cyan means link, metadata, status and focus at once, and card surfaces separate from the page at only 1.10:1 | [ui-visual](reports/ui-visual.md) |
| UIV-22 | improvement | S | visual-design | Right, wrong and completed states are signalled only by a 1 px border or a small grey check | [ui-visual](reports/ui-visual.md) |
| UIV-24 | improvement | S | onboarding | Two of the four featured Classic setups (#32 and #34) open with a disabled primary button for a first-time visitor | [ui-visual](reports/ui-visual.md) |
| UIV-26 | improvement | M | interaction | Opened from a lesson at 1280x720, the lab shows only 117 of 378 px of the portrait on the first screen | [ui-visual](reports/ui-visual.md) |
| UIV-30 | idea | L | feature | Idea: generate a small top-view lighting glyph per lesson and use it as the picture on cards, rail and notes | [ui-visual](reports/ui-visual.md) |

## Low (49)

| ID | Kind | Effort | Area | Finding | Report |
|---|---|---|---|---|---|
| ARCH-19 | improvement | S | navigation-ia | Unknown routes are handled three different ways and four pages share the generic document title | [code-architecture](reports/code-architecture.md) |
| ARCH-20 | improvement | M | code-quality | Renderer libraries are pinned 24 three.js releases behind and patched through private fields and shader string replacement | [code-architecture](reports/code-architecture.md) |
| ARCH-21 | improvement | S | code-quality | Small duplication and layering smells: esc x4, clamp x9, two option() helpers with different escaping, a colour constant living in the fallback renderer | [code-architecture](reports/code-architecture.md) |
| BUG-13 | defect | S | bug | Lesson 17 reference scene puts light C 10 cm behind the back wall | [code-correctness](reports/code-correctness.md) |
| BUG-14 | defect | S | bug | Floating point artifacts in slider limits, and sliders that disagree with their readouts | [code-correctness](reports/code-correctness.md) |
| BUG-15 | defect | S | interaction | Two light controls can show something the scene does not use | [code-correctness](reports/code-correctness.md) |
| BUG-17 | defect | M | bug | Two tabs: simultaneous edits to one note, and a stale kit editor, resolve by silent last writer wins | [code-correctness](reports/code-correctness.md) |
| BUG-18 | defect | S | bug | The last 300 ms of typing in a note is lost on reload or tab close | [code-correctness](reports/code-correctness.md) |
| BUG-20 | improvement | S | security | Export setup includes your whole kit inventory and notes without saying so | [code-correctness](reports/code-correctness.md) |
| BUG-21 | defect | S | writing | Import errors show raw JavaScript engine messages | [code-correctness](reports/code-correctness.md) |
| BUG-22 | defect | S | code-quality | Renderer recovery has no final failure state: a latent unbounded retry loop and a promise that never settles | [code-correctness](reports/code-correctness.md) |
| EXA-22 | improvement | M | simulator-fidelity | Figures are about 1.34 m tall standing "sitters"; "Upper body" framing shows knees to head | [expert-foundations](reports/expert-foundations.md) |
| EXA-23 | improvement | S | pedagogy | Lesson 07 looks for the front diffuser’s effect at the shadow edge, where it is smallest | [expert-foundations](reports/expert-foundations.md) |
| EXA-24 | improvement | S | pedagogy | No practical method for laying out angles and distances on a real floor | [expert-foundations](reports/expert-foundations.md) |
| EXA-25 | improvement | S | pedagogy | Quizzes are correct but several can be answered without reading the lesson | [expert-foundations](reports/expert-foundations.md) |
| EXB-18 | defect | S | docs | Lesson 25 lists the same reference URL twice and has no loop reference | [expert-multilight](reports/expert-multilight.md) |
| EXB-19 | improvement | S | writing | Framing names are one notch off trade usage ("Head and shoulders" is a half-length frame) | [expert-multilight](reports/expert-multilight.md) |
| EXB-20 | improvement | S | content-accuracy | "The S65T grid" and "its deflector plate" are optional purchases, not box contents | [expert-multilight](reports/expert-multilight.md) |
| EXB-22 | improvement | S | pedagogy | Background and accent lessons need three working numbers: zoom, background tone against the key, and where the bright side goes | [expert-multilight](reports/expert-multilight.md) |
| EXB-23 | improvement | S | pedagogy | The modelling lamp is never used as a teaching tool in lessons 19 to 36 | [expert-multilight](reports/expert-multilight.md) |
| EXB-28 | improvement | S | interaction | First-time visitors to the three-light and four-light lessons find the primary "Add ... to my setup" button disabled | [expert-multilight](reports/expert-multilight.md) |
| SYL-11 | improvement | S | content-accuracy | Lessons 25, 35 and 38 assume an S65T grid that is an optional extra | [expert-syllabus](reports/expert-syllabus.md) |
| SYL-15 | improvement | S | content-accuracy | Equipment fact check: no wrong specification found, but seven items are incomplete or rest on one source | [expert-syllabus](reports/expert-syllabus.md) |
| INT-06 | defect | S | bug | Print handout names two softbox sizes for the same light when a custom kit is active | [intermediate](reports/intermediate.md) |
| INT-22 | improvement | S | feature | Saved setups in Field notes show only a name, a count and a date | [intermediate](reports/intermediate.md) |
| INT-24 | improvement | S | visual-design | 'Head and shoulders' framing is waist-up, so the face where fill and clamshell are judged is about 100 px wide | [intermediate](reports/intermediate.md) |
| INT-25 | defect | S | navigation-ia | 'Illustrated only' filter no longer filters anything (53 of 53) | [intermediate](reports/intermediate.md) |
| INT-26 | improvement | S | other | Small frictions noticed along the way (kit count menu, completion, reference hair tone, readout precision, em dashes in UI) | [intermediate](reports/intermediate.md) |
| NOV-13 | defect | S | bug | "How many lights do you use?" snaps back to "2 lights" after starting a one-light blank kit | [novice](reports/novice.md) |
| NOV-14 | defect | S | visual-design | Four kit modifier name fields are unstyled and look disabled | [novice](reports/novice.md) |
| NOV-19 | improvement | S | mobile | Exact slider targets are hard to hit with a finger: one pixel is 1.1 degrees and there is no nudge control | [novice](reports/novice.md) |
| NOV-20 | improvement | S | interaction | Distance slider thumb jumps when Direction changes although the distance value stays 1.13 m | [novice](reports/novice.md) |
| NOV-21 | improvement | S | navigation-ia | "Continue learning" does not name the next lesson, and a second device starts from zero with no pointer to the notebook import | [novice](reports/novice.md) |
| NOV-22 | improvement | S | mobile | Lesson pages on a phone still start with two rows of tools, and "at a glance" names lab controls before the lab is introduced | [novice](reports/novice.md) |
| NOV-23 | improvement | S | navigation-ia | Reading room has no beginner starting point or level filter | [novice](reports/novice.md) |
| NOV-24 | improvement | S | seo-sharing | Shared links have no preview image or summary tags, and the site has no favicon | [novice](reports/novice.md) |
| UIL-21 | defect | S | interaction | "Keep frame" during refinement stores a blocky draft and reports success without a draft label | [ui-lab](reports/ui-lab.md) |
| UIL-22 | improvement | S | navigation-ia | Lesson mode sticks to the plain "Light lab" route and has no exit that keeps the setup | [ui-lab](reports/ui-lab.md) |
| UIL-23 | defect | S | visual-design | The "Plan zoom" dropdown arrow is drawn over the label "Fit room" | [ui-lab](reports/ui-lab.md) |
| UIL-24 | improvement | S | interaction | Batch of small clarity issues in status wording, labels, units and control feedback | [ui-lab](reports/ui-lab.md) |
| UIV-17 | defect | S | visual-design | The primary button has no hover and no pressed state, and no stylesheet has an :active rule | [ui-visual](reports/ui-visual.md) |
| UIV-18 | defect | S | visual-design | Text items in button rows sit 12 to 13 px above the centre line, and neighbours are 4 to 5 px apart | [ui-visual](reports/ui-visual.md) |
| UIV-19 | defect | S | visual-design | The home progress label reads "Your learning journey0 / 53" because the label and count have no gap | [ui-visual](reports/ui-visual.md) |
| UIV-20 | defect | S | interaction | The "Illustrated only" filter changes nothing and "Illustrated" appears on all 53 cards | [ui-visual](reports/ui-visual.md) |
| UIV-21 | defect | S | visual-design | Reading room filter panel: rows 52 px apart, "Clear filters" 19 px lower than its row, "broncolor" sorted last | [ui-visual](reports/ui-visual.md) |
| UIV-23 | defect | M | navigation-ia | Unknown addresses are handled in four different ways, and #nope shows the home page with no message | [ui-visual](reports/ui-visual.md) |
| UIV-25 | improvement | S | visual-design | The global header is 104 px, not sticky, has three phone layouts, and the first screen carries five taglines | [ui-visual](reports/ui-visual.md) |
| UIV-27 | defect | S | bug | The lab "Plan zoom" select draws its chevron over its own label "Fit room" | [ui-visual](reports/ui-visual.md) |
| UIV-28 | improvement | M | visual-design | Field notes shows text-only entries: duplicate names, mixed date formats, no thumbnails, and empty states with no action | [ui-visual](reports/ui-visual.md) |

