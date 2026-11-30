# Sources and technical scope

Checked: **2026-11-29**. The equipment data is in `dist/equipment.js`.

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
- Preset geometry and settings are instructional starting points. The diagrams do not perform photometric rendering. Source letters identify equipment, not verified radio groups. Modifier assignments are flexible and do not depend on a blanket Nikon-versus-Sigma output ranking.

No private email, receipt, account or address data is included.

## Nikon tutorial reading collection

The twelve selected Nikon articles in `dist/reading.js` were reviewed on November 29, 2026. Each has an original short takeaway, a related course lesson, and an equipment-fit label. “Current kit” means the central technique can be explored with the listed equipment; “Adaptable” means the example should be translated to the available modifiers; “Extra equipment” identifies a specific illustrated arrangement that needs something additional.

[Flash Technique Lessons with David Tejada](https://www.nikonusa.com/learn-and-explore/l/flash-technique-lessons-with-david-tejada) collects twelve portrait workshop studies with finished images and setup photographs. The reading room selects relevant entries and adds Joe McNally’s two color-control tutorials, Ami Vitale’s location-lighting approach, Kevin Kubota’s HSS discussion, and Tom Bol’s flash-duration example.

Video-article summaries are based on the accompanying Nikon page text, not a claim to have watched the embedded videos. Older camera menus and wireless examples are treated as historical demonstrations; use the current camera and trigger documentation for operation. Nikon’s photographs, diagrams, and videos remain on Nikon’s website and are not reproduced in this repository.


## Posing and book-based studies

The original posing exercises draw on [Laura Tillinghast for Canon](https://www.usa.canon.com/learning/training-articles/training-articles-list/posing-tips-for-successful-portraits), [Gary Small for Nikon](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/take-better-portraits), and [Lindsay Adler for Profoto](https://www.profoto.com/us/en/still-photography/tips-tricks/lighting-artistic-portraits-Profoto-D2/ImportedBlogPage). The course describes comfort, contour, negative space and shadows rather than prescribing an ideal body shape. The five geometric mannequin presets are our simplified studies, not reconstructions of the sources’ photographs.

Christopher Grey’s *Studio Lighting Techniques for Photography*, from the [user-supplied book link](https://www.greensville.net/brian/photography/studiolighting.pdf), informed three short, original experiments: feathering across two neutral targets (printed pp. 65–68), checking accent spill as pose changes (50–55), and moving a background pool behind different sides of the face (39–45). Further relevant sections are the full hair-light chapter (50–56), shape (97–100), and posing iteration (112–116). The book’s fixed recovery thresholds and RAW-discarding advice are not adopted. No pages, photographs, or long passages are bundled.

Custom equipment descriptions are user-entered notes, not verified manufacturer specifications. They never calibrate output or imply accessory/trigger compatibility. The original equipment comparison remains separate from the editable inventory.
