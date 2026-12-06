# Character asset provenance

The two characters in `dist/assets/characters/portrait-male.glb` and
`portrait-female.glb` are original configurations of the genuine MakeHuman
human base mesh, modeling targets, GameEngine skeleton, and core system assets.
They are **CC0-1.0** assets, suitable for redistribution with this public project.
No Renderpeople mesh, texture, photograph, or restricted commercial download is
included. These are modeled characters, not photogrammetric scans of people.

## Sources and licenses

- [MPFB source and bundled assets](https://github.com/makehumancommunity/mpfb2),
  pinned revision `d9648f3257a0b9712281d466245f30d656250154`.
- [MPFB's license statement](https://github.com/makehumancommunity/mpfb2/blob/d9648f3257a0b9712281d466245f30d656250154/LICENSE.md)
  explicitly separates GPLv3 program code from CC0 base meshes, targets, textures,
  clothes, rigs, poses, expressions, mesh information, and generated output.
- [Official MakeHuman system assets pack](https://static.makehumancommunity.org/asset_packs/makehuman_system_assets.html),
  downloaded from
  `https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip`.
  Its `packs/makehuman_system_assets.json` identifies the selected assets as CC0.
  Individual MHCLO/MHMAT headers also explicitly record their September 2020
  CC0 release. Named copyright holders at that release are Data Collection AB,
  Joel Palmius, and Jonas Hauquier; MakeHuman credits the wider MakeHuman team.
- The complete upstream asset license is included as
  [`dist/assets/characters/CC0-1.0.txt`](dist/assets/characters/CC0-1.0.txt).

The script uses MPFB as a build dependency; MPFB code is not shipped in the
browser bundle. The CC0 status of character output does not change MPFB's GPLv3
source-code license. Project-authored pose, material, and mesh configuration
modifications in the resulting character files are also dedicated under CC0.

## Selected core assets

| Component | Male character | Female character |
| --- | --- | --- |
| Anatomy | `hm08` base mesh and macro targets | `hm08` base mesh and macro targets |
| Rig | `game_engine`, 53 bones | `game_engine`, 53 bones |
| Skin | `young_caucasian_male2` | `young_caucasian_female` |
| Eyes | `high-poly`, brown eye material | `high-poly`, brown eye material |
| Brows / lashes | `eyebrow001` / `eyelashes01` | `eyebrow001` / `eyelashes01` |
| Hair | `short04` | `ponytail01` (long ponytail) |
| Clothing | `male_casualsuit06` | `female_casualsuit01` |
| Shoes | `shoes04` | `shoes04` |
| Mouth interior | `teeth_base`, `tongue01` | `teeth_base`, `tongue01` |

Core clothes retain their modeled seams and normal maps. Plain matte shirt and
trouser materials replace the branded diffuse maps. The bodies are configured
as adults. The male has short hair; the female has a long ponytail that keeps the
forehead, eyes, cheeks, and jaw visible for portrait lighting studies. Both actual
body meshes receive one Catmull-Clark subdivision level before export, refining
the face and neck surface. The female hair also receives one subdivision level.

The female character has fuller bust and hips with a more defined waist, using
MakeHuman's actual modeling controls. Clothes and hair are refitted to the changed
body before rigging/export. Exact settings are recorded in `macroConfiguration`
and `modelingTargets` in the female sidecar and manifest:

| Control | Earlier female | Current female |
| --- | ---: | ---: |
| Weight macro | 0.48 | 0.58 |
| Muscle macro | 0.45 | 0.42 |
| Cup-size macro | 0.50 | 0.72 |
| Firmness macro | 0.50 | 0.60 |
| Hip horizontal increase target | 0 | 0.25 |
| Waist circumference decrease target | 0 | 0.18 |
| Buttock volume increase target | 0 | 0.15 |

These are normalized MakeHuman control values, not body measurements. Adult age,
height, face configuration and the male body configuration remain unchanged.

## Rebuild

Tested with Blender 4.3.2, MPFB 2.0.18 at the pinned revision, and Python 3 with
Pillow available to the `python3` executable on PATH. Run from the repository:

```sh
blender -b -t 4 --python scripts/build-characters.py -- \
  --cache /tmp/portrait-characters \
  --output dist/assets/characters \
  --preview
```

The script downloads the two official archives, creates each actual MPFB human,
fits its CC0 clothes and facial assets, bakes helper masks and subdivision,
sets a relaxed bind pose, adds seven named static pose clips, and exports GLB.
It then compresses embedded texture images with Pillow while preserving mesh
accessors, skin weights, skeleton, and animations. `--only male` or
`--only female` rebuilds one character. Preview renders and editable intermediate
Blender files remain in the chosen cache directory, outside the repository.

Archive SHA-256 values used for these builds:

- MPFB: `a40865ba247e1a1887df44c7f9f1dfa33c511275581997292d480a71d9144822`
- System assets: `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`

## Runtime contract and limitations

GLBs use meters, +Y up, +Z forward, and soles at Y=0. The empty
`portrait_face_anchor` marks the neutral eye center. Each JSON sidecar and
`metadata.json` records native height, face anchor, bone names, source components,
source revision, file size, and archive hashes. The app scales each character
uniformly to put this anchor at a standing height of 1.25 studio meters.

After normalization, the female shirt receives a local fit in `dist/character-model.js`.
The exported model omits the skin behind this panel. The fit adds up to 31 mm
of forward depth in studio coordinates before skinning and updates the surface
normals. The GLB and its MakeHuman control values stay unchanged.

The seven clips are `neutral`, `three-quarter`, `chin-down`, `hand-hip`,
`arms-crossed`, `head-tilt`, and `hand-chin`. They are static posing references,
not animated human motion or a cloth simulation. For Hand on hip the app fits
the left arm and wrist to each rig so the fingers rest along the front of the
clothing. The source clip provides the torso, head and opposite arm.
For Arms crossed, each rig has a fitted pair of upper arms, forearms and wrists.
The female rig also rolls both shoulders forward for this fold and adjusts
the right arm for Hand near collarbone. The source clips supply the finger curl.
Twelve additional runtime clips use those same CC0 rigs. Side profile and Over the shoulder rotate the body and
head. Hand near temple lifts the right arm while holding the head still. Slight
chin lift rotates the neck and head while keeping the shoulders fixed. Three-quarter,
face turned back keeps the original three-quarter body and turns the face 33°
across the camera axis by rotating the neck and head. Lean slightly forward
tilts the torso from the hips while the head stays level and the feet remain planted.
The shoulder study rotates the right clavicle and preserves the hanging upper arm’s orientation.
Five seated poses use fitted leg and hand rotations and lower the rig 0.26 m. The forward lean, supported elbow and relaxed poses use additional spine and arm rotations. Seated shirt hems use pelvis weights in place of thigh weights.
The app builds the stool from cylinders and tapers each boot shaft under the
trousers. These poses require no additional model download. Skin is a portable textured
PBR approximation; it does not simulate measured skin subsurface transport.
Hair, eyebrows and eyelashes use texture coverage. Both rigs use their own opaque eye texture with fitted convex normals for reflections. Fine strands,
contact shadows, cloth deformation, and hand contact remain approximate.

## Homepage illustration

The featured portrait in `dist/assets/home/cinematic-portrait.webp` is a landscape crop rendered directly from the cinematic portrait setup in lesson 57. It uses the CC0 female character with light hair, the lesson’s three-quarter pose, 85 mm camera, neutral softbox and blue rim light. Rebuild it with `node scripts/render-home-cinematic.mjs` (Python and Pillow required).

Lesson 57 uses the same model, pose and lighting. Run `node scripts/render-workshops.mjs 57` for the vertical pair and `node scripts/render-home-cinematic.mjs --key-only` for the wide comparison without the rim light. Run `python scripts/render-share-card.py` with Playwright and Chromium to typeset the link preview and export the touch icon from the workshop’s SVG mark.

## Author photograph

`dist/assets/home/luca-pinello.jpeg` is the unmodified [headshot selected by Luca Pinello](https://ds.dfci.harvard.edu/wp-content/uploads/2026/09/luca.jpeg) for his workshop biography. The CC0 designation for the simulator characters does not apply to this photograph.

## Previous landing-page preview

`dist/assets/one-light-female.webp` is an original workshop render of the CC0 female character described above, with its long ponytail, chestnut hair material and straight-on pose. It uses the **Meet one light** detail camera and its single 65 cm softbox at camera left. Rebuild it with `node scripts/render-landing-portrait.mjs` (Python and Pillow required). The script renders at twice the output dimensions with the lab’s software renderer, then downsamples to a 640 × 520 WebP.

## Softbox and crown studies

The six `softbox-{female,male}-{60,65,80}.webp` crops use both CC0 workshop models. The three `crown-*.webp` details and the revised `hair-accent-on.webp` and `background-flash-on.webp` use the workshop’s female model. All are original software renders. Their generators are `scripts/render-softbox-crops.mjs` and `scripts/render-crown-study.mjs`. No publication photographs are included in these comparisons.

## Calculated wall-shadow diagrams

The two wall-edge diagrams in `dist/assets/lessons/` are original SVGs. Each plots the portion of an ideal 6 cm wide uniform source visible past a straight card across the same 24 cm wall strip. The book and Institute of Physics readings linked in the lesson supplied the context. The diagrams use no artwork from either publication.

The creative capstone’s `editorial-cover-centre.webp` and `editorial-cover-right.webp` use the same workshop portrait and original cover lettering. Build them with `scripts/render-capstone-study.mjs`.

## Five Fick reading studies

The original comparison images in `dist/assets/lessons/` accompany five assignments on John Fick’s *Lighting for Studio Photography DECODED*. The workshop created the diagrams from its own example geometry and the portraits from its clothed CC0 MakeHuman models. The publication’s photographs, diagrams and pages remain at the external reading source.

| Files in `dist/assets/lessons/` | Origin |
| --- | --- |
| `fick-umbrella-*.svg` | Workshop geometry for two head-to-canopy distances. |
| `fick-edge-*.webp` | Two direct-light software portraits with one parked snoot aimed at the wall or the hair. |
| `fick-cards-baseline.webp`, `fick-side-card.svg`, `fick-low-card.svg` | One software portrait with a side key, plus original front-view drawings of the two reflector placements for a physical test. |
| `fick-mono-*.webp` | A single software color render and two lossless monochrome conversions of its encoded RGB values. |
| `fick-hair-*.webp`, `fick-gel-hair-plan.svg` | Workshop portraits isolating the colored hair accents and an original overhead plan. |

## SN-04 wall spot and raised-hand studies

The workshop produced `sn04-near.webp`, `sn04-far.webp` and `sn04-matched.webp`
with `scripts/render-sn04-study.mjs` using the female CC0 character and the
direct-light software renderer. The spot is an illustrative beam model.
The corrected `hand-temple.webp` and `stationary-hand-{window,flash}.webp`
use the same character and the revised temple pose in
`scripts/render-lesson-studies.mjs`. No product photos or book images are used.

The face-light baseline in `high-key-face-only.webp` and the restrained edge
in `low-key-hair.webp` are original workshop renders made by
`scripts/render-lesson-studies.mjs` with the female CC0 MakeHuman character
and the direct-light software renderer. The labels describe the workshop
reference scenes. Neither asset uses a publisher's illustration or photograph.

## Direction, butterfly, split and movement comparisons

Nine original software portraits for lessons 3, 21, 52 and 53 use the rigged female character described above. Rebuild with `node scripts/render-lesson-studies.mjs direction-{0,30,60,90}.webp butterfly-high.webp falloff-mark-{120,180,240,300}.webp` in Bash. The four angles and upper key use identical face crops. The four distance frames use the full detail view. The catalogue path reuses the key, fill, hair and background portraits from lessons 27, 32 and 34. No external photographs or diagrams are included.


## Seated comparisons in lesson 10

Four original 400 × 500 renders show both CC0 figures seated square and turned on the same procedural stool. The comparison uses one face-aimed key at 1.39 m with a 0.99 m aim mark. Rebuild with `node scripts/render-lesson-studies.mjs seated-feminine.webp seated-turn-feminine.webp seated-masculine.webp seated-turn-masculine.webp`. No external photographs, textures or models were added.


### Seated variations and eye reflections

Six more 400 × 500 views compare the relaxed seat, forward lean and supported elbow on each rig. Two original eye crops show the upper key alone and lower fill added. All are workshop software renders using the same CC0 characters, lighting controls and textures. Rebuild in Bash with `node scripts/render-lesson-studies.mjs seated-{lean,elbow,relaxed}-{feminine,masculine}.webp catchlight-{upper,pair}.webp clamshell-{upper,lower-fill}.webp`.

### Professional portrait assignments

The 24 opening 400 × 500 WebP illustrations in lessons 54–65 are original renders of the two clothed CC0 characters described above. Each workshop ID has a `-reference.webp` and a `-test.webp` in `dist/assets/lessons/`. Run `node scripts/render-workshops.mjs` with Python and Pillow installed. The dramatic portrait pair uses the same grayscale conversion on both frames. The profile lesson applies a circular crop in the page and keeps both original rectangles. The texture adjustments and procedural surface relief run locally and require no additional source assets.

The matching directory example in lesson 54 uses the original first portrait and an additional `corporate-headshot-second.webp` rendered from the same camera and light settings with the other CC0 character. Rebuild the three frames with `node scripts/render-workshops.mjs 54`.

### Visual questions

The ten additional quiz frames for lessons 15, 27, 29, 31, 35 and 47 use the CC0 male character and the workshop’s own simulation. Rebuild them in Bash with `node scripts/render-lesson-studies.mjs practice-{turned,fill-1,fill-2,fill-3,cross-shadow,lower-fill,pool-grid,pool-snoot,crown-on,crown-off}.webp`.
