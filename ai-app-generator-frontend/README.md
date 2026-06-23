# Schema Runtime — Track A, Frontend Engineer

A metadata-driven frontend runtime: it takes a JSON config and renders forms,
tables, and dashboards from it at runtime, with no per-app code written by
hand. The brief's hard requirement — "the frontend should never crash because
of invalid configuration" — is the design constraint everything else follows
from.

Open `/` and you get a workbench: pick a sample config (or paste your own) on
the left, see it render live on the right, and read a diagnostics panel below
that reports exactly how every missing field, invalid value, unknown
component, and inconsistent schema reference was handled.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm run start   # production build
npm run typecheck                # tsc --noEmit
```

No backend, database, or environment variables required — table/chart/stat
data comes from an in-memory mock dataset (`lib/data/mockData.ts`) behind a
single async function (`lib/data/fetchDataSource.ts`), which is the seam
where a real API call would go.

## Architecture

```
RawNode (untrusted JSON)
        │
        ▼
lib/schema/validate.ts   — sanitize: every prop checked or defaulted,
        │                  unknown types converted to __unsupported__,
        │                  never throws, never returns undefined
        ▼
SanitizedNode (trusted)
        │
        ▼
components/renderer/SchemaRenderer.tsx  — one switch, node.type → component,
        │                                  each case wrapped in an error boundary
        ▼
components/blocks/* + components/fields/*   — pure presentation, assume
                                               well-typed props
```

**Two independent safety nets, on purpose.** `validate.ts` handles bad *data*
(the config itself is malformed). `NodeErrorBoundary` handles bad *code paths*
that validation couldn't have predicted (a block component bug, a runtime
data-shape surprise). A config-time sanitizer alone isn't enough — it can't
catch every way a component might still throw — so each node is also wrapped
in its own React error boundary. If one node's render throws, only that
node's subtree shows a red "render failed" box; the rest of the page is
unaffected. I treated these as separate concerns instead of trying to make
one mechanism do both, because they fail at different times (build of the
tree vs. render of a node) and conflating them would have made the sanitizer
responsible for catching React-level exceptions it has no visibility into.

**Registry-driven, not type-driven.** `lib/schema/registry.ts` is the single
source of truth for what each node type requires and defaults to.
`validate.ts` and `SchemaRenderer.tsx` both read from it. Adding a new
component type (e.g. `field.radio`) means: one entry in the registry, one
case in the renderer's switch, one component file. Nothing else in the engine
needs to know it exists. I considered a fully generic prop-schema system
(JSON Schema per node type, runtime-validated) but for ~15 node types that
added a layer of indirection without a corresponding gain in flexibility —
the registry's plain TypeScript objects are easier to read during review and
easier to extend under time pressure, which is the actual environment this
was built for.

**Sanitize once, render with trust.** Components never see raw JSON. Every
prop a block or field reads has already been type-checked, coerced, or
defaulted by `validate.ts`. This is the load-bearing tradeoff: it means
`TableBlock` can write `columns.map(...)` without a single `typeof` guard,
because `columns` is guaranteed to be an array of `{key, label, type}` by the
time it gets there. The cost is that `validate.ts` is the most complex file
in the codebase — that complexity is concentrated in one place deliberately,
rather than smeared across every component as defensive `??` chains.

**State management.** A single flat Zustand store
(`lib/store/useConfigStore.ts`) holds form field values keyed by field
*name* (not node id) and per-field errors. Forms are generated from config at
render time, so there's no stable place to anchor per-instance component
state across a config reload — a global store keyed by the field's own name
is what the metadata-driven model actually has to work with. `FormBlock`
doesn't render inputs itself; it walks its own sanitized subtree to discover
which `field.*` nodes belong to it (so a field nested inside a `layout.grid`
inside the form still counts), validates required ones against the store on
submit, and logs the result — there's no backend, so submissions are kept
in-memory and shown in the workbench as proof the wiring is real.

**Data-driven blocks (table, chart.bar, card.stat) model all four states
explicitly**: loading (skeletons that preserve layout shape, no spinner
jump), error (a dataSource that doesn't resolve), empty (resolves to zero
rows), and populated. Latency and failure are real, not simulated for show —
`fetchDataSource.ts` adds 350–900ms and rejects on an unknown key, so the
loading and error states you see are the actual states those components are
in, not a CSS class toggled for a screenshot.

## Handling broken configs (`public/configs/broken.json`)

This file is deliberately full of problems, one per node, to exercise every
category the brief lists:

| Problem | Handling |
|---|---|
| Array entry that isn't an object | Replaced with a placeholder node, logged as an error diagnostic |
| Node missing `type` | Rendered as `__unsupported__` fallback |
| Unrecognized `type` (`widget.carousel`) | Rendered as a labeled fallback box, not thrown |
| Invalid `columns` value (`"five"`) on a grid | Clamped to a safe default, logged as info |
| `props` that isn't an object | Ignored, defaults applied |
| Missing required props (`name`, `label`, `title`, `xKey`...) | Defaulted, logged as warnings |
| Malformed `select` options (numbers, missing `value`) | Filtered out individually, valid ones kept |
| Table column referencing a field absent from the row data | Renders an em dash per cell, not a crash |
| `dataSource` pointing at a dataset that doesn't exist | Caught by the table/chart/stat's own error state |
| `children` that isn't an array | Ignored, logged |
| Children passed to a node type that doesn't allow them | Dropped, logged as info |

Load the "Broken config" sample in the workbench to see all eleven handled
live, with the exact diagnostic each one produced.

## What I'd do differently with more time

- Replace the hand-rolled SVG/div bar chart with a real charting library
  (recharts) once dataset sizes stop being trivial — the component's prop
  contract (`title` / `dataSource` / `xKey` / `yKey`) was written so that
  swap wouldn't touch anything outside `BarChart.tsx`.
- The registry's `requiredProps` check is structural (present / non-empty),
  not semantic (e.g. it doesn't verify a `dataSource` string actually
  resolves to something) — that's intentional, since resolution is an async
  runtime concern, not a config-shape concern, but a stricter mode that
  warns on unknown `dataSource` keys at sanitize time would be a reasonable
  addition.
- No persistence layer — submissions and field values reset on reload. The
  store is structured so swapping in `localStorage` or a real POST endpoint
  inside `recordSubmission` is a contained change.
