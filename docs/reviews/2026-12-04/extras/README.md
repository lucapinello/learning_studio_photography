# Prototypes from the review

Three small, dependency-free scripts written by the software architect reviewer. They are offered as starting points and are not wired into the project. Nothing here runs in CI.

| File | What it does | Finding |
|---|---|---|
| `boot-smoke.proto.test.mjs` | Imports the real `app.js` under `node:test` with a small DOM stub and renders every route. Fails on a missing export, a throw while a module loads, or a throw while any page renders. | ARCH-01 |
| `import-graph.proto.test.mjs` | Guards the hand-maintained `?v=` scheme: every import points at a file that exists, every module is imported under one URL, and a module that imports a newer URL has itself been restamped. | ARCH-03 |
| `stamp-site.proto.mjs` | Copies a servable folder and stamps one release id on every relative module and stylesheet URL, so source files never carry a hand-written `?v=`. | ARCH-04 |

Run the two tests from the repository root:

```bash
node --test docs/reviews/2026-12-04/extras/*.test.mjs
```

Results at review time: on 0.7.51 all four tests pass. On 0.7.50 the last test of the import graph guard fails, which is finding ARCH-03 (one import kept an old stamp after its file changed).

To adopt them, move the two test files into `tests/`; they find `dist/` from either place.
