# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Pre-1.0:** breaking changes land in MINOR releases. Until 1.0 the minor
> number is not a compatibility promise — read the entry, not the version. Every
> breaking change below is paired with what a consumer actually has to DO, and
> in most cases the answer is "nothing".

## [Unreleased]

## [0.87.0] - 2027-01-01

### Fixed

- **A light app on a computer set to dark gets a light editor, in all three columns.** With `data-theme="light"` on
  the page the canvas was light, but the palette, the panel and the run feed followed the computer and were dark.
  The same goes for these parts used on their own, and for the viewer and the run controls. A `colorMode` in
  `canvasProps` now also holds for the whole editor, not only for the canvas.
  **What to do:** normally nothing. If you put `ff-canvas--light` around the editor to get this, you can take it out.

### Added

- Test-only routing and subflow coverage from the released fancy-conformance 0.72.0 fixtures: host-supplied workflow definitions and route choices, with controls that detect ignored inputs. Runtime code is unchanged.

### Changed

- Tests: use fancy-conformance 0.72.0 from npm and remove the temporary fixture checkout. No runtime change; nothing to do.
- Tests: the fancy-conformance pin moved from 0.70.0 to 0.71.0 (dev-only). No runtime change; nothing to do.
- Tests: the fancy-conformance pin moved from 0.69.0 to 0.70.0 (dev-only). No runtime change; nothing to do.
- **The last fixed colours in the editor's chrome read the kit's `--fancy-*` tokens.** `FlowViewer`'s status pills (the tint reads `--fancy-p-success-500`, `-info-500`, `-danger-500`, `-neutral-500` and `-accent-500`; the pending text reads `--fancy-p-accent-700` / `-400`) and the dark `--ff-warn` (`--fancy-p-warning-400`), each with today's colour as the fallback. The label on an unregistered node's header is now worked out from the header's themed colour, not from the default grey, so it stays readable when a theme changes `--fancy-p-neutral-500`. Node kind, category and connector accents and note colours stay fixed: they say what a node is. **What to do:** normally nothing. With no token set every colour is the same, and an `--ff-*` you set still wins. If your app already sets these tokens, look at `FlowViewer` and dark warnings once after upgrading. The pill tints use CSS `color-mix()` (Chrome 111, Safari 16.2, Firefox 113), as the minimap already does; an older browser shows a pill's text without its tint.

## [0.86.0] - 2026-12-26

### Changed

- Tests: the fancy-conformance pin moved from 0.64.0 to 0.69.0 (dev-only). No runtime change; nothing to do.
- **The `--ff-*` theme defaults read the kit-wide `--fancy-*` tokens.** 110 colour defaults in `styles.css` now resolve through react-fancy's semantic roles (`--ff-surface` reads `--fancy-surface` / `--fancy-surface-dark`, `--ff-fg-muted` reads `--fancy-text-muted`, `--ff-border` reads `--fancy-border`, ...) or a `--fancy-p-*` primitive (`--ff-accent` reads `--fancy-p-accent-600`), with today's hex as the fallback. A host theme on `:root` now reaches the editor, which it could not before, because each root declares its own `--ff-*`. **Nothing to do:** with no `--fancy-*` token set, every colour is unchanged, and overriding `--ff-*` on a root still wins.
- The fancy-conformance pin moved from 0.62.0 to 0.64.0 (dev-only, no runtime change).
- Use Vitest, jsdom and a local React createRoot/act test harness; remove testing-library development dependencies without changing assertions or test counts.

### Security

- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

- Patch the Vite development dependency tree for GHSA-p4f5-76q4-ffq7; dev-server only; the published package is unchanged.

### Fixed

- **Catalogue examples are ones the engine can evaluate.** Three were not: `tool_use` arguments, `transform`
  expression mode, and the raw condition on `branch`. They used object
  literals or operators, but `{{ }}` resolves one path and nothing else, so a
  copied example gave the node nothing and reported nothing. The examples are now
  plain paths, the descriptions say how to build an object (a `transform` in
  fields mode), and a test evaluates every example. Text only: evaluation is
  unchanged. **What to do:** if a workflow copied one of them, that field has been
  empty; build the object in a `transform` step and point the field at it.
- **`for_each` now says what a `results` entry looks like.** Each entry is
  that iteration's node outputs keyed by node id, so a lane node's field is
  `results.0.<node-id>.<field>`, and a failed item's entry is null (its error
  is in `failures`). The `results` output field had no description and the
  kind description did not say it. An authoring agent reads both (the panel's
  expression picker, fancy-flow-mcp-js's `describe_node_kind`); a lab builder
  wrote `{{ in.results.0.total }}` where the value was at
  `results.0.score-1.total`. Text only: the shape is unchanged, and matches
  the PHP, Python and Rust declarations. **What to do:** nothing.

## [0.85.1] - 2026-11-26

### Fixed

- **`llm_call` no longer defaults `temperature` to 0.7.** The field had
  `default: 0.7`, so `defaultConfigFor()` wrote it into every new node: the
  editor's palette, a headless authoring server (fancy-flow-mcp-js) and
  `importWorkflow()` for a node saved without a config. A host adapter then
  forwarded it to the provider, and current Anthropic models reject a request
  that sets `temperature`, so such a node failed on its first call. No sampling
  parameter (`temperature`, `top_p`, `top_k`) now has a default: none is set
  unless the author sets one, and the editor inserts none. An explicit value
  still passes through unchanged; whether a provider accepts it is the
  adapter's call. The field is still declared, so authors can set it.
  **What to do:** nothing, unless you relied on the implicit 0.7; then set
  `temperature: 0.7` on the node. Saved graphs are not rewritten: a stored 0.7
  from the old default cannot be told apart from a deliberate one, so it stays
  and is still sent. Remove it from nodes that run on a model that rejects it.
- **The `model` placeholder on `llm_call` and `llm_router` now suggests
  `claude-sonnet-5-5`.** It suggested `claude-sonnet-4-5`, which retires on
  2026-11-30. The `useVercelAiForLlmBranch` examples in the README and JSDoc
  moved too. A placeholder is only a hint and is never written into a node.
  **What to do:** nothing, unless a saved node names `claude-sonnet-4-5`; move
  it to a current model before that date.

## [0.85.0] - 2026-11-25

### Added

- **Mermaid import and export: `@particle-academy/fancy-flow/mermaid`** (CC-fancy-0060).
  `fromMermaid(source, { limits })` reads a Mermaid flowchart (`flowchart` /
  `graph`: directions, 14 node shapes, every link stroke and end, link labels,
  chains, `&`, nested subgraphs with their own `direction`, comments) into a
  laid-out graph and returns `{ graph, report }`. `toMermaid(graph)` writes it
  back in one canonical form, and `exportMermaid` adds a report of renamed ids
  and skipped edges. A new subpath, so nothing changes for anyone who does not
  import it; it is pure (no React) and stays out of `./engine` and
  `./connectors`, which a test checks against the built bundles. No third-party
  Mermaid code: the parser is hand-written, with no eval and no regular
  expression that can backtrack across the input.
  - **Imported nodes are display-only.** Every node is a `note`, which the
    engine walks past, so importing a diagram can never produce a workflow that
    runs. Map nodes to real kinds on purpose to make one.
  - **Labels are always text.** `<br>` is a line break; any other markup is kept
    as the literal characters and reported.
  - **Nothing is dropped silently.** Other diagram types (sequence, gantt,
    class, ...) return `graph: null` with an `unsupported-diagram` issue; styling,
    `click`, directives, front matter and unsupported syntax are each listed in
    `report.issues` with their line.
  - **Bounded.** `maxInputLength` 50,000, `maxNodes` 500, `maxEdges` 1,000,
    `maxLabelLength` 500, `maxSubgraphDepth` 16, all configurable. Over a size
    limit the import is refused rather than drawn cut down.
  - The supported subset is documented in `AGENTS.md` ("Mermaid").
- **`<MermaidDiagram source=... />`**, a read-only Mermaid diagram drawn by
  `FlowViewer`: Mermaid's shapes and links in light and dark from the `--ff-*`
  tokens, a canvas height that follows the container's width and the diagram's
  proportions, zoom and pan, a source toggle (controllable with `view` +
  `onViewChange`) and a copy button. Diagram types it cannot draw show their
  source with a "not supported yet" notice; a flowchart with statements left
  out is drawn with a notice listing them. A link that runs back against the
  flow (a cycle, such as `B -.->|no| A` after `A --> B`) steps around the nodes
  from their side, so it and its label stay visible instead of lying under the
  forward link. Every part carries a
  `data-mermaid-diagram-*` handle and every node `data-mermaid-node`.
  **`MermaidFence`** wraps it for react-fancy's `ContentRenderer`:
  `fences={{ mermaid: MermaidFence }}`.
- **`FlowViewer` gains `nodeTypes`, `colorMode` and `fitOnResize`.** All
  optional; without them it behaves exactly as before. `nodeTypes` merges over
  the registry's renderers, and `fitOnResize` refits the graph when the viewer's
  box changes size or the graph changes.

### Fixed

- **`for_each` now forwards every event its item lane emits** (parity with
  fancy-flow-php #25). Each iteration ran its lane with a no-op event sink, so a
  status, message or log from a node inside the loop never reached the host's
  `onEvent`: the PHP twin reported five per-item events for five items and this
  engine reported none. Node-scoped events now arrive re-addressed as
  `<for_each id>/<index>/<node id>` (the id escaped as in run identities), the
  same rule as PHP's `RunEvent::forParent`, exported here as `forParent`. A
  lane's own `run-start` / `run-end` / `run-error` are not forwarded. Nothing to
  do, unless your `onEvent` assumed every `nodeId` is a top-level node: ids with
  a `/` now come from inside a loop.

- **`autoLayout` (`./layout`) threw on a node id that is an object key.** dagre
  stores nodes in plain objects keyed by id, so a node called `__proto__` threw
  "Cannot create property ... on number 'NaN'", and `constructor` / `toString`
  collided with inherited keys. It now hands dagre index keys and maps positions
  back by id. Nothing to do.

### Security

- **`toMermaid` / `exportMermaid` no longer use a polynomial regular expression on node ids.** The edge-dash trim in the id sanitiser was `/^-+|-+$/`, flagged by code scanning (alert 4, js/polynomial-redos); node ids come from the caller's graph. It is now a linear scan with the same output. The Mermaid subpath is new in this release, so no published version carried it.

### Changed

- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.
- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` added: the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. `CONTRIBUTING.md` added for the contributor notes, with `CLAUDE.md` as a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224
- Conformance fixtures 0.62.0: the `flow/graph-runs` routing-refusal and raw branch-condition rows are now pinned at fancy-conformance 0.62.0 (was 0.33.0), with the lockfile. Test-only; no runtime change, nothing to do.

## [0.84.0] - 2026-11-02

### Added

- **Override tokens for labels on a colour: `--ff-cancel-fg`, `--ff-kind-fg` and
  `--ff-accent-fg`,** matching `--ff-run-fg`. They always win, in every mode and state.
  Consumer action: none unless you want them.
- **`--ff-danger-text` sets danger as text,** separately from `--ff-danger`, which stays
  the fill and border colour so Cancel keeps its background. Light `#b91c1c`, dark
  `#ef4444`. Consumer action: if you set `--ff-danger` on `.ff-editor`, `.ff-panel` or
  another root, set `--ff-danger-text` there too, or that root's danger text stays the
  default red. On a wrapper around a standalone field, `--ff-danger` still paints it.

### Changed

- **Labels on node headers and buttons can now be dark, in every colour mode.** Every
  label on a colour someone can change is worked out from that colour by the rule the
  Run label got in 0.83.0: white on dark, `#18181b` on light, black in the mid-tone band
  between. That covers node headers (icon, tag and label), lane headers, palette icons,
  the config panel's icon, `FlowViewer` step numbers, Cancel and the primary prompt button.

  **What you will see:** most built-in kinds change from white to a dark label. Their
  colours did not change. Trigger headers read 6.98:1 from 2.54:1, logic 8.25:1 from
  2.15:1, data 6.39:1 from 2.77:1, Cancel 4.71:1 from 3.76:1 on the same `#ef4444`. A kind
  you registered with your own `accent` is readable whichever way it leans: dark stays
  white, and light or mid-tone colours get a dark label. Any opaque colour gets at
  least 4.5:1. Node tags lost their 0.9 opacity, which took a passing label under 4.5:1.

  Consumer action: **none, unless your design relies on a white label.** To keep it, set
  `--ff-kind-fg: #fff`, `--ff-cancel-fg: #fff` or `--ff-accent-fg: #fff`. You must also set
  the override if the colour is a gradient or an image (with no colour to work from, the
  label takes the surrounding text colour), or translucent (the label is chosen as if
  it were opaque), or if your own CSS repaints a header without changing `accent`. A
  `.ff-node__header` you wrote yourself keeps its white label.

  In a browser without CSS relative colour (before Chrome 119, Safari 16.4, Firefox 128)
  nothing changes: these labels stay white, so a dark custom accent stays readable there,
  and the default kind colours stay as low as 2.15:1.
- **`--ff-accent` is `#7c3aed` in light, from `#8b5cf6`,** one palette step, so accent
  text reads at least 5.18:1 where it read 3.85:1. It also deepens what else reads the
  token: selected borders, focus borders, the switched-on track, handle hover, resize
  handles, alignment guides and the primary prompt button. Dark is unchanged, and a
  `--ff-accent` you set is used exactly as set. Consumer action: none, unless you want
  the old value, in which case set `--ff-accent: #8b5cf6`.

### Fixed

- **A node with no registered type could render as a white card with almost invisible
  text.** That node is React Flow's default node, which follows React Flow's colour mode
  while the canvas follows its nearest `.dark`. When they disagreed, light page text sat
  on `#fff` at 1.16:1: a `.dark` wrapper rather than `<html class="dark">`, `colorMode="light"`
  on a dark page, or `<html class="dark" data-theme="light">`. The card now takes
  `--ff-node-bg`, `--ff-fg` and `--ff-border-strong`, at 16.24:1 in dark and 17.72:1 in
  light. Consumer action: none. A `--xy-node-*` you set on a wrapper outside `.ff-canvas`
  now stops at it: set it on `.ff-canvas` or a node's `style`, or use the `--ff-*` tokens.
- **Secondary text in light mode was under 4.5:1 on the surfaces it sits on.** Dark is
  unchanged, and a token you set still wins. Consumer action: none, unless you theme a
  dark look with tokens and no `.dark`, `[data-theme="dark"]` or OS signal: these light
  defaults are now dark text, so also set the tokens you had left to default.
  - `--ff-fg-faint` `#a1a1aa` to `#52525b`: 2.33:1 to 7.03:1 on the recessed surface.
  - `--ff-fg-subtle` `#71717a` to `#52525b`: 4.40:1 to 7.03:1. `--ff-fg-muted`,
    `--ff-fg-subtle` and `--ff-fg-faint` are now the same colour in light, since no zinc
    step between them passes.
  - `--ff-warn` `#d97706` to `#92400e`: 2.63:1 to 5.84:1 on the "running" badge.
  - `--ff-feed-ok` `#059669` to `#047857`: 3.77:1 to 5.48:1 on a node's output line.
  - Danger as text, through `--ff-danger-text`: 2.95:1 to 4.76:1 on "Delete node", 3.76:1
    to 6.47:1 on "Deny", 3.42:1 to 5.89:1 on a required marker.

## [0.83.0] - 2026-11-02

### Added

- **`--ff-run-fg` sets the Run label's colour**, in both normal and hover, and always
  wins. Consumer action: none unless you want it.

### Changed

- **The Run label on the default green is now dark (`#18181b`), not white.** White was
  2.54:1 on `#10b981` and 3.77:1 on hover; it is now 6.98:1 and 4.70:1, past the 4.5:1
  WCAG AA requires. The green itself did not change.

  **If you set your own `--ff-run`, your label stays readable, and may change colour.**
  It is now worked out from the background in each state, so a dark brand colour keeps
  white, and a light or mid-tone one that used to carry an unreadable white label gets a
  dark one. Any opaque colour gets at least 4.5:1.

  Consumer action: **none, unless your design relies on the white label on a light or
  mid-tone colour.** To keep it, set `--ff-run-fg: #fff`. Also set `--ff-run-fg` if your
  `--ff-run` is a gradient or an image: with no colour to work from, the label now takes
  the surrounding text colour instead of white. If you set `--ff-run` without
  `--ff-run-hover`, hover still falls to the default green, as it did, and its label is
  now dark there.

  In a browser without CSS relative colour (before Chrome 119, Safari 16.4, Firefox 128)
  nothing changes: the label stays white, including on the default green.

### Fixed

- **The `ExpressionField` `{{ }}` menu was transparent and borderless, even inside
  `FlowEditor`,** with its text on whatever happened to be behind it. Its rules read
  `--ff-bg-1`, `--ff-border-1`, `--ff-fg-1` and others that no list has ever declared.
  They now read the real tokens, and a test fails on any `--ff-*` read in `src/` that
  nothing defines. Consumer action: none, unless you set one of those undocumented
  names to work around this. `--ff-bg`, `--ff-bg-1`, `--ff-bg-2`, `--ff-border-1`,
  `--ff-fg-1`, `--ff-fg-2`, `--ff-fg-3` and `--ff-font-mono` are no longer read. Use
  `--ff-canvas-bg`, `--ff-surface`, `--ff-surface-2` or `--ff-surface-3`, `--ff-border`
  or `--ff-border-strong`, `--ff-fg`, `--ff-fg-muted`, `--ff-fg-subtle` and `--ff-mono`.
- **A port name on a node's fallback handle had no background behind it,** from the same
  undefined `--ff-bg`. It now sits on `--ff-canvas-bg`, as its comment always intended.
  Consumer action: none.
- **`ExpressionField` and `ConfigFieldRenderer` outside a themed root lost their borders
  and backgrounds.** They now have correct defaults in every colour mode, and a host's
  tokens still win. No markup changed, and `NodeConfigPanel` looks the same: every
  computed property of every element outside the `{{ }}` field is unchanged. Consumer
  action: none.
- **`FlowViewer` used dark-only colours on a light page:** `#a1a1aa` descriptions, a
  `#3f3f46` border and status pills as low as 1.7:1 on white. They now follow the colour
  mode, and pass 4.5:1 on white. On a dark page these colours are unchanged, and the
  viewer stays transparent over your page. Consumer action: none.
- **The title in an interactive `FlowViewer` row ignored `--ff-fg` and the page's text
  colour,** because `onSelectNode` makes the row a `<button>`, which does not inherit
  either by default: black on a dark page, for any host without a CSS reset. Consumer
  action: none.

## [0.82.2] - 2026-11-02

### Fixed

- **`FlowRunControls` outside `FlowEditor` rendered a white "Run" label on a
  transparent background.** Reported by Maipa. Its root was missing from the token
  lists, so `--ff-run` and every other token it reads resolved to nothing unless an
  ancestor happened to declare them. It now has correct defaults on its own in
  light, `.dark` / `[data-theme="dark"]` and OS dark. Tokens set by a host still win
  in every mode: the root deliberately stays out of the lists, because declaring a
  token on an element beats the value it inherits and would have silently discarded
  any theme set on a wrapper, toolbar or `.ff-editor`. Consumer action: none.
- **Hovering Cancel in `FlowRunControls` put its white label on a near-white
  background** (1.04:1 on the light default), inside `FlowEditor` as well as
  standalone: the generic button hover outranked the Cancel colour. Cancel now keeps
  `--ff-danger` on hover. There is no danger-hover token, so a hovered Cancel no
  longer changes colour. Consumer action: none.
- **`RichInputPreview` outside a themed root lost its borders and frame, and kept
  black text on a dark page.** The same missing tokens as `FlowRunControls`, with
  the same fix: correct defaults in every colour mode, and host tokens still win.
  Consumer action: none.

### Security

- Dev-only lockfile update: `vitest` 4.1.11 to 4.1.12 (brings `@vitest/mocker` 4.1.12, GHSA-qxg6-89mg-rqv8 / GHSA-xp26-3454-mjgp) and `undici` 7.30.0 to 7.30.1 via jsdom (GHSA-2m5v-pch6-74hx, GHSA-4w7w-5xrc-9h26, GHSA-qrxm-fqhp-jwvm, GHSA-xjj6-f33q-929c, GHSA-9fm3-97px-rjf6). Neither ships in the package. Consumer action: none.

## [0.82.1] - 2026-11-01

### Fixed

- **A whitespace-only key with a value was admitted and its value silently
  dropped at run time; it is now refused like an empty key.** Reported by Maipa
  against 0.82.0: `transform` with `{ mode: "fields", fields: [{ key: "   ",
  value: "Configured synthetic value" }] }` passed `validateConfig` with no
  issue and imported cleanly, then ran as a passthrough, because the validator
  compared the key with `""` while the executor trims it and skips a blank one.
  Admission now judges blankness exactly as the executor does, through ONE
  helper both call (`trimmedKey`, `String.prototype.trim()`: ECMAScript
  WhiteSpace and LineTerminator, so tab, VT, FF, space, U+00A0, U+FEFF, every
  `Zs` space, LF, CR, U+2028 and U+2029):
  - a whitespace-only key WITH a value is refused with the empty-key message,
    `Output fields item N: Key is required`;
  - a whitespace-only key with a blank value is a skipped blank row, as the
    editor's untouched default still is;
  - a padded non-blank key (`"  name "`) is admitted and runs under the trimmed
    key, unchanged;
  - the value is never trimmed, so a value of spaces under a real key is still
    admitted and written; expression mode and typed `{{ }}` values are
    unchanged.

  Mechanically: in a `skipBlankRows` repeater a `text` cell that trims to `""`
  is blank, both for skipping the row and for a `required` check. Only
  `transform` declares `skipBlankRows`, so no other kind's admission changes.
  NodeConfigPanel and agent-integrations' `flow_add_node` / `flow_update_node`
  call this same `validateConfig`, so both pick it up with no change of their
  own.

  **What a consumer must DO:** a config that relied on this was already losing
  data, and it now errors at validation, so fix the key. Nothing else changes.

## [0.82.0] - 2026-11-01

### Fixed

- **A new `transform` node now passes this engine's own validator.** The editor
  writes `defaultConfigFor(transform)` -- `{ mode: "fields", fields: [{ key: "",
  value: "" }] }` -- and `validateConfig` refused it (`Output fields item 1: Key
  is required`), so NodeConfigPanel showed a warning on a node nobody had
  touched, and every port that mirrors this validator refused the editor's
  output outright. Reported by Maipa against the Python port, whose admission
  rejected the editor's defaults; the inconsistency started here.

  The executor has always skipped a row with no key, so an untouched row is a
  placeholder rather than an error. `transform`'s `fields` now declares
  `skipBlankRows`, and a row whose EVERY field is blank is skipped by
  validation. A row with a value and no key is **still refused**, because the
  executor would drop that value without a word.

- **`transform`'s `emits` now follows the path the executor takes.** It looked
  only at `expression`, so it claimed `input` for a fields-mode node that
  returns a freshly built object, and `expression:expression` for an explicit
  `mode: "fields"` node with a stale expression it ignores. Both now read one
  function, `transformPath`: the expression path emits `expression:expression`,
  a built object emits no relation (`null` -- under-claiming is free), and a
  passthrough emits `input`.

- **A `fields` row that is not an object no longer fails the node.** Reading
  `.key` off a `null` row threw a `TypeError`; such a row is now skipped like a
  blank one. The validator already refused it.

**What a consumer must DO: nothing.** No graph runs differently except one that
held a `null` row and used to fail. A host that hand-reads `emits` for a
fields-mode transform now gets `null` instead of a wrong `input`, which is the
answer "unknown shape" already had.

### Added

- **`skipBlankRows` on a `repeater` config field.** A row whose every declared
  field is absent, `null` or `""` is skipped by `validateConfig`. Opt-in, and
  only correct where the kind's executor ignores such a row too -- `branch`
  evaluates every condition row, so it does not set it. Pinned across runtimes
  by fancy-conformance's new `flow/config-admission` suite and `flow/graph-runs`
  rows 0037-0041.

### Security

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.
- **Dev toolchain only — no runtime change, nothing for consumers to do.** The
  lockfile now resolves `vite` 8.3.5 (was 8.2.2), whose bundled
  `launch-editor` fixes GHSA-587h-7wmj-h5pm (HIGH, `fs.existsSync()` check
  bypassable on Windows), GHSA-698v-4r3x-3vcv (`escapeCmdArgs()` omits `%`
  escaping on Windows) and GHSA-r825-w8mm-5pxw (editor CLI flag
  misinterpretation). `vite` is only reached through the test/dev toolchain
  and the published package does not ship our lockfile, so the exposure was
  this repo's own dev server.

## [0.81.0] - 2026-10-07

### Fixed

- **`transform` now applies a configured `expression` when no `mode` is set**
  (fancy-flow#21). This engine gated the expression path on
  `config.mode === "expression"`, and the schema defaults `mode` to `fields`, so
  a graph authoring a bare `expression` **returned the whole input object here
  and the resolved value in PHP, Python and Rust.** Same `WorkflowSchema` in,
  different outputs out -- the one guarantee the four runtimes exist to keep.

  It is also the shape that hides best: a passthrough raises nothing and the run
  reports success, so the wrong value only surfaces wherever something later
  reads a field off it. The shared `flow/graph-runs` fixtures have authored
  `{ expression: "..." }` with no `mode` since 0.6.0, and this kind's own `emits`
  has always said a non-empty `expression` reshapes the output without consulting
  `mode` -- so the executor disagreed with its own declaration, in this repo,
  as well as with the other three runtimes.

  **What a consumer must DO: almost certainly nothing.** The editor always writes
  `mode`, so any graph built in it is unaffected, and an explicit
  `mode: "fields"` still takes the fields path even with an expression
  configured. The behaviour changes only for a graph that was authored
  programmatically with an `expression` and no `mode` -- which until now was
  silently ignoring that expression. If you were relying on the passthrough, set
  `mode: "fields"` explicitly.

  One test moved with it: `logic-executors`' done-tail case asserted the
  aggregate reaching a tail `transform` whose bare expression was being ignored.
  Its own comment had flagged the risk ("an expression that fails to resolve
  returns the input unchanged and would pass this test while proving nothing") --
  which is precisely what was happening. It now asserts `{{ in.results }}`
  resolving, so it fails if the aggregate does not arrive OR if resolution
  breaks, where before it could only see the first.

## [0.80.0] - 2026-10-05

### Changed

- **A raw boolean or number `branch.condition` is now honoured, matching the PHP,
  Python and Rust runtimes.** `{ kind: "branch", config: { condition: true } }`
  routed **`false`** here and **`true`** in the three twins — the same
  `WorkflowSchema` JSON taking different routes, which is the one thing this
  package promises cannot happen.

  **What a consumer must do: almost certainly nothing.** This only affects a
  `condition` that is a raw JSON `true`/`false`/number rather than an expression
  string, which is a strange thing to author by hand — an agent writing config
  produces the bare-string case instead. If you have a graph relying on
  `condition: true` taking the `false` port, it was relying on a bug the other
  three runtimes never had.

  Unchanged, and asserted: an **unconfigured** branch is still falsy. `condition`
  absent, `null`, or an empty string with no `conditions` rows all still take
  `false`. That rule existed so a half-built graph could not take the success
  path, and it is right — it simply never meant a configured `true`.

  Only booleans and numbers are honoured. An object `condition` stays falsy: it
  is neither an expression nor a scalar truth value, and treating a non-empty map
  as truthy would make a typo'd config route `true`, which is the direction that
  silently does the wrong thing.

  Verified by measurement rather than reading, because the issue reporting it
  said plainly it had not been checked end to end — TS run through `runFlow`
  before the change (`true`, `false`, `1`, `0` all took `false`), PHP read from
  `BranchExecutor` + `Expr::truthy`. `switch_case` is unaffected: it stringifies
  its resolved value, so a raw boolean has always become `"true"` everywhere.

## [0.79.2] - 2026-10-02

### Fixed

- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.
- Dropped `docs` from `files`: it was declared and never existed, so the package claimed to ship it and did not.

## [0.79.1] - 2026-09-28

### Fixed

- **An edge whose `targetHandle` is not a declared input port now renders**
  (fancy-flow#23, reported by a consumer whose operator hit it on five edges
  across two graphs). The engine has always DELIVERED such an edge --
  `runFlow` reads `targetHandle ?? "in"` as a free-chosen input key, which is
  the documented way to read across a gap -- but the canvas renders one anchor
  per DECLARED port, so React Flow had nowhere to land the line. Measured in a
  browser: before, the edge did not render at all; now it lands on an anchor
  carrying the handle's name.

  The anchor is derived only from handles that real inbound edges reference, so
  no node grows a port nothing uses, and declared ports are untouched.

  **The handle's NAME is rendered beside it, outside the node.** A silent
  fallback would have been the same defect one layer down: an edge delivering
  under `context` drawn identically to one delivering under `in`. Existing
  graphs need no changes.

## [0.79.0] - 2026-09-22

### Changed

- **BREAKING:** Bare or unclosed routing strings in `branch.condition` and
  `switch_case.value` now abort with an actionable error. Wrap bare values in
  `{{ }}` (for example, `{{ in.data.fits }}`) and close every opening `{{`.
  Bare branch strings previously
  selected a constant route (normally `true`), regardless of the input data;
  bare switch strings selected a literal case key. Blank strings, non-string
  values, and properly closed mixed interpolation retain their existing behavior.
- The two routing fields now describe the required expression wrapping.

### Fixed

- Pin fancy-conformance 0.32.0 and assert shared `flow/graph-runs` refusal
  rows 0024–0031, including exact errors, trimmed suggestions and unclosed
  templates (#24).

## [0.78.0] - 2026-09-22

### Added

- **`for_each`'s `item` port now runs a lane once per item.** Wire `item` to a
  node and the lane reachable from it -- stopping at anything reachable from
  `done` -- executes once per resolved item, aggregating `{items, results,
  failures, count}` on `done`.

  Until now this runtime accepted the edge, drew it in the editor and IGNORED
  it: every downstream node ran ONCE against the whole collection, silently,
  with no error. A reference graph scoring five records produced five per-item
  scores on the PHP twin and one aggregate here, and the assertion node
  downstream failed with "the path names nothing" because `results` was never
  produced. That graph is fancy-labs' `batch-scoring`; against a local build of
  this release it runs identically on PHP and Node.

  **This is not a new decision.** `fancy-conformance` 0.30.0 added `results` and
  0.31.0 added `failures` to `flow/kind-declaration-surface`, both BREAKING, and
  0.30.0 says why in as many words: *runtimes that have not implemented
  iteration must now fail or carry an explicit, reasoned skip instead of
  reporting surface parity.* This runtime was pinned to 0.28.0 and so never saw
  the row. The pin moves to `^0.31.0` here.

  **What a consumer must DO: nothing, unless you wired `item`.** A `for_each`
  with `item` unwired, or with `mode: "collect"`, publishes the list and its
  size exactly as before -- one node, one claim, one checkpoint, which is still
  the point for a 10,000-row fan-out. If you DID wire `item` and relied on
  downstream nodes receiving the whole collection, they now receive one item at
  a time; `mode: "collect"` restores the old behaviour explicitly.

### Changed

- **`ctx.graph` is available to executors.** Optional and additive. A structural
  executor cannot derive a nested lane from `node` and `inputs` alone, which is
  why the `item` port had no implementation here. Hosts constructing a context
  by hand are unaffected; an executor that needs it degrades rather than throws.

- **`for_each` declares `results` and `failures`.** Its `outputShape` and
  description described the data-only half only, and 0.77.1 had tightened the
  description to say "nothing runs per item" -- true then, and now not.

## [0.77.1] - 2026-09-16

### Fixed

- **The `for_each` kind stopped describing something it does not do.** Its
  description read *"Iterate over a list, emitting each item on `item`."* It does
  not iterate, and never has: it publishes the resolved list and its size on
  BOTH `item` and `done` — fan-out as DATA, not as jobs, exactly as this
  runtime's own executor docblock has always said.

  **Not cosmetic — the false text has a victim.** A consumer author wired
  `{{ item.tier }}` off a `for_each` precisely because the palette said it emits
  each item. Their graph validator caught it; without one the run goes GREEN and
  writes an empty result, because an unresolvable path yields nothing without
  failing. A description is what an author — increasingly an LLM — reads to learn
  what a node does.

  `fancy-flow` (Rust) already described it correctly; `fancy-flow-php` and
  `fancy-flow` (PyPI) are corrected in the same release.

  **What you must do:** nothing. Behaviour is unchanged. Real iteration is
  fancy-flow-php#19.

## [0.77.0] - 2026-09-16

### Fixed

- **A human gate inside a `subflow` can be answered again** (fancy-flow-php#21).
  `subflow` wrapped every unsuccessful child run as
  `subflow "x" failed: <reason>` — and a **pause travels that same channel**.
  `decodePause` is prefix-anchored (`reason.startsWith(PAUSE_PREFIX)`), so a
  `human_approval` or `user_input` one level down produced:

  ```
  subflow "child" failed: fancy-flow:pause:{"nodeId":"gate",...}
  ```

  which does not decode. Three things followed, none of them loud:

  1. The durable coordinator read a **FAILED run** rather than one parked on a
     person, so **the gate could never be answered** — the run was unresumable.
  2. It was reported as an error, so retry policy counted someone's pending
     decision as a fault and burned attempts against a human being's lunch break.
  3. The run looked finished and failed, which is the quiet kind of wrong.

  A decodable pause now travels untouched; a genuine failure still carries the
  `subflow "x" failed:` prefix, because naming which child failed is real
  context worth keeping.

  **`fancy-flow` (Rust) never had this** and carries a comment at the same line
  saying why. `fancy-flow-php` and `fancy-flow` (PyPI) both did, and are fixed
  in the same release.

  **What you must do:** nothing. A parked run previously recorded as a failed
  subflow was never resumable and will need re-running.

  Pinned by `tests/subflow-propagates-a-pause.test.ts`, which asserts the pause
  **DECODES** — never its text, since the reason is verbatim by contract and a
  test pinned to the wording would pass against the very decoration it exists to
  stop. Verified to fail against 0.76.0.

## [0.76.0] - 2026-09-16

**A node that declares NO output ports now publishes nothing — and a chain it
cuts says so. BREAKING for a graph that relied on a terminal node continuing to
publish `out`.**

### Changed

- **`outputs: []` means "this node publishes nothing".** Three states, and the
  middle one used to be lost:

  | `outputs` | means | before | now |
  |---|---|---|---|
  | absent | not declared | `out` | `out` |
  | `[]` | **explicitly none** | **`out`** | **nothing** |
  | a list | those ports | those ports | those ports |

  `activatedPorts` tested `declared?.length`, and `[]` is falsy, so a node that
  had explicitly said it publishes nothing published `out` instead. That made
  this engine disagree with the PHP, Python and Rust twins on the **identical
  document** — and `exportWorkflow` writes `outputs: []` for a terminal node, so
  the disagreement was reachable by round-tripping a graph through this editor
  rather than by authoring anything unusual.

  The same collapse applied to a port set inherited from a **kind**. A terminal
  kind (`log`, `output`) declares an empty list, and it was refused in favour of
  `out`. It is now honoured, so a `log` node genuinely terminates.

  Settled by the owner as **strict, but a terminal node must be loud** —
  fancy-flow#20, with the coupled importer bug fancy-flow-php#20.

- **A truncated chain is never silent, and that is the half that made this
  change safe.** An edge leaving a node that published nothing raises the
  undelivered-edge warning naming that edge. The port lookup behind that
  warning (`possiblePortIds`) had the SAME empty-to-`out` collapse, so fixing
  only the activation side would have been the dangerous half a fix: the node
  would stop publishing while the diagnostic still reported the edge as fine.
  Both gates moved together.

  A terminal node with **nothing downstream** stays silent — the warning is
  keyed on the edge, not on publishing nothing, because a diagnostic that fires
  on correct graphs is how a real one stops being read.

  **What you must DO:** if a graph deliberately chains *through* a node whose
  kind is terminal (`log`, `output`) or which declares `outputs: []`, that chain
  now stops, and the run will tell you which edge died. Give the node real
  output ports, or route around it. If you have no such graph — and a node
  declaring empty outputs is unusual to author by hand — nothing changes.

- **The pinned fixture set moves to `@particle-academy/fancy-conformance`
  0.28.0.** `flow/port-activation` row 0303 is no longer skipped here (it
  recorded this exact divergence, and now passes), and `flow/graph-runs` row
  0003's golden changed with the ruling.

### Added

- **`tests/empty-outputs-terminates.test.ts`** pins all three states and, on
  every routing assertion, the WARNING as well. A test that checked only the
  routing would pass against an engine that truncates in silence, which is the
  one outcome that would have made this change unacceptable. Verified to fail
  against the previous engine.

### Known issue

- **This runtime still does not run the shared `flow/graph-runs` table**, though
  the manifest lists it as an implementation — which is why the divergence above
  went unreported for so long. Filed as fancy-flow#21, together with a second,
  unfixed divergence it surfaced: `transform` requires `mode: "expression"` here
  while `fancy-flow-php` reads `expression` unconditionally, so the shared
  fixtures' `transform` nodes pass through unchanged on this side.

## [0.75.0] - 2026-09-16

### Added

- **A node can activate a CHOSEN SUBSET of its output ports** (fancy-flow-php#18,
  reported by MOIC). The engine knew two answers — `__port` / `branch` lit
  exactly one port, anything else lit EVERY declared port — so a router matching
  two of five lanes had to drop the rest of the work or wake lanes nobody asked
  for.

  `Port.many(["a", "c"], value)` lights those two, each carrying `value`.
  `Port.many({ a: x, c: y })` gives each lit port its OWN payload, in the
  object's declaration order. The wire shape is `{ __ports: [...], value }` or
  `{ __ports: { port: value } }`, read directly by the engine, so a host in
  another language can emit it without the sugar.

  **An explicitly empty list lights nothing, deliberately** — the honest answer
  for a router that matched no rule. A malformed `__ports` (a string, a number)
  falls through to the every-declared-port rule instead, so a typo cannot
  silently truncate a run.

  Per-port payloads are read by KEY PRESENCE, not `??`: a payload that is
  present and `null` is a payload, the distinction `branch` already had to
  learn. A decision-shaped result is recognised by `__ports` as well as
  `__port` / `branch`, so `ux.ts` describes a subset router correctly.

  **What you must do:** nothing. This is additive — a node that never emits
  `__ports` behaves exactly as before.

- **`flow/port-activation` (12 rows) is asserted here**
  (`tests/conformance-port-activation.test.ts`). It pins the subset rule, the
  two single-port rules and the declared-port fallbacks across all four
  runtimes.

### Changed

- **The pinned fixture set moves to `@particle-academy/fancy-conformance`
  0.27.0.** No existing row changed.

### Known issue

- **Row 0303 of `flow/port-activation` is SKIPPED on this runtime, and the skip
  records a real divergence.** A node whose `outputs` are an explicitly empty
  list means "this node has no output ports". `fancy-flow-php`, `fancy-flow`
  (PyPI) and `fancy-flow` (Rust) all honour that and publish nothing; this
  engine publishes `out`, because the fallback tests `declared?.length` and `[]`
  is falsy — so the three states the other three keep (undeclared / explicitly
  none / declared) are two here.

  Measured on 0.74.1, not inferred. The row is kept and skipped rather than
  deleted so every runner prints it, and it starts passing here the day the
  fallback is fixed. Nothing in this release changes that behaviour, so a
  terminal node declaring `outputs: []` still publishes `out` as it always has.

## [0.74.1] - 2026-09-15

### Fixed

- **Shift+wheel now actually zooms a canvas with `zoomOnWheel={false}`** (#19,
  found by MOIC in a browser). It never did. xyflow's zoom filter reads
  `zoomActivationKeyPressed || zoomOnScroll`, so an activation key only ADDS
  permission and restricted nothing while `zoomOnScroll` stayed true; and its
  wheel handler returns early when `!preventScrolling && !event.ctrlKey`, so
  `preventScrolling: false` disabled wheel zoom outright. The old set had both.
  Its `preventDefault()` also ran inside a React wheel listener, which React
  attaches as PASSIVE, so the call did nothing but log "Unable to preventDefault
  inside passive event listener invocation" on every gesture.

  Off mode is now `zoomOnScroll: false` + `zoomActivationKeyCode: "Shift"` +
  `preventScrolling: true`, with the bare wheel stopped (`stopPropagation`, which
  a passive listener may do) before xyflow sees it. **Nothing to do**: a bare
  wheel still scrolls the page and never zooms. Verified in Chromium against a
  real canvas — a bare wheel scrolled the page 1194→1494 with the graph unmoved,
  and Shift+wheel zoomed 1.20→2.0 with the page still.

## [0.74.0] - 2026-09-15

### Added

- **`FlowViewer` takes `zoomOnWheel`** (#18), forwarded to `FlowCanvas` with the
  same semantics. `true`: a bare wheel zooms and the page does not scroll while
  it does, for a read-only graph shown at a real size (a side panel, an ops
  preview). Before this the wheel could not zoom a viewer at all, and the only
  way to get it was to rebuild the viewer out of `FlowCanvas` and the read-only
  flags, which is the assembly `FlowViewer` exists to prevent.

### Changed

- **`FlowViewer` with no `zoomOnWheel` now zooms on Shift+wheel.** It passed
  React Flow's `zoomOnScroll={false}`, which disabled wheel zoom outright. The
  default is now FlowCanvas's `off`: the bare wheel still scrolls the page, and
  Shift+wheel zooms without scrolling it. **Nothing to do**: a viewer still never
  traps a reader scrolling past it. If you relied on Shift+wheel doing nothing
  over a viewer, say so on #18.

## [0.73.0] - 2026-09-14

### Changed

- **BREAKING: a queued run now dispatches one node at a time.**
  `Coordinator.advance()` used to return the whole ready frontier, so every
  node that became ready together went to the queue together. It now returns at
  most one id, and the next only once that node has settled, in the graph's
  declaration order (fancy-flow-php#17, the owner's ruling: a node is added to
  the worker queue only after the previous node finishes).

  **What you must do:** nothing, if one node of a run at a time is what you
  want. To restore the old behaviour, pass
  `maxConcurrent: UNLIMITED_CONCURRENCY` to `new Coordinator({ … })`. A queue
  adapter that already calls `advance()` again whenever a job settles needs no
  other change: an empty result while a node is held means the run is
  throttled, not stuck, and that node's settle advances it.

  In-process `runToCompletion` results are unchanged for a run that finishes:
  the same outputs and the same `ok`. What changes is order. Nodes run in
  declaration order among what is ready at each step, so a node that becomes
  ready when its predecessor settles can run before an earlier-ready sibling
  that is declared after it (nodes `[t, c, a, b]`, edges `t→a, t→b, a→c`: this
  used to run `t, a, b, c` and now runs `t, a, c, b`). A run that stops early,
  on a pause or a failure, can therefore stop having run a different set of
  nodes: in the example above, a failure in `b` used to return outputs for
  `t, a` and now returns `t, a, c`. Where more than one node could pause or
  fail, it can also stop at a different one.

- **A paused human gate keeps its dispatch slot.** Under any finite limit,
  `advance()` counts CLAIMED and PAUSED rows as held. A pause does not park the
  run in this runtime, so a queue adapter calling `advance()` while a person was
  deciding used to receive the gate's ready siblings. It now receives nothing.
  Resuming is unchanged: record the answer and release the paused row
  (`InMemoryClaimStore.release`), and the next `advance()` hands out the gate.
  A gate's own job re-entering its paused claim with the same owner token works
  as before, and frees the slot when the gate completes.
- **devDependency `@particle-academy/fancy-conformance` `^0.24.0` → `^0.25.0`**,
  which carries `flow/durable-dispatch`. Test-only; consumers install nothing
  new.

### Added

- **`CoordinatorOptions.maxConcurrent`.** How many of one run's nodes may be
  held (claimed or paused) at once. Defaults to `1`. A positive integer is a
  cap; `0` is the whole ready frontier. A negative, fractional or non-numeric
  value throws a `RangeError` naming `maxConcurrent` at construction, rather
  than silently turning a serial run parallel.
- **`UNLIMITED_CONCURRENCY`** (`0`), exported from `/durable`, so a host never
  writes a bare `0`.
- **`selectDispatch(ready, state, maxConcurrent)`**, exported from `/durable`:
  the selection `advance()` makes, as a pure function. It returns the first
  `maxConcurrent - held` ready ids in the order given (never a negative slice),
  or all of them for `UNLIMITED_CONCURRENCY`. The budget is measured against
  work already held, not the size of one batch, so two settles that each
  trigger an `advance()` cannot each dispatch a full quota.
- `tests/conformance-durable-dispatch.test.ts` runs the shared
  `flow/durable-dispatch` table (14 rows) through this runtime's own
  `Frontier.compute` and `selectDispatch`.

## [0.72.1] - 2026-09-14

### Added

- **`RunOptions.nodeExecutors`: executors bound to one node id, matched against
  `node.id` and nothing else.** They outrank every registry entry. The executor
  registry cannot express this: it is one flat object, and a key in it is tried
  as a node's id AND as its kind, so a key that is both binds both. That
  registry contract (`flow/executor-resolution`) is unchanged. This is the
  separate channel, the PHP twin's `bindNode`. It is not handed to a nested run,
  because node ids belong to one graph. The durable replay now fences through
  it (see Fixed).
- `FENCE_PORT` (`"fancy-flow:fenced"`) is exported from `/durable`: the port a
  fenced node publishes on in a replay. No edge reads it.

### Changed

- **`replayUpTo` no longer aborts at a fenced node.** A fence runs nothing,
  publishes only on `FENCE_PORT`, and the replay walks on. An unreachable target
  now yields `{ ok: true }` with no output for it, where it used to yield
  `{ ok: false, error: BOUNDARY }`. `result.outputs` and `ports` never contain a
  fenced node. `BOUNDARY` and `isBoundary` are still exported, but nothing
  produces that error any more. A skipped `NodeOutcome` now carries the error
  "the engine found no live inbound edge for this node".

  **What you must do:** nothing, unless you call `replayUpTo` yourself and
  check `isBoundary(result.error)`. In that case, treat "no output for the
  target and no error" as unreachable.

### Fixed

- **A durable run no longer silently skips a node whose earlier sibling is still
  running.** Nodes that become ready together are dispatched together, and real
  workers do not order their jobs. If `b`'s job ran while `a` was still running,
  `b`'s replay reached the unfinished `a` first in topological order. The fence
  aborted the replay there, and `Coordinator.runNode` read "the replay ended
  without running me" as "unreachable". `b` was recorded SKIPPED and never ran.
  Everything downstream of `b` skipped with it, and the run completed as a
  success. The PHP twin had the same design and the same bug (fixed in
  fancy-flow-php 0.53.1). This fix mirrors it.

  **One worker was enough.** The frontier lists ready nodes in the graph's NODE
  order, and the engine walks a topological order built from EDGE order. When
  the two disagree about siblings (nodes `[t, b, a]`, edges `[t→a, t→b]`),
  in-process `runToCompletion` ran `b` first, `b`'s replay met the unrun `a`,
  and `b` was skipped on a single worker with no concurrency at all.

  The fence now walks on to the target. That is safe because the frontier
  dispatches a node only once every source has settled (COMPLETED, SKIPPED or
  FAILED; a source that is CLAIMED, PAUSED or has no row blocks it), so the
  target's inputs never
  come from a fenced node. A replay that finishes without the target's output
  now genuinely means every inbound edge was dead, and is recorded as skipped.
  `tests/durable-replay-fences.test.ts` runs `b` before `a`, runs `b` while `a`
  is still inside its executor, and runs the reordered graph through
  `runToCompletion`. All three failed with `b` skipped before this fix.

  **What you must do:** durable runs from before this release may have skipped
  nodes whose sibling was still running, or had not run yet, and still reported
  success. Runs on more than one worker are exposed, and so is any run, on any
  number of workers, of a graph whose `nodes` order differs from its edge order
  for siblings. In such a run's claim rows, look for a SKIPPED node that is not
  a note or lane and either has no inbound edge, or has an inbound edge whose
  source COMPLETED with that edge's source handle (`out` when unset) among its
  stored ports. The frontier never skips such a node, so this bug did. Re-run
  the affected workflows.

- **A durable run no longer skips every node of a kind when one node's id is
  that kind's id.** The replay fenced nodes by writing their ids into the
  executor registry, where a key is also a kind. In a graph of `host_kind` nodes
  where one node is CALLED `host_kind`, fencing that node fenced every
  `host_kind` node. The durable run returned `{ ok: true, outputs: {} }`,
  success with nothing run, while `runFlow` ran all three nodes. The replay now
  fences through `RunOptions.nodeExecutors`, which matches node ids only, and
  passes the registry to the engine untouched.

  **What you must do:** nothing to upgrade. If you have a durable run whose node
  ids reuse a kind id, and it reported success with missing outputs, re-run it.

- **A `subflow` in a durable run now runs its child with the real executors.**
  `ctx.executors` handed the child the replay's fenced registry, so a child node
  sharing an id with any parent node ran the parent's fence. With the old
  aborting fence the run failed with `subflow "child" failed:
  fancy-flow:node-boundary`, while `runFlow` succeeded. With the sibling fix
  above and no scope fix, the child node would have run the fence SILENTLY and
  the run would have succeeded with the wrong output. Fences no longer live in
  the registry, so `ctx.executors` is the registry the coordinator was given.

  **What you must do:** nothing. Durable runs that failed this way can be
  re-run.

## [0.72.0] - 2026-09-14

### Fixed

- **A durable run now delivers the undelivered-edge warning when its target is
  SKIPPED.** This closes the known gap recorded under 0.71.0. Each durable job
  replays the graph and forwards only the events of the node it runs. A node the
  frontier skips never gets a job, so its warning was raised inside other jobs'
  replays and filtered out. On a durable run, rows 0008, 0010 and 0012 of
  `flow/run-diagnostics` said nothing where `runFlow` warned.

  `Coordinator.advance()` now asks at the skip decision. For each node that
  call settles as skipped, it sends the warnings to `onEvent`, built from the
  checkpointed run: a port key for every port a COMPLETED node's claim row
  stored, in stored order, and the set of COMPLETED nodes. A target that RUNS
  because it has another live inbound edge (row 0013) still gets its warning
  from its own job's replay, and is not asked twice.

  Each skipped node warns **exactly once**, even when two callers race to skip
  it. `NodeClaimStore.skip` may now return whether it moved the row to skipped.
  `InMemoryClaimStore.skip` returns `false` for a row that is already skipped,
  and `Frontier.settleSkips` now resolves to the ids that call settled (it
  resolved to nothing before). Only those nodes warn.

  **The check is one function, `undeliveredEdgeWarnings(target, incoming,
  portValues, completed, nodesById)`**, in `src/runtime/undelivered-edges.ts`.
  It returns the `log` events and emits nothing. `runFlow` calls it at the same
  point as before, so the in-process path is unchanged. The durable coordinator
  calls the same function, so the two paths cannot disagree about a handle. It
  is not exported from any package entry.

  **Parity is a test, not a claim.** `tests/durable-run-diagnostics.test.ts`
  runs every row of `flow/run-diagnostics` through `Coordinator.runToCompletion`
  with no host executors. It sorts the warn logs by message and compares them
  with the same `expected` that `tests/conformance-run-diagnostics.test.ts`
  holds `runFlow` to. Before this fix, rows 0008, 0010 and 0012 failed with no
  warnings. A second test makes two coordinators read one snapshot and skip the
  same node, and asserts one warning. It fails if the store's guard is removed.

  **No registry fix was needed.** The replay runs through the executor registry
  the coordinator was given. In this runtime the kind registry, which supplies
  ports such as `for_each`'s `item` / `done` and output fields, is the single
  process-wide one. `runFlow`, the frontier and the check all read it, so a
  source's possible ports cannot differ under durable. Row 0012 (`for_each`)
  passes on both paths.

  **What you must do:** nothing. A host that surfaces warn logs from a durable
  run will now see warnings for skipped targets, as `runFlow` already showed
  them. A custom `NodeClaimStore` whose `skip` returns nothing still works and
  counts every skip as its own. Return `false` for a row that is already
  skipped if two workers can call `advance()` at once, so the warning is not
  sent twice.

## [0.71.0] - 2026-09-14

### Added

- **A graph that runs and delivers nothing now says so** (fancy-flow#17). Two
  run-time `log` events at level `warn`, which fancy-flow-php has always emitted
  and this engine did not. On the flabs smart-routing reference graph PHP warned
  about a dead edge at once, while this engine ran the same graph, reported
  success and said nothing.
  - **Undelivered edge.** When a source node has COMPLETED, the edge's port was
    not published, and its `sourceHandle` (default `out`) is not a port the
    source could ever publish, the TARGET node gets
    `Edge e2 reads port "result" from node tf, which never publishes it —
    nothing would reach o at run time. Available: out. Leave sourceHandle off to
    read the node's output.` with `detail: { edge, source, sourceHandle }`.
    `Available:` lists what the source actually published on this run. When the
    handle is a field of the source kind's `outputShape` (for example `count`
    on `for_each`), a note says how to read the field instead. The remedy is
    offered only when the edge has a `sourceHandle`. An untaken branch port is
    ordinary branching and never warns. The check asks whether a port is
    POSSIBLE, using the PHP twin's precedence: the node's own `outputs`, then
    ports derived from config (`switch_case` `cases`, `llm_router` `routes`,
    `subflow` stream modes), then the kind's ports, then `out`.
  - **Route taken on an unresolved path.** When `branch`'s `condition` or
    `switch_case`'s `value` is a single whole `{{ path }}` that does not resolve
    against the node's inputs, that node gets ``Node b took the "false" port
    because `condition` resolved to NOTHING — …`` with
    `detail: { node, configKey, path, tookPort }`. A path holding `null` DID
    resolve and is silent, as are text mixed with an expression and
    `{{ a }}{{ b }}`.

  Both are pinned by `flow/run-diagnostics` in
  `@particle-academy/fancy-conformance` 0.24.0: 14 rows, 6 that warn and 8
  that must stay silent.

  **What you must do:** nothing. Routing is unchanged, and so is every port a
  run publishes. A host that surfaces warn logs will now see these warnings for
  graphs that were already broken.

  **Known gap:** on durable runs the job coordinator forwards only events for
  the node its job is running. So an undelivered-edge warning whose target is
  skipped (the bad edge was its only inbound one) is emitted while other nodes
  replay, and does not reach the host. `runFlow` delivers every warning.
  *Closed by the durable-coordinator fix in the release after 0.71.0; see the
  `Fixed` entry above.*

### Changed

- **`switch_case` no longer warns on a value that resolved but matched no
  case.** Its old `switch_case: "…" resolved to "…", which matches no case`
  warning fired for any unmatched value that came from an expression, including
  a real value that no case names. Handling that value is the job of `default`.
  The node now warns only when the path did not resolve, with the message
  above.

  **What you must do:** nothing, unless something matched on the old message
  text. Match on `detail.configKey === "value"` instead.
- **devDependency `@particle-academy/fancy-conformance` `^0.23.0` → `^0.24.0`**,
  which carries `flow/run-diagnostics`. Test-only; consumers install nothing
  new.

## [0.70.4] - 2026-09-14

### Fixed

- **A template that starts with `{{` and ends with `}}` but holds more than one
  reference resolved to nothing** (fancy-flow-php#16).
  `evaluateExpression("{{ in.text }} --- {{ user.transcript }}", ctx)` returned
  `null`: `wholeExpression` asked only whether the trimmed template starts with
  `{{` and ends with `}}`, so it read `in.text }} --- {{ user.transcript` as ONE
  path, which never resolves. It returned the template itself under
  `onUnresolved: "keep"` and threw under `"throw"`. A prompt or document
  template shaped like that produced nothing, with every reference valid. The
  whole-string branch now applies only when the inner text contains neither
  `}}` nor `{{`; anything else interpolates each reference, under every policy.
  `{{ a }}{{ b }}` is `"12"`. `evaluateConfig` inherits the fix.

  This was documented as a deliberate corner, inherited from PHP's end-anchored
  pattern and mirrored in all four runtimes, which is why no parity table caught
  it. fancy-flow-php 0.52.2 fixed it first; fancy-flow (Python) 0.20.2 and
  fancy-flow-rs carry the same rule.

  **What to do:** nothing, unless something relied on such a template returning
  `null` (or itself, under `"keep"`). It now returns the interpolated string. A
  single expression, whitespace-padded or not, still returns its typed value.

### Changed

- **devDependency `@particle-academy/fancy-conformance` `^0.20.0` → `^0.23.0`**,
  whose `shared/expr` 0021-0026 pin the fix above. Test-only; consumers install
  nothing new.

## [0.70.3] - 2026-09-14

### Fixed

- **A `subflow` with no `inputs` mapping handed its child NOTHING.** The
  executor seeded `initialInputs: { __parent: <inputs> }`, but `initialInputs`
  is keyed by node id and no node is called `__parent`, so the child's entry
  node ran with no inputs. Nothing errored or warned: a child reading
  `{{ in.ref }}` rendered empty. The comment on that line said the parent's
  inputs go to the child's entry points, and that is now what happens: every
  node of the child with no incoming edge receives the parent node's inputs,
  the same rule as the PHP and Python engines. An empty `inputs: {}` counts as
  no mapping, as it does there.

  **What to do:** nothing, unless a child graph was written to cope with
  receiving no inputs. Its entry nodes now receive the parent's inputs. A
  subflow with an explicit, non-empty `inputs` mapping is unchanged.

  Found by the flabs Flow lanes, which run one graph on every engine and
  compare the runs.

## [0.70.2] - 2026-09-13

### Removed

- **`clsx`, from the build config and devDependencies.** tsup was told to bundle
  it into `dist/`, and nothing in `src/` ever imported it — the React Flow code
  that IS bundled uses `classcat`. Its upstream (lukeed/clsx) has had no commit
  since 2024-06, which fails the suite's rule that third-party code must be
  actively maintained, so it was removed rather than replaced.

  All 136 files in the built `dist/` are **byte-identical** with and without it.
  A new test fails if tsup is told to bundle any package the source does not
  reach.

  **What you must do:** nothing. It was never a runtime dependency of this
  package and never reached its output.

## [0.70.1] - 2026-09-13

### Fixed

- **A node manifest's `name` is optional, and means "the package this node is
  published from".** `validateNodeManifest` required it as "the package name,
  as installed", but no marketplace node is installed: `fancy-cli add node`
  vendors the source. First-party nodes are source served straight from the
  registry and have no package at all, so the only way to satisfy the field
  was to invent one. Every first-party manifest said
  `particle-academy/fancy-flow-nodes`, a package that never existed, the CLI
  printed it beside every node it added, and an agent following it ran
  `composer require` into a 404.

  A manifest without `name` now validates. One that has a `name` must still
  make it a non-empty string, so a blank or non-string value is an error, as
  before. fancy-flow-php 0.52.1 and fancy-flow (Python) 0.20.1 apply the same
  rule, so the three validators agree.

  **What to do:** nothing. Every manifest that validated before still
  validates. If you publish a node from a package, keep naming it. If there is
  no package, omit the field rather than filling it.

## [0.70.0] - 2026-09-13

### Changed

- **BREAKING: `importWorkflow(doc, { lenient: true })` no longer softens the
  schema version.** A lenient import used to turn `Unsupported workflow schema
  version` into a warning and carry on, in all three runtimes. fancy-flow-php
  imports leniently on every `run()`, so a document with no `version` ran in
  Laravel while a default import here, which is strict, refused it. One
  document, two answers; the fancy-conformance `flow/connector-runs` manifest
  recorded the split.

  `lenient` exists for unknown vocabulary, a kind this host has not
  registered. A version is the format itself, and a runtime cannot honour a
  format it does not know. After migration of older numbered versions,
  `version` must now be `1` in every mode, and a refused import returns
  `ok: false` with an empty graph. fancy-flow-php 0.52.0 and fancy-flow
  (Python) 0.20.0 apply the same rule, so the three agree on every value
  (`"1"` and `true` are refused; `1.0` is read, as JavaScript cannot tell it
  from `1`).

  **What to do:** a document without `version: 1` is now refused by every
  import, lenient or not; documents exported by fancy-flow always carry it, so
  re-export or add `version: 1`. A strict `importWorkflow(doc)` (the default)
  behaves exactly as before.

### Fixed

- **The editor's Import button no longer wipes the canvas on a refused
  document.** It loaded `result.graph` whatever the import said, so with the
  version now refused leniently too, opening a versionless file would have
  replaced the canvas with an empty graph. A refused import (`ok: false` and an
  empty graph) is logged to the console and the canvas left alone. A graph that
  was read but carries an error, such as a node wired to nothing, still loads,
  as it always has: the editor is where that gets fixed.

## [0.69.1] - 2026-09-13

### Fixed

- **`showMinimap` drew an empty rectangle over the graph** (#15). Two causes,
  both reproduced in a browser with the reporter's four-node read-only graph:

  1. React Flow's `<MiniMap>` draws a node only when the node object the HOST
     passed has dimensions (`nodeHasDimensions(node.internals.userNode)` in
     @xyflow/react 12). The canvas itself draws from React Flow's internal copy,
     which is measured either way. `FlowViewer` never applies node changes, so
     its nodes never gained `measured`: the graph rendered and the minimap found
     zero nodes. `FlowCanvas` now records the sizes React Flow reports and
     supplies them to any node that arrived without its own; nodes a host
     measured, e.g. in `FlowEditor`, are untouched.
  2. With nodes drawn, React Flow's own dark defaults filled them #2b2b2b on a
     #141414 panel, which still read as empty. The minimap is now themed from the
     `--ff-*` tokens, and each node is filled with its kind's accent, the colour
     of its header.

  **Upgrade and do nothing.** Any `FlowCanvas` given static nodes gets a working
  minimap, including one embedded read-only in a chat message.

## [0.69.0] - 2026-09-12

### Added

- **Default executors for the five remaining deps-free builtins** —
  `manual_trigger`, `output`, `log`, `variable` and `switch_case` now run
  without a host wiring them, joining the four pure-logic kinds that already
  did.

  The kit's rule is that a kind ships schema + UI and the HOST wires the
  executor, so it controls where memory, network and model calls go. That is
  right for `api_request` and `llm_call`. It never applied to these five: they
  need no notifier, no store, no client and no network, and the PHP and Python
  twins have always shipped them. Leaving them out was omission, not a decision.

  The cost was measured rather than assumed. A connector lab running one
  WorkflowSchema on three engines had to hand-write `manual_trigger` and
  `output` for its Node lane while PHP and Python got them from the engine, and
  left a comment above them saying so — because a future parity failure on those
  two kinds would otherwise be misattributed to this package. Every host writes
  the same one-liners, slightly differently, and a parity suite then cannot tell
  "the runtimes disagree" from "the two hosts disagree".

  Ported from the PHP twin line for line, because parity is the contract: same
  WorkflowSchema in, same `RunResult.outputs` out. A "better" implementation
  here would be a divergence.

  **A host executor still wins** — `pickExecutor` consults the host registry
  first and falls back to the kind's own, so anyone who already wrote these
  keeps theirs, unchanged. There is nothing to do on upgrade.

  `wait`, `user_input` and `human_approval` deliberately stay host-wired. They
  look pure and are not: each halts a run, and how a run halts (a durable pause,
  a sleep, a queue re-drive) is the host's architecture rather than a default
  anyone can pick on its behalf.

  `switch_case` also emits a warning when an UNRESOLVED expression falls through
  to `default`, matching the twins. An expression that does not resolve becomes
  `""`, matches no case, and takes `default` — indistinguishable from a value
  that genuinely matched nothing, which is the expensive kind of silent
  mis-route. A literal miss does not warn, because it is visible in the config
  and warning on it would train people to ignore the one that matters.

### Fixed

- **The builtin kit's front-door comment was false.** It read "Every kind ships
  with schema + UI but NO executor", which was untrue for nine of thirty-one
  kinds — including `branch` and `transform`, exactly the ones a host reads that
  comment and then hand-writes. A wrong comment on a library's front door is
  worse than none: it is confidently actionable, and the action it prompts is
  wasted work.

## [0.68.0] - 2026-09-09

### Fixed

- **`showPalette` / `showPanel` now change the COLUMNS, not just the children**
  (#16). `.ff-editor` was a fixed `216px 1fr 300px` grid with the panes rendered
  conditionally, so `showPalette={false}` left the canvas in the 216px track
  with an empty 300px track beside it. The props were usable only in the one
  combination the media queries happened to produce.

  Which panes exist is now declared on the root — `ff-editor--no-palette` /
  `ff-editor--no-panel` — and the tracks follow from it. One source of truth for
  one fact.

- **The responsive rules measure the EDITOR, not the viewport.** They were
  viewport `@media` queries, and the editor is rarely the viewport: a consumer
  embeds it as a tab in one window and the body of another, so the query fired
  against a width it never had — too late in a narrow container inside a wide
  window, too early the other way. They are now `@container` queries against
  `.ff-editor` itself.

  Note for anyone extending them: **an element cannot answer its own container
  query**, which is why the queries size the panes and the modifiers set the
  track count, rather than re-declaring `grid-template-columns` inside the
  query.

- **A narrow editor gets smaller panes, never fewer.** The old rules hid a pane
  with `display: none`, which beats a prop that has no rule of its own — a host
  that rendered the pane and positioned it itself still lost it, and was
  carrying an override to undo ours. Worse, below 720px the palette was gone
  with nothing offering it back, so a narrow editor **could not have a node
  added to it at all**. That is not a smaller editor, it is a broken one.

### What you may have to DO

- **If you were overriding our `display: none`** to keep a pane the props said
  you wanted — `.your-shell .ff-editor__panel-wrap { display: flex }` — you can
  delete it. Nothing hides a pane any more.
- **If you relied on the editor auto-hiding panes below 1024px / 720px**, it no
  longer does; pass `showPalette` / `showPanel` from your own measurement. That
  is the point: the host decides which panes exist, and now has a supported way
  to say so.
- Everything else is unchanged. A host passing neither prop gets the same three
  columns it had.

### Security

- **vitest 3 -> 4.1.11**, closing GHSA-82fw-gwwq-j7x9 (Dependabot fancy-flow#10):
  path traversal / arbitrary file read via `@vitest/mocker`'s redirect-mock
  handling, vulnerable `>= 2.1.0 < 4.1.11`.

  **Development scope**, so nothing a consumer installs is affected — the reach
  is our own CI and machines. Fixed anyway: a path traversal in the thing that
  runs every test is a poor place to carry a known hole.

  A major runner bump, taken rather than pinned around because **nine repos in
  the kit already run vitest 4**, so the path was proven rather than
  speculative. All 895 tests pass unchanged, typecheck and build clean, and the
  `/engine` React-free artifact guard still holds.

  Worth recording for the rest of the sweep: `npm install` failed here with
  `Cannot read properties of null (reading 'edgesOut')` until run with
  `--legacy-peer-deps`, which is what CI already uses.

## [0.67.0] - 2026-09-09

### Added

- **`applyKindSchemaOverlay(overlays)` — a host's SERVER can now own a builtin's
  config schema, and the editor learns it.** This is the fix for the class that
  0.66.2 and 0.66.3 only made more reliable.

  fancy-flow has two kind registries. The PHP one lets a host decorate a builtin
  — drop the fields its platform manages centrally, add its own — and that
  decoration reaches the runtime and validation. **The editor never learned any
  of it**, because the palette is built client-side. A consumer hit exactly
  that: a field that existed, ran, and had no control in the config panel. Any
  host extending `llm_call`, `api_request` or `branch` on the server hit the
  same wall.

  ```ts
  applyKindSchemaOverlay([
    { kind: "llm_call", configSchema: [...fieldsWeKeep, powerLevelField] },
  ]);
  ```

  **`configSchema` REPLACES rather than merges**, deliberately: the motivating
  case is *drop seven fields and add one*, and a merge cannot express a removal.
  A `remove: string[]` beside a merge would be two mechanisms for one job whose
  interaction is the next bug.

  **It reports what it could not apply** — `{ applied, unknown, unapply }`. A
  server lists kinds a client may not have registered, and applying what matches
  while staying quiet about the rest is how a field goes missing with no error
  anywhere. That is the defect this mechanism exists to end, so it must not be
  reintroduced by the fix.

  Exported from the root, `/registry` and `/engine` — a headless consumer
  validates against these schemas too. `/engine` stays React-free.

### Why an overlay rather than sending whole kinds

  The obvious design is "serialise the server registry and build the palette
  from it". **It cannot work, and the reason is worth recording before someone
  tries it.** `executor`, `component`, `renderBody` and `icon` are functions or
  React. And the one that decides it: **`PortSpec` may be a FUNCTION of config**,
  and three builtins use that form.

  Those three looked like declarative list-expansions, which would have made a
  data format possible. **Two are not.** `switch_case` does a GROUP-BY — several
  match keys collapse onto one port and the label is their join. `subflow`
  branches on a derived mode and `unshift`s, so ordering carries meaning.
  Expressing that as data needs a mini-language with grouping, conditionals and
  ordering: a second implementation of logic that already exists, in a format
  nothing type-checks, which is the same disagreement one level down.

  So the split is **the server owns what a node is CONFIGURED with; the client
  keeps what a node DOES.** Not a compromise — every host extension anyone has
  asked for is a config change.

### Fixed

- **Overlays are stored beside the kinds, not on them**, so they survive
  `registerBuiltinKinds()`, HMR and a package upgrade. This is 0.66.2's finding
  one level up: builtin registration is not a one-shot event — it is exported,
  the root barrel calls it at import, and the four decorated kinds are
  registered twice on purpose. Pinned by a test, and mutation-verified: storing
  the patch on the kind makes it go red naming that exact mistake.

### Nothing to do

- Opt-in and additive. A host that never calls it behaves exactly as before.
  **What this does NOT do:** it does not register kinds (a kind must exist
  locally for its executor, ports and renderer — the overlay corrects its
  schema, it does not conjure one), and ports still cannot come from the server.

## [0.66.3] - 2026-09-08

### Added

- **`unregisterNodeKind(name)` — the supported way back to a builtin** after
  replacing it. Restores the builtin definition rather than deleting the entry
  (deleting leaves a worse state than before the override: the palette loses the
  node and the canvas renders raw kind ids), releases the host's claim so builtin
  registration owns the name again, resolves aliases like every other registry
  call, and returns whether it actually released anything — so a typo'd name is
  visible instead of a silent no-op.

  Exported from the root, `/registry` and `/engine`.

  **Why it was needed, and it is a fault in 0.66.2 rather than a new feature.**
  0.66.2's notes said "unregistering releases the claim". That was true of the
  closure `registerNodeKind` returns and **undiscoverable**: no named export
  existed, so a consumer reading the export list correctly concluded there was no
  such operation. They then hit the real problem — `registerBuiltinKinds()` had
  been their test-isolation reset, 0.66.2 correctly stopped it clobbering host
  registrations, and their isolation silently stopped isolating. They had to
  invent a snapshot-and-restore of their own.

  ```js
  // in beforeEach, instead of registerBuiltinKinds()
  unregisterNodeKind("llm_call");
  ```

### Fixed

- **The 0.66.2 entry's "Nothing to do" was wrong**, and is corrected in place
  below rather than quietly edited away. Anyone who used `registerBuiltinKinds()`
  for test isolation before 0.66.2 has broken isolation now, and got no failing
  build to tell them.

## [0.66.2] - 2026-09-08

### Fixed

- **A host's replacement of a builtin kind survives builtin registration.**
  Reported from production by a consumer whose `llm_call` extension was
  unauthorable in the editor while their server validated it happily.

  Replacing a builtin — `registerNodeKind({ ...getNodeKind("llm_call"),
  configSchema: [...] })` — is the only mechanism we offer for extending one,
  and it worked. Then any later builtin registration silently put the original
  back. No error, no warning; a field simply vanished from the palette.

  **It was ordering-dependent, which is what made it vicious.** Builtin
  registration is not a one-shot event: `registerBuiltinKinds()` is exported,
  the four kinds with renderers are registered twice on purpose, and since
  0.66.1 the root barrel calls it as an import side effect. So whether a
  consumer's override survived depended on which module their bundler evaluated
  second — a property they cannot see, test, or control, and which changes when
  an unrelated import is added.

  Builtin registration now steps aside for any name a host has claimed, rather
  than consumers being told to sequence their imports. `registerNodeKind` claims
  the name; the builtin kit refuses to overwrite it; a host can still replace its
  own registration as often as it likes (HMR depends on that), and unregistering
  releases the claim.

  **This is the protection `overrides` already had.** Presentation patches were
  deliberately kept in a separate map so they would survive re-registration —
  the comment there says so. Behavioural replacement had the identical problem
  and nothing marked the asymmetry.

  **Correction, added in 0.66.3:** this entry originally said "Nothing to do."
  **That was wrong.** If you used `registerBuiltinKinds()` to reset the registry
  between tests, it no longer restores anything a host has claimed, so overrides
  leak across tests — and it surfaces as a wrong assertion in a later, unrelated
  test rather than as a failure where the change is. Use `unregisterNodeKind()`
  (0.66.3). A consumer hit this within the hour of the release.

  Nothing to do in application code: every existing call keeps working, and this
  only stops registrations being lost. If you were sequencing imports to work
  around the bug, you can stop.

- **`registerBuiltinKinds()` no longer loses its own renderers.** It registered
  the four decorated kinds without first laying down the React-free table, so
  the flag stayed unset and the next read anywhere re-registered the plain table
  over them — dropping the renderers the function exists to attach. It now
  ensures the base table first.

### Added

- **`resetNodeKindsForTests()`** — empties the registry, builtins included. For
  tests asserting how host and builtin registration interact, which cannot be
  written against a registry still holding the previous test's kinds.

## [0.66.1] - 2026-09-06

### Fixed

- **`/engine` is React-free again** (#11). It promised "zero React" and pulled
  a 444 KB chunk carrying `react`, `react-dom` and `react/jsx-runtime` — in
  both the ESM and CJS builds. The exact edge was
  `engine.ts → registry/registry.ts → registry/builtin.ts → react`.

  It was a REGRESSION of a fix whose comment is still in `engine.ts`: that file
  imports from the module rather than the barrel precisely to stay React-free,
  and `registry.ts` later gained a `builtin.ts` import so the registry
  self-populates — which fixed an equally real bug (an empty registry renders
  raw kind ids on the canvas). Two correct changes collided, and nothing tested
  the property.

  The kind table moved to a React-free `builtin-kinds.ts`, which `registry.ts`
  self-populates from. `builtin.ts` now re-attaches the four renderers
  (`lane`, `terminal_lane`, `note`, `rich_user_input`) and the React root
  barrel registers them at import.

  **Nothing to do.** Every import path keeps working: `@particle-academy/fancy-flow`
  gives the same kinds with the same renderers, `/registry` is unchanged and
  still carries React, and `/engine` now hands a headless consumer all 31 kinds
  with schema, ports and executors — and no components, which is the right
  answer for a runtime with no DOM.

  Guarded by a test that walks the BUILT `/engine` graph and fails on any
  `react*` import. It has to assert on the artifact rather than the source:
  `rich-input.tsx` has only a *type* import from react, so a source grep calls
  it clean while the JSX transform injects `react/jsx-runtime` at build.
  A second test pins that a host-registered kind resolves regardless — proposed
  by a consumer who was worried the split might change WHEN the registry
  exists rather than only what is in it.

## [0.66.0] - 2026-09-05

### Added

- **`NodePalette` takes a `kindFilter`, so a host can offer a SUBSET of the
  vocabulary** (#14). Presentation-only, forwarded through `FlowEditor`, and
  deliberately the same contract `fieldFilter` has on `NodeConfigPanel` (#8) —
  one level up. A predicate over the full definition rather than a list of ids,
  because it has to serve custom kinds a host registered and kinds vendored in
  from the marketplace, whose names the palette cannot know.

  `categories` could not express this: a host that cannot RESUME a paused run
  has to hide `human_approval` / `user_input` / `rich_user_input`, and they sit
  in a category alongside things it wants to keep. The only prior lever was
  `overrideNodeKind` to re-categorise the host's OWN nodes until a category
  filter happened to exclude ours — distorting a host's taxonomy to work around
  a gap in ours.

  Host policy is applied BEFORE the search box, so a hidden kind cannot
  reappear the moment somebody types its name.

- **The four pure-logic builtins ship default executors** (#13): `branch`,
  `transform`, `merge`, `for_each`. **Host executors still win** —
  `pickExecutor` consults the host registry first — so anyone who already wrote
  these keeps theirs, unchanged. **Nothing to do.**

  The kit's rule that hosts wire executors is right for `api_request` and
  `llm_call`, where a default would decide something about the host's own
  infrastructure. It is much weaker for `transform`, which does no I/O at all:
  these four are pure functions of their inputs and config, with one correct
  answer and nothing to choose. Leaving them out meant every host
  reimplemented the same four from a schema with no reference to check against.

  They implement the **full** TypeScript schema, both authoring paths: the
  builders (`conditions[]` with `match`, `fields[]` with `mode`) that the
  editor emits by default, and the raw escape hatches (`condition`,
  `expression`) — with the escape hatch overriding, exactly as `branch`'s own
  field description promises.

  Two deliberate choices worth knowing: an unconfigured `branch` takes
  **false** (an empty `all` is vacuously true, which would send a half-built
  graph down the success path), and an unconfigured `transform` **passes
  through** rather than returning `{}` (silently emptying a payload breaks
  every node downstream with no clue where the data went).

### Added

- **Terminal lanes — drive a running terminal, including an agent TUI, from a
  workflow.** A `terminal_lane` owns ONE terminal for the length of a run: it
  opens when the first node inside it actually uses it, every node in the lane
  gets the same session (so `cd` persists and a TUI keeps its conversation), and
  it closes when the run finishes — **including when the run fails**. Membership
  is the canvas's own `parentId`, which already persists into the
  `WorkflowSchema`, so a headless runtime resolves exactly the grouping a person
  drew.

  Three nodes go inside one:

  - `terminal_run` — run a shell command and wait for its real **exit code**.
    A non-zero exit fails the run by default; turn `failOnNonZero` off to branch
    on the code instead.
  - `terminal_send` — type at whatever is running, without waiting. Presses
    Enter as a carriage return, which is what readline and Ink listen for.
  - `terminal_await` — wait until the output matches, with capture groups in
    regex mode.

  Matching runs against ACCUMULATED output with escape sequences stripped, so a
  pattern split across PTY chunks still resolves and you match what you see.
  Output that arrived before an await started is not lost. A match is consumed,
  so the same pattern does not resolve twice on one line. Matched, timed out and
  *the process exited* are reported as three distinct outcomes — collapsing the
  last two is how a dead shell gets reported as "timed out waiting for X".

  The PTY is a host capability (`registerTerminalHost`, on the `/registry`
  subpath), so core imports no native addon and a browser build is unaffected.
  There is deliberately no `waitForOutput` in the contract: matching is
  derivable from `onData`, and putting it there would mean every host
  implementing the same rule twice.

  **`fancy-flow-php` is intentionally excluded** — this needs desktop execution.

- **`@particle-academy/fancy-flow/terminal/fancy-term-host`** — a ready-made
  `TerminalHost` over `fancy-term-host`'s `PtyBackend`. It takes the backend as
  an argument rather than importing the package: `fancy-term-host` requires
  `node-pty` as a peer and imports it at module scope, so a dependency here —
  even a devDependency for types — would put a native build in every fancy-flow
  install, browser consumers included. **fancy-flow gains no new dependency.**

- **`capabilityStatus()` reports `terminal`.** A graph with a terminal lane and
  no host fails part-way through a run, which is precisely what asking up front
  is for.

### Fixed

- **A node kind that ships its own executor is now reachable through
  `runFlow`.** `NodeKindDefinition.executor` has existed since `subflow` was
  written and `pickExecutor` never read it, so `subflow` and `llm_router` both
  declared an executor beside their schema that the engine could not reach: a
  consumer who called `registerBuiltinKinds()` and ran a graph containing a
  subflow node got `No executor registered for kind=subflow` about a kind that
  is registered and ships exactly the executor the message called missing.

  Host-registered executors still win, so a host that overrides a builtin is
  unaffected — this only adds a fallback where there was previously a failure.
  **Nothing to do.** If you worked around it by registering `subflowExecutor` or
  `llmRouterExecutor` yourself, that registration still takes precedence and can
  stay.

  It survived because both were unit-tested by calling the executor directly,
  which proves the executor works and says nothing about whether anything
  reaches it.

- **The README's builtin count is now checked against the registry.** It said
  27 while the registry held 28. The count and the per-kind list are both
  asserted by a test, because a hand-maintained mirror nothing compares is this
  kit's most repeated defect.

## [0.65.2] - 2026-08-28

### Added

- **Promise-backed UX effects can now be honest inline workflow steps.** Set
  `meta.<effect>.passThrough` to give the generated `ux_<effect>` kind an output
  port and emit its input after the effect settles; set `includeInputs` to pass
  the exact resolved port map to the host as `$inputs`. A modal effect can now
  keep a run paused until the person closes it, then let the graph continue,
  without wrapping the generated executor or duplicating flow state in the host.
  Existing effects remain terminal and receive config-only params unless these
  flags are explicitly enabled.

## [0.65.1] - 2026-08-27

### Fixed

- **`fieldFilter` now hides the filtered field's built-in validation issue as
  well as its wrapper.** Version 0.65.0 could remove a required control while
  leaving an impossible “is required” warning behind. Validation still runs
  against the complete registered schema; only the panel's presentation is
  filtered.

## [0.65.0] - 2026-08-27

### Added

- **`fieldFilter` on `NodeConfigPanel` and `FlowEditor`.** A host can now omit
  selected schema-driven controls without replacing the panel or forking a
  built-in node definition. The callback receives `{ node, kind, field }`; a
  `false` result removes the complete field wrapper, including its label and
  description. This is presentation-only—the registered schema and runtime
  behavior remain intact.

  ```tsx
  <FlowEditor
    fieldFilter={({ kind, field }) =>
      kind.name !== "@particle-academy/llm_call"
        || !["provider", "model", "credential"].includes(field.key)
    }
  />
  ```

  **What to do:** nothing unless your host currently replaces the entire config
  panel solely to hide controls; it can now use `fieldFilter` instead.

## [0.64.0] - 2026-08-26

### Added

- **`importWorkflow` now refuses a graph containing a node that cannot take part
  in it.** The TS twin of `fancy-flow-php` 0.48 — the two runtimes agree, so an
  editor no longer lets you draw a graph the PHP validator then rejects.

  Two shapes, both of which imported clean and then quietly did nothing. Both
  were MEASURED against the engine first, and neither of them fails:

  - **A floating node** — no inbound and no outbound edge. It is not skipped: a
    node with no incoming edge is a root, so the topo sort runs it. A three-node
    graph with one stray `log` executed `t,lonely,o`. It runs disconnected,
    receiving nothing from the graph and reaching nobody in it.
  - **An edge whose SOURCE is a terminal node** (`output`, `log` — the kinds
    declaring an empty output-port list). Measured: `t -> output -> log`
    imported clean and the `log` RAN, with `{{ input }}` resolving to `""`.
    `collectInputs` binds only when `"<sourceId>:<handle>"` exists, and a node
    publishing no ports never creates that key.

  **What may float:** a `note` (across every id it answers to), any kind
  categorised `annotation` or `layout` — a swimlane is never wired to anything,
  that is what a lane IS — and any kind the registry does not know. That last
  one is not a loophole: an unknown kind already produces its own issue, and we
  cannot know whether it is a step, an annotation or a lane, so claiming it must
  be wired would assert something unverifiable.

  New export from `@particle-academy/fancy-flow/engine`:
  `checkGraphConnectivity`, `mayFloat`.

### What a consumer must do

**Almost certainly nothing.** Only `importWorkflow` changed; nothing about
running a graph did, and `FlowEditor` composes graphs in memory rather than
through the importer, so authoring is unaffected until you load or validate.

Where you WILL see it: loading a saved document with a stray node now returns
`ok: false` with an error naming that node's id (or the edge id, for a
terminator edge), and every offending node is reported at once rather than one
per round trip. If a stray node was a comment, make it a `note`.

### Known divergence from the PHP twin

This importer PRESERVES node-level `outputs`; `fancy-flow-php`'s DROPS them
(leaving the kind to decide). So a document carrying an explicit per-node port
list is read differently by the two — here the node's own declaration wins, and
there the kind's does. Pre-existing, surfaced by writing this check, and
recorded rather than smoothed over.

---

## [0.63.0] - 2026-08-26

### Added

- **`tryResolvePath()` — telling "did not resolve" apart from "resolved to
  empty".**

  `resolvePath()` returns `null` both for a path that does not exist and for one
  that exists holding `null`, and at the interpolation layer that collapses
  further to `""`. In the reporting consumer's words: *"An unresolvable path
  yields `''`, so a wrong field is indistinguishable from an empty one at
  runtime."* A misspelled field renders as an empty string, which looks exactly
  like a field that is legitimately empty — worst on LLM-authored graphs, where
  the field name was guessed to begin with.

  Same shape as the `??` collapses in 0.60.0–0.62.0, one layer up. A second
  return channel rather than a cleverer sentinel, because **every sentinel is a
  legal value for somebody**: `""`, `null` and `false` are all things a real
  payload carries.

- **`evaluateExpression(template, context, { onUnresolved })`** and the same
  option on `evaluateConfig` — `"empty"` (today's behaviour, the DEFAULT),
  `"keep"` (leave the `{{ … }}` text so the failure is visible in the output
  without stopping the run), `"throw"` (refuse, with the path on
  `UnresolvedPathError`).

  **Do you have to do anything? No.** The default is unchanged and every
  existing call keeps its behaviour. Opt-in before default was the reporting
  consumer's own condition. Implemented identically in `fancy-flow-php` and
  `fancy-flow-py`, with the three test files mirroring each other case for case.

- `tryResolvePath`, `UnresolvedPathError`, `Resolution`, `UnresolvedPolicy` and
  `EvaluateOptions` are exported from **both** the root entry and `/engine`. A
  host resolving expressions does it inside its own executors, which is
  `/engine` territory — `OutputField` was declared there and not exported until
  0.47.1, and two shipped marketplace nodes imported it by name and only
  typechecked against source. Once is a bug; twice would be a pattern.

### Changed

- `resolvePath()` is now DEFINED in terms of `tryResolvePath()` rather than
  repeating the walk. No answer changes — two copies of a traversal agree right
  up until someone edits one of them, and nothing anywhere reports that.

## Versions 0.60.0 – 0.62.0 were tagged but NEVER PUBLISHED

Read this before looking for them on npm: **`npm install
@particle-academy/fancy-flow@0.61.0` will 404.** The registry went 0.59.0 →
0.63.0, and every change described in the three entries below reached consumers
in **0.63.0**.

What happened is worth recording, because the tooling behaved correctly
throughout. `publish.yml` fails a tag whose version has no `CHANGELOG.md` entry,
checked right after checkout, before anything is built — so all three publishes
were refused for exactly the right reason. Three red runs, and nobody was
looking at them. The gate was never the weak link.

The entries are kept at their own version numbers rather than folded into
0.63.0, because the git tags exist and someone reading `git log` needs to find
them. A preflight now runs the same assertion before `git tag`, which is the
only moment the failure is still preventable.

## [0.62.0] - 2026-08-26 — tagged, not published (see above)

### Added

- **`emits: "input-map-merged"` — merging the input MAP is not merging the
  payloads**, and one keyword was covering both.

  `manual_trigger` and `schedule_trigger` merge the raw input map; `merge` unions
  each port's PAYLOAD. Those coincide only at an entry point, because
  `collectInputs` seeds an entry node FLAT and keys every other node by handle.
  Give a `schedule_trigger` an inbound edge and it emits `{cron, timezone, in:
  {…}}` — the single keyword over-permitted `{{ in.<upstream field> }}` when the
  real path is `{{ in.in.<field> }}`.

  **Nothing to do.** This is a DECLARATION about existing behaviour; no node
  changed what it emits. Named by the reference consumer, who found the boundary
  by reading `inputs` in both shapes rather than by reading the relation
  description.

## [0.61.0] - 2026-08-26 — tagged, not published (see above)

### Fixed

- **A port bound to NULL was treated as an ABSENT port.** Reading an input fell
  back to its default when the port held an explicit `null`, so a null `in` did
  not yield null — it yielded every input the node had.

  Worse than the wrapper leak below it, and for a specific reason: the wrapper
  was visibly odd, while an inputs map is PLAUSIBLE. It looks exactly like real
  data, so a downstream node reads fields from the wrong place and nothing looks
  wrong anywhere.

  The fallback itself is right and stays — a trigger has no `in` edge. Only the
  ABSENT case may fall back now. **The rule: `??` is safe only where null is not
  a legal value**; key presence is the only correct test.

  Found by the consumer asking whether the CAUSE had been fixed or only the
  symptom.

## [0.60.0] - 2026-08-26 — tagged, not published (see above)

### Fixed

- **A branching node whose payload is NULL emitted the wrapper downstream.**
  The two port sugars unwrapped asymmetrically: `Port.only` yielded `null`,
  while `Port.branch` fell back to the whole wrapper object — so a downstream
  node received `{branch: "x", value: null}`, two fields no kind declares, while
  the fields it does declare were absent.

  **Do you have to do anything?** Only if a node of yours was reading the
  wrapper's `branch`/`value` keys off its input, which was never intended.

## [0.59.0] - 2026-08-26

### Added

- **Runs the shared `flow/kind-declaration-surface` table** — 20 cases asserting
  every runtime declares the same things about the same kinds: field SETS and
  `emits` relations, not behaviour.

  **This runtime is the SPECIFICATION for that table, not a peer.** It ships no
  executors, so its declarations are the contract a conforming executor must
  satisfy — and they are the only ones that cannot be checked against code. PHP,
  Python and Rust each ship executors and can fall back to reading their own
  source; here there is nothing to fall back to, which makes this table the only
  verification these declarations have.

### Fixed

- **`@particle-academy/fancy-conformance` was pinned at `^0.13.0`** and had been
  frozen six minors behind. A caret on a `0.x` admits only that minor, so
  `npm update` reported success while installing nothing, and every shared table
  added since 0.13.0 reached this runtime never — including the one this release
  adds.

  A conformance dependency has to TRACK, unlike a normal dev dependency where a
  caret pin is deliberately the version the suite was built against. The whole
  point of this one is that new shared rows arrive and fail whichever runtime
  drifted; frozen, it stays green on the rows it already had and slowly stops
  checking.

## [0.58.0] - 2026-08-26

### Added

- **`emits` — how a kind's output RELATES to its input.** The half a field list
  cannot express, and the reason a consumer was reimplementing our executors'
  semantics in a static analyser with nothing to fail when they changed.

  `outputShape` answers *which fields*; `emits` answers *where they come from*.
  `EmitsRelation` is `"input" | "inputs-merged" | \`expression:${string}\``, or a
  function of config for a kind whose relation depends on how it is configured.

  **The config key is part of the value.** `transform` reads `expression`,
  `variable` reads `value` — a consumer hardcoding "the field called expression"
  has copied our knowledge one level down, which is the thing this removes.

  Declared: `branch`, `switch_case`, `output`, `human_approval`,
  `manual_trigger` (`input`); `variable` (`expression:value`); `transform` and
  `merge` (functions of config); `schedule_trigger` (`inputs-merged`, composed
  with its own `cron`/`timezone` list).

### Two rules this design needed, both from a consumer reading executors

- **A relation with no destination can only express a TOP-LEVEL merge.** `wait`
  returns `{ waited, duration, input }` — it **nests** its input under a key, so
  `emits: "input"` there would make a reader accept
  `{{ in.<any inbound field> }}` at top level, which resolves to nothing at run
  time. `wait` keeps a static list with an opaque `input` field and no relation.
  Read the executor and ask *merge or nest* before assigning one.

- **`merge` in `concat` mode declares NO relation and no field list.** It emits
  a list, whose elements are not addressable as top-level fields; `[]` would
  claim "emits no fields", which is false and would refuse every reference.
  Under-claiming is free.

  `schedule_trigger` moved the other way for the same reason: its partial
  `["cron","timezone"]` list was unsafe only while nothing could say the inputs
  also merge. With the relation declared beside it, the two are complete
  together.

- `webhook_trigger` deliberately declares nothing: its choice is **data**-
  dependent (`inputs.payload ?? inputs`), not config-dependent, so no relation
  is honest.

## [0.57.0] - 2026-08-26

### Added

- **Five more builtin kinds declare what they emit** — `llm_router`, `notify`,
  `webhook_out`, `wait`, `log` — bringing the declared set to ten alongside
  `api_request`, `embed_search`, `for_each`, `llm_call` and `user_input`.

  **What a declaration means here is not what it means in the PHP twin, and the
  difference matters.** This package ships NO executors; a host supplies them.
  So `outputShape` here is the **contract a conforming executor must satisfy**,
  not a description of code in this repo. The PHP twin ships its executors, so
  the same declaration there describes real behaviour — which is why these rows
  were read line-by-line from those executors rather than invented.

  For a host: if your `notify` executor returns something other than
  `{ sent, channel, to, message }`, the declaration is not wrong — your executor
  is not conforming, and anything reading the shape will mislead an author about
  your graph.

### Deliberately still undeclared

- `branch`, `switch_case`, `output`, `transform`, `merge`, `manual_trigger`,
  `webhook_trigger`, `human_approval`, `variable`, `schedule_trigger`. They emit
  what arrived, so their shape is not knowable from the kind alone, and
  undeclared is the honest answer — read it as *unknown, do not refuse*, never
  as *emits nothing*. A test asserts they stay that way.

  `schedule_trigger` is the sharp case: the reference executor merges its inputs
  into the TOP level, so a partial list of `["cron","timezone"]` would make a
  validator **refuse every merged-in key**. A partial static list on a merging
  kind is a false-rejection generator.

## [0.56.0] - 2026-08-25

### Changed

- **`migrateSchema()` gained a real step table** — and, more importantly, its two
  twins gained the seam at all.

  This runtime always migrated; `fancy-flow-php` and `fancy-flow` (Python)
  compared the version and **errored on any mismatch**. So the day schema v2 was
  cut, every stored Op would have hard-failed to import on both SERVER runtimes —
  which is where durable runs RESUME. A run parked on a human approval would have
  become unresumable, and it could only ever be fixed BEFORE the bump: afterwards
  the graphs are already unreadable by the very code meant to migrate them.

  All three now carry the identical shape. `migrateSchema(schema, steps?)` walks
  a table keyed by the version each step upgrades FROM, with three rules: a
  **past** version migrates forward; a **future** version is left ALONE, because
  guessing what a later schema means is worse than the version check reporting
  it; and a **gap** in the table is left alone for the same reason.

  **What to do: nothing.** `MIGRATIONS` is empty because v1 is current, so every
  document passes through untouched. Purely additive: `migrateSchema` keeps its
  old single-argument signature.

  The `steps` parameter is load-bearing rather than decorative — with only v1 in
  existence there is no old document to migrate, so a seam tested against the
  built-in table is a check that **cannot fail**, and would pass identically
  against the no-op this function used to be.

## [0.55.0] - 2026-08-25

### Added

- **`RunOptions.entryNodes` — run only the trigger that actually fired.** Names
  the live entry points; everything reachable only from the others is skipped.

  A graph may hold more than one trigger — a `manual_trigger` for hand-testing
  beside the event trigger that runs it for real — and a trigger has no inbound
  edges, which **is** the readiness rule. So every trigger's branch ran on every
  run, whichever one fired.

  The triggers themselves were harmless; everything downstream of the ones that
  did not fire was not. Measured in production against the PHP twin: an empty
  payload winning a race into a shared `transform`, and — with no workaround — a
  `user_input` on the manual branch executing during an **event**-triggered run,
  parking it to ask a person for data the event had already supplied. From
  outside, that reads as the event trigger being ignored.

  ```ts
  await runFlow(graph, executors, onEvent, { entryNodes: ["evt"] });
  ```

  **What to do: nothing.** Omitting it behaves exactly as before, and that
  compatibility guarantee is row `0101` of the shared table.

  Two edges worth knowing, both pinned: **`undefined` is not `[]`** — unset runs
  every entry point, an empty array says none is live and runs nothing; and
  naming a node that HAS inbound edges names no entry point, so nothing runs.
  Validate your ids if you want a typo to be loud — the runtime cannot tell one
  from a deliberate empty selection.

  Pinned by `flow/entry-points` in `@particle-academy/fancy-conformance` (7
  rows), written as a specification before any runtime implemented it. Verified
  red: removing the gate fails exactly 5 of the 7, and the same 5 fail in the PHP
  and Python twins — which is the shared corpus doing its job rather than three
  runtimes each re-deriving a paragraph.

## [0.54.0] - 2026-08-25

### Added

- **`humanFieldRenderers` — opt into react-fancy controls in the pause form.**
  A new `<FlowEditor humanFieldRenderers={…}>` prop, keyed by canonical field
  type, with a ready map exported from
  `@particle-academy/fancy-flow/fields/react-fancy`:

  ```tsx
  import { humanFieldRenderers } from "@particle-academy/fancy-flow/fields/react-fancy";

  <FlowEditor … humanFieldRenderers={humanFieldRenderers} />
  ```

  A renderer returning `null` **declines** that field and falls through to the
  built-in, so a partial map is safe to spread — the same convention the config
  panel's `fieldRenderers` already uses.

  **Why this is opt-in rather than the default.** react-fancy is an OPTIONAL
  peer and `HumanPrompt` ships in the main entry, so importing it there would
  make a standalone `npm install @particle-academy/fancy-flow` fail to resolve
  at import time, and would bypass the `--ff-*` token layer hosts theme
  `.ff-editor` with. The built-ins stay native and themed; nobody who does not
  want react-fancy pays for it. Purely additive — **existing code needs no
  change.**

  Two types are deliberately NOT claimed by the shipped map, each for its own
  stated reason: `datetime`, because react-fancy's `DatePicker` is date-only and
  would silently drop the time half of the value; and `time`, because
  `TimePickerProps` is a closed interface of nine props with **no `id` and no
  `data-*` passthrough**, so it cannot carry the two handles every control in
  this form owes — the `id` its `<label htmlFor>` points at, and the
  `data-ff-field` an agent drives the surface by. Both fall through to built-ins
  that do carry them. The `TimePicker` half is a **react-fancy finding**, not a
  fancy-flow limitation.

### Fixed

- **Two tests could fail as `Test timed out in 5000ms` under parallel load.**
  `core-nodes` and `rich-input` each `await import()` a large module graph, and
  vitest's timeout covers the cold TRANSFORM of everything that graph pulls in —
  measured well past five seconds on a loaded machine. Both now declare 30s
  explicitly, with the reason at the call site.

  Worth fixing rather than re-running: a timeout is indistinguishable from a
  real failure in CI, and a red build that goes green on retry is how a suite
  stops being trusted. Found independently twice in one session, by two people
  who were not looking for it.

## [0.53.0] - 2026-08-25

### Added

- **The User Input form understands far more type names, and can author them.**
  `date`, `datetime`, `time`, `email`, `url`, `tel` and `password` are now real
  controls, alongside the existing text / long text / number / select / switch.
  Each also accepts the spellings people and peer runtimes actually write —
  `boolean`, `bool`, `checkbox`, `toggle` for a switch; `enum`, `choice`,
  `dropdown`, `radio` for a select; `integer`, `int`, `float`, `decimal` for a
  number; `string`, `long_text`, `multiline`, `paragraph` for the text pair;
  `datetime-local`, `timestamp` for datetime. Matching is case-insensitive, and
  a name that is still unrecognised renders as text rather than disappearing.

  All twelve are selectable in the node's config panel, so nothing here is
  reachable only by hand-editing workflow JSON.

- **A Select field can finally be given its choices.** The `user_input` node's
  field editor gained a `Choices` control (value on the left, what the person
  sees on the right). The runtime also accepts the two shorthand shapes that
  turn up in hand-written and agent-emitted configs: bare strings
  (`["small", "large"]`, the same shorthand `choices` already accepts elsewhere
  in this package) and a plain `{ value: label }` map.

- `humanFieldType`, `humanFieldOptions`, `HUMAN_FIELD_TYPE_ALIASES` and the
  `HumanFieldType` / `HumanFieldOption` types, exported beside `humanInputFields`
  for hosts rendering their own pause form. The pure vocabulary now lives in
  `src/components/FlowEditor/human-fields.ts` — a React-free module, because
  `builtin.ts` reads it and `builtin.ts` is on the `/engine` entry's import path.

### Changed

- **A field declared with a type name that used to be ignored now resolves in
  that type.** This is the fix below seen from the consumer's side, and it is
  the one thing worth checking. A field declared `boolean` previously rendered
  as a text box and resumed the run with whatever was typed — commonly the
  string `"true"`; it now resumes with the boolean `true`. Likewise `integer`
  and `float` now resume with a number rather than a string.

  **What to do:** if a downstream node or expression was written to cope with
  the string a mis-rendered field used to produce — `{{ $json.agree == "true" }}`
  or a `parseInt` on the way in — simplify it to compare against the real value.
  Nothing breaks if you leave it in the `==` form. Fields declared with the five
  names that already worked (`text`, `textarea`, `number`, `select`, `switch`)
  behave exactly as before.

- A `number` field whose `default` was written as a string (`"5"`) now starts
  the form as the number `5`, so an untouched number field no longer resumes
  the run with a string.

### Fixed

- **The User Input form rendered every field as a plain text box, whatever type
  it declared.** The normalizer accepted exactly five literal type names and
  coerced everything else to `text`, so a field declared `boolean`, `date`,
  `email` or `enum` reached the person as free text.

  This is worse than it looks. The value that resumes a paused run is whatever
  that box collected, so the run continued with the right key and the wrong
  type, and nothing downstream could tell — because a string is a perfectly
  good string.

- **A `select` with no choices fell through to a text input**, quietly turning a
  constrained field into a free-text one. It now stays a select and says
  "No choices configured", so the authoring mistake is visible instead of
  collecting an unconstrained value the next node was told to expect from a
  fixed list.

- **Bare-string select options rendered as blank rows.** The renderer read
  `.value` and `.label` off each entry, which on a string is `undefined` — a
  dropdown of empty options.

- **The form's controls had no `id` and no `data-ff-field` handle**, so a label
  click focused nothing and an agent driving the pause form had to guess at the
  DOM. Every control now carries both, keyed by the field rather than its
  position, with ids scoped per modal instance so two prompts on one page never
  collide. Same convention as `NodeConfigPanel`.

- **The variable picker reported every User Input field as `string`.** It now
  reports the type the form actually resolves — `number` for a number field,
  `boolean` for a switch — so `{{ $json.age }}` is no longer described as text
  while the run hands the next node a number.

  Date, time and datetime fields are reported as `string` on purpose: the form
  resolves the input's ISO-ish `value`, not a `Date`.

## [0.52.0] - 2026-08-25

### Fixed

- **A node could run the WRONG executor, silently.** When `node.type` and
  `data.kind` named two different registered kinds, the alias step resolved
  `data.kind`'s ids **first** — so this graph:

  ```js
  { id: "n1", type: "llm_call", data: { kind: "output" } }
  // executors: { "@particle-academy/llm_call": …, "@particle-academy/output": … }
  ```

  ran the **output** executor. Note what that means: the correct executor was
  registered, under the node's own declared kind, and sat there unused.

  Nothing reported it and nothing could — running the wrong executor and running
  the right one look identical from outside, because the graph still completes
  and still produces a value. It surfaced only when the shared table was written.

  **The rule now: `node.type` is authoritative when it names a registered kind,**
  and `data.kind` does not contribute. Otherwise `data.kind` decides — which
  keeps the ordinary xyflow pattern working, where `type` is a RENDERER name
  (`"fancyNode"`) and the real kind travels in `data`.

### Changed

- **BREAKING (narrow): a node whose `type` names a registered kind no longer
  falls back to `data.kind`.** It fails closed instead — which is the fix above.

  **What to do: almost certainly nothing.** This only changes behaviour when
  `type` and `data.kind` disagree *and* `type` names a real kind — and in that
  situation you were getting the other kind's executor, so any graph relying on
  it was relying on the bug. Everything else is untouched: `data.kind` with no
  `type`, `data.kind` with a renderer `type`, per-node id bindings, alias
  resolution in both directions, and the `*` fallback all behave exactly as
  before, each pinned by a row in the shared table.

  If you *were* depending on `data.kind` overriding a real kind in `type`, set
  `type` to the kind you actually want, or use a per-node binding keyed by the
  node's id — which has always taken precedence over both.

- **The resolution order and the failure message are now ONE list.**
  `executorLookupIds` is the rule, and `pickExecutor` walks it. Its docblock
  already claimed the two were shared while `pickExecutor` re-implemented the
  walk beside it; they agreed until the precedence changed, and then the error
  named an id the lookup no longer tried. The existing
  *"the ids the message lists are the ids the lookup actually tries"* test caught
  it. Prose next to a check is not the check.

  The message no longer says `and the wildcard "*"` as a suffix, because `"*"`
  is now part of the list it prints. If you were regex-matching that exact
  phrase, match the quoted ids instead.

### Added

- **`flow/executor-resolution` is run here**, from
  `@particle-academy/fancy-conformance` — 14 rows over the
  `node id → kind → *` order, alias resolution in both directions, and failing
  closed. The `0200` rows are skipped for the PHP and Python twins on a
  structural ground stated per row: their `FlowNode` is flattened, with no `data`
  slot for a second opinion, so the precedence question cannot arise there.

- **`flow/workflow-props` is run here too — it never was.**
  `src/runtime/workflow-props.ts` said in its own docblock that this suite "is
  the table all three run"; the PHP and Python twins ran it and this side did
  not, so the runtime whose behaviour the goldens describe was the one runtime
  not checked against them. The implementation turned out to be correct; it was
  simply unverified. No behaviour changed.

- The `@particle-academy/fancy-conformance` devDependency moved `^0.4.0` →
  `^0.12.0`. A caret on a `0.x` range locks the MINOR, so the pin sat eight
  releases back while looking deliberate — and the suites added since were not
  in the installed tarball at all, which is why the test above could not have
  been written.

## [0.51.1] - 2026-08-25

### Fixed

- **An executor keyed by a kind's NAMESPACED id did not resolve when the node
  carried an unrecognised `data.kind`.** `resolveKindId("manual_trigger")`
  returns `@particle-academy/manual_trigger`, so keying a registry by what that
  function hands you is the natural thing to do — and it was the one spelling
  that failed. Only the bare name worked.

  `pickExecutor` resolves a kind NAME (`data.kind ?? node.type`) and then tries
  every id that kind answers to. Both halves were right; the bug was committing
  to ONE name. A node typed `manual_trigger` carrying
  `data: { kind: "trigger" }` made `getNodeKind("trigger")` return null, so the
  alias loop never ran and `node.type`'s aliases were never tried.

  **That input is not unusual authoring — it is what the TYPE REQUIRES.**
  `TriggerNodeData` is `BaseNodeData & { kind: "trigger" }`, and every member of
  the `FlowNodeData` union pins `kind` to a category literal the same way
  (`trigger` / `action` / `decision` / `output` / `note` / `subgraph`). So every
  node authored against the published types carried a `data.kind` that disabled
  the fallback. The reporter established this after the fix shipped; an earlier
  draft of this entry called it "easy to write", which understated who was
  affected.

  Both names are now resolved. `data.kind` is still preferred; it no longer
  silently disables the fallback.

- **The failure now names the ids it LOOKED FOR.** It said
  `No executor registered for kind=<node.type>`, so a mis-keyed registry
  reported a kind as missing when it existed and was registered under one of its
  other ids. It now lists every key it tried and the wildcard, and a test
  asserts each listed id genuinely resolves — an error naming keys that were
  never checked is worse than one naming none.

  Reported by an outside consumer building a trading advisory system, who noted
  it read as a missing package rather than a mis-keyed one. It nearly escaped a
  second time: my first repro used `data: {}`, which falls back to `node.type`
  and passes, so I reported it as not reproducible. Their exact graph caught it.

## [0.51.0] - 2026-08-25

### Added

- **Workflow props — a workflow now DECLARES what it accepts.** `graph.inputs`
  is a list of `{ name, type?, required?, default?, description? }`, and callers
  pass a flat object BY NAME via the new `RunOptions.props`.

  **What this replaces was silence.** `initialInputs` is keyed by NODE ID, so a
  caller had to know the trigger happened to be called `t` — renaming that node
  broke every caller while the graph stayed perfectly valid, and nothing
  reported it. And nothing declared what a workflow accepted at all, so a
  **misspelled key was not an error**: the value sat unread, the node saw
  nothing, and the run reported success with output that was quietly wrong.

  Now an unknown key, a missing required value and a wrong type each **fail the
  run**, and they fail it **before any node executes** — a workflow whose third
  node needed the misspelled value would otherwise have done two nodes of real
  work (sending, writing, charging) before discovering the call was malformed.

  Props reach nodes two ways, because either alone leaves a hole:

  - **Entry nodes are seeded by bare name**, so a graph reading `{{ topic }}` on
    its trigger keeps working when a caller moves from `initialInputs` to props.
    Nothing about existing graphs changes.
  - **Every node gets `$props`** when the workflow declares inputs, so a node six
    hops downstream reads `{{ $props.topic }}` without the value being threaded
    through every edge in between. This needed **no change to any expression
    resolver**: `$props` is an ordinary key and `resolvePath` already walks
    dot-paths against the inputs object.

  Neither reach ever clobbers — a value from an edge or from `initialInputs`
  wins, on the same rule the source-node-id alias follows.

  **Nothing to do on upgrade.** A graph that declares no `inputs` behaves
  exactly as before and carries no `$props` key at all; passing `props` to one
  is an error rather than a silent no-op. `initialInputs` is unchanged and not
  deprecated — it is still the right tool for seeding a specific node.

  Pinned by `flow/workflow-props` in `@particle-academy/fancy-conformance`
  (21 cases), which `fancy-flow-php` and `fancy-flow` (Python) run from the same
  file. The table was written ALONGSIDE this implementation rather than after
  it, so the other two runtimes were built against a published specification.

## [0.50.0] - 2026-08-24

### Added

- **A node's inputs are now addressable by the SOURCE NODE'S ID**, alongside the
  port, whenever the edge declared no `targetHandle` (fancy-flow-php#8).

  ```
  {{ in.text }}    // still works, unchanged
  {{ n2.text }}    // now works too
  ```

  **The failure this closes is silence, not inconvenience.** Authors reach for
  node ids — it is how every graph tool addresses nodes, and it is the first
  thing an assistant generating a graph writes. That resolved to nothing, and
  *nothing failed*: an unresolvable path yields an empty string, so the node
  ran, the run reported success, and the damage was output that was quietly
  wrong. The reporting consumer shipped a `document.md` containing the literal
  text of its own template, on a green run, and found out when a human opened
  the file.

  `targetHandle` is unchanged and remains the mechanism for reading something
  other than the immediate predecessor. The model was never wrong — the obvious
  spelling just meant nothing.

  **Strictly additive.** The alias is written only for edges that named no
  handle (an edge that named one said what it meant), and never over a key
  already present from the host's initial inputs or an earlier edge. A dead
  branch contributes nothing, as before.

  **What you must do: nothing.**

## [0.49.0] - 2026-08-24

### Added

- **Per-node status messages.** A node may carry `startingMsg` / `stoppingMsg`
  in its data; the engine announces them around that node's execution as a new
  `node-message` run event:

  ```
  start:Starting the deep analysis
  end:Analysis complete
  start:Saving report
  ```

  Opt-in per node — a node with neither field says nothing, because most nodes
  in a graph are plumbing and narrating all of them buries the steps a person
  actually follows. Authored in `NodeConfigPanel` beside label and description
  (they apply to any kind, so no kind has to opt in), carried through
  `exportWorkflow` / `importWorkflow`, and surfaced by `useFlowRun` as a
  `message`-level feed entry plus a `nodeMessages` map.

  **`stoppingMsg` fires only when the node SUCCEEDS.** A completion message
  printed after a throw tells a human the opposite of what happened, in the
  part of the UI they trust most. Skipped and resumed nodes stay silent too:
  neither did the work.

  Kept out of `node-status.text` deliberately — that already carries "skipped",
  "resumed", "lane" and raw error strings, and a progress feed cannot be asked
  to guess which of those are addressed to a person.

### Fixed

- **`subflow` now runs its child against the parent's registry** rather than
  `config.executors ?? {}` — which meant an EMPTY registry unless the graph
  happened to carry one. A host kind resolved at top level and vanished one
  level down; worse, a host that had REPLACED a builtin (adding tenancy,
  budgeting or token accounting to `llm_call`) got the package's version inside
  the child. The same graph behaved two ways depending on nesting depth, and
  nothing reported it, because an unregistered kind fails closed with no
  outputs.

  Reported against the PHP twin as `fancy-flow-php#7`; the TS engine had the
  same defect with a worse default, found by checking rather than assuming
  parity.

  The registry now rides on the executor context (`ctx.executors`), so any
  executor that starts a nested run inherits it without opting in.
  `config.executors` still layers on top.

  **What you must do: nothing**, unless you were relying on a child having no
  executors, which was not a documented guarantee and could not be
  distinguished from the bug.

## [0.48.1] - 2026-08-22

### Fixed

- **An executor bound to a node's KIND now runs.** `pickExecutor` read
  `node.id`, then `node.type`, then the kind's aliases — and never looked at
  `data.kind`.

  Every other reader in the package resolves `data.kind ?? node.type`: the
  schema's own `kindName`, `FlowViewer`, `FlowEditor`, `connection.ts`,
  `subflow-cycle.ts`, `use-flow-run.ts` and `availableVariables`. This lookup
  was the lone exception, so **a graph carrying its kind in `data.kind` — which
  the schema explicitly supports — resolved to the `*` fallback or to nothing.**

  Nothing threw. An unregistered kind fails closed with no outputs, which is the
  correct default and precisely what made the miss silent: a kind-only registry
  never fired, and the run simply produced nothing.

  **What a consumer must DO:** nothing. `node.type` is still consulted first, so
  a graph that works today resolves exactly as before — preferring `data.kind`
  would have re-pointed working graphs, which is why it is the fallback rather
  than the preference. If you have been setting `type` purely to make your
  registry fire, you no longer need to.

  Reported by the Genie team integrating the package, who found it by RUNNING
  the engine rather than reading it.

## [0.48.0] - 2026-08-20

### Added

- **`./connectors` — the authoring surface every connector node shares.**
  `defineConnectorKind`, `connectionFields`, `summarize`, `ingredients`, plus
  `ConnectorMeta` / `ConnectorDomain` / `ConnectorRole` / `SandboxKind` and
  `DOMAIN_ACCENT`.

  It existed only as vendored source in the flow-node marketplace
  (`_connector/ui/connector.ts`). That is right for a NODE — a copy costs a
  consumer no dependency — and impossible for a PACKAGE, because a package
  cannot import vendored sandbox source. So every connector package had to carry
  its own copy of a file only this repo can correctly change, which is the "a
  copy cannot be upgraded" problem those packages exist to avoid.

  It lives here rather than in `fancy-connector-core` because it builds a node's
  `ConfigField[]` and `NodeKindDefinition` — flow concepts. The runtime owns the
  wire and deliberately knows nothing about flow; putting this there would force
  a non-flow consumer to install an editor to make an HTTP call.

  **What a consumer must DO:** nothing. The vendored `_connector` node is
  unchanged and keeps working. If you were carrying a copy, you can now
  `import { defineConnectorKind } from "@particle-academy/fancy-flow/connectors"`
  and delete it.

  Raised by Weaver, which was emitting a verified copy into every generated
  provider package.

## [0.47.1] - 2026-08-20

### Fixed

- **`/engine` now exports `OutputField` and `OutputShape`.** It declared them —
  `NodeKindDefinition.outputShape` is built from them — but did not re-export
  them, so the `.d.ts` rollup emitted them under a mangled internal name. The
  types were present in the shipped artifact and unreachable by the name a
  consumer would write.

  This already broke shipped code. Two marketplace nodes —
  `stripe-payment-intent` and `resend-email-send` — do
  `import type { NodeKindDefinition, OutputField } from "@particle-academy/fancy-flow/engine"`.
  They typecheck inside the sandbox, where they resolve from SOURCE, and failed
  against the published package, which is the only place a consumer ever
  resolves them from. Vendoring either into a real project did not compile.

  **What a consumer must DO:** nothing. This is purely additive — if you already
  worked around it by re-declaring the type locally, you can delete that now.

  Found by Weaver compiling generated packages against the published artifact.
  No test in this repo could have caught it: they all import from `src`.

## [0.47.0] - 2026-08-19

### Fixed

- **The builtin node kinds now register however you import the package.** They
  were registered by a bare statement in the root entry, so they existed only
  as an import side effect of that one file. Anyone arriving another way got an
  EMPTY registry -- the `/engine` and `/registry` subpaths, or a root import
  TypeScript erased because it took only types
  (`import { type FlowGraph } from "@particle-academy/fancy-flow"`).

  An empty registry does not throw. `getNodeKind()` returns null, `FlowViewer`
  falls down its title chain, and the card renders the raw kind id --
  `@particle-academy/llm_call` where a name belongs. Nodes carrying their own
  `data.label` still looked perfect, so it presented as "custom nodes work,
  builtins are broken" rather than as a registry problem.

  The registry now populates itself on first use. Measured through the
  `/engine` subpath: 0 kinds before, 27 after. **Consumers do nothing** -- if
  it worked, it still works; if you saw raw ids, they are names now. Hosts that
  replace a builtin via `registerNodeKind` are unaffected: that call ensures
  the kit first, so your registration still lands on top.

- **A node's own `label` now beats the kind's generic name in `FlowViewer`.**
  The chain was `kind?.label ?? node.data?.label`, so a graph whose nodes were
  deliberately named "Fetch order", "Summarize" and "Respond" listed as "API
  Request", "LLM Call" and "Output" -- and every `llm_call` in a flow rendered
  as the same word. **Visible change:** viewers of graphs whose nodes carry
  labels will now show those labels. Nodes without one still show the kind
  name, exactly as before.

- **`sideEffects` no longer claims the impure entries are pure.** `package.json`
  listed only `**/*.css`, which tells a bundler every JS module is
  side-effect-free -- including the two entries that register on import
  (`index`, and `rich-input` via `registerFancyCmsForRichInput()`). Declared
  properly, with a test that fails if a new import-time registration is added
  without listing its entry.

### Added

- `ensureBuiltinKinds()` -- idempotent registration of the builtin kit, exported
  from the root and from `/registry`. `registerBuiltinKinds()` is unchanged and
  still forces a re-register (HMR).

## [0.46.0] - 2026-08-19

### Added

- **`RunIdentity` — a stable run/step identity on the execution context, so a
  node that WRITES can send an idempotency key.** `ctx.run` is new, and
  `ctx.run.stepKey(ctx.node.id)` is the key.

  Until now `ctx` was `{ node, inputs, emit, abort, depth }`, and nothing in it
  could produce a key that is the same on a retry and different on a different
  execution. So every writing connector shipped `unsafe-to-replay` with no key
  at all — meaning **a timed-out payment could never be retried**, because
  retrying it would charge the card a second time.

  What identifies a step is deliberately **not** `(run, node)`: a node
  legitimately runs many times in one run — once per subflow invocation, once
  per loop iteration an executor drives. So the key is the run key plus the
  *path of invocations* that led here, plus an optional occurrence:
  `run_9f2c:billing/pay#3`. `attempt` is carried on the identity and is
  **deliberately absent from the key** — that is the whole point, and the
  conformance table has a pair of rows asserting it.

  `isReplaySafe(windowSeconds, now)` answers the other half: providers forget
  keys (Stripe after 24h), and past that window resending the key and sending a
  fresh one BOTH write twice. A caller must refuse, loudly, rather than choose.
  Attempt 1 is always safe, which is what lets a run park on a human gate for a
  week and then write.

  Pinned across TypeScript, PHP and Python by
  `shared/flow-run-identity` in `@particle-academy/fancy-conformance` (25 rows).

  *Consumer action: none required.* `ctx.run` is optional and `undefined` when
  a host passes no `run` option — existing executors compile and behave
  unchanged. To enable safe retries of a writing node, pass
  `runFlow(graph, executors, onEvent, { run: myStableRunKey })`. It is
  **deliberately not defaulted**: a key minted per call changes on every
  whole-run retry, which is the exact failure it exists to prevent, so a host
  that has not thought about it gets an honest `undefined` rather than a
  plausible-looking key that double-charges.

- **`resumeOutputs` on `RunOptions` — resume a run from checkpoints.** A node
  listed there is **republished, not re-executed**: the stored value goes back
  onto the same ports so downstream routing reproduces exactly what it did the
  first time. `fancy-flow-php` and the Python runtime have always had this; the
  TypeScript engine was the odd one out, which is why it had no durable driver.

- **`@particle-academy/fancy-flow/durable` — step-wise execution. One job per
  node, and a human gate that holds no worker.**

  `runFlow` executes a whole graph in one call, which is right for the editor
  and wrong for anything durable: an approval would occupy a worker for as long
  as the person takes to answer, and a worker killed mid-run loses every node
  that completed during the attempt.

  The new entry splits a run into steps. A queue adapter wraps exactly two
  operations — `advance()` (what is unblocked?) and `runNode()` (claim, execute,
  checkpoint) — and owns nothing else. **An adapter contains no workflow logic
  at all**; if it needs to know what a port is, the seam is in the wrong place.

  - `Coordinator` — the driver. `runToCompletion()` drives both operations
    in-process and is a real durable runner, not a demo: with a persistent store
    it survives a crash exactly as a queued run does.
  - `NodeClaimStore` + `InMemoryClaimStore` — the claim is a **unique
    constraint, not a check**. Two workers racing for a node produce a no-op,
    not a double run, and an `owner` token lets a job's own retry re-enter its
    claim instead of deadlocking against the row it wrote itself.
  - `Frontier` — the engine's rule asked from the other end: a node runs when
    every predecessor has SETTLED and at least one incoming edge is ACTIVE. It
    **reads** activated ports off the engine's own `node-output` events and
    never recomputes them.
  - `replayUpTo` — runs one node *through* `runFlow`, fenced to that node, with
    completed nodes fed back as `resumeOutputs`. Routing stays the engine's.
  - `RetryPolicy` — per node. `sideEffects: unsafe-to-replay` is pinned to one
    attempt whatever `tries` says.
  - `Submissions` + `durableUserInput` / `durableApproval` — fail-closed human
    gates. A gate pauses because it IS a human node, never because its input
    port happens to be empty, and recording an answer for a node the run is not
    parked on THROWS rather than storing a write nobody reads.

  This is the TypeScript member of a design the other two runtimes already ran:
  `fancy-flow-php`'s `per_node` queue driver and `fancy_flow.durable`. Same
  model, node for node — see
  `.ai/plans/fancy-flow-run-identity-and-steps.md`.

  *Consumer action: none.* A new subpath adds a capability; `runFlow` is
  unchanged and still the right call for the editor, a CLI, and a test.

### Changed

- `subflow` pushes the invoking node onto the identity path when a run has one,
  so a node inside a child graph cannot share an idempotency key with a
  same-named node in the parent, or with the same child invoked from a different
  parent node. *No consumer action.*

## [0.45.0] - 2026-08-14

### Added

- **`findSubflowCycle` — refuse to SAVE a subflow loop, instead of discovering it mid-run.** Exported from `@particle-academy/fancy-flow/engine` (zero React, so a server or worker can call it too).

  ```ts
  const loop = await findSubflowCycle(graph, resolver, "Daily Planner");
  // ["Daily Planner", "Digest", "Daily Planner"]  — or [] when safe
  ```

  `subflowExecutor`'s depth cap stays and remains the right backstop — it is the only thing that catches a loop created from the other end, when someone edits B after A was saved. But it fires mid-run, by which point every node *above* the subflow has already executed on each pass, side effects included, and the author gets an opaque failure from deep inside a run. The editor is where an author should be stopped, which is why this exists on the TS side and not only in the PHP runtime.

  It takes the host's resolver because schema validation sees one graph at a time, and A → B → A is made of two individually valid graphs. Async resolvers are awaited.

  Three behaviours worth knowing, each of which would otherwise refuse a good graph or miss a bad one: a **diamond is not a cycle** (membership is tracked per path); **version pins are distinct**, so `A@1 → A@2` is not a loop on its own; and it **descends into an inline `subgraph`**, which cannot cycle by itself but can contain a `subflow` that does. An unresolvable ref or a resolution failure counts as safe — refusing a save for a missing child would block authoring a parent before that child exists.

  **What you must do:** nothing. It is additive and nothing calls it for you; call it before persisting a graph if you want loops refused at the door.

  Parity with `FancyFlow\Analysis\SubflowCycle` in `particle-academy/fancy-flow-php` 0.17.0 (fancy-flow-php#5).

## [0.44.0] - 2026-08-12

### Added

- **`response_schema` on `llm_call`, and `data` in what it emits** (#6). Set a
  JSON Schema on the node and the runtime asks the provider for schema-valid
  JSON, emitting the *parsed* value as `data` — so a downstream field can say
  `{{ $json.data[0].title }}` instead of parsing a string out of `text`.

  The execution half lives in `fancy-flow-php` 0.15.0 (`StructuredOutput`), per
  the usual split: this package declares the kind, the PHP runtime runs it.

  **`data` is declared conditionally**, as a function of config. It is on the
  wire only when a schema was set, so declaring it statically would offer
  `{{ $json.data }}` in the variable picker on every `llm_call` in the kit,
  including the ones that emit nothing of the sort. A suggestion that resolves
  to `null` at runtime is worse than no suggestion — the picker is exactly what
  gave the author confidence in it.

  **What to do:** nothing. `llm_call` without `response_schema` is unchanged —
  same config, same `text` / `usage` / `raw`, and the picker offers exactly what
  it did before.

## [0.43.2] - 2026-08-11

### Security

- **`{{ }}` is now parsed by scanning, not by a regular expression** — finishing
  the ReDoS fix 0.43.1 started (CodeQL `js/polynomial-redos` #3).

  0.43.1 removed the ambiguous `\s*` around the capture, which killed CodeQL's
  first witness. It immediately produced a second one (`'{{{{a'` repeated), and
  that is the informative part: a GLOBAL lazy scan for a delimiter that never
  arrives is quadratic by construction — O(n) start positions, each scanning
  O(n) forward — and no pattern tuning removes it.

  `indexOf` does not backtrack. Every character is visited a bounded number of
  times, so the parse is linear by construction rather than by careful
  pattern-writing, and there is no next witness.

  Behaviour is unchanged down to the corners, verified against the PHP twin
  side by side: `{{a}}{{b}}` still resolves to `null` (the old pattern was
  `$`-anchored, so its lazy capture grew to `a}}{{b`), `{{` and `{{a` stay
  literal, `{{}}` is null. `shared/expr` passes on both runtimes.

  **Consumers do nothing.**

## [0.43.1] - 2026-08-11

### Security

- **Fixed a polynomial-ReDoS in `{{ }}` parsing** (CodeQL `js/polynomial-redos`,
  alerts #2 and #3 — both introduced by 0.43.0, an hour earlier).

  The patterns were `\{\{\s*([\s\S]*?)\s*\}\}`. The `\s*` on either side of the
  lazy capture is ambiguous with it: given a string that opens `{{` and never
  closes, the engine tries every split between "whitespace the `\s*` matched"
  and "whitespace the capture matched". On `'{{{{' + ' '.repeat(60_000)` that is
  not a slowdown — the test suite ran past **ten minutes** before it was killed.

  Reachable rather than theoretical: templates come from workflow config that an
  agent or an API caller can author, so `evaluateExpression` takes untrusted
  input by design.

  The `\s*` was never load-bearing — `resolvePath` trims its argument and always
  did, so the padding was being stripped twice. Removing it fixes the ambiguity
  and changes nothing: `shared/expr` passes row for row on both runtimes.

  **Consumers do nothing** beyond upgrading. Same inputs, same outputs, same
  whitespace tolerance.

  The PHP twin keeps its `\s*` deliberately — PCRE returns in 0ms on the same
  input (measured), so the flaw is specific to the JavaScript engine, and the
  two still resolve identically.

## [0.43.0] - 2026-08-11

### Added

- **`evaluateExpression` / `truthy` / `resolvePath` / `evaluateConfig` - the
  TypeScript twin of `FancyFlow\Nodes\Support\Expr`.** The `{{ }}` grammar the
  editor now autocompletes has existed only in the PHP runtime since it shipped;
  this side had no evaluator at all.

  **OPT-IN, and `runFlow` does not call it.** The JS runtime hands node config to
  your executor verbatim, so every host that uses `{{ }}` today already resolves
  it itself. Resolving inside `runFlow` would interpolate a SECOND time over
  values those hosts had already substituted - silently, and only for graphs
  whose data happens to contain `{{`. Call it where you want it:

  ```ts
  import { evaluateExpression } from "@particle-academy/fancy-flow";
  const url = evaluateExpression(node.data.config.url, inputs);
  ```

  **Consumers do nothing.** Nothing resolves that did not resolve before.

  `truthy` mirrors PHP's rules rather than JavaScript's, because the graph is
  authored once and may run on either side. The two disagree exactly where a
  workflow lives: `"0"`, `"false"` and `[]` are truthy in JS and falsy here.

- **`shared/expr` conformance, actually running.** Both runtimes read the same
  20-row table from `@particle-academy/fancy-conformance`, imported from the
  INSTALLED package rather than a sibling checkout - the conformance repo's own
  runner notes record why that distinction matters.

## [0.42.0] - 2026-08-11

### Added

- **`{{ }}` variable autocomplete in `NodeConfigPanel`, aware of what is actually
  reachable at that node** (#5). Typing `{{` in an expression field opens a
  picker of the variables the node can really see, inserts on select, and
  supports arrow-keys / Enter / Escape.

  The list comes from the UPSTREAM node's declared output, so a node after an
  `llm_call` offers `$json.text`, and a node after a `user_input` offers the
  field keys that step's author defined. Only DIRECT predecessors are consulted,
  because `in` is the value on the incoming wire - offering a grandparent's
  fields would suggest paths that resolve to nothing at runtime.

- **`outputShape` on `NodeKindDefinition`** - what a kind EMITS, as opposed to
  `outputs`, which describes wires. Nothing in the registry described the data
  on those wires, so a context-aware picker had nothing to read.

  Static, or a function of config. The function form is the important one: a
  `user_input` step emits exactly the keys its author typed, which no static
  list can know. Declared on `llm_call`, `api_request`, `embed_search`,
  `for_each` and `user_input`, each read off the fancy-flow-php executor that
  produces it and pinned by a test.

- **A `{{ }}` grammar reference** on every expression field, via
  `describeExpressionGrammar()`. It documents the four forms
  `FancyFlow\Nodes\Support\Expr` actually implements - dot-paths only - and says
  plainly that fancy-flow's own `runFlow` does not interpolate: it hands config
  to your executor verbatim, and the PHP runtime is what resolves these. A test
  fails if a form that is not a dot-path is ever added.

- **`graph` on `NodeConfigPanel` / `FlowEditor`** - what makes the picker
  context-aware. Optional: a panel composed without it still opens the picker,
  it can just only offer `{{ $json }}`.

- Public exports: `availableVariables`, `baseVariables`, `outputFieldsFor`,
  `describeExpressionGrammar`, `ExpressionField`, and their types.

### Changed

- `type: "expression"` fields now render `ExpressionField` instead of a bare
  textarea. **Consumers do nothing** - same value, same `onChange`, same
  `data-ff-field` handle; it gains a picker and a reference toggle.

## [0.41.0] — 2026-08-11

### Added

- **`/fields/react-fancy` — a real JSON editor for `type: "json"` config
  fields.** The built-in is a bare textarea; react-fancy ships a typed key/value
  editor and the panel had no way to use it.

  ```tsx
  import { reactFancyFieldRenderers } from "@particle-academy/fancy-flow/fields/react-fancy";

  <FlowEditor value={graph} onChange={setGraph} fieldRenderers={reactFancyFieldRenderers} />
  ```

  An opt-in subpath rather than a change to the panel, for the reason
  `panel-labels.test.tsx` already records: fancy-flow themes through a `--ff-*`
  token layer a host overrides on `.ff-editor`, while react-fancy's primitives
  are hardcoded Tailwind classes that read no custom properties. Building them
  in would trade the theming contract for a nicer widget. react-fancy stays an
  **optional** peer — a standalone install pays nothing.

  It claims **only** `json`, so handing the whole map over does not quietly
  replace controls it has no business replacing. Spread it to add your own:
  `{ ...reactFancyFieldRenderers, "trigger-filters": mine }`.

- **`fieldRenderers` on `FlowEditor`.** The seam existed on `NodeConfigPanel`
  and had no route through the editor, so the only ways to supply one were to
  abandon `FlowEditor` and compose an editor by hand, or replace the whole panel
  via `slots.panel`. It was real, correct, unit-tested and connected to nothing.

- **`keyMap` on a `json` config field** — declared types per path, as a JSON
  string (`{"retries":"integer"}`). Consumed by the editor above to pick a
  control per value and report contradictions; ignored by the built-in textarea,
  which has nowhere to put it. A string, not an object, so a kind definition
  still survives an MCP round-trip.

### Fixed

- **A `json` field silently discarded invalid input.** It parsed on blur and the
  `catch` block was empty but for a comment claiming the visual would revert. It
  could not: the textarea was uncontrolled, so the broken text stayed on screen
  while the config kept its previous value. The panel showed one document, the
  node ran another, and nothing anywhere said so — a missing comma reverted an
  edit invisibly, in exactly the two places a stray character is most likely
  (`api_request` bodies, `llm_call` input schemas).

  The parse error is now reported under the field (`role="alert"`,
  `aria-invalid`), the author's text stays put to be corrected, and unparseable
  text is still never written to config. Refusing to store garbage was right;
  doing it silently was not.

  **Consumers do nothing.** Valid JSON behaves exactly as before.

- **A `json` field carried no `id` or `data-ff-field`.** It was the one built-in
  the labelling pass missed, so the panel's `<label>` pointed at nothing and
  agents had no handle for it.

- **`repeater` and `keyvalue` had dangling labels.** Their containers never
  received the `id` the panel's `<label htmlFor>` was pointing at, so clicking
  the label focused nothing and a screen reader announced them unnamed. They now
  carry that `id`, `role="group"` and a `data-ff-field` handle. A `htmlFor`
  pointing at an id that does not exist is worse than no label — it reads as
  done.

## [0.40.4] — 2026-08-11

### Fixed

- **The canvas ran React Flow in LIGHT mode on a dark page.** `colorMode` was
  passed straight through, so a host that did not supply one got React Flow's
  own default — light — no matter what the surrounding app was doing.

  Our `ff-` styles still looked right, which is exactly what hid it: they hang
  off an ancestor `.dark`, so the nodes we style were fine while React Flow's
  layer underneath stayed light. Any node kind **without a registered type**
  falls back to React Flow's default node — a white box with unreadable text on
  a dark canvas — and edges, handles, the selection rectangle and the controls
  were light too. Observed on the live showcase: `.react-flow` carried the class
  `light` while `<html>` was `dark`.

  An unset `colorMode` now means **follow the app**: `data-theme`, then a
  `.dark` class, then the OS preference. `"system"` resolves the same way.
  Passing `"light"` or `"dark"` explicitly still wins — a canvas deliberately
  pinned against the page is a real use and is unaffected.

  It also **reacts** to a theme toggle. Flipping the theme changes an attribute
  on `<html>`, which triggers no React render by itself, so a one-shot read
  would have been right on load and wrong the instant anyone used the switch.

- **The dark token block never matched the canvas's own `dark` class.** The
  selector was descendant-only (`.dark :is(.ff-canvas)`), while `FlowCanvas`
  puts `dark` on its own root — so the class the component sets on itself, and
  which a comment there claims drives these tokens, did nothing. The selector
  now matches both.

  **What you must do:** nothing. A host on a dark page gets a dark canvas
  without wiring anything; one that already passed `colorMode` is unchanged.

## [0.35.0] - 2026-07-31

### Added

- **`NodeKindDefinition.sideEffects`** — declare whether a node of this kind is
  safe to run twice (`none` / `idempotent` / `unsafe-to-replay`), the same three
  values a marketplace manifest already carries.

  **No action needed** — optional and additive; every existing kind is unchanged.

  Closing a twin drift, not adding a feature. `fancy-flow-php` 0.10 had to lift
  this onto its own `NodeKind` because its per-node queue driver keys retry
  policy on it: an `unsafe-to-replay` node gets exactly one attempt whatever
  `tries` says, since a retried `git_pr_open` opens a second pull request. The
  field existed only inside manifest validation, which is install-time data a
  durable runner cannot consult mid-run.

  The twins declare the same kind metadata or they are not twins. This is
  declaration only: the in-process TS runner does not retry, so nothing here
  enforces it — a host's runner decides what to do with it.

## [0.34.0] — 2026-07-28

### Changed

- **`useFancyCmsForRichInput` is now `registerFancyCmsForRichInput`.** The `use`
  prefix was wrong: it registers a document engine and returns a dispose
  function — it is not a React hook and calls none. React reserves `use*` for
  hooks, so the name made `react-hooks/rules-of-hooks` report the module-scope
  call on import as a hook outside a component, and told any reader that hook
  rules applied to it.

  **No action needed.** The old name is still exported as a `@deprecated` alias
  and will not be removed in 0.x.

### Changed

- Widened the `@particle-academy/fancy-auto-common` requirement from `^0.1.0` to `>=0.1 <2.0`, so a
  sibling minor release is an upgrade and not a resolver conflict. **No action
  needed** — widening a range only adds candidates; the version you have today
  still resolves.

  A caret on a `0.x` range locks the MINOR, so this pinned a sibling at
  whatever it happened to be on the day it was written, and each sibling
  release then read as a conflict to the resolver rather than an upgrade.
  Nothing here was using an API the newer minors removed — the range was the
  whole problem.

## [0.33.3] — 2026-07-27

### Security

- **A marketplace manifest could hang whatever validated it** (ReDoS, CWE-1333,
  CodeQL `js/polynomial-redos`). The pattern `validateNodeManifest()` uses to
  reject version pins in `fancyDependencies[].package` / `.npm` / `.composer`
  was `(?:@|:)\s*[\^~>=<]*\s*\d`. The operator class can match nothing, so a run
  of *n* spaces could be divided between the two `\s*` in *n+1* ways — and with
  no digit following, the engine tried every one of them. Cost was **O(n²)**:
  a dependency declaring `npm: "@" + " ".repeat(200000)` took **30 seconds**,
  synchronously, on the thread that called it.

  That input is reachable by design. A manifest is third-party data — read off a
  marketplace package or a registry response — and `validateNodeManifest()`
  exists precisely to be pointed at strings nobody in this repo wrote. Anything
  validating submitted nodes (a registry, CI, the CLI, an MCP server) could be
  stalled by one field.

  **You have to do nothing.** The pattern was rewritten to
  `(?:@|:)\s*(?:[\^~>=<]+\s*)?\d`, which matches **exactly** the same strings —
  reaching the second whitespace run only *through* a non-empty operator run
  removes the ambiguity without narrowing the language. Verified exhaustively
  over every string up to length 4 in the relevant alphabet plus 400k longer
  random ones: zero divergence. Every pin that was rejected before is still
  rejected, and the `@scope/` prefix is still not mistaken for a version. The
  same 200k-character input now validates in under a millisecond.

  No length cap was added. Truncating input would have changed which manifests
  validate in order to hide a pattern that was still quadratic.

## [0.33.2] — 2026-07-27

### Fixed

- **Selecting a node blanked the editor** (React error #310, *"rendered more
  hooks than during the previous render"*). `<NodeConfigPanel>` called its two
  `useMemo`s **after** the `if (!node)` early return, so it ran no hooks with
  nothing selected and several with a node — a rules-of-hooks violation.

  **Upgrade from 0.33.1 immediately if you took it.** That release added a third
  hook, which is what tipped the latent violation into a crash on every node
  selection. Every hook now runs before every early return.

  Two regression tests cover the transitions that break it: no-selection → node
  → no-selection, and a node whose kind was never registered → a registered one.

## [0.33.1] — 2026-07-27

### Fixed

- **Every control in `<NodeConfigPanel>` was unlabelled and unaddressable.** The
  editor's source contained **zero `htmlFor`, zero control `id`s and zero
  `aria-label`s** — labels sat beside their inputs without being attached to
  them. Clicking a label focused nothing, and a screen reader announced the
  package's primary authoring surface as a column of unlabelled boxes.

  It also failed the suite's own **Human+ contract**, which asks that every
  interactive element carry a stable identity so an agent targets it instead of
  guessing at the DOM.

  Each control now carries an `id` its `<label htmlFor>` points at, plus a
  `data-ff-field` handle **keyed by the field** — so it survives a reordered
  schema, and an agent that stored a handle keeps writing to the same input.
  Ids are per-panel-instance, so two panels on one page cannot steal each
  other's label clicks.

  **Nothing to do.** No prop changed and no markup moved; controls gained
  attributes.

  `ConfigFieldRenderer` takes an optional `id`, supplied by the caller rather
  than generated internally so the panel's label can point at it. A custom
  `renderPanel` is unaffected.

- **`vitest.config.ts` collected only `.test.ts`, never `.test.tsx`** — so not
  one of the package's 21 React components *could* have a rendering test. A file
  testing a component would have been collected by nothing and counted as
  passing by omission. That is how the above shipped: nothing in the repo could
  see rendered output. `.tsx` is now included, and the 12 new tests fail against
  the previous code.

### Notes

These were **not** converted to react-fancy inputs, and the reason is worth
recording. fancy-flow themes itself through the `--ff-*` token layer a host
overrides on `.ff-editor`; react-fancy's primitives are hardcoded Tailwind
palette classes that read no custom properties, so a `<Button>` inside
`.ff-editor` would ignore `--ff-accent`. Converting would have broken a
documented theming contract, and forced react-fancy plus Tailwind on every
editor consumer, to fix a labelling bug. Hosts that *want* react-fancy controls
already have `renderPanel`.

## [0.33.0] — 2026-07-26

### Added

- **Node manifests can declare `fancyDependencies`** — the Fancy suite packages a
  node's source imports, so `fancy-cli` can tell a consumer what a node needs and
  offer the routes that actually exist.

  Kept separate from a plain npm dependency because the suite is polyglot and
  vendorable: the same capability ships on npm, on Composer, and as source you
  copy in. A bare `dependencies: ["@particle-academy/fancy-screens"]` can only
  ever produce `npm install`, which is the wrong answer in a Laravel app whose
  editor is vendored.

  ```json
  "fancyDependencies": [
    {
      "package": "fancy-screens",
      "npm": "@particle-academy/fancy-screens",
      "reason": "renders the generated schema",
      "requirement": "required"
    }
  ]
  ```

  **Nothing here carries a version, and the validator rejects one** — in the
  name (`…/fancy-screens@^0.4`), in a `composer` entry (`…:^0.9`), or as a
  `version` key. The suite ships additively and often, so a node that pinned at
  authoring time would be holding a project back a year later for a constraint
  nobody revisits. Compatibility stays in `runtimes[].engine`, where it is
  checked against the thing a node actually depends on.

  Additive: the field is optional, and every existing manifest keeps validating
  unchanged. **Nothing to do** unless you are publishing a node that imports a
  suite package.

## [0.32.0] — 2026-07-26

### Changed

- **BREAKING (node manifests): a runtime declares `files`, not `entry` /
  `package`.** Marketplace nodes are **vendored**, not installed —
  `fancy-cli add node` copies a node's source into the project the way it copies
  a component's, so it lands in the app readable, editable and diffable rather
  than hidden in `node_modules` or `vendor`. `entry` and `package` described an
  npm/Composer install that no longer happens, and a manifest carrying them is
  now rejected rather than claiming an install path nothing honours.

  ```jsonc
  "ui": ["ui"],                                    // the React surface, always copied
  "runtimes": {
    "ts":  { "files": ["js"],  "engine": ">=0.30.0" },
    "php": { "files": ["php"], "engine": ">=0.9.0" }
  }
  ```

  `ui` is a new top-level field, deliberately outside `runtimes`: the editor is
  React on **every** host, so a Laravel project needs the React kind and does not
  need the TypeScript executor. Fold the two together and a PHP host either loses
  its palette entry or gains a second implementation of a node it runs once.

  **What you must DO:** nothing unless you authored a node manifest — the
  registry served none before this. If you did, replace each runtime's `entry` /
  `package` with `files`, and move the surface to a top-level `ui`. The PHP twin
  changed in lockstep (`fancy-flow-php` 0.9.1); the two validators must agree or
  a manifest one accepts the other refuses.

## [0.31.0] — 2026-07-26

### Changed

- **BREAKING (feel, not API): the mouse wheel now zooms the canvas by default.**
  It used to scroll the page, with zoom parked on Shift+wheel. That is the wrong
  default for a canvas — every other node editor zooms on wheel, and the old
  behaviour made the canvas feel inert under the one gesture people reach for
  first.

  ```tsx
  <FlowEditor canvasProps={{ zoomOnWheel: false }} />   // back to the old feel
  ```

  With `zoomOnWheel={false}` the bare wheel scrolls the page again and
  **Shift+wheel** zooms — the sensible choice for a canvas embedded mid-page,
  where a reader scrolling past would otherwise get trapped.

  **What you must DO:** nothing, unless your canvas sits inside a scrolling page
  and you want the reader to scroll past it — then pass `zoomOnWheel={false}`.
  No prop was removed, and anything you passed explicitly still wins.

### Fixed

- **A zooming wheel no longer scrolls the page at the same time.** In the old
  Shift+wheel mode `preventScrolling` was `false`, so a zoom gesture zoomed the
  canvas *and* scrolled the page underneath it — the canvas jumped and the page
  moved, which reads as a broken component rather than a wrong setting.

  Both modes now hold the line: with wheel-zoom on, `preventScrolling` does it;
  with it off, a capture-phase handler swallows only the modified gesture, so
  the bare wheel still scrolls the page and Shift+wheel zooms without moving it.
  The three props only make sense as a set, so they are now produced together by
  an exported `wheelZoomProps()` — which is what the tests assert against, since
  mounting a canvas to check them would be testing d3-zoom through jsdom.

## [0.30.0] — 2026-07-26

### Added

- **`/engine` now exports the kind registry, React-free.** A headless consumer
  has to register node kinds and could not: the only door in was
  `@particle-academy/fancy-flow/registry`, whose barrel re-exports the
  `RegistryNode` component — so importing it to call one function dragged React
  into a queue worker, a CLI, or a node package's CI. The first marketplace
  package hit exactly this, failing a clean install with `Cannot find package
  'react'`.

  `registerNodeKind`, `getNodeKind`, `resolveKindId`, `kindIds`,
  `listNodeKinds`, `defaultConfigFor` and `validateConfig` are now available
  from `/engine`, alongside the `NodeKindDefinition` / `ConfigField` types:

  ```ts
  import { registerNodeKind, runFlow } from "@particle-academy/fancy-flow/engine";
  ```

  These are the **same** functions the editor uses — one registry with two doors
  into it, not a headless copy that can drift. A test now asserts against the
  built `dist/engine.js` that no React or `@xyflow/react` import survives
  bundling, because a source-level check would not have caught this either.

  **What you must DO:** nothing. `/registry` is unchanged and every existing
  import keeps working. If you were importing `/registry` from server or CLI
  code purely to register a kind, you can move that import to `/engine` and drop
  React from those dependencies.

## [0.29.1] — 2026-07-26

### Fixed

- **Golden fixtures no longer fail on key order.** `runFixtures` compared
  expected and actual values with `JSON.stringify(a) === JSON.stringify(b)`,
  which treats key **order** as if it were meaning. A node that spreads its
  input before its own fields — `{ ...incoming, applied: true }`, an ordinary
  thing to write — produced a different order than the fixture author wrote, and
  the case failed with a message showing two identical-looking objects. Found
  while writing the first third-party node package against this contract.

  Comparison is now structural: key order is ignored, array order still matters,
  and an `undefined` value still counts as absent (a fixture file can't express
  `undefined`, so that had to stay).

  **What you must DO:** nothing. Fixtures that passed still pass; some that
  failed for no good reason now pass. If you worked around this by hand-ordering
  a fixture's keys to match your executor, you can stop.

## [0.29.0] — 2026-07-25

### Added

- **`runCohort()` — the runs one trigger fires, as a group.** `runFlow` runs one
  graph, so a host that fans a single webhook, schedule, or record change out to
  several flows loops it — and a loop has no answer for the case that actually
  bites: one of those flows deletes or mutates the record they were **all** fired
  for. The rest then run against state that is no longer there and resolve
  `ok: true`, having done nothing. Nothing throws, nothing is logged, and the
  run list says success.

  `runCohort` runs the flows in the order you declared, one at a time, and
  re-checks a `guard` immediately before each — not at dispatch, because the
  whole hazard is what changed in between. A flow whose guard does not pass comes
  back `skipped: true` with a reason instead of running.

  ```ts
  import { runCohort } from "@particle-academy/fancy-flow/engine";

  const results = await runCohort([enrich, archive, notify], executors, undefined, {
    initialInputs: { t: { deal } },
    guard: async () => Boolean(await findDeal(deal.id)),
    reason: () => `deal ${deal.id} no longer exists`,
  });
  ```

  If `archive` deletes the deal, `notify` is skipped with that reason rather than
  notifying about nothing.

  Three policies: `serial-guarded` (default), `serial` (ordered, unguarded), and
  `parallel` (all at once — correct only when the fan-out shares no state). A
  guard that throws **fails closed** and skips: a skip is visible and re-runnable,
  a run over missing state is neither. A flow that *fails* does not cancel the
  cohort — "the flow before me threw" is not an answer to "is my input still
  there", and the guard gets asked either way.

  Exported from the root, `/runtime`, and `/engine`. The Laravel twin is
  `FancyFlow::dispatchCohort()` in `fancy-flow-php` 0.9.0, which is the same
  contract across a queue: same policies, same guard semantics, same fail-closed
  rule, with each run durable and handing on to its successor when it settles.

  **Nothing to do** — `runFlow` is untouched and every existing call keeps its
  exact behaviour. Reach for `runCohort` when a fan-out shares state.

## [0.28.0] — 2026-07-25

### Added

- **`./llm/prism` — a Prism-backed LLM adapter**
  ([#3](https://github.com/Particle-Academy/fancy-flow/issues/3)). Until now the
  only shipped adapter was `./llm/vercel-ai`, which made the Vercel AI SDK the
  de-facto default for anyone wiring up `llm_branch` — awkward in a stack that
  standardises on Prism and already executes LLM nodes through it server-side
  via `fancy-flow-php`.

  Prism is PHP, so there is nothing to import and **no SDK to install**: the
  adapter POSTs the routing question to a route you own, and that route answers
  it with `Prism\Prism`. Provider config, keys, fallbacks and token accounting
  stay in one place.

  ```ts
  import { usePrismForLlmBranch } from "@particle-academy/fancy-flow/llm/prism";

  usePrismForLlmBranch({ endpoint: "/api/flow/llm-route" });
  ```

  The endpoint receives the `LlmRouteRequest` as JSON and answers
  `{ port, reason? }` — the same shape `fancy-flow-php` already models, so **one
  route serves both** the editor's preview runs and server-side execution.
  Sends Laravel's `X-XSRF-TOKEN` and `credentials: "same-origin"` by default,
  since a session-authenticated POST fails on CSRF otherwise.

  It is the lighter of the two adapters: `/llm/vercel-ai` needs `ai` as an
  optional peer, this one needs only `fetch`. Verified in the build — the
  emitted `dist/llm/prism.js` imports nothing but fancy-flow's own chunk.

  A port the endpoint returns that was never declared **throws** rather than
  routing, because emitting on a port with no edge ends the branch silently
  while the run still reports success.

  **Consumers need do nothing** — `/llm/vercel-ai` is unchanged and core still
  imports no provider. Pick whichever adapter matches your stack, or keep using
  `registerLlmClient()` directly.

### Fixed

- **The "no provider SDK in core" guard now guards.** It read only
  `dependencies` and matched only `/openai|anthropic|prism|langchain/`, so it
  could never have caught the Vercel AI SDK (`ai`) and said nothing about
  *where* a provider is imported. It now also requires any provider peer to be
  optional, and asserts every provider import stays inside `src/llm/` — the
  property that actually encodes "core is a shuttle". No shipped code changed;
  core was, and is, clean.

## [0.27.1] — 2026-07-24

### Fixed

- **A merge point downstream of a decision received `undefined` instead of the
  live branch's value.** `#1` stopped the shared continuation node being
  *skipped*; it could still arrive with **nothing**. Inputs were collected by
  assigning every incoming edge in order, and a branch that never fired has no
  port value — so its `undefined` overwrote whatever the branch that *did* fire
  had already put on the same handle. Whether it bit depended purely on edge
  order: inactive-edge-last lost the value, inactive-edge-first kept it.

  This is the quiet kind: the run still reports `ok`, the merge node still
  executes, and it just silently operates on nothing. Any graph where two or
  more mutually-exclusive branches rejoin — decision/switch fan-in, the
  canonical "route, then continue" shape — was exposed.

  **Consumers need do nothing** — no API change, and a genuine parallel AND-join
  (where both inputs really are active) behaves exactly as before; there is a
  test pinning that. If you had worked around this by reordering edges or by
  re-deriving state inside the merge node, that workaround is now unnecessary.

### Security

- **postcss bumped to 8.5.23** (was 8.5.15), clearing
  [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) —
  path traversal in previous-source-map auto-loading (`sourceMappingURL`) that
  can disclose arbitrary `.map` files. postcss is a **build-time transitive** of
  `tsup` and `vite`, both devDependencies; it is not part of the published
  bundle. **Consumers need to do nothing** — this only changes this repo's
  lockfile. Fixed by an in-range update, not an `overrides` pin: every parent
  (`tsup ^8.4.12`, `vite ^8.5.6`, `postcss-load-config >=8.0.9`) already
  admitted the patched version.

## [0.27.0] — 2026-07-24

**Editor redesign + a themeable token layer.** The `<FlowEditor>` chrome is
refreshed to a cleaner, unified look, and every surface now resolves from a
`--ff-*` CSS custom-property layer so a host can retheme the whole editor without
fighting specificity.

### Added

- **`--ff-*` theme tokens.** Colors, surfaces, borders, radii, shadows, and the
  accent all come from custom properties defined on the component roots (with a
  light default set + a single dark override block). Retheme by setting them
  anywhere up the tree, e.g. `.ff-editor { --ff-accent: #ec4899; --ff-radius: 16px; }`.
  Dark mode still honors a `.dark` / `[data-theme="dark"]` ancestor and OS
  `prefers-color-scheme` (with the `.ff-canvas--light` opt-out).
- **Run feed header.** `<FlowRunFeed>` now renders a header (title + live event
  count + a "running" badge) above the scrolling body. New props: `showHeader`
  (default true), `title` (default "Run feed"), `running`. `<FlowEditor>` passes
  `running` automatically.
- **Richer config-panel header.** The `<NodeConfigPanel>` header now shows the
  kind's icon in an accent chip alongside the kind label and the node's name.

### Changed

- **The default editor look changed** — a unified bordered shell (palette ·
  canvas + toolbar + run feed · inspector share one frame), recessed palette /
  panel / feed surfaces, a themed (no longer hard-black) run feed, and refined
  buttons/inputs. **What a consumer must DO:** nothing to keep working; if you
  had overridden the old hard-coded `ff-*` colors, move those overrides to the
  `--ff-*` tokens (cleaner, and they cascade). Class names are unchanged.
- The run feed's scroll container is now `.ff-run-feed__body` (was the
  `.ff-run-feed` root). Only matters if you targeted the root's scroll directly.

## [0.26.0] — 2026-07-24

**User Input actually pauses for input now.** The editor gained a built-in
human-input modal, so a run through a `user_input` / `human_approval` node stops
and asks — no host wiring required.

### Added

- **Built-in human-input modal.** When a run reaches a `user_input` node,
  `<FlowEditor>` opens a form built from that node's `fields` config and BLOCKS
  the run until the person submits (the executor returns a Promise the engine
  awaits — the same pattern the headless runner already supported). A
  `human_approval` node opens an Approve / Deny modal and routes on the choice.
  These ship as **default executors** and are fully overridable — pass your own
  `user_input` / `human_approval` executor and it wins. An unconfigured User
  Input node (empty `fields`) still works: it falls back to a single text field.
  New `HumanPrompt` component + `humanInputFields()` helper are exported for hosts
  building their own run harness.

### Fixed

- **Config-less node cards no longer read "— configure in the panel".** A kind
  with no `configSchema` (Manual trigger, Output, …) has nothing to configure, so
  its card now renders as just its header instead of nagging to configure it. The
  prompt still shows for kinds that HAVE fields but none are filled in yet.

### Notes

- **What a consumer must DO:** nothing. If you already pass a `user_input` or
  `human_approval` executor it keeps winning; if you didn't, those nodes now
  prompt the user in-editor instead of erroring with "No executor registered".

## [0.25.0] — 2026-07-24

**Notes on the canvas.** A first-class `note` kind for documenting a flow —
sticky-note annotations that describe what each part does, for the people and
agents reading the graph. Notes are **visual-only and never reach a runner**.

### Added

- **`note` kind (`@particle-academy/note`, aliases `note` / `@fancy/note`).** A
  resizable sticky note with a `title`, `text`, and `color` (amber / sky /
  violet / emerald / rose / slate). Portless — nothing wires to it. Rendered by
  a new `NoteNode`; drag "Note" from the palette's new **Notes** section, or
  double-click a note on the canvas to edit it in place (edits go through the
  editor's undo pipeline). A note authored outside a `<FlowEditor>` (a read-only
  viewer) renders as static text.
- **New `annotation` node category.** Notes/labels/markup live here, separate
  from `layout` (lanes/pools). Both are visual-only; the palette groups
  annotations under **Notes**. `categoryAccent("annotation")` is a sticky yellow.

### Changed

- **The engine skips annotations, so a note's text never reaches a runner.** A
  note's config (its text) stays in the exported `WorkflowSchema` purely for
  people, editors, and MCP tools — `runFlow` walks straight past any node in the
  `annotation` category (and, as before, any node typed `note`). A note has no
  ports, so it can't feed data into another node either. **What a consumer must
  DO:** nothing — this only adds a skip for a category that didn't exist before.

### Notes

- Agents author notes through the existing bridge with **no change needed**:
  `flow_add_node` / `flow_update_node` handle the `note` kind like any other
  registered kind (title/text/color validate against its `configSchema`), and
  because notes are portless there is nothing to connect.
- A note's `title` / `text` / `color` round-trip through
  `exportWorkflow` / `importWorkflow` (they ride in `config`), as do its resized
  `width` / `height`.

## [0.24.0] — 2026-07-23

Release 5 — **data & polish**. Completes the G1–G15 capability push.

### Added

- **Reactive data flow (G12).** Set `reactive: true` on a kind and, during a
  run, its computed output is written back into `data.output` — the card shows
  the value live ("computing flows"). `useFlowRun` now tracks `outputs`; new
  `applyOutputsToNodes(nodes, outputs)` (chained after `applyStatusesToNodes`).
  Default off — non-reactive kinds are untouched.
- **First-class `colorMode` (G13).** `<FlowCanvas colorMode="light" | "dark" | "system">`
  is forwarded to React Flow's own chrome AND stamped as the shared `.dark` /
  light-opt-out class, so the kit's `ff-` styles theme in lockstep off one signal.
- **Helper lines + snap (G15).** `<FlowCanvas showHelperLines>` — alignment
  guides appear while dragging a node and it snaps to aligned edges. New pure
  `getHelperLines(change, nodes)` + a `HelperLines` overlay (ViewportPortal, so
  it tracks pan/zoom).

### Notes

- This is the final release of the capability push (`.ai/plans/fancy-flow-g3-g15-execution-plan.md`):
  G1 (agent-bridge hardening, PR) + G2–G15 all shipped.

## [0.23.0] — 2026-07-23

Release 4b — **auto-layout**, completing the swimlanes work (R4).

### Added

- **Auto-layout / "Tidy".** One click arranges the graph into a readable DAG via
  **dagre** — **bundled but lazy-loaded**, so consumers who never tidy pay
  nothing for it (verified: dagre is code-split out of the eager bundle), and it
  runs headlessly.
  - New `fancy-flow/layout` subpath: `autoLayout(graph, options)` →
    repositioned nodes (`direction` LR/TB/RL/BT, `nodeSep`, `rankSep`, `scope`).
  - `FlowEditorApi`: `autoLayout(options?)` and **`tidyLane(laneId)`** — a
    lane-scoped arrange that tidies just one swimlane's children. Both go through
    the commit pipeline, so they're a single undo step.
  - Toolbar "⤢ Tidy" builtin (`builtins.autoLayout`).
  - `AutoLayoutOptions` / `AutoLayoutDirection` types re-exported from the root
    (the `autoLayout` value lives on `fancy-flow/layout` to keep dagre lazy).

## [0.22.0] — 2026-07-23

Release 4a — **true swimlanes** (the headline). Auto-layout (G5) follows in 0.23.0.

### Added

- **Swimlanes.** A new `@particle-academy/lane` kind — a resizable, titled
  container (a `layout`-category node with its own `LaneNode` renderer). **Drop a
  node onto a lane to file it there** (`parentId` + `extent:'parent'`, converted
  to a lane-relative position); **drag it out to unfile it**. Lanes resize on the
  canvas; children render on top and move with the lane.
  - `FlowEditorApi`: `addLane(orientation?, title?)`, `assignToLane(nodeId, laneId)`,
    `removeFromLane(nodeId)`. Toolbar "▤ Lane" builtin (`builtins.addLane`).
  - **`NodeKindDefinition.component`** — a kind can now supply its OWN full
    renderer (not just a card body); `buildNodeTypes` uses it. This is the escape
    hatch lanes/containers need.
  - New `layout` `NodeCategory` (+ accent) and pure graph-ops: `sortNodesParentFirst`
    (applied at the FlowCanvas boundary — xyflow requires parents before children),
    `assignToLane`, `removeFromLane`, `stackLanes`.
  - **Runtime:** lanes are visual-only — never executed; edges cross lanes freely,
    so grouping never affects topology.
  - **Persistence:** lane size + each child's `parentId`/`extent` round-trip via
    the 0.21 schema fields.

### Notes

- Auto-layout (dagre) lands next in **0.23.0**; lane auto-arrange builds on it.

## [0.21.0] — 2026-07-23

Release 3 — **node chrome & persistence** — the groundwork swimlanes (0.22) need.

### Added

- **Resizable nodes.** A kind opts in via `NodeKindDefinition.resizable` —
  `true` or `{ minWidth, minHeight, maxWidth, maxHeight, keepAspectRatio }` —
  and gets drag-to-resize handles (xyflow `NodeResizer`). The resulting
  width/height are written onto the node and **persist** (see below). Resize
  handles are themed (light + dark); a resizable card drops the fixed max-width.
- **Per-node toolbar.** A kind opts in via `NodeKindDefinition.toolbar` — a
  render function shown while the node is selected (xyflow `NodeToolbar`) — a
  discoverable, agent-legible alternative to the right-click menu. Call
  `useFlowEditor()` inside it to reach the editor api.
- **The schema now persists visual layout.** `WorkflowSchemaNode` gains optional
  `parentId`, `extent`, `width`, `height`, `style`, and `exportWorkflow` /
  `importWorkflow` round-trip them. They're additive + optional — a runtime that
  only walks edges/ports (the PHP twin) ignores them, and an older reader simply
  drops them. This is the groundwork for swimlanes. New `migrateSchema()` seam
  for a future breaking bump.

### Fixed

- **`fancy-flow/registry` and `fancy-flow/schema` are now importable subpaths.**
  They were built by tsup but absent from `package.json` `exports`, so Node's
  restrictive resolution rejected them. Also **fixed the `fancy-flow/runtime`
  types path**, which pointed at a non-existent flat `runtime.d.ts` (the dts is
  nested) — `runtime` subpath consumers were silently getting no types.

## [0.20.0] — 2026-07-23

Release 2 of the capability push — **selection & editing**.

### Added

- **Multi-select bulk operations.** `FlowEditorApi` exposes the real xyflow
  multi-selection (`selectedIds`, `selectedNodes`) and acts on it:
  `duplicateSelected()` (copying the edges *between* the selected nodes),
  `alignSelected(edge)` (`left`/`hcenter`/`right`/`top`/`vcenter`/`bottom`), and
  `distributeSelected("h" | "v")`. Box-select / shift-click are already available
  through the inherited React Flow props (`selectionMode`, `selectionOnDrag`, …).
- **Copy / cut / paste.** `api.copy()` / `cut()` / `paste(at?)`, plus Ctrl+C /
  Ctrl+X / Ctrl+V and Ctrl+D (duplicate). Paste preserves the wiring *between*
  the copied nodes, offsets the result, and selects it. Backed by the new pure
  helper `cloneSubgraph(nodes, edges, { makeId, offset })`, which remaps every id
  (and any in-set `parentId`) and drops edges that would dangle.
- **Reconnectable edges.** Drag an edge endpoint to rewire it. The new endpoint
  is validated by the same `isValidConnection` rule from 0.18.0, so a
  type-incompatible reconnect is refused, and the edge keeps its id + label.
- New exported, reusable pure graph-ops (for hosts building custom editors and
  for the agent bridge, so both share one implementation): `cloneSubgraph`,
  `reconnectEdge`, `alignNodes`, `distributeNodes` (+ the `AlignEdge` type).

### Changed

- Nothing breaking — all additions.

## [0.19.0] — 2026-07-23

The first of five releases in the capability push (`.ai/plans/fancy-flow-g3-g15-execution-plan.md`) — the **trust layer** everything else builds on.

### Added

- **Undo / redo.** Every *committing* edit — add, delete, connect, config change,
  drag, import — is now reversible. `FlowEditorApi` gains `undo()` / `redo()` /
  `canUndo` / `canRedo`; the toolbar shows Undo/Redo buttons (`builtins.history`,
  default on) and Ctrl+Z / Ctrl+Shift+Z (also Ctrl+Y) work (ignored while a form
  field is focused, so native text-undo still works there). Granularity is
  intentional: a delete of a node **and its edges** undoes as one step, a drag is
  one step, and transient interactions (a drag in progress, selection) are not
  their own steps.
  - New building blocks, exported from the root and `fancy-flow/runtime`:
    `createHistory()` — a pure, React-free snapshot controller — and
    `useFlowHistory(flow)` — the commit/undo pipeline that wraps whichever
    mutation sink is active (uncontrolled hook or controlled adapter), giving the
    two-sink architecture the single interception point it lacked.
- **Staged deletes (`<FlowEditor confirmDelete>`).** When set, every delete path
  — keyboard (`onBeforeDelete`), the panel button, the context menu, and
  `api.deleteNodes` / `deleteEdges` — calls the gate first; a `false` return
  vetoes. Default is unchanged (delete immediately). This realizes the component
  contract's "agents propose, humans confirm" on the canvas itself.

### Changed

- **`UseFlowStateReturn` gains `setGraph(graph)`** — an atomic nodes+edges commit.
  Undo/redo restore and node-delete now go through it, which **fixes a
  controlled-mode bug**: `setNodes` then `setEdges` each closed over a stale
  `value`, so an op touching both (a delete) silently lost the nodes half.
  **What a consumer must DO:** nothing — unless you hand-implemented a
  `UseFlowStateReturn`, in which case add a `setGraph` (write nodes+edges in one
  commit; in React just call both setters).

## [0.18.0] — 2026-07-23

### Added

- **Connection validation from port types.** `PortDescriptor.type` has always
  advertised itself as being "for hosts that want to validate connections", but
  nothing consumed it — a text output could be wired into a number input, by a
  human or an agent. `<FlowCanvas>` now enforces it by default: a new connection
  is refused only when both the source-output and target-input ports declare a
  concrete, differing `type`. Untyped ports (and an `"any"` wildcard,
  `ANY_PORT_TYPE`) match anything, and self-loops are blocked.

  New exports (from the package root and `fancy-flow/registry`):
  `createConnectionValidator(getNodes, options?)` — a pure, React-free
  `isValidConnection` predicate; `defaultPortCompatibility` — the default rule;
  `ANY_PORT_TYPE`; and the `PortCompatibility` / `ConnectionValidatorOptions`
  types. The validator resolves ports through the same `resolveNodePorts` the
  canvas and runtime use, so a connection the canvas refuses is one an agent's
  future `flow_connect` refuses too — one rule, no drift.

  `<FlowCanvas>` gains a `validateConnections?: boolean | ConnectionValidatorOptions`
  prop (default `true`). Pass options to tune the rule (`compatible`,
  `allowSelfConnection`), or `false` to disable. A `FlowEditor` inherits this
  automatically.

  **What a consumer must DO:** nothing, unless your nodes declare typed ports —
  untyped graphs (the default) validate exactly as before. If you *do* set
  `PortDescriptor.type` and were relying on cross-type connections, either give
  the ports the `"any"` type, pass `validateConnections={false}`, or supply your
  own `compatible` rule.

## [0.17.0] — 2026-07-23

### Changed

- **Node delete moved from the `FlowEditor` toolbar into `NodeConfigPanel`.**
  Deleting a node is a property of the node editor panel now, not a bespoke
  toolbar button — so a developer composing their own editor from the exported
  `NodeConfigPanel` gets the delete affordance for free, and `FlowEditor` stays
  a thin composition of the same primitives (no drift between the two).

  `NodeConfigPanel` gains an `onDelete?: (node) => void` prop (and an optional
  `deleteLabel`); when set, it renders a "Delete node" button at the foot of the
  panel while a node is selected. `FlowEditor` wires it to delete the selected
  node, still gated by `builtins.delete`.

  **What a consumer must DO:** if you relied on the toolbar's `✕ Delete` button
  (or a `[data-action="delete"]` selector on it), it's gone — the button is now
  `[data-action="delete-node"]` inside the panel. Keyboard `Del`/`Backspace`,
  the right-click menu, and `api.deleteSelected()` are unchanged, so most
  consumers need do nothing.

### Fixed

- **Node cards no longer dump raw JSON.** A non-primitive config value (a
  `repeater` list, a `keyvalue` object) was rendered with `JSON.stringify`, so a
  User Input node showed `Fields: [{"key":"answer",…}]` on its card. Values are
  now summarised for a glance — an array shows its item names (or a count), an
  object shows a field count — and never as JSON.

## [0.16.0] — 2026-07-20

All of this comes from the MOIC Suite consumer's review of 0.15.0 — the only
consumer actually running the split (TS editor, PHP execution). They found a
design flaw in the manifest within hours of it shipping.

### Changed

- **BREAKING: the engine range moved into each runtime.** One `fancyFlow` range
  could not express the split — it cannot say *"needs ts >=0.15 **and** php
  >=0.7"*. A package supporting both runtimes would install cleanly against a
  host whose **other** runtime was too old: the 0.9.0 failure shape wearing a
  manifest.

  ```jsonc
  "runtimes": {
    "ts":  { "entry": "dist/executor.js", "engine": "^0.16" },
    "php": { "package": "acme/fancy-flow-salesforce:^0.1", "engine": "^0.8" }
  }
  ```

  **What to do:** if you wrote a manifest against 0.15.0, move `fancyFlow` into
  each runtime as `engine`, and change each entry from a bare string to
  `{ entry | package, engine }`. A leftover top-level `fancyFlow` is now an
  explicit error rather than ignored, because silently it means "no engine
  constraint at all". Nobody had published against the old shape — it existed
  for four hours — which is exactly why it was worth fixing now.

- **BREAKING: `capabilities` is a map, not a list.** `["llm"]` becomes
  `{ "llm": "required" }`. A bare list cannot say whether the node works without
  one, and `required` is checked at **author** time so an editor can grey the
  node and name what the host never registered — instead of it installing
  cleanly and silently no-opping mid-run. `checkCapabilities` now returns an
  error for a missing required capability and a warning for a missing optional
  one.

- **BREAKING for implementers: `WorkflowResolver` takes a version.**
  `resolve(ref)` becomes `resolve(ref, version?)`, and may return a
  `WorkflowResolutionFailure` as well as a graph or null.

  A workflow another workflow depends on is an **interface, and interfaces need
  pins**. Without one, a parent goes on calling `invoice-triage`, someone edits
  that child, and the parent runs different logic *having reported success the
  whole time* — correct-looking, no error, wrong behaviour. Before this **no
  host could implement pinning**, because the node had no way to ask and the
  resolver no way to receive.

  `missing` and `version-mismatch` are distinct on purpose: reporting a mismatch
  as "not found" sends an author hunting for a workflow that is sitting right
  there, and a mismatch error should name both versions.

  **What to do:** callers are unaffected. If you *implement* `WorkflowResolver`,
  add the optional parameter. Done now because the population of implementers is
  approximately one; later it would not have been.

### Added

- **`subflow` takes a `version` pin.** Optional; blank keeps today's behaviour of
  running the child's current version.
- **Manifest `aliases`** — third-party packages can rename a kind and keep old
  documents opening, the same escape hatch core used for `llm_branch` →
  `llm_router`. Without it only first-party nodes could rename safely.
- **Manifest `configVersion`** — a node's config shape evolves on its own clock.
  Without a declared version every executor accretes hand-written read-fallbacks
  forever, which is what MOIC carries today for `routes[].key` → `routes[].port`.
- **Manifest `sideEffects`** (`none` / `idempotent` / `unsafe-to-replay`) —
  durable runs **retry**. A node that writes has to say so, or a host picks one
  retry policy for every node and gets it wrong somewhere.
- **Manifest `pausesForHuman`** — a host-planning fact, not a node internal: a
  parent embedding workflows must reject a child that can pause, and discovering
  that at run time means watching a run park.
- **`satisfiesRange`** — a deliberately small semver check (`^`, `~`, `>=`, `=`,
  `*`, `||`) shared by the tooling. An unparseable range is treated as
  **unsatisfied**, so it fails loudly rather than waving a node through. Pinned
  against the PHP implementation clause for clause.

### Added — fixtures

- **Capability stubs declared as data.** `llm_router` cannot reach a provider in
  CI, so a fixture supplies a fake. Both engines build the *same* fake from the
  *same* JSON — otherwise each runtime stubs differently and the fixtures become
  parity theatre.
- **Pause/resume cases** (`expect.afterResume`). Resume is the only path that
  crosses a persistence boundary, so it is where two runtimes are most likely to
  drift — and it had no parity coverage at all while `PausesForHuman` became
  public API.
- **Event assertions** (`expect.events`). Emitted events are behaviour, not
  decoration: an operator relies on the hallucinated-port warning to know a run
  took the fallback, and without this that guarantee can degrade on one runtime
  silently.
- **Legacy-shape cases** (`case.legacyKind`) — runs a case against an alias,
  which is what stops `aliases` being declared and then rotting.
- **At least one failure or pause case is now required to publish.** *"Does it
  fail the same way"* deserves equal weight to *"does it succeed the same way"*:
  the incident behind this whole mechanism was a failure that reported
  `completed` with no error.

## [0.15.1] — 2026-07-20

### Fixed

- **A fixture case can state its resolved output ports (`ports`), and both
  runtimes honour it.** Without this the golden-fixture format could not express
  a cross-runtime-safe case for any node whose ports follow config —
  `switch_case`, `llm_router` — which defeats the point of requiring fixtures.

  TS derives config-driven ports by running a JavaScript function. PHP cannot,
  and falls back to the kind's static declaration. So the identical fixture file
  built a **different graph on each runtime**: the fixtures silently stopped
  comparing like with like, which is the exact class of failure they exist to
  catch.

  A case now declares its ports the same way an exported document does (see
  0.10.1, "serialize resolved ports"). Verified by running one fixture file
  through both engines and diffing the verdicts — identical, including which
  cases failed and why.

  **What to do:** nothing for a node with static ports. Add `"ports": [...]` to
  cases for a node whose ports follow config.

## [0.15.0] — 2026-07-20

### Added

- **The human-pause contract is now public and typed.** A run waiting for a
  person travels the same channel as a failure — the executor aborts, the runner
  reads `result.error` — and until now the difference was two `str_starts_with`
  checks in the Laravel run job against constants owned by two *builtin*
  executors. A third-party human-input node had no way in, and nothing stopped a
  refactor from removing the mechanism out from under published packages.
  Reported by the MOIC Suite consumer, who needed exactly that seam and had to
  reach for a private constant to get it.

  ```ts
  import { pauseForHuman, decodePause } from "@particle-academy/fancy-flow/engine";

  if (values === undefined) pauseForHuman(ctx, "input", { fields });  // in the node
  const paused = decodePause(result.error);                           // in the runner
  ```

  `pauseForHuman` / `encodePause` / `decodePause` / `isPause` are exported from
  the main entry **and from `/engine`**, because the code that needs them most is
  a server-side durable runner that must never import React. Verified against the
  build that the engine entry stays React-free.

  `awaiting` is `"approval"` or `"input"` for the builtins but the type is open,
  so a marketplace node can define its own (`"signature"`, `"payment"`). The wire
  format stays a plain string — it survives the existing abort path unchanged,
  crosses a queue boundary, and decodes identically in PHP, none of which a
  thrown class would do. The payload is JSON rather than delimited fields because
  a node id may contain a colon.

- **Node package manifest + validator** — the first half of the node marketplace
  ([#2](https://github.com/Particle-Academy/fancy-flow/issues/2) §2). A node is
  not one artifact: it is a kind definition plus an executor for **each runtime
  the consumer runs**. A package shipping only a TS executor is unusable to
  anyone executing on PHP, and until now that was invisible until a run failed.

  ```jsonc
  {
    "schemaVersion": 1,
    "name": "@acme/fancy-flow-salesforce",
    "kind": "@acme/salesforce_upsert",
    "fancyFlow": ">=0.14.0",
    "runtimes": { "ts": "dist/executor.js", "php": "acme/fancy-flow-salesforce:^0.1" },
    "capabilities": ["llm"],
    "fixtures": "fixtures/salesforce_upsert.json"
  }
  ```

  `validateNodeManifest` reports **every** problem at once rather than throwing
  on the first — a validator that reveals one error per run turns a five-minute
  fix into five round trips. `checkRuntimeSupport` is the TS-only-package check,
  an **error** because the node genuinely cannot execute; `checkCapabilities` is
  a **warning**, because install is the right time to learn what to wire.

  A bare, un-namespaced `kind` is rejected outright — it is the one mistake that
  cannot be fixed afterwards, since the ambiguous string is already written into
  saved documents. An author-set `verified` flag is rejected too: a package
  cannot vouch for itself.

- **Golden fixtures, and they are required to publish.** Every runtime a package
  claims runs the same language-neutral JSON cases, which is what makes
  cross-runtime parity *verified* rather than asserted.

  Required rather than encouraged because **cross-runtime drift does not fail
  loudly**. A fixture asserts that **the downstream node executed** — not the
  port the node recorded. There is a test demonstrating why: a subject emitting
  on a port with no edge leaves `__port` reading `"c"`, `result.ok` reading
  `true`, and nothing downstream ran. A `__port` assertion is green. A status
  assertion is green. Only reachability catches it — which is precisely how the
  0.9.0 routing divergence reached production.

  `runFixtures` wires a real probe to every declared port and reports which
  probes actually ran; `validateFixtureFile` rejects empty case lists and cases
  that assert nothing, since either satisfies the letter of the requirement and
  none of its purpose.

- **`NodeKindDefinition.pausesForHuman`** — a kind declares that it waits for a
  person, and what for. Readable *without* running the graph, so a host can be
  told it needs a resume path before the first run parks itself forever.
  Declared on `user_input`, `rich_user_input`, and `human_approval`.

  **Nothing breaks:** the pre-contract `awaiting-approval:` / `awaiting-input:`
  prefixes are still decoded, so runs that parked under an older version resume.
  A resume path that only works for new runs would strand every in-flight one.

## [0.14.0] — 2026-07-19

### Changed

- **`llm_branch` is now `llm_router`.** The palette said "LLM Router", the
  persisted id said `llm_branch`, the config key is `routes[]`, and the
  contributed PHP executor labelled it "AI Router" — three vocabularies for one
  node. "Router" wins because the node picks one of N named routes; it is not a
  two-way branch.

  **BREAKING in name only — you almost certainly do nothing.** The canonical id
  is `@particle-academy/llm_router`, and every id the node has ever shipped
  under stays an alias: `llm_branch`, `llm_router`, `@fancy/llm_branch`,
  `@fancy/llm_router`. Saved documents open unchanged, and `llmBranchExecutor`
  is still exported as a deprecated alias of `llmRouterExecutor`. Act only if
  you compared a kind id with `===` against the bare string.

- **No builtin is configured by a raw blob any more.** Reported from the editor:
  the Branch node's entire config was one hand-written expression, and several
  others were raw JSON that the structured field types added in 0.9.0 already
  covered.

  - `branch` — a condition builder (match all/any + a repeater of
    value/operator/comparison rows). The raw expression survives as an explicit
    escape hatch rather than the only way in.
  - `transform` — build the output field by field, or switch to one expression.
  - `http` — header maps become `keyvalue`.
  - `data_store` — the where filter becomes `keyvalue`.
  - `llm_call` — tools become a repeater; only each tool's input schema stays
    `json`, because a JSON Schema *is* json.
  - `subflow` — input mapping becomes `keyvalue`.

  Two `json` fields remain and both are json by nature: a tool's `input_schema`
  and an HTTP request `body`. Stored config is read unchanged — this changes how
  a node is *authored*, not what it persists.

  The rule is enforced rather than tidied once: a test fails if any builtin's
  config consists solely of `json`/`expression` fields, and a second test pins
  the exact list of `json` fields so adding one requires an argument. That test
  caught `transform`, which the report had not mentioned.

## [0.13.0] — 2026-07-19

### Added

- **A Vercel AI SDK adapter, so `llm_router` works out of the box.** 0.12.0 made
  the node a shuttle that holds no provider SDK — correct, but it left every
  consumer hand-writing a client before a core node would run at all.

  ```ts
  import { anthropic } from "@ai-sdk/anthropic";
  import { useVercelAiForLlmBranch } from "@particle-academy/fancy-flow/llm/vercel-ai";

  useVercelAiForLlmBranch({ model: anthropic("claude-sonnet-4-5") });
  ```

  The AI SDK is chosen because it fronts every provider rather than binding core
  to one. Choosing it does not force it — `registerLlmClient()` still takes any
  implementation, so a different SDK or a hand-rolled fetch stays first-class.

  `ai` is an **optional peer**, required only by the `/llm/vercel-ai` subpath.
  Verified against the build that neither the main entry nor the headless engine
  imports it, so a flow that never calls a model pays nothing.

  The adapter constrains the model to the declared ports via the SDK's choice
  output rather than parsing prose, which makes the node's hallucinated-port
  guard a backstop instead of the primary defence. Route *descriptions* are
  folded into the prompt — port ids are terse, and the descriptions are what the
  author wrote to tell them apart.

- `resolveModel` — lets a host turn a node's configured provider/model strings
  into a model instance. Core deliberately never maps a name to a provider.

## [0.12.0] — 2026-07-19

Three related changes, all aimed at keeping opinionated nodes in core without
core inheriting their opinions.

### Added

- **Host capabilities.** `registerLlmClient()` and `registerWorkflowResolver()`
  join the existing document adapter: core declares the CONTRACT, the host
  supplies the implementation. `capabilityStatus()` reports what is wired, so a
  host can answer "what does this graph need that I haven't supplied?" *before* a
  run fails halfway through.

- **`@particle-academy/subflow` — run another workflow and bring its result
  home.** Core rather than marketplace: it runs a child graph through this same
  engine and needs nothing external beyond knowing where workflows live.

  Three modes, because both halves are genuinely useful — `output` delivers the
  child's outputs when it finishes, `stream` forwards progress live so a parent
  can show something other than a spinner, and `both` does each. The `stream`
  port exists only when something streams; ports follow config. Child progress
  arrives on the parent feed as tagged log lines rather than re-emitted child
  events, and recursion is guarded by depth with the offending reference *named*
  instead of a stack overflow.

### Changed

- **`llm_branch` is a shuttle, not an engine.** It carries the declared routes
  and the prompt out to whatever client the host registered, and carries the
  chosen port back. No provider SDK, no prompt engineering, no response parsing,
  no retry policy — those belong to the host's client. That is what lets a
  commonly-needed node live in core without every consumer inheriting an LLM
  dependency, and **a test asserts core declares no provider package**, so it
  cannot quietly drift back into being an engine.

  The one thing it does own is graph integrity, because that is a workflow
  concern rather than an AI one: **a port the model invents must never route.**
  An unrecognised choice goes to `fallback` (or the first declared route when
  that switch is off) and always logs a warning. Emitting on a port with no edge
  silently ends the branch, and the run then reports success having done nothing
  — the worst failure mode an engine can have. The chosen route's *reason*
  travels with the value (`{route, reason, input}`), so a completed run explains
  itself without replaying the call.

  Both design points are credited to the gap report in
  [#2](https://github.com/Particle-Academy/fancy-flow/issues/2).

- **Canonical kind ids moved from `@fancy/*` to `@particle-academy/*.`** 0.11.0
  shipped the short scope; an id that looks like an npm scope should be one we
  actually own.

  **You do nothing.** Every `@fancy/*` id shipped in 0.11.0 is retained as an
  alias, alongside the original bare names. Documents saved against 0.11.0 keep
  opening, and import canonicalises so they converge on re-save.

## [0.11.0] — 2026-07-19

### Added

- **Namespaced kind ids with alias resolution.** Groundwork for the node
  marketplace ([#2](https://github.com/Particle-Academy/fancy-flow/issues/2)),
  and worth doing regardless of whether one ever ships.

  `kind` is a bare string and it is persisted inside every saved document. The
  moment two packages both ship a node called `llm_branch`, stored graphs become
  ambiguous — and it is unfixable after the fact, because the ambiguous string is
  already written into the document. Cheap now, impossible later.

  Resolution accepts either form:
  - `resolveKindId(id)` maps any id to its canonical one
  - `getNodeKind()` takes a canonical id or an alias
  - `kindIds(kind)` lists every id a kind answers to
  - import canonicalises, so a document converges on the canonical id the next
    time it is saved rather than carrying the ambiguous name forever

  **BREAKING, but every builtin keeps its bare name as an alias — so unless you
  compared a kind id with `===`, do nothing.** Two places would otherwise have
  broken *silently*, which is the whole hazard of a rename, and both are handled:

  - `buildNodeTypes()` keys the xyflow map on aliases too. xyflow resolves a
    renderer from `node.type` *before* `RegistryNode` can resolve an alias, so a
    graph carrying pre-namespace types would have fallen through to the
    unknown-node placeholder.
  - `pickExecutor()` tries every id the kind answers to. A host that bound
    `executors["switch_case"]` would otherwise stop matching once `node.type`
    became namespaced — the node simply stops running, with no error. A rename
    must not break bindings.

## [0.10.1] — 2026-07-19

### Fixed

- **Resolved ports are serialized, so other runtimes route identically.** A kind
  may derive its ports from config (`switch_case`'s `cases`, `llm_branch`'s
  `routes`), and that derivation is a JavaScript function. The exported document
  carried only `{id, kind, position, label, description, config}` — no ports —
  so a runtime in another language could not reproduce them.

  Before 0.9.0 this was harmless: the TS runtime also read only `data.outputs`
  (absent after import) and fell back to `out`, exactly as the PHP twin did.
  Both were equally wrong and therefore agreed. **0.9.0 fixed routing on Node and
  silently broke the cross-runtime guarantee** — the same JSON routed one way on
  Node and collapsed to a single `out` on PHP, dropping every branch edge, with a
  `completed` status and no error.

  Export now writes the resolved `inputs`/`outputs` onto each schema node, and
  import carries them back, so a round-trip is stable and an unknown kind still
  routes the way the document described.

  **What to do:** both fields are optional and additive, so hand-written schemas
  keep working. **Re-export any flow saved between 0.9.0 and 0.10.1** — those
  recorded no ports and rely on the consuming runtime's registry fallback rather
  than the document (fancy-flow-php 0.4.2 adds that fallback).

  Found while auditing whether a consumer running the TS editor against PHP
  executors was affected. They were.

## [0.10.0] — 2026-07-19

### Changed

- **`rich_user_input` builds on fancy-cms instead of a host-wired adapter.**
  0.9.0 shipped it with a generic adapter the host had to wire with its own
  renderer and editor. That was the wrong call: the page a rich input step shows
  *is* a fancy-cms page, so making every consumer supply glue guaranteed both
  duplicated wiring and a document model that would drift from the CMS.

  fancy-flow now defines **no** document schema. The doc is fancy-cms's
  `PageDoc`, rendered by its `CmsPage`, authored by its `Editor`.

  **What to do:** if you wired the 0.9.0 document adapter, switch to the opt-in
  entry — `import "@particle-academy/fancy-flow/rich-input";` — and drop your
  glue. `fancy-cms-ui` and `react-fancy` are **optional peers**, required only by
  that subpath. Verified against the built output that no other entry imports
  either package and both are external there, so a flow with no rich input pays
  nothing for a CMS.

### Added

- `useFancyCmsForRichInput({ registry, data })` for a custom element registry.
- `isPageDoc()`, so a stray config value can't reach the renderer.

### Fixed

- The rich-input preview frames the page at width 1280 + scale `fit`, so it
  renders at a real desktop width and scales down instead of reflowing into a
  card-sized viewport.

## [0.9.0] — 2026-07-19

Driven by a consumer gap report (MOIC Suite) plus editor asks.

### Added

- **Structured config fields — stop forcing raw JSON for structured config.**
  - `repeater` — a list of objects, each row authored with its own sub-schema
    (add/remove/reorder, per-row validation that names the offending row).
  - `keyvalue` — an editable string map, optionally constrained by
    `valueOptions`.
  - `document` — an opaque rich document edited by a host-supplied editor,
    mirroring how credential fields already work.
  - `text` fields accept `choices` and render as a select when present, so a kind
    can gain fixed options without changing type or migrating stored config. A
    stored value outside the list is preserved, not silently dropped.

  The builtins that had the disease now use them: `user_input.fields` was a
  hand-written JSON blob, `switch_case.cases` likewise.

- `rich_user_input`, and an edge surface for the editor.

### Fixed

- **Ports may now be a function of config (`PortSpec`), fixing a real
  divergence.** The canvas resolved ports via `data.outputs ?? kind.outputs`; the
  runtime read `data.outputs` ONLY and fell back to a lone `out`. A kind
  declaring branch ports therefore DREW correctly and then routed as if it had
  one output, unless the host hand-mirrored ports onto every node's data. Both
  paths now go through `resolveNodePorts`, so drawn ports and activated ports
  cannot drift.

  See 0.10.1 — this fix corrected Node and simultaneously opened a cross-runtime
  gap for hosts executing on another engine.

## [0.8.0] — 2026-07-18

### Fixed

- **Stop declaring bundled `@xyflow/react` as a runtime dependency.** Closes
  [fancy-screens#1](https://github.com/Particle-Academy/fancy-screens/issues/1).

  tsup bundles `@xyflow/react` (and `clsx`) into dist via `noExternal` —
  verified: no dist file imports them, the code is inlined, and the emitted
  `.d.ts` has zero references. But `package.json` still listed them under
  `dependencies`, so every consumer installed `@xyflow/react` anyway, and with it
  `zustand@4`. That transitively collided with `@particle-academy/fancy-screens`,
  which peers `zustand ^5`, making the two **impossible to install together**
  (ERESOLVE). Nobody could use the flow editor and the screen registry in one app.

  **What to do:** nothing — no API changed. Consumers get a smaller tree, no
  phantom xyflow, and no zustand at all from us. Minor bump because the install
  graph changes even though the API doesn't. If you imported `@xyflow/react`
  yourself relying on our transitive copy, declare it directly.

## [0.7.0] — 2026-07-18

### Added

- Right-click a node for Delete / Duplicate.

## [0.6.0] — 2026-07-18

### Added

- A node delete surface, and extension points to make the editor extensible.

## [0.5.4] — 2026-07-18

### Added

- Documentation for the headless `/engine` entry — the editor is not required to
  run a flow.

## [0.5.3] — 2026-06-23

### Fixed

- **Decision merge points** — run a node when ANY incoming edge is active
  ([#1](https://github.com/Particle-Academy/fancy-flow/issues/1)). Execution
  previously halted after the first branch completed.

## [0.5.2] — 2026-06-12

### Changed

- Release plumbing — verified tokenless OIDC publishing.

## [0.5.1] — 2026-06-05

### Added

- `FlowRunnerUx` effects can drive flow control (decision sugar passthrough).

## [0.5.0] — 2026-06-04

### Added

- `FlowRunnerUx` — the flow-driven UX bridge, on the `/ux` subpath.

## [0.4.1] — 2026-06-04

### Fixed

- Bundle xyflow base CSS and enable Shift-to-zoom — fixes a blank canvas.

## [0.4.0] — 2026-06-04

### Added

- A React-free `/engine` subpath for headless flow execution.

## [0.3.1] — 2026-05-28

### Fixed

- Redirect the bundled `use-sync-external-store` CJS shim to an ESM polyfill.

## [0.3.0] — 2026-05-19

### Changed

- Bundle react-flow and hide it behind `defineNode` + `<NodePort>`.

## [0.2.2] — 2026-05-09

### Fixed

- Omit xyflow's number-only `height` prop so `FlowCanvas` can take string
  heights.

[Unreleased]: https://github.com/Particle-Academy/fancy-flow/compare/v0.33.3...HEAD
[0.33.3]: https://github.com/Particle-Academy/fancy-flow/compare/v0.33.2...v0.33.3
[0.33.2]: https://github.com/Particle-Academy/fancy-flow/compare/v0.33.1...v0.33.2
[0.33.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.33.0...v0.33.1
[0.33.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.32.0...v0.33.0
[0.32.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.30.0...v0.31.0
[0.30.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.29.1...v0.30.0
[0.29.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.29.0...v0.29.1
[0.29.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.27.1...v0.28.0
[0.27.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.27.0...v0.27.1
[0.27.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.5.4...v0.6.0
[0.5.4]: https://github.com/Particle-Academy/fancy-flow/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/Particle-Academy/fancy-flow/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/Particle-Academy/fancy-flow/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/Particle-Academy/fancy-flow/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/Particle-Academy/fancy-flow/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/Particle-Academy/fancy-flow/releases/tag/v0.2.2

## 0.40.3 — 2026-08-09

### Fixed

- **The Live Contract parity test never ran in CI.** It compares `flowLive`
  against `FancyFlow\Laravel\LiveContract`, reading the PHP source — from a
  hard-coded `../../fancy-flow-php/`, which resolves only inside the `.agi`
  envelope. In CI the repo is not checked out, so every assertion returned early
  and passed having compared nothing.

  Now: CI checks out `fancy-flow-php`, the path comes from `FLOW_PHP_SRC`
  (sibling as fallback), and a missing twin **throws in CI**. Locally a skip is
  still right.

  Verified in three states: correct path passes all 8, a bad path under `CI=1`
  fails 3, and a bad path without `CI` still skips.

## 0.40.2 — 2026-08-09

### Added

- Six cases to the `satisfiesRange` table. Two pin places where this convention
  **deliberately differs from standard semver**: `1.2.3-beta.1` satisfies `^1.2`
  here and not under npm's `semver`, and `^0.0.1` admits `0.0.2` where standard
  semver pins it exactly.

  `satisfiesRange` has three implementations (`fancy-ui-cli`, this package,
  `fancy-flow-php`) and — unusually for the suite — has never drifted, because
  each carries the same case table in its own CI. I ran all three against a
  shared case set to check that rather than assume it, and they agree on every
  case including these.

  The gap they close is a future one: a fourth implementation reaching for a
  stock semver library would disagree on exactly these two, and nothing said so.

## 0.40.1 — 2026-08-09

### Fixed

- **CI could not run `live-contract.test.ts`**, and had been red since that test
  landed four commits earlier.

  `@tanstack/react-query` is a *required* peer of `@particle-academy/fancy-query`,
  which this repo uses in tests — and CI installs with `--legacy-peer-deps`,
  which skips peer installation entirely. So it resolved locally (where the peer
  was already on disk) and could never resolve on a clean runner.

  Now declared as a direct devDependency, which installs regardless of the flag.
  Verified the way it actually fails: deleted the package, ran CI's exact install
  command, and confirmed it comes back.

  The flag itself is left alone — it is there for other reasons, and flipping it
  to fix a missing declaration would trade a known problem for an unknown one.

## 0.40.0 — 2026-08-09

### Added

- **`fieldRenderers` on `NodeConfigPanel` — a generic seam for host-defined
  `ConfigField` types.** (#4)

  ```tsx
  <NodeConfigPanel
    fieldRenderers={{
      "trigger-filters": ({ value, onChange }) => <FilterEditor value={value} onChange={onChange} />,
    }}
  />
  ```

  The panel had hooks for two *specific* types (`renderDocumentField`,
  `renderCredentialField`) and no generic one, so anything richer than the
  built-ins had to be rendered **outside** the panel — that node's config stopped
  living where every other field does. An unknown `type` also fell through to
  `default:` and rendered nothing, so the schema said the field existed and the
  panel showed empty space.

  - Keyed by `field.type`, and consulted **before** the built-in switch, so the
    same seam also replaces a built-in (react-fancy inputs, say) rather than
    needing a second mechanism.
  - Return `null` to fall back to the package's own rendering, so a host can
    claim a type conditionally instead of reimplementing every case.
  - Forwarded into **repeater rows**, so a custom field nested one level down
    renders like any other.

  `ConfigFieldRenderFn` and `ConfigFieldRenderContext` are exported. The type is
  `…Fn` rather than `ConfigFieldRenderer` because that name is already the
  component this module exports.

## 0.39.0 — 2026-08-07

### Added

- **`flowLive` — this package's Live Contract**, plus `flowKeys` for per-run
  query keys. `FancyFlow\Laravel\LiveContract` declares the identical list and
  both sides assert parity.

  `fancy-query` is a **type-only** import, so this adds no dependency.

  **It covers a run's durable state, not per-node chatter.** `NodeStatusChanged`
  and `NodeOutput` fire per node, many times a second on a wide graph — a log
  line is a stream, not a cache entry. In the contract, a 40-node run would
  invalidate the run list forty times while executing, each a re-fetch telling
  the UI nothing the stream had not already delivered. Use `useFancyStream` for
  that half.

  `flow.run.awaiting` gets its own event rather than folding into `updated`: a
  run parking on a human step is the moment a form has to appear in front of
  somebody, and a host should be able to subscribe to just that.

  **Broadcast status, stated plainly:** `fancy-flow-php` dispatches these as
  in-process Laravel events; none implements `ShouldBroadcast` yet. The contract
  is the agreed vocabulary, so a host wanting live runs today re-broadcasts
  under these names. Making them broadcast natively is a separate change,
  because it turns on websocket traffic for every consumer.

  **What you must do:** nothing. Additive.

## 0.38.0 — 2026-08-07

### Changed

- **BREAKING — Node 22 is now declared as the floor.** `engines.node` is `>=22`, where this package previously declared **nothing at all**.

  Declaring nothing was not the same as supporting old Node: a consumer on 18 installed cleanly and found out at runtime.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.0.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## 0.37.0 — 2026-08-02

### Added

- **`fancy-flow/screens` — `registerFlowSchema()`**, so an agent-emitted
  `ScreenSchema` can place a workflow in a page:

  ```json
  { "type": "FlowViewer", "props": { "graph": { "nodes": [], "edges": [] } } }
  ```

  Mirrors `fancy-artboard/screens` exactly: a separate entry that is the only
  module importing `@particle-academy/fancy-screens`, declared as an **optional**
  peer and marked external, so the base `.` import graph is untouched and an app
  that never uses fancy-screens never pays for it. The built entry is 604 bytes.

  **Only the VIEWER is registered, deliberately.** A schema is JSON, and
  `FlowEditor` needs executors, run handlers and controlled state that JSON props
  cannot express — registering it would let an agent emit an editor that renders
  and does nothing, which is worse than not offering it at all. `FlowViewer` is
  complete from props alone, which is exactly what makes it schema-safe.

  **What you must DO: nothing** unless you want it. `registerFlowSchema()` is an
  explicit call at host startup, like every other screens adapter.

## 0.36.0 — 2026-08-02

### Added

- **`<FlowViewer>` — a workflow, read-only.** There was no way to *show* a flow.
  `FlowEditor` is the whole editor, and `FlowCanvas` is the canvas — neither had
  a `readOnly` prop. A consumer could assemble a viewer out of `FlowCanvas` plus
  four React Flow flags they had to know to pass, but nothing named that,
  nothing documented it, and nothing stopped the next person handing a graph to
  `FlowEditor` and shipping a fully editable canvas where they wanted a picture.

  Read-only **by construction**: there is no prop that makes it editable, because
  a viewer that can be switched into an editor is one that eventually gets
  switched by accident. Verified behaviourally, not by class name — a drag moves
  nothing and a handle-to-handle drag creates no edge and no connection line.

  ```tsx
  <FlowViewer graph={graph} />                       // canvas
  <FlowViewer graph={graph} variant="list" />        // rows
  <FlowViewer graph={graph} statuses={{ n3: "running" }} />
  ```

  `variant="list"` is the other half of the gap: nothing could render a flow
  **without** a canvas — for a docs page, a narrow column, print, or an audit
  view, where pan-zoom is the wrong shape and often unusable. `statuses` lets
  the same component serve "here is the workflow" and "here is what happened".

- **`overrideNodeKind(name, patch)` — rename a node you did not author.** The
  palette rendered `kind.label` and `kind.description` straight from the
  registry, and the only way to change either was `registerNodeKind`, which
  **replaces the whole definition**. Relabelling `http_request` meant
  re-declaring its config schema, ports, executor and renderer — internals a
  consumer does not own — and silently forfeiting whatever the builtin gained in
  the next release. In practice nobody renamed a node, and the palette could not
  be localised at all.

  ```ts
  const undo = overrideNodeKind("@particle-academy/http_request", {
    label: "Call an API",
    description: "Fetch or post JSON to a URL",
  });
  ```

  Patchable: `label`, `description`, `icon`, `accent`, `category`. Everything
  behavioural is excluded on purpose — an override that could reach `executor`
  or `outputs` is a fork wearing a friendly name, and would desync the graph
  from the runtime that executes it.

  Overrides are stored **separately from the definition**, so they survive the
  base kind being re-registered by HMR, a later `registerBuiltinKinds()`, or a
  package upgrade. They apply at `getNodeKind()` and `listNodeKinds()`, so one
  call reaches the palette, the canvas node cards and `FlowViewer` — and they
  apply *before* category filtering, so re-categorising a node actually moves it
  in the palette instead of leaving it filed under the old heading with a new
  name.

  **What you must DO: nothing.** Both are purely additive.
