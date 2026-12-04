> Part of the [site review of 4 December 2026](../README.md). Reviewer: **Novice learner** (first flash, phone and laptop, first-time visitor). This reviewer is a simulated persona played by a review agent, not a real person; any background it describes is part of the role. Baseline: version 0.7.50; the live site moved to 0.7.51 during the review. The 56 screenshots this report cites are in [`../evidence/novice/`](../evidence/novice/): a name such as `shots/example.png` is stored there as `example.webp`. A screenshot named in the text without a copy there is not included. Scripts named below were working files of the review session and are not included.

# Novice learner review: a first-flash beginner

## 1. Who I am and what I did

In this role I am 29. I shoot portraits on a mirrorless camera in aperture priority, and last week I bought my first flash, a light stand and a softbox. I have never used manual flash or an off-camera light, I had about 40 minutes of patience, and my goal was one good-looking one-light portrait of my partner this weekend.

**Version note, important.** The brief describes release 0.7.50 and the repo checkout is 0.7.50, but the live site changed during the review. The live `app.js` carries `Last-Modified: Fri, 04 Dec 2026 04:21:33 GMT` and the page now loads `app.js?v=0.7.51`. Compared with the checkout, live 0.7.51 differs in `app.js`, `course.js`, `lesson-library.js`, `styles.css` and `index.html`, bumps version strings in four more files, and adds a new file, `lesson-introductions.js`: a plain-language opening paragraph for each of the 53 lessons, shown at the top of the lesson page instead of the catalogue summary and included in the lesson search. It also tightens the lesson header on phones. The lab, the kit editor, the home page and the lesson bodies are unchanged. My first phone read of lesson 1 (about 04:20 GMT) still saw 0.7.50; everything from the laptop pass onward saw 0.7.51. I then re-read lesson 1 on the phone on 0.7.51 and re-checked every finding against 0.7.51. Term counts were recomputed from the live 0.7.51 lesson data. Screenshots named `03-*` and `06-*` show 0.7.50 lesson pages; `34-*` shows 0.7.51.

What I actually exercised (4 December 2026):

- **Phone, 390 x 844, live site, first-time visitor (empty storage, cold cache):** the home page above the fold and all 23 screens of it; lesson 1 (`#lesson/first-observation`) read top to bottom; its exercise followed exactly as written into the lab and back (direction to −75°, Reset starting setup, height to 2.30 m, Return to lesson); the quiz (one wrong answer, then the right one); a note; Mark lesson complete; Next lesson. I also opened `#lab` directly, tried the Portrait / Studio placement switch, a touch drag on the plan and Enlarge, and looked at `#equipment`, `#journal`, `#about`, "Related tutorials" and "Compare at full size".
- **Default first lab load:** once on the phone with the automatic (GPU) engine and a fresh profile, to judge the loading experience only. Everything else used the software engine for speed, as the brief asked. I do not report any render speed or grain from this container.
- **Laptop, 1280 x 720, live site, separate browser profile (as if tomorrow on my laptop):** home, lessons 2, 3, 4 and 6 in full, lesson 22 skimmed, the lesson search with 39 beginner words, the Reading room search with 11 words, and Your kit, where I told the site I own one generic 300 Ws strobe and one 60 cm softbox and then re-opened home, lessons 1, 2, 6 and 27 and the lab to see what adapted.
- **Next day:** the same phone profile again on the live site (home, Continue learning, lesson 1, Field notes, lab).
- **Lab play:** the heavy loops (eight recipes, plan dragging, 3D view, Keep frame, pose and framing) ran on the local mirror, and I then confirmed each behaviour I report on the live site.
- **Source reading:** `dist/course.js` (lessons 1 to 6, 22, 25 and 52 in full), the live 0.7.51 `course.js` and `lesson-introductions.js` (all 53 introductions read, and scripted term searches over all 53 lessons), `dist/app.js` around the lab guide and kit code, `dist/kit.js`, `dist/index.html`, `ASSET_LICENSES.md`, and all 121 image files under `dist/assets`.
- The 35 scripts and the running notes were working files and are not included. Screenshot names below (`<name>.png`) refer to [`../evidence/novice/`](../evidence/novice/) (`<name>.webp`).

What I did not cover: lessons 7 to 21 and 23 to 53 in depth (only titles, summaries and term searches), the 133 external reading links (unreachable from here), printing, notebook export and import, any real phone (touch emulation is not a finger, and a real phone's browser bars make the visible screen shorter than 844 px, so my phone numbers are the kind case), a real GPU, and accessibility beyond what I tripped over.

## 2. Verdict in one paragraph

The first ten minutes are better than most free courses: I knew it was about portrait light, the green button took me to a short first lesson, and when I dragged one slider the far cheek fell into shadow exactly as the lesson said it would. That is a real "oh" moment and the site earns it. Then three things stopped me. First, the site never tells me how to get from the simulator to my actual flash: how to fire it off the camera, which camera mode and settings to use (the first starting settings are in lesson 22 of 53, written for a Nikon Zf), what power to set, how to put a softbox on a stand safely. "Repeat with a sitter." is one sentence, and for me it is the whole weekend. Second, right after my first win the site sends me to lesson 2, "Know your four lights", a 25 minute measurement study of four specific flashes I do not own. That is where I would have closed the tab. Third, the language still assumes I speak studio. The 0.7.51 release that went live during this review helps a great deal (lesson 1 now opens with "The main light in a portrait is called the key."), but there is still no glossary, "fill" and "stop" are used many lessons before they are introduced, "image right", "normal sync", "modifier" and "catchlights" are never explained, and the home page and the lab still speak in jargon. Underneath, this is a thoughtful, honest, carefully built workshop for its owner's kit. To become a great resource for people like me it needs a front door: a start-here lesson, a plain-language layer, a path that fits one flash, and at least one real photograph of what I am aiming for.

## 3. What is already excellent (keep it)

1. **One change, one visible effect.** Lesson 1's promise held. At −45° the cheek patch I sampled read RGB 133/112/98; at −75° it read 0/0/0, and the two lesson pictures match what the lab drew. The headline in the lab, "Change one thing. See what it does.", is the best sentence on the site.
2. **The sticky portrait on the phone.** While I scroll the light controls, a compact portrait card stays pinned at the top with "Keep frame" and "Enlarge" (`04-lab-l1-phone-02.png`). I could watch the face while moving a slider. Protect this.
3. **Return to lesson puts me back where I left.** "Return to lesson" landed me at the exercise block (scroll position 2,855 of 5,076 px on 0.7.51), and the button had changed to "Resume your experiment" with "Resume keeps your edits. A new tab starts fresh." (`05-lesson1-after-return.png`). I did not get lost between the two pages.
4. **Compare tools.** "Compare at full size" opens a flip viewer with Previous and Next, and in the lab "Keep frame" twice gives "Both frames are ready to compare." and a "Compare my frames" viewer. Flipping two frames in place is exactly how a beginner sees a shadow move.
5. **Lesson 3's four-frame strip (0°, −30°, −60°, −90°)** with the labels "loop lighting" and "split lighting", plus the one practical sentence I had been waiting for: begin with the light centre roughly 30 to 50 cm above the eyes, aimed toward the face. Lessons 3 and 4 contain no brand names at all and I could follow both.
6. **The 3D view and dragging on the plan.** In 3D view I finally saw a stand, a softbox, a sitter and a camera in a room, with a "1.65 m Height" handle (`16-lab-3d-view.png`). Dragging light A on the top view redraws the portrait live (`16b-lab-mid-drag.png`). That was the most fun I had.
7. **Honest tone and a real memory.** The lessons say plainly what the simulator cannot show ("Treat a mismatch as an observation to investigate rather than evidence that one picture is wrong."). My note autosaved while I typed, the next day the home page showed "1 / 53", the button said "Continue learning", lesson 1 showed "Completed ✓" and my note was waiting in Field notes with "Continue this lesson". No account, no cookie banner, nothing asked of me.
8. **The loading overlay.** "Preparing your portrait" with a ring, then a grainy picture that visibly cleans itself up, with the controls usable throughout (`07-auto-load-000300.png`, `07-auto-load-002000.png`). I understood that it was working.
9. **Kit awareness, where it exists.** After I saved a one-light kit, lesson 1's step read "only the 60 cm softbox is on", lesson 6 added "Both boxes are 60 cm. Use one on A and halve its distance along the same line to make it appear larger.", and lesson 27 told me "Assign B in Your kit before adding this source." That felt like being seen.
10. **The new lesson introductions (0.7.51).** Every lesson page now opens with a plain paragraph instead of the catalogue line. Lesson 1: "The main light in a portrait is called the key. Its position gives a face shape by lighting some surfaces and leaving others in shadow." Lesson 6: "A soft shadow fades gradually into the light." Lesson 22: "One stop is a doubling or halving of exposure." This is exactly the voice a beginner needs. It deserves to be on the home cards and in a glossary too (NOV-07, NOV-16).

## 4. Findings, most important first

Each finding has the same id in [`../all-findings.json`](../all-findings.json). LIVE means confirmed on the live site at release 0.7.51 unless I say otherwise; LOCAL means the local mirror of the 0.7.50 checkout, whose lab and kit code is identical to live. Three are defects (NOV-06, NOV-13, NOV-14); the rest are improvements or ideas.

### NOV-01. There is no "before lesson 1": how to fire the flash, which camera mode and settings, what power (improvement, high)

- **Where:** home hero; lesson 1 exercise step 4; lesson 22; lesson search on `#learn`.
- **Evidence (LIVE and source):** I also read the 53 introductions added in 0.7.51; they add no trigger, camera mode or starting settings guidance (lesson 22's introduction does define a stop). Lesson 1's only real-world instruction is step 4: "Repeat with a sitter. Start at the same place for each move and record one shadow that helped you tell the sideways and upward movements apart." Starting camera settings first appear in lesson 22 of 53: "For a seated studio exercise on the Nikon Zf, start at 1/160 s, ISO 100, f/5.6, with Auto ISO off. Take a frame without flash." Triggering appears only in lesson 22 ("Check the whole trigger chain", which is about Godox X receivers, a Nikon XR and a Sigma optical slave), lesson 2 and lesson 42. The lesson search returns 0 for "glossary", "beginner", "checklist", "aperture priority" and "safety"; "trigger" returns lessons 02, 22 and 51. Across all site scripts "hot shoe" occurs 0 times and "aperture priority" 0 times. "normal sync" is used in 7 lessons from lesson 2 on and never defined. Flash power fractions first appear in lesson 22 ("Moving from 1/4 to 1/8 power reduces one flash by one stop."). The lab says "EV is a relative model setting, not a flash power fraction or TTL compensation.", so I cannot translate "0.0 EV" into a number on my flash. The lab shows f/5.6, ISO 100 and 1/160 s under the portrait but nothing says "copy these to your camera".
- **Why it matters to me:** I shoot aperture priority. With a flash that means my camera will pick a slow shutter for the room and I get blur or a muddy mix, and at 1/160 s, f/5.6, ISO 100 my mirrorless viewfinder goes dark unless I switch off exposure preview. I do not know any of that yet, and nothing here tells me. The hero promises "make the photograph in your studio"; for a true beginner the course stops at the simulator.
- **Recommendation:** Add a short, brand-neutral "Lesson 0: Your first flash frame" (about 10 minutes) and link it from the hero ("New to flash? Start here") and from lesson 1 step 4. Contents: (1) what you need (camera with a hot shoe, one flash, a radio trigger or cable, stand, softbox with the right mount, a person or stand-in); (2) trigger on the camera, same channel and group, press test; (3) camera in M, ISO 100, 1/125 s (at or below the camera's flash sync speed), f/5.6, Auto ISO off, electronic or silent shutter off, exposure preview off on mirrorless; (4) a frame without flash should be nearly black; (5) flash in manual at 1/16, light about 45° to the side, a little above the eyes, about 1 m away; too bright means one step down, too dark means one step up, and each step is one stop, which is what the lab calls 1 EV; (6) a five-line troubleshooting box (dark band across the frame, flash does not fire, picture white, picture black, picture orange). Offer it as a printable one-page checklist.

### NOV-02. Lesson 2, "Know your four lights", sits right after the first win and is about four flashes I do not own (improvement, high)

- **Where:** `#lesson/know-your-lights`; "Next lesson" on lesson 1; the home hero "Continue learning" after lesson 1.
- **Evidence (LIVE):** After I completed lesson 1 the hero button became "Continue learning" and pointed to `#lesson/know-your-lights`, as did "Next lesson". The lesson's headings are "Energy and beam are different", "Nikon versus Sigma", "Read the same two patches", "Choose by the job". The exercise needs two speedlights and a matte target ("Bare pair at equal fraction. Put each flash window on the same mark ... Set both to 50 mm and the same manual fraction, Nikon on FX Standard."), and the method is "average one unclipped, black-level-corrected linear RAW channel in each square. Subtract each square’s no-flash baseline." There is a button "View the Nikon and Sigma guide-number table", the printed lesson adds a record table with the columns "Nikon SB-5000" and "Sigma EF-530", and the quiz options are "GN 53 versus GN 34.5 without checking zoom" and "300 Ws versus GN 53 as if they shared units". There is no portrait in the lesson. In 0.7.51 the page opens with a friendlier paragraph ("Which flash would you put inside a softbox for a busy portrait session?"), but everything below it is unchanged. A scripted count of gear names in the lesson text gives 18 for lesson 2 against 0 for lessons 3 and 4. With my one-light kit saved, the page was unchanged (AD300 4 times, Sigma 6, Nikon 7) and still titled "Know your four lights". Screens: `08-know-your-lights-laptop-0.png`, `08-know-your-lights-laptop-1.png`, `08-know-your-lights-laptop-4.png`.
- **Why it matters to me:** This is the single place I would have quit. I had 40 minutes, I had just had my first success, and "Continue" gave me 25 minutes of someone else's bench test. I felt the site was not for me.
- **Recommendation:** Take lesson 2 out of the numbered path. Keep it as an optional study on the Your kit page ("Compare two flashes you own"). In its place put a five-minute generic "Know your light" card (what Ws or a guide number means, what recycle time and a modeling lamp are, where the power buttons are). Make "Continue learning" and "Next lesson" go from lesson 1 to lesson 3 for anyone who has not saved a kit containing those four flashes, and show a "Not my gear, skip" link at the top of any gear-specific lesson.

### NOV-03. On a phone, the lab opened from a lesson shows no picture on its first screen, and the control the step names is two screens away (improvement, high)

- **Where:** `#lab` reached from "Try this in the lab" or "Try in this tab" on a lesson, phone widths; also a 720 px tall laptop.
- **Evidence (LIVE, measured twice, fresh and returning profile):** At 390 x 844 the portrait canvas starts at y = 959 px, below the 844 px screen; at 360 x 640 it also starts at 959 px. The first screen is the title, Export setup, Import, the Starting setup select, Reset starting setup, Use your own lights, and the 443 px lesson guide (`04-lab-l1-phone-fold.png`, `19-lab-from-lesson-smallphone-fold.png`). The guide says "In Lights, move A’s Direction around subject from −45° to −75°." at y = 500; the "Direction around subject" slider is at y = 2,253, which is 1,753 px or 2.1 screens lower. Step 3 says "Choose Reset starting setup": that button is at y = 230, 1,968 px (2.3 screens) above where I was standing at the slider, and the "Light centre height" slider I need next is at y = 2,421, another 2.6 screens back down. "Return to lesson" is 1.8 screens above the sliders. The exercise steps are a collapsed plain list with no checkboxes; opening them makes the guide 1,111 px tall and pushes the portrait to y = 1,627. Opened directly without a lesson, the portrait is on the first screen (y = 536), so it is the guide that pushes it out.
- **Laptop, 1280 x 720 (LIVE):** the guide's Change text is at y = 317 to 371 and the Direction slider at y = 1,053; the first scroll position where the slider is visible is 360 px, where the Change text and the Reset button are already off screen; the Height slider needs 520 px. At 1440 x 900 the Direction slider and the text fit together, the Height slider does not.
- **Why it matters to me:** I tapped a green button that said "Try this in the lab" and got a page of buttons and small text with no face. I had to hold the instruction in my head, scroll past Compare source, a status line, Advanced rendering, Aperture, ISO and Shutter, find a tab called Lights, and then find the slider. I managed, but that is the moment the lab felt like software rather than a lesson.
- **Recommendation:** On narrow screens put the portrait first and reduce the guide to one sticky line: "Step 2 of 4: set Direction around subject to −75°" with "Show me" (jump to the control), "Done" (next step) and "Reset" right there. Move Export setup, Import and Use your own lights into a "More" menu when a lesson is active. Keep the sticky portrait exactly as it is.

### NOV-04. Lessons 1 and 4 lack the "Find A’s direction" jump button that lesson 3 already has (improvement, medium, small effort)

- **Where:** `dist/course.js` (`labShortcut`), `dist/app.js:331` (shortcut labels; line 332 in live 0.7.51), lab guide.
- **Evidence (LIVE and source):** Opened from lesson 3, the lab guide shows a button "Find A’s direction"; tapping it scrolled me to the slider (scroll position 1,697) and focused it (`25-shortcut-button-shadow-direction.png`, `25-shortcut-after-shadow-direction.png`). Opened from lesson 1 ("Begin here") and from lesson 4 (a lesson entirely about height) there is no such button. In `course.js` lessons 1, 2, 4, 8, 10, 15, 16, 19, 22, 26, 28, 44, 45, 48 and 49 have no `labShortcut`; `app.js:331` already defines the labels for `height` ("Find A’s height") and `azimuth` ("Find A’s direction").
- **Recommendation:** Add `labShortcut: 'azimuth'` to `first-observation` and `labShortcut: 'height'` to `key-height-study` today. Better: allow a list, so lesson 1 gets both "Find A’s direction" and "Find A’s height", and place a copy of the button inside each exercise step.

### NOV-05. The home page does not say who this is for, that it is free, or what I need, and it does not say the course is written around one specific kit (improvement, high)

- **Where:** `#learn` hero; `#about`.
- **Evidence (LIVE):** Above the fold on a phone: "YOUR PORTRAIT LIGHTING WORKSHOP", "Learn to see light.", "Start with a single source. Shape a face, understand a shadow, then add another light with a purpose. Learn with your gear, experiment here, and make the photograph in your studio.", then four competing actions: "Start with one light", "Explore the light lab", "Browse lessons ↓", "Set up my equipment". The word "free" appears nowhere in the interface (0 matches on home, About, lesson 1, Field notes and the Reading room); "beginner" 0 on home; nothing says how long, what I need, or whether I must set up equipment first. The About page says what the home page does not: "This is an original learning journey built for an AD300Pro II, V100N, SB-5000, and Sigma EF-530 DG SUPER, with two softboxes and a shared accessory kit. The lessons combine established lighting principles with exercises tailored to that equipment." and "The app is static and uses no account, analytics, or server database."
- **Why it matters to me:** I arrived from a forum link. In the first 60 seconds I could tell what it was and what to tap, but not whether it was for someone at my level, whether it would ask for money or an email, or whether my different-brand flash was a problem. "Single source" and "your studio" are not my words; I have one flash and a living room.
- **Recommendation:** Rewrite the hero lead in plain words and add one line of facts under the buttons: "Free. No account. Works with any flash. 34 of the 53 lessons need only one light. Your notes stay on this device." Keep one primary button, make "Explore the light lab" secondary, and replace "Set up my equipment" with "New to flash? Start here" (NOV-01). Add one honest sentence: "The examples use the author's Godox and Nikon kit; tell us yours and the lab adapts."

### NOV-06. The primary hero button wraps onto four lines on phones narrower than 430 px (defect, medium, small effort)

- **Where:** `#learn`, `section.hero .actions`, first visit.
- **Evidence (LIVE, fresh, measured at five widths):** "Start with one light" renders 75 x 108 px at 360 px wide, 89 x 108 at 375, 97 x 108 at 390 (label on four lines: Start / with / one / light), 108 x 87 at 414, and a normal 178 x 45 only at 430. "Explore the light lab" does the same. "Set up my equipment" is a 161 x 20 px tap target. After lesson 1 the shorter label "Continue learning" fits (170 x 66), so the worst layout is the one every first-time phone visitor gets. Screens: `01-home-phone-fold.png`, `19-hero-cta-360.png`, compare `06-home-after-l1.png`.
- **Recommendation:** On narrow screens stack the hero actions: primary button full width on its own row with `white-space: nowrap`, the secondary below it, the two text links on a third row with at least 44 px of tap height.

### NOV-07. No glossary: definitions now exist but arrive late or never, and the home page and the lab still speak jargon (improvement, medium)

- **Where:** lesson pages (`lesson-introductions.js` in 0.7.51, `course.js`), lab labels, home "Classic setups".
- **Evidence (live 0.7.51 lesson data, plus LIVE pages):** The new introductions define many terms in the lesson where they become the topic: "key" at the top of lesson 1 ("The main light in a portrait is called the key."), "front diffuser" in lesson 7, broad and short lighting in lesson 15, "feathering" in 18, "falloff" in 20, "stop" in 22 ("One stop is a doubling or halving of exposure."), "fill" in 27 ("A second light, called the fill"), grid and snoot in 35, HSS in 42. That is real progress. What is still missing: (1) there is nowhere to look a word up; the site markup has no `abbr`, `dfn` or tooltip, and searching lessons for "glossary" gives "No matching lessons. Try another search or clear the filters." (2) Words are used long before they are defined: "fill" is on the home page ("Add fill") and in lesson 4 ("Try height before adding fill"), 23 lessons before its definition; "stop" is used from lesson 7, 15 lessons before its definition. (3) Some are never defined anywhere: "image right" or "image left" (40 lessons, first in lesson 1 step 1: her right or mine?), "normal sync" (7 lessons, from lesson 2), "modifier" (17 lessons, from lesson 1), "catchlights" (5 lessons), "TTL" (3 lessons) and "sitter" (44 lessons). (4) In the lab, "Direction around subject -45.00°" has no legend for where zero is or which side is negative. (5) The home page's "Classic setups" list is twelve terms with no gloss: "Key alone", "Add fill", "Add a hair light", "Light the background", "Butterfly / Paramount", "Loop & Rembrandt", "Split", "Broad & short", "Clamshell", "Rim light", "Low key", "High key". Good models already exist beyond the introductions: lesson 3 defines loop, Rembrandt, broad and short inline, lesson 6 defines softness against contrast, and the lab explains EV in nine words ("+1 EV doubles this source. −1 EV halves it.").
- **Why it matters to me:** Each undefined word is small. A dozen of them on the home page and in the lab told me I was not the intended reader, before I ever reached the lesson that explains them. The full list is in the jargon log in section 7.4.
- **Recommendation:** Collect the definitions that the introductions already contain into a Glossary page (about 40 terms, one plain sentence and one small picture each), add the missing ones, and link it from the header and from an empty search result. Make the first use of each term in a lesson, on the home page and in the lab tap-to-define. Define "image left and right" and "sitter" once in lesson 1. Under the direction slider add "0° = light beside the camera. Minus = to the camera's left. 90° = straight from the side." and show whole degrees.

### NOV-08. The safety and space side of a real softbox is missing, and lesson 1 asks for a 2.30 m light without mentioning the ceiling (improvement, medium)

- **Where:** lesson 1 steps 3 and 4; lab Room & windows; About.
- **Evidence (LIVE and source):** Across the site scripts "sandbag" occurs 0 times, and there is nothing on assembling a softbox, locking a stand, cables or a hot modeling lamp. The About page lists "Stand reach, stability, physical collisions, and exact accessory mounting" among the things the lab does not simulate. Lesson 1 step 3 says "raise Light centre height from 1.65 m to 2.30 m" and step 4 says "Repeat with a sitter." A 65 cm softbox centred at 2.30 m has its top edge at roughly 2.54 m when tilted down at the face and 2.63 m upright; many living rooms have ceilings near 2.4 m. When I set the lab's ceiling to 2.4 m the height slider still let me reach 2.30 m (its limit became 2.3) and nothing warned me (`27-ceiling-24-height-230-3d.png`). The default room is 5.0 x 4.8 x 2.8 m with the sitter 1.8 m from the back wall and the camera 1.70 m away at 85 mm; nothing says how much floor lesson 1 needs or what to do in a smaller room.
- **Why it matters to me:** A softbox on a fully raised stand over my partner's head is the one part of this weekend where someone could get hurt, and it is the part the course is silent on.
- **Recommendation:** Add a short "Set up safely" box to Lesson 0 and to lesson 1 step 4: legs fully spread with one leg under the softbox, weight on the base, sections locked, cable routed away from feet, let the lamp cool. Add "Space you need: about 2.5 x 4 m and a ceiling above 2.4 m; in a smaller room use a 50 mm lens and move the sitter closer to the wall." Reword the real-room part of step 3 to "raise the light as high as your ceiling safely allows, around 60 to 80 cm above the eyes". In the lab, show a gentle note when the top of a softbox would pass the ceiling.

### NOV-09. The study faces feel uncanny and there is no real photograph anywhere on the site (improvement, medium)

- **Where:** home hero image, every lesson comparison, the lab portrait; `dist/assets`.
- **Evidence (LIVE and source):** All 121 image assets are 3D renders or line drawings (1 hero render, 95 webp renders and 25 svg diagrams in `assets/lessons`; contact sheet of twelve in `30-asset-contact-sheet.png`); the About page states "This site does not reproduce their photographs or lesson text." The irises render brick red: in `assets/lessons/direction-0.webp` the saturated iris pixels average RGB 90/52/44 with a median hue of 9°, and in the hero image 87/54/44 with a hue of 14° (`ASSET_LICENSES.md` calls it a "brown eye material"). There is no catchlight in either eye in any render I saw (`26-eyes-zoom-direction-0.png`), although the lesson 3 card on the home page says "The nose shadow, cheek shadow, and catchlights reveal where the light actually is." Both characters use pale skin (`young_caucasian_female`, `young_caucasian_male2`) and the lab offers hair tones only. The expression is a fixed blank stare.
- **Why it matters to me:** I came because of portraits I save on Instagram. The first thing I saw was a waxy face with red eyes and no life in them. It is a good measuring dummy for shadows and I did learn from it, but it never showed me what I am aiming for, and it does not look like my partner. I asked "what should my photo look like when I get this right?" and the site has no answer.
- **Recommendation:** (1) Fix the eyes: a neutral brown or grey iris and a simple reflection of the key light so catchlights exist. (2) Shoot a small set of the owner's own photographs (one real face, the same five or six setups as the first lessons) and show each beside its render as "simulator" and "real photo"; put one such pair in the hero. (3) Add at least one deeper skin tone. (4) Until then, link "See real examples" from each early lesson to the reading entries that contain setup photographs.

### NOV-10. Free play in the lab does not reward a newcomer: the default framing makes the face tiny and the recipes look the same (improvement, medium)

- **Where:** `#lab` opened directly; "Reference recipe" select; home "Classic setups" thumbnails.
- **Evidence (LIVE default state, LOCAL for the eight renders):** Opened directly, the lab uses the "Head and shoulders" framing: a standing figure in a teal T-shirt from the hips up, in a 302 x 378 px canvas on my laptop, with the face about 85 px wide (`14-lab-direct-laptop-fold.png`). I stepped through "Soft loop portrait · 2 lights", "Four-light studio portrait · 4 lights", "Hard editorial portrait · 4 lights", "Bright background, shaped face · 4 lights" and "Low key with a small accent · 2 lights": at this size the first four look like the same picture with a slightly different wall (`15-recipe-soft-loop-portrait.png`, `15-recipe-four-light-studio-portrait.png`, `15-recipe-hard-editorial.png`, `15-recipe-bright-background.png`). The four home thumbnails for 1, 2, 3 and 4 lights are likewise hard to tell apart. The best-looking frame I got needed three changes that nothing suggested: recipe "One-light Rembrandt", framing "Hair and face detail", pose "Three-quarter, face turned back" (`16b-pretty-rembrandt-threequarter.png`).
- **Why it matters to me:** "Can I make something nice in two minutes?" is the test I apply to any creative tool. Here the honest answer was no, not without knowing which three menus to change.
- **Recommendation:** Open portrait recipes in "Hair and face detail" framing with a pose that suits them. Turn the recipe select into a strip of small rendered thumbnails with one-line plain descriptions ("soft and friendly", "dramatic, one side dark"). Add a "Before / after" toggle for the last change, and a "Show me something dramatic" button that loads the Rembrandt close-up.

### NOV-11. Lesson 1 asks me to compare with "the starting frame" but never tells me to keep one (improvement, medium, small effort)

- **Where:** lesson 1 exercise steps 1 and 2; lab "Keep frame".
- **Evidence (LIVE):** Step 2 reads "Set Direction around subject to −75°. Keep the light height, distance and output fixed. Compare the same cheek with the starting frame." No step mentions "Keep frame". The lab does have it: one tap gives "Frame 1 kept. Keep a second frame to compare.", a second gives "Both frames are ready to compare." and "Compare my frames" opens a flip viewer (`22b-keep-2-laptop.png`, `22-compare-frames-phone.png`). I compared from memory and only found the feature later by accident.
- **Recommendation:** Step 1: "Tap Keep frame to save this starting picture." Step 2: "Tap Keep frame again, then Compare my frames." Or keep the starting frame automatically whenever a lesson opens the lab and label it "Start".

### NOV-12. Your kit is framed around someone else's gear, and the course only half adapts once I describe mine (improvement, medium)

- **Where:** `#equipment`; home cards; lessons 1, 2, 6; lab.
- **Evidence (LIVE):** A new visitor's inventory is pre-filled with four flashes (Godox AD300Pro II, Godox V100 N, Nikon SB-5000, Sigma EF-530 DG SUPER NA-iTTL). My softbox has to be entered as "Instead of Godox S65T 65 cm" and again as "Instead of Lapgood 80 cm", with the hint "For a single box, use the same size in both fields and practise one light at a time." The form speaks of "Source A" to "Source D", "roles", "relative EV" and "Snoot on A · example SN-04". Saving works and says "Your kit is active. Open a lesson or the light lab." What adapted: the hero link became "Edit my kit"; lessons gained a "Your kit for this reference" box; lesson 1's step said "only the 60 cm softbox is on"; lesson 6 added the "Both boxes are 60 cm" line; the lab's light A was headed "Generic 300 Ws strobe". What did not: the home cards ("Know your four lights"; "Compare your 65 cm and 80 cm softboxes at the same distance"), lesson 1's body ("use the AD300’s modeling lamp"), all of lesson 2, the path order, and the library, which still shows 53 equal cards with no sign of which ones I can do with one light. The plan still draws ghost lights B, C and D.
- **Why it matters to me:** I did what the site asked and told it what I own. The reward was a renamed light in the lab. The course itself still talked to the owner.
- **Recommendation:** Replace the first screen of Your kit with three questions (How many lights? What kind: studio strobe, speedlight, LED? Softbox size, or none?) and a single softbox field with "add a second softbox" as an option. Then use the answer everywhere: badge each library card "You can do this" or "Needs 2 lights", default the library to lessons I can do, skip gear-specific lessons in "Continue", and replace product names in lesson bodies with roles ("your flash", "its modeling lamp if it has one").

### NOV-13. "How many lights do you use?" snaps back to "2 lights" after I start a one-light kit (defect, low)

- **Where:** `#equipment`, kit editor.
- **Evidence (LIVE and LOCAL, three runs):** The select shows "2 lights" by default although the example kit holds four. I chose "1 light" and pressed "Start a blank kit". The kit then had one light ("My light 1") and the select showed "2 lights" again (`10-kit-blank-1light-a.png`). I thought it had not worked.
- **Recommendation:** Keep the select on the number just used, or remove it and offer four buttons ("1 light", "2 lights", "3 lights", "4 lights").

### NOV-14. Four kit modifier name fields are unstyled and look disabled (defect, low)

- **Where:** `#equipment`, "Your modifiers".
- **Evidence (LIVE and LOCAL):** The two "Your softbox name" inputs and the two "Your snoot name" inputs compute to background rgb(59, 59, 59) with a 2px inset rgb(133, 133, 133) border, the browser default for the page's dark scheme. Every other kit text input computes to background rgb(14, 21, 29) with a 1px solid rgb(72, 85, 101) border (`09-kit-laptop-02.png`, `10-kit-saved-b.png`). They look greyed out; I hesitated before typing.
- **Recommendation:** Give those four inputs the same class or selector as the other kit text inputs.

### NOV-15. Owner-specific wording leaks into public text (improvement, medium, small effort)

- **Where:** `#equipment` example kit; `dist/equipment.js`; `dist/course.js` lessons 1, 2, 22, 35.
- **Evidence (LIVE and source):** Your kit shows "Working firing arrangement confirmed by the owner.", "The owner confirms the SR adapter fits, so the AK-R1 magnetic snoot can move onto this flash." and "The owner confirms that the SR adapter fits both Nikon and Sigma." The first of these is also the default Notes text of the Sigma entry in every visitor's stored kit. Lessons say "Either older speedlight can carry the small AK-R1 snoot via your SR adapter", "The SB-5000 uses your XR", "The Sigma fires successfully in your setup", "on the Nikon Zf", and lesson 1 says "If available, use the AD300’s modeling lamp to help aim".
- **Why it matters to me:** "The owner"? I am not the owner, and "your XR" is not mine. It reads like I walked into someone's private notebook.
- **Recommendation:** In lessons, name roles and give the example in brackets: "your flash's modeling lamp, if it has one (the example AD300 does)". Move the owner's confirmations into the example kit's notes under a heading such as "Notes from the author's own kit".

### NOV-16. The home library is 23 phone screens of 53 equal cards, with no stages and no path for one flash (improvement, medium)

- **Where:** `#learn`.
- **Evidence (LIVE):** On my phone the home page is 19,597 px tall, 23.2 screens, 2,634 words, with 53 cards of about 306 to 358 px each under "Your learning journey 0 / 53". The course totals 1,007 minutes. 34 of the 53 lessons need one light (600 minutes), but nothing says so; the "Flash count: 1 flash" filter shows them only if I find it, and it resets on reload. The "Illustrated only" checkbox changes nothing (53 of 53 lessons remain). The cards still show the catalogue summaries, which are much denser than the new introductions: the lesson 2 card says "Compare useful capabilities without turning incompatible specifications into a false power ranking." while the lesson page opens with "Which flash would you put inside a softbox for a busy portrait session?". The recipe I need this weekend is lesson 25, "Loop and Rembrandt lighting", which tells me to begin with the softbox about 30 to 45 degrees from the camera and above the eyes; it is 24 lessons away. Before it come lesson 5 (drawing a floor plan and side elevation so another photographer can rebuild my setup) and lesson 6 (comparing two softboxes, with a quiz whose answer is "0.8125 m from the cheek" and the word "subtend").
- **Why it matters to me:** "0 / 53" and an endless scroll told me this was a semester, not a weekend. I could not see my next three steps.
- **Recommendation:** Group the lessons into five or six named stages, collapsed by default, with "Your next 3 lessons" on top. Offer a "One flash, one weekend" path of five lessons (1, 3, 4, 25, then 52 or 53; about 90 minutes) and say "34 lessons need only one light". Move lessons 5 and 6 after the first classic patterns. Put the first sentence of each new introduction on its card in place of the catalogue summary. Remove the "Illustrated only" filter, and remember the flash-count filter.

### NOV-17. On a phone, "Studio placement" hides the portrait, so dragging a light is blind (improvement, medium)

- **Where:** `#lab`, phone, "Portrait" / "Studio placement" switch.
- **Evidence (LIVE):** In "Studio placement" mode the portrait canvas has height 0 and no pinned preview is shown (`17-lab-phone-studio-placement.png`). A touch drag on the plan moved light A from −45° to 43° (`17-lab-phone-after-touch-drag.png`), but I had to switch back to "Portrait" to see what it did. On the laptop the same drag redraws the face as I move, which was the most rewarding thing in the lab. Touch emulation only; needs a real-device check.
- **Recommendation:** Keep the compact portrait card pinned above the plan in "Studio placement" mode, the same card that already stays pinned above the sliders.

### NOV-18. Lab labels and helper text are written for power users at first contact, and one thing has several names (improvement, medium)

- **Where:** lesson header, lab header, lab portrait panel.
- **Evidence (LIVE):** The same place is called "Light lab" (navigation), "the lab" (buttons), "studio" ("Open studio in new tab"), "interactive study" (hero link) and "Portrait study" (panel title); the setup menu is "Starting setup" with a lesson, "Reference recipe" without, and "Base recipe" lower down. Before I have seen the lab, the lesson says "This opens a controlled starting setup for the lesson. Save any custom lab setup before switching lessons. A new tab starts fresh with this lesson’s reference." The first sentence inside the lab guide is "Resume lasts in this tab. Save setup to reopen it later from Field notes." Under the portrait: "Camera and subject stay fixed. Solo hides other flashes, windows and ambient. The portrait PNG shows this view. Save setup and Export setup keep all sources." The status line starts "Software · Detailed model ready · 384 × 480" or reads "GPU · Refining light · 2 samples / 64", with a button "Refine grain to 128 samples". Beside the distance slider: "To aim point 1.20 m · Box spans 30.3° there". The direction reads "-45.00°" although it moves in whole degrees. In the top view the sitter is an unlabelled oval. Lights I do not own appear as "B Fill Off", "C Background Off", "D Hair accent Off".
- **Recommendation:** Pick one name ("Light lab") and one for the menu ("Starting setup"). Add a "Simple" view, on by default for the first visits, that hides Export, Import, the status line, Advanced rendering, Compare source and the aim offsets, and shows only: the portrait, light A on or off, Direction, Distance, Height, Power, Softbox size. Label the sitter and camera in the top view. Move the storage notes to a small "About saving" link.

### NOV-19. Exact slider targets are hard to hit with a finger (improvement, low)

- **Where:** lab sliders on a phone.
- **Evidence (LIVE, touch emulation, needs a real-device check):** The direction track is 325 px wide for 360°, so one pixel is 1.11°. A tap at the exact position for −75° gave −79°; one and two pixels to either side gave −80, −81, −78 and −77. A tap at the position for 2.30 m gave 2.35 m. Each control is a label, a value and a range input; there is no number box and no plus or minus button. The lesson asks for exactly −75° and exactly 2.30 m.
- **Recommendation:** Add small − and + buttons beside each slider (1° and 0.05 m per tap), or snap direction to 5° while dragging. Say "about −75°" in the steps.

### NOV-20. The Distance slider thumb jumps when I change Direction although the distance stays 1.13 m (improvement, low)

- **Where:** lab, Lights tab.
- **Evidence (LIVE):** With distance at 1.13 m, the slider maximum is 3.39 at −45°, 2.48 at −75°, 2.40 at −90° and 2.90 at 0°, so the thumb sits at 31%, 43%, 45% and 37% of the track while the label keeps saying "1.13 m" (`05-lab-l1-at-direction-slider.png` against `05-lab-l1-after-minus75.png`). The step had just told me to "Keep the light height, distance and output fixed", and I thought I had moved it.
- **Recommendation:** Keep a fixed scale on the slider (for example 0.1 to 3.5 m) and stop the thumb at the wall, or show the reachable part as a tinted section of a fixed track.

### NOV-21. "Continue learning" does not name the lesson, and a second device starts from zero without saying how to bring my notebook (improvement, low)

- **Where:** home hero; `#journal`.
- **Evidence (LIVE):** On the phone the next day the button read only "Continue learning" (it pointed to lesson 2). On my laptop, a different browser, the home page showed "0 / 53" and "Start with one light" again. The only explanation is the footer line "Your notes stay in this browser." and, on Field notes, "export a backup to carry them to another device."
- **Recommendation:** Label the button with its target, for example "Continue: Lesson 3, Learn to read a shadow (20 min)". On a first visit, add a quiet link near the progress bar: "Started on another device? Bring your notebook."

### NOV-22. Lesson pages on a phone still start with two rows of tools, and "at a glance" names lab controls before I have seen the lab (improvement, low)

- **Where:** `#lesson/<id>` on a phone.
- **Evidence (LIVE 0.7.51):** The 0.7.51 release tightened this: on lesson 1 the title now starts at y = 278 (it was 335 in 0.7.50), under a 105 px site header. Between them there are still two rows of tools: "← Browse lessons" with "Print this lesson", then "Jump to lesson" with a 53-item select and "Go" (`34-lesson1-phone-fold-0751.png`). Further down, the "YOUR EXPERIMENT AT A GLANCE" box says "In Lights, move A’s Direction around subject from −45° to −75°. Reset starting setup, then raise Light centre height from 1.65 m to 2.30 m." before any section has introduced the lab, light A or the angle. The observation box has a "Save observation" button and the line "Notes save automatically in this browser." at once (my note was already stored before I pressed Save).
- **Recommendation:** Put the title first and move jump and print into a small menu at the end of the lesson or behind one icon. In the glance box say what I will see ("Move one light to the side and watch the far cheek go dark") and leave control names to the steps. Drop the Save button or the autosave sentence.

### NOV-23. The Reading room has no beginner starting point (improvement, low)

- **Where:** `#reading`, "Related tutorials" from a lesson.
- **Evidence (LIVE):** The Reading room is 54,145 px tall on my laptop (19,514 words). Filters are Source, Linked lesson, Review state and Equipment fit; cards carry a level ("White balance and gels · Advanced" is the first card) but there is no level filter. Searching "beginner" finds one entry, "getting started" none. "Related tutorials" on lesson 1 on my phone landed on the filter form with no result on the first screen (`20-related-tutorials-phone.png`).
- **Recommendation:** Add a "Start here: five things to read or watch first" row and a Level filter, and scroll to the first result when arriving from a lesson.

### NOV-24. A shared link shows no preview image and the tab has no icon (improvement, low)

- **Where:** `dist/index.html`.
- **Evidence (LIVE and source):** The page head has a description but no `og:` tags and no icon link; `favicon.ico` returned 404 three times on the live site and once on the local mirror. In the forum thread where I found the link there would be no picture and no summary.
- **Recommendation:** Add `og:title`, `og:description`, `og:image` (a real photo beside a render would be ideal) and a favicon.

### NOV-25. Idea: let me finish lesson 1 with my own photo beside the render (idea, medium)

- **Where:** lesson 1 and lesson 3.
- **Evidence (source):** A "Compare your camera photos" feature exists (`dist/field-photo-view.js`) but only lessons 7, 36, 46 and 48 switch it on.
- **Recommendation:** Switch it on for lessons 1 and 3 with two slots ("light at 45°", "light at 75°"). Seeing my partner's face next to the simulator's face, with the same shadow, is the win I came for.

### NOV-26. Idea: let the lab notice when I complete a step (idea, medium)

- **Where:** lab lesson guide.
- **Evidence (LIVE):** The exercise steps are a static list with no checkboxes; nothing happened when I reached −75° or 2.30 m, and nothing told me I had finished the lab part.
- **Recommendation:** Give each step a target the lab can check (direction within 3° of −75°, height within 0.05 m of 2.30 m). Tick it, say one line about what just changed on the face ("The far cheek lost its light. That is what moving the light sideways does."), and offer "Back to the lesson" after the last lab step.

## 5. Top 5 changes I would make first

1. **Write "Lesson 0: Your first flash frame" with a what-you-need checklist and a safety box**, and link it from the hero and from lesson 1 step 4 (NOV-01, NOV-08). Without it the course ends at the simulator for anyone who has not used off-camera flash.
2. **Fix what happens after lesson 1:** take "Know your four lights" out of the numbered path, send "Continue" to lesson 3, and offer a five-lesson "One flash, one weekend" path (NOV-02, NOV-16).
3. **Make the lesson lab work on a phone:** portrait first, one sticky step line with "Show me", the jump button on lessons 1 and 4, and "Keep frame" written into the steps (NOV-03, NOV-04, NOV-11).
4. **Add the plain-language layer:** an honest hero with "free, no account, any flash", a glossary with tap-to-define, an angle legend, one name for the lab, and no "the owner" or "your XR" (NOV-05, NOV-07, NOV-15, NOV-18).
5. **Show me the goal:** real photographs beside the renders, eyes that look alive, and a lab that opens on a flattering close-up (NOV-09, NOV-10).

The three small defects (NOV-06, NOV-13, NOV-14) are about an hour of work together and should simply be done.

## 6. Bigger ideas that would make this amazing

- **"What do you have tonight?" as the front door.** Three taps (one flash and a softbox; a speedlight on its own; several lights) choose the path, the lab's starting setup and the words used. The existing kit model can already carry most of this.
- **A weekend challenge with a finish line.** "Make one portrait by Sunday": Lesson 0, lessons 1 and 3, one recipe, then drop your photo next to the render and save a small "My first one-light portrait" card with the setup diagram. A beginner needs an ending more than 53 lessons.
- **Simulator and real photo, side by side, as the signature of the site.** The simulator is the unique thing here. Its honesty ("verify the photograph") would become visible proof if every early lesson showed one real photograph that matches the render, and one that does not, with a sentence on why.
- **A "Translate to my flash" helper.** After a lab experiment: "You raised the light by +1 EV. On your flash that is one full step, for example 1/16 to 1/8." This connects the lab's relative numbers to the buttons I actually press.
- **A room preset for small homes.** "Living room 3 x 4 m, ceiling 2.4 m" as a one-tap room, with recipes that fit it.
- **A clock-face way to place lights.** "Light at 10 o'clock, camera at 6" is how I would actually pace it out on my floor; show it on the top view and in the steps next to the degrees.

## 7. Role-specific sections

### 7.1 My first-session diary (think-aloud, in order)

Clock times are my estimate of a person's pace from the amount of reading and scrolling; they were not measured. The live site moved from 0.7.50 to 0.7.51 a few minutes into this session, so I tell the story against the pages as they are now (0.7.51) and mark the places where my very first read, on 0.7.50, was different.

**Phone, couch, evening. Live site, never visited before.**

- *0:00.* The link opens fast. Dark page, "YOUR PORTRAIT LIGHTING WORKSHOP", "Learn to see light." I expected a blog or a paywall. It is clearly a course about portrait light. Good. I look for "free" or a price and find neither. I look for "beginner" and find neither. "Start with a single source": I think that means one light. "Make the photograph in your studio": I do not have a studio. Slight worry that this is for professionals.
- *0:20.* Four things to tap. The green one says "Start with one light", squeezed into a narrow box on four lines. Next to it "Explore the light lab", and two links, one of them "Set up my equipment". Do I need to set up my equipment first? My flash is a different brand. I do not know. I scroll instead.
- *0:40.* A 3D woman's face in a card: "ONE SOURCE. MANY POSSIBILITIES." She looks like a game character and her eyes are reddish. Not what I hoped to be making. Below: "Browse lessons", "Your learning journey 0 / 53". Fifty-three. Then "Classic setups": "Key alone", "Add fill", "Butterfly / Paramount", "Clamshell", "Low key". I know none of these words. Then lesson cards, one after another. Lesson 02 is "Know your four lights. Compare useful capabilities without turning incompatible specifications into a false power ranking." I read that twice and still do not know what it means. I keep scrolling: it goes on for 23 screens. I go back to the top and press the green button, because it says one light and I have one light.
- *1:30. Lesson 1.* Before the title there is a row with "Print this lesson" and a "Jump to lesson" menu with "Go". Then "LESSON 01 · BEGIN HERE · 1 LIGHT", "Meet one light", "15 min". That is reassuring: begin here, 15 minutes. The first sentence is "The main light in a portrait is called the key." Good: a word I did not know, explained before it is used. (On my very first read, on 0.7.50, this paragraph was the catalogue line "Make a prediction, move one light, and learn to notice the result before adding equipment." and "the key" simply appeared later with no explanation. The new opening is a clear improvement.) Two buttons: "Try this in the lab" and "Open studio in new tab". Is the studio different from the lab? Under them: "Save any custom lab setup before switching lessons." I have no lab setup. I skip the buttons and read.
- *2:00.* Two pictures side by side: "Starting position · A at −45°" and "Farther to the side · A at −75°". The second face has one side black. I get it immediately, and I like that. But what is A, and minus 45 from where? "Follow the cheek on image right": her right or mine? I guess mine. A button "Compare at full size" lets me flip between the two. Nice.
- *3:00.* "YOUR EXPERIMENT AT A GLANCE": "In Lights, move A’s Direction around subject from −45° to −75°. Reset starting setup, then raise Light centre height from 1.65 m to 2.30 m." This reads like instructions for a program I have not opened. "Keep the subject, camera, exposure, white balance, modifier, and other flashes unchanged". Other flashes? Modifier?
- *4:00.* The text sections are short and kind in tone. "Make a prediction before touching the stand." I like being asked to predict. "If available, use the AD300’s modeling lamp to help aim, but judge flash exposure from a test frame." I do not know what an AD300 is or what a modeling lamp is, and "judge flash exposure from a test frame" assumes I can take a flash frame at all.
- *5:30. "MAKE IT REAL".* Four steps. I tap "Try in this tab".
- *5:45. The lab.* A page of buttons: Export setup, Import, a menu, Reset starting setup, Use your own lights, then a box repeating Look for, Change, Keep fixed. No picture. First line in the box: "Resume lasts in this tab. Save setup to reopen it later from Field notes." I do not know what that is about. I scroll. Model, Pose, Framing menus. Then, finally, the face, small, with "A · Key, From sitter 1.13 m, To aim point 1.20 m, 0.0 EV" beside it. It took a moment to draw and said "Preparing your portrait" while it did, which was fine.
- *6:30.* The step says "In Lights". I scroll past "Compare source A · Key" with three buttons, a technical status line, "Advanced rendering", Aperture, ISO, Shutter (f/5.6, 100, 1/160 s: should I copy these to my camera? nobody says), "Pose & framing guidance", then tabs: Lights, Camera, Room & windows, Backdrop. Then four boxes: "A Key On", "B Fill Off", "C Background Off", "D Hair accent Off", and "Godox AD300Pro II". Not my flash, but all right. And the face has followed me down the page in a little pinned card. That is clever.
- *7:30.* "Direction around subject −45.00°". I put my thumb where −75 should be and get −79. A pixel either way gives −80 or −78. I settle for close enough. The cheek goes dark, exactly like the lesson's picture. **This is the moment.** I did that. I also notice the Distance slider's knob moved by itself although it still says 1.13 m. Did I break "keep the distance fixed"?
- *8:30.* "Compare the same cheek with the starting frame." I have no starting frame, I only remember it. (Much later I discover "Keep frame" would have done this.)
- *9:00.* "Choose Reset starting setup". Where? I scroll all the way up; it was at the top. Tap. Back to −45°. Now "raise Light centre height from 1.65 m to 2.30 m": all the way down again. I land on 2.35 and nudge it to 2.30. The eyes sink into shadow and there is a dark band under the chin. Good, I can see what height does.
- *10:30.* "Repeat with a sitter." That is the whole real-world part. My stand is still in its box. How do I make the flash fire when it is not on the camera? What do I set on the camera? What power? Is 2.30 m even possible under my ceiling? Nothing here. I decide that is for the weekend and tap "Return to lesson" (back at the top again).
- *11:00.* I land exactly at the exercise, and the button now says "Resume your experiment". Pleasant.
- *11:30. Quiz.* "Why begin with just one flash?" I tap "One flash is always better" to see what happens: "Try again." plus the explanation, which gives the answer away. I tap the right one: "Yes." Easy, and I feel fine.
- *12:30.* I type a note. It says notes save automatically, and there is also a Save button. I press it anyway: "Observation saved." Then "Mark lesson complete": "Lesson completed. Keep experimenting." I feel good. 1 of 53.
- *13:00.* "Next lesson". "Know your four lights." "Which flash would you put inside a softbox for a busy portrait session?" I have one flash. (On 0.7.50 the line under the title was "Compare useful capabilities without turning incompatible specifications into a false power ranking.", which was worse.) "Nikon versus Sigma." Guide numbers at 35, 50 and 105 mm. "average one unclipped, black-level-corrected linear RAW channel in each square". A button offers "View the Nikon and Sigma guide-number table". I scroll to the end looking for the part that is for me. There is none. **This is where I would have put the phone down.** I felt the course had been written for one person and I had wandered in.
- *15:00.* Because I am stubborn tonight, I open "Set up my equipment". It already lists four flashes that are not mine. "How many lights do you use? 2 lights". I leave it for the laptop.

**Laptop, next day. Live site, different browser.**

- The home page says "0 / 53" and "Start with one light". My lesson from last night is gone. The footer says "Your notes stay in this browser." I understand, a little late.
- *Your kit.* I pick "1 light" and "Start a blank kit". The menu flips back to "2 lights"; I check twice that I really have one light. I name it and type "300 Ws". For the softbox there are two fields, "Instead of Godox S65T 65 cm" and "Instead of Lapgood 80 cm", both greyed-looking. A hint says to use the same size in both for a single box. I type 60 twice and feel like I am filling in someone else's form. "Save kit": "Your kit is active." Back on the home page nothing looks different except a link that now says "Edit my kit". Lesson 2 is still "Know your four lights".
- *Lesson 3, "Learn to read a shadow".* This is the lesson I wanted last night. Four faces at 0°, −30°, −60°, −90°, with "loop lighting" and "split lighting" under two of them. The text explains loop and Rembrandt in plain words, and tells me to start with the light 30 to 50 cm above the eyes. I write that down. The exercise is "Photograph the sitter with A at 0°, −30°, −60° and −90°": I would like to know how to find −30° on my living room floor.
- *Lesson 4.* Short and clear. Raising the light darkens the eyes; lower it until the eyelids show. The quiz explains why the higher frame is also darker. I feel I am learning to look.
- *Lab on the laptop.* I drag the light on the floor plan with the mouse and the face redraws as I go. I find "3D view": a little room with a stand and a tiny sitter. Now I can picture my living room. I spend five happy minutes here. I try the recipes: "Soft loop", "Four-light studio portrait", "Hard editorial". They all look like the same woman in a teal T-shirt. I only get something striking when I pick the Rembrandt recipe, the close framing and a turned pose.
- *Lesson 6.* The card on the home page says "Compare your 65 cm and 80 cm softboxes"; I own one. The page itself opens more gently ("A soft shadow fades gradually into the light."), and with my kit it adds "Both boxes are 60 cm. Use one on A and halve its distance". Nice touch. But the text says "subtend", the drawings show 30.3° and 36.9°, and the quiz answer is "0.8125 m from the cheek". I get it right by elimination and feel a bit stupid.
- *Lesson 22, skimmed.* Here, finally: "start at 1/160 s, ISO 100, f/5.6, with Auto ISO off. Take a frame without flash." That is the sentence I needed before lesson 1. It is addressed to a Nikon Zf, in lesson 22, under a section called "Begin below normal sync".
- I search the lessons for "trigger" (three lessons: 2, 22, 51), "glossary" (nothing), "beginner" (nothing), "checklist" (nothing). I close the laptop knowing how light direction and height change a face, which is real, and not knowing how to take the picture.

**Phone again, the day after.** "Continue learning", "1 / 53", lesson 1 ticked, my note in Field notes. It remembered me. "Continue" still goes to lesson 2.

### 7.2 Scroll distance between an instruction and the control it names

Phone 390 x 844, lab opened from lesson 1, live site. One screen is 844 px.

| Instruction | Where the instruction is | Where the control is | Distance |
| --- | --- | --- | --- |
| "In Lights, move A’s Direction around subject from −45° to −75°." | guide box, y = 500 | "Direction around subject" slider, y = 2,253 | 1,753 px, 2.1 screens |
| the same, read from the opened "Exercise steps" list | step 2, y = 1,011 | slider, now at y = 2,921 | 1,910 px, 2.3 screens |
| "Choose Reset starting setup" | I am at the slider, scroll position 2,198 | button, y = 230 | 1,968 px up, 2.3 screens |
| "Now raise Light centre height from 1.65 m to 2.30 m." | I am at the Reset button, y = 230 | Height slider, y = 2,421 | 2,191 px, 2.6 screens |
| go back to the lesson | at the sliders, scroll position 1,864 | "Return to lesson", y = 331 | 1,533 px up, 1.8 screens |
| the portrait itself on arrival | top of page | canvas top, y = 959 | starts 115 px below the first screen |

Laptop 1280 x 720: guide text at y = 317, Direction slider at y = 1,053. They are never on screen together (the slider appears at scroll 360, where the text is at −43). Reset (y = 159) and the Height slider (visible from scroll 520) are never on screen together either.

Controls I could not find at first: the "Lights" tab (I did not know it was a tab, two screens down); "Reset starting setup" (I had scrolled past it at the top before I knew I would need it); any way to keep the starting picture ("Keep frame" sits beside the portrait, but no step names it).

### 7.3 What a beginner needs before lesson 1, and what the site has

| Need | Covered? | Where | How well |
| --- | --- | --- | --- |
| How to make the flash fire from my camera (trigger) | Barely | Lesson 22 "Check the whole trigger chain"; lesson 2 step 1; lesson 42 | Specific to Godox X, a Nikon XR and a Sigma optical slave. No generic "transmitter on the camera, same channel, press test". "hot shoe" appears 0 times on the site. |
| Camera mode and starting settings | Late | Lesson 22 of 53; lesson 42 ("Use camera M, Auto ISO off, Silent mode off") | Correct and useful, but written for a Nikon Zf and 21 lessons after I need it. Aperture priority is never mentioned. The lab shows f/5.6, ISO 100, 1/160 s without saying to copy them. |
| What sync speed is | No | "normal sync" is used in 7 lessons from lesson 2 on | Never defined. No mention of the dark band you get above it. |
| How to set flash power | Barely | Lesson 22: "Moving from 1/4 to 1/8 power reduces one flash by one stop." | No introduction to the power scale, no starting value, and the lab's EV explicitly is "not a flash power fraction". |
| Assembling and placing a softbox safely (stand, weight, cables, heat) | No | About page says stand stability is not simulated | "sandbag" 0 times; nothing on assembly, cables or heat. Lesson 1 asks for 2.30 m. |
| How much space I need | No | Lab "Room & windows" lets me enter a room | Default room is 5.0 x 4.8 x 2.8 m. No sentence on a minimum or on small rooms. |
| A glossary | No | Search "glossary": "No matching lessons." | Loop, Rembrandt, broad, short, softness, contrast and EV are explained inline. Since 0.7.51 the lesson introductions define key (lesson 1), stop (22), fill (27), feathering (18) and falloff (20) where they become the topic. Image right, normal sync, modifier and catchlight are still not explained, and there is no place to look anything up. |
| A start-here or what-you-need list | No | Lesson 1 is marked "Begin here" | Lesson 1 starts with the simulator, not with my equipment. The only lesson 1 reference is "Strobist: Lighting 101". |

Lesson search results for my words (live site, 53 lessons): trigger 3, sync 9, manual 20, settings 15, power 23, glossary 0, beginner 0, safety 0, sandbag 0, checklist 0, living room 0, inverse square 0, aperture priority 0. The search works well and tolerates phrases; it shows which lessons match but not the sentence that matched.

### 7.4 Jargon log

"Explained?" means a plain sentence somewhere a beginner would meet it. Counts come from a scripted search of all 53 lessons in the live 0.7.51 data (introduction plus lesson body).

| Term | First seen at | Explained? Where |
| --- | --- | --- |
| source ("a single source", "ONE SOURCE.") | Home hero | No. Used interchangeably with light, flash and "Source A". |
| softness, contrast | Home hero caption | Yes, well, in lesson 6: "Softness describes how gradually a shadow edge changes. Contrast describes the brightness difference between lit and shaded regions." |
| interactive study | Home hero link | No. It is the Light lab. |
| Key ("Key alone"; "move the key") | Home, Classic setups; lesson 1 | Yes since 0.7.51, in the first sentence of lesson 1: "The main light in a portrait is called the key." Not on the home page, where I met it first. Used in 38 lessons. |
| fill ("Add fill") | Home, Classic setups; lesson 4 in the text | Late. Used from lesson 4 and in 22 lessons; defined in lesson 27's introduction ("A second light, called the fill"). |
| hair light, Butterfly / Paramount, Loop & Rembrandt, Split, Broad & short, Clamshell, Rim light, Low key, High key | Home, Classic setups | Not on home. Each is defined in its own lesson's introduction since 0.7.51 (broad and short 15, loop and Rembrandt 25, clamshell 31, rim light 33, low key 38, high key 39, butterfly 52, split 53); lesson 3 also explains loop, Rembrandt, broad and short. |
| Illustrated | Home card line and filter | No. All 53 lessons are illustrated, so the filter changes nothing. |
| SN-04 | Home search hint "Try #39, shadows or SN-04" | No. A snoot model number. |
| "false power ranking", "incompatible specifications" | Home, lesson 2 card | Only by reading lesson 2. |
| catchlights | Home, lesson 3 card | No (5 lessons). The renders show none. |
| sitter | Home, lesson 4 card onward | No. Used in 44 lessons; "subject" is also used. |
| apparent size | Home, lesson 6 card | Yes, by lesson 6's drawings. |
| front diffuser, falloff, bounce, grid, snoot | Home, cards for lessons 7, 20, 23, 35 | Yes since 0.7.51, in the introductions of lessons 7, 20, 23 and 35 (for example "The front diffuser is the translucent fabric across the opening of a softbox."). Not on the cards themselves. |
| A ("A at −45°") | Lesson 1 picture labels | Only in Your kit ("Source A"). |
| −45° (direction) | Lesson 1 picture labels; lab slider | No. Zero and the minus side are never stated. Lesson 3 implies it ("As A travels to camera left"). |
| image right, image left | Lesson 1 caption and step 1 | No. Used in 40 lessons. |
| Straight-on reference pose, Hair and face detail framing | Lesson 1 caption | No. They are lab menu options. |
| exposure, white balance, modifier | Lesson 1 "Keep fixed" | No. "modifier" appears in 17 lessons. |
| baseline, reference picture, test frame | Lesson 1 "Keep a useful baseline" | No, but guessable. |
| AD300, modeling lamp | Lesson 1 | No. A product name with no introduction. |
| flash exposure, flash contribution | Lesson 1 | No. |
| active source, room bounce, modifier beam | Lesson 1 "Use the lab, then the room" | No. |
| output | Lesson 1 step 2 | Partly, in the lab ("Relative output"). |
| synchronized | Lesson 1 quiz option | No. |
| Ws, watt-seconds, guide number (GN) | Lesson 2 | Yes, one sentence each. |
| speedlight, zoom (of a flash head), FX, NiMH recycling | Lesson 2 | No. |
| matte target, unclipped, black-level-corrected linear RAW channel, no-flash baseline | Lesson 2 | No. |
| optical trigger, slave, manual fraction, Bowens speedlight bracket, insertion depth | Lesson 2 exercise | No. |
| normal sync | Lesson 2 step 1 | No. Used in 7 lessons. |
| EV, TTL compensation | Lesson 2; lab | EV yes, in the lab: "+1 EV doubles this source. −1 EV halves it." TTL never. |
| AK-R1, SR adapter, AD-AS adapter | Lesson 2 | No. Product codes. |
| camera axis | Lesson 3 | No. |
| loop lighting, Rembrandt pattern, broad lighting, short lighting | Lesson 3 | Yes, inline and clear. "split lighting" is only a picture label. |
| contact sheet | Lesson 3 exercise title | No. |
| fixed camera exposure | Lesson 3 step 1 | No. It assumes manual mode. |
| metering mode | Lesson 4 quiz option | No. |
| Fick | Lesson 5: "Fick pairs an overhead diagram with a perspective view." | No. A book author, unintroduced on the page. |
| footprint, side elevation, eye anchor | Lesson 5 | Partly by context. |
| subtend | Lesson 6 text and quiz | No. The drawing carries it. |
| Bowens mount, diffusion faces, fabric grid, plastic dome, spill, sheen, exposure-matched | Lesson 6 | Grid and snoot get one sentence each; the rest no. |
| stop | Lesson 7 (13 lessons in all) | Late. Defined in lesson 22's introduction: "One stop is a doubling or halving of exposure." |
| feathering | Lesson 18 | Yes, in lesson 18's introduction: "Feathering means turning a softbox so the edge of its beam lights the sitter." |
| Reference recipe, Starting setup, Base recipe | Lab header and footer box | Three names for one thing. |
| Key, Fill, Background, Hair accent (on lights A to D) | Lab, Lights tab | No. |
| Distance on floor · from sitter; "To aim point 1.20 m · Box spans 30.3° there" | Lab, Lights tab | No. |
| Modifier: Softbox, Bare, Grid, Snoot; Fabric grid; Gel color | Lab, Lights tab | No. |
| Compare source A · Key; Full setup, Without A, A only; Solo; ambient | Lab, under the portrait | One dense sentence. |
| "Software · Detailed model ready · 384 × 480"; "GPU · Refining light · 2 samples / 64"; "Refine grain to 128 samples" | Lab status line | No. A learner does not need it. |
| Normal-sync flash, diffuse window daylight, HSS | Lab footer note | Not in the lab. HSS is spelled out in lesson 42's introduction ("High speed sync (HSS), called Auto FP on Nikon cameras"); normal sync is never defined. |

### 7.5 The lab as a beginner: what I thought each area was

Opened from "Explore the light lab" on my laptop with no lesson (`14-lab-direct-laptop-fold.png`).

- **"Change one thing. See what it does."** I understood at once. Best line on the site.
- **Save setup, Export setup, Import, Reset starting setup, Use your own lights.** Five buttons before I have done anything. I guessed Reset. I ignored the rest.
- **"Reference recipe: One light, clear shadows · 1 light".** A menu of ready-made lightings. "Recipe" I understand.
- **Model, Pose, Framing, Hair & tone.** Clear and fun. Pose has 14 choices and I tried several.
- **"Portrait study, 1 flash · 0 windows".** The photo I would get. Small.
- **"Studio placement", Top view.** A map from above. The round "A" with a green fan is my light and where it points. The pale oval with a bar is, I think, the person's head and shoulders (no label). The grey box is the camera ("CAMERA · 85 mm"). Three faded circles B, C, D are lights that are off. "REAR / BACKDROP" is the wall behind. I did not realise I could drag until I read the small line "Drag a light or camera on the floor."
- **3D view.** The first view that looked like a room. I wish it were the default.
- **Lights tab.** Four lights with jobs I cannot name (Key, Fill, Background, Hair accent). "Godox AD300Pro II" is the selected one. "Relative output 0.0 EV" is power, and the hint under it helped. "Direction around subject" is how far round the person the light stands. "Distance on floor" and "Light centre height" are clear. "To aim point 1.20 m · Box spans 30.3° there" meant nothing to me. Modifier, Aim at, Softbox diameter: fine. "Fabric grid" and "Gel color": no idea, did not touch.
- **"Compare source A · Key: Full setup, Without A, A only".** With one light, "Without A" is a black picture. I did not understand why I would want it.
- **Status line and "Advanced rendering".** Not for me. Glad the second one is closed.
- **Aperture, ISO, Shutter.** I know these from my camera. I did not know whether they were advice.
- **Labels that confused me (list):** Reference recipe, Export setup, Import, Key, Fill, Hair accent, source A, EV, "−45.00°", To aim point, Box spans, Modifier, Bare, Snoot · SN-04, Fabric grid, Gel color, Compare source, Solo, ambient, Full setup, the whole status line, Plan zoom, "0 windows", Base recipe, Normal-sync, HSS.
- **A nice portrait in two minutes?** Not by playing with defaults (NOV-10). With the Rembrandt recipe, close framing and a turned pose, yes, something dramatic, though still a mannequin.
- **Fun or rewarding?** Dragging the light on the map while the face redraws, the 3D room, and flipping two kept frames. Those three made me want to keep going.

### 7.6 Questions I had that the site never answered

1. Is this free? Do I need an account?
2. Is it meant for someone who has never used a flash off the camera?
3. What do I need to own to do lesson 1? Is my different-brand flash a problem?
4. How do I make the flash fire when it is on the stand and not on the camera?
5. Which camera mode? I always use aperture priority. What shutter speed, aperture and ISO do I start with, and why is my viewfinder dark at those settings?
6. What power do I set on the flash first? What do 1/16 and "one stop" mean, and how does the lab's "0.0 EV" relate to the numbers on my flash?
7. What is sync speed, and what goes wrong if I ignore it?
8. How do I put the softbox together and keep the stand from tipping? Is a softbox at 2.30 m sensible under a 2.40 m ceiling?
9. How much room do I need? Can I do this in a 3 x 4 m living room, and with which lens?
10. What do −45° and −75° mean on my floor? Which side is minus, and how do I measure it?
11. "Image right": her right or mine?
12. What is "fill"? (Lesson 1 now tells me what the key is. "Fill" is on the home page and in lesson 4, and is not explained until lesson 27.)
13. Lesson 2 is about four flashes I do not own. May I skip it? What should I do instead?
14. Which few lessons get me to one good portrait by the weekend?
15. What should a real photo look like when I get it right?
16. My partner has darker skin and wears glasses. Both models are pale and bare-faced. Does the same setup work?
17. Where did my progress go when I opened the site on my laptop?
18. What can I use if nobody is free to pose tonight?

### 7.7 The moments I would have quit

1. **Lesson 2, "Know your four lights"** (about minute 13). Certain. Everything on the page is about equipment I do not own, and "Continue" took me there.
2. **"Repeat with a sitter."** No help with the real flash. I would have gone to a video site for "how to trigger off-camera flash" and probably not come back.
3. **The lab's first screen on the phone:** no picture, a wall of buttons, storage talk. I stayed because I had just read the lesson; from a cold link I would not have.
4. **Your kit asking me to describe my softbox as "Instead of Godox S65T 65 cm" and "Instead of Lapgood 80 cm"**, in fields that look disabled, with the light count flipping back to 2.
5. **"0 / 53" and 23 screens of cards** with no visible next step.
6. **Lesson 6's quiz** ("0.8125 m from the cheek", "subtend"): I felt stupid, in the sixth lesson.
7. **The laptop saying "0 / 53"** the day after I completed lesson 1 on my phone.

### 7.8 The moments I felt a win

1. Dragging the direction to about −75° and watching the far cheek go dark, exactly like the lesson's picture.
2. The face staying pinned at the top of my phone while I moved sliders.
3. "Return to lesson" landing on my exercise with "Resume your experiment".
4. Flipping the two lesson pictures with "Compare at full size", and later two of my own with "Compare my frames".
5. Lesson 3's four faces: I can now say "loop" and "split" and point at them.
6. One sentence I can use on Saturday: light centre 30 to 50 cm above the eyes, aimed at the face.
7. The 3D room, and dragging the light on the floor plan.
8. "Lesson completed. Keep experimenting.", "1 / 53", and my note waiting in Field notes the next day.
9. Lesson 6 telling me what to do with my one 60 cm softbox.
10. Re-reading lesson 1 on the new release and finding "The main light in a portrait is called the key." as its first sentence: someone had answered my question.

### 7.9 What would make my first 15 minutes great

- **Minute 0.** The hero says: "Learn portrait lighting by moving one light. Free, no account, works with any flash." One green button: "Start with one light (15 min)". One quiet link: "Never fired a flash off the camera? Start here." Next to the words, a real one-light portrait beside its simulated twin.
- **Minute 1.** Lesson 1 opens on its title, then the two faces with a slider under them that I can drag right there in the lesson. I move it and the cheek goes dark before I have read a paragraph.
- **Minute 3.** Three short paragraphs in plain words. "Key" is tappable: "the main light on the face". "Image right" is tappable: "the right side of the picture as you look at it".
- **Minute 5.** "Try it in the lab": the portrait fills the top of my phone. Under it, one line: "Step 1 of 3. Tap Keep frame, then drag Direction to about −75°." The slider is right there, with − and + buttons. When I get there: a tick, and "The far cheek lost its light. That is what moving the light sideways does."
- **Minute 8.** Step 2 keeps the frame and shows both side by side. Step 3 raises the light; another tick. "Back to the lesson."
- **Minute 10.** "Now in your room": a five-line box (camera in M, 1/125 s, f/5.6, ISO 100; flash at 1/16; light 45° to the side, a little above the eyes; a frame without flash should be black; too bright, one step down), with "First time? Open the full Start here guide". Two slots to drop in my own two photos next to the renders.
- **Minute 13.** Quiz, note, "Lesson complete". The next button says "Next: Learn to read a shadow (20 min)" and a small line says "You are on the one-flash path: 4 lessons to your first portrait."
- **Minute 15.** I close the phone knowing exactly what I will do on Saturday, and I have bookmarked the site.
