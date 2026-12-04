# Evidence screenshots

The 259 screenshots that the reviewers' findings and reports cite, as WebP copies (8.6 MB in total). They were taken on the live site and on a local copy of version 0.7.50 during the review of 4 December 2026.

- Each finding in [`../all-findings.json`](../all-findings.json) lists its screenshots in the `screenshots` field, with paths relative to the review folder.
- Reports name a screenshot as `shots/<name>.png`. The copy here is `<reviewer>/<name>.webp`.
- Images are scaled to at most 1280 px wide and 5000 px tall, so very long page captures are overviews, not pixel references.
- Four screenshots that belong to the security finding BUG-02 are left out on purpose.
- In `intermediate/M-pdf-high-key.webp` one printed link address is covered with a grey bar (see EXA-19).

This folder is evidence for reading the review. It does not need to be merged into `main`.

| Folder | Images |
|---|---|
| [`code-architecture/`](code-architecture/) | 8 |
| [`code-correctness/`](code-correctness/) | 7 |
| [`expert-creative/`](expert-creative/) | 7 |
| [`expert-foundations/`](expert-foundations/) | 27 |
| [`expert-multilight/`](expert-multilight/) | 18 |
| [`intermediate/`](intermediate/) | 30 |
| [`novice/`](novice/) | 56 |
| [`ui-lab/`](ui-lab/) | 42 |
| [`ui-visual/`](ui-visual/) | 64 |
