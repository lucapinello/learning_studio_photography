# learning_studio_photography

A browser-based workshop for learning portrait lighting, one deliberate change at a time. Start with a single light, then add fill, separation, and background light only when each solves a visible problem. Continue into clamshell, low-key, high-key, narrow-beam, and colored-light portraits.

The course is tailored to an AD300Pro II, V100N, Nikon SB-5000, and Sigma EF-530 DG SUPER NA-iTTL, with a Godox S65T 65 cm, Lapgood 32-inch / 80 cm Bowens softbox, Godox SN-04 snoot and shared AK-R1 kit. Flash roles change across the exercises. Other photographers can configure their own inventory and assign lights to the same teaching roles.

Open the live workshop: [Learning Studio Photography](https://lucapinello.github.io/learning_studio_photography/).

Ten lessons include a visual question with a fresh image or comparison. Try [choosing how much fill to keep](https://lucapinello.github.io/learning_studio_photography/#lesson/two-light-fill) or [deciding which side of a hairline changed](https://lucapinello.github.io/learning_studio_photography/#lesson/read-both-sides-of-an-edge). Each wrong answer points you back to a detail in the picture.

## Choose a practice session

- With a camera and a window, try [lesson 61](https://lucapinello.github.io/learning_studio_photography/#lesson/window-light-portrait). Choose **0 flashes · daylight** when starting a blank kit. In an unlit room, **Add a window** gives you a first source.

- Start with **Lesson 01** and follow the course in order through lesson 65. Lesson 01 has a printable camera and flash check. Lesson 02 has a virtual experiment, a one-flash exercise and an optional two-flash comparison.
- In [Browse lessons](https://lucapinello.github.io/learning_studio_photography/#learn/library), the optional **Playlist** menu below search offers the 19-lesson guided course, classic setups, lighting patterns, posing and camera angles, cinematic light and color, window light and flash, and professional headshots. Your choice stays in this browser. Choose **All lessons in order** to return to the full course. All playlists share lesson numbers, notes and completion marks.
- In [Lesson 06](https://lucapinello.github.io/learning_studio_photography/#lesson/relative-size), compare the 60, 80 and 65 cm crops on each face. Watch the nose shadow. The 60 cm option is a simulated comparison. The Godox reference remains 65 cm.
- For two flashes, use [Lesson 28](https://lucapinello.github.io/learning_studio_photography/#lesson/combined-flash-reading) to compare sources at one mark, then [Lesson 30](https://lucapinello.github.io/learning_studio_photography/#lesson/balance-both-cheeks) to compare two marks with both flashes on.
- In the studio, expand **Model, pose, framing & setup** and select **Print lighting plan**. Check the comparison label before printing. Choose **Full setup** first to include all active sources. The diagram shows stand footprints. Use the offsets from the sitter’s eyes to translate the heights to your own set and check the clearance notes before the first test frame.

## Professional portrait workshops

[Choose a workshop](https://lucapinello.github.io/learning_studio_photography/#learn/workshops) to practice a client brief. Lessons 54–65 cover team headshots, dramatic monochrome, beauty, cinematic and environmental work, fine art, fashion, window light, gels, a LinkedIn profile, a musician and a high-key commercial portrait. Your workshop count is part of overall course progress. The shorter guided course and classic path keep their original lesson order.

Each assignment opens with a target and one comparison. Expand **Camera and light positions** for the Nikon Zf and 85 mm setup, then open the lab to test the change. Use **Compare your camera photos** to evaluate two exports locally. A printed lesson includes the setup and creative variation. The lab shows color in the monochrome study and the uncropped frame in the profile study.

Use **Compare at full size → Detail** to follow the same area through each pair. For the directory exercise, load two exports and open **View side by side**. In the profile exercise, open **Check both at 80 px** to see the centred circular crop. These proofs use the files in this tab and clear with them.

Lesson 58 uses software preview to show how the window changes with shutter speed. Other lessons keep your preferred preview engine.

Run `node scripts/render-workshops.mjs` to rebuild the 24 opening illustrations and the second sitter in the directory proof from the same plans used in the simulator. Pass lesson numbers to select particular pairs, for example `node scripts/render-workshops.mjs 54 61`. The script needs Python with Pillow.

## Practice in your space

Open [My Studio](https://lucapinello.github.io/learning_studio_photography/#lab/my-studio) under **Light lab → Room & windows**. Adjust room dimensions, subject distance, windows and ambient fill. Choose a backdrop material and reflectance in **Backdrop**. Return to **My Studio** to name and save the space. Backdrop size and tint, stands, booms, doors and furniture are optional. Entering a new name saves another room.

The active room carries into fresh lessons and recipes with your existing **Your kit** assignments and modifier sizes. Expand the line below the plan to see adjustments, missing equipment and fit warnings. Turn off a studio to start future lessons in the workshop room. Reopening a saved setup preserves its own scene.

The plan treats furniture and door swings as floor areas. Stand feet, modifier clearance and 4×5 backdrop coverage are estimates. Check the physical setup on site. The portrait renderer uses the selected material and color across the rear wall. Furniture and support hardware do not cast simulated shadows.

## Match a portrait

[Lighting challenges](https://lucapinello.github.io/learning_studio_photography/#challenges) sits beside **Browse lessons**. Try 20 portraits in four groups. Pick a pattern, set your lights, then compare the reference and your live portrait. Each round offers two hints and a solution with a diagram. All rounds use the same practice space and software rendering so you can compare the light without changing your lab.

Open **Detail** to compare the same area of both faces. The reference loads on demand and the lab casts new rays through that region so small catchlights stay visible. **Full portrait** restores the whole frame. Try [challenge 19](https://lucapinello.github.io/learning_studio_photography/#challenges/19) and compare the lower reflections in the eyes. Regenerate the registered crops with `node scripts/render-challenge-details.mjs` or append one or more challenge numbers.

The score awards up to 15 points for identifying the pattern and 85 for matching the setup. A large power error on one light limits the lighting score even in a four-light setup. Light letters can be exchanged. Different setups can produce similar photographs. Best scores before revealing a solution and named studio profiles are stored separately in this browser. Clearing site data removes both. A notebook export includes the scene of each saved setup, but omits challenge scores, profile names and floor obstacles.

**Compare** gives separate scores for pattern and lighting, then suggests one change to try on a specific light. Unfinished attempts, including hints and solution visibility, resume in the same browser tab after navigation or refresh when session storage is available. **Start over** clears that attempt and keeps the best score.

After **Reveal**, choose **Try in My Studio** to compare the original portrait with a new render using the active room and equipment. With just a custom kit you can choose **Try in My kit**. If you haven't saved either, follow **Set up My Studio**, save your room and return to the portrait. The score always uses the practice studio. The additional render runs only when you select the adapted view or resume it.

**Print plan** includes the reference, a floor plan, light positions, relative power, named gels, fit warnings and spaces to record actual flash settings. Printing before reveal shows your own attempt without revealing the solution. The sheet omits personal names but includes the geometry of the selected room and floor areas.

To recreate the references locally, run `node scripts/render-challenges.mjs` with Python and Pillow installed. Pass challenge numbers to rebuild a subset.

## Follow a lesson with the studio alongside

Open a comparison and choose **Detail** in [Lesson 25](https://lucapinello.github.io/learning_studio_photography/#lesson/classic-shaping). Use the arrow keys or **Previous** and **Next** to watch the gap between the nose and cheek shadows close. Select **Detail** again to return to the full portrait. Lessons 03, 25, 52 and 53 finish with a photograph-based question on a second simulated sitter.

The number on each [lesson card](https://lucapinello.github.io/learning_studio_photography/#learn/library) stays the same when you search or filter. Search for `#39` or `Lesson 39` to jump to a number. **Open studio in new tab** appears on the card, beside the lesson launch controls and next to the exercise. For example, keep [Lesson 39](https://lucapinello.github.io/learning_studio_photography/#lesson/high-key) open while you add the two wall lights in [Studio 39](https://lucapinello.github.io/learning_studio_photography/#lab/high-key).

Studio links contain only the lesson ID. They start a fresh reference using the active kit, including its unassigned lights. A reload starts the reference again. Use **Save setup** in the studio to keep changes. Use **Resume** in the original tab to continue its own experiment. The tabs have independent scenes and kept frames, with shared browser notes and saved setups.

From an exercise, use **Try in this tab** or **Resume your experiment** to keep your place. **Return to lesson** takes you back to that exercise. In the light lab, expand **Exercise steps** to follow along without leaving the studio. Browser Back and Forward keep edits to the active experiment in the same tab. Save before switching experiments.

Wide screens give the studio plan more space. On a phone, choose **Studio placement** to switch from the portrait. **Expand view** enlarges the diagram. **Plan zoom** magnifies the drawing without moving the portrait camera. Select **Fit room** to see the walls again. Choose **Restore layout** or press Escape to return.

## Classic setups

Open [Browse lessons](https://lucapinello.github.io/learning_studio_photography/#learn/library) for a four-frame path through the same lighting arrangement. Start with the key in 01, add fill in 27, add a hair light in 32 and light the background in 34. Use **Without B**, **Without D** and **Without C** in those last three studios to see exactly what each light contributes. Search for `2 lights clamshell` or `3 light three point`.

For patterns, compare [Butterfly / Paramount](https://lucapinello.github.io/learning_studio_photography/#lesson/butterfly-lighting), [loop and Rembrandt](https://lucapinello.github.io/learning_studio_photography/#lesson/classic-shaping) and [split lighting](https://lucapinello.github.io/learning_studio_photography/#lesson/split-lighting). Use lesson 15 to distinguish broad from short lighting on a turned face. Lesson 21 keeps the earlier link for existing notes and uses one stationary model to rehearse a 60 cm movement.

## Try the workshop with your own equipment

Open [Your kit](https://lucapinello.github.io/learning_studio_photography/#equipment). Start a blank kit with one to four lights or edit the example inventory. Assign each flash to one source, name the modifiers, enter the two front diffuser widths in whole centimetres and choose **Save kit** with **Use my kit** on. If you have one softbox, enter its width twice and use it on one light at a time. Turning off **Use my kit** and saving restores the examples without deleting your inventory.

[Compare apparent size](https://lucapinello.github.io/learning_studio_photography/#lesson/relative-size) adapts the instructions and the reference scene to your diameters. The gallery and field examples keep the original gear. Missing sources stay off. The workshop can suggest moving an unused flash to the needed slot. Check physical mounts, triggering and the beam angle of your own snoot. The model uses relative output, so measure exposure again with the actual modifier.

On phones, keep two frames while adjusting the light beside the live preview. **Enlarge** shows the larger portrait and **Compact** returns to the controls. Three optional briefs in lessons 12, 38 and 40 ask for a portrait choice. Use the usual lesson observation to defend it before opening a possible solution.

## Startup and renderer status

Home shows a small rendered still. After the page paints, desktop browsers can download the selected model and shared 3D library at low priority. Narrow screens (up to 760 px), coarse pointers and browsers reporting Data Saver, cellular service, 3G or slower, or a downlink below 5 Mbps wait for a 3D activity. The renderer itself starts in the lab. Its loader distinguishes download, studio preparation and the first portrait. Percentages apply to the current step. The status beneath the portrait identifies GPU or Software. Open **Advanced rendering** to choose the direct-light software preview. If Automatic falls back to software, **Retry GPU preview** makes one fresh WebGL 2 attempt. You can keep adjusting or saving the software portrait while the GPU prepares the current scene.

In **Room & windows**, drag a dimension or enter metres to the nearest centimetre. The room panel reports floor area, the space in front of the sitter and the current lens. Automatic framing adapts to limited depth. During consecutive room edits, widening the space restores positions that were temporarily squeezed against the wall.

Shadow BVHs build in a bundled worker, while same-lab preset changes reuse the renderer. Model source buffers are cached during the page session; pose changes still need geometry preparation. GPU shader compilation uses the browser's asynchronous support where available. Initial asset decoding and driver work can still take time.

If a software portrait shows a dotted line in the hair, let Balanced or High finish the **Refining hair detail** step. It samples selected pixels again while the portrait stays visible. On the GPU path, **Refine grain** adds samples to the current trace. See the [dotted hair-shadow comparison](SOURCES.md#dotted-strands-in-a-software-portrait), the [brow and temple crops](SOURCES.md#isolated-dark-points-beside-a-brow-or-hairline) and the [one-bounce WebGL hair-shadow comparison](SOURCES.md#a-dark-hook-near-the-temple-at-one-light-bounce).

To take one exercise to the studio, open the lesson and choose **Print this lesson**. The handout includes its illustrations, physical setup, quiz answer and reading references. The lesson button waits for its illustrations to load. You can also use the browser’s Print command once the figures have appeared. Open the lesson library and choose **Print the course** for the full workbook.

The [front diffuser exercise](https://lucapinello.github.io/learning_studio_photography/#lesson/front-diffuser-test) lets you compare your own fitted, removed and refitted camera photos. Check the two fitted frames first, then compare the nose-shadow edge with the panel removed. The viewer keeps the selected files in the current tab. The photographs stay out of prints and notebook exports.

In [Find what each reflector adds](https://lucapinello.github.io/learning_studio_photography/#lesson/two-passive-returns), use four camera files to compare neither reflector, white alone, silver alone and both together. Choosing frames 2 and 4 shows what the low silver reflector adds while the upright white board stays in place. The printable field sheet includes a row for each exposure.

The [shoot-through umbrella exercise](https://lucapinello.github.io/learning_studio_photography/#lesson/fill-the-umbrella) gives you two separate pairs. Compare the canopy at fixed flash power to see how much fabric lights up. Then compare the portraits at matched cheek brightness to see whether the nose-shadow edge changes.

The Reading room loads on first visit. Opening a study from a reading entry and returning via the lesson link or browser Back restores keyboard focus to that study in the original entry.

## What is included

- Sixty-five searchable lessons, each with a **Look for / Change / Keep fixed** study brief, a practical exercise, a short knowledge check, and linked further reading. All sixty-five lessons include original workshop portraits or technical diagrams. Compare an 85 mm portrait from two camera positions, rotate a fixed softbox to change wall spill, or study how a hand changes the cheek shadow. Use Compare at full size to alternate the images. Filter by flash count or illustrated lessons, then open the reference setup to repeat the comparison.
- Try [balancing the two cheeks](https://lucapinello.github.io/learning_studio_photography/#lesson/balance-both-cheeks) with the Godox S65T and Lapgood 80 cm on separate Bowens mounts. [Resize an SN-04 wall spot](https://lucapinello.github.io/learning_studio_photography/#lesson/sn04-spot-size) keeps the V100N in the Lapgood and uses the AD300Pro II with AD-AS for the snoot. Compare three workshop frames or load your own local photographs. The lab distinguishes this snoot from the AK-R1 magnetic attachment.
- Fourteen starting configurations, from ambient-only and single-light studies to classic and creative four-light portraits.
- A rotatable orthographic 3D studio plan that starts overhead. Drag camera and light icons across the floor in either view. In 3D, drag the selected equipment’s Height handle (or Shift-drag the icon) to raise or lower it. Drag empty space to orbit without moving equipment.
- A movable perspective camera with direction, distance, height, aim, and focal-length controls. The 4:5 portrait uses a centered 24 × 30 mm crop of a portrait-oriented full-frame sensor.
- Adjustable room dimensions and up to four diffuse windows, with wall position, size, height, strength, and color controls. Room walls block light from outside; enabled window openings admit it.
- Two clothed, rigged MakeHuman/MPFB study characters with detailed facial geometry, textured skin and clothing, selectable hair tones, body framing for contour studies, and a detail crop for inspecting hair accents. The female character has fuller proportions and a long ponytail; both bodies have subdivided skin geometry. Compare the full setup, the setup without the selected light, and that light alone, then restore the original lighting state.
- Nineteen poses are available for either model. In [lesson 10](https://lucapinello.github.io/learning_studio_photography/#lesson/posing-and-light), choose Upper body framing and try the five seated poses on the stool. Sitting lowers the figure 26 cm. Shoulder and detail framing follow the face through a lean. Upper body framing keeps the stool in place for comparisons. Stands, backdrop aim and manual camera positions stay put. From a fixed three-quarter camera view, compare a small forward lean with lowering just the chin. In the posing lesson, hold a three-quarter stance and turn just the face toward the softbox. Compare the nose shadow while the shirt collar and shoulders stay in place. At 85 mm, compare a gentle lift of the near shoulder with its relaxed position while the chin stays level. With the arms folded, move the camera from −32° to +32° to see how one wrist comes into view as the other turns edge-on. A matched pair shows where the fingers land on the hip and how bending the arm opens a triangle of background at the waist. Separate studies show how lifting the chin changes the gap above the collar and how a hand near the temple casts a shadow on the cheek.
- Progressive GPU path tracing for area shadows and approximate room reflections. Browsers without the required graphics support use the same character meshes in a software renderer with direct lighting; the status below the portrait identifies the active renderer.
- Controls for modifiers, size, relative output, color, and camera exposure. Black, gray, white, canvas, and plaster backdrops receive the scene's lighting in the renderer.
- A browser-local kit editor: add your own flashes, record descriptive ratings and notes, assign up to four lab sources, and export/import a kit profile. Custom softbox diameters use metres; missing assignments stay off.
- A source-backed equipment comparison that keeps guide numbers, watt-seconds, and triggering capabilities distinct.
- A searchable reading room with 134 web resources and 54 book assignments. The [five guided John Fick studies](https://lucapinello.github.io/learning_studio_photography/#reading/books/fick-decoded) list page numbers for readers with their own copy. All lessons work independently of the books. Each of the four new book pages includes an edition-specific topic map as well as page assignments. The book view connects selected passages from Christian Hough, Kirk Tuck, Lara Jade, John Fick, and Christopher Grey to the corresponding exercises. [Browse the book assignments](https://lucapinello.github.io/learning_studio_photography/#reading/books). Hough’s background-shadow study compares two calculated wall strips, then asks you to photograph your own card edge at both distances. The skin-color field study includes an overhead plan showing where to put a neutral card and a colored cloth for three fixed-light portraits. The Reading room includes all 12 David Tejada workshop studies and 53 Godox selections from the checked Academy and Photography Solutions indexes.
- Browser-local progress, lesson notes, and saved setups, with notebook and individual setup export and import.

## Run locally

The committed `dist/` includes its character assets and renderer bundle, so running the app requires no package installation or build step. Serve the static files over HTTP so the browser can load JavaScript modules and GLB characters:

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Do not open `index.html` directly using a `file:` URL.

Use Node.js 20 or later for the checks:

```sh
node --test tests/*.test.mjs
npm run check
```

The first command checks lighting relationships, mesh geometry, renderer mappings, and course data. The second checks JavaScript syntax. Browser testing is still needed for visual appearance, GPU rendering, dragging, keyboard controls, and saved notebook behavior. A passing numerical test does not establish that a graphics device can run the GPU renderer.

### Check the published course locally

Use Playwright for Python and a Chromium installation. Set `CHROME_BIN` to the executable path if Chromium is already installed. Run the checks from the repository root.

```sh
python3 scripts/browser-smoke.py
python3 scripts/review-course.py
```

The first script exercises the studio, notebook, handouts and challenge controls. The second opens every lesson at desktop and phone widths, decodes its images and submits its quiz. Neither script measures learning or verifies a physical studio setup.

For a field test, observe whether a beginner can make and explain a two-frame comparison unaided. Check the window-only path on a phone. Have photographers rebuild the corporate and editorial assignments from the printed plans, check lens clearance and compare the observed shadows against the exercise.

### Rebuild renderer and characters

The renderer is bundled locally from pinned versions of Three.js, three-mesh-bvh, and three-gpu-pathtracer. To rebuild it:

```sh
npm ci
npm run build:vendor
```

The asset build uses Blender 4.3 or later, plus system `python3` with Pillow for texture compression. It was developed with Blender 4.3.2. The script downloads a pinned MPFB revision and the official CC0 system asset pack, then generates both GLBs and their metadata:

```sh
blender -b -t 4 --python scripts/build-characters.py -- --cache /tmp/portrait-characters --output dist/assets/characters --preview
```

The cache retains downloads for subsequent builds. See [ASSET_LICENSES.md](ASSET_LICENSES.md) for the exact sources, asset selections, and licensing, and [the renderer notices](dist/vendor/LICENSES.txt) for bundled software licenses. MPFB's build-time source license and the exported core assets' CC0 license are separate.

## GitHub Pages deployment

The workshop is published at [lucapinello.github.io/learning_studio_photography](https://lucapinello.github.io/learning_studio_photography/). Updates pushed to `main` run validation and deploy through GitHub Actions. To publish a separate copy:

1. Create a repository named `learning_studio_photography` in the intended GitHub account, and push this project to its `main` branch.
2. Open the repository's **Settings → Pages**. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Open **Actions → Test and publish GitHub Pages** and run the workflow, or push another commit to `main`.
4. Wait for the deployment job to succeed, then use the URL shown in the workflow's `github-pages` environment or in **Settings → Pages**.

The workflow runs the tests and publishes only `dist/`. Pull requests run validation without publishing. No server, API key, package download, or custom domain is required by the application. Relative asset paths and hash routes allow it to run beneath a repository path such as `https://OWNER.github.io/learning_studio_photography/`.

GitHub Free supports Pages from public repositories. Other plans can support private source repositories, but a private repository alone does not make its Pages website private. Review the repository and site audience before publishing. See [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [Using custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## How the model should be used

The simulator is a learning aid, not a flash meter or a prediction of a particular photograph. It demonstrates relative output, distance falloff, surface angle, beam restriction, geometric shadows, area-source softness, and approximate color mixing.

Hair, clothing, and textured backdrops help reveal direction, separation, and spill. The characters use genuine MakeHuman mesh geometry and skinned pose clips, but they are constructed study figures rather than scans of real people. Individual anatomy, expression, skin and hair optics, cloth deformation, and fine hand placement need real photographs. Both figures share a face mark at 1.25 m standing and 0.99 m seated upright. The face aim moves to 0.95 m when leaning forward and 0.85 m with an elbow on the knee. Those are workshop coordinates. Adapt stand heights to your real subject's eyes. Move the portrait camera to change perspective; orbit the studio plan to inspect placement. These are independent controls. The preview's tone mapping is not a camera histogram or a reliable clipping warning.

On supported WebGL 2 devices, the GPU renderer progressively traces light paths with a configurable one-to-six-bounce limit (three by default). Its room reflections are approximate and use assumed surface reflectances. The software renderer traces the same posed triangles, textures, partial hair coverage, and self-shadows, with sampled area-light visibility and direct light only. Both renderers use a smooth convex approximation for the front of the eye. The software renderer checks whether the reflection falls inside the light or window and whether the lid or another object blocks it. The effect is approximate. Try the [clamshell eye comparison](https://lucapinello.github.io/learning_studio_photography/#lesson/clamshell-beauty). The two renderers are not expected to match pixel for pixel. A failed character load can still produce a clearly labeled simplified compatibility mannequin.

Source output is normalized and expressed in relative EV. Two units at the same EV have equal modeled strength; this does not assert equal real output. The software does not convert watt-seconds to guide numbers or claim that an EV slider position corresponds to a flash's power dial. Test actual units through the same modifier when comparing usable output.

The camera controls model ordinary flash synchronization. Shutter speed changes continuous window and ambient exposure; aperture and ISO change continuous light and flash. Windows are uniform diffuse emitters with relative strength, not calibrated daylight. Room ambient fill is an optional broad ceiling source that follows shutter speed. Neither renderer models direct sun, changing sky/weather, window glass transmission, HSS, depth of field, motion blur, or measured gel/modifier efficiency. Actual support stability, accessory fit, triggering, recycling, and thermal behavior require a real setup. [SOURCES.md](SOURCES.md) explains the equations, conventions, and limits.

## Save a comparison portrait

Use **Keep frame** below the portrait to keep two views from your own experiment. Select **Compare my frames** and switch between them with Previous/Next or the arrow keys. Each view shows the light comparison and the settings at capture. A Draft badge means the image is still refining. An early capture keeps that label. Once the badge disappears, use **Replace frame** to take a sharper copy. On phones, **Replace or clear** jumps to the pair and its lesson labels. If both portraits have the same lighting summary, the rows and viewer lead with a changed setting such as pose, hair tone, back-wall distance, camera direction, softbox diameter or WebGL sample count. Your pair stays available as you move between the lesson and lab in this tab. Reloading clears it. Use **Save portrait PNG** for an image you want to keep after the session.

While the software preview is refining, **Save draft PNG** saves the current pass. For the sharper frame, choose **Keep when ready** or wait for **Save portrait PNG** below the portrait. A change of setup cancels a pending capture so that its notes never describe a different portrait. Save the first frame, change one setting, then save the second. Each filename includes the lesson (or free-lab preset), model, pose, lighting comparison, renderer and UTC capture time. For WebGL, the filename also gives the samples per pixel accumulated at capture. A fractional count is the frame-wide average partway through a tiled pass. You can distinguish two poses lit by B alone or keep successive changes to the same pose. The image uses the current preview resolution. **Save setup** keeps the full lighting in Field notes. **Export setup** writes the same configuration to a portable JSON file. If you saved it during a lesson, **Open in lab** also restores the guide, selected light and original starting point for Reset.

## Privacy and notebook backups

The application has no account system, analytics, server database, or background upload. The inventory can hold up to 24 flashes, with four assigned to the lab at a time. Descriptive equipment ratings never change the normalized lighting model. Saved setups include their kit snapshot. Opening one uses its assignments and preview settings in this tab. A fresh reference uses your own defaults. Choose **Make this my kit** and confirm only if you want to replace your stored inventory. Progress and notes use this browser's local storage and do not automatically synchronize between devices. Clearing browser data can remove them. Export the notebook from **Field notes** to keep a backup; imported notebooks merge with existing work.

Notebook exports can contain personal observations. Keep exports, portraits, receipts, email data, and credentials out of a public repository unless intentionally shared. The app's equipment data contains product information rather than purchase records.

## Project layout

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Static entry page |
| `dist/app.js` | Navigation, lessons, lab controls, and local notebook |
| `dist/styles.css` | Responsive presentation |
| `dist/course.js` | Original lessons, study briefs, exercises, quizzes, and scene presets |
| `dist/professional-workshops.js`, `dist/workshop-scenes.js` | Professional assignments, reference cards and scene definitions shared with the offline renderer |
| `dist/reading.js`, `dist/nikon-extra-reading.js`, `dist/godox-reading.js`, `dist/educator-reading.js`, `dist/portrait-reading.js` | Tutorial mappings and bounded review coverage |
| `dist/studio-book-map.js` | Four additional book maps with edition-specific locators, practical assignments and kit notes |
| `dist/book-reading.js` | Christopher Grey’s original thirteen page assignments |
| `dist/resources.js`, `dist/reading-room.js`, `dist/reading-room.css` | Deduplicated resource catalogue, review states, search, and filters |
| `dist/equipment.js` | Specifications, comparisons, and source links |
| `dist/kit.js`, `dist/kit-ui.js` | Validated custom inventory, source assignments, and local editor |
| `dist/portrait-renderer.js` | Renderer lifecycle and GPU/software/compatibility selection |
| `dist/mesh-renderer.js` | Progressive GPU portrait path tracing and room geometry |
| `dist/mesh-cpu-renderer.js` | Software triangle tracing, sampled shadows, and direct lighting |
| `dist/character-model.js`, `dist/assets/characters/` | Shared GLB loading, pose clips, materials, and character metadata |
| `dist/vendor/`, `scripts/build-vendor.mjs` | Locally bundled renderer dependencies and rebuild script |
| `scripts/build-characters.py`, `ASSET_LICENSES.md` | Reproducible character build and asset provenance |
| `dist/simulator.js`, `dist/mannequin.js` | Simplified compatibility renderer and original analytic mannequin |
| `dist/studio-plan.js` | Rotatable orthographic 3D placement view and light interaction |
| `dist/camera.js` | Perspective rays, sensor crop, and camera positioning |
| `dist/room.js`, `dist/studio-controls.js`, `dist/studio-controls.css` | Room and window geometry, validation, and controls |
| `dist/study-state.js` | Reversible full, without-selected, and solo comparison states |
| `dist/light-math.js` | Shared exposure and lighting calculations |
| `dist/daylight-math.js` | Analytic unoccluded diffuse-rectangle irradiance |
| `tests/` | Lighting-math and content integrity checks |
| `SOURCES.md` | Technical evidence and comparison limitations |
| `docs/QUALITY_PLAN.md` | Review journeys, evidence and priorities for continued improvement |
| `.github/workflows/pages.yml` | Validation and static GitHub Pages deployment |

## Extend the workshop

Add a lesson to `dist/course.js` with a unique ID, a short catalogue summary, an existing preset reference, a study brief, an exercise, and a quiz. Use the same ID in `dist/lesson-introductions.js` for a short opening paragraph. Explain the technique in everyday language and tell the learner what to notice in the portrait. This introduction appears below the lesson title, in the studio’s Exercise steps and in print. Add presets with all four uniquely identified sources, including inactive lights. Keep the physical setup and its explanation consistent, and count shared accessories so a recipe does not require duplicates. Run the tests after changing the content.

The lesson text, exercises, and geometric pose studies are original. Linked manufacturer and educator material, including Ana Mireles’s Shotkit posing guide and Christopher Grey’s book, supplies attributed starting points; their photographs and articles are not bundled. Product specifications are manufacturer ratings, not controlled head-to-head measurements. Review dates and coverage are recorded per resource; catalogues were checked on November 29, 2026.

## Portrait model and rendering preferences

New visits open the fuller female character with a long ponytail and the Light hair tone. The male character defaults to Chestnut. The lab remembers tone separately for each model. The actual GLB model files, clothing, textures, hair, and authored poses are tracked under `dist/assets/characters/`; the model is not fetched from an external asset service. Model and hair choices persist in the current browser. Saved setups preserve their own explicit subject and rendering settings.

Open **Advanced rendering** below the portrait for Fast preview, Balanced, High quality, or custom controls:

| Control | GPU | Software |
| --- | --- | --- |
| Target samples, 8–512 | Stops progressive accumulation at the target; raising it resumes the existing image | Not used |
| Light bounces, 1–6 | Limits reflected light paths | Not used; direct light only |
| Resolution, 50–100% | Scales the drawing resolution | Refines to 320–640 pixels high |
| Light / surface detail | 512 / 1024 / 2048 px texture detail | 3 / 8 / 16 softbox shadow samples, with matching window and ambient sampling grids |

Balanced starts at 64 GPU samples, three bounces, and 75% resolution. If grain obscures a shadow or hair edge, use **Refine grain** below the GPU portrait. It increases the sample target while preserving the existing image and lighting. The additional samples take time to accumulate. A previously saved numeric target, including 32, is retained. Rendering settings and engine choice persist across browser visits, while saved/exported setups retain the rendering settings used for that study.

A four-neighbour filter reduces grain in low-sample GPU previews. It fades to zero at 64 samples and leaves the accumulated lighting data intact. Kept frames use the same display treatment as the preview.

To inspect grain on your device, open the [two-color hair study](https://lucapinello.github.io/learning_studio_photography/#lesson/opposite-color-hair-edges) and load its lab setup. Under **Advanced rendering**, choose **Fast preview** and wait for 16/16 samples. Save the PNG. Set **Target samples** to 32, wait for 32/32 and save again. Use **Refine grain** to reach 64/64 and save a third time. Compare the same patch of hair or wall at the same magnification. The WebGL filenames identify each count. A direct-light software capture carries its own renderer label.

Opening the lab in the same tab joins the pending model download or reuses its result. A direct lab visit starts the model and renderer downloads together. Lossless gzip transfer copies reduce the female asset from 7.04 MB to 5.23 MB and the male asset from 6.51 MB to 4.82 MB; decompressed bytes are identical to the original models. Browsers without native decompression or with a missing sidecar fall back to the original GLB. Changing models requests the other asset on demand. Additional tabs rely on the browser’s HTTP cache. The first software pass is 96 pixels high with two shadow samples, followed by two refinement passes. Pixel work is split into short chunks so controls can remain responsive. The final Balanced and High software passes use additional rays on shaded floor patches, where thin gaps around a stool or legs can disappear between samples. This can extend final refinement in wider compositions.

Verification for this update: syntax and Node tests pass; browser checks cover the female default, quality presets, custom sample input, settings persistence, body framing and software rendering. The direct-light renderer and WebGL2 output through ANGLE/SwiftShader were visually checked. The latter ran on a CPU. Physical GPU performance and image quality still need a hardware check.

### Direct equipment placement in 3D

Select **3D view** above Studio placement. Drag a camera or light icon, or its stand base, to move it on the floor while keeping its height fixed. The selected equipment has a separate **Height** grip: drag it vertically to change height while retaining floor position. Shift-dragging equipment is an alternative height gesture. Equipment stays inside the room, and grabbing off-center does not snap it to the pointer. Camera movement preserves its aim point, lens and exposure.

Empty-space dragging still rotates the diagram. Selecting the camera opens its controls; selecting a light opens its controls. Inspector fields update once per animation frame during dragging. The diagram updates immediately; the portrait refines when the setup is held still. Numeric camera and light controls remain available for precise placement.

The 3D placement update passes 174 automated tests, including arbitrary viewing angles, offset-preserving drags, independent height movement, overlap selection, room boundaries and pointer cancellation. Browser interaction checks covered light position, light height, camera position, camera height and orbiting without equipment movement. Camera aim and lens values were retained.

### Placement and lesson follow-up · 0.5.2

Dragging now stays aligned when the canvas moves or becomes short, and overlapping icons select the visible foreground equipment. Move camera immediately reveals the camera's Height handle. Desktop, narrow and short-window browser checks exercised these controls; automated pointer tests cover touch and cancellation.

Fill, accent and background lessons offer **Add to my setup** as well as **Load reference setup**. Adding a source retains the existing lighting, camera, subject and room. **Reset starting setup** restores that inherited baseline plus the newly added source; **Resume** keeps later changes. Eligibility messages explain which sources or kit assignments are needed.

GPU-only sample and bounce edits no longer restart the software renderer. The 0.5.2 suite passes 182 tests; browser checks cover the full four-light progression, comparison, resume and explicit reference loading. GPU image validation remains outstanding on supported hardware.
