# OpenCode Review Progress — PDF Export Investigation

**Last updated:** 2026-12-26
**Current stage:** Single-page PDF redesign complete (post-I11); awaiting user review
**Next stage:** User review and approval (no Git commit, push, or branch operations performed)
**Implementation status:** Single-page redesign of all three PDF exports implemented and verified; changes remain local and uncommitted.

## Resume Protocol

1. Read this file first.
2. Open the planning artifacts (`opencode-review/inventory.md`, Stage 20 design and Stage 21 roadmap).
3. Investigation stages 1–21 are complete. Implementation runs sequentially I1→I11 against Stage 20/21 as the binding spec.
4. After every stage: run `npm run lint`, `npm test`, `npm run build`, then update this file before starting the next stage.
5. Do not commit, push, branch, or run destructive Git operations; leave all changes local and uncommitted.

## Stage Checklist

| Phase | Stage | Scope | Status | Artifact |
| --- | ---: | --- | --- | --- |
| A — Repository Understanding | 1 | Root, folders, technologies, entry points | Complete | `opencode-review/inventory.md` |
| A | 2 | Frontend components/screens/styling/routing/UI files | Complete | `opencode-review/inventory.md` (appended) |
| A | 3 | Engine, data, APIs, tests, dependencies | Complete | `opencode-review/inventory.md` (appended) |
| A | 4 | Three actual modes mapped to files | Complete | `opencode-review/inventory.md` (appended) |
| B — Individual Mode Reviews | 5 | Mode 1 UI and entry points | Complete | `opencode-review/inventory.md` (appended) |
| B | 6 | Mode 1 simulation logic | Complete | `opencode-review/inventory.md` (appended) |
| B | 7 | Mode 1 explanation/educational content | Complete | `opencode-review/inventory.md` (appended) |
| B | 8 | Consolidate Mode 1 findings | Complete | `opencode-review/inventory.md` (appended) |
| B | 9 | Mode 2 UI and entry points | Complete | `opencode-review/inventory.md` (appended) |
| B | 10 | Mode 2 simulation logic | Complete | `opencode-review/inventory.md` (appended) |
| B | 11 | Mode 2 explanation/educational content | Complete | `opencode-review/inventory.md` (appended) |
| B | 12 | Consolidate Mode 2 findings | Complete | `opencode-review/inventory.md` (appended) |
| B | 13 | Mode 3 UI and entry points | Complete | `opencode-review/inventory.md` (appended) |
| B | 14 | Mode 3 simulation logic | Complete | `opencode-review/inventory.md` (appended) |
| B | 15 | Mode 3 explanation/educational content | Complete | `opencode-review/inventory.md` (appended) |
| B | 16 | Consolidate Mode 3 findings | Complete | `opencode-review/inventory.md` (appended) |
| C — Architecture | 17 | Shared components/services/utilities/dependencies | Complete | `opencode-review/inventory.md` (appended) |
| C | 18 | Compare modes; commonality; PDF integration points | Complete | `opencode-review/inventory.md` (appended) |
| D — PDF Feature Design | 19 | Common PDF requirements and generation approaches | Complete | `opencode-review/inventory.md` (appended) |
| D | 20 | Consolidated PDF implementation design (all three modes) | Complete | `opencode-review/inventory.md` (appended) |
| E — Final Plan | 21 | Final implementation roadmap | Complete | `opencode-review/inventory.md` (appended) |

## Implementation Checklist (Stage 21 Roadmap)

| Stage | Scope | Status | Tests |
| ---: | --- | --- | --- |
| I1 | Dependency (`pdfmake ^0.3.16`) and local TTF/OFL assets | Complete | baseline lint/test green |
| I2 | PDF theme and metadata (`pdfTheme.js`, `pdfMeta.js`) | Complete | `tests/pdfTheme.test.js` |
| I3 | Shared layout primitives and text helpers | Complete | `tests/pdfLayout.test.js`, text-helper tests |
| I4 | Simulate builder part A (snapshot, cover, summary, legend, processes, histories) | Complete | `tests/pdfSimulate.test.js` |
| I5 | Simulate builder part B (event log, latest feedback, stress/pagination) | Complete | `tests/pdfSimulate.test.js` |
| I6 | Learn Map SVG helpers and vector diagram | Complete | `tests/pdfLearnMap.test.js` (part A) |
| I7 | Learn Map document builder and portrait sections | Complete | `tests/pdfLearnMap.test.js` (parts A+B) |
| I8 | Story Mode builder | Complete | `tests/pdfStory.test.js` |
| I9 | PDF runtime, dispatch, filenames, download | Complete | `tests/pdfTheme.test.js` (extended) |
| I10 | Global Export PDF button and App integration | Complete | lint/test/build + browser smoke |
| I11 | Final verification and acceptance pass | Complete | full matrix + checklist |

## Maintained Artifacts

| File | Purpose | State |
| --- | --- | --- |
| `opencode-review/progress.md` | Stage status and resume point | Active |
| `opencode-review/inventory.md` | All completed stage investigations, designs, and Stage 21 roadmap | Active (Stages 1–21; investigation complete) |

## Checkpoint Log

- **2026-12-25 — Stage 1 complete.**
  - Verified clean `main` at `85664af` tracking `origin/main`.
  - Confirmed Vite + React 19 + JavaScript + Tailwind CSS v4 + custom CSS; animation via `motion` and `animejs`.
  - Confirmed tests use **Vitest** (`npm test` → `vitest run`), not Jest.
  - Confirmed browser entry `index.html` → `src/main.jsx` → `src/App.jsx`; no router, backend, or PDF dependency.
  - Recorded directory and source-file inventory without reviewing component or engine internals.
  - Created `opencode-review/inventory.md` and this progress file. No application files modified.
- **2026-12-25 — Stage 2 complete.**
  - Inventoried all frontend files via imports, exports, component signatures, targeted UI markers, and two small files (`tokens.css`, `stateVisuals.js`).
  - Confirmed single-page App shell with local-state mode tabs `simulate` (M1), `learn` (M2), `story` (M3); no router, global store, context, or backend.
  - Confirmed Simulate is composed in `App.jsx` from `BentoChamber`, `ProcessCard`, `ControlDeck`, `ProcessDetailsPanel`, `EventTimeline`; Learn Map and Story Mode are self-contained in `LearnMapView.jsx` and `StoryModeView.jsx`.
  - Confirmed shared UI is limited to the App shell/legend, `StateIcon`, `STATE_VISUALS`, and engine/data dependencies.
  - Confirmed no PDF/print/download code or UI exists in `src/`; styling uses Tailwind v4 + CSS variables in `tokens.css` + custom classes in `index.css`.
  - Appended Stage 2 findings to `opencode-review/inventory.md`; no application source modified.
- **2026-12-25 — Stage 3 complete.**
  - Verified pure-JS two-layer engine: `processStateMachine.js` (5 states, 7 events, frozen transition table, non-mutating structured results with reasons/valid next events) and `processSimulator.js` (multi-process coordinator enforcing single CPU and FIFO Ready queue; guided demo of six processes).
  - Verified `lifecycleGuideData.js` exports plain event labels, state guide, Learn Map nodes/edges, invalid-jump examples, and 10 Story steps, with validity derived from the engine; `teamPhotos.js` holds embedded portraits.
  - Catalogued 3 Vitest files (16 test cases) covering engine, simulator invariants, and guide-data alignment; no UI/PDF tests or DOM test stack. Tests not run in this stage.
  - Confirmed no PDF/diagram/chart dependency, no backend or external API calls, no browser persistence; only Google Fonts external resource.
  - Appended Stage 3 findings to `opencode-review/inventory.md`; no application source modified and nothing installed.
- **2026-12-25 — Stage 4 complete.**
  - Verified all three modes enter from the single `App.jsx` shell via `activeMode` tabs (no router): Simulate (default, inline), Learn Map (`<LearnMapView />`), Story Mode (`<StoryModeView />`).
  - Mapped components: Simulate = App coordinator + `BentoChamber`, `ProcessCard`, `ControlDeck`, `ProcessDetailsPanel`, `EventTimeline`; Learn Map = `LearnMapView`; Story = `StoryModeView`.
  - Mapped engine/data: Simulate uses `processSimulator.js` + `processStateMachine.js` (no guide data); Learn uses `processStateMachine.js` + `lifecycleGuideData.js` nodes/edges/examples/state guide + `animejs`; Story uses `processStateMachine.js` + `STORY_STEPS` + `motion/react`.
  - Confirmed shared assets: App shell/legend/footer, `StateIcon`, `stateVisuals.js`, `processStateMachine.js`, `tokens.css`/`index.css`; `lifecycleGuideData.js` shared by Learn+Story only.
  - Confirmed only Simulate accepts user-defined values (single process-name input; no numeric inputs); Learn/Story are click/playback-only. Flagged Stage 22 title mismatch (“Mode 3 custom inputs”) for later resolution.
  - Appended Stage 4 findings to `opencode-review/inventory.md`; no application source modified and nothing installed.
- **2026-12-25 — Stage 5 complete.**
  - Inspected Simulate UI assembly in `App.jsx` (header + spawn bar lines 211–307, lifecycle legend 311–360, 3-column bento workspace 364–453, footer) and the five Simulate-only components.
  - Documented visible sections/labels/displayed data: chambers, process cards, kernel event controls + feedback banner, PCB inspector, event timeline; recorded dynamic vs static elements and exact render locations.
  - Noted Simulate has no single root component; lifecycle legend is shared shell markup whose counts derive from simulation state.
  - Appended Stage 5 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 6 complete.**
  - Verified exact simulation state schema in `processSimulator.js`: `processes`, `readyOrder`, `selectedPid`, `nextPidNumber`, `tick`, `logs`, `lastFeedback`; documented process records (pid, name, state, stepCount, history) and log/feedback entry fields.
  - Confirmed only user-defined value is process name (trimmed, max 28 chars, default `Task N`); sequential PIDs; no numeric simulation inputs.
  - Mapped required export functions: simulator operations + `getProcessesByChamber`, and state machine constants/`getValidEvents`; no export API exists, current snapshot is React-local `sim` in `App.jsx` line 55.
  - Confirmed `readyOrder` field omitted from earlier Stage 3 summary; recorded for export.
  - Appended Stage 6 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 7 complete.**
  - Catalogued Simulate state descriptions from `STATE_VISUALS` (codes, subtitles, emptyText, shortTag), lifecycle legend strip in `App.jsx`, chamber/CPU labels, event button labels/hints, and all static help copy in Simulate components.
  - Documented engine-generated transition explanations (valid reason map, invalid requirement hints + valid-next suffix, CPU-busy/FIFO/create/demo reasons) and confirmed these are already stored verbatim in `sim.logs`/`lastFeedback`.
  - Recorded state color tokens from `tokens.css` and inline SVG icon geometry in `StateIcon.jsx`; noted raw hex only in tokens, icons only in component.
  - Distinguished canonical data-file content (`stateVisuals.js`, `tokens.css`, `processStateMachine.js`) from embedded component/App copy; confirmed `lifecycleGuideData.js` (`EVENT_PLAIN_LABELS`, `STATE_GUIDE`) is available but not imported by Simulate, useful for reuse if PDF adds plain-language explanations.
  - Appended Stage 7 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 8 complete.**
  - Consolidated Mode 1 (Simulate) PDF requirements: required content, exact source files/fields, snapshot capture from `App.jsx` `sim` state, handling of custom names/states/histories/logs/blocked attempts/tick/readyOrder, reusable visuals/explanations, challenges, and recommended section order/pagination (A4 portrait, guarded pagination, verify with empty, single, guided demo, stress data).
  - No source modified, no tests run, no dependencies changed; Stage 8 appended to `opencode-review/inventory.md`.
- **2026-12-25 — Stage 9 complete.**
  - Inspected `LearnMapView.jsx` targeted sections and `lifecycleGuideData.js` Learn Map exports: 5 nodes, 7 valid edges, 2 invalid jump examples, `STATE_GUIDE`, `EVENT_PLAIN_LABELS`.
  - Documented all educational labels/copy, SVG geometry/layout, state guide content, transition/invalid explanations, interactive selectors (nodes/edges/invalid/zoom/pan/Fit View/defaults), and confirmed full map + guides/transitions/invalid examples are data-driven and exportable independently of zoom/pan/selection/animation.
  - Appended Stage 9 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 10 complete.**
  - Verified `STATE_GUIDE` structure/fields and validNextEvents for all 5 states; verified 7 `LEARN_MAP_EDGES` definitions and precomputed `transition` fields against engine rules; verified both `INVALID_JUMP_EXAMPLES` fields and engine reasons.
  - Identified render-time formatting only in `LearnMapView` (no new explanation generation), minimum data imports (5 `lifecycleGuideData.js` exports + optional `STATE_VISUALS`/tokens/icons), and no engine/React-state dependency required for static PDF map/guides.
  - Audited consistency: no contradictions; flagged nuances (`to` vs `transition.to`, Spawn/SPAWN labels, Running commonMistake referencing simulator CPU invariant, duplicate node codes/shortTag source, module-load snapshots).
  - Appended Stage 10 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 11 complete.**
  - Consolidated Learn Map PDF requirements: exact required educational content, complete 5-state explanations, 7 valid transitions with labels/plain labels/engine reasons, both invalid examples with simple/engine reasons, full map diagram elements/coordinates/rendering at identity transform independent of zoom/pan/selection, minimum data imports (`STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`, `EVENT_PLAIN_LABELS`), layout/pagination plan, and rendering risks.
  - Appended Stage 11 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 12 complete.**
  - Produced final implementation-ready Learn Map PDF specification: mandatory/optional content checklist, exact 5 data imports + optional visual sources, static diagram geometry/styling requirements, state/transition/invalid explanation rendering, recommended A4 mixed-orientation 4-page layout/pagination, explicit exclusions (animation/selection/zoom/interaction-only content), and unresolved technical decisions list.
  - Appended Stage 12 specification to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 13 complete.**
  - Inspected `StoryModeView.jsx` targeted sections and `lifecycleGuideData.js` `STORY_SCRIPT`/`STORY_STEPS`: recorded all 10 steps in exact sequence with id, title, prevState/event/resolved state, sentence, technicalTerm, stepNumber, validNextEvents.
  - Documented displayed headings/labels/copy, progress stepper, 5-state stage/token visualization, navigation/autoplay behavior (2400ms interval, Back/Next/Restart/Replay Auto), export independence from current step/playback state, and essential vs animated/interactive elements.
  - Confirmed minimum import `STORY_STEPS` + optional `ALL_STATES`/`STATE_VISUALS`/tokens/icons; no App/simulation/React state needed for all 10 steps.
  - Appended Stage 13 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 14 complete.**
  - Verified `STORY_STEPS` structure (9 fields) and module-load derivation (`transitionState(prevState,event).to`, `getValidEvents(resolvedState)`, `stepNumber`); confirmed step 1 pre-creation (`event:null`, `state:null`, `validNextEvents:['create']`) differences and all step transitions valid.
  - Verified valid-next-event lists match engine table; identified Story UI displays raw event names and hardcoded `None (Terminated)`, no engine reasons stored/displayed; documented story-specific hardcoded copy and dynamic formatting; minimum import `STORY_STEPS` + optional `ALL_STATES`/`STATE_VISUALS`/tokens/icons/`EVENT_PLAIN_LABELS`.
  - Flagged risks: `engineCheck.ok` unchecked, script `state` silently overridden, no transition reasons in steps, hardcoded `None (Terminated)`, step-1 fallback labels.
  - Appended Stage 14 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 15 complete.**
  - Consolidated Story Mode PDF requirements from Stages 13–14: exact 10-step sequence with titles, transitions, states, verbatim sentences, technical terms, valid-next lists; 5-state lifecycle visualization/P1 position per step; step-1 pre-creation handling; component copy to reuse; animations/playback/interactive exclusions; minimum imports (`STORY_STEPS` + `ALL_STATES`/`STATE_VISUALS`/tokens, optional icons/`EVENT_PLAIN_LABELS`); recommended A4 portrait 3–4 page layout/pagination/readability; unresolved technical decisions and data risks.
  - Appended Stage 15 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 16 complete.**
  - Produced final implementation-ready Story Mode PDF specification: exact 10-step content table with ids/titles/timeline labels/transitions/states/verbatim sentences/technical terms/valid-next events, 5-state visualization and P1 positions, step-1 pre-creation handling, required static copy, excluded animation/playback/interactive elements, minimum imports (`STORY_STEPS` + supporting `ALL_STATES`/`STATE_VISUALS`/tokens/icons), A4 portrait 3–4-page layout/pagination, and technical risks/unresolved decisions.
  - Appended Stage 16 specification to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 17 complete.**
  - Inspected shared App shell branding/header/footer/mode descriptions, `stateVisuals.js`, `StateIcon.jsx`, `tokens.css`, `index.css`, `index.html`, `package.json`, `ControlDeck.jsx`, `teamPhotos.js` size, and README grep.
  - Documented shared branding/meta (`CacheOS — Process Lifecycle Lab`, `Group G3 · Team Cache`, course kicker with “OS Innovative Practice Assignment” correction, team/faculty, footer, mode tab codes/descriptions), shared state labels/colors/icons/CSS styling suitable for PDF, export-button placement recommendation (shared App header next to mode tabs; local alternatives documented), one shared PDF layout toolkit + separate mode content builders architecture, exact new/modified files/functions and single PDF dependency, and unresolved decisions.
  - Appended Stage 17 findings to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 18 complete.**
  - Consolidated final cross-mode PDF architecture: shared `src/pdf/` core (theme hex palette/fonts, metadata/branding with corrected “OS Innovative Practice Assignment”, page layout/headers/footers/Page X of Y/tables/badges/state visuals/icons/download); three independent pure builders with exact inputs (`buildSimulatePdf` with synchronous `{sim, chambers, selectedProcess}` snapshot, `buildLearnMapPdf` static lifecycle data, `buildStoryPdf` static `STORY_STEPS`/`ALL_STATES`); one shared `Export PDF` button in App header next to mode tabs dispatching on `activeMode`; A4 portrait Simulate/Story + mixed landscape map page/portrait rest Learn Map (portrait fallback); file structure/changes/single PDF dependency/data flow; resolved decisions and implementation-gating uncertainties.
  - Appended Stage 18 architecture to `opencode-review/inventory.md`; no source modified, no tests run, no dependencies changed.
- **2026-12-25 — Stage 19 complete.**
  - Confirmed `package.json` has no PDF/vector/font-generation dependency; local Node v24.21.0 / npm 12.2.0; client-side constraints unchanged.
  - Compared pdfmake 0.3.16, jsPDF 4.2.1, and pdf-lib 1.17.1 on vector drawing, tables/pagination/headers-footers, mixed A4 orientation, fonts/Unicode, bundle/maintenance/API, with emphasis on Learn Map SVG and Simulate long logs.
  - Recommended **pdfmake ^0.3.16** (single runtime dependency): native vector `svg` node via SVG-to-PDFKit, built-in table pagination/repeated headers, `dontBreakRows`, `pageBreakBefore`, header/footer callbacks with pageCount, and official per-page orientation switching; active maintenance and Node engine satisfied. Documented limitations (SVG font/marker testing, custom font VFS, oversized rows, Vite lazy import/bundle size) and adapted helper approach for `src/pdf/` (pdfmake node factory façade + three content builders + custom local IBM Plex/JetBrains Mono TTF assets).
  - Appended Stage 19 comparison, recommendation, versions, helper approach, and official links to `opencode-review/inventory.md`; no source modified, no installs, no tests run.
- **2026-12-25 — Stage 20 complete.**
  - Produced the consolidated implementation-ready PDF design across Simulate, Learn Map, and Story Mode using `pdfmake ^0.3.16`: exact `src/pdf/` files/responsibilities, docDefinition/header/footer/page-numbering contract, fonts/runtime and lazy-loading flow, global header `Export PDF` button dispatch via `activeMode`, deterministic filenames, download/error handling, and focused Vitest plan.
  - Settled mode specifics: Simulate snapshot `{sim, chambers, selectedProcess}` with summary, lifecycle legend, processes by state/chamber, full histories, chronological oldest→newest logs with repeated headers/unbreakable rows, and latest feedback (including empty/no-selection/guided-demo/duplicate-name/long-reason rules); Learn Map full generated vector SVG (5 nodes, 7 valid arrows, 2 blocked arrows, explicit arrowheads, legend) on landscape page then portrait state guides/transitions/invalid cards; Story all 10 steps in exact order with 5-state strips/P1 positions, step-1 guards, transitions, verbatim sentences/terms, and valid-next formatting.
  - Confirmed font strategy: local IBM Plex Sans/JetBrains Mono TTFs via same-origin pdfmake URL protocol (`?url`, no base64 VFS/Roboto/Google Fonts), with mono-only `✕` handling; omitted StateIcon artwork and team photos; added `unbreakableOverflow: 'allowBreak'`, token/theme parity, SVG compatibility, and edge-case safeguards.
  - Appended Stage 20 design to `opencode-review/inventory.md`; updated progress to Stage 20 complete with Stage 21 identified as the final implementation roadmap. No application source modified, no dependencies installed, no tests run.
- **2026-12-25 — Stage 21 complete. Investigation finished; implementation is next.**
  - Appended the final implementation roadmap to `opencode-review/inventory.md`, treating all Stage 20 decisions as final.
  - Defined 11 sequential implementation stages (I1–I11): dependency/fonts, theme/meta, layout helpers, Simulate builder A/B, Learn Map SVG/document, Story builder, runtime/dispatch, App integration, final verification.
  - Specified exact files/responsibilities, `pdfmake ^0.3.16` (0.3.16) and four local IBM Plex Sans / JetBrains Mono TTF assets with OFL licenses, mode completion requirements and edge cases, global `Export PDF` integration (activeMode dispatch, synchronous snapshot, lazy loading, download, busy/error), automated + manual testing, Git workflow recommendation, and final acceptance checklist.
  - Updated progress to Stage 21 complete: investigation is finished and implementation is next, pending explicit user approval. No source edits, dependency installs, tests, or Git operations performed.
- **2026-12-26 — I1 complete.**
  - Installed single runtime dependency `pdfmake@^0.3.16` (lockfile resolves `0.3.16`; `package.json` + `package-lock.json` updated).
  - Added `src/assets/fonts/`: `IBMPlexSans-Regular.ttf` (207,768 B), `IBMPlexSans-Bold.ttf` (207,396 B), `JetBrainsMono-Regular.ttf` (270,224 B), `JetBrainsMono-Bold.ttf` (274,096 B), plus `OFL-IBMPlexSans.txt` and `OFL-JetBrainsMono.txt`.
  - Confirmed pdfmake 0.3.16 exposes `setFonts`, `setUrlAccessPolicy`, `createPdf(docDefinition, options)`, and `unbreakableOverflow: 'allowBreak'` support.
- **2026-12-26 — I2 complete.**
  - Created `src/pdf/pdfTheme.js` (palette mirroring `tokens.css`, state colors, fonts, page/margins/create options/type/styles/table layout, `getStateVisual`) and `src/pdf/pdfMeta.js` (branding, modes, lifecycle strip, filename constants).
  - Created `tests/pdfTheme.test.js` with token-parity, state visual, font/options, branding, mode, lifecycle strip, and filename assertions. Lint/test green.
- **2026-12-26 — I3 complete.**
  - Created `src/pdf/pdfLayout.js`: `normalizePdfText` (control chars stripped via codepoint filter to satisfy `no-control-regex`; non-BMP → U+FFFD), `richText` (mono-only `✕`), `formatTick`, `formatEventList`, `chip`, `stateChip`, `panel`, `makeTable`, `sectionHeading`, `coverBlock`, `lifecycleLegend`, `makeRunningHeader`, `makeRunningFooter`, `createDocDefinition`.
  - Created `tests/pdfLayout.test.js` (12 tests) and extended `tests/pdfTheme.test.js` with text-helper tests. Lint/test green.
- **2026-12-26 — I4 complete.**
  - Created `src/pdf/buildSimulatePdf.js` with `normalizeSimulateSnapshot` (derives missing `chambers`/`selectedProcess` without mutation), cover, summary (tick/totals/next PID/CPU/selected/FIFO Ready queue/state counts), lifecycle legend with counts, processes-by-chamber tables (counts, empty texts, selected/queue flags, valid-next, last transition), and unbreakable histories with conditional page break.
  - Created `tests/pdfSimulate.test.js` (empty, single, guided demo, duplicates, long names, long reasons, 300+ logs, blocked CPU/FIFO, feedback fields, node ids/page breaks). Lint/test green.
- **2026-12-26 — I5 complete.**
  - Added Simulate event log trace (chronological label, oldest→newest, empty notice, conditional page break, repeated header/unbreakable rows, OK/BLOCKED chips with mono `✕` blocked line, full reasons, `Valid next`) and latest feedback panel (idle notice, accepted/blocked tinted panel, event `demo` preserved, state chip/`None`, full reason, valid-next).
  - Corrected blocked FIFO test fixture to release CPU before attempting `P5` Dispatch. All 6 test files / 100 tests pass; lint green; build passes (pre-existing chunk-size warning only).
- **2026-12-26 — I6 complete.**
  - Created `src/pdf/buildLearnMapPdf.js` part A: `escapeXml`, `buildArrowHeadPolygon` (strict canonical M/L/Q parser with explicit triangle output and loud throws), `buildLearnMapSvg()` (980×520 panel-alt background, spawn origin, 2 dashed blocked arrows + `✕ BLOCKED` mono badges in data order, 7 valid arrows + mono label badges in data order, 5 state nodes at data coordinates/colors, explicit fonts, no defs/markers/styles/transforms), and `buildLearnMapLegendSvg()` (980×36 valid/blocked/spawn samples + five state chips).
  - Created `tests/pdfLearnMap.test.js` part A (15 tests): structure/forbidden constructs, per-text fonts and mono-only `✕`, XML escaping, geometry/order/counts, 9 arrowhead polygons, arrowhead helper geometry and throws, legend content/chips.
  - Verified lint/test/build green after fixing two test expectations (map text count, default arrowhead base offset). Build still emits no PDF chunks yet.
- **2026-12-26 — I7 complete.**
  - Added `buildLearnMapPdf()` to `src/pdf/buildLearnMapPdf.js`: landscape A4 root, cover, static caption, map/legend SVG nodes (`fit` `[770,360]`/`[770,27]`, centered, Plex fallback), then single portrait section (`pageBreak:'before'`, `pageOrientation:'portrait'`) containing `learn-state-guide` (5 unbreakable state cards with subtitle, meaning, analogy, valid-next+plain labels, error-styled common-mistake inset), `learn-transitions` (`pageBreak:'before'`, table `[72,140,104,'*']` with 7 rows, `Spawn` origin, plain event labels, verbatim engine reasons), and `learn-blocked` (2 unbreakable error-tinted cards, mono `✕` title via `richText`, attempted jump uses `jump.to`, verbatim simple/engine reasons).
  - Extended `tests/pdfLearnMap.test.js` part B (10 tests): landscape metadata/header/footer, page-1 order/fits/caption, portrait section flags/ids, state-card content/order/accent/error inset, transitions table rows, blocked card targets/titles/reasons, no interactive copy/appendices/null. Fixed cover expectation (mode code lives in header) and caption exact-text assertion. All 7 test files / 125 tests pass; lint and build green.

- **2026-12-26 — I8 complete.**
  - Created `src/pdf/buildStoryPdf.js`: `formatStepTransition(step)` (step-1 pre-creation, step-2 `Create → New`, otherwise `prev → event → next`), portrait `buildStoryPdf()` with cover, `story-timeline` unbreakable table `[38,82,'*',112]` (steps `01`–`10`, raw events incl. `meet` fallback, verbatim titles, state chips or `Not Created Yet`), `story-legend` shared 5-state legend + token key, `pageBreak:'before'` walkthrough heading, and 10 unbreakable `story-step-N` cards in `STORY_STEPS` order. Each card has header + mono event chip, mono transition line, 5-state strip (active chamber with `P1 · worker`/`ACTIVE` and state palette for steps 2–10; inactive `#F8FAFD` with `—`; step-1 guard with `Awaiting create…` in New and no token), and explanation panel with state/neutral chip, verbatim sentence and technical term, and raw valid-next or `None (Terminated)`.
  - Created `tests/pdfStory.test.js` (15 tests): metadata/header/footer, cover and immutability, timeline order/events/state/duplicate titles, legend/token key, transition formatting, unbreakable cards/page break, step-1 guards, all phrase/term/valid-next/strip assertions, exact P1 positions, step-5 title/state pair, step-10 sentinel, no literal `null`/`undefined`. All 8 test files / 140 tests pass; lint and build green.
- **2026-12-26 — I9 complete.**
  - Created `src/pdf/pdfRuntime.js`: browser-only pdfmake setup importing `pdfmake/build/pdfmake` and four local TTFs via Vite `?url`, absolute same-origin URLs with `{ url, cache: true }`, `pdfMake.setFonts` registering IBM Plex Sans/JetBrains Mono normal/bold (+ italics mapped), `setUrlAccessPolicy` restricted to `window.location.origin`, and `generatePdfBlob` using `PDF_CREATE_OPTIONS`.
  - Created `src/pdf/index.js` (no top-level pdfmake/runtime import): `buildModeDocument` dispatch for simulate/learn/story with exact unknown-mode error, `getPdfFileName` deterministic filenames using raw Simulate tick, and `exportModePdf` building doc/filename before `await import('./pdfRuntime.js')`, Blob generation, then hidden-anchor Blob download with next-tick URL revoke.
  - Extended `tests/pdfTheme.test.js` (4 tests): simulate tick 0/16/123 filenames, learn/story filenames, payload-independent dispatch, unknown-mode errors (including rejected `exportModePdf` before runtime import). All 8 test files / 144 tests pass; lint and build green. Vite chunks for the PDF path will appear once App dynamically imports `index.js` in I10.
- **2026-12-26 — I10 complete.**
  - Added `src/components/ExportPdfButton.jsx` in the App header outside `role="tablist"` and integrated `handleExportPdf`/`isExporting`/`exportError` in `src/App.jsx`: synchronous `{ sim, chambers, selectedProcess }` snapshot, dynamic `./pdf/index.js` import, busy label/disabled/`aria-busy`, `role="alert"` error with retry, no popups/upload/storage.
  - Fixed pdfmake 0.3.16 runtime defect: pdfmake mutates its create options object (adds `progressCallback`), throwing on the frozen shared `PDF_CREATE_OPTIONS`; `generatePdfBlob` in `src/pdf/pdfRuntime.js` now passes a shallow copy `{ ...PDF_CREATE_OPTIONS }` while keeping the constant frozen. Extended the existing `tests/pdfTheme.test.js` test with `expect(Object.isFrozen(PDF_CREATE_OPTIONS)).toBe(true)`.
  - Browser smoke in dev (5173) and production preview (4173, relative base) passed: empty, single process, Guided Demo (`CacheOS-Simulate-t16.pdf`), blocked CPU/FIFO, reset + no-selection, duplicate + 28-char names, 320-log stress (`CacheOS-Simulate-t320.pdf`), 6,000-char reason, Learn Map after interactions/zoom/selection, Story step 5 (`CacheOS-StoryMode-P1.pdf`), busy/double-click protection, mode switch while busy, forced error alert + retry success, zero console errors, no popups. Preview loaded lazy `index-*`/`pdfRuntime-*` chunks and all 4 hashed TTFs same-origin; UI regressions (create process, Guided Demo, Reset, Learn Map/zoom/Fit View, Story Next/Back) passed.
- **2026-12-26 — I11 complete.**
  - Final automated checks: `npm run lint` clean; `npm test` 8 files / 145 tests pass; `npm run build` passes with only the pre-existing >500 kB chunk-size warning. Build split: entry `dist/assets/index-5qYKRRMI.js` (586.98 kB) contains none of `pdfmake`/`pdfRuntime`/font/word-break tokens; lazy `index-CtHAqFF-.js` (33.20 kB) and `pdfRuntime-D-YoGE9V.js` (866.34 kB) hold the PDF path; four hashed TTFs emitted under `dist/assets/`.
  - Extracted and inspected 9 exported PDFs (`empty` 41,843 B/2 pp; `single` 47,867 B/4 pp; `demo` 65,640 B/5 pp; `fifo` 69,825 B/6 pp; `noselect` 45,222 B/3 pp; `duplong` 51,034 B/4 pp; `stress` 226,125 B/35 pp; `learn` 56,514 B/4 pp orientation `lppp`; `story` 62,691 B/5 pp portrait). All: 0 inflate/parse errors, embedded `IBMPlexSans` regular+bold and `JetBrainsMono` regular+bold (`FontFile2: true`, `ToUnicode: true`, no images), correct `Page n of N` footer on every page, no blank trailing pages, no `U+FFFD`/`null`/`undefined`/`NaN`; required glyphs (`· — → ✕ …`) present and extracted; content assertions passed for all three modes (Learn Map `Spawn → New`, 5 states, 7 transitions, 2 blocked cards; Story all 10 steps/terms/positions/guards/step-5/step-10 sentinel; Simulate FIFO/blocked reasons, 320-log label, feedback, sentinels, names, `demo` only in feedback).
  - Oversized 6,000-char reason test exposed character wrapping issue (initial 4-page PDF had an unbroken line beyond page width). Added `applyPdfWordBreaks` in `src/pdf/pdfLayout.js` (marks only whitespace-delimited tokens >64 chars with `wordBreak: 'break-all'` in a copy) called from `generatePdfBlob`, with unit coverage in `tests/pdfLayout.test.js`. Re-exported via dev browser: `CacheOS-Simulate-t1.pdf` 108,649 B, 10 A4 portrait pages, 0 inflate errors, both 6,000-char reasons plus ` end-marker` intact (12,000 R chars total in two runs, 2 end-marker occurrences), max text x 550.28 pt within right content edge 559.28 pt (A4 595.28 − 36 right margin), every page footer `Page n of 10`.
  - Temporary verification artifacts removed from the workspace and temp directory; dev/preview/static servers stopped and verification tabs closed. Chromium's built-in PDF viewer produced blank/dark captures in this environment, so PDFs were verified structurally (streams/CMap/fonts/page geometry/text extraction); manual visual review in a PDF reader remains for the user (steps provided in final report). All changes remain local and uncommitted; no commit/push/branch/delete performed, awaiting explicit user approval.
- **2026-12-26 — Single-page PDF redesign complete (post-I11).**
  - Goal: redesign the three existing exports so each is exactly one readable A4 revision sheet, keeping the existing pdfmake pipeline, theme/meta metadata, runtime dispatch, filenames, and App `Export PDF` button untouched.
  - `src/pdf/buildSimulatePdf.js`: rewrote as a single-page portrait builder. Exports `SIMULATE_PROCESS_LIMIT`, `normalizeSimulateSnapshot`, `selectVisibleProcesses`, `formatProcessTransitions`, `formatReadyQueue`, `buildSimulatePdf`. Renders compact mode header/subtitle, 3 metric cards (CPU allocation, Ready queue, Snapshot), compact lifecycle diagram heading + shared legend with per-state counts, process heading + explicit `Showing only 4 of N processes (K omitted) — first 4 in creation order are shown.` notice when >4 processes, process table for first 4 in creation order (PID, name/selection/queue flags, state chip, compressed important transitions), bottom 2-column Event & History Summary (counts + latest 3 events, never the full log) and Latest Kernel Feedback (reason truncated at 120 chars with ellipsis, valid-next list). Handles empty snapshot with an inline state panel/notices; long names truncate cleanly in header/table; no page breaks.
  - `src/pdf/buildLearnMapPdf.js`: rewrote as a single-page landscape builder. Left column (500 pt) holds the full 980×520 lifecycle SVG plus enlarged 980×44 legend; right column (255.89 pt) holds State Meanings (all 5 states with palette-tinted labels + concise `STATE_GUIDE.meaning`) and Valid Transitions (all 7 edges with label, mono event, `from → to`); bottom row holds Blocked Jumps (2) heading/subtitle and two side-by-side error cards with mono-`✕` titles, Attempted jump, and simple reason. SVG helpers preserved (`escapeXml`, `buildArrowHeadPolygon`, `buildLearnMapSvg`, `buildLearnMapLegendSvg`, `buildLearnMapPdf`); on-map typography increased (node code 16, state name 22, analogy 15, edge labels 15 with wider badges, spawn 17, blocked badge 15; legend label 20 and state code 15 in `S0`–`S4` chips). No cover/portrait sections/appendices.
  - `src/pdf/buildStoryPdf.js`: rewrote as a single-page portrait builder. Exports `formatStepTransition`, `buildStoryPdf`; renders compact header (`M3 · STORY MODE`, title, P1 summary), `10-Step Walkthrough` heading, and 10 unbreakable cards in exact `STORY_STEPS` order. Each card row 1 = step number + title, event chip (`meet` fallback for step 1), state chip (or `Not Created Yet` sans chip for pre-creation); row 2 = inline mono transition (`Pre-creation — not yet a process`, `Create → New`, or `from → event → state`) + verbatim sentence; row 3 = `Technical term:` + value and `Valid next:` + list (`None (Terminated)` for step 10). Left accent follows state border (neutral ink for step 1); cover, timeline table, separate lifecycle legend/token strip, page breaks, and appendix removed.
  - `src/pdf/pdfLayout.js`: added shared `richTextNode`, `truncatePdfText`, `compactModeHeader`, `compactSectionHeading`; enlarged `lifecycleLegend` typography (code 9, state 11, subtitle 8.4, strip 8) and padding. `src/pdf/pdfTheme.js`: PDF_TABLE_LAYOUT padding adjusted to 7.5/6.
  - Tests updated for the new single-page structures while retaining metadata/header/footer, SVG safety/order/geometry, arrowhead helper, engine purity, filenames, truncation, and edge-case coverage: `tests/pdfSimulate.test.js` (22 tests), `tests/pdfLearnMap.test.js` (22 tests), `tests/pdfStory.test.js` (12 tests). `tests/pdfLayout.test.js` and `tests/pdfTheme.test.js` unchanged and green.
  - Verification: `npm run lint` clean (no errors); `npm test` 8 files / 142 tests passed; `npm run build` passed (511 modules; only pre-existing >500 kB chunk-size warning, Vite emits lazy PDF runtime/font chunks).
  - Node real-render verification (`pdfmake/js/pdfmake.js` + local TTF fonts + `applyPdfWordBreaks`, temporary harness outside repo): all 8 scenarios rendered exactly **1 page** — `sim-empty` 34,183 B, `sim-single` 35,954 B, `sim-four` 39,140 B, `sim-guided-6` 40,632 B, `sim-stress` 39,648 B, `sim-worst` (30 processes + 6,000-char reasons) 40,631 B, `learn` 41,502 B (A4 landscape), `story` 40,102 B (A4 portrait).
  - Structural/text-position inspection (`inspect.mjs`, temporary harness): confirmed single `Page 1 of 1` footer and content within margins (portrait text y 46–~813 pt between header/footer, landscape learn y 46–~574 pt); Simulate scenarios show expected snapshot/CPU/queue/rows/flags, explicit `Showing only 4 of 6` notice, latest-3 events and truncated feedback, no literal `null`/`undefined`; Learn Map shows 5 states/meanings, 7 valid transitions, 2 blocked cards and enlarged legend; Story shows all 10 steps in chronological order with step-01 pre-creation handling, state chips, technical terms, and valid-next values including step-10 sentinel.
  - Limitations: no local PDF rasterizer (`pdftoppm`/`mutool`/`magick`/`gswin64c`/`qpdf`) or canvas/Playwright/pdfjs package is available, so pixel-level visual review was not performed (structural/page-count/positional text checks only); the Node verification harness emits pdfmake's benign `No URL access policy defined` stderr warning (browser runtime restricts to same-origin). Changes remain local and uncommitted; no commit/push/branch/delete performed, stopping for user review.
