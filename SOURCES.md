# Sources and technical scope

Equipment and catalogue checks: **2026-11-29**. Renderer scope updated for **v0.4**. The equipment data is in `dist/equipment.js`; individual reading entries retain their own review state and date.

## Manufacturer sources

The optional first-frame check in lesson 01 was reviewed on 2026-12-04 against these manufacturer instructions. The camera values match the simulator’s starting point. Confirm equipment ratings and normal sync for the actual combination.

- [GlareOne Studio Light Stand manual](https://glareone.eu/wp-content/uploads/2024/05/GlareOne-Studio-Light-Stand-MANUAL-PL-ENG-DE.pdf#page=7), English pp. 7–10. Conventional stand setup, leg lock, low ballast and working height.
- [Godox X3 manual](https://godox.com/static/upload/file/20240830/1724984081444048.pdf#page=24), English parts list and wireless flash examples on printed pp. 49–52. Check channel, group and ID on supported radio equipment. A radio receiver may be built in or separate.
- [Nikon Z f reference guide, e1 Flash Sync Speed](https://onlinemanual.nikonimglib.com/zf/en/csme_flash_sync_speed_236.html). The normal-sync setting tops out at 1/200 s. Auto FP above sync requires compatible equipment; the fastest shutter depends on shutter type. The field exercise uses the Z f guide and asks learners to check their complete flash and receiver combination.

- [Godox Photography Lighting Catalogue, AD300Pro II accessories](https://www.godox.com/Downloads/Godox_Photography_Lighting_Catalogue_EN.pdf#page=22) lists the SN-04 with AD-AS and shows a separate Bowens bracket on printed p. 42 (PDF p. 22). See also [Godox ST series](https://www.godox.com/product-d/ST-Series.html) for the S65T. Hardware notes checked 2026-12-03. The owner identified the second softbox as a Lapgood 32-inch / 80 cm Bowens and the snoot as a Godox SN-04. The workshop assumes neither ownership of the adapter and brackets nor a calibrated beam angle. Verify fit, coverage and output on the physical setup.
- [Godox AD300Pro II](https://godox.com/product-e/AD300ProII.html): output, recycle range, manual adjustment, modeling lamp, wireless modes and mount.
- [Godox V100](https://www.godox.com/product-b/Flash/V100.html): manual-mode maximum, zoom, recycling, manual range, modeling lamp, native Godox X and accessory compatibility.
- [Nikon SB-5000 specifications](https://www.nikonusa.com/p/sb-5000-af-speedlight/4815/overview): coverage, battery-qualified recycling and native wireless systems.
- [Nikon SB-5000 reference manual](https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf): C-5–C-7 for local manual settings; E-6 for zoom-head coverage during bounce; E-31 for Auto FP; H-25–H-27 for guide numbers. Printed section page numbers differ from PDF page numbers.
- [Sigma EF-530 DG SUPER specifications](https://www.sigma-global.com/en/accessories/ef-530-dg-super/): coverage, batteries, recycling and native features.
- [Sigma guide-number table](https://www.sigma-global.com/en/support/download/ef-530_dg_super_guidenumber_en.pdf): one-page manufacturer table used for the matched-zoom comparison.
- [Godox AK-R1](https://www.godox.com/product-d/AK-R1.html) and [Godox accessory demonstration](https://www.godox.com/solutions-photography/5009.html): distinct magnetic modifiers and V100 gel-holder attachment. The site does not repeat marketing claims that a small dome alone produces soft light.

## Archived manual

[Sigma EF-530 DG SUPER NA-iTTL manual](https://manuals.plus/m/27be389ad1b861c7d645b1bdf46a1aae6d46ac6865486d3c00d5f99938b6c432.pdf) is a Sigma-authored manual hosted by Manuals.plus. An official-host copy was not located in the current Sigma manual index. Printed page 17 specifies the Nikon version's manual range and increments; page 18 covers Auto FP; pages 21–23 cover optical wireless/slave operation. This version-specific manual takes precedence over the generic product page's ambiguous “eight stops” phrase and other mount versions' settings.

## Interpretation and limits

- The comparison uses full-output, ISO 100 guide numbers in metres at matching zoom. Nikon is set to FX format and standard illumination. Exposure differences are calculated as `2 × log2(GN1 / GN2)`. They are comparisons of published ratings, not controlled measurements, total-energy rankings, or predictions through modifiers.
- Watt-seconds and guide numbers are different quantities. The site does not convert one into the other or rank every flash on a single power scale.
- Recycling estimates use the manufacturers' stated batteries; their testing conditions are not identical.
- The owner confirms that all four lights fire and that the SR adapter fits both rectangular speedlights. This is practical fit/operation evidence, not a manufacturer compatibility certification. The Sigma model is assumed to be the EF-530 DG SUPER NA-iTTL from the project context.
- One SR adapter and one AK-R1 kit are available. Separate kit components may be shared between the directly compatible V100 and one adapted rectangular flash; no layout should require the same physical component twice.
- The Nikon uses an XR in this setup. Its native radio system is distinct from Godox X. A flash's local minimum output does not establish what an external receiver exposes remotely. The Sigma's current remote power, TTL and HSS behavior remains unverified; its confirmed firing arrangement should be retained.
- Preset geometry and settings are instructional starting points. The studio plan shows geometry; the portrait preview approximates lighting without predicting calibrated exposure. Source letters identify equipment slots, not verified radio groups. Modifier assignments are flexible and do not depend on a blanket Nikon-versus-Sigma output ranking.

No private email, receipt, account or address data is included.

## Reading-map scope

The deduplicated catalogue in `dist/resources.js` contains **187 entries** covering 133 web resources and 54 book assignments. The review states below describe how each entry was checked.

| Review state | Entries | Meaning |
| --- | ---: | --- |
| Written article reviewed | 106 | Accessible article or written video companion inspected |
| Index verified | 16 | Public video listing or introduction checked; video not claimed as watched |
| Course reference · review pending | 11 | Linked by a lesson, without expanded-catalogue review |
| Book reading pointer | 54 | Selected reading with its edition-specific locator and an original practice prompt |

“Current kit” refers to the original four-flash example; “Adaptable” identifies a transferable principle, and “Extra equipment” identifies additional requirements. Each resource links to lessons and a practical comparison. The coverage objects record indexes, exclusions, and review limits.

### Nikon

`dist/reading.js` and `dist/nikon-extra-reading.js` contain 34 curated resources: 33 written reviews and one indexed video. The combined catalogue adds one pending Nikon course reference. All twelve entries in [David Tejada’s workshop collection](https://www.nikonusa.com/learn-and-explore/l/flash-technique-lessons-with-david-tejada) are represented, alongside both Joe McNally color-control parts and selected Nikon USA, Nikon School UK, and Nikon UK lessons. This is a focused portrait-and-flash survey, not an exhaustive Nikon archive. Older menus and wireless examples are historical demonstrations; current camera and trigger instructions govern operation.

### Godox and other educators

`dist/godox-reading.js` records all **43 visible Academy listings** and **48 Photography Solutions listings** across their checked indexes. The course selects **53 distinct resources**, including 28 Academy selections: 39 written companions reviewed and 14 indexed videos. [Photography Lighting Academy](https://www.godox.com/lighting-academy-photography/) and [Photography Solutions](https://www.godox.com/solutions-photography/) define that coverage; it does not extend to all Godox pages, channels, languages, or historical archives. Excluded listings have recorded reasons. `officialgodox.com` was inaccessible.

`dist/educator-reading.js` adds 24 selected resources across 14 publishers and photographers, including 23 written reviews and one indexed video. Additional lesson references remain explicitly pending where no expanded-map review was recorded. Source photographs, diagrams, article text, and videos remain with their publishers.

The posing lesson draws on the practical cue in “Don’t Lean Back” and “Don’t Overdo It” in V-Flat World’s written recap of Peter Hurley’s session. These sections recommend a slight forward lean the sitter can hold comfortably. The embedded video was not watched. The fixed +45° camera, three-pose comparison, rendered portraits and hip-and-shoulder checks are original workshop material. [Pro Tips from Master Headshot Photographer Peter Hurley](https://vflatworld.com/blogs/behind-the-scenes/pro-tips-from-master-headshot-photographer-peter-hurley).


## Books added November 30, 2026

The book view connects 41 reading assignments from the four additional books to workshop exercises. The original 13 Christopher Grey assignments are also available. Each of the four book pages offers a topic map with its own page locators. The broader routes were checked against the contents and selected passages. The Jade map covers only the available preview extracts. Click a study link to try an assignment. The portrait illustrations use the workshop’s own models. The scale and placement diagrams were drawn for the exercises.

| Book | Selection and locator | Original workshop application |
| --- | --- | --- |
| Christian Hough, *Studio Photography and Lighting: Art and Techniques* | Eleven readings across the six chapters of the 2013 Crowood ebook. Its supplied 300-page file uses PDF viewer positions. Chapter and figure numbers provide a second locator. [Publisher](https://www.crowood.com/book/studio-photography-and-lighting/) | Isolate an off-axis fill and inspect its nose shadow before restoring the key. |
| Kirk Tuck, *Minimalist Lighting: Professional Techniques for Studio Photography* | Eight readings in the 2009 Amherst Media edition. Printed and one-based viewer numbers agree in the supplied 128-page PDF. [Book listing](https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ) | Compare direct flash with wall bounce at similar face exposure. In a separate exercise, alternate a shadow-side card with one fixed key. |
| Lara Jade, *The Light Guide* | Seven assignments from selected visible passages through guide p. 45 in the supplied preview. Coverage excludes the individual setups in the later diagram collection. [Author](https://www.larajadeeducation.com/pdf-guides/light-guide) | Translate a brief into two observable features. For the symmetry study, judge separately what each softbox does to its own cheek. |
| John Fick, *Lighting for Studio Photography DECODED* | Fifteen assignments from selected text, diagrams and photographs in the 136-page 2012 Juicekitchen edition. The one-based PDF viewer is one page ahead of print. [Author](https://www.johnfickphotography.com/studio-lighting-decoded) | Rebuild a key from its floor mark and height. In a separate study, use camera position to place a cast shadow in the frame. |

Five guided studies use these pages of Fick’s book in sequence. The source pages were reviewed directly. The practical sequences, diagrams and portraits are original workshop work. [Supplied PDF](https://zaktiller.wordpress.com/wp-content/uploads/2014/06/ebookstudiolighting_secured.pdf) · [John Fick’s book page](https://www.johnfickphotography.com/studio-lighting-decoded).

| Printed pages | PDF viewer pages | Reading and workshop adaptation |
| --- | --- | --- |
| 23 | 24 | The translucent-umbrella example connects head spacing with coverage. Mark the canopy, move the flash along the shaft and compare the illuminated area before judging portrait shadows. |
| 43–46 | 44–47 | The paired portraits and plans assign a snoot to different surfaces. Aim one parked light at the wall and then the hair to find which side of a visible contour changed. |
| 65–66 | 66–67 | The portrait and plan show one side softbox with white and silver reflectors. Photograph the upright and low returns separately and together to see what each contributes. |
| 81–82 | 82–83 | Much of a pale-haired portrait appears gray, with color around the lips and eyes. Apply two documented monochrome channel mixes to one workshop color render and trace the sleeve against skin. Fick gives no mix on these pages. |
| 129–130 | 130–131 | The salon brief describes two colored rear sources alongside a neutral key. Isolate each gelled edge in turn and check the cheek for spill. |

The portrait-series color exercise connects Hough's RAW examples (PDF pp. 261–265) with Tuck's discussion of mixed sources (printed pp. 26–27). Learners hold one neutral reference fixed, isolate each source, and check one cheek for reflected color. The lab rehearses source isolation. For studio flash, Nikon describes Flash and Preset manual in the [Z f white balance guide](https://onlinemanual.nikonimglib.com/zf/en/white_balance_36.html).

The rim-flare field exercise draws on Hough’s troubleshooting on PDF pp. 137 and 166. Figure 3.1 appears on p. 134. Figure 3.8 appears on p. 163, with its caption on p. 164. The four-frame sequence and overhead drawing are original workshop material. They test whether a matte card can shade the lens while the rim still reaches the shoulder. Nikon’s written Tejada example illustrates a separate control at the flash, where a honeycomb grid restricts spill. [Simple Two-Flash Set-up](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/simple-two-flash-set-up).

In chapter 2, figure 2.18 (supplied PDF viewer pp. 128–130), Hough describes photographing a seated model moving her head in a two-light setup. The workshop adapts endpoint rehearsal to a standing, clothed sitter, one softbox and a 30 cm side-step. Its overhead plan uses the actual lab camera and key coordinates. Photographing one held finish before three arrivals supplies the comparison for eye position, cheek lighting and sharpness. [Christian Hough, publisher listing](https://www.crowood.com/book/studio-photography-and-lighting/) · [Camera focus and subject detection](https://onlinemanual.nikonimglib.com/zf/en/focus_guid-c17f653e-5bfd-dc34-6d1b-f69cdc52caa7_25.html).

In chapter 4 of the 2013 Crowood ebook, Hough illustrates a projected pattern in figure 4.2 (supplied PDF p. 190) and discusses a focused projector and a plain cut-out in the accompanying setup (pp. 189–192, especially p. 191). The book has no running print folios. The workshop’s card placements, calculated wall strips and three-portrait exercise are original. The Institute of Physics teaching notes explain how varying the lamp, obstacle and screen spacing reveals a shadow’s partially lit region. [The Crowood Press, ebook ISBN 9781847975638](https://www.crowood.com/book/studio-photography-and-lighting/) · [IOPSpark, “Shadows and rays on a screen”](https://spark.iop.org/shadows-and-rays-screen).

Hough’s chapter 3, figure 3.10 (supplied PDF viewer p. 171), shows one setup. The explanation on pp. 172–174, especially p. 173, describes removing the front diffuser from a medium softbox. The workshop adds a fitted, removed and refitted sequence with the same checked cheek patch and nose-shadow edge. An earlier Godox Academy viewing prompt suggested trying diffusion configurations. Its video remains indexed and unwatched. Godox identifies separate removable inner and front diffusers for the S65T in the ST/SW product guide and in the lighting catalogue, printed pp. 169–170 (PDF viewer p. 86). The workshop diagrams are original. [Godox ST/SW product guide](https://www.godox.com/product-d/ST-Series.html) · [Godox catalogue, viewer p. 86](https://www.godox.com/Downloads/Godox_Photography_Lighting_Catalogue_EN.pdf#page=86).

The bounce-surface exercise starts with Tuck’s direct-flash and white-wall comparison on printed and PDF pp. 68–69, especially the practical example on p. 69. Page 29 of the available Jade preview describes wall and ceiling bounce as potential key or fill sources. The workshop adds a flash-off frame and a matched-brightness comparison with ceiling bounce. Neil Freeman’s written Nikon School guide explains how the surface redirects the light and can tint the portrait. [Your essential guide to Nikon on-camera flash](https://nikonschool.co.uk/hints-and-tips/your-essential-guide-to-nikon-on-camera-flash).

Christian Hough’s chapter 6, figures 6.1–6.4 (supplied PDF viewer pp. 261–265), uses a neutral target in RAW processing. Kirk Tuck’s *Minimalist Lighting: Professional Techniques for Studio Photography* (2009, printed pp. 26–27) discusses differently colored sources in one setup. The workshop combines these readings in an original three-portrait test. Photograph the cloth away, beside the fill-side cheek and away again, sampling the same card patch under one fixed RAW white balance. The overhead plan shows the card and cloth positions. [Skin-color field exercise](https://lucapinello.github.io/learning_studio_photography/#lesson/skin-color-series).

The cheek-balance exercise draws on the written Symmetry passage on guide p. 18 of the supplied Jade preview. Jade describes equal roles for light wrapping around a subject from both sides. The opposing 65 cm and 80 cm softboxes, exact settings, original four portraits and cheek-to-eye comparison are workshop material. The later diagram plates are outside the reviewed pages. [The Light Guide preview](https://www.scribd.com/document/554053473/The-Light-Guide).

Fick’s printed pp. 61–62 (PDF pp. 62–63) show one portrait and its lighting plan. A bent arm casts a shadow across a bright circular field. The plan identifies a spotlight head on the camera axis. The workshop’s two rendered portraits use a bare flash on a stand and a plain wall. Moving the taking camera from −15° to +10° reveals a different part of the same cast shadow. The circle in Fick’s photograph would require a suitable optical spotlight. [Author’s book page](https://www.johnfickphotography.com/studio-lighting-decoded).

Lessons 27–30 name the numerator and denominator of each ratio. Reviewed [Bill Hurter, Lighting Ratios for Small Flash Photography, via Sekonic](https://sekonic.com/classroom/lighting-ratios-for-small-flash-photography/) on 2026-12-04 for the additive example with fill reaching both sides. Its later stop labels do not consistently follow that model. The workshop calculates each example directly. For separate readings at one mark, A/B = (fA/fB)² and (A+B)/B = 1 + A/B. Two cheek marks require their own readings. The bars are linear and normalized to the larger of the two inputs.

In the combined-flash exercise, simultaneous independent flash contributions at a fixed meter mark give an expected aperture of √(A² + B²), where A and B are the two solo f-numbers. The learner can compare a separate prediction and a real joint reading with this value. The Sekonic L-758 manual distinguishes the base aperture and fractional-stop digit on printed p. 21 and describes selectable increments on printed p. 44 (PDF pp. 27 and 50). The diagram is an original explanation of the units. [Sekonic L-758 series operating manual](https://sekonic.com/content/Files/manual/L-758/l-758_operating_manual_en.pdf#page=27).

The four-file Auto FP exercise uses Nikon’s Z f e1 menu and the SB-5000 in manual on the camera shoe. Nikon describes normal/Auto FP operation in the Z f guide and the flash’s manual, printed sections C-5–C-7 and E-31 (PDF pp. 62–64 and 159). The workshop’s four-frame plan, ambient/flash comparisons and record sheet are original. The camera files establish the actual exposure and flash contribution. [Nikon Z f e1](https://onlinemanual.nikonimglib.com/zf/en/csme_flash_sync_speed_236.html) · [SB-5000 reference manual, Auto FP](https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf#page=159).

The two-head target exercise uses the Nikon SB-5000 manual’s illumination pattern descriptions (E-2, PDF p. 130), its standard FX guide-number table (H-27, PDF p. 192) and Sigma’s one-page EF-530 DG SUPER table. The centre and off-axis patch positions, separate softbox trial and recording sheet are original workshop material. All photographic results have to be measured with the two actual heads. [Nikon SB-5000 reference manual](https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf#page=192) · [Sigma guide-number table](https://www.sigma-global.com/en/support/download/ef-530_dg_super_guidenumber_en.pdf).

## Posing and book-based studies

In her guide for Ginny Filer Photography, Ginny Thomas describes relaxing the shoulder nearest the camera in section 6. The workshop’s original head-and-shoulders portraits compare that rest position with a gentle lift of the same shoulder. Both use the same oblique 85 mm view, softbox and level chin. [Posing guide by Ginny Thomas](https://ginnyfilerphotography.com/family-blog/2023/2/17/posing-tips-how-to-stand-in-photos).

In the folded-arm lesson, Laura Tillinghast’s “How to Direct Your Subject” passage supplies the relaxed pose cue. The workshop’s original portraits hold the sitter and softbox fixed and move the camera from −32° to +32°. Trace each elbow to its wrist to see which hand the camera reveals. [Canon article](https://www.usa.canon.com/learning/training-articles/training-articles-list/posing-tips-for-successful-portraits).

The original posing exercises draw on [Laura Tillinghast for Canon](https://www.usa.canon.com/learning/training-articles/training-articles-list/posing-tips-for-successful-portraits), [Gary Small for Nikon](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/take-better-portraits), [Lindsay Adler for Profoto](https://www.profoto.com/us/en/still-photography/tips-tricks/lighting-artistic-portraits-Profoto-D2/ImportedBlogPage), and [Ana Mireles’s Shotkit guide](https://shotkit.com/portrait-poses/) (updated December 12, 2025). The seven original geometric poses include gentle head tilt and hand near chin. They are starting points for observing light, comfort, contour, and negative space; source photographs and body-ideal rules are not reproduced.

Christopher Grey’s *Studio Lighting Techniques for Photography* (2010), from the [supplied PDF](https://www.greensville.net/brian/photography/studiolighting.pdf), has 13 reading pointers in `dist/book-reading.js`. Page numbers below are printed pages; PDF viewer pages are two higher.

| Study | Printed pages |
| --- | --- |
| Light qualities | 11–19 |
| Modifier choices | 20–25 |
| Softbox distance | 26–33 |
| Background patterns | 39–49 |
| Hair separation | 50–56 |
| Meter placement | 57–62 |
| Close-source falloff | 63–64 |
| Feathered coverage | 65–68 |
| Nose-shadow control | 74–75 |
| Bright backgrounds | 83–88 |
| Dark backgrounds | 89–92 |
| Body contour | 97–100 |
| Pose iteration | 112–116 |

The course adds short original comparisons of feathered coverage, accent spill after a pose change, and background-patch position. The book’s fixed recovery thresholds and RAW-discarding advice are not adopted. No pages, photographs, or long passages are bundled.

Custom equipment descriptions are user-entered notes, not verified manufacturer specifications. They never calibrate output or imply accessory/trigger compatibility. The original equipment comparison remains separate from the editable inventory.

## Character assets and rendering paths

The two clothed study characters use MakeHuman's base mesh, targets, GameEngine rig, and selected core body-part, hair, and clothing assets. They are generated in Blender through MPFB and exported as GLBs with seven embedded pose clips. The loader builds Side profile, Over the shoulder, Hand near temple and Slight chin lift from the same skeletons, giving each model eleven poses. They are constructed characters, not photogrammetric scans. [MakeHuman's licensing overview](https://static.makehumancommunity.org/about/license.html) and [MPFB's license](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md) distinguish the core assets' CC0 terms from the build tool's GPL source license. The complete selection and provenance are recorded in [ASSET_LICENSES.md](ASSET_LICENSES.md) and `dist/assets/characters/`.

GLBs use metres, Y up, and a +Z front direction. The shared loader maps them to the studio convention and scales each character's eye anchor to the lesson's 1.25 m aim height. This preserves existing presets; the rendered figures' height is not an anthropometric measurement. Adapt stand heights and aim to a real subject's eye position. Skin, eyes, hair, clothing, and joint deformation remain approximations. Hair uses textured surfaces with fractional coverage rather than physically simulated strands. Brows and lashes use the same coverage treatment; the imported GLB masks are converted by the shared runtime loader.

The application bundles Three.js 0.163.0, three-mesh-bvh 0.7.4, and three-gpu-pathtracer 0.0.23 locally. `package-lock.json` and `scripts/build-vendor.mjs` reproduce the bundle; `dist/vendor/LICENSES.txt` retains the software notices. The pinned [three-gpu-pathtracer](https://github.com/gkjohnson/three-gpu-pathtracer) implementation is the rendering reference; newer upstream releases may use different APIs. No CDN is required to load the application.

The GPU renderer uses WebGL 2 with floating-point color buffers and defaults to three light bounces. Advanced rendering supports one to six bounces and a target of 8 to 512 samples. It progressively refines geometric area shadows and approximate indirect room reflections. Wall and floor reflectances are assumed, and a finite sample count can leave noise. The software fallback uses the same posed character triangles, material textures, normal maps, fractional hair coverage, and self-shadowing, but evaluates direct lighting only. It uses approximate rough highlights for flashes and diffuse response for windows and ceiling fill; transparent corneal layers are omitted. Hair coverage is sampled stochastically on the GPU and composited in bounded layers in software; transparent-ray steps are kept small enough to retain nearby skin. A guarded adapter for the pinned GPU shader changes alpha-surface continuation only, preserving its ordinary scattering offsets; it also compensates for the pinned version's teardown bug. Texture filtering reduces distant strand aliasing. The two rendering paths share exposure conventions, not an assertion of identical pixels. Only a failed detailed-character path invokes the separately labeled original mannequin preview.

Numerical tests cover exposure, source mappings, mesh intersections and pose changes. The key-height lesson was also exercised in Chromium 131 with WebGL 2, float color targets and the ANGLE Vulkan SwiftShader backend. This executes the production GPU shaders on a CPU. With the female model in Hair and face detail, a 256 × 320 CSS-pixel canvas, 75% resolution and three bounces, the same estimate was allowed to accumulate 8, 32, 64, 128 and 256 samples. The mean absolute RGB difference from the 256-sample image fell from 2.89 to 1.43, 1.16 and 0.54 display levels (0–255), respectively. The comparison shows the shadow-side eye and cheek from the same frames. Physical GPU drivers, full-size hardware performance and additional poses still need separate tests.

![Eye and cheek from the WebGL key-height lesson at 8, 32, 64 and 128 samples](docs/images/webgl-sample-refinement.webp)

## Camera and lighting model

The portrait uses a movable pinhole perspective camera; the studio plan uses an independent orthographic view. Orbiting the plan does not move the portrait camera. Camera position changes perspective, while focal length changes framing from that position. The sensor convention starts with 36 × 24 mm full frame, rotates it for portrait orientation, and crops centrally to the display aspect ratio: **24 × 30 mm for the 4:5 portrait**. Focal lengths are actual millimetres under that convention, not labels for a simulated lens product. See [PBRT: Projective Camera Models](https://www.pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models) and [Nikon: Understanding Focal Length](https://www.nikonusa.com/learn-and-explore/c/products-and-innovation/understanding-focal-length).

Up to four windows act as uniform, inward-facing diffuse rectangles. Their EV controls relative emitted radiance. In the software renderer, unoccluded diffuse irradiance per unit radiance uses the horizon-clipped spherical polygon integral in `dist/daylight-math.js`, following [Arvo, *Analytic Methods for Simulated Light Transport*](https://www.cs.cornell.edu/courses/cs667/2005sp/readings/ArvoThesis.pdf), section 3.1.1, equations 3.1–3.3. The GPU renderer represents the windows as area lights. At fixed radiance, enlarging a visible opening can increase its contribution. Window strength and preview brightness are not calibrated daylight measurements. The visible exterior is a rendering approximation, not a simulated sky. [PBRT: Area Lights](https://www.pbr-book.org/4ed/Light_Sources/Area_Lights) describes the diffuse-emitter convention.

In the final software render, Draft, Balanced and High light quality start with 3, 8 and 16 samples per softbox. For Balanced and High, a variation greater than 0.05 in transmitted light across the initial visibility probes triggers a second, rotated set of 16 or 32 samples for that softbox at that surface point. The renderer averages all samples with equal weight. It can miss a narrow occluder that all initial probes pass. Draft and the first two preview passes use fixed sampling. Window and ceiling visibility retain a fixed square grid of 4, 9 or 16 positions at the final quality settings. Shadow boundaries and rough specular highlights remain approximations. Room walls block outside flashes except through enabled window apertures. The GPU path additionally permits light to reflect from room surfaces. Softbox size changes the emitting extent while retaining normalized relative output at the same EV; it does not predict modifier transmission. GPU spotlight positions compensate for the pinned renderer's virtual cone apex so the emitting disk stays at the position shown in the studio plan. Windows use one area source each, without a second emissive mesh adding energy. [PBRT: Sampling Light Sources](https://www.pbr-book.org/3ed-2018/Light_Transport_I_Surface_Reflection/Sampling_Light_Sources) provides the sampling context; this app is not a PBRT implementation.

Colored contributions combine in linear light before Reinhard tone mapping and sRGB encoding. The preview cannot establish sensor clipping or exact flash ratios. At normal sync, shutter duration changes continuous window and ambient exposure; aperture and ISO change both continuous light and flash. Room ambient fill is modeled as a broad ceiling source, rather than a claim about measured room illumination. This assumes a short flash pulse fully captured by the exposure, with fixed manual output. HSS needs a different model.

The app does **not** simulate direct sun, sky/weather variation, real window glass transmission, spectral gel response, calibrated skin or hair optics, depth of field, lens distortion, motion blur, or measured flash/modifier output. The GPU path's limited room reflections are approximate; the software path omits indirect bounce. Poses, anatomy, clothing, and materials remain study approximations. Numerical checks validate implemented relationships and bounds; they do not replace measurements of an actual portrait setup.

## Software shadow refinement study

The neutral female model was lit by one 80 cm softbox from camera left, with windows and ambient light off. The same posed mesh, camera, materials and pixel coordinates were used throughout. The final image measured 384 × 480 pixels. The crops below show the underside of the chin, neck and shoulder. The wide steps from the eight fixed samples become finer when more rays resolve the shadow edge. A small difference remains near the collar.

![Three matched crops of the chin and neck showing fixed 8, selective 8 to 24 and fixed 64 softbox samples.](docs/images/software-softbox-refinement.webp)

| Prepared-mesh CPU render | Time | Crop mean absolute RGB error | Crop root mean square RGB error |
| --- | ---: | ---: | ---: |
| Fixed 8 samples | 3.54 s | 0.896 | 2.182 |
| Selective 8 to 24 samples | 4.78 s | 0.594 | 1.356 |
| Fixed 64 samples (reference) | 24.36 s | 0 | 0 |

Errors use the 0–255 display values across all channels of the 296 × 144 crop at (59, 336). The paths produced byte-identical 77 × 96 first previews using two samples. Three warmed shading runs gave median first-preview times of 63 ms before and 64 ms after the change. The single-process final-pass times above exclude asset loading, mesh preparation, browser scheduling and display. A fresh process running the script below took 170 ms to shade its first preview after mesh preparation. Device and scene complexity affect these timings.

Run `node scripts/benchmark-softbox.mjs` to reproduce the study with Node and Python/Pillow. An optional output directory saves all four images as PPM files. The fixed 64-sample image is a numerical comparison within the software renderer.

## Dotted strands in a software portrait

These original crops show the **Soft loop** setup, **Over the shoulder** pose and chestnut hair on the male model. At 384 × 480, two thin shadows across the hair fell between pixel centres. A single camera ray per pixel drew a row of dark dots. Casting 64 rays toward the light barely changed those dots. Sampling four positions within each affected camera pixel gave the ribbons a more continuous appearance.

![The same scalp crop with one camera ray per pixel, four rays at selected hair pixels, and sixteen rays throughout the comparison crop.](docs/images/software-hair-camera-sampling.png)

The comparison uses the same mesh, exposure, lighting and frame coordinates. The crop starts at (170, 67) and measures 52 × 63 pixels. The selective test samples a hair pixel again if the two neighbouring pixels along either image axis are both at least 16 display-luminance levels brighter. At the 47 originally identified dark pixels, mean absolute channel error against the sixteen-ray reference fell from 15.84 to 2.68 on a 0–255 scale. The algorithm averages light in linear RGB before converting the result for display. Fine strands and silhouettes can still look stepped, and this test describes direct-light software rendering.

## Isolated dark points beside a brow or hairline

These original PNG exports show the two rigged studio models under the same mirrored softboxes in the cheek-balance lesson. The left column locates each crop. Compare the single dark point beside the female eyebrow and the point on the male temple. The corrected photographs retain the eyebrow and neighboring skin texture.

![The lab portraits and magnified crops of the female eyebrow and male temple, before and after preserving the skin immediately beneath a transparent hair surface.](docs/images/skin-behind-transparent-hair.png)

In the direct-light software renderer, a nearly transparent hair surface sometimes sat closer to the skin than the distance the ray advanced to look beyond it. The original sample then shaded the inside of the head. Preserving the next surface changed the marked female pixel from RGB 61/53/47 to 175/154/138 and the male pixel from 24/21/18 to 180/155/135. Both captures used Balanced. The labels give the resolution setting for each export; the crop enlargements use nearest-neighbor sampling. This case differs from the repeated undersampled shadows on the hair above. Progressive WebGL grain has its own sample control.

## A dark hook near the temple at one light bounce

These views show the masculine model, with chestnut hair, from a camera angle of −32°. The key is a fixed 65 cm softbox. The earlier WebGL image has a dark hook on the lit temple in front of the ear. It persists at 32 samples. The two WebGL crops use one light bounce and 32 samples in the same software-emulated WebGL 2 renderer. The direct software view provides a second look at the hairline.

![Location of the lit temple and matched close-ups before and after the WebGL hair-shadow correction, alongside the direct software view](docs/images/hair-card-shadow-temple.png)

The textured surfaces used for hair have openings between strands. In the earlier WebGL path, a shadow ray could pass through one of those openings from behind and still run out of steps before reaching the softbox. The corrected path checks for the light or the next surface. A solid strand still casts a shadow. In a separate render of a matte surface, a fully clear card passed the light from either side, a half-covered card passed about half the light, and a second, opaque card behind the clear one blocked it. These checks used Chromium with ANGLE/SwiftShader.

## Classic portrait patterns · December 3, 2026

Reviewed the written instructions in [Neil van Niekerk’s butterfly and loop comparison](https://neilvn.com/tangents/portrait-lighting-patterns-loop-lighting-butterfly-lighting/), [Dawn M. Wayand’s three lighting styles](https://www.adorama.com/alc/3-essential-lighting-styles-better-portraiture/) and [Profoto’s Rembrandt exercise with Hannah Couzens](https://www.profoto.com/us/en/still-photography/tips-tricks/how-to-create-rembrandt-light). The references inform lessons 3, 15, 25, 52 and 53. No embedded video was assessed. The stand positions, exercises and pictures are workshop examples. A different face, turn or apparent source size can change where the shadows meet.

Lesson 21 retains the Kirk Tuck reading on falloff, printed pp. 33–35. The one-sitter adaptation changes the lamp distance along the beam at face height. This isolates direct illumination at the target. Moving a person through a real room can also change background distance, returned light and perspective. The example stop losses use twice the base-two logarithm of the far to near distance ratio for a point source.
