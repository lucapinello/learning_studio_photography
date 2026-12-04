> Part of the [site review of 4 December 2026](../README.md). Reviewer: **UI and visual designer** (site-wide look, layout, information architecture). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 64 screenshots this report cites are in [`../evidence/ui-visual/`](../evidence/ui-visual/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Learning Studio Photography: visual design, design system and information architecture review

Reviewer: a simulated UI and visual designer (finding prefix UIV)
Review date: 2026-12-04. Target: the LIVE site, with the repository checkout as reference.

---

## 1. Who I am and what I did

In this role I am a principal product designer with 14 years in design systems, editorial layout and learning products, and I have led redesigns of content-heavy educational sites and creative tools. I judge typography, hierarchy, spacing, color, imagery, information architecture and consistency, and I turn every criticism into something a developer can build.

**What I exercised**

- **Origin.** Everything below was captured or measured on LIVE (`https://lucapinello.github.io/learning_studio_photography/`). I used LOCAL only to confirm that a result comes from the code and not from network noise.
- **Version note, important.** LIVE changed under me. My first desktop screenshots (about 04:16 UTC) were served by `app.js?v=0.7.50`. From about 04:20 UTC LIVE served `v=0.7.51` (a new `lesson-introductions.js`, longer lesson ledes, a narrow-screen header tweak in `styles.css`). The repository checkout is still 0.7.50, so the brief's statement that LIVE is byte-identical to `dist/` was no longer true by the end of my session. I downloaded the changed live files and diffed them: nothing in the diff touches a finding in this report. I then re-verified every defect in one scripted pass on LIVE 0.7.51 at 04:41 UTC (`recheck-live.json`) and on LOCAL 0.7.50 (`recheck-local.json`). The two result sets are identical for every defect.
- **Viewports.** Desktop 1440x900, laptop 1280x720 and tablet 820x1180, each as a first-time visitor (empty storage, cold cache), with first-screen plus sectioned or full-page captures. A phone (390x844) glance for consistency only. A lab glance only (software renderer).
- **Routes.** `#learn` (hero, Classic setups, lesson library); `#lesson/first-observation`, `#lesson/classic-shaping` and `#lesson/high-key` in depth; figure and action-row checks on 13 more lessons (`key-height-study`, `relative-size`, `know-your-lights`, `posing-and-light`, `passive-card-fill`, `two-light-fill`, `combined-flash-reading`, `third-light`, `four-light-separation`, `background-shadow-edge`, `color-spill`, `fill-the-umbrella`, `creative-capstone`); `#equipment`; `#reading`, `#reading/first-observation`, `#reading/books`, `#reading/books/fick-decoded`; `#journal` empty, then with one observation and one saved setup; `#about`; `#lab` and `#lab/first-observation` (glance); and the unknown routes `#nope`, `#lesson/nope`, `#reading/books/nope`, `#reading/nope`, `#equipment/nope`, `#journal/x`, `#lab/nope`.
- **States.** Buttons in default, hover, pressed, keyboard focus and disabled states; quiz wrong and right; toasts; completed lessons on cards and in the rail; search with and without results; print emulation and real PDF output for a lesson and for six non-lesson routes; the full-size comparison viewer.
- **Design system audit.** A static audit of declared values in the four stylesheets (`scripts/css-static.cjs`), a computed-style histogram over 11 routes at 1440 px on both origins (`scripts/computed-audit.cjs`), and contrast calculations for the core color pairs.
- **Imagery.** Contact sheets of all 95 lesson renders and all 25 SVG diagrams, viewed at pixel level, and 2x device-pixel-ratio crops of the hero and a lesson figure.
- **Files read.** `dist/index.html`, all four stylesheets in full, the page templates in `dist/app.js`, `dist/lesson-library.js`, `dist/kit-ui.js`, `dist/reading-room.js` and `dist/classic-patterns.js`, and the lesson data through Node.
- **Volume.** 272 screenshots, 27 scripts and running notes. The screenshots this report cites are in [`../evidence/ui-visual/`](../evidence/ui-visual/); the rest is not included.

**What I did not cover, honestly**

- No real device, no real GPU, no Safari or Firefox. Everything is headless Chromium.
- **Font caveat.** This container has Inter installed as a system font, so my screenshots show Inter. The site ships no font file, so real visitors see their operating system font (San Francisco, Segoe UI, Roboto). Numbers that depend on glyph widths (characters per line, the progress label collision) can differ by a few percent on real machines. I say so where it matters.
- I did not run an accessibility audit, did not judge lesson accuracy, and looked at the lab only for visual consistency and first-screen hierarchy.
- I did not test phone layouts beyond five first screens.

---

## 2. Verdict in one paragraph

This is a serious piece of teaching wearing an engineer's interface. The writing voice is confident, the pedagogy has a real spine (one change at a time; Look for, Change, Keep fixed), the dark palette is calm and the text contrast is excellent everywhere. But the design has grown by accretion over many small releases, and it shows in three ways. First, the most important things are not the most prominent: on a lesson page the picture and the experiment sit one and a half screens down behind a Print button and a row of five controls, and in the lab the portrait opens mostly below the fold on a laptop. Second, the catalogue pages are walls: 53 identical text cards with no chapters and no pictures, and a reading room that is 58 screens tall on a desktop and 150 screens on a phone. Third, the system has drifted (31 font sizes, 82 hard-coded colors and 25 different button renderings across eleven pages) and the face the product shows the world is an uncanny, low-resolution CG head with red-brown irises and no catchlights, with no favicon and no share image. A photographer will respect this resource after ten minutes. The design has to earn those ten minutes in the first ten seconds, and right now it does not. The good news is that nearly all of the fixes are structural and cheap compared with the content that already exists.

---

## 3. What is already excellent (keep it)

1. **Text contrast is exemplary.** Every text and background pair I measured sits between 8.3:1 and 17.0:1 (body `#f1f4f6` on `#0d1218` is 17.02:1, muted `#abb6c3` on panel `#151c25` is 8.34:1, cyan links on panel 9.24:1, the dark label on the lime primary button 13.08:1). Do not lose this when adding tokens.
2. **The "Your experiment at a glance" brief** (Look for, Change, Keep fixed) is a signature component. It carries the whole teaching idea in one glance, and it reappears, compacted, as the lesson guide inside the lab (`shots/ev-lesson-brief.png`, `shots/lab-desktop-top.png`). It deserves to be the visual identity of the product.
3. **The dark diagram style is the best visual work on the site.** `apparent-size-distance.svg`, `apparent-size-angle.svg`, `front-diffuser-fitted.svg`, `rim-flag.svg` and `movement-finish-plan.svg` use a teal panel, the cyan and orange interface colors, restrained strokes and a small data table (`shots/fig-relative-size.png`). They look designed. Make this the house style.
4. **Comparison figures change only the light.** 92 of 95 renders share one 400x500 crop, one sitter and one backdrop. That is methodologically right for "one deliberate change", and the flip viewer (Previous, Next, arrow keys) is the correct way to compare two aligned frames.
5. **The headline voice.** "Learn to see light.", "Change one thing. See what it does.", "Keep the discoveries.", "Learn the principle. Verify the photograph." are short, confident and consistent, and the uppercase eyebrow above them is one of the few elements styled identically everywhere (12 px, 0.16em tracking, lime).
6. **Keyboard focus and motion.** One global focus ring (2 px cyan, 4 px offset), a working skip link, `prefers-reduced-motion` honored, a single 150 ms hover lift on cards. Restraint is a strength here: only 3 shadows and 1 animation in the whole product.
7. **Empty and failure states are written, not forgotten.** "No matching lessons. Try another search or clear the filters." with a Clear filters button; "No reading matches these filters."; "That book link is unavailable."; "The reading map could not load." with a reload button (`shots/st-home-search-empty.png`, `shots/reading-empty-state.png`).
8. **The lesson print handout.** A dedicated light layout, two A4 pages for lesson 25, sources with their addresses printed in full, field record tables for the metering lessons (`shots/print-lesson25-page1.png`).
9. **No horizontal overflow anywhere** at 1440, 1280 or 820 px on any content route, and the tablet lesson page has the best reading measure on the site (66 to 68 characters per line).
10. **Lesson numbers are consistent** across the card badge, the rail, the page title and the search placeholder ("Try #39, shadows or SN-04"). Numbers are how people will talk about lessons. Keep them, and fix what they imply (UIV-11).
11. **Local-first honesty.** "Your notes stay in this browser." in the footer and on Field notes is a trust signal, placed where it is needed.

---

## 4. Findings, most important first

Each finding gives: what, where, evidence, why it matters, recommendation. Severity and effort follow the brief. The machine-readable versions are in [`../all-findings.json`](../all-findings.json). Screenshots named `shots/<name>.png` are in [`../evidence/ui-visual/`](../evidence/ui-visual/) as `<name>.webp`.

### UIV-01. The face of the product is an uncanny CG head (improvement, high, effort L)

**What.** The hero, the Classic setups strip and every lesson figure show the same MakeHuman character. In the hero it is lit almost flat, stares out with red-brown irises and no catchlights, and is the first thing a visitor sees next to "Learn to see light."
**Where.** `#learn` hero (`dist/assets/one-light-female.webp`, 640x520) and all `dist/assets/lessons/*.webp`.
**Evidence.** `shots/fresh-desktop-learn-top.png`, `shots/hidpi-hero-face-2x.png`, `shots/hidpi-lesson25-eyes-2x.png`, `shots/contact-webp-1.png` to `contact-webp-3.png`. Sampling the iris band of `direction-0.webp` gives an average of about rgb(82, 39, 33), with red at roughly twice green. I could not find a visible catchlight in any of the 95 renders (I checked the contact sheets and viewed `direction-30.webp`, `fill-front-solo.webp` and `clamshell-lower-fill.webp` at full size; the clamshell frame, whose signature in a real portrait is a pair of catchlights, shows none), although lesson 03's own summary says "The nose shadow, cheek shadow, and catchlights reveal where the light actually is." The hero frame is also the least interesting light in the course: its caption promises "Direction · softness · contrast" over a nearly frontal, low-contrast face.
**Why it matters.** Photographers decide in seconds whether a resource has taste. Red irises read as red-eye, the classic flash mistake, on a site that teaches flash. Eyes without catchlights read as lifeless to anyone who lights portraits. The renders are good teaching instruments further down the page, where the visitor already trusts the content. As the front door they undersell the work.
**Recommendation.**
1. Replace the hero image with a four-frame strip that shows the idea instead of a face: `direction-0.webp`, `direction-30.webp`, `direction-60.webp` and `direction-90.webp` already exist and are already captioned in `classic-patterns.js` ("0° · centred at 1.65 m high", "−30° · loop lighting", "−60° · a patch of light remains", "−90° · split lighting"). Put a small top-view key-position glyph under each. Full spec in section 9, move 1.
2. Fix the character material once, then re-render: iris albedo to a neutral dark hazel (about rgb(58, 46, 36), saturation under 25 percent) and a corneal highlight so a softbox produces a catchlight. This is the single change that improves every image on the site.
3. Until real photographs exist (UIV-29), crop thumbnails tighter so the shadow pattern, not the stare, is the subject.

### UIV-02. The lesson library is a wall of 53 identical text cards (improvement, high, effort L)

**What.** Below the hero the home page is one flat grid of 53 cards: no chapters, no pictures, and almost no visible difference between a finished lesson and a new one.
**Where.** `#learn`, `section[id="learn/library"]`, `dist/lesson-library.js`.
**Evidence.** `shots/fresh-desktop-learn-full.png`, `shots/st-home-cards-with-progress.png`. Measured on LIVE at 1440: 53 cards of 431x294 px in 3 columns; the card grid alone is 5,918 px tall (y 1153 to 7071) on a 7,264 px page (8.1 screens; 10.6 screens at 1280x720; 23 screens on a phone). There are 0 images inside the cards although all 53 lessons have at least one figure. There are 106 links in the grid, because each card has "Open lesson →" and a full-width "Open studio in new tab" row, so that phrase appears 53 times. There are 45 distinct eyebrows for 53 lessons ("Begin here", "Direction", "One-light field study" and so on), so the eyebrow cannot act as a category. A completed card differs from an open one only by the 14 px text "Completed ✓" replacing "Open lesson →"; border, background and number badge are identical.
**Why it matters.** A course of 53 lessons is a book. Nobody can hold 53 items in mind, and the only structure offered is a number. The learner cannot see where the one-light work ends, where two lights start, or how far they have come. For a visual subject, a picture-free catalogue is a missed opportunity, and the owner (goal 1) will return to this page dozens of times.
**Recommendation.** Rebuild it as a chaptered course map: about 8 named chapters with their own progress, compact lesson rows with a thumbnail, one click target per row, and a clear completed state. Remove the 53 "Open studio in new tab" rows and the "Illustrated" tag. Layout, sizes and a proposed chapter split are in section 9, move 2.

### UIV-03. On a lesson page the picture and the experiment are below the fold (improvement, high, effort M)

**What.** The top of every lesson is spent on utilities. The comparison figure and the experiment brief, which are the lesson, start later.
**Where.** `#lesson/<id>`; templates `lessonPage()`, `lessonNavigation()` and `lessonLabActions()` in `dist/app.js`.
**Evidence.** LIVE 0.7.51, lesson 01. At 1440x900 the first image starts at y=620 and is 465 px tall, so 280 px of it are on the first screen. At 1280x720 it starts at y=615, so 105 px are visible (`shots/fresh-laptop-lesson_high_key-top.png` shows the same situation for lesson 39). The experiment brief starts at y=1327, which is 1.5 screens down at 900 px and 1.8 screens down at 720 px. Above them, in order: a "← Browse lessons" link, a "Print this lesson" button, the eyebrow, the H1 (56 px), the lede, a row of four or five controls ("Try this in the lab", "Open studio in new tab", "15 min", "Related tutorials", sometimes "Load reference setup" or "Compare your camera photos") and a caveat paragraph ("This opens a controlled starting setup for the lesson. Save any custom lab setup before switching lessons. A new tab starts fresh with this lesson's reference."). A lesson page has three lime primary buttons ("Try this in the lab", "Try in this tab", "Mark lesson complete") and between 13 and 20 buttons in total (lesson 46 has 20). The primary label also changes by lesson: "Try this in the lab", "Plan the light in the lab", "Add fill to my setup", "Resume your experiment", and inside the exercise "Try in this tab" or "Plan in this tab".
**Why it matters.** The first screen should answer "what will I see, and what do I change". Today it answers "how do I print" and "which of two ways do I open the simulator". Print is the rarest action on the page and has the top-left position.
**Recommendation.** Put the figure and the brief side by side directly under the title, keep exactly one primary action in the header, move Print, new tab and related reading into one overflow menu, and delete the caveat paragraph by making the default safe. Full spec in section 9, move 2.

### UIV-04. The reading room is 58 screens tall and reads like a database dump (improvement, high, effort L)

**What.** All 188 entries render at once as tall two-column cards, each using nine different type sizes.
**Where.** `#reading`, `#reading/books`, `dist/reading-room.js`, `dist/reading-room.css`.
**Evidence.** LIVE at 1440x900: 188 cards, on average 529 px tall (403 to 652), on a 52,555 px page, which is 58.4 screens. At 1280x720: 54,145 px, 75 screens. On a 390 px phone: 126,765 px, 150 screens. `#reading/books` is 16,316 px (18 screens) for 54 entries. One card uses 9 font sizes (10.4, 12, 12.16, 12.8, 13.12, 13.6, 14.72, 16 and 20.8 px) and 46 percent of all characters on the page are smaller than 14 px (`shots/ev-reading-card.png`). The filter panel is not sticky, so after scrolling the filters are thousands of pixels away. There is no grouping, no pagination and no way back to the top. The default order is the order of the data files: the list opens with 34 Nikon entries, then 53 Godox entries, and the first entry of all is tagged "White balance and gels · Advanced". The four "What was checked" disclosures, which explain how the list was reviewed, sit at y=51,939, under everything (`shots/reading-coverage-bottom.png`). In book cards the author appears three times and the linked lesson title twice (`shots/books-cards.png`). The books page says "Choose from 5 books." but shows no list of the five books.
**Why it matters.** 134 reviewed web resources and 54 book assignments are a genuinely valuable asset, and probably the page other photographers are most likely to share. Presented as a wall, almost nobody will get past the first screen, and the editorial effort (review state, kit fit, "Try one change") is invisible because everything has the same weight.
**Recommendation.** Turn it into an index: a sticky one-row filter bar, entries as compact two-line rows that expand in place, grouped by topic with counts, 20 per page with "Show 20 more", the review notes moved to the top, and a shelf of the five books on the books page. Full spec in section 9, move 3.

### UIV-05. The design system has drifted: 9 tokens, 82 colors, 31 type sizes (improvement, medium, effort L)

**What.** The stylesheet starts with a clean token block and was then extended, release by release, with literal values and override layers.
**Where.** `dist/styles.css` (727 lines), `reading-room.css`, `studio-controls.css`, `field-photo.css`.
**Evidence.** Declared in the CSS: 9 color tokens against 82 distinct hex literals; 48 distinct `font-size` declarations (19 of them between 0.65rem and 1rem); 6 font weights (400, 500, 550, 600, 650, 700); 16 line-heights; 18 border radii; 116 distinct padding values; 35 distinct `min-height` values; 13 different width breakpoints (400, 420, 440, 480, 560, 600, 700, 720, 840, 900, 970, 1100, 1500). Rendered on 11 routes at 1440 px (identical on LIVE and LOCAL): 31 font sizes (17 of them between 10.4 and 16 px), 15 line-height ratios, 81 distinct size, weight and line-height combinations, 19 text colors, 27 background colors, 14 border colors, 11 radii, 25 different button renderings (font 12 to 16 px, height 31 to 56 px) and 15 form control renderings (select heights of 35, 36, 38, 40, 42 and 47 px). Override layering: `.portrait-canvas` appears in 15 selectors, `.plan-canvas` in 14, and `.lab-intro h1` is sized 5 times. The font stack starts with Inter, but no font file is shipped (`document.fonts` is empty), and weights 550 and 650 only exist on variable fonts.
**Why it matters.** Drift is the root cause of several defects below (an input that missed a selector, a figure that missed a filename rule, a hover that lost the cascade). It makes every future change slower and a second theme practically impossible. Visually it produces the slightly restless feeling of text that is never quite the same size twice.
**Recommendation.** Add a small token layer and migrate page by page: 9 type sizes, 3 weights, 9 spacing steps, 3 radii, about 16 color roles, 3 button variants in 2 sizes, 1 control height per density. The target system is specified in section 7.6. Either ship Inter (one variable woff2, latin subset) or remove it from the stack and use weights that exist everywhere (400, 500, 600).

### UIV-06. Four fields in the kit editor are unstyled (defect, medium, effort S)

**What.** The two "Your softbox name" and two "Your snoot name" fields render as square grey browser-default boxes next to the styled dark, rounded number fields.
**Where.** `#equipment`, fieldset "Your modifiers". `dist/kit-ui.js` writes `<input data-kit-box=...>` and `<input data-kit-snoot=...>` without a `type` attribute; `dist/styles.css` line 3 only styles `input[type=text]`.
**Evidence.** LIVE 0.7.51 and LOCAL: computed background rgb(59, 59, 59), border-radius 0, padding 1px 2px, height 44 px, against rgb(14, 21, 29), 6 px, 10.4 px and 47 px for their neighbours. `shots/ev-equipment-modifiers.png`, `shots/fresh-desktop-equipment-s1.png`.
**Why it matters.** This is the page where the owner, and every visitor with different gear, makes the product theirs. Four broken-looking fields in the first form they fill in read as unfinished.
**Recommendation.** Add `type="text"` to the four inputs, and make the base rule robust: `input:not([type]),input[type=text],input[type=search],input[type=number],textarea,select{...}`.

### UIV-07. The "Matte target in frame" diagram in lesson 02 renders at nearly twice its intended size (defect, medium, effort S)

**What.** One diagram fills the whole 760 px column, with its title drawn at about 44 px, larger than the lesson's own headings.
**Where.** `#lesson/know-your-lights`. `dist/styles.css` line 501 limits six named SVG figures to 420 px with selectors such as `img[src$="flash-target-patches.svg"]`, but the lesson references `./assets/lessons/flash-target-patches.svg?v=0.7.46`, so the "ends with" selector does not match.
**Evidence.** LIVE 0.7.51: the figure is 760 px wide (computed max-width 840px). The sibling case, `meter-stop-tenths.svg` in lesson 28, has no query string and renders at the intended 420 px. `shots/fig-know-your-lights.png`.
**Why it matters.** A bright cream rectangle with poster-sized type in the second lesson of the course looks like a rendering accident, and it is the first diagram many learners meet.
**Recommendation.** Do not select by filename. Add a class (for example `lesson-detail-figure--diagram`) from the lesson data, or at minimum switch to `[src*="..."]`. That removes the hard-coded list entirely.

### UIV-08. No favicon, no share image, and five destinations share one tab title (defect, medium, effort S)

**What.** The site has no icon and no social preview, and only lesson and lab routes set their own title.
**Where.** `dist/index.html`; title handling in `dist/app.js`.
**Evidence.** `favicon.ico` returns 404 on LIVE. `index.html` has no `link rel="icon"`, no `og:` or `twitter:` meta tags and no manifest (recheck: icon false, og 0). `document.title` is "Learning Studio Photography" on `#learn`, `#equipment`, `#reading` (including the book pages), `#journal` and `#about`. The brand mark in the header is the Unicode character U+25D2 ("◒") set at 43 px, so its shape depends on whichever symbol font the visitor's system substitutes (`shots/ev-home-brand.png`).
**Why it matters.** A shared link shows a blank card, the tab shows a generic globe, and three tabs of the site are indistinguishable. For a free resource that wants to be passed around by photographers, this is the cheapest reach there is.
**Recommendation.** Ship an SVG favicon and use the same drawing as the header mark (a proposed starting point is in section 9, move 1, rendered in `shots/mock-favicon-proposal.png`), a 1200x630 share image, `og:title`, `og:description`, `og:image` and `twitter:card`, and per-route titles such as "Your kit · Learning Studio Photography".

### UIV-09. Printing any page that is not a lesson gives a blank sheet (defect, medium, effort S)

**What.** Ctrl or Cmd+P on Field notes, About, Your kit, the reading room or the home page prints nothing.
**Where.** `dist/styles.css` print block: `.site-header, footer, .toast, main > *, button, .actions, .lesson-aside { display: none !important; }`. A printable packet (`.print-only`) is created only on lesson routes (the `beforeprint` handler in `dist/app.js`) or by the "Print the course" button.
**Evidence.** LIVE 0.7.51: PDFs of `#learn`, `#about`, `#reading`, `#equipment`, `#journal` and `#reading/books/fick-decoded` each have 1 page and 0 characters (`print/plain-*.pdf`).
**Why it matters.** Field notes is exactly the page a learner wants on paper in the studio, and the equipment comparison is the second. The print work done for lessons is excellent, so the blank sheet elsewhere is a surprise.
**Recommendation.** Hide the screen content only when a packet exists: `main:has(> .print-only) > :not(.print-only){display:none !important}`, and give ordinary pages a simple light print style (white background, dark text, no panel fills). Add a real notebook print layout for Field notes.

### UIV-10. Lines are too long on desktop and too short inside the brief (improvement, medium, effort S)

**What.** Body text runs well past a comfortable measure on wide screens, and the three-column brief squeezes sentences into ribbons.
**Where.** `.lesson-section p`, `.lesson-article .lede`, `.comparison-study > p`, `.about`, `.kit-editor .small`, `.study-brief-grid`.
**Evidence.** LIVE, counted from rendered line boxes. Lesson paragraphs: 707 px wide, 88 to 92 characters per full line at 1440 and at 1280 (lede 86 to 88, exercise steps 89 to 91). About: 800 px wide, 97 to 107 characters per line, including one 185-word paragraph of 12 lines. Kit editor helper text: single lines of 173 and 187 characters at 1440. Experiment brief columns: 209 px of text, 24 to 25 characters per line. For comparison the tablet layout gives 66 to 68. The cause is `max-width:max(70ch,35em)`: `ch` is the width of the digit zero, which is wider than average lowercase text, so 70ch holds about 89 real characters. The same 16 px body text also uses four line-heights on one lesson page (26.4, 27.2, 28 and 28.8 px) and five greys (`#abb6c3`, `#bcc6d1`, `#c4ced8`, `#d1dae2`, `#d3dbe4`).
**Why it matters.** Long light-on-dark lines are tiring, and this is a reading product. Twenty-five characters per line turns the most important instructions on the page into fragments.
**Recommendation.** One prose measure for the whole product: `max-width:38rem` (about 66 characters at 17 px) and one prose style (17 px on 28 px, color `#c9d2dc`). Stack the brief as three labelled rows (label column 7rem, text column up to 38rem) or place it beside the figure as in section 9. Constrain every helper paragraph to `max-width:70ch`.

### UIV-11. Wayfinding inside a 53-lesson course is a flat list of numbers (improvement, medium, effort M)

**What.** Inside a lesson the only map is a rail of 53 links, and the numbering implies an order the content does not have.
**Where.** `aside.lesson-aside`; lesson order in `dist/course.js`.
**Evidence.** LIVE 0.7.51: the rail is 230 px wide and 852 px tall at 1440x900 with 3,486 px of scrollable content, so about a quarter of the course is visible at a time. It has no chapter headings and no "x of y", and the page offers no previous link (it ends with "Mark lesson complete" and "Next lesson" only). A finished lesson is marked by a "✓" after the number in the same grey as the text, which also shifts the title sideways (`shots/st-lesson-rail-with-progress.png`). At 820 px the rail still takes 190 px (23 percent of the width) and titles wrap to three lines (`shots/fresh-tablet-lesson_classic_shaping-top.png`). The sequence of light counts by lesson number is `11111111111111111111111111222223242222442111213113411`: lesson 51 is the capstone ("Design a portrait from an intention", 4 lights, 45 min) and is followed by 52 "Butterfly lighting with one softbox" and 53 "Split lighting with a side key", both 12-minute one-light basics. The rail is titled "The learning path".
**Why it matters.** "Path" plus numbers tells the learner to go from 1 to 53. Finishing the capstone and then being sent to two beginner patterns feels wrong, and a learner in lesson 30 cannot tell what part of the course they are in.
**Recommendation.** Introduce chapters (section 9, move 2) and show only the current chapter in the rail, with a line such as "Lesson 25 of 53 · Chapter 4 of 8", lime check badges, and Previous and Next with titles at the end of the page. Move lessons 52 and 53 into the one-light patterns chapter. Below 1100 px replace the rail with a one-line stepper.

### UIV-12. Names do not line up between navigation, headings, titles and routes (improvement, medium, effort M)

**What.** Pages are headed by slogans instead of their names, and the same place has several names.
**Where.** Global navigation, page intros, button labels, `document.title`.
**Evidence.**

| Nav label | Route | Eyebrow | H1 | Tab title |
| --- | --- | --- | --- | --- |
| Learn | `#learn` | Your portrait lighting workshop | Learn to see light. | Learning Studio Photography |
| Light lab | `#lab` | (hidden) | Change one thing. See what it does. | "Light lab · Learning Studio Photography" or "Studio 01 · Meet one light" |
| Your kit | `#equipment` | Know your instruments | Your lights. Flexible roles. | Learning Studio Photography |
| Reading room | `#reading` | (none) | Your portrait reading map. | Learning Studio Photography |
| Field notes | `#journal` | Your field notes | Keep the discoveries. | Learning Studio Photography |
| About the model & sources (footer) | `#about` | About the workshop | Learn the principle. Verify the photograph. | Learning Studio Photography |

The simulator is called "Light lab" (navigation), "the lab" (buttons), "studio" ("Open studio in new tab", 53 times on the home page, and "Studio 01" in the tab title) and "interactive study" (hero caption). The notes area is "Field notes" (navigation), "notebook" ("Export notebook"), "Observations" (heading) and `#journal` (route). Reading is "Reading room" (navigation), "Related tutorials" (the lesson button), "Further exploration" (the lesson's closing section) and "Your portrait reading map." (heading). The kit is "Your kit", "Your equipment kit", "Set up my equipment" and "Edit my kit". A lesson card says "1 flash", the Classic setups strip and the lesson eyebrow say "1 light", and the filter is labelled "Flash count". On `#about` no navigation item is current.
**Why it matters.** Slogans are a pleasure once you know where you are. As the only heading they force the visitor to read the underline in the navigation to confirm the page. Four names for one simulator makes people wonder whether "studio" and "lab" are different things.
**Recommendation.** Keep the slogans as H1s and make the eyebrow the exact navigation label ("LIGHT LAB", "YOUR KIT", "READING ROOM", "FIELD NOTES"). Choose one noun per place and use it everywhere: "Light lab" (never "studio"), "Field notes" (never "notebook"), "Your kit", and "light" for sources ("1 light"). Set a title per route.

### UIV-13. Lesson images are half the resolution a modern screen needs (improvement, medium, effort M)

**What.** The renders are 400x500 pixels and are shown at up to 446 CSS pixels wide with no higher-density source.
**Where.** `dist/assets/lessons/*.webp`, the hero `one-light-female.webp`, `comparisonFigure()` in `dist/lesson-library.js`.
**Evidence.** 92 of 95 renders are 400x500. On LIVE they display at 372x465 CSS px in a two-up figure and at 446x558 in the full-size viewer, and `srcset` is null. On a 2x display that is 744 device pixels fed by 400, a 1.86x upscale. The hero is 640x520 shown at 598x390 with `object-fit: cover`. `shots/hidpi-lesson25-eyes-2x.png` and `shots/hidpi-hero-face-2x.png` show the softness. In three-up figures (14 lessons) each frame is only 243 px wide at 1440 and 169 px at 820.
**Why it matters.** The whole course is about reading the edge of a nose shadow. Soft, upscaled pictures blur exactly the thing being taught, and "Compare at full size" opens an image that is not larger than its own file.
**Recommendation.** Re-render at 800x1000 and serve `srcset="…-400.webp 400w, …-800.webp 800w"` with a `sizes` attribute. At WebP quality 80 that is roughly 25 to 35 KB per image. Render the hero at 1280 px wide. In the viewer, let the image use up to 800 CSS px.

### UIV-14. There are two illustration systems, and the cream one fights the dark page (improvement, medium, effort M)

**What.** Seventeen diagrams are drawn on cream paper with Arial, eight on dark teal with DejaVu Sans.
**Where.** `dist/assets/lessons/*.svg` (25 files).
**Evidence.** Background fills: `#f4f2eb` (9 files), `#f4f5f0` (5) and `#f4f4ed` (3) against `#17272e` (4), `#17262d` (2), `#19272f` (1) and the dark `speedlight-bounce.svg`. Font stacks: `Arial, Helvetica, sans-serif` against `DejaVu Sans, Arial, sans-serif`; neither matches the interface font. There are 14 different viewBox sizes. A cream panel is 16.8:1 against the page, the brightest object on the screen (`shots/fig-passive-card-fill.png`, `shots/fig-know-your-lights.png`, `shots/contact-svg.png`). In three-up figures the 320-unit drawings are shown at 243 px, so their 11 to 12 unit labels ("Pale wall", "Floor marks") render at about 8 to 9 px, and each drawing repeats a caption inside the image and again in the figcaption.
**Why it matters.** The dark diagrams look like part of the product and the cream ones look pasted in from another document. Inconsistent diagrams make the course feel written by several hands.
**Recommendation.** Redraw the 17 cream diagrams in the dark style using the interface colors (panel `#17262d`, strokes cyan `#77cbd8` and orange `#f4b27a`, text `#f1f4f6`), with `font-family: Inter, system-ui, sans-serif`, a minimum label size of 13 units at a 360-unit width, and no caption inside the artwork. For print, swap the palette with CSS variables in a print stylesheet instead of keeping two sets of files.

### UIV-15. Heading levels do not have stable sizes (improvement, medium, effort M)

**What.** The same heading level renders at very different sizes from page to page, and in places a lower level is larger than a higher one.
**Where.** Global `h1`, `h2`, `h3` rules and per-component overrides.
**Evidence.** At 1440 px on LIVE: H1 is 72 px (home, About), 56 px (lesson), 54.4 px (Your kit, Reading room, Field notes) and 30.2 px (lab). H2 is 43.2 px ("Browse lessons", "Observations", "Saved setups", "The example kit"), 26.4 px (gear cards), 25.6 px ("Your equipment kit", About sections) and 23.2 px (lesson sections). H3 is 20.8, 19.2, 18.4, 17.9 and 17.6 px. On Field notes the two H2s (43.2 px) are almost as large as the H1 (54.4 px) and jump straight to a 17.6 px H3 (`shots/journal-desktop-content-top.png`). On the home page the section label "Classic setups" (H3, 17.9 px) is smaller than each lesson card title beneath it (H3, 20.8 px).
**Why it matters.** Size is the first cue readers use to understand structure. When it is unstable, pages feel improvised even if each one looks fine alone.
**Recommendation.** Fix the scale in section 7.6 (display 64, H1 48, H2 32, H3 24, H4 20) and map every heading to a step. The Field notes H2s become 32 px. "Classic setups" becomes a section label at 24 px.

### UIV-16. Color roles are blurred and surfaces barely separate (improvement, medium, effort M)

**What.** Cyan means link, metadata, status and focus at once; links have no single style; and cards differ from the page by a ratio the eye can hardly see.
**Where.** Global tokens, cards, the reading room, forms.
**Evidence.** Cyan `#77cbd8` is used for real links ("Study: Place color where you want it"), for plain metadata that is not clickable ("15 min · Illustrated", "Written article reviewed · 2026-11-29", "White balance and gels · Advanced"), for status text ("Kit changes are saved in this browser when you select Save kit.", and quiz feedback for both right and wrong answers) and for the focus ring. In book cards the link "Book details ↗" is grey while the non-link topic line is cyan (`shots/books-cards.png`). I counted 18 distinct link renderings on 11 pages. The luminance contrast between a link and the surrounding muted text is 1.11:1, so links depend on hue and underline alone. Surface steps: page to card 1.10:1, page to raised 1.21:1; the card border `#2e3946` is 1.60:1 against the page and 1.46:1 against the card; the empty progress track is 1.60:1; form field borders `#485565` are 2.42:1 against the field. The page background is blue-tinted (`#0d1218`) around pictures that teach color and tone.
**Why it matters.** When a color means "you can click this" only some of the time, people stop trusting it. And in a bright room, or a studio with modelling lights on, 1.1:1 panels vanish and leave text floating without structure.
**Recommendation.** Define roles and keep to them: `--link` cyan for links only (always underlined in running text), `--text-3` grey for metadata, `--accent` lime for the primary action, the current item, progress and success, `--warn` orange for wrong or caution, and a new `--danger` (about `#f08a7b`) for destructive actions. Surfaces: card `#18212b`, raised `#212c38`, interactive borders `#5d6c7b` (3.49:1 on the page). Put pictures on a neutral surround (`#111111`). **On the theme question:** I do not recommend a light theme now. Dark, neutral surroundings are the professional convention for judging tone, and with 82 literal colors a second theme would be expensive and fragile. Tokenize first. After that, a "bright room" variant that only raises surface and border contrast costs an afternoon, and the lesson print layout already serves people who want paper.

### UIV-17. The primary button gives no feedback on hover or press (defect, low, effort S)

**What.** Hovering or pressing a lime button changes nothing, and no button anywhere has a pressed state.
**Where.** `dist/styles.css` line 3: `button:hover,.button:hover{...}` is followed by `button.primary,.button.primary{background:var(--accent);...;border-color:var(--accent)}` with equal specificity, so the later rule wins.
**Evidence.** LIVE 0.7.51: the computed background, border, color, transform and shadow of `.button.primary` are identical before and during hover and while the mouse button is down. Quiet buttons change only their border color (`#2e3946` to `#718194`). There is no `:active` rule in any stylesheet.
**Why it matters.** The most important control on every page is the only one that does not acknowledge the pointer. It is a small thing that makes an interface feel inert.
**Recommendation.** `button.primary:hover,.button.primary:hover{background:#d4f79a;border-color:#d4f79a}`, `button:active,.button:active{transform:translateY(1px)}`, `button.primary:active{background:#b3e063}`.

### UIV-18. Small alignment faults in the most visible rows (defect, low, effort S)

**What.** Text items inside button rows sit at the top of the row, and several neighbours almost touch.
**Where.** `.actions` (flex with default stretch alignment), `.lesson-page-nav`, `.exercise h3`.
**Evidence.** LIVE 0.7.51 at 1440. On every lesson the duration label ("15 min") is centred 12 px above the centre line of the 45 px buttons it sits between (`shots/ev-lesson-actions.png`). In the hero, "Browse lessons ↓" is 13 px above the buttons' centre line and "Set up my equipment" wraps alone to a second row (`shots/ev-home-hero-actions.png`). "← Browse lessons" and "Print this lesson" are 5 px apart, one whitespace character (`shots/ev-lesson-topnav.png`). The exercise title sits 4 px above its buttons (`shots/ev-lesson-exercise.png`). On lessons with five controls the duration label is orphaned at the start of a second row (`shots/st-actions-four-light-separation.png`).
**Why it matters.** These rows are the first interactive thing on the home page and on every lesson. Misalignment at that spot is what makes a careful product look hurried.
**Recommendation.** `.actions{align-items:center}`; `.lesson-page-nav{display:flex;align-items:center;justify-content:space-between;gap:1rem}` at all widths (0.7.51 added this only below 720 px); `.exercise h3{margin-bottom:.9rem}`; and move the duration out of the button row into the eyebrow ("LESSON 01 · 15 MIN · 1 LIGHT").

### UIV-19. The progress label reads "Your learning journey0 / 53" (defect, low, effort S)

**What.** The label and the count touch.
**Where.** `#learn`, `.progress-label` inside `.progress-block{min-width:180px}`.
**Evidence.** LIVE 0.7.51 at 1440, 1280 and 820: the two spans are 141 px and 39 px in a 180 px box, gap 0 px (`shots/ev-home-progress-label.png`). With a visitor's system font the exact widths will differ, so the collision may be a pixel either side, but there is no gap rule at all.
**Why it matters.** It is the only progress indicator on the home page, and it sits beside the main heading.
**Recommendation.** `.progress-label{gap:.75rem}`, and better, replace the 5 px bar with the chapter progress described in section 9.

### UIV-20. "Illustrated only" filters nothing, and "Illustrated" is on every card (defect, low, effort S)

**What.** A filter and a tag that no longer distinguish anything.
**Where.** `#learn` library filters and card footers, `dist/lesson-library.js`.
**Evidence.** LIVE 0.7.51: "53 of 53 lessons" before and after ticking the box; all 53 cards end with "· Illustrated".
**Why it matters.** A control that does nothing teaches people to ignore the filter bar, and the tag adds a word to every card for no information.
**Recommendation.** Remove both. Spend the space on filters that divide the set: a segmented control for 1, 2, 3 or 4 lights, "Hide completed", and "Has a field exercise".

### UIV-21. The reading room filter panel is misaligned and wastes a third of its height (defect, low, effort S)

**What.** Rows are far apart, the button sits lower than the fields, and one source is out of alphabetical order.
**Where.** `.reading-controls` in `dist/reading-room.css`, combined with `.control-field{margin:1.15rem 0}` from `styles.css`.
**Evidence.** LIVE 0.7.51 at 1440: the panel is 264 px tall; the gap between the first and second row is 52 px against a 16 px grid gap; "Clear filters" spans y 586 to 632 while the three selects beside it span 548 to 613, so its bottom edge is 19 px lower (`shots/ev-reading-filters.png`). On `#reading/books` the button lands in the third of four columns and leaves the fourth empty (`shots/ev-books-filters.png`). At 820 px the panel is 440 px tall and the first card starts at y=875 of 1180 (`shots/fresh-tablet-reading-top.png`). The Source list ends "Tangents", "V-Flat World", "broncolor" because the sort is case-sensitive.
**Why it matters.** The filter panel is the only tool for a 188-item list, and it is the first thing on the page.
**Recommendation.** `.reading-controls .control-field{margin:0}`, `row-gap:1rem`, give the button the same 40 px height as the selects with `align-self:end`, and sort with `localeCompare(other, undefined, {sensitivity:'base'})`. Then replace the panel with the sticky bar in section 9, move 3.

### UIV-22. Success, error and completion are too quiet (improvement, medium, effort S)

**What.** The moments that should reward the learner are signalled by a hairline.
**Where.** `.quiz`, lesson cards, the rail, the progress bar.
**Evidence.** LIVE 0.7.51: a wrong quiz answer gets a 1 px orange border and the message "Try again." followed by the full explanation; a right answer gets a 1 px lime border and "Yes." followed by the same explanation; both messages are cyan (`shots/st-quiz-wrong.png`, `shots/st-quiz-right.png`). Before answering, the quiz panel has a 76 px empty band under the options. A completed card and a completed rail item differ from the others only by a small "✓" (see UIV-02 and UIV-11). The progress bar is 5 px tall and after three lessons shows a 10 px fill in a 180 px track.
**Why it matters.** Learning products run on small, clear confirmations. If right and wrong look the same from arm's length, the quiz carries no feeling, and progress that is hard to see does not motivate.
**Recommendation.** Correct: a 2 px lime border, an 8 percent lime fill, a check icon and lime message text. Wrong: a 2 px orange border, a cross icon, orange "Not quite" and a hint, with the explanation revealed only after the correct choice. Remove the empty band (`.quiz-feedback:empty{display:none}`). Completed: a lime number badge with a check on cards and in the rail. Show progress per chapter.

### UIV-23. Unknown addresses fail in four different ways, usually silently (defect, low, effort M)

**What.** On most routes a wrong or outdated link is never told it is wrong.
**Where.** The router in `dist/app.js`.
**Evidence.** LIVE 0.7.51: `#nope` renders the home page, keeps `#nope` in the address bar, marks no navigation item as current and shows no message. `#lesson/nope` silently rewrites the address to `#learn`. `#reading/nope`, `#equipment/nope` and `#journal/x` show the parent page with no message. `#reading/books/nope` shows an inline sentence ("That book link is unavailable."). `#lab/nope` shows a toast for 2.6 seconds ("That lesson is unavailable. Showing the light lab.").
**Why it matters.** Lesson ids will change as the course is reorganised (and I am recommending a reorganisation). People who arrive from an old bookmark or a shared link should be told, and offered the nearest match.
**Recommendation.** One pattern everywhere: keep the address, render the parent page, and show a dismissible inline notice at the top (for example: We could not find lesson "nope". Here is the full course.), using the same component as the book page.

### UIV-24. Two of the four featured Classic setups open with their main button disabled (improvement, medium, effort S)

**What.** A first-time visitor who clicks "3 lights · #32 Add a hair light" or "4 lights · #34 Light the background" on the home page lands on a lesson whose primary action is greyed out.
**Where.** `#lesson/third-light`, `#lesson/four-light-separation`; `lessonLabActions()` in `dist/app.js`.
**Evidence.** LIVE 0.7.51, fresh profile: "Add accent to my setup" and "Add background light to my setup" are `disabled` at 50 percent opacity, followed by "Load reference setup", "Open studio in new tab", the duration and "Related tutorials" (`shots/st-actions-four-light-separation.png`). The explanation is a three-sentence note below.
**Why it matters.** The home page promotes these four lessons as the quick path through one to four lights. Half of that path greets the visitor with a button that does not work.
**Recommendation.** Never show a disabled primary. If the progressive step is not available, make "Load reference setup" the primary and offer "Add to my current setup" as a secondary only when it is possible.

### UIV-25. The global header takes too much room and changes shape between pages (improvement, low, effort S)

**What.** The header is tall, not sticky, and has different layouts on different pages.
**Where.** `.site-header`, the `body:has(.lab-workspace)` rules and, since 0.7.51, the `body:has(.lesson-article)` rules.
**Evidence.** LIVE 0.7.51: 104 px tall on every page at 1440 and 820 px, 83 px in the lab; content starts at y=160 (176 on the home page), which is 22 percent of a 720 px laptop screen. It scrolls away, so on a 52,000 px page the navigation is gone after the first screen. At 390 px there are three layouts: 116 px with the navigation wrapped onto two rows (home, kit, reading, notes, about), 105 px with one row (lessons), and 94 px with 12 px labels and 25 px tall links (lab). The first screen of the home page carries five tagline-like phrases at once: "SEE · EXPERIMENT · MAKE", "Your portrait lighting workshop", "ONE SOURCE. MANY POSSIBILITIES.", "Direction · softness · contrast" and the footer's "A studio for learning, one light at a time."
**Why it matters.** A header that changes between pages makes navigation feel unstable, and vertical space is exactly what the lesson and lab pages lack.
**Recommendation.** One header everywhere: 64 px, sticky, mark plus wordmark on the left, five links, no tagline. On phones a single scrollable row of links at 14 px with a 44 px touch height. Keep one tagline for the whole product; "One light at a time" is the strongest.

### UIV-26. From a lesson, the lab opens with the portrait mostly below the fold (improvement, medium, effort M)

**What.** This is outside my main scope, but it is the clearest case of "the most important thing is not the most prominent".
**Where.** `#lab/<lessonId>`.
**Evidence.** LIVE 0.7.51 at 1280x720, opened from lesson 01: header 83 px, title row, "Starting setup" row, lesson guide 225 px, subject bar 90 px, and then the portrait canvas, which starts at y=603 of 720, so 117 of its 378 px are visible (`shots/lab-laptop-top.png`). At 1440x900 it starts at y=585 and 315 of 473 px are visible.
**Why it matters.** The picture is the product. The learner arrives to see a face change and sees the top of a head.
**Recommendation.** For the lab reviewer to detail. In short: collapse the lesson guide to one line by default (its three fields are already in the lesson), fold Model, Pose and Framing into the portrait pane header, and give the portrait the top-left of the first screen.

### UIV-27. The lab's "Plan zoom" menu draws its arrow over its own label (defect, low, effort S)

**What.** The chevron overlaps the text "Fit room".
**Where.** `#lab`; `.plan-pane .plan-zoom select{padding:.35rem .45rem}` in `dist/styles.css` overrides the base `padding-right:2rem` that reserves room for the arrow.
**Evidence.** LIVE 0.7.51: computed padding 5.6px 7.2px, width 66 px, arrow at `calc(100% - 9.6px)` (`shots/ev-lab-plan-zoom.png`, also visible in `shots/lab-laptop-top.png`).
**Why it matters.** It is a small, permanent blemish in the tool's main toolbar.
**Recommendation.** `.plan-pane .plan-zoom select{padding-right:1.7rem}`.

### UIV-28. Field notes is a storage list, not a notebook (improvement, low, effort M)

**What.** The page that should feel most personal is the plainest.
**Where.** `#journal`.
**Evidence.** LIVE 0.7.51. Empty: two dashed boxes with a sentence each and no link to a lesson or to the lab (`shots/fresh-desktop-journal-top.png`). With content (`shots/journal-desktop-content-top.png`): an observation shows the lesson title and the text, with no lesson number, date or picture. A saved setup shows its name twice ("Meet one light" as the heading and again as the default name), then "1 active source · 12/4/2026" in the browser's locale format while the reading room uses "2026-11-29", and "Open in lab" beside an identically styled "Remove setup". Saving a setup in the lab asks for its name in a native browser `prompt()` dialog ("Name this lighting study"). "Export notebook" is a filled button and "Import notebook / setup" an outlined one for no visible reason.
**Why it matters.** This is the owner's own record of learning. A notebook that shows the picture you kept, the date and the lesson is something people return to. A list of strings is not.
**Recommendation.** Give each empty state one action ("Start lesson 1", "Open the light lab"). Show a thumbnail of the saved portrait on each setup (the lab can already save a PNG), the lesson number, and one date format (2026-12-04). Style "Remove" as a quiet danger action with an undo toast. Replace `prompt()` with an inline name field.

### UIV-29. Idea: real photographs beside the renders (idea, high, effort XL)

**What.** The About page says "Learn the principle. Verify the photograph." The site has no photograph.
**Evidence.** 95 renders of one CG character, 0 photographs anywhere, and 0 pictures or drawings of equipment on `#equipment`.
**Why it matters.** The owner owns the exact kit the course is written for. Twelve real frames of the classic patterns (flat, loop, Rembrandt, split, butterfly, broad, short, clamshell, rim, low key, high key, gel), shot by the owner and shown beside the matching render and top-view diagram, would do three things at once: prove the simulator, give the site a human face, and give the owner a shooting list for goal 1.
**Recommendation.** Add a "Render and photograph" pair as a figure type, first in the eight Classic setups lessons, and a "Pattern atlas" page that works as a contact sheet of all of them. A model release and consent apply.

### UIV-30. Idea: lighting-diagram glyphs as the visual language of navigation (idea, medium, effort L)

**What.** Every lesson has a preset with light positions. A 44 px top-view glyph (sitter dot, camera tick, one to four colored light marks at their real angles) can be generated from that data.
**Evidence.** Thumbnails of the same face look alike at small sizes: the four Classic setups thumbnails are 86x108 px and nearly indistinguishable (`shots/ev-home-classic-setups.png`). Lesson cards and reading entries currently carry no picture at all.
**Why it matters.** Lighting diagrams are how photographers already think, and they are unique per setup. A glyph gives every card, rail item, reading entry and saved setup a recognisable picture at no content cost.
**Recommendation.** Reuse the drawing logic in `dist/studio-plan.js` to emit a small inline SVG per preset. Use it on lesson rows, in the rail, on reading entries that link to a lesson, and on saved setups.

---

## 5. Top 5 changes I would make first

1. **Give the product a face and a front door** (UIV-01, UIV-08, UIV-13, UIV-25). The four-direction hero strip, a real mark and favicon, a share image, one tagline, two calls to action, corrected eyes and 2x renders. This is what decides whether a photographer stays and whether a link gets shared.
2. **Turn the Learn page into a chaptered course map and give lessons the same map** (UIV-02, UIV-11, UIV-20, UIV-22). Eight chapters, compact rows with thumbnails, visible completion, chapter progress, and the rail scoped to the current chapter.
3. **Restructure the lesson header so the picture and the experiment are on the first screen** (UIV-03, UIV-10, UIV-18, UIV-24). One primary action, an overflow menu for the rest, a 38rem prose measure.
4. **Make the reading room an index** (UIV-04, UIV-21). Sticky filter bar, two-line rows, topic groups, 20 at a time, a book shelf.
5. **Introduce the token layer and fix the small defects in the same pass** (UIV-05, UIV-06, UIV-07, UIV-09, UIV-15, UIV-16, UIV-17, UIV-19, UIV-27). About two days of work removes most of the "unfinished" signals at once.

---

## 6. Bigger ideas that would make this amazing

- **Render and photograph, side by side** (UIV-29). The most valuable single addition. It turns the About page's promise into the product's proof and makes the site personal.
- **A Pattern atlas.** One page that is a contact sheet: every named pattern as a tile with its glyph, its render, later its photograph, its lesson number and one sentence. Photographers love contact sheets, and this is the page that gets bookmarked and shared.
- **Lighting glyphs everywhere** (UIV-30). A tiny top-view diagram as the recurring picture of the product: on cards, in the rail, in Field notes, in the share image, and as the idea behind the logo.
- **A notebook that looks like a notebook.** Kept frames as thumbnails beside each observation, a date, the glyph of the setup, and a printable "session sheet" for a studio day.
- **A first five minutes.** For a new visitor: one screen with the four-direction strip, one slider (key direction) and one sentence, before any catalogue. It shows the product's whole idea without asking for a decision.
- **A printed studio card per lesson.** The handout already exists. Give it the mark, the lesson number, the glyph and a QR-free short address so a sheet found in a camera bag still says where it came from.
- **Per-lesson share pages.** Hash routes cannot have their own preview. If lessons were also emitted as tiny static pages (title, description, share image, redirect into the app), every lesson link would unfurl properly. This is a findability question that I did not review; I only note that the design assets from move 1 make it possible.

---

## 7. Design system audit

Method: `scripts/css-static.cjs` counts declared values in the four stylesheets (76 KB, about 1,030 rule blocks). `scripts/computed-audit.cjs` walks every visible element on 11 routes (`#learn`, three lessons, `#equipment`, `#reading`, `#reading/books`, `#reading/books/fick-decoded`, `#journal`, `#about`, `#lab`) at 1440 px and records computed styles. The LIVE 0.7.51 and LOCAL 0.7.50 runs returned identical counts. Raw output: `computed-audit-live-desktop.txt` and `.json`.

### 7.1 Color tokens

| Token | Value | `var()` uses | Role today |
| --- | --- | --- | --- |
| `--bg` | `#0d1218` | 4 | page |
| `--panel` | `#151c25` | 22 | cards, panels |
| `--raised` | `#1c2530` | 2 | default button, active rail item |
| `--line` | `#2e3946` | 65 | every border |
| `--text` | `#f1f4f6` | 16 | headings, labels |
| `--muted` | `#abb6c3` | 40 | body and meta |
| `--accent` | `#c5f17b` | 33 | primary, eyebrows, active, success |
| `--cyan` | `#77cbd8` | 48 | links, meta, status, focus, active tabs |
| `--orange` | `#f4b27a` | 1 | wrong quiz answer |

Nine tokens is a good start. The drift is everything around them: **82 distinct hex literals** in the CSS, of which 64 are used exactly once. They cluster into four families of near-duplicates:

- **Brighter borders (13 values):** `#485565`, `#435360`, `#435363`, `#42505e`, `#41515e`, `#415965`, `#425763`, `#425b68`, `#466477`, `#526574`, `#526674`, `#394957`, `#35444f`. These are all "a border that is a bit stronger than `--line`".
- **Secondary text (15 values):** `#d6dce3`, `#d3dbe4`, `#d3dce6`, `#d4dee8`, `#d1dae2`, `#dbe7ec`, `#d5dfe5`, `#c4ced8`, `#c8d1db`, `#bcc6d1`, `#daf5ff`, `#d9f5ff`, `#c5f5ff`, `#bfe6ed`, `#b3e7f0`. These are all "text between `--text` and `--muted`".
- **Panel fills (about 26 values):** `#111923` (5 uses), `#101923`, `#101821`, `#111d27`, `#0e151d`, `#080b10`, `#080c11`, `#080b0f`, `#090e14`, `#17232b`, `#17232e`, `#17222d`, `#18232c`, `#151f2a`, `#151d25`, `#15252b`, `#15252d`, `#142833`, `#172a35`, `#1d303a`, `#213640`, `#263642`, `#263b45`, `#29414b`, `#202c24`, `#263628`.
- **Accent near-duplicates:** `#c9f27e` as a fallback beside the token `#c5f17b`, and three different "ink on lime" values (`#14200c`, `#102015`, `#101722`).

Rendered on the 11 routes: 19 text colors, 27 background colors, 14 border colors.

Contrast of the core pairs (computed):

| Pair | Ratio | Comment |
| --- | --- | --- |
| text on page / on panel | 17.02 / 15.52 | excellent |
| muted on page / on panel | 9.14 / 8.34 | excellent |
| cyan on page / on panel | 10.13 / 9.24 | excellent |
| lime on page; dark ink on lime | 14.54; 13.08 | excellent |
| panel against page | 1.10 | cards barely separate |
| raised against page | 1.21 | active rail item barely visible |
| `--line` against page / against panel | 1.60 / 1.46 | hairline borders carry all structure |
| field border `#485565` against field | 2.42 | below 3:1 |
| cyan against muted (luminance) | 1.11 | links rely on hue and underline |
| cream diagram against page | 16.79 | brightest object on screen |

### 7.2 Typography

**Family.** `--font` is `Inter, ui-sans-serif, system-ui, …`. No `@font-face`, no font file in `dist/`, `document.fonts` is empty. So the "Inter" look in my screenshots is a property of this container. Real visitors get their system font.

**Sizes actually rendered (31 distinct), by number of elements:** 16 px (826), 12 (679), 14 (522), 13.6 (517), 12.16 (514), 12.8 (403), 13.12 (327), 20.8 (317), 10.4 (261), 14.72 (257), 16.8 (106), 15.2 (86), 14.4 (62), 23.2 (18), 43.2 (17), 17.6 (15), 11.2 (11), 14.24 (8), 12.48 (8), 25.6 (8), 15 (7), 54.4 (5), 15.52 (4), 26.4 (4), 56 (3), 13.44 (3), 18.4 (3), 72 (2), 17.92 (1), 19.2 (1), 30.24 (1).

Seventeen of those sizes sit between 10.4 and 16 px. The steps are fractions of a pixel apart (12, 12.16, 12.48, 12.8, 13.12, 13.44, 13.6), which no reader can tell apart but every reader feels as unevenness.

**Share of text by size band** (characters, LIVE):

| Route | under 14 px | 14 to 15.9 | 16 to 17.9 | 18 and up | distinct sizes |
| --- | --- | --- | --- | --- | --- |
| `#learn` | 12.3 % | 23.8 % | 51.5 % | 12.4 % | 16 |
| lesson pages (three measured) | 3.5 % | 45 % | 47 % | 4 % | 14 |
| `#equipment` | 2.5 % | 25.2 % | 69.6 % | 2.7 % | 13 |
| `#reading` | 46.4 % | 23.5 % | 24.9 % | 5.3 % | 15 |
| `#reading/books` | 47.6 % | 23.3 % | 24.2 % | 4.8 % | 15 |
| `#journal` | 6.3 % | 27.5 % | 58.8 % | 7.4 % | 8 |
| `#about` | 0.5 % | 36.1 % | 61.0 % | 2.5 % | 9 |
| `#lab` | 39.4 % | 44.7 % | 15.0 % | 1.0 % | 12 |

The reading room is the outlier: nearly half of its text is below 14 px.

**Weights rendered:** 400 (4,025 elements), 550 (440), 600 (321), 650 (108), 500 (98), 700 (4). Six weights, two of which (550, 650) need a variable font.
**Line-heights rendered:** 15 ratios (normal, 1.13, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8). The same 16 px body text uses 1.65, 1.7, 1.75 and 1.8 on one lesson page.
**Combinations:** 81 distinct size, weight and line-height combinations.
**Headings:** H1 at 72, 56, 54.4 and 30.2 px; H2 at 43.2, 26.4, 25.6 and 23.2 px; H3 at 20.8, 19.2, 18.4, 17.9 and 17.6 px (UIV-15).
**What is consistent:** the eyebrow (12 px, 600, 0.16em, uppercase, lime) and the heading tracking (-0.035em).

### 7.3 Spacing, shape, elevation, breakpoints

- **Spacing.** No spacing tokens. Declared: 116 distinct paddings, 74 margins, 39 gaps. Rendered: 66 paddings, 25 gaps. The most used gaps are 16 px (328 elements) and 8 px (91), which shows an implicit 8 px rhythm, polluted by tenth-of-rem values: 6.4 px (277), 8.8 (59), 10.4 (17), 11.2 (13), 12.8 (10), 19.2 (14).
- **Radii.** Declared 18, rendered 11: 10 px (cards, 337), 5 px (rail items, 163), 7 px (buttons, 89), 8 px (panels, 76), 6 px (fields, 49), plus 4, 9.6, 12 and 16 px. Five radii for four roles.
- **Shadows.** Three on desktop (toast, hair popover, inset tab indicator) and one more on phones (the sticky portrait strip in the lab). Good restraint.
- **Control heights.** 35 distinct `min-height` values declared; buttons render at 31, 36, 37, 38, 42, 44, 45, 46, 48 and 56 px; selects at 35, 36, 38, 40, 42 and 47 px.
- **Breakpoints.** 13 width thresholds (400, 420, 440, 480, 560, 600, 700, 720, 840, 900, 970, 1100, 1500) in 24 distinct media queries, plus 5 container queries in the lab. The layout does hold at every width I tried, so this is maintenance cost, not a visible fault.
- **Motion.** One transition duration (150 ms) and one animation (the loading ring), both disabled under reduced motion. Good.

### 7.4 Components

**Buttons.** Declared variants: default (filled `--raised`), `.primary` (lime), `.quiet` (transparent), `.studio-link` (cyan text in a cyan-grey outline), plus tab-like buttons in the lab. Rendered: 25 different combinations of size, padding, radius and color on 11 routes.

| Variant | Default | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| primary | lime fill, dark label | no change | no change | 2 px cyan ring, 4 px offset | 50 % opacity (still looks active, `shots/st-actions-four-light-separation.png`) |
| default | `#1c2530` fill | fill `#243140`, border `#718194` | no change | ring | 50 % opacity |
| quiet | transparent, border 1.60:1 | border `#718194` only | no change | ring | 50 % opacity |
| studio-link | cyan label, outline | fill `#213640`, label `#c5f5ff` | no change | ring | not used |
| `aria-disabled` buttons in the lab | grey label, otherwise normal | | | | a second, different disabled convention |

There is no rule for when a button is default and when it is quiet. "Export notebook" is default and "Import notebook / setup" is quiet; "Open in lab" is default and "Remove setup" is quiet; "Save observation" is default; "Print this lesson", "Related tutorials" and "Compare at full size" are quiet. The same destination is a lime button in one place and a cyan outlined link in another ("Try this in the lab", "Open studio in new tab").

**Form controls.** The base rule covers `select`, `input[type=text]`, `input[type=number]` and `textarea`. Search fields are styled twice, separately, with different backgrounds (`#0e151d` in the lesson filters, `var(--bg)` in the reading room). Inputs without a `type` attribute are unstyled (UIV-06). Label sizes range from 12 to 16 px. Range sliders are lime for lights and cyan for camera and room, which is a nice, meaningful distinction worth documenting.

**Cards and panels.** At least fifteen bordered containers (`.lesson-card`, `.reading-card`, `.gear-card`, `.journal-entry`, `.saved-setup`, `.kit-editor`, `.study-brief`, `.exercise`, `.quiz`, `.lab-info`, `.import-report`, `.meter-check`, `.lesson-kit`, `.portrait-challenge`, `.book-topic-map`) with paddings from 1rem to 2rem and radii of 8, 9, 9.6, 10, 10.4 and 12 px. Seven containers use a left accent rule (`.exercise`, `.lab-info`, `.lab-lesson-guide`, `.import-report`, `.portrait-challenge`, `.reading-practice`, `.kit-warning`), in two colors (lime, cyan) and two widths (2 px, 3 px), without a stated meaning.

**Tags.** There is no tag or chip component. Metadata is colored text: "1 flash" in lime, "Current kit", "Adaptable" and "Extra equipment" in plain grey, "15 min · Illustrated" in cyan. The lesson number badge is the only chip-like element, and it is good.

**Tables.** One screen table (guide numbers, 15.2 px, row hover) and the printed field records. Fine.

**Links.** 18 renderings: cyan underlined at 12.8, 13.12, 14 and 16 px; white underlined titles at 20.8 px; grey navigation links without underline; a grey underlined footer link; a grey "Book details ↗" link; lime for the active rail item.

**Feedback.** One toast style (good). Two styled dialogs (comparison viewer, expanded plan) and one native `prompt()`.

### 7.5 Where the system holds and where it has drifted

| Holds | Has drifted |
| --- | --- |
| Text colors against backgrounds | Border and surface colors (82 literals) |
| Eyebrow style | Heading sizes per level |
| Focus ring | Hover and pressed feedback |
| Card radius (10 px) and hover lift | Field and button heights (16 values) |
| The experiment brief as a reused component | Font sizes between 10 and 16 px (17 values) |
| Toast | Link styling (18 renderings) |
| Lesson numbering | Naming of places (UIV-12) |
| Dark diagram palette | A second, cream diagram palette |
| Print handout for lessons | Print for every other page (blank) |

### 7.6 Target system (a concrete starting point)

```css
:root{
  /* surfaces */
  --surface-0:#0d1218;   /* page */
  --surface-1:#18212b;   /* card, panel (was #151c25 plus about 26 literals) */
  --surface-2:#212c38;   /* raised, hover, selected */
  --surface-inset:#0a0f14; /* fields */
  --media-surround:#111111; /* neutral, behind every picture and canvas */
  /* lines */
  --border-subtle:#2e3946; /* decorative card outline */
  --border-strong:#5d6c7b; /* fields, outlined buttons: 3.49:1 on page, 3.18:1 on card */
  /* text */
  --text-1:#f1f4f6; --text-2:#c9d2dc; --text-3:#abb6c3;
  /* roles */
  --accent:#c5f17b; --accent-hover:#d4f79a; --accent-pressed:#b3e063; --on-accent:#14200c;
  --link:#77cbd8; --focus:#77cbd8; --warn:#f4b27a; --danger:#f08a7b;
  /* type: 9 sizes instead of 31 */
  --fs-12:.75rem; --fs-14:.875rem; --fs-16:1rem; --fs-17:1.0625rem; --fs-20:1.25rem;
  --fs-24:1.5rem; --fs-32:2rem; --fs-48:3rem; --fs-64:4rem;
  --lh-display:1.05; --lh-heading:1.2; --lh-ui:1.45; --lh-prose:1.65;
  --fw-regular:400; --fw-medium:500; --fw-semibold:600;
  /* space: one scale */
  --s-1:.25rem; --s-2:.5rem; --s-3:.75rem; --s-4:1rem; --s-6:1.5rem;
  --s-8:2rem; --s-12:3rem; --s-16:4rem; --s-24:6rem;
  /* shape */
  --r-control:6px; --r-card:10px; --r-media:16px;
  --h-control:2.75rem; --h-control-compact:2.25rem; --h-cta:3.25rem;
  --measure:38rem;
}
```

| Role | Size / line | Weight | Used for |
| --- | --- | --- | --- |
| Display | 64 / 66 | 600 | home hero only |
| H1 | 48 / 52 (40 / 44 on lessons, 32 / 38 under 720 px) | 600 | one per page |
| H2 | 32 / 38 | 600 | page sections |
| H3 | 24 / 30 | 600 | lesson sections, chapter names |
| H4 | 20 / 26 | 600 | card and row titles, panel titles |
| Prose | 17 / 28 | 400 | lesson and About paragraphs, `max-width: 38rem` |
| Body | 16 / 24 | 400 | interface text, list rows |
| Small | 14 / 20 | 400 or 500 | metadata, labels, helper text |
| Caption | 12 / 16, 0.12em, uppercase | 600 | eyebrows, tags |

Components to formalise, each with one spec: **Button** (primary, secondary, quiet; default 44 px with a 16 px label, compact 36 px with a 14 px label; hover, pressed, focus and disabled defined for each), **Field** (one height per density, `--border-strong`), **Card**, **Row** (list row with media), **Callout** (left rule 3 px: lime means "do this", cyan means "note", orange means "caution"), **Tag** (pill, 22 px tall, 12 px text), **Figure**, **Brief**, **Notice** (inline, dismissible), **Toast**, **Dialog**, **Empty state** (sentence plus one action). Breakpoints: 640, 960 and 1280 px for page layout, container queries inside the lab.

The lab is allowed to be denser than the reading pages. Give it the compact control height and the 14 and 12 px steps, and keep it on the same tokens.

---

## 8. Screen-by-screen critique

Screenshot names refer to files in `shots/`. "fresh" captures are a first-time visitor on LIVE. The three viewports are named `desktop` (1440x900), `laptop` (1280x720) and `tablet` (820x1180) in the file names.

### 8.0 The map: what lives where, and how you move between the four areas

```
                       +-------------------- Learn (#learn) --------------------+
                       | hero · Classic setups (12 shortcuts) · 53 lesson cards |
                       +---------------------------+----------------------------+
                                                   |
   "Related tutorials"                    Lesson (#lesson/<id>)                  "Try this in the lab"
   #reading/<lessonId>  <-------------  figure · brief · sections  ------------->  #lab/<lessonId>
        |                               exercise · quiz · notes                         |
        |  "Study: <lesson title>"             |        ^                               |  "Return to lesson"
        +------------------------------------->+        |  "Continue this lesson"       |  "Save setup"
   Reading room (#reading)                              |                               v
   188 entries · books (#reading/books/<id>)      Field notes (#journal)  <---------  saved setups
                                                   observations · setups  ---------->  "Open in lab"
   Your kit (#equipment): kit editor · example kit · guide numbers       About (#about): footer link only
```

- **Works.** The four areas are properly cross-linked in both directions, and each link carries context: the reading room filters to the lesson you came from, the lesson offers "← Return to your reading results", the lab shows the lesson's brief and a "Return to lesson" button, and Field notes can reopen both a lesson and a saved setup. This is better connected than most learning products.
- **Weak.** The connections are named inconsistently (UIV-12): reading is "Reading room", "Related tutorials", "Further exploration" and "Your portrait reading map."; the lab is "lab" and "studio". Your kit is weakly connected: it is linked from the home hero, the end of the home page, lesson 02 and the lab, while ordinary lessons mention it only when a custom kit is switched on. About is reachable only from the footer. There is no breadcrumb, so after two hops (reading room, lesson, lab) the only orientation is the navigation underline.
- **Long pages.** Lengths are in Appendix A. Only the lesson rail is sticky. No page has anchors, an in-page table of contents, pagination or a way back to the top, and the two filter bars scroll away.

### 8.1 Global header, navigation and footer

`fresh-desktop-learn-top.png`, `ev-home-brand.png`, `phone-_learn-top.png`, `phone-_lesson_first_observation-top.png`

- **Works.** Five short, plain navigation labels; a clear lime underline for the current section; a quiet footer with the privacy promise.
- **Mark.** The logo is the character "◒" in lime. At 43 px it reads as a thin ring with a filled lower half, somewhere between a bowl and a setting sun. It is not a drawing the product owns, and it changes with the visitor's symbol font.
- **Name lockup.** "Learning Studio" in regular weight over "**Photography**" in bold. The bold word is the least distinctive of the three. If the product is "Learning Studio", bold that.
- **Height.** 104 px of header plus 56 px of padding means content starts at y=160. The header is not sticky, so on long pages navigation disappears.
- **Tagline.** "SEE · EXPERIMENT · MAKE" at 11.2 px in the top right is a third slogan competing with the eyebrow and the H1, and it is hidden below 1100 px anyway. Remove it.
- **About** is reachable only from the footer and marks no navigation item as current. That is fine for a secondary page, but the footer link is the only way to learn what the simulator does and does not model, which matters for trust. Link it from the hero meta line too.
- **Phone.** Three different header layouts (116, 105 and 94 px) depending on the page (UIV-25).

### 8.2 Home: hero

`fresh-desktop-learn-top.png`, `fresh-laptop-learn-top.png`, `fresh-tablet-learn-top.png`, `ev-home-hero-actions.png`, `hidpi-hero-face-2x.png`

- **Works.** The headline "Learn to see light." is exactly right: short, true and memorable. The paragraph has a good measure (62 characters).
- **Calls to action: five.** "Start with one light" (primary), "Explore the light lab" (outlined), "Browse lessons ↓" (text link), "Set up my equipment" (text link, wrapped alone onto a second row) and "Open interactive study" in the image caption. Two of the five go to the same place (`#lab`). A first-time visitor needs one obvious action and one alternative.
- **Alignment.** The text link sits 13 px above the buttons' centre line (UIV-18).
- **Image.** A single frontal CG head, 598x390, cropped by `object-fit: cover`, soft on high-density screens, with red-brown irises (UIV-01, UIV-13). The label "ONE SOURCE. MANY POSSIBILITIES." promises variety and the picture shows one flat possibility.
- **Fold.** At 1280x720 the hero ends at y=618 and the "Browse lessons" heading is cut by the fold. That is acceptable, but the hero could be 80 px shorter.
- **Returning visitor.** The primary button becomes "Continue learning" and points to the next lesson (good), but it does not say which lesson, and the rest of the hero is unchanged. Someone on lesson 30 does not need the pitch again (`st-home-with-progress-top.png`, `home-laptop-with-progress-top.png`).

### 8.3 Home: Classic setups

`ev-home-classic-setups.png`, `fresh-tablet-learn-top.png`, `phone-learn-classic.png`

- **Works.** The idea is the best piece of information architecture on the site: four steps from one to four lights, then eight named patterns with lesson numbers. This is how photographers think.
- **Thumbnails.** Four 86x108 px waist-up crops of the same person in the same shirt. The differences (fill, hair light, background light) are invisible at that size. This is where a top-view glyph, or a tight crop on the part that changes, would work far better (UIV-30).
- **Hierarchy.** The heading "Classic setups" is 17.9 px, smaller than the card titles below it, and sits under a 43 px "Browse lessons". It looks like a footnote to the library when it should be the featured path.
- **Pattern links** ("Butterfly / Paramount #52", "Loop & Rembrandt #25" and so on) are 14.2 px grey text with cyan numbers. They are the most useful shortcuts on the page and deserve to be tiles with a glyph each.
- **Trap.** Two of the four featured steps open with a disabled primary button (UIV-24).

### 8.4 Home: lesson library

`fresh-desktop-learn-s1.png`, `fresh-desktop-learn-full.png`, `ev-home-card.png`, `ev-home-filters.png`, `st-home-cards-with-progress.png`, `st-home-search-rembrandt.png`

- **Works.** The number badge; the search with its helpful placeholder; a results count; a good empty state; cards that hold their layout at every width.
- **Density.** A 431x294 px card carries a number, a tagline, "1 flash", a title, a two-line summary, "15 min · Illustrated", "Open lesson →" and a 45 px "Open studio in new tab" row. Seven text items in four colors, repeated 53 times, with no picture.
- **Color.** The bottom of each card has three cyan items of equal weight. Only two are links.
- **Filters.** "Flash count" and "Illustrated only". The first is useful, the second does nothing (UIV-20). There is no way to hide finished lessons or to jump to a chapter.
- **Progress.** "Your learning journey0 / 53" with a 5 px bar (UIV-19, UIV-22).
- **End of page.** "Print the course" and "Explore equipment and edit your kit" sit after 6,000 px of cards, where nobody will find them.

### 8.5 Lesson pages: first-observation, classic-shaping, high-key

`fresh-desktop-lesson_first_observation-top.png` to `-s3.png`, `fresh-desktop-lesson_high_key-full.png`, `fresh-laptop-lesson_high_key-top.png`, `fresh-tablet-lesson_classic_shaping-top.png`, `-s1.png`, `ev-lesson-topnav.png`, `ev-lesson-actions.png`, `ev-lesson-brief.png`, `ev-lesson-exercise.png`, `st-quiz-wrong.png`, `st-quiz-right.png`, `viewer-classic-shaping.png`

- **Works.** A single calm column; a clear sequence (see it, plan it, read about it, do it, check it, note it); the experiment brief; captions in bold directly under each frame; a real textarea for notes with autosave status; a flip viewer with keyboard support.
- **Top of page.** Back link and Print button share a line with 5 px between them; the eyebrow carries lesson number, tagline and light count; the action row mixes a lime button, a cyan outlined link, a floating duration and an outlined button (UIV-03, UIV-18).
- **Figure.** Two frames at 372x465 px (or three at 243x303) are too tall for the first screen and soft at 2x. "Compare at full size" is really "flip between frames": the viewer shows one image at a time at 446x558 px. Rename the button "Flip between frames" and let the image grow.
- **Figure text.** The paragraph under the figure is the faintest body text on the page (`#abb6c3`) although it tells the learner where to look. It deserves the stronger prose color.
- **Brief.** Three columns of 24 to 25 characters (UIV-10). On the tablet, where it stacks, it reads beautifully (`fresh-tablet-lesson_classic_shaping-s1.png`). Use the stacked form everywhere, or put it beside the figure.
- **Sections.** Good headings and sensible paragraph lengths (the longest section paragraph in the course is 128 words), but 88 to 92 characters per line. No in-page table of contents is needed at this length (4 to 5 screens); the fix is measure, not navigation.
- **Exercise.** The strongest block on the page thanks to the lime left rule. The title touches the buttons (4 px), the second lime button duplicates the first with a different label, and the "Look for:" line in lime at 14 px is the success criterion and should be more prominent than the caveat above it.
- **Quiz.** Hairline feedback and an empty band (UIV-22).
- **End.** "Mark lesson complete" and "Next lesson" are two separate decisions. Most learners want one: complete and continue, with the next title shown.
- **Three-image lessons** (high-key and 13 others). Frames are 243 px wide at desktop and 169 px at tablet. For "compare the wall on both sides of the face" that is too small to see the wall.
- **Lesson 02** opens with no figure at all and then shows the oversized cream diagram (UIV-07).

### 8.6 Your kit (`#equipment`)

`fresh-desktop-equipment-top.png`, `-s1.png`, `-s2.png`, `fresh-desktop-equipment-full.png`, `ev-equipment-modifiers.png`, `fresh-tablet-equipment-top.png`

- **Works.** The master and detail layout of the editor; the example kit as four clean specification cards with a definition list; the guide number table; honest notes ("Flash labels are not a promise of radio groups").
- **Order.** The page opens with a dense form. The owner's question on arrival is "what do I have and what is each light good for", which the example kit cards answer, and they are 2,000 px down. Consider cards first, editor second, or a two-tab page ("The example kit", "My kit").
- **Form.** Six helper paragraphs in the first screen of the editor, two of them single lines of 173 and 187 characters. "How many lights do you use?" shows "2 lights" directly above four assigned sources, which is confusing until you realise it belongs to "Start a blank kit". Four unstyled fields (UIV-06). The select next to the question is 40 px tall with 14.4 px text and the four source selects are 47 px with 16 px text.
- **No picture at all.** A page about lights and modifiers has 0 images. Even simple line drawings of a monolight, a round-head speedlight, a rectangular speedlight, a softbox and a snoot would make the cards scannable and would help visitors with other brands map their gear to roles.
- **Headings.** H2 at 43.2, 26.4 and 25.6 px, H3 at 20.8, 19.2 and 17.6 px on one page (UIV-15).

### 8.7 Reading room (`#reading`)

`fresh-desktop-reading-top.png`, `-s1.png`, `ev-reading-filters.png`, `ev-reading-card.png`, `reading-related-lesson1-top.png`, `reading-empty-state.png`, `reading-coverage-bottom.png`, `fresh-tablet-reading-top.png`

- **Works.** The content model is excellent: every entry has an author, a type, a review state with a date, a kit fit, a one-sentence summary, a "Try one change" adaptation and linked lessons. The route `#reading/<lessonId>` ("Related tutorials") filters to a lesson (7 entries for lesson 01) and the lesson offers "← Return to your reading results". The empty state is good.
- **Presentation.** See UIV-04 and UIV-21. In short: a 264 px filter panel, then 94 rows of two tall cards. Two entries are visible per screen at 1440x900.
- **No page label.** This page and the book pages have no eyebrow, unlike the others.
- **Order.** The default order is the order of the data files: 34 Nikon entries, then 53 Godox entries, then a mix of other publishers, then the five books, then more web entries. It is not by lesson, topic, level or title. The very first entry a beginner meets is tagged "White balance and gels · Advanced". A reader cannot predict where anything is, and the first two screens look like a Nikon tutorial index.
- **Dates.** "2026-11-29" here, "12/4/2026" in Field notes.

### 8.8 Book page assignments and the Fick page

`fresh-desktop-reading_books-top.png`, `books-cards.png`, `ev-books-filters.png`, `fresh-desktop-reading_books_fick_decoded-top.png`, `book-fick-details-open.png`

- **Works.** Page-level assignments ("PDF viewer pp. 69 to 71 · chapter 1, figs. 1.46 to 1.48" in the page's own notation) are a rare and generous thing. The Fick page's "Five guided lighting studies" is a ready-made study path (`book-fick-details-open.png`).
- **No shelf.** "Choose from 5 books." but the five books appear only as repeated links inside 54 cards and as options in the Source menu. Show five book tiles first.
- **Hidden gold.** "Five guided lighting studies" and "Find a topic in your copy" are collapsed by default under a 54 px H1. Open the study path by default.
- **Redundancy.** Each card states the author three times and the lesson title twice, and "Book details ↗" (a link) is grey while the topic line (not a link) is cyan.
- **Title case.** "Lighting for Studio Photography DECODED" at 54 px is the book's own styling, which is fine, but with no cover and no eyebrow the page does not say that you are inside the Reading room looking at a book.

### 8.9 Field notes (`#journal`)

`fresh-desktop-journal-top.png`, `journal-desktop-content-top.png`

- **Works.** A clear promise ("The most useful lesson is the one you can reproduce."), export and import at the top, two obvious columns.
- **Empty.** Dashed boxes with no action. The page is one screen tall with a third of it empty.
- **With content.** See UIV-28. The two H2s at 43 px shout over two small cards. No pictures, duplicated names, mixed date formats, a destructive button that looks like every other button.

### 8.10 About (`#about`)

`fresh-desktop-about-top.png`, `fresh-desktop-about-full.png`

- **Works.** The content is exactly what a sceptical photographer wants: what the simulator models, what needs a real test, privacy, asset provenance. The headline is the best on the site.
- **Presentation.** An 800 px column at 97 to 107 characters per line, a 185-word paragraph in 12 lines, seven H2s at 25.6 px under a 72 px H1, and a flat list of 57 links. Zero pictures.
- **What I would do.** Narrow to 38rem. Turn "What the simulator models" and "What needs a real test" into a two-column "Models / Does not model" table, which is how people will read it anyway. Group the 57 references by publisher under collapsed headings or simply link to the Reading room. Add one figure: the same setup as a top-view diagram, a render and (later) a photograph.

### 8.11 States and edges

- **Focus:** consistent and visible (`st-focus-ring-top.png`). Keep.
- **Hover and pressed:** missing on the primary button (UIV-17).
- **Disabled:** 50 percent opacity on lime still reads as an active olive button (`st-actions-four-light-separation.png`). Use a neutral fill and `--text-3` for disabled.
- **Toasts:** one style, bottom centre, 2.6 seconds (`st-toast-observation.png`). Fine. "Remove setup" should use the toast for undo.
- **Empty states:** good text, no actions (UIV-28).
- **Loading:** "Loading the reading map…" is plain text; the lab has a ring and a hint. Both are adequate.
- **Unknown routes:** four behaviours, mostly silent (UIV-23).
- **Print:** lessons are handled well, with two caveats: the handout layout itself carries no site name, mark or lesson number (only the browser's optional page header would show the tab title), and it mixes two body sizes (10 pt for the lede, figure text and brief, 12 pt for section paragraphs; `print-lesson25-page1.png`). Everything else prints blank (UIV-09).
- **Dark only:** correct for this product. See UIV-16 for why I would not add a light theme yet and what to do instead.

### 8.12 Light lab and phone (glance only)

`lab-desktop-top.png`, `lab-laptop-top.png`, `ev-lab-plan-zoom.png`, `phone-_learn-top.png`, `phone-_reading-top.png`

- The lab is a different, denser dialect of the same language: 12 to 14 px text, 36 to 42 px controls, more fill colors (22 backgrounds on that route alone). That is acceptable for a tool, but it should draw from the same tokens.
- The first screen is five stacked bars before the workspace (UIV-26), and the zoom menu clips its label (UIV-27).
- The H1 "Change one thing. See what it does." at 30 px is a slogan in the place where the tool should say what is loaded ("Lesson 01 · Meet one light").
- Phone: the hero buttons wrap their labels onto four lines (each button is 97x108 px, `phone-_learn-top.png`), and the reading room is 150 screens long.

---

## 9. Three redesign moves with the biggest payoff

All three reuse content and assets that already exist. Sizes refer to the target scale in section 7.6. Widths are for a 1280 px content frame unless stated.

### Move 1. The front door: a hero that shows the idea, and a brand kit

**Goal.** In five seconds a photographer should see what the product teaches (the same face under one light in four positions), trust it, and have one obvious thing to click. A shared link should carry a picture.

```
+----------------------------------------------------------------------------------------------+
| (o) Learning Studio Photography     Learn   Light lab   Your kit   Reading room   Field notes|  64 px, sticky
+----------------------------------------------------------------------------------------------+
|                                                                                              |
|  ONE LIGHT AT A TIME                       +---------+ +---------+ +---------+ +---------+   |
|                                            |         | |         | |         | |         |   |
|  Learn to                                  | render  | | render  | | render  | | render  |   |
|  see light.                                |   0     | |   30    | |   60    | |   90    |   |
|                                            |         | |         | |         | |         |   |
|  Move one softbox around one face and      +---------+ +---------+ +---------+ +---------+   |
|  watch the shadows tell you where it is.     (glyph)     (glyph)     (glyph)     (glyph)     |
|  53 short lessons and a light simulator      Flat        Loop        Rembrandt   Split       |
|  for small flash kits.                                                                       |
|                                            One softbox. One face. Four positions.            |
|  [ Start lesson 1 · 15 min ]   Open the light lab ->                                         |
|                                                                                              |
|  Free · nothing to install · notes stay in this browser · What the simulator models          |
+----------------------------------------------------------------------------------------------+
|  Course                                                        0 of 53   [----------------]  |
```

**Layout.** 12-column grid, 24 px gutters, text in columns 1 to 5, strip in columns 6 to 12. Hero height at most 520 px including 48 px top and bottom padding, so the complete strip is visible at 1280x720 and the course heading shows at 1440x900.
**Type.** Eyebrow caption 12/16. Headline display 64/66, weight 600, tracking -0.03em (48/52 under 960 px, 40/44 under 640 px). Paragraph 20/30 in `--text-2`, `max-width: 30rem`. Meta line 14/20 in `--text-3`.
**Actions: two, not five.** Primary button 52 px tall with an 18 px label, "Start lesson 1 · 15 min" (for returning visitors "Continue: 04 Read the shadow under the brow"). Secondary as a text link with an arrow, vertically centred with the button. "Browse lessons" is unnecessary (the course starts directly below) and "Set up my equipment" moves to the first chapter header as "Using different lights? Set up your kit".
**The strip.** Four frames at 4:5, 176x220 px each at 1440 (160x200 at 1280), 12 px gap, 10 px radius, on `--media-surround`. Use `direction-0.webp`, `direction-30.webp`, `direction-60.webp`, `direction-90.webp` re-rendered at 2x. Under each: a 28 px top-view glyph (sitter dot, camera tick, lime key mark at the real angle) and a 14/20 label in weight 600. Hover or focus: 2 px lime outline on the frame, the glyph's key mark brightens. Each frame links to the lesson that teaches it (03, 25, 25, 53). The pattern names under the frames are for the lighting reviewers to confirm: the site's own caption for the 60° frame is "a patch of light remains", and lesson 25 places the Rembrandt triangle at −57°. With reduced motion off, an optional slow cross-fade between the four frames in the first position can demonstrate the change; never autoplay sound or large motion.
**Tablet (820).** Text block full width, strip below it, four across at 180 px.
**Phone (390).** Headline 40/44, both actions full width and stacked (this fixes the 97x108 px wrapped buttons), strip as a horizontally snapping row with 2.2 frames visible.
**Returning visitors.** Replace the whole hero with a 96 px "Continue" bar: glyph, "Continue: 04 Read the shadow under the brow · 10 min", a primary "Resume" button, and "3 of 53 lessons · Chapter 1 of 8".
**One tagline.** "One light at a time." Delete "SEE · EXPERIMENT · MAKE", "ONE SOURCE. MANY POSSIBILITIES." and "Direction · softness · contrast".

**Brand kit.**

- **Mark.** A lit sphere with a shadow side, which is the subject of the course in one shape. A tested starting point (rendered at 16, 32, 64 and 128 px in `shots/mock-favicon-proposal.png`, the SVG source is not included):

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#0d1218"/>
  <circle cx="16" cy="16" r="10" fill="#27323e"/>
  <path d="M16 6a10 10 0 0 0 0 20a15 15 0 0 1 0-20z" fill="#c5f17b"/>
</svg>
```

- Use the same drawing inline in the header (36 px) instead of the "◒" character.
- `favicon.svg`, a 180 px `apple-touch-icon.png`, and a 32 px PNG fallback.
- **Share image** 1200x630: left half wordmark, "Learn to see light." at 72 px and "53 free lessons and a light simulator" at 28 px; right half the four frames. Add `og:title`, `og:description`, `og:image`, `og:type=website` and `twitter:card=summary_large_image`.
- **Wordmark.** Set "Learning Studio" in weight 600 and "Photography" in 400, on one line at 16 px in the header.
- **Titles.** "Learn · Learning Studio Photography", "Your kit · …", "Reading room · …", "Field notes · …", "About · …".

**Effort.** Hero and brand kit without new renders: M. With the corrected eye material and 2x renders: L.

### Move 2. The learning spine: a chaptered course map and a lesson that opens on the experiment

**Goal.** A learner always knows where they are in 53 lessons, sees progress, and on every lesson sees the picture and the experiment first.

#### 2a. Course map (replaces the 53-card grid)

```
  Course                                              3 of 53 lessons   [===---------------]
  [ Search lessons, for example #39 or shadows ]   Lights: (All) 1  2  3  4     [ ] Hide completed

  1   START WITH ONE LIGHT                               3 of 8  [=====-------]   2 h 9 min
  +---------------------------------------------+  +---------------------------------------------+
  | (v) [img] 01  Meet one light         15 min |  | (v) [img] 02  Know your four lights  25 min |
  +---------------------------------------------+  +---------------------------------------------+
  | (v) [img] 03  Learn to read a shadow 20 min |  ||(>) [img] 04  Read the shadow under  10 min |  <- next up
  +---------------------------------------------+  +---------------------------------------------+
  | ( ) [img] 05  Rebuild a key from two 12 min |  | ( ) [img] 06  Softness is about appa 20 min |
  +---------------------------------------------+  +---------------------------------------------+
  | ( ) [img] 07  Test the front diffuse 15 min |  | ( ) [img] 08  Move the softbox back  12 min |
  +---------------------------------------------+  +---------------------------------------------+

  2   SHAPE THE SUBJECT: POSE AND CAMERA                 0 of 9  [------------]   2 h 15 min
  ...
```

**Chapters.** A proposed split that covers all 53 lessons using the existing ids. The curriculum reviewers should confirm names and order; the design only needs about 8 groups of 4 to 9.

| # | Chapter | Lessons (current numbers) | Count | Time |
| --- | --- | --- | --- | --- |
| 1 | Start with one light | 01 to 08 | 8 | 2 h 9 min |
| 2 | Shape the subject: pose and camera | 09 to 17 | 9 | 2 h 15 min |
| 3 | Control the light: aim, distance, exposure | 18 to 24 | 7 | 2 h 20 min |
| 4 | Classic one-light patterns | 25, 26, 52, 53 | 4 | 1 h 14 min |
| 5 | Two lights | 27 to 31, 33 | 6 | 1 h 40 min |
| 6 | More lights: accents, beams and backgrounds | 32, 34 to 37 | 5 | 2 h 0 min |
| 7 | Mood and color | 38 to 41, 45, 49, 50 | 7 | 2 h 24 min |
| 8 | Ambient light, motion and practice | 42 to 44, 46 to 48, 51 | 7 | 2 h 45 min |

That is 53 lessons and 16 h 47 min in total (summed from the lesson durations), a number worth showing on the home page.

**Chapter header.** 56 px tall, 32 px above, 12 px below. Number in 24/30 weight 600 `--text-3`; name as H3 24/30 (a 12 px caption would be too small for this job); on the right "3 of 8" in 14/20, a 4 px by 160 px progress bar (lime on `--surface-2`), and the chapter time.
**Lesson row.** One link per row. Height 72 px, padding 12 px 16 px, radius 10 px, `--surface-1`, hover `--surface-2`. Columns: state 28 px; thumbnail 56x70 px (4:5, radius 6 px, crop on the face); text flexible; duration 56 px right-aligned in 14/20 tabular. Text: lesson number in 14/20 tabular `--text-3`, title in 16/22 weight 600 on one line with ellipsis, and under it one line of summary in 14/20 `--text-3`. Light count as one to four 6 px dots after the duration.
**States.** Done: 20 px lime disc with a dark check, title in `--text-2`. Next up: 3 px lime left rule and the word "Continue" in lime 12/16 above the title. Not started: hollow 20 px ring in `--border-strong`.
**Grid.** Two columns from 960 px with a 12 px gap, one column below. 8 px between rows.
**Filters.** One 56 px bar that becomes sticky under the header: search (flexible), a segmented control for lights (All, 1, 2, 3, 4), a "Hide completed" checkbox. Remove "Illustrated only".
**Removed.** The 53 "Open studio in new tab" rows (the lab link lives on the lesson), "Open lesson →" (the row is the link), "· Illustrated", and the per-lesson tagline (45 distinct eyebrows become the one-line summary or disappear).
**Classic setups.** Keep the strip above chapter 1 as a second entry point, retitled "Shortcuts: the classic setups", with 12 tiles of 148x92 px (four steps and eight patterns), each with a glyph, a name in 16/22 and the lesson number.
**Height.** 29 row pairs at 80 px plus 8 chapter headers at 100 px is about 3,100 px, against 5,918 px for the grid today, and every chapter fits on one screen (the longest is 500 px).

#### 2b. Lesson page: the study sheet

```
+----------------------------------------------------------------------------------------------+
| header 64 px, sticky                                                                         |
+----------------------------------------------------------------------------------------------+
|  Course / 4 Classic one-light patterns / Lesson 25 of 53          <- Previous   Next ->  [...]|  40 px
|                                                                                              |
|  LESSON 25 · 30 MIN · 1 LIGHT                                                                |
|  Loop and Rembrandt lighting                                                                 |  H1 40/44
|  In Rembrandt lighting the nose and cheek shadows meet. In loop lighting a bright gap ...    |  18/28, max 44rem
|                                                                                              |
|  +--------------------------------------------------+  +----------------------------------+ |
|  |  +-----------------+    +-----------------+     |  |  YOUR EXPERIMENT                 | |
|  |  |                 |    |                 |     |  |                                  | |
|  |  |   -45 frame     |    |   -57 frame     |     |  |  Look for    Read the nose-to-   | |
|  |  |                 |    |                 |     |  |              cheek shadow ...    | |
|  |  +-----------------+    +-----------------+     |  |  Change      Set A's Direction   | |
|  |  -45° · nose shadow     -57° · shadows meet     |  |              from -45° to -57°   | |
|  |  stays separate                                  |  |  Keep fixed  Camera, exposure,   | |
|  |  Flip between frames                             |  |              modifier, distance  | |
|  +--------------------------------------------------+  |  [ Try this in the lab ]         | |
|        figure: columns 1 to 7                          +----------------------------------+ |
|                                                              brief: columns 8 to 12          |
|  CHAPTER 4            Build the key first                                                    |
|  (v) 25 Loop and ...  Begin with the AD300 in the 65 cm or 80 cm softbox, about 30 to 45°    |  prose 17/28
|  ( ) 26 Shape the ... from the camera and above the eyes ...                                 |  max 38rem
|  ( ) 52 Butterfly ...                                                                        |
|  ( ) 53 Split ...     Let the head angle participate                                         |  H3 24/30
|  All 53 lessons ->    ...                                                                    |
+----------------------------------------------------------------------------------------------+
```

**First-screen budget at 1280x720.** Header 64, breadcrumb row 40, eyebrow and title and lede 150, figure and brief 430: total 684 px. The complete figure and the complete brief are visible without scrolling. Today the same screen shows 105 px of one picture and no brief.
**Breadcrumb row.** 14/20: "Course / chapter name / Lesson 25 of 53". On the right: Previous and Next as text links with arrows, and one overflow button ("...") holding "Print this lesson", "Open the lab in a new tab" and "Related reading (7)". This replaces the Print button, the cyan outlined link, the "Related tutorials" button and the caveat paragraph.
**Title block.** Eyebrow caption with number, duration and light count (the duration leaves the button row). H1 40/44. Lede 18/28 in `--text-2`, `max-width: 44rem`, at most three lines.
**Figure (columns 1 to 7, about 620 px).** Two frames of 300x375 px with a 16 px gap (three frames: 196x245 px each; four frames: a 2 by 2 grid), on `--media-surround`, radius 10 px. Captions 14/20 in weight 600 under each frame. One text button, "Flip between frames", opens the viewer. The explanatory paragraph that now sits under the figure moves to the first section of prose, in the normal prose color.
**Brief (columns 8 to 12, about 440 px).** The same component as today, stacked: label column 96 px in lime 14/20 weight 600, text column in 16/24 `--text-1` (about 38 characters per line instead of 25). The single primary button sits at the bottom of the brief, because the action follows the instruction. Its label is always "Try this in the lab". If a progressive "add to my setup" variant is available it is a secondary button beside it; a disabled button is never shown.
**Rail (200 px, columns 1 to 2, below the figure row).** Only the current chapter (4 to 9 items) with state discs, plus "All 53 lessons". Sticky under the header. Prose occupies columns 3 to 9 with `max-width: 38rem`; figures inside sections may extend to column 11.
**Exercise.** Keep the lime left rule. Title H3 24/30 with 16 px below. Steps 17/28. The launch control here becomes a text link ("Open this exercise in the lab"), so the page has one lime button in its header and one at its end. The "Look for" success line becomes a callout row with a check icon.
**Quiz.** As in UIV-22.
**End of lesson.** One primary button, "Mark complete and continue: 26 Shape the shadow cheek with a card", and a text link "Previous: 24 Balance a window with one flash".
**Tablet and phone.** Breadcrumb collapses to "Lesson 25 of 53" with a chapter menu; figure first, then the stacked brief with its button, then prose. This is close to what the tablet already does well.

**Effort.** Course map L (data: add a `chapter` field to each lesson; templates and CSS). Lesson study sheet M.

### Move 3. The reading room as an index, not a wall

**Goal.** Let a reader find the two or three things worth reading for the lesson they are on, in one screen, and see how carefully the list was made.

```
  READING ROOM
  Your portrait reading map.                 134 web resources · 54 book assignments
                                              How these were checked (i)
  [ Web resources  134 ]  [ Book assignments  54 ]

  +------------------------------------------------------------------------------------------+
  | [ Search topics, authors, titles ]   Topic v    Lesson v    Fits my kit v    Level v     |  sticky, 56 px
  +------------------------------------------------------------------------------------------+
   20 of 134 · sorted by lesson order                                         Clear filters

  SOURCE SIZE AND DIFFUSION · 14
  > Diffusing a Light Source to Make it Larger ↗    David Tejada · Nikon · article    [Adaptable]    06  08
  > Apparent light size ↗                           Strobist · article                [Current kit]  06
  v Softbox distance ↗                              Christopher Grey · book pp. 26-33 [Current kit]  08
      A broadly illuminated diffusion surface becomes the apparent source ...
      | TRY ONE CHANGE   In Lights, select A. Change Softbox diameter from 65 cm to 80 cm ...
      Kit adaptation: ...                                                  Reviewed 2026-11-29
  > ...

  DIRECTION AND SHADOW · 11
  > ...
                                   [ Show 20 more ]
```

**Tabs.** "Web resources" and "Book assignments" are two tabs of one page, which removes the separate `#reading/books` list and the "Browse book page assignments" and "Back to reading room" buttons. Keep the per-book routes.
**Sticky filter bar.** One row, 56 px, `--surface-1` with a bottom border, sticky under the header: search (flexible, at least 280 px) and four menus of 44 px height. On tablets it wraps to two rows; on phones it becomes a "Filters (2)" button that opens a sheet. Results line under it in 14/20: count, sort order, "Clear filters" as a text link.
**Default sort.** By linked lesson number, then by level. Today the list opens with 34 Nikon entries in data-file order and the first one is tagged Advanced.
**Groups.** By topic, with a caption heading and a count. Each group is collapsible.
**Row, collapsed.** 64 px. Chevron 24 px; title 16/22 weight 600 with the external arrow (the only white underlined link style); source line 14/20 `--text-3` (author, publisher, type); kit fit as a Tag (pill, 22 px tall, 12/16; lime outline for "Current kit", grey for "Adaptable", orange outline for "Extra equipment"); linked lessons as number chips 28x24 px that link to the lesson and show its title on hover. Under 960 px the source line wraps under the title and the row is 84 px.
**Row, expanded.** Summary 16/24 `--text-2`, `max-width: 38rem`; the "Try one change" block as a lime-rule callout; kit adaptation as plain text; review state and date in 14/20. Three type sizes in the whole component (16, 14, 12) instead of nine.
**Paging.** 20 rows, then "Show 20 more". The first load is about 20 by 64 px plus headers, roughly 1,900 px, against 52,555 px.
**Review notes.** The four "What was checked" disclosures move behind the "How these were checked" link at the top, opening a side panel or an anchored section directly under the intro.
**Books tab.** Starts with a shelf of five tiles, 5 across at 220x140 px: title 20/26, author 14/20, "15 page assignments", edition note in 12/16. Selecting a tile filters the rows below and shows that book's "guided studies" list open by default.

**Effort.** L. The data model does not change; this is templates, CSS and a little state for paging and expansion.

---

## 10. Quick visual wins (small CSS-level fixes)

Each of these is under an hour. Together they remove most of the "unfinished" signals. Selectors are the ones in `dist/styles.css` today.

| # | Fix | Change | Finding |
| --- | --- | --- | --- |
| 1 | Progress label gap | `.progress-label{gap:.75rem}` | UIV-19 |
| 2 | Centre text items in button rows | `.actions{align-items:center}` | UIV-18 |
| 3 | Lesson top row | `.lesson-page-nav{display:flex;align-items:center;justify-content:space-between;gap:1rem}` at every width | UIV-18 |
| 4 | Exercise title spacing | `.exercise h3{margin-bottom:.9rem}` | UIV-18 |
| 5 | Unstyled fields | add `type="text"` in `kit-ui.js`; base rule `input:not([type]),input[type=text],input[type=search],input[type=number],textarea,select{…}` | UIV-06 |
| 6 | Oversized diagram | replace the filename list in line 501 with a class, or use `img[src*="flash-target-patches.svg"]` | UIV-07 |
| 7 | Primary hover and press | `button.primary:hover,.button.primary:hover{background:#d4f79a;border-color:#d4f79a}` `button:active,.button:active{transform:translateY(1px)}` `button.primary:active,.button.primary:active{background:#b3e063}` | UIV-17 |
| 8 | Disabled primary | `button.primary:disabled{background:#2a3644;border-color:#2a3644;color:#abb6c3;opacity:1}` | section 8.11 |
| 9 | Prose measure | `.lesson-section p,.lesson-article .lede,.comparison-study>p{max-width:38rem}` and `.about{max-width:40rem}` | UIV-10 |
| 10 | Helper text measure | `.kit-editor .small,.kit-explainer{max-width:70ch}` | UIV-10 |
| 11 | Brief as rows | `.study-brief-grid{grid-template-columns:1fr}` `.study-brief-grid>div{display:grid;grid-template-columns:7rem 1fr;gap:1rem}` `.study-brief-grid>div+div{border-left:0}` at every width | UIV-10 |
| 12 | One body style in lessons | `.lesson-section p,.exercise ol,.comparison-study>p,.study-brief-grid dd{color:#c9d2dc;line-height:1.65}` | UIV-10 |
| 13 | Reading filter panel | `.reading-controls .control-field{margin:0}` `.reading-controls{row-gap:1rem}` `.reading-controls button{min-height:40px;align-self:end}` | UIV-21 |
| 14 | Source order | sort with `a.localeCompare(b, undefined, {sensitivity:'base'})` | UIV-21 |
| 15 | Quiz band | `.quiz-feedback:empty{display:none}` and `.quiz{padding-bottom:1.2rem}` | UIV-22 |
| 16 | Quiz states | `.quiz-options .correct{border-width:2px;background:#c5f17b14}` `.quiz-options .incorrect{border-width:2px}`; set the feedback color by state | UIV-22 |
| 17 | Completed lessons | lime number badge: `.lesson-card.is-complete .lesson-number{background:var(--accent);border-color:var(--accent);color:#14200c}` (add the class in `lesson-library.js`); in the rail wrap the check in a lime span | UIV-22 |
| 18 | Remove dead filter and tag | delete the "Illustrated only" checkbox and "· Illustrated" | UIV-20 |
| 19 | Heading sizes | `h2{font-size:clamp(1.5rem,2.4vw,2rem)}`; `.classic-guide h3{font-size:1.5rem}` | UIV-15 |
| 20 | Plan zoom arrow | `.plan-pane .plan-zoom select{padding-right:1.7rem}` | UIV-27 |
| 21 | Field borders | `select,input,textarea{border-color:#5d6c7b}` | UIV-16 |
| 22 | Surfaces | `--panel:#18212b; --raised:#212c38` | UIV-16 |
| 23 | Neutral picture surround | `.comparison-study img,.hero-art,.portrait-frame{background:#111}` | UIV-16 |
| 24 | Print anything | replace `main > *` in the print rule with `main:has(> .print-only) > :not(.print-only)` and add `@media print{body,main *{background:transparent !important;color:#111 !important}}` | UIV-09 |
| 25 | Favicon and titles | add `<link rel="icon" type="image/svg+xml" href="./favicon.svg">`, the `og:` tags, and a title per route | UIV-08 |
| 26 | One tagline | remove `.header-note`, `.hero-label` and the left half of `.hero-caption` | UIV-25 |
| 27 | Hero actions | keep the primary and one text link; remove "Browse lessons ↓" and the caption link | section 8.2 |
| 28 | Viewer label | rename "Compare at full size" to "Flip between frames" | section 8.5 |
| 29 | Destructive action | give "Remove setup" a `--danger` text color and an undo toast | UIV-28 |
| 30 | Date format | use one format (2026-12-04) in Field notes and the reading room | UIV-28 |

---

## Appendix A. Page lengths measured on LIVE (first-time visitor)

Scroll height in px, with the number of viewport heights in brackets. No route overflowed horizontally at any of these sizes.

| Route | Desktop 1440x900 | Laptop 1280x720 | Tablet 820x1180 | Phone 390x844 |
| --- | --- | --- | --- | --- |
| `#learn` | 7,264 (8.1) | 7,608 (10.6) | 10,719 (9.1) | 19,597 (23.2) |
| `#lesson/first-observation` | 3,770 (4.2) | 3,765 (5.2) | 4,171 (3.5) | 5,076 (6.0) |
| `#lesson/classic-shaping` | 4,008 (4.5) | 4,003 (5.6) | 4,328 (3.7) | not measured |
| `#lesson/high-key` | 3,830 (4.3) | 3,819 (5.3) | 4,169 (3.5) | not measured |
| `#lesson/posing-and-light` (longest I saw) | 7,528 (8.4) | not measured | not measured | not measured |
| `#equipment` | 5,166 (5.7) | 5,487 (7.6) | 6,667 (5.7) | 11,435 (13.5) |
| `#reading` | 52,555 (58.4) | 54,145 (75.2) | 66,185 (56.1) | 126,765 (150.2) |
| `#reading/books` | 16,316 (18.1) | 16,531 (23.0) | 19,878 (16.8) | not measured |
| `#reading/books/fick-decoded` | 5,857 (6.5) | 5,975 (8.3) | 7,133 (6.0) | not measured |
| `#reading/first-observation` (7 entries) | 3,529 (3.9) | not measured | not measured | not measured |
| `#journal` (empty) | 900 (1.0) | 720 (1.0) | 1,180 (1.0) | 1,162 (1.4) |
| `#about` | 4,777 (5.3) | 4,759 (6.6) | 4,789 (4.1) | not measured |

The desktop, laptop and tablet lesson heights were taken on 0.7.50; 0.7.51 adds about 30 to 60 px through the longer lede. The phone column was taken on 0.7.51.

Structure aids on long pages: the lesson rail is sticky and scrolls to the current lesson. Nothing else is: the header, the lesson filters and the reading room filters all scroll away, no page has anchors or an in-page table of contents, no list is paginated, and there is no way back to the top.

## Appendix B. Reading measure (characters per full line, LIVE, counted from line boxes)

| Text | Desktop and laptop | Tablet |
| --- | --- | --- |
| Lesson lede (17.6 px) | 86 to 88 | 60 to 63 |
| Lesson section paragraph (16 px) | 88 to 92 | 66 to 68 |
| Figure paragraph (16 px) | 90 to 92 | 69 |
| Exercise step (16 px) | 89 to 91 | not measured |
| Experiment brief column | 24 to 25 | 60 to 61 (stacked) |
| About paragraph (16 px) | 97 to 107 | not measured |
| Home hero paragraph (17.6 px) | 62 | not measured |
| Kit editor helper lines (14 px) | 173 and 187 in one line | not measured |

## Appendix C. Evidence index

Note for readers of this copy: this appendix lists the reviewer's working files. Only the screenshots that findings and reports cite (in [`../evidence/ui-visual/`](../evidence/ui-visual/)) and the three prototypes (in [`../extras/`](../extras/)) are included in the review folder.

- `shots/`: screenshots. Prefixes: `fresh-<viewport>-<route>-top|sN|full` (first-time visitor captures), `ev-` (2x close-ups of defects), `st-` (states), `fig-` (figures in context), `edge-` (unknown routes), `print-` (print output), `lab-`, `phone-`, `hidpi-`, `contact-` (all renders and diagrams), `mock-` (my proposal).
- `recheck-live.json`, `recheck-local.json`: the second-pass verification of every defect (LIVE 0.7.51 at 2026-12-04 04:41 UTC, LOCAL 0.7.50).
- `computed-audit-live-desktop.txt|json`, `computed-audit-local-desktop.txt|json`: computed-style histograms.
- `measure-lesson-live.txt`, `measure-pages-live-desktop.txt`: layout and measure data.
- `metrics.jsonl`: page heights per capture.
- `print/`: PDFs of printed pages. `live-now/`: the 0.7.51 files I diffed against the repository.
- `scripts/`: every script used. `notes.md`: running notes.
