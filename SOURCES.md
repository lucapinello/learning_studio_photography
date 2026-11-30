# Sources and technical scope

Equipment and catalogue checks: **2026-11-29**. Renderer scope updated for **v0.3 on 2026-11-30**. The equipment data is in `dist/equipment.js`; individual reading entries retain their own review state and date.

## Manufacturer sources

- [Godox AD300Pro II](https://godox.com/product-e/AD300ProII.html): output, recycle range, manual adjustment, modeling lamp, wireless modes and mount.
- [Godox V100](https://www.godox.com/product-b/Flash/V100.html): manual-mode maximum, zoom, recycling, manual range, modeling lamp, native Godox X and accessory compatibility.
- [Nikon SB-5000 specifications](https://www.nikonusa.com/p/sb-5000-af-speedlight/4815/overview): coverage, battery-qualified recycling and native wireless systems.
- [Nikon SB-5000 reference manual](https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf): C-5–C-7 for local manual settings; E-31 for Auto FP; H-25–H-27 for guide numbers. Printed section page numbers differ from PDF page numbers.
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
- Preset geometry and settings are instructional starting points. The studio plan shows geometry; the portrait preview approximates direct lighting without predicting calibrated exposure. Source letters identify equipment slots, not verified radio groups. Modifier assignments are flexible and do not depend on a blanket Nikon-versus-Sigma output ranking.

No private email, receipt, account or address data is included.

## Reading-map scope

The deduplicated catalogue in `dist/resources.js` contains **132 entries**: 119 web resources and 13 book pointers. These counts are derived from the current data, not a claim to have reviewed every linked page or video.

| Review state | Entries | Meaning |
| --- | ---: | --- |
| Written article reviewed | 91 | Accessible article or written video companion inspected |
| Index verified | 16 | Public video listing or introduction checked; video not claimed as watched |
| Course reference · review pending | 12 | Linked by a lesson, without expanded-catalogue review |
| Book reading pointer | 13 | Selected printed-page assignment with an original practice prompt |

“Current kit” refers to the original four-flash example; “Adaptable” identifies a transferable principle, and “Extra equipment” identifies additional requirements. Each resource links to lessons and a practical comparison. The coverage objects record indexes, exclusions, and review limits.

### Nikon

`dist/reading.js` and `dist/nikon-extra-reading.js` contain 34 curated resources: 33 written reviews and one indexed video. The combined catalogue adds one pending Nikon course reference. All twelve entries in [David Tejada’s workshop collection](https://www.nikonusa.com/learn-and-explore/l/flash-technique-lessons-with-david-tejada) are represented, alongside both Joe McNally color-control parts and selected Nikon USA, Nikon School UK, and Nikon UK lessons. This is a focused portrait-and-flash survey, not an exhaustive Nikon archive. Older menus and wireless examples are historical demonstrations; current camera and trigger instructions govern operation.

### Godox and other educators

`dist/godox-reading.js` records all **43 visible Academy listings** and **48 Photography Solutions listings** across their checked indexes. The course selects **53 distinct resources**, including 28 Academy selections: 39 written companions reviewed and 14 indexed videos. [Photography Lighting Academy](https://www.godox.com/lighting-academy-photography/) and [Photography Solutions](https://www.godox.com/solutions-photography/) define that coverage; it does not extend to all Godox pages, channels, languages, or historical archives. Excluded listings have recorded reasons. `officialgodox.com` was inaccessible.

`dist/educator-reading.js` adds 20 selected resources across 11 publishers and photographers: 19 written reviews and one indexed video. Additional lesson references remain explicitly pending where no expanded-map review was recorded. Source photographs, diagrams, article text, and videos remain with their publishers.


## Posing and book-based studies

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

## Camera and direct-light model

The portrait uses a movable pinhole perspective camera; the studio plan uses an independent orthographic view. Orbiting the plan does not move the portrait camera. Camera position changes perspective, while focal length changes framing from that position. The sensor convention starts with 36 × 24 mm full frame, rotates it for portrait orientation, and crops centrally to the display aspect ratio: **24 × 30 mm for the 4:5 portrait**. Focal lengths are actual millimetres under that convention, not labels for a simulated lens product. See [PBRT: Projective Camera Models](https://www.pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models) and [Nikon: Understanding Focal Length](https://www.nikonusa.com/learn-and-explore/c/products-and-innovation/understanding-focal-length).

Up to four windows act as uniform, inward-facing diffuse rectangles. Their EV controls relative emitted radiance. Unoccluded diffuse irradiance per unit radiance uses the horizon-clipped spherical polygon integral in `dist/daylight-math.js`, following [Arvo, *Analytic Methods for Simulated Light Transport*](https://www.cs.cornell.edu/courses/cs667/2005sp/readings/ArvoThesis.pdf), section 3.1.1, equations 3.1–3.3. At fixed radiance, enlarging a visible opening can increase its contribution. Surfaces and visible windows share an arbitrary scene exposure scale; neither window strength nor preview brightness is a calibrated daylight measurement. [PBRT: Area Lights](https://www.pbr-book.org/4ed/Light_Sources/Area_Lights) describes the diffuse-emitter convention.

The renderer approximates window visibility with nine weighted samples and softboxes with twelve equal-area samples. Shadow boundaries and rough, capped specular highlights remain approximations. Room walls block outside flashes except through enabled window apertures; this is direct-light occlusion, not indirect wall reflection. Softbox size retains normalized total relative output at the same EV and does not predict modifier transmission. [PBRT: Sampling Light Sources](https://www.pbr-book.org/3ed-2018/Light_Transport_I_Surface_Reflection/Sampling_Light_Sources) provides the sampling context; this app is not a PBRT implementation.

Colored contributions combine in linear light before Reinhard tone mapping and sRGB encoding. The preview cannot establish sensor clipping or exact flash ratios. At normal sync, shutter duration changes continuous window and ambient exposure; aperture and ISO change both continuous light and flash. This assumes a short flash pulse fully captured by the exposure, with fixed manual output. HSS needs a different model.

The app does **not** simulate global illumination or room bounce, direct sun, sky/weather variation, real glass transmission, spectral gel response, calibrated skin or hair optics, depth of field, lens distortion, motion blur, or measured flash/modifier output. Poses, anatomy, clothing, and materials remain stylized. Numerical checks validate implemented relationships and bounds; they do not replace measurements of an actual portrait setup.
