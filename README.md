# learning_studio_photography

A browser-based workshop for learning portrait lighting, one deliberate change at a time. Start with a single light, then add fill, separation, and background light only when each solves a visible problem. Continue into clamshell, low-key, high-key, narrow-beam, and colored-light portraits.

The course is tailored to an AD300Pro II, V100N, Nikon SB-5000, and Sigma EF-530 DG SUPER NA-iTTL, with two softboxes and a shared accessory kit. Flash roles change across the exercises. Other photographers can configure their own inventory and assign lights to the same teaching roles.

Open the live workshop: [Learning Studio Photography](https://lucapinello.github.io/learning_studio_photography/).

## What is included

- Twenty-one progressive lessons, each with a **Look for / Change / Keep fixed** study brief, a practical exercise, a short knowledge check, and linked further reading. One-light contour and posing studies compare direction, softness, and pose across the face and body.
- Thirteen starting configurations, from ambient-only and single-light studies to classic and creative four-light portraits.
- A rotatable orthographic 3D studio plan that starts overhead. Place and aim lights while keeping the portrait camera independent of the plan view.
- Two stylized, clothed adult mannequin forms, selectable hair tones, body framing for contour studies, and a detail crop for inspecting hair accents. Compare the full setup, the setup without the selected light, and that light alone, then restore the original lighting state.
- Five selectable poses for either form: Neutral, Three-quarter, Chin down, Hand on hip, and Arms crossed. Compare their geometry and shadows while the lights stay fixed.
- Controls for modifiers, size, relative output, color, and camera exposure. Black, gray, white, canvas, and plaster backdrops receive the scene's lighting in the renderer.
- A browser-local kit editor: add your own flashes, record descriptive ratings and notes, assign up to four lab sources, and export/import a kit profile. Custom softbox diameters use metres; missing assignments stay off.
- A source-backed equipment comparison that keeps guide numbers, watt-seconds, and triggering capabilities distinct.
- A reading room mapping Nikon, Godox, Canon, Profoto, and other educator tutorials to lessons, including 28 Godox selections from 43 academy listings. Reviewed articles are distinguished from index-mapped video assignments.
- Browser-local progress, lesson notes, and saved setups, with notebook and individual setup export and import.

## Run locally

No package installation or build step is required. Serve the static files over HTTP so the browser can load JavaScript modules:

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Do not open `index.html` directly using a `file:` URL.

Use Node.js 20 or later for the checks:

```sh
node --test tests/*.test.mjs
npm run check
```

The first command checks the lighting relationships and course data. The second checks JavaScript syntax. Browser testing is still needed for visual appearance, dragging, keyboard controls, and saved notebook behavior.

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

Hair, clothing, and textured backdrops help reveal direction, separation, and spill; their materials and the five preset poses are simplified. Individual mobility, expression, gaze, and catchlight reflections need real photographs. The portrait camera stays fixed, and rotating the studio plan changes only the planning view. The preview's tone mapping is not a camera histogram or a reliable clipping warning.

Source output is normalized and expressed in relative EV. Two units at the same EV have equal modeled strength; this does not assert equal real output. The software does not convert watt-seconds to guide numbers or claim that an EV slider position corresponds to a flash's power dial. Test actual units through the same modifier when comparing usable output.

The camera controls model ordinary flash synchronization. Shutter speed changes ambient exposure; aperture and ISO change ambient and flash exposure. HSS, depth of field, motion blur, recycling, thermal limits, optical-trigger behavior, room bounce, realistic skin, gel transmission, and measured modifier efficiency are not simulated. Actual support stability and accessory fit must be checked in the real setup. The in-app model explanation gives further detail.

## Privacy and notebook backups

The application has no account system, analytics, server database, or background upload. The inventory can hold up to 24 flashes, with four assigned to the lab at a time. Descriptive equipment ratings never change the normalized lighting model. Saved setups include their kit snapshot; opening one restores those assignments. Progress and notes use this browser's local storage and do not automatically synchronize between devices. Clearing browser data can remove them. Export the notebook from **Field notes** to keep a backup; imported notebooks merge with existing work.

Notebook exports can contain personal observations. Keep exports, portraits, receipts, email data, and credentials out of a public repository unless intentionally shared. The app's equipment data contains product information rather than purchase records.

## Project layout

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Static entry page |
| `dist/app.js` | Navigation, lessons, lab controls, and local notebook |
| `dist/styles.css` | Responsive presentation |
| `dist/course.js` | Original lessons, study briefs, exercises, quizzes, and scene presets |
| `dist/reading.js`, `dist/godox-reading.js` | Mapped external tutorials and review coverage |
| `dist/equipment.js` | Specifications, comparisons, and source links |
| `dist/kit.js`, `dist/kit-ui.js` | Validated custom inventory, source assignments, and local editor |
| `dist/simulator.js` | Portrait rendering, lighting, and illuminated backdrops |
| `dist/mannequin.js` | Subject and pose geometry, hair, and surface materials |
| `dist/studio-plan.js` | Rotatable orthographic 3D placement view and light interaction |
| `dist/study-state.js` | Reversible full, without-selected, and solo comparison states |
| `dist/light-math.js` | Shared exposure and lighting calculations |
| `tests/` | Lighting-math and content integrity checks |
| `SOURCES.md` | Technical evidence and comparison limitations |
| `.github/workflows/pages.yml` | Validation and static GitHub Pages deployment |

## Extend the workshop

Add a lesson to `dist/course.js` with a unique ID, an existing preset reference, a study brief, an exercise, and a quiz. Add presets with all four uniquely identified sources, including inactive lights. Keep the physical setup and its explanation consistent, and count shared accessories so a recipe does not require duplicates. Run the tests after changing the content.

The lesson text and exercises are original. Linked Nikon, Godox, Canon, Profoto, Fujifilm, and Strobist material provides further reading and attribution. Their photographs and articles are not bundled. Product specifications are manufacturer ratings, not controlled head-to-head measurements. References were reviewed on November 29, 2026.
