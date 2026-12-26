# Repository Inventory — Stage 1

**Status:** Complete (Stage 1 only; no application source changes)
**Date:** 2026-12-25
**Repository:** `C:\Users\harsh\Process-State-Transition-Simulator`
**Git state:** `main` tracking `origin/main`, clean at `85664af` before review artifacts were created.

## Scope

Stage 1 inspected the repository root, directory structure, configuration, entry HTML/module, and dependency manifest. Application components, simulation logic, and mode internals were deliberately not reviewed in detail; those belong to Stages 2–16.

## Root Layout

| Path | Role |
| --- | --- |
| `src/` | Application source: root component/styles plus `components/`, `data/`, `engine/`, `styles/` |
| `tests/` | Unit tests (3 files) |
| `docs/` | Project notes: architecture, decisions, design system, brief, testing, viva notes (6 files) |
| `references/` | Component, layout, and theme reference notes (3 files) |
| `AGENTS.md` | Engineering and design rules |
| `README.md` | Project overview, modes, architecture summary, run/deploy instructions |
| `package.json`, `package-lock.json` | Scripts and dependency manifest/lockfile |
| `vite.config.js` | Vite, React, Tailwind plugins and Vitest config |
| `eslint.config.js` | ESLint configuration (contents not yet reviewed) |
| `index.html` | Browser document shell |
| `.agents/` | Local agent rules/skills; not application code |
| `.gitignore` | Git ignore rules (contents not yet reviewed) |

Excluded from review: `.git/`, `node_modules/`, build outputs, generated files. `dist/` is not present in the root listing.

## Source Structure (inventory only)

| Area | Files | Lines |
| --- | ---: | ---: |
| `src/` root (`App.jsx`, `index.css`, `main.jsx`) | 3 | 640 |
| `src/components/` | 10 | 1,730 |
| `src/data/` (`lifecycleGuideData.js`, `teamPhotos.js`) | 2 | 335 |
| `src/engine/` (`processSimulator.js`, `processStateMachine.js`) | 2 | 573 |
| `src/styles/` (`tokens.css`) | 1 | 55 |
| `tests/` | 3 | 335 |
| `docs/` | 6 | — |
| `references/` | 3 | — |

Component files listed: `BentoChamber.jsx`, `ControlDeck.jsx`, `EventTimeline.jsx`, `LearnMapView.jsx`, `ProcessCard.jsx`, `ProcessDetailsPanel.jsx`, `StateIcon.jsx`, `stateVisuals.js`, `StoryModeView.jsx`. Their behaviour is not yet reviewed.

## Technology Stack (verified)

- **UI:** React `^19.0.0` / React DOM `^19.0.0` (lockfile: 19.3.1), JSX, plain JavaScript (`"type": "module"`).
- **Build/dev server:** Vite (lockfile: 7.3.8) with `@vitejs/plugin-react` `^4.3.4`; `base: './'` for subpath/GitHub Pages hosting.
- **Styling:** Tailwind CSS `^4.0.9` (lockfile: 4.3.5) via `@tailwindcss/vite` `^4.0.9`, plus custom CSS/token files.
- **Animation:** `motion` `^12.4.7` and `animejs` `^4.5.0`.
- **Testing:** Vitest `^3.0.7` (lockfile: 3.2.7), `environment: 'node'`, test glob `tests/**/*.test.js`. **Not Jest**, contrary to the initial assumption.
- **Linting:** ESLint `^9.21.0` with `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`.
- **Not present:** backend, database, router package, PDF/export library, TypeScript, CSS-in-JS library.
- **Packaging note:** `vite` is not declared directly in `package.json` dependencies/devDependencies, although it is installed at 7.3.8 in the lockfile and invoked by all Vite scripts. Confirm this is intentional in later stages before adding dependencies.

## Entry Points and Scripts

- **Browser entry:** `index.html` → `<div id="root">` → `<script type="module" src="/src/main.jsx">`.
- **React entry:** `src/main.jsx` imports `./index.css` and `App` from `./App.jsx`, then mounts `<App />` in `StrictMode` with `createRoot`.
- **Static assets/fonts:** Google Fonts (`IBM Plex Sans`, `JetBrains Mono`) in `index.html`; inline SVG favicon.
- **npm scripts:** `dev` (`vite`), `build` (`vite build`), `lint` (`eslint .`), `test` (`vitest run`), `test:watch` (`vitest`), `preview` (`vite preview`).
- **Deployment hint:** README says `dist/` is published to the `gh-pages` branch and the relative Vite base supports repository subpaths. Not independently verified in Stage 1.

## Modes at Repository Level

README names three modes: **Simulate**, **Learn Map**, and **Story Mode**. File names suggest corresponding views/components, but exact mode entry points, state ownership, and logic are intentionally deferred to Stages 2–16.

## Stage 1 Conclusions

1. This is a compact client-side Vite + React application with a pure-JS engine area and Vitest coverage.
2. No PDF generation capability or dependency exists yet, so the later design must add one without disturbing the pure engine.
3. Test tooling is Vitest, not Jest; all future verification should use `npm test`.
4. Source-reading plan for Stage 2 should target components/UI entry points only, not engine logic.

---

# Stage 2 — Frontend Inventory

**Status:** Complete (Stage 2 only; no application source changes)
**Scope:** Filenames, imports/exports, component signatures, targeted UI markers, and two small files (`tokens.css`, `stateVisuals.js`). Simulation logic and full bodies of large files were not reviewed.

## React Components and Responsibilities

| File | Role | Apparent responsibility |
| --- | --- | --- |
| `src/App.jsx` (502 lines) | App shell / root component | Owns top-level UI state (`activeMode`, simulation state, process-name input); renders engineering header, mode tabs, optional spawn bar, lifecycle legend, active workspace, and footer. Imports all major panels plus `StateIcon`, `STATE_VISUALS`, and `TEAM_PHOTOS`. |
| `src/components/BentoChamber.jsx` | Simulate-mode chamber | Generic state chamber panel: receives `state`, `processes`, `selectedPid`, `onSelectProcess`, `isCpuChamber`, `className`; renders chamber header, empty state or `ProcessCard` list, and footer (CPU executing/idle label for CPU chamber; queue index for Ready). |
| `src/components/ProcessCard.jsx` | Simulate-mode process card | Selectable animated process card (`motion.button`, shared `layoutId` per PID). Shows PID, name, state icon/label, step count, queue position (`QUEUE #n`, head marker), and selection state; calls `onSelect(pid)`. |
| `src/components/ControlDeck.jsx` | Simulate-mode controls | Renders kernel event buttons (Admit, Dispatch, Timeout, I/O Request, I/O Complete, Exit) and transition feedback. Receives `onTriggerEvent`, `lastFeedback`, `selectedProcess`; highlights valid events while leaving invalid ones clickable. Uses `PROCESS_EVENTS`/`getValidEvents`. |
| `src/components/EventTimeline.jsx` | Simulate-mode event log | Receives `logs`; displays event count and reverse-chronological (newest-first) horizontal ordered list with empty state. |
| `src/components/ProcessDetailsPanel.jsx` | Simulate-mode inspector | Receives `selectedProcess`; shows PCB inspector details (PID/name/state/step count/history summary) or no-selection message, and uses `getValidEvents` to list valid next events. |
| `src/components/StateIcon.jsx` | Shared presentational icon | Renders a state-specific icon from `state` and optional `size`; depends on `PROCESS_STATES`. |
| `src/components/stateVisuals.js` | Shared presentation lookup | Exports `STATE_VISUALS` per state: CSS-variable colors, code (`S0`–`S4`), short tag (`NEW`, `RDY`, `RUN`, `WAIT`, `EXIT`), empty-state copy, and subtitle. |
| `src/components/LearnMapView.jsx` (699 lines) | Learn Map mode view | Self-contained interactive SVG blueprint of nodes/edges. Own local state for selected state, active edge, active invalid jump, zoom, pan, dragging; uses `animejs` to animate a token along the active path. Shows invalid-jump examples, edge/state selectors, and an explanation panel. |
| `src/components/StoryModeView.jsx` (307 lines) | Story Mode view | Self-contained guided walkthrough over `STORY_STEPS`: local `stepIndex` and auto-play state; Back/Next/Auto-play/Restart controls, step progress navigation, state strip, illustrated step stage, and current-step explanation. |

## Screens and Views

The application is a single-page workspace with three in-app mode tabs controlled by `App`'s `activeMode` state:

| Mode | Tab id / code | Rendering owner | Visible structure (from imports/markers) |
| --- | --- | --- | --- |
| **Simulate** | `simulate` / `M1` | `App.jsx` renders child panels directly | Header/spawn bar, lifecycle legend, then bento workspace: left column New + Ready queue; center tall CPU/Running chamber; right column Waiting + Terminated + Selected Process details; then kernel event controls and event timeline; footer. |
| **Learn Map** | `learn` / `M2` | `LearnMapView` via `<LearnMapView />` | Header/legend remain; workspace is an SVG lifecycle map with pan/zoom controls, invalid-jump shortcuts, state/edge list, and explanation panel. |
| **Story Mode** | `story` / `M3` | `StoryModeView` via `<StoryModeView />` | Header/legend remain; workspace has story header, playback controls, step progress nav, state diagram strip, step stage, and explanation card. |

Global shell around all modes: top engineering header (with mode tabs and simulate-only spawn controls per comments), lifecycle legend strip described as shown in every mode, and footer with team strip (`TEAM_PHOTOS`). No separate pages.

## Navigation and State Management

- **No router dependency or route definitions found.** Mode changes happen via local `activeMode` state and tab `onClick={() => setActiveMode(tab.id)}` in `App.jsx`. No URL/hash routing observed in imports.
- **No global state library/context observed.** State is React-local:
  - `App.jsx`: `activeMode` (`'simulate'` default) and simulation/input state; handlers for create/select/trigger event/guided demo/reset.
  - `LearnMapView.jsx`: selected state/edge/invalid example, zoom, pan, drag refs, token refs.
  - `StoryModeView.jsx`: current step index and auto-play flag, plus interval-driven advance.
- **Story-local navigation:** Back, Next, Auto-play, Restart, and clickable progress steps.
- **Learn Map-local controls:** state/edge/example selection, zoom in/out/reset, pointer drag and wheel zoom.
- No PDF, print, download, jsPDF, or html2canvas reference exists anywhere in `src/` (checked via text search).

## Styling and Design System

- `src/index.css`: imports `tailwindcss` and `./styles/tokens.css`; defines `@theme` mappings and custom utilities/classes: `.blueprint-grid-bg`, `.blueprint-panel`, `.cpu-blueprint-rack`, `.tabular-nums`, `.cpu-live-dot`, `.cpu-chamber-live`, `.feedback-banner`, `.event-btn-valid`, `.event-btn-invalid`; keyframes `cpu-pulse` and `feedback-pop`; `prefers-reduced-motion` media query. Components combine Tailwind utility classes with inline styles referencing CSS variables.
- `src/styles/tokens.css`: Technical Blueprint tokens:
  - Surfaces/grid: canvas, step, panel-alt, card, minor/major grid.
  - Ink/borders: primary, secondary, border-ink, border-subtle, shadow-step, focus-ring.
  - Five state palettes (`bg`, `border`, `ink`) for New, Ready, Running, Waiting, Terminated, plus `--state-running-tick`.
  - Feedback error/valid colors, CPU-live and valid-event highlight colors.
  - Typography: IBM Plex Sans (`--font-sans`) and JetBrains Mono (`--font-mono`).
  - Geometry: chamber/card/chip radii, border width, stepped shadows.
- Fonts are loaded from Google Fonts in `index.html`.
- Animation libraries: `motion/react` in `App`, `ProcessCard`, `StoryModeView`; `animejs` in `LearnMapView`; CSS keyframes in `index.css`.

## Shared vs Mode-Specific UI

**Directly reused across mode boundaries:**
- `App` shell (header, mode tabs, lifecycle legend, footer) wraps every mode.
- `StateIcon` — imported/rendered by `App` legend, Simulate components (`BentoChamber`, `ProcessCard`, `ProcessDetailsPanel`), `LearnMapView`, and `StoryModeView`.
- `STATE_VISUALS` — imported by `App` and all three mode surfaces/components.
- Core constants/functions from `engine/processStateMachine.js` and guide data from `data/lifecycleGuideData.js` are consumed by `App` and multiple mode views; details deferred to Stages 3–4.

**Simulate-only UI:** `BentoChamber`, `ProcessCard`, `ControlDeck`, `ProcessDetailsPanel`, `EventTimeline` (rendered only in the `simulate` branch).

**Learn Map-only UI:** the SVG map, invalid-jump panel, zoom/pan controls, state/edge explanation panel inside `LearnMapView`.

**Story-only UI:** playback controls, step progress nav, state strip, story stage, and sentence/technical-term/valid-next-events display inside `StoryModeView`. `LearnMapView` and `StoryModeView` accept no props and do not import each other or Simulate panels.

## Stage 2 Conclusions

1. All three modes live in one App shell with local-state tab switching; no router or shared app-wide store exists.
2. Only presentation primitives (`StateIcon`, `STATE_VISUALS`) and shell/legend are shared across modes; each mode otherwise owns its UI.
3. Simulate-mode UI is split into small panels coordinated by `App`; Learn Map and Story Mode are large self-contained views (699 and 307 lines) that will need dedicated export-content mapping.
4. A PDF export control has no existing UI home or dependency; it will need to be added to the common header (all modes) or each mode workspace, decided during design stages.
5. Frontend state is entirely client-side and in-memory; export designs cannot rely on a backend or persisted store.

---

# Stage 3 — Engine, Data, Tests, Dependencies and APIs

**Status:** Complete (Stage 3 only; no application source changes, no dependency installation)
**Scope:** File inventory, imports/exports, constants, function signatures, targeted field/test scans, and package metadata. The full engine bodies were not read; detailed per-mode review remains for Stages 4–16.

## 1. Simulation Engine (`src/engine/`, 573 lines total)

Both files declare themselves pure JavaScript with zero React/DOM dependencies; only `processSimulator.js` imports from `processStateMachine.js`.

### `processStateMachine.js` (233 lines) — single-process finite state machine

- **States (`PROCESS_STATES`):** `New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`. Note the stored Waiting label is `"Waiting/Blocked"`.
- **Events (`PROCESS_EVENTS`):** `create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`.
- **Transition handling:** frozen `TRANSITION_TABLE` maps each state to allowed event→next-state entries:
  - spawn (`null`) + `create` → `New`
  - `New` + `admit` → `Ready`
  - `Ready` + `dispatch` → `Running`
  - `Running` + `timeout` → `Ready`
  - `Running` + `I/O request` → `Waiting/Blocked`
  - `Waiting/Blocked` + `I/O complete` → `Ready`
  - `Running` + `exit` → `Terminated`
  - `Terminated` has no outgoing events.
- **Exports:** `PROCESS_STATES`, `PROCESS_EVENTS`, `ALL_STATES`, `ALL_EVENTS`, `TRANSITION_TABLE`, `getValidEvents(state)`, `canTransition(state, event)`, `transitionState(currentState, event)`, `createProcess(...)`, `applyProcessEvent(process, event, timestamp)`.
- **Result contract:** transition attempts return a structured object with `ok`, `from`, `to`, `event`, human-readable `reason`, and `validNextEvents`. Invalid attempts are non-mutating, keep the original state, return a substantive reason plus the exact valid next events, and reject unknown states/events without throwing (verified by tests). Successful results expose valid next events for the destination state.
- **Process record lifecycle:** `createProcess` creates a process already in `New` via the `create` transition with `stepCount`/history initialized; `applyProcessEvent` appends transition history and increments `stepCount` only on success, leaving the original process unchanged on rejection.

### `processSimulator.js` (340 lines) — multi-process simulation coordinator

- Pure JS coordinator; imports state machine exports (`PROCESS_EVENTS`, `PROCESS_STATES`, `applyProcessEvent`, `createProcess`, `getValidEvents`).
- **Exports:** `createInitialSimulation()`, `spawnProcess(sim, rawName)`, `selectProcess(sim, pid)`, `triggerSimulationEvent(sim, event)`, `createGuidedDemo()`, `getProcessesByChamber(sim)`.
- **Simulation state fields observed:** `processes` array, `selectedPid`, `nextPidNumber`, `tick`, `logs`, `lastFeedback`.
- **Responsibilities:**
  - Initializes/seeds simulation, spawns sequentially numbered processes (`P1`, `P2`, …), selects a process, and groups processes by state chamber.
  - Delegates per-process state legality to the state machine, then enforces cross-process invariants on Dispatch: single CPU (cannot dispatch while another process is `Running`) and strict FIFO Ready queue (cannot dispatch a non-head Ready process). Rejections return structured feedback/log entries without advancing process state.
  - Assigns increasing tick numbers to events; appends chronological log and latest feedback records containing PID/process name/state/event/reason/valid next events/tick.
  - `createGuidedDemo()` preloads six processes (`P1`–`P6`) across all five states through engine calls, with `P4` selected as Ready queue head. Used by the Simulate `Guided Demo` action (tests confirm P1 Terminated, P2 Waiting, P3 Running, P4+P5 Ready, P6 New).
- **Consumer:** `App.jsx` imports all simulator operations. The simulator module is not imported by Learn Map or Story Mode (those views use state-machine constants directly or through `lifecycleGuideData.js`).

## 2. Static/Learning Data (`src/data/`)

### `lifecycleGuideData.js` (328 lines) — educational content source

Imports `PROCESS_EVENTS`, `PROCESS_STATES`, `getValidEvents`, `transitionState` from the engine so guide content and transition legality stay synchronized.

| Export | Content provided |
| --- | --- |
| `EVENT_PLAIN_LABELS` | Plain-language label for each of the 7 kernel events (e.g. create = “Spawn a new process”, dispatch = “Give it the CPU”). |
| `STATE_GUIDE` | Per-state guide: `state`, `meaning`, `analogy`, `commonMistake`, `validNextEvents` (derived via `getValidEvents`). |
| `LEARN_MAP_NODES` | Five SVG node records: `state`, geometry (`x`, `y`, `w`, `h`), code (`S0`–`S4`), and short analogy. |
| `LEARN_MAP_EDGES` | Seven valid transition edges: `id`, `from`, `to`, `event`, `label`, SVG path `d`, label positions, and computed `transition` result from `transitionState`. |
| `INVALID_JUMP_EXAMPLES` | Two blocked-transition examples (New ✕ Running, Waiting/Blocked ✕ Running, both via `dispatch`): `id`, `title`, `from`, `to`, `event`, `simpleReason`, computed invalid `transition`. |
| `STORY_STEPS` | Ten-step guided P1 walkthrough derived from an internal `STORY_SCRIPT`: identity/title, step number, state, event, narrative `sentence`, `technicalTerm`, and `validNextEvents`. Starts with “Meet P1” (state `null`) and ends “Exit / Terminated” (`Terminated`, no valid next events). |

### `teamPhotos.js` — team portraits

Exports `TEAM_PHOTOS`, a map of team-member portrait images embedded as base64 data URIs (no binary asset fetch or external image request). Consumed by the App footer.

## 3. Tests (`tests/`, Vitest, node environment)

Configured by Vite (`test.environment: 'node'`, include `tests/**/*.test.js`), script `npm test` → `vitest run`. **16 test cases across 3 files; no component/UI tests and no jsdom/React Testing Library.**

| File | Coverage |
| --- | --- |
| `tests/processStateMachine.test.js` (191 lines) | Exact 5 states and 7 events; canonical valid transitions with `ok`, `from`, `to`, `event`, reasoned message, and next events; all 35 invalid pairs in the 6×7 state-event matrix (spawn/null + five states × 7 events = 42 total, 7 valid); unknown event/state rejection without throwing; process creation and complete lifecycle walk; unchanged process on invalid event; missing process argument safety. |
| `tests/processSimulator.test.js` (107 lines) | Blocks Dispatch while CPU already Running another process; preserves Ready FIFO order and blocks non-head dispatch; allows dispatch after Running process requests I/O or exits; rejects events cleanly when no process exists; guided demo populates all five states with six processes and selects P4. |
| `tests/lifecycleGuideData.test.js` (37 lines) | All 7 Learn Map edges validate through `transitionState`; both blocked jumps are invalid with substantive reasons; `STATE_GUIDE.validNextEvents` matches `getValidEvents` for every state; Story Mode walks 10 scripted steps with expected first/last step titles and states. |

Tests were inspected for coverage only; they were **not run** in this stage.

## 4. Dependencies (from `package.json` / lockfile)

| Category | Installed | Notes |
| --- | --- | --- |
| UI runtime | `react` `^19.0.0`, `react-dom` `^19.0.0` (lock 19.3.1) | Client-side React 19; no framework beyond React. |
| Animation | `motion` `^12.4.7`, `animejs` `^4.5.0` | `motion` for React component/card animation; `animejs` for SVG token/path animation in Learn Map. |
| Build/styling | Vite (lock 7.3.8), `@vitejs/plugin-react` `^4.3.4`, `tailwindcss` `^4.0.9`, `@tailwindcss/vite` `^4.0.9` | Vite not directly listed in `package.json` but installed/locked; relative `base: './'`. |
| Testing | `vitest` `^3.0.7` (lock 3.2.7) | Node environment only; no browser/DOM test stack. |
| Lint | ESLint 9 + `@eslint/js`, react-hooks, react-refresh, globals | `npm run lint` → `eslint .`. |
| Packaging override | `rollup` → `@rollup/wasm-node` `^4.71.0` | Lockfile/build compatibility detail; not to be altered casually. |

**Not installed:** PDF generation/rendering libraries (`jspdf`, `pdf-lib`, `html2canvas`, `html2pdf`, etc.), charting libraries, diagram/flow libraries, state-management libraries, router, backend/SDK clients. The Learn Map SVG and its paths are hand-authored; no diagram library. Any PDF generation library or approach must be evaluated and added later (Stage 19 design; implementation only after Stage 23 approval). No dependencies were installed or changed in Stage 3.

## 5. APIs and Runtime Data Flow

- **No external application APIs, backend, database, authentication, or cloud services.** Searches found no `fetch`, `axios`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `localStorage`, `sessionStorage`, or `indexedDB` usage in application code.
- The app operates entirely locally/in-memory in the browser; all data comes from bundled JS modules (`engine/`, `data/`).
- Only external network references in `index.html` are Google Fonts stylesheets (`fonts.googleapis.com` / `fonts.gstatic.com`), which have local fallback fonts; team images are embedded data URIs.
- Deployment (per README/config) is a static Vite build for GitHub Pages; there is no server-side rendering or PDF service to reuse.

## Stage 3 Conclusions

1. The simulation core is a clean two-layer pure-JS design: immutable state-machine rules in `processStateMachine.js`, multi-process scheduling constraints in `processSimulator.js`. PDF design can consume engine outputs and exported data without touching engine logic.
2. `lifecycleGuideData.js` is already the canonical educational-content store for state meanings, analogies, mistakes, valid events, edge conditions, invalid-transition examples, and Story steps; PDF content should reuse it rather than duplicate copy.
3. Test coverage is strong for engine rules, simulator invariants, and data-to-engine alignment, but there are no UI/PDF tests and no DOM testing environment yet.
4. No PDF/rendering/diagram dependency exists; approach selection (e.g., programmatic PDF library vs. browser print/canvas capture) remains an explicit Stage 19 decision.
5. The application is fully local and static, so PDF generation must run client-side and handle any font/embedding needs without a backend.

---

# Stage 4 — Three Modes: Entry Points and File Map

**Status:** Complete (Stage 4 only; no application source changes)
**Scope:** Targeted verification of mode entry points, mode-owned components, engine/data imports, shared files, and user-input surfaces. Reuses Stages 1–3; no full-file re-reads.

## 1. Mode Entry Points (verified)

There is **no router and no separate page per mode**. All modes are entered from the single App shell: `index.html` → `src/main.jsx` → `src/App.jsx`.

- `App.jsx` defines `MODE_TABS` with `{ id: 'simulate', label: 'Simulate', code: 'M1' }`, `{ id: 'learn', label: 'Learn Map', code: 'M2' }`, `{ id: 'story', label: 'Story Mode', code: 'M3' }`.
- `activeMode` defaults to `'simulate'` (line 54). Tab buttons call `setActiveMode(tab.id)` (line 185).
- Workspace conditional render (lines 454–457): `simulate` branch is inline JSX; `learn` renders `<LearnMapView />`; otherwise `<StoryModeView />`. Both view components take **no props**.
- Simulate-only header spawn bar is conditionally rendered at line 211 when `activeMode === 'simulate'`.

| Mode | Tab id / code | Entry point in `App.jsx` | Main React component(s) |
| --- | --- | --- | --- |
| **1. Simulate** | `simulate` / M1 (default) | Inline branch (lines 211, 364–453) | **No single mode wrapper.** `App.jsx` orchestrates `BentoChamber` (5 chambers), `ProcessCard` (inside BentoChamber), `ControlDeck`, `ProcessDetailsPanel`, `EventTimeline` |
| **2. Learn Map** | `learn` / M2 | Line 455 `<LearnMapView />` | `LearnMapView.jsx` (self-contained: SVG map, edge/state selectors, invalid-jump examples, zoom/pan, animejs token) |
| **3. Story Mode** | `story` / M3 | Line 457 `<StoryModeView />` | `StoryModeView.jsx` (self-contained: fixed `STORY_STEPS` walkthrough, Back/Next/Auto-play/Restart, progress nav, state strip) |

## 2. Engine and Data Mapping per Mode

| Mode | Engine files | Data files | Animation / other imports |
| --- | --- | --- | --- |
| **Simulate** | `engine/processSimulator.js` (all six operations via `App.jsx`: init, spawn, select, trigger event, guided demo, chamber grouping); `engine/processStateMachine.js` (PROCESS_STATES in `App`/`BentoChamber`/`StateIcon`; PROCESS_EVENTS + getValidEvents in `ControlDeck`/`ProcessDetailsPanel`) | `data/teamPhotos.js` only (App footer/shell); **no direct `lifecycleGuideData.js` import** | `motion/react` (App shell `LayoutGroup`/`MotionConfig`, `ProcessCard`) |
| **Learn Map** | `engine/processStateMachine.js` (`PROCESS_STATES` directly in `LearnMapView`; transition rules indirectly via guide data) | `data/lifecycleGuideData.js`: `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES` | `animejs` (`animate`, `svg`); `motion/react` not imported by view |
| **Story Mode** | `engine/processStateMachine.js` (`ALL_STATES` directly in `StoryModeView`; transition rules indirectly via guide data) | `data/lifecycleGuideData.js`: `STORY_STEPS` | `motion/react` |

- `lifecycleGuideData.js` itself imports `PROCESS_EVENTS`, `PROCESS_STATES`, `getValidEvents`, `transitionState` from the state machine; no mode imports `processSimulator.js` except Simulate via `App.jsx`.
- No Learn Map or Story Mode component imports any other mode's components.

## 3. Shared Components and Files

| Shared asset | Used by |
| --- | --- |
| `App.jsx` shell: header, mode tabs, lifecycle legend, footer | All 3 modes (always mounted; mode only swaps workspace) |
| `components/StateIcon.jsx` | App legend + Simulate (`BentoChamber`, `ProcessCard`, `ProcessDetailsPanel`) + `LearnMapView` + `StoryModeView` |
| `components/stateVisuals.js` (`STATE_VISUALS`) | App legend + all mode surfaces/components |
| `engine/processStateMachine.js` | Shared transition source for all modes (Simulate directly/Runtime; Learn/Story directly and via guide data) |
| `data/lifecycleGuideData.js` | Learn Map + Story Mode only (not Simulate) |
| `data/teamPhotos.js` (`TEAM_PHOTOS`) | App shell footer only |
| `src/index.css`, `src/styles/tokens.css` | Global styling for all modes |
| `motion/react` | App shell, `ProcessCard`, `StoryModeView` (not `LearnMapView`) |

**Mode-exclusive UI:** Simulate — `BentoChamber`, `ProcessCard`, `ControlDeck`, `ProcessDetailsPanel`, `EventTimeline`; Learn Map — all SVG map/controls inside `LearnMapView`; Story — all playback/stage UI inside `StoryModeView`. `LearnMapView` and `StoryModeView` share only `StateIcon`, `STATE_VISUALS`, engine constants, and guide data.

## 4. User-Defined Simulation Values (verified)

- **Only Mode 1 (Simulate) accepts user-defined values.** Search for `<input>`, `<textarea>`, `<select>`, `contentEditable`, and `type="number"` across `src/` found exactly one input element: `App.jsx` line 233 `#process-name-input` (`processName` state), submitting via `handleCreateProcess` → `spawnProcess(prev, processName)`.
- Simulate also accepts user-driven actions: process selection and kernel event buttons through `ControlDeck` (`triggerSimulationEvent`), plus `Guided Demo` and `Reset`. There are **no numeric input fields** for arrival time, burst time, priority, etc. — user-defined value is the process name only; simulation state is otherwise derived from chosen events.
- **Learn Map:** no text/numeric inputs; only click/pointer interactions (state/edge/invalid-example selection, zoom, pan).
- **Story Mode:** no inputs; fixed 10-step script with Back/Next/Auto-play/Restart/progress-step navigation.
- **Label discrepancy to resolve later:** `progress.md` Stage 22 is titled “Mode 3 PDF design (custom inputs/results emphasis)”, but in the actual app Mode 3 = Story Mode (scripted, no inputs) and Mode 1 = Simulate is the only mode accepting user-defined values. Treat stage-title assumptions about custom inputs in Mode 3 as unverified; confirm at Stage 22.

## 5. Uncertain / Notable File Associations

- **Simulate has no single mode file:** its logic is split between `App.jsx` (mode branch, spawn form, handlers) and five components, so any Mode 1 PDF/export work must account for `App.jsx` as the mode coordinator.
- **`lifecycleGuideData.js` is shared by Modes 2 and 3, not Mode 1**; `processSimulator.js` is exclusive to Mode 1.
- **`StateIcon` / `stateVisuals.js` are cross-mode shared presentation primitives**, not mode-specific.
- All component-to-mode associations above are confirmed from explicit imports/conditional rendering; no orphaned or ambiguous UI files were found.
- Existing tests (`tests/`) do not map to UI modes beyond engine/guide data; guided-demo test relates to Simulate data, Story-steps test relates to Story data.

---

# Stage 5 — Simulate Mode UI Inspection

**Status:** Complete (Stage 5 only; no application source changes)
**Scope:** Targeted UI inspection of Mode 1 (`simulate`) in `App.jsx` and its five Simulate-only components. Learn Map and Story Mode not inspected here; no tests run.

## 1. How Simulate UI Is Assembled (`src/App.jsx`)

Wrapper: `MotionConfig reducedMotion="user"` → `LayoutGroup` → blueprint grid page. The shell is shared with other modes; only the relevant Simulate parts are listed.

| Region | Location in `App.jsx` | Contents |
| --- | --- | --- |
| Header panel | lines 92–209 | Course/assignment kicker (`Operating System (CSIT-502) · OS Innovative Practice Assignment`), title `CacheOS — Process Lifecycle Lab`, badge `Group G3 · Team Cache`, topic line, team member chips, faculty name, mode-specific description (Simulate text: “Create processes, select a card, and trigger kernel events…”), and three mode tab buttons (`M1 Simulate`, `M2 Learn Map`, `M3 Story Mode`). |
| Simulate spawn bar | lines 211–307 (only when `activeMode === 'simulate'`) | Form with label `NEXT PID: P{nextPidNumber}`, text input `#process-name-input` (placeholder `Process name (e.g. cache-sync)…`), submit button `Create Process`; status line `Processes: {n} · CPU: {pid or idle} · Tick t=NN`; buttons `Guided Demo` and `Reset`. |
| Lifecycle legend | lines 311–360 (all modes) | `Lifecycle` strip: state chips with `StateIcon`, state label, count `(n)`, connected by event labels from `TRANSITION_STRIP` (`—event→`). |
| Simulate workspace | lines 364–453 | Empty-state banner (when `sim.processes.length === 0`): prompt to name a process and press Create Process or load demo, with `Load Guided Demo` button. Then 3-column bento grid: left `New` + `Ready` chambers (`lg:col-span-4`), center tall CPU/Running chamber (`lg:col-span-4`, `min-h-[260px]`, `isCpuChamber`), right `Waiting/Blocked` + `Terminated` chambers + `ProcessDetailsPanel` (`lg:col-span-4`). Below grid: `ControlDeck`, then `EventTimeline`. |
| Footer | lines 461–517 (all modes) | Project title, `Group G3 · Team Cache`, course/faculty, four team cards with embedded photos (`TEAM_PHOTOS`). |

## 2. Simulate Components — Visible Sections, Labels, Data

### `BentoChamber.jsx` (140 lines) — state chamber panel
- **Props:** `state`, `processes`, `selectedPid`, `onSelectProcess`, `isCpuChamber`, `className`.
- **Header:** state code (`visual.code`), `StateIcon`, title (state name; `CPU / Running` for CPU chamber), state subtitle, count badge (`N process` / `N processes`).
- **CPU-only:** decorative clock ruler `| 00 | 25 | 50 | 75 | 100 CLK`; footer `CORE 0 REGISTER` with live dot and status text `EXECUTING {pid}` or `CPU IDLE`; extra live styling when busy.
- **Body:** empty-state copy (`visual.emptyText`) if no processes, otherwise a `ProcessCard` per process. Ready chamber passes `queueIndex`; other chambers do not.

### `ProcessCard.jsx` (99 lines) — selectable process card (`motion.button`)
- **Props:** `process`, `isSelected`, `onSelect`, `queueIndex`.
- **Displayed:** PID badge, process name (truncated), queue badge for Ready only (`QUEUE #1 · HEAD` or `QUEUE #n`), state chip with `StateIcon` + state label, optional `SELECTED` badge, step counter (`N step`/`N steps`).
- Selection changes border/background/shadow; animated movement via shared `layoutId={process-card-${pid}}`; calls `onSelect(pid)` on click.

### `ControlDeck.jsx` (185 lines) — kernel event controls + feedback
- **Props:** `onTriggerEvent`, `lastFeedback`, `selectedProcess`.
- **Header:** `Kernel Event Controls`; status `SELECTED: {pid} · {STATE}` or `NO PROCESS SELECTED`; explanatory paragraph (valid events highlighted; greyed events still respond and explain kernel rule; or prompt to select/create process).
- **Buttons (6), each with label + transition hint:** `Admit` (New → Ready), `Dispatch` (Ready → Running), `Timeout` (Running → Ready), `I/O Request` (Running → Waiting), `I/O Complete` (Waiting → Ready), `Exit` (Running → Terminated). Valid-for-selected-process buttons highlighted with `✓ VALID`; invalid buttons remain enabled/clickable. Click calls `onTriggerEvent(event)`.
- **Feedback banner (`role="status"`, `aria-live="polite"`):** idle text `KERNEL BUS · READY` + instruction copy; after an action: `✓ TRANSITION ACCEPTED` or `✕ INVALID TRANSITION BLOCKED`, tick `t=NN`, `Process: {pid} ({name})` or `None`, `State: {state}`, `Event: {event}`, reason sentence, and `Valid next events:` chips (or `None (Terminated)`). Color changes valid/error/idle.

### `ProcessDetailsPanel.jsx` (127 lines) — Selected Process PCB inspector
- **Prop:** `selectedProcess`.
- **Header:** `Selected Process`, side label `PCB INSPECTOR`.
- **Empty state:** “No process selected. Create a process or load the Guided Demo to inspect its PCB and valid transitions.”
- **Selected:** PID badge, process name, `Steps: N`; `STATE:` chip with icon/state; if history exists, `Last: {from} —{event}→ {to}`; `VALID NEXT EVENTS (highlighted in controls below):` chips or `None (Terminated)`.

### `EventTimeline.jsx` (90 lines) — event log
- **Prop:** `logs`; renders `[...logs].reverse()` (newest first).
- **Header:** `Event Log Timeline`, `N events` badge, label `CHRONOLOGICAL TRACE · LATEST FIRST`.
- **Empty state:** “Trace buffer empty. Every create, transition, and blocked attempt appears here with tick order.”
- **Log card per entry (horizontal scroll list):** `t=NN · PID`, `OK` or `BLOCKED` badge, transition line (`{from} → {event} → {to}` for success; `{from} ✕ {event}` for blocked), truncated reason (`line-clamp-2`). Border/colors reflect success vs blocked.

## 3. Dynamically Changing UI vs Static Content

**Dynamic during simulation:**
- Header/legend counts: `Processes: n`, `CPU: pid/idle`, `Tick t=NN`, legend state counts `(n)`.
- Spawn bar `NEXT PID: P{n}`; `Create Process` form input resets after submit.
- Empty-state banner visibility when zero processes.
- Chamber contents (`ProcessCard` list), per-chamber process count, empty-state copy vs cards.
- CPU chamber busy styling, live dot, `EXECUTING {pid}` / `CPU IDLE`, and header CPU PID.
- ProcessCard: state visuals/label, step count, selection styling/`SELECTED`, Ready queue position/head badge, animated position between chambers.
- ControlDeck: selected-process status, which event buttons show `✓ VALID`/highlighting, feedback banner message/colors/tick/reason/valid-next chips.
- ProcessDetailsPanel: empty vs populated, PID/name/state/steps, last history entry, valid next event chips.
- EventTimeline: event count, log cards (newest first), OK/BLOCKED styling and reasons.

**Static / fixed content:**
- Header branding, course/topic/group/team/faculty text, mode tab labels, Simulate description, footer and team photos.
- Section headings and labels (`Kernel Event Controls`, `Selected Process`, `PCB INSPECTOR`, `Event Log Timeline`, `CORE 0 REGISTER`, clock ruler ticks).
- Button labels and transition hints; ControlDeck explanatory paragraph (switches only between selected/no-selection variants); ProcessDetails empty-state copy; timeline header and empty-state copy.
- Lifecycle legend state/event sequence (only counts change).

## 4. Displayed Process Information (complete set observed)
Per process: PID, name, current state (label + icon + color code), step count, last transition history entry (from/event/to), Ready queue position/head status, and selected flag. Simulation-level: total process count, current CPU process or idle, tick counter, last feedback (ok/blocked, pid/name, state, event, reason, valid next events), and chronological log entries (tick, pid, ok/blocked, from/event/to, reason). No arrival/burst/priority/register values are displayed or entered.

## 5. Uncertain / Notable Associations
- Simulate UI is split across `App.jsx` shell/spawn/legend/layout and the five components; there is no single Simulate root component.
- The lifecycle legend uses the same markup for all modes and counts are derived from the Simulate `chambers` even while another mode is active (legend remains visible in all modes); this is a shell detail to account for if exporting mode-specific UI.

---

# Stage 6 — Simulate Mode PDF Data Requirements

**Status:** Complete (Stage 6 only; no source changes, no tests, no dependencies)
**Scope:** Only the data/state code relevant to Simulate Mode export: `src/engine/processSimulator.js`, `src/engine/processStateMachine.js`, and the `App.jsx` state access point. No unrelated UI inspected.

## 1. Complete Current Simulation State (`sim`)

Produced by `createInitialSimulation()` and replaced immutably by every simulator operation. Exact shape:

| Field | Type / initial | Meaning |
| --- | --- | --- |
| `processes` | array, `[]` | All process records currently in the simulation (in creation order). |
| `readyOrder` | array of pid strings, `[]` | FIFO ordering of `Ready` PIDs; drives Ready chamber order. |
| `selectedPid` | string or `null`, `null` | Currently selected process; set by spawn (new PID), click selection, guided demo. |
| `nextPidNumber` | number, `1` | Next sequential PID number (`P1`, `P2`, …). |
| `tick` | number, `0` | Global logical tick; increments on every spawn, every event attempt, including blocked/no-selection attempts; **not** incremented by `selectProcess`. |
| `logs` | array, `[]` | Chronological append-only event trace; every create, accepted transition, and blocked attempt (newest last; UI reverses for display). |
| `lastFeedback` | object or `null`, `null` | Latest operation result; `null` initially. |

### Process record (stored in `sim.processes[i]`)

Returned by `createProcess` and updated via `applyProcessEvent`:

```js
{
  pid,        // string, e.g. "P1"
  name,       // string, stored user-defined name (or default)
  state,      // one of PROCESS_STATES values
  stepCount,  // number, starts at 1 (create), +1 per accepted transition
  history: [  // immutable chronological per-process transitions
    { step, from, event, to, timestamp }
  ]
}
```

- `from` is `null` for the initial `create` entry; `timestamp` equals the simulation tick when the step occurred.
- `history` includes creation as step 1 and one entry per successful transition; blocked attempts do not modify process/history/stepCount.

### Event log entry (`sim.logs[i]`)

```js
{
  id,              // `t${tick}-${pid ?? 'none'}-${event}`
  tick,            // number
  pid,             // "P1" etc., or "—" for no-selection attempt
  processName,     // stored name, or "None" for no-selection attempt
  ok,              // boolean: accepted vs blocked
  from,            // source state (null at create / no selection)
  event,           // one of PROCESS_EVENTS values (or custom "demo" never logged)
  to,              // destination state (null for no selection; same as from on blocked transition)
  reason,          // human-readable kernel explanation
  validNextEvents  // string[] valid events for relevant state
}
```

### Feedback object (`sim.lastFeedback`)

`{ ok, pid, processName, currentState, event, reason, validNextEvents, tick }`.

- Idle: `null` (UI shows ready banner).
- No-selection attempt: `ok:false`, `pid:null`, `processName:'No process selected'`, `currentState:null`.
- Guided demo: `ok:true`, pid `P4`, processName `cache-sync`, currentState `Ready`, `event:'demo'`, tick = demo tick, human-readable demo reason, validNextEvents for Ready.

## 2. User-Defined Values and Storage

- The **only user-defined value** is the process name string from `#process-name-input`; `App.jsx` stores it in local `processName` state and passes it to `spawnProcess(prev, processName)`.
- `spawnProcess` normalizes it: must be string → `.trim()` → `.slice(0, 28)`; empty/blank becomes default `Task ${num}` (e.g., `Task 1`). Normalized name is stored on `process.name` and copied into that process's log/feedback `processName` fields.
- PIDs are auto-assigned sequentially (`P${nextPidNumber}`); no numeric fields (arrival/burst/priority) exist. Name uniqueness is not enforced.
- `selectProcess` only changes `selectedPid`; no tick/log/feedback change. `Reset` restores `createInitialSimulation()`; `Guided Demo` replaces state with `createGuidedDemo()`.

## 3. Functions Required to Build a Complete Simulate PDF

From `src/engine/processSimulator.js`:

| Function | Role for export |
| --- | --- |
| `createInitialSimulation()` | Empty snapshot schema (new/ungenerated simulation). |
| `spawnProcess(sim, rawName)` | Creates process in `New`, assigns PID, normalizes name, selects it, ticks, appends `create` log/feedback. |
| `selectProcess(sim, pid)` | Selection only; useful if PDF reflects selected process. |
| `triggerSimulationEvent(sim, event)` | Applies user event to `selectedPid`; enforces single-CPU/FIFO Ready rules; increments tick; appends accepted or blocked log + feedback; preserves process state on rejection. |
| `createGuidedDemo()` | Produces the preloaded 6-process demo snapshot (P1 Terminated, P2 Waiting/Blocked, P3 Running, P4+P5 Ready with P4 head, P6 New; P4 selected). |
| `getProcessesByChamber(sim)` | Groups `sim.processes` into five state arrays; Ready ordered by `sim.readyOrder` (use for state-grouped PDF sections). |

From `src/engine/processStateMachine.js`:

- `PROCESS_STATES` (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`), `PROCESS_EVENTS` (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`), `ALL_STATES`, `ALL_EVENTS`.
- `getValidEvents(state)` to derive valid next events per process; `TRANSITION_TABLE` / `transitionState` / `canTransition` for transition rules/explanations if the PDF includes reference content.
- `createProcess` / `applyProcessEvent` are used internally; PDF generation should consume stored snapshots rather than re-run transitions.
- Presentation-only state metadata (colors/codes/subtitles) lives separately in `src/components/stateVisuals.js` (`STATE_VISUALS`) if the PDF needs matching state styling; avoid importing React components (`StateIcon`) into a PDF renderer.

## 4. Where Complete Data Is Accessed for Export

- The single source of truth is React-local state in `src/App.jsx` line 55: `const [sim, setSim] = useState(() => createInitialSimulation());`.
- Derived views in `App.jsx`: `chambers = getProcessesByChamber(sim)` (line 58) and `selectedProcess = sim.processes.find(p => p.pid === sim.selectedPid) ?? null` (lines 59–60).
- Every mutation goes through `setSim` with pure simulator functions; there is no global store, context, API, or persistence. To export, an export handler must receive the current `sim` snapshot (e.g., rendered inside the Simulate shell/header where `sim` is in scope, or passed via callback) and compute all PDF sections from `sim` + the engine helpers above. The snapshot is plain serializable JS data (arrays/objects/strings/numbers/booleans/null).
- Export data checklist: simulation metadata (`tick`, process count per state, CPU process or idle, selected PID, `readyOrder`), all process records with full `history`, full `logs` trace (including blocked attempts and reasons/valid-next lists), and `lastFeedback` as the latest result. For display-order fidelity note logs are chronological in `sim.logs` and shown reversed in `EventTimeline`.

## 5. Notes / Uncertainties
- `readyOrder` exists in the simulation state and `getProcessesByChamber` output but was not listed in the Stage 3 field summary; confirmed now.
- No export/snapshot API exists yet; access must be wired from `App.jsx`'s `sim` state when implementing (Stage 20/23), without changing engine purity.

---

# Stage 7 — Simulate Mode Explanations and Visual Content

**Status:** Complete (Stage 7 only; no source changes/tests/dependencies)
**Scope:** Explanatory/visual sources relevant to Simulate PDF export: `stateVisuals.js`, `tokens.css`, `StateIcon.jsx`, Simulate copy in `App.jsx`/components, engine explanation sources, and `lifecycleGuideData.js` availability check. Learn Map/Story internals not inspected beyond shared data exports.

## 1. State Descriptions and Lifecycle Explanations in Simulate

### From `src/components/stateVisuals.js` (`STATE_VISUALS`, canonical)
| State | code | shortTag | subtitle (displayed in chamber header) | emptyText (displayed when chamber empty) |
| --- | --- | --- | --- | --- |
| `New` | `S0` | `NEW` | Admission Staging | No newly spawned processes. Create one above. |
| `Ready` | `S1` | `RDY` | FIFO Queue Order | Ready queue empty. Admit a New process or finish I/O. |
| `Running` | `S2` | `RUN` | Single-Core Execution Unit | CPU idle. Dispatch the head of the Ready queue. |
| `Waiting/Blocked` | `S3` | `WAIT` | Blocked on I/O Device | No blocked processes awaiting I/O. |
| `Terminated` | `S4` | `EXIT` | Exited Lifecycle | No terminated processes logged. |

- `shortTag` is **not used in Simulate** (used in Learn Map); Simulate uses `code`, `subtitle`, `emptyText`, and raw `state` labels.
- **Lifecycle legend** (`App.jsx` `TRANSITION_STRIP`, lines 39–45; rendered 311–360 in all modes): `New —admit→` · `Ready —dispatch→` · `Running —timeout / I/O request / exit→` · `Waiting/Blocked —I/O complete → Ready→` · `Terminated` (no outgoing). Chips show `StateIcon`, raw state label, dynamic count `(n)`, and visual colors. Note `TRANSITION_STRIP` is a hand-written condensed summary, not derived from `TRANSITION_TABLE`.
- **Chamber labels** (`BentoChamber.jsx`): state code + icon + title (state name; center chamber titled `CPU / Running`), subtitle from `STATE_VISUALS`, count badge, CPU ruler `| 00 | 25 | 50 | 75 | 100 CLK`, CPU footer `CORE 0 REGISTER` + `EXECUTING {pid}` or `CPU IDLE`. Empty chamber shows `emptyText`.
- **Simulate header copy** (`App.jsx` line 158–159): “Create processes, select a card, and trigger kernel events. Valid transitions move across chambers; invalid ones explain the kernel rule.”
- **Zero-process banner** (`App.jsx` 366–398): “Create a process to begin — name it above and press **Create Process**, or load the ready-made demo scenario.” + button `Load Guided Demo`.
- **Spawn bar labels** (`App.jsx` 226–263): `NEXT PID: P{n}`, placeholder `Process name (e.g. cache-sync)…`, `Create Process`, `Guided Demo`, `Reset`, status `Processes: n · CPU: pid/idle · Tick t=NN`.

## 2. Event Names, Descriptions and Transition Explanations

### Event names and label/hints
- Engine event values (`PROCESS_EVENTS`): `create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`.
- ControlDeck buttons (`CONTROL_BUTTONS`, `ControlDeck.jsx` lines 3–10) — **no create button** (creation via spawn form):
  - `Admit` — `New → Ready`
  - `Dispatch` — `Ready → Running`
  - `Timeout` — `Running → Ready`
  - `I/O Request` — `Running → Waiting`
  - `I/O Complete` — `Waiting → Ready`
  - `Exit` — `Running → Terminated`
- Valid transitions (`TRANSITION_TABLE`): `create` null→New; `admit` New→Ready; `dispatch` Ready→Running; `timeout` Running→Ready; `I/O request` Running→Waiting/Blocked; `I/O complete` Waiting/Blocked→Ready; `exit` Running→Terminated; Terminated has none.
- ControlDeck static copy: heading `Kernel Event Controls`; selected status `SELECTED: {pid} · {STATE}` / `NO PROCESS SELECTED`; explanatory paragraph: selected → “Highlighted events are valid for the selected process now. Greyed events still respond — the kernel explains why they are blocked.”; no selection → “Create or select a process first; its valid events will light up here.”; button `✓ VALID` badge; idle feedback heading `KERNEL BUS · READY` + “Create a process or load Guided Demo, select any process card, and trigger a kernel event to test valid or invalid transitions.” Feedback after action: `✓ TRANSITION ACCEPTED` / `✕ INVALID TRANSITION BLOCKED`, tick, pid/name, state, event, reason, valid-next-event chips (or `None (Terminated)`).

### Engine-generated explanations (dynamic outputs stored in logs/feedback)
- **Valid transitions** — static reason map in `processStateMachine.js` (`VALID_REASON_DESCRIPTIONS`, private):
  - create: “Process created and placed in the New state.”
  - admit: “Process admitted from New into the Ready queue.”
  - dispatch: “CPU dispatcher assigned the Ready process to Running.”
  - timeout: “Time quantum expired; Running process preempted back to Ready.”
  - I/O request: “Running process requested I/O and moved to Waiting/Blocked.”
  - I/O complete: “I/O finished; Waiting/Blocked process returned to the Ready queue.”
  - exit: “Running process finished execution and moved to Terminated.”
- **Invalid transitions** — built by `transitionState` from private `EVENT_REQUIREMENT_HINTS` + appended valid-events sentence (`Valid next events: …` or `No further events are valid.`):
  - admit: only a New process can be admitted to Ready.
  - dispatch: only Ready can be dispatched; Waiting/Blocked cannot jump directly to Running and must wait for I/O complete → Ready.
  - timeout / I/O request: only a Running process on the CPU can issue these.
  - I/O complete: only a Waiting/Blocked process can receive I/O complete.
  - exit: only a Running process can exit normally to Terminated.
  - Special cases: pre-creation (`null`) cannot trigger an event, must `create` first; Terminated is already final.
  - Unknown state/event messages are produced for invalid lookups.
- **Multi-process blocks** (`processSimulator.js` inline templates):
  - CPU busy: `CPU is busy running {pid} ({name}). Only one process can run at a time; trigger timeout, I/O request, or exit on {pid} before dispatching {target}.`
  - FIFO: `Ready queue enforces FIFO order: {head} is first in the Ready queue ahead of {target}. Select {head} (queue head) to dispatch next.`
  - No selection: `applyProcessEvent(null, event)` reason (“Cannot trigger "…" before a process exists. Run "create" first to spawn a process in New.” + valid events).
- **Create reason** (`spawnProcess`): `Created {pid} ({name}) in the New state.`
- **Guided demo reason** (`createGuidedDemo`): `Guided demo loaded with 6 processes across all 5 states. Try Dispatch on P4 while P3 is Running, or select P5 to test Ready queue FIFO order.`
- **Other Simulate explanatory copy:** ProcessDetailsPanel header `Selected Process` / `PCB INSPECTOR`, empty copy “No process selected. Create a process or load the Guided Demo to inspect its PCB and valid transitions.”, `VALID NEXT EVENTS (highlighted in controls below):`, `Last: {from} —{event}→ {to}`, `None (Terminated)`; EventTimeline `Event Log Timeline`, `CHRONOLOGICAL TRACE · LATEST FIRST`, empty copy “Trace buffer empty. Every create, transition, and blocked attempt appears here with tick order.”; ProcessCard labels `QUEUE #1 · HEAD`, `QUEUE #n`, `SELECTED`, `N step(s)`.

## 3. State Colors, Labels, Icons

### Colors (`src/styles/tokens.css`, used via `STATE_VISUALS` CSS variables)
| State | bg | border | ink |
| --- | --- | --- | --- |
| New | `--state-new-bg #DCEBFA` | `--state-new-border #235B96` | `--state-new-ink #133457` |
| Ready | `--state-ready-bg #D5F0E9` | `--state-ready-border #0F766E` | `--state-ready-ink #0B4A45` |
| Running | `--state-running-bg #FFE8C7` | `--state-running-border #B85D08` | `--state-running-ink #5E2F02` (plus `--state-running-tick #F3DEC0`) |
| Waiting/Blocked | `--state-waiting-bg #E4DEFA` | `--state-waiting-border #5B4B96` | `--state-waiting-ink #2D2357` |
| Terminated | `--state-terminated-bg #FADFE2` | `--state-terminated-border #943B43` | `--state-terminated-ink #541F24` |

- Also used in Simulate: `--feedback-valid-bg #EDF7F5` / border `#0F766E` / ink `#0B4A45`; `--feedback-error-bg #FDF2F2` / border `#B42318` / ink `#611510`; `--cpu-live #B85D08`; surfaces `#F5F7FA`, `#EDF2F8`, `#F8FAFD`, `#FFFFFF`; ink `#0F1E36`, `#33465F`; border `#1B3256`, `#7E96B4`; fonts IBM Plex Sans / JetBrains Mono.
- Usage: legend chips & chamber headers use bg/border/ink; process cards use state `borderLeftColor`, chip bg/border/ink; selected card border `--border-ink`; feedback/banner uses valid/error palette. Inline `style` references CSS variables — raw hex exists only in `tokens.css`.

### Icons (`src/components/StateIcon.jsx`, inline SVG, `currentColor`, 16×16 viewBox)
- New: rounded square outline + plus sign.
- Ready: three horizontal lines (top two full, third shorter).
- Running: filled play triangle.
- Waiting/Blocked: two vertical pause bars.
- Terminated: square outline + filled inner square.
- Default fallback: circle. Icons are React-rendered inline SVG; there is **no data-file or asset copy** of these paths — PDF renderer must port the path geometry from this component (or render own equivalents), not import the React component.

## 4. Static vs Dynamically Generated

- **Static:** state labels/codes/shortTags/subtitles/emptyText, color tokens, icon geometry, legend transition sequence, chamber headings/CPU labels, event button labels/hints, ControlDeck/ProcessDetails/Timeline explanatory copy, header/footer/team copy, spawn form labels. Engine valid-reason descriptions, invalid-hint templates, and CPU/FIFO templates are static strings; they become context-specific once filled with runtime values.
- **Dynamic:** all counts/tick/PIDs/names/states/stepCounts/history; selected process details (`Last:` transition, valid next events); `lastFeedback` accepted/blocked status, reason, tick, valid-next chips; `logs` entries (OK/BLOCKED, transition line, truncated reason); Ready queue position/head; CPU busy/idle & EXECUTING PID; empty vs populated chamber/banner visibility; ProcessCard selection/state styling. For PDF, export `sim.logs`/`sim.lastFeedback` reasons **verbatim** rather than regenerating them.

## 5. Existing Data Files vs Component-Embedded Content (reuse guidance)

| Source | Contains | Used by Simulate? | Notes for PDF |
| --- | --- | --- | --- |
| `components/stateVisuals.js` | `STATE_VISUALS`: css var refs, `code` (S0–S4), `shortTag`, `emptyText`, `subtitle` | Yes (App legend, chambers, cards, panel) | Canonical state presentation metadata; reuse as-is. |
| `styles/tokens.css` | Raw hex color palettes, feedback colors, surfaces/ink, fonts, geometry | Yes via vars | Resolve CSS variables to hex for PDF. |
| `components/StateIcon.jsx` | Per-state inline SVG paths | Yes | Only location of icon geometry; port paths into PDF drawing or omit if text label suffices. |
| `engine/processStateMachine.js` | `PROCESS_STATES`, `PROCESS_EVENTS`, `TRANSITION_TABLE`, `getValidEvents`, transition reason generation (private reason/hint maps) | Yes | Reasons already stored in logs/feedback; constants useful for legend/tables. |
| `engine/processSimulator.js` | CPU/FIFO/create/demo reason templates (private inline) | Yes | Outputs stored in `sim.logs`/`lastFeedback`; no separate export needed. |
| `App.jsx` | `TRANSITION_STRIP`, Simulate header copy, spawn labels, empty banner copy, footer/team | Yes | Legend strip and copy are embedded in shell, not data files. |
| Simulate components | Button labels/hints (`CONTROL_BUTTONS`), CPU labels, queue/selected/step labels, empty-state/help copy | Yes | Embedded in JSX; PDF must reproduce copy or refactor later (outside this investigation). |
| `data/lifecycleGuideData.js` | `EVENT_PLAIN_LABELS` (7 plain event meanings) and `STATE_GUIDE` (state, meaning, analogy, commonMistake, validNextEvents); plus Learn/Story-only nodes/edges/examples/story | **No direct Simulate import** | Available canonical explanatory content; if Simulate PDF wants plain-language event/state meanings, reuse these exports rather than duplicating wording. Current Simulate UI shows only `STATE_VISUALS` subtitles/copy + engine reasons. |

**Bottom line for Simulate PDF content:** it must carry (a) current `sim` data/logs/feedback, (b) lifecycle legend + state color/icon/label mapping, (c) per-state chamber/process presentation data from `STATE_VISUALS`/`tokens.css`, (d) engine-generated transition/blocked reasons as stored, and (e) static instruction/help copy if the PDF mirrors the UI. State/event plain-language explanations already exist in `lifecycleGuideData.js` (currently Learn-only) and should be reused from there if included, not rewritten or duplicated.

---

# Stage 8 — Consolidated Simulate Mode PDF Requirements

**Status:** Complete (Stage 8 only; implementation-focused consolidation; no source changes/tests/dependencies)

## 1. Exact Content the Simulate PDF Must Contain

**Required (current simulation record):**
1. **Document header/identity:** `CacheOS — Process Lifecycle Lab` / `Process State Transition Simulator`; `Group G3 · Team Cache`; `Operating System (CSIT-502) · Prof. Shruti Lashkari`; team members (Kushagra Singh Tomar, Bhagyesh Jain, Harshit Singhi, Aanchal Gupta). Optional compact footer/credits; team photos optional (heavy base64).
2. **Simulation summary:** snapshot tick `t=NN`, total process count, per-state counts (New/Ready/Running/Waiting-Blocked/Terminated), current CPU process PID or `CPU IDLE`, selected PID (or none), and Ready queue order (`sim.readyOrder`, with head marked `QUEUE #1 · HEAD`).
3. **Lifecycle overview/legend:** all 5 states with code (`S0`–`S4`), raw state label, icon/color, subtitle, and transition strip: `New —admit→`, `Ready —dispatch→`, `Running —timeout / I/O request / exit→`, `Waiting/Blocked —I/O complete → Ready→`, `Terminated` (none).
4. **Processes:** every process in `sim.processes` — either grouped by state/chamber (lifecycle order New → Ready → Running → Waiting/Blocked → Terminated) or listed in creation order; recommended grouped by state plus full table. Per process: PID, stored name, state, step count, selected flag, Ready queue position/head (if Ready), current valid next events, and last transition.
5. **Per-process transition history:** full `process.history` for each process (step, tick/timestamp, from, event, to), including creation step (`from: null`).
6. **Event log trace:** **all** `sim.logs` entries, including accepted transitions, blocked attempts, creation events, and no-selection attempts. Per entry: tick, PID, process name, `OK`/`BLOCKED`, transition text (`from → event → to` for OK; `from ✕ event` for blocked; `None → create → New` at creation), full `reason`, and `validNextEvents`. Export reasons verbatim from stored logs.
7. **Latest feedback:** `sim.lastFeedback` block if non-null (status accepted/blocked, tick, process/state/event, full reason, valid next events); otherwise an idle placeholder.
8. **Empty-simulation handling:** if no processes/logs, render explicit “no processes / trace empty” state rather than blank sections.

**Optional / reuse-only (not currently displayed in Simulate UI):**
- State meanings/analogies/common mistakes from `lifecycleGuideData.js` `STATE_GUIDE`, and plain-language event labels from `EVENT_PLAIN_LABELS` — reuse directly if the PDF includes an educational reference; do not rewrite copy.
- Simulate UI help copy (ControlDeck instructions, empty-state messages) only if mirroring the UI; not strictly simulation data.

## 2. Exact Source Files and Data Fields Needed

| Source file | Needed items |
| --- | --- |
| `src/App.jsx` | `sim` state (line 55, source of truth); derived `chambers = getProcessesByChamber(sim)` (line 58) and `selectedProcess` (lines 59–60); `TRANSITION_STRIP`; header/footer/team text; Simulate spawn/empty-state copy if mirrored. |
| `src/engine/processSimulator.js` | State schema (`processes`, `readyOrder`, `selectedPid`, `nextPidNumber`, `tick`, `logs`, `lastFeedback`); `getProcessesByChamber(sim)`; action functions only if PDF builder needs to reproduce state (normally read snapshot only). |
| `src/engine/processStateMachine.js` | `PROCESS_STATES`, `PROCESS_EVENTS`, `ALL_STATES`, `ALL_EVENTS`, `TRANSITION_TABLE`, `getValidEvents(state)`; `transitionState`/`canTransition` only if reference rules are generated. Engine reason strings are already stored in logs/feedback. |
| `src/components/stateVisuals.js` | `STATE_VISUALS`: `code`, `shortTag`, `subtitle`, `emptyText`, CSS var names for `bg`/`border`/`ink`. |
| `src/styles/tokens.css` | Hex values for state palettes, feedback palettes, surfaces/ink/borders, fonts, geometry. |
| `src/components/StateIcon.jsx` | Inline SVG icon geometry per state (only source; port paths, do not import React component). |
| `src/data/lifecycleGuideData.js` | Optional reuse: `EVENT_PLAIN_LABELS`, `STATE_GUIDE` (`meaning`, `analogy`, `commonMistake`, `validNextEvents`). Not currently imported by Simulate. |
| `src/data/teamPhotos.js` | Optional footer portraits (`TEAM_PHOTOS`, base64 data URIs). |
| Simulate components (`ControlDeck.jsx`, etc.) | Only if mirroring UI copy: `CONTROL_BUTTONS` labels/hints, labels like `PCB INSPECTOR`, `CHRONOLOGICAL TRACE · LATEST FIRST`, `CORE 0 REGISTER`, queue/selected/step labels. |

**Exact data fields to read from snapshot `sim`:** `sim.processes[].{pid, name, state, stepCount, history}` with `history[].{step, from, event, to, timestamp}`; `sim.readyOrder[]`; `sim.selectedPid`; `sim.tick`; `sim.nextPidNumber` (optional header); `sim.logs[].{id, tick, pid, processName, ok, from, event, to, reason, validNextEvents}`; `sim.lastFeedback.{ok, pid, processName, currentState, event, reason, validNextEvents, tick}`.

## 3. Capturing the Current Snapshot from `App.jsx`

- `sim` is React-local state: `const [sim, setSim] = useState(() => createInitialSimulation());` (line 55). There is no global store/context/API/persistence.
- Put the export trigger where `sim` is in scope (e.g., Simulate header/spawn bar, conditionally rendered when `activeMode === 'simulate'`; or pass a callback/handler prop from `App`), and pass the **current `sim` value at click time** to a pure PDF-builder function.
- Recommended snapshot object: `{ sim, chambers: getProcessesByChamber(sim), selectedProcess, validNextByPid: map(pid → getValidEvents(proc.state)) }`, plus optional doc metadata (team/course constants can be passed or imported). `sim` is treated as immutable (every action replaces state with new arrays/objects), so a direct reference is safe for synchronous generation; copy arrays/objects if generation is async or deferred. Do not read DOM text.
- Export should work for both empty (`createInitialSimulation()`) and populated (`createGuidedDemo()` or user-built) states; if placed in the shared shell, gate visibility/enablement to Simulate mode or ensure it clearly exports Simulate data only.
- Note: `sim` state remains mounted in `App` even when another mode tab is active; exporting “Simulate” should use `sim` regardless, but UI button recommended in Simulate context.

## 4. Including Custom Names, States, Histories, Logs, Blocked Attempts, Tick, Ready Order

- **Custom process names:** already normalized on creation (`trim`, max 28 chars, blank → `Task N`) and stored in `process.name` plus log/feedback `processName`; render `process.name` exactly (do not re-read input, do not truncate further). Names may duplicate — always key/identify by `pid` (`P1`, `P2`, …).
- **States:** use raw stored values (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`); map via `STATE_VISUALS[state]` for code/subtitle/colors and `StateIcon` geometry. Current CPU process = `processes.find(p => p.state === 'Running')` (or `chambers.Running[0]`), header shows `EXECUTING {pid}` / `CPU IDLE`.
- **Histories:** per process render all `history` rows in order; `step` starts at 1 (`create`, `from: null`), increments per accepted transition; `timestamp` is the simulation tick at that step; `Last:` is last history entry. Blocked attempts never appear in process history — they live in logs/feedback.
- **Event logs:** use `sim.logs` in stored chronological order. Note UI `EventTimeline` displays `[...logs].reverse()` newest-first; PDF may follow UI or chronological order, but must state the order. Include every entry: accepted (`ok:true`), blocked (`ok:false`, `from === to` for kernel-rule blocks, reason explains rule), create (`from:null`), no-selection (`ok:false`, `pid:'—'`, `processName:'None'`, `from:null`, `to:null`), guided-demo feedback is not a log entry (`event:'demo'` only in `lastFeedback`).
- **Blocked attempts:** render with `BLOCKED` badge/error color, `{from ?? 'None'} ✕ {event}` line, full `reason` (do not apply UI `line-clamp-2`), and `validNextEvents` chips; CPU-busy/FIFO reasons are stored verbatim with runtime PIDs/names — export as-is.
- **Tick:** `sim.tick` is global logical counter; increments by 1 on each spawn and each event attempt (including blocked and no-selection attempts); `selectProcess` does **not** increment. Use `tick`/`entry.tick` formatted `t=NN` (UI padStart 2); `history.timestamp` is tick, not wall-clock.
- **Ready queue order:** use `sim.readyOrder` (array of Ready PIDs in FIFO order) or `getProcessesByChamber(sim)[Ready]` (helper filters to currently Ready and preserves order); first entry is head (`QUEUE #1 · HEAD`), subsequent `QUEUE #2`, etc. Do not rely on `sim.processes` order for Ready.

## 5. Reusable Explanations, Labels, Colors, State Visuals

- **State visuals:** `STATE_VISUALS` from `src/components/stateVisuals.js` — `code` (`S0`–`S4`), `subtitle` (Admission Staging / FIFO Queue Order / Single-Core Execution Unit / Blocked on I/O Device / Exited Lifecycle), `emptyText`, and `shortTag` if needed. Do not redefine state subtitles/colors in PDF code.
- **Colors:** resolve CSS variables from `src/styles/tokens.css` to hex in PDF renderer: state bg/border/ink pairs (New `#DCEBFA/#235B96/#133457`; Ready `#D5F0E9/#0F766E/#0B4A45`; Running `#FFE8C7/#B85D08/#5E2F02`; Waiting/Blocked `#E4DEFA/#5B4B96/#2D2357`; Terminated `#FADFE2/#943B43/#541F24`); valid feedback `#EDF7F5/#0F766E/#0B4A45`; error feedback `#FDF2F2/#B42318/#611510`; CPU live `#B85D08`; surfaces/ink/fonts (IBM Plex Sans, JetBrains Mono) from same file.
- **Icons:** port five 16×16 SVG geometries from `StateIcon.jsx` (New square+plus, Ready lines, Running play triangle, Waiting pause bars, Terminated square+inner square); currentColor can be replaced with state ink.
- **Labels/transitions:** raw `PROCESS_STATES` / `PROCESS_EVENTS` values; `TRANSITION_STRIP` summary from `App.jsx` for legend; event display labels/hints from `CONTROL_BUTTONS` in `ControlDeck.jsx` (`Admit`/`New → Ready`, etc.) if including event legend; ControlDeck “Selected Process / PCB INSPECTOR”, EventTimeline headings, queue/head labels from components if mirroring UI.
- **Explanations:** all transition/blocked reasons are already in `sim.logs[].reason` and `sim.lastFeedback.reason` — reuse verbatim. For extra educational state/event descriptions reuse `lifecycleGuideData.js` `STATE_GUIDE` and `EVENT_PLAIN_LABELS` rather than copying text; note these are currently Learn Map content, not displayed by Simulate.
- **Branding:** header/footer strings + `TEAM_MEMBERS`/`TEAM_CARDS` in `App.jsx`; team photos from `teamPhotos.js` optional.

## 6. Technical Challenges / Missing Information

- **No PDF library or export code exists** (Stage 3): approach, library choice, fonts/embedding, and UI placement are explicitly deferred to Stages 19–20/23; implementation not started.
- **No snapshot/export API:** must add a handler reading React state `sim`; keep PDF builder pure JS (no React/DOM imports) so engine purity and future Vitest node tests are preserved.
- **StateIcon is JSX-only:** no separate icon data; PDF renderer must re-encode SVG paths into its drawing API or use text/color-only state markers if icon porting is out of scope.
- **Color source is CSS variables:** PDF library cannot read CSS vars; map tokens to hex constants (single palette module or parsed tokens) to avoid hardcoded color duplication drifting.
- **Logs unbounded / UI truncation:** event logs can grow long and UI truncates reason with `line-clamp-2` and horizontal cards; PDF needs full wrapped reasons and automatic pagination, not UI truncation.
- **No wall-clock/time metadata / no persisted history:** only logical tick; export is a point-in-time snapshot; no past snapshots or storage exist. Team photos are large base64 data URIs — embedding all may bloat PDF; consider omitting or downscaling.
- **Data edge cases:** duplicate process names (PID is key), max 28-char names, empty simulation, `lastFeedback: null`, no-selection log sentinel values (`'—'`, `'None'`, nulls), guided-demo synthetic `event:'demo'` feedback (not in logs), state strings with slash (`Waiting/Blocked`) and Unicode (→/✕/✓) — ensure chosen PDF font supports glyphs or use plain-text equivalents.
- **Logical tick semantics:** selectProcess changes `selectedPid` without tick/log; PDF snapshot should record selected PID separately from log/time semantics.
- **Mode shell context:** `sim` remains alive when other tabs are active; export must be explicitly Simulate-scoped. Legend counts are derived from `chambers`; keep summary consistent with snapshot.

## 7. Recommended PDF Section Order and Pagination Approach

**Section order:**
1. **Cover/Header block:** title, project/team/course/faculty, “Simulate Mode — Simulation Snapshot”, snapshot tick, selected PID, CPU status, total process count, per-state counts.
2. **Lifecycle legend & state key:** 5 state chips in lifecycle order with code/icon/color/label/subtitle + transition strip; compact Ready queue order line (`P4 (HEAD) → P5`).
3. **Processes by state/chamber (lifecycle order):** New → Ready → Running → Waiting/Blocked → Terminated; tables/cards with PID, name, state badge, steps, selected flag, queue position/head, valid next events. Empty state text per chamber.
4. **Process transition histories:** per-process sub-sections (PID + name heading, history table: step, tick, from, event, to); creation-only processes show single `create` row. Could combine with section 3 for compactness, but full histories belong in their own section if processes are many.
5. **Event log trace:** all `sim.logs` entries in a vertical table/list; columns/blocks: tick + PID/name, OK/BLOCKED badge, transition line, full reason, valid next events. Recommend oldest→newest for linear reading (or match UI newest-first with explicit label). Include blocked/no-selection entries and error coloring.
6. **Latest kernel feedback:** `lastFeedback` status, tick, process/state/event, full reason, valid next events (or idle copy if null).
7. **Optional reference/appendix:** reused `STATE_GUIDE`/`EVENT_PLAIN_LABELS` from `lifecycleGuideData.js` and event label/hint legend from `CONTROL_BUTTONS`; team/footer credits.

**Pagination approach:**
- A4 portrait, light print-safe background (white/`#F5F7FA`), ink-navy text, vector text (selectable/searchable), state colors as accents only; matching Technical Blueprint look with thin borders and state badges.
- Running page header (document title + “Simulate Snapshot · t=NN”) and footer (page X of Y) on every page after cover; break pages at major section boundaries.
- Use automatic flow/page-break utilities of the chosen PDF library (decided Stage 19): keep process cards/rows and individual log entries unbroken (`avoid split`), repeat table headers when a section spans pages, wrap long reasons/valid-event chips instead of clipping, and cap/flow unbounded logs automatically.
- Validate pagination with: empty simulation, single process, `createGuidedDemo()` (6 processes, 16 log entries, tick 16 including demo feedback), and a stress case with many processes/logs; landscape only if a wide log table needs it (portrait stacked log entries recommended).

---

# Stage 9 — Learn Map PDF Content Inspection

**Status:** Complete (Stage 9 only; no source changes/tests/dependencies)
**Scope:** `src/components/LearnMapView.jsx` (735 lines, targeted sections) and directly relevant portions of `src/data/lifecycleGuideData.js` (`EVENT_PLAIN_LABELS`, `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`). Shared App shell (header/legend/footer) was covered earlier; Learn Map-specific shell description in `App.jsx` line 160–161: “Inspect states, plain-English analogies, animated transition paths, and blocked jump rules on the interactive blueprint diagram.”

## 1. All Educational Content Displayed in Learn Map

- **Header/instruction:** `Process Lifecycle Blueprint Map`; “Click any state block or transition arrow. Drag canvas to pan; scroll or use buttons to zoom.”
- **Zoom controls:** `−`, percentage badge (default `100%`), `+`, `Fit View`.
- **Quick-access buttons:** `BLOCKED EXAMPLES:` → `Blocked Jump: New ✕ Running`, `Blocked Jump: Waiting/Blocked ✕ Running`.
- **SVG blueprint map** (`viewBox 0 0 980 520`, aria-label “5-state OS process transition diagram”): spawn origin dot labeled `SPAWN`; 5 state nodes; 7 valid arrows with event label badges; 2 dashed red blocked arrows with `✕ BLOCKED` badges; animated process token on active path (transient).
- **Trace selector:** `TRACE EVENT:` strip with buttons for all 7 edge labels (`Create`, `Admit`, `Dispatch`, `Timeout`, `I/O Request`, `I/O Complete`, `Exit`).
- **Explanation inspector** (`aria-live="polite"`, right panel) shows:
  - Active blocked jumper card: `INVALID JUMP EXAMPLE`, title, `simpleReason`, `Engine rule: {transition.reason}`.
  - Active valid transition card: `ACTIVE TRANSITION · {from ?? 'Spawn'} → {to}`, title `{label}: {EVENT_PLAIN_LABELS[event]}`, body `edge.transition.reason`.
  - Selected state guide: state chip (`StateIcon` + state), label `STATE SPEC`; sections `SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS` (chips `{ev} — {EVENT_PLAIN_LABELS[ev]}` or `None (final state)`), `COMMON MISTAKE`.

## 2. Five State Nodes and Descriptions

**Diagram nodes (`LEARN_MAP_NODES`):** each has `state`, SVG box `x,y,w,h`, `code`, `analogyShort`; rendered text = `{code} · {STATE_VISUALS[state].shortTag}`, state name, `analogyShort`. Layout coordinates:
| Node | code · shortTag | analogyShort | x, y, w, h |
| --- | --- | --- | --- |
| New | `S0 · NEW` | Entered building | 120, 165, 168, 86 |
| Ready | `S1 · RDY` | Waiting in queue | 365, 165, 170, 86 |
| Running | `S2 · RUN` | Officer serving | 625, 165, 184, 86 |
| Waiting/Blocked | `S3 · WAIT` | At document desk | 420, 385, 204, 86 |
| Terminated | `S4 · EXIT` | Work finished | 755, 385, 184, 86 |

**State guide content (`STATE_GUIDE`, shown when the state is selected):**
| State | meaning | analogy | commonMistake | validNextEvents (displayed with plain labels) |
| --- | --- | --- | --- | --- |
| New | Process just created and PCB initialized before entering the scheduling queue. | Person entered the building. | Trying to Dispatch directly from New to Running — must pass Admit into Ready first. | `admit` — Allow it into the queue |
| Ready | Loaded in memory and waiting in FIFO order for an available CPU core. | Waiting in queue for the officer (CPU). | Triggering I/O Request or Timeout from Ready — only a Running process can issue those. | `dispatch` — Give it the CPU |
| Running | CPU core is actively executing the process instructions. | The officer (CPU) is serving them. | Dispatching another process while CPU busy, or clicking Admit on a Running process. | `timeout` — Time slice over, back to queue; `I/O request` — Needs disk/printer/network; `exit` — Process finished |
| Waiting/Blocked | Execution paused waiting for slow I/O (disk read, printer, network response). | Sent to another desk (device) for documents (I/O). | Assuming I/O Complete jumps straight to Running — must wait its turn in Ready first. | `I/O complete` — Device work finished |
| Terminated | Finished execution/exited; kernel reclaiming memory and PCB. | Work finished, person leaves. | Attempting to Admit or Dispatch a Terminated process — permanent end state. | None (final state) |

(Exact meaning/commonMistake wording is in `STATE_GUIDE`; reuse directly, do not rewrite.)

## 3. Seven Valid Transition Edges and Labels

**`LEARN_MAP_EDGES`** each has `id`, `from`, `to`, `event`, `label`, SVG path `d`, `labelX`, `labelY`, computed `transition` (via `transitionState`). Displayed on map as arrow label badge `{label}`; active card title uses `{label}: {EVENT_PLAIN_LABELS[event]}` and body `transition.reason`.

| Edge id | From → To | Event | Map/card label | Plain label (`EVENT_PLAIN_LABELS`) |
| --- | --- | --- | --- | --- |
| `edge-create` | Spawn (`null`) → New | `create` | `Create` | Spawn a new process |
| `edge-admit` | New → Ready | `admit` | `Admit` | Allow it into the queue |
| `edge-dispatch` | Ready → Running | `dispatch` | `Dispatch` | Give it the CPU |
| `edge-timeout` | Running → Ready | `timeout` | `Timeout` | Time slice over, back to queue |
| `edge-io-request` | Running → Waiting/Blocked | `I/O request` | `I/O Request` | Needs disk/printer/network |
| `edge-io-complete` | Waiting/Blocked → Ready | `I/O complete` | `I/O Complete` | Device work finished |
| `edge-exit` | Running → Terminated | `exit` | `Exit` | Process finished |

Each edge’s explanation `transition.reason` is the engine valid-transition sentence (same 7 static reasons documented in Stage 7).

## 4. Invalid Transition Examples and Explanations

**`INVALID_JUMP_EXAMPLES`** (2 entries; each has `id`, `title`, `from`, `to`, `event`, SVG path `d`, `crossX/crossY`, `simpleReason`, computed invalid `transition`):
1. **`invalid-new-running`** — title `Blocked Jump: New ✕ Running`; New ✕ dispatch → Running (target). `simpleReason`: “A newly created process has not been admitted into the Ready queue yet, so the CPU scheduler cannot pick it.” Engine rule (`transition.reason`): only a `Ready` process can be dispatched to the CPU (current state is `New`); valid next events: `admit`.
2. **`invalid-waiting-running`** — title `Blocked Jump: Waiting/Blocked ✕ Running`; Waiting/Blocked ✕ dispatch → Running. `simpleReason`: “Once device I/O finishes, the process must enter the Ready queue via I/O Complete and wait its turn for the CPU.” Engine rule: Waiting/Blocked cannot jump directly to Running; wait for `I/O complete` to enter Ready first; valid next events: `I/O complete`.

Map rendering: dashed red arrows (`--feedback-error-border`), arrowhead `bp-arrow-blocked`, cross badge text `✕ BLOCKED` at `(crossX, crossY)`; selecting either path/button sets selected state to `from` (New or Waiting/Blocked) and shows invalid card + that state’s guide.

## 5. Legends, Instructions, Annotations, Other Text

- **Visual conventions (implicit legend):** solid ink arrows = valid transitions; dashed red arrows with `✕ BLOCKED` = invalid jumps; `SPAWN` dot = creation origin; state node colors/codes/short tags from `STATE_VISUALS` (+ `StateIcon` in state guide); active edge recolored to target state border/arrowhead `bp-arrow-active`; selected node filled with state bg and `--border-ink` 2.5px stroke; active blocked arrow thicker + error bg; animated token circle (target bg/border or error palette).
- **Aria labels/instructions:** canvas “Interactive process lifecycle blueprint map”; svg “5-state OS process transition diagram”; each node `Select state {state}`; each valid edge `Inspect transition {label}: {from ?? 'Spawn'} to {to}`; each blocked edge `Inspect blocked transition {title}`.
- **Explanation panel labels:** `STATE SPEC`, `SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS`, `COMMON MISTAKE`, `None (final state)`, `ACTIVE TRANSITION`, `INVALID JUMP EXAMPLE`, `Engine rule:`.
- **SVG geometry data:** edge paths/label positions in `LEARN_MAP_EDGES`; invalid paths/cross positions in `INVALID_JUMP_EXAMPLES`; node boxes in `LEARN_MAP_NODES`; marker paths and spawn dot fixed in component (`cx=30, cy=208, r=8`, label at x=30,y=236).
- **Shared App shell copy visible in Learn Map:** App header, mode tabs, lifecycle legend strip, footer (already documented in Stages 4–5/7); not inside `LearnMapView`.

## 6. Interactive Elements That Change Selection / Displayed Information

- **State nodes** (click or Enter/Space): `handleSelectNode(state)` → sets `selectedState`, clears `activeEdgeId` and `activeInvalidId`; panel shows that state’s guide; card area hidden.
- **Valid edge paths** (click/keys) and **`TRACE EVENT` buttons**: `handleSelectEdge(edgeId)` → sets `activeEdgeId`, clears invalid, sets `selectedState = edge.to`; panel shows transition card + target state guide.
- **Invalid paths** and **`BLOCKED EXAMPLES` buttons**: `handleSelectInvalid(id)` → sets `activeInvalidId`, clears edge, sets `selectedState = item.from`; panel shows invalid card + source state guide.
- **Zoom/pan:** `−`/`+` adjust zoom ±0.15 clamped `MIN_ZOOM 0.65`–`MAX_ZOOM 1.85`; `Fit View` resets zoom `1`, pan `{x:0,y:0}`; wheel adjusts zoom ±0.1; pointer drag pans canvas (ignores targets with `data-interactive="true"`); zoom percentage label updates.
- **Defaults:** `selectedState = Ready`, `activeEdgeId = 'edge-dispatch'`, `activeInvalidId = null`, zoom 1, pan 0 → initial view highlights Dispatch and shows Dispatch transition card + Ready state guide.
- **Animation:** `animejs` token travelling along active path (`duration 1400` invalid, `1150` valid; reduced motion snaps), purely presentational.

## 7. Export Independence from Viewport, Zoom, Selection

**Yes — the complete map and all educational content can be exported independently of current viewport, zoom, pan, selection, and animation state.**
- The complete diagram is determined by fixed data: `LEARN_MAP_NODES` (5 boxes + labels/analogies), `LEARN_MAP_EDGES` (7 paths + labels + plain labels + valid reasons), `INVALID_JUMP_EXAMPLES` (2 paths + cross badges + simple reasons + engine rules), fixed SVG `viewBox="0 0 980 520"`, marker paths/spawn dot in component. Zoom/pan only applies a `translate(...) scale(...)` transform to the SVG group; default identity renders full map.
- The complete educational text is in data files: all 5 `STATE_GUIDE` entries, all 7 `EVENT_PLAIN_LABELS`, all edge `transition.reason`s, both invalid examples. Selection only swaps which explanation card/guide is currently shown and which highlighting/animation is applied; every item can be rendered simultaneously in a static PDF (full state guide table + all transitions + both blocked examples).
- PDF must include: full unclipped map at default transform (or clean redrawn vector), state key/legend, all 5 state guide entries, all 7 valid transition label/plain-label/reason rows, both invalid examples with `simpleReason` + `Engine rule`, node `analogyShort` labels, `SPAWN` origin, `✕ BLOCKED` markers, plus optional instructions/zoom controls text if mirroring UI. Do **not** export only the initially active `Dispatch`/`Ready` selection, and omit transient token/hover/animation state.
- **Reuse from data files (no rewriting):** `STATE_GUIDE` (meaning/analogy/commonMistake/validNextEvents), `EVENT_PLAIN_LABELS`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`; visuals from `STATE_VISUALS`/`tokens.css`/`StateIcon`; geometry coordinates/paths are PDF-map ready (SVG-to-PDF/vector conversion still to be chosen in Stage 19/21/23).
- **Note on defaults/edge case:** `selectedState` can be null only conceptually; current initial state always selects Ready; no empty-data case exists (all 5 states/7 edges/2 examples/5 guides always present), so PDF content is deterministic regardless of user interaction.

## 8. Uncertain / Notable
- `EVENT_PLAIN_LABELS` and `STATE_GUIDE` are defined in `lifecycleGuideData.js` and imported by Learn Map; full wording should be reused directly.
- The animated token, zoom percentage, and active highlighting are interactive-only and have no fixed PDF equivalent; decide presentation in design stage (static map with all valid/blocked edges distinct by line style/color + legend).
- No PDF/SVG-export library is installed; map vector rendering approach deferred to PDF design stages.

---

# Stage 10 — Learn Map PDF Data and Logic

**Status:** Complete (Stage 10 only; no source changes/tests/dependencies)
**Scope:** Verified definitions in `src/data/lifecycleGuideData.js` (lines 1–221), engine rule sources in `src/engine/processStateMachine.js`, and data usage in `LearnMapView.jsx` via targeted reads/grep.

## 1. Exact Structure of All Five State Guides (`STATE_GUIDE`)

`STATE_GUIDE` is a frozen object keyed by state name (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`). Each value is:

```js
{
  state,           // string, same as key (PROCESS_STATES value)
  meaning,         // string, SIMPLE MEANING paragraph
  analogy,         // string, REAL-LIFE ANALOGY
  commonMistake,   // string, COMMON MISTAKE warning
  validNextEvents  // string[], computed at module load via getValidEvents(state)
}
```

Verified `validNextEvents` values: `New` → `['admit']`; `Ready` → `['dispatch']`; `Running` → `['timeout', 'I/O request', 'exit']`; `Waiting/Blocked` → `['I/O complete']`; `Terminated` → `[]`. Exact meaning/analogy/commonMistake text was recorded in Stage 9 §2 (reuse directly from `STATE_GUIDE`). Note only the top-level `STATE_GUIDE` object is frozen; its entries are plain objects (treat as read-only).

## 2. Seven Valid Transition Definitions and Engine Relationship

`LEARN_MAP_EDGES` is an array of 7 objects, each:

```js
{
  id,        // e.g. 'edge-create'
  from,      // source state string, or null for create
  to,        // destination state string
  event,     // PROCESS_EVENTS value
  label,     // displayed diagram/card label
  d,         // SVG path string
  labelX, labelY, // label badge position
  transition // precomputed transitionState(from, event) result
}
```

`transition` has `{ ok, from, event, to, reason, validNextEvents }` computed at module evaluation via `transitionState(from, event)`. Verified mapping against `TRANSITION_TABLE`:

| id | from → to | event | label | transition.ok / reason / validNextEvents |
| --- | --- | --- | --- | --- |
| `edge-create` | `null` → New | `create` | Create | true / “Process created and placed in the New state.” / `[admit]` |
| `edge-admit` | New → Ready | `admit` | Admit | true / “Process admitted from New into the Ready queue.” / `[dispatch]` |
| `edge-dispatch` | Ready → Running | `dispatch` | Dispatch | true / “CPU dispatcher assigned the Ready process to Running.” / `[timeout, I/O request, exit]` |
| `edge-timeout` | Running → Ready | `timeout` | Timeout | true / “Time quantum expired; Running process preempted back to Ready.” / `[dispatch]` |
| `edge-io-request` | Running → Waiting/Blocked | `I/O request` | I/O Request | true / “Running process requested I/O and moved to Waiting/Blocked.” / `[I/O complete]` |
| `edge-io-complete` | Waiting/Blocked → Ready | `I/O complete` | I/O Complete | true / “I/O finished; Waiting/Blocked process returned to the Ready queue.” / `[dispatch]` |
| `edge-exit` | Running → Terminated | `exit` | Exit | true / “Running process finished execution and moved to Terminated.” / `[]` |

Relationship: definitions are hand-authored geometry/labels but every validity/reason/valid-next field is derived from the engine at import time, so cannot drift from `TRANSITION_TABLE` unless the data file is edited. Stage 3 test (`lifecycleGuideData.test.js`) confirms all 7 validate through `transitionState` (not rerun here).

## 3. Both Invalid Transition Examples (`INVALID_JUMP_EXAMPLES`)

Two objects, each fields: `{ id, title, from, to, event, d, crossX, crossY, simpleReason, transition }`.

1. `invalid-new-running`: `title: 'Blocked Jump: New ✕ Running'`, `from: New`, `to: Running` (intended blocked target), `event: dispatch`, path `'M 204 165 Q 458 18 714 161'`, cross at `(458, 91)`, `simpleReason`: “A newly created process has not been admitted into the Ready queue yet, so the CPU scheduler cannot pick it.” `transition = transitionState(New, dispatch)` → `{ ok:false, from:'New', to:'New', event:'dispatch', reason:'Only a "Ready" process can be dispatched to the CPU (current state is "New"). Valid next events: admit.', validNextEvents:['admit'] }`.
2. `invalid-waiting-running`: `title: 'Blocked Jump: Waiting/Blocked ✕ Running'`, `from: Waiting/Blocked`, `to: Running`, `event: dispatch`, path `'M 548 385 Q 596 300 648 255'`, cross at `(598, 312)`, `simpleReason`: “Once device I/O finishes, the process must enter the Ready queue via I/O Complete and wait its turn for the CPU.” `transition = transitionState(Waiting/Blocked, dispatch)` → `{ ok:false, from:'Waiting/Blocked', to:'Waiting/Blocked', event:'dispatch', reason:'A "Waiting/Blocked" process cannot jump directly to Running; wait for "I/O complete" to enter Ready first. Valid next events: I/O complete.', validNextEvents:['I/O complete'] }`.

Learn Map displays `title`, `simpleReason`, and `Engine rule: {transition.reason}`. **Data caveat:** the example's `to: 'Running'` is the hypothetical jump target; `transition.to` is the engine's unchanged actual state (`New` / `Waiting/Blocked`). Do not confuse them in PDF generation.

## 4. Dynamically Generated vs Stored Educational Content

**Stored in `lifecycleGuideData.js` (no generation needed for PDF):** all state guide text, `validNextEvents` arrays, event plain labels, node positions/codes/analogyShort, edge geometry/labels/transition results, invalid example titles/simpleReason/geometry/transition results.

**Formatted/derived in `LearnMapView.jsx` at render time (only lookup + string composition, no new explanations):**
- Active transition card: `ACTIVE TRANSITION · {edge.from ?? 'Spawn'} → {edge.to}`; heading `{edge.label}: {EVENT_PLAIN_LABELS[edge.event]}`; body `edge.transition.reason`.
- Invalid card: `INVALID JUMP EXAMPLE`, `{title}`, `simpleReason`, `Engine rule: {transition.reason}`.
- State guide: state chip via `StateIcon` + `selectedGuide.state`; `validNextEvents` mapped to chips `{ev} — {EVENT_PLAIN_LABELS[ev]}`; empty array renders `None (final state)`. Headings `STATE SPEC`, `SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS`, `COMMON MISTAKE`.
- Diagram labels: `{node.code} · {STATE_VISUALS[node.state].shortTag}`, `node.state`, `node.analogyShort`, `edge.label`; hardcoded `SPAWN` origin label and `✕ BLOCKED` badge; instruction/controls copy and aria-labels (`Select state …`, `Inspect transition …`, `Inspect blocked transition …`) live in component.
- `PROCESS_STATES` in `LearnMapView` is used only for default `selectedState = Ready`; not an explanation source.
- `STATE_VISUALS` supplies node shortTags/colors and guide chip colors; `StateIcon` supplies state icons; `animejs` only animates the transient token. None affect exportable textual content except `shortTag` labels on the map and visual styling.

## 5. Minimum Data Imports for Complete Learn Map PDF (No React State)

Import directly from `src/data/lifecycleGuideData.js`:
- `STATE_GUIDE` (all 5 state guides; keys are all state names; includes computed `validNextEvents`)
- `LEARN_MAP_NODES` (5 node boxes, codes, analogyShort)
- `LEARN_MAP_EDGES` (7 edges, geometry, labels, precomputed `transition` reasons/valid-next)
- `INVALID_JUMP_EXAMPLES` (2 examples, geometry, titles, simpleReason, precomputed `transition` reasons)
- `EVENT_PLAIN_LABELS` (all 7 event plain-language labels)

Optional supporting imports for exact visual fidelity:
- `STATE_VISUALS` from `src/components/stateVisuals.js` (node `shortTag` labels such as `NEW`, state colors/codes; `STATE_VISUALS[state].code` duplicates node codes consistently).
- Color hex values from `src/styles/tokens.css` (PDF library cannot resolve CSS variables directly).
- `StateIcon` geometry (only in `StateIcon.jsx`; port paths if icons are drawn).
- `PROCESS_STATES`/`ALL_STATES` from engine only if canonical state ordering/validation is desired; not required since node array order and guide keys already enumerate all states.

**Not needed:** `processSimulator.js`, `StoryModeView`, `STORY_STEPS`, LearnMapView React state (`selectedState`, `activeEdgeId`, `activeInvalidId`, `zoom`, `pan`, `isDragging`), `animejs`, `motion`, React/DOM, or App shell state. Static map geometry is fully defined by `LEARN_MAP_NODES`/`LEARN_MAP_EDGES`/`INVALID_JUMP_EXAMPLES` plus fixed viewBox `0 0 980 520`, marker/spawn-dot constants in the component.

## 6. Consistency Check vs Engine Rules

- **No contradictions found** between Learn Map displayed transitions/explanations and engine `TRANSITION_TABLE`/`transitionState`:
  - All 7 edges have `transition.ok === true` and matching `from`/`to`/`event`/`reason`/`validNextEvents`.
  - Every `STATE_GUIDE.validNextEvents` is produced by `getValidEvents(state)` and matches the transition table (including empty for Terminated, rendered as `None (final state)`).
  - All `EVENT_PLAIN_LABELS` keys cover all 7 `PROCESS_EVENTS`; every `validNextEvents` item has a plain label.
  - Both invalid examples compute `ok:false` with reasons matching their `simpleReason` narratives (New cannot dispatch before Ready; Waiting/Blocked cannot jump directly to Running and must use I/O complete → Ready).
- **Non-contradictory nuances flagged for PDF/design:**
  1. `LEARN_MAP_EDGES.edge-create` stores `from: null`; displayed as `Spawn → New` in the active card and `SPAWN` on the diagram (two label spellings for the same synthetic origin; reuse intentionally).
  2. Invalid example `to` vs `transition.to` differ as noted in §3 (blocked target vs unchanged actual state).
  3. `STATE_GUIDE.Running.commonMistake` mentions “Dispatch another process while the CPU is busy” — that is a multi-process simulator invariant (`processSimulator.js`), not encoded in the single-process `TRANSITION_TABLE`; it does not conflict with the state machine (Ready→Running dispatch is state-valid) and is appropriate guidance for Simulate, but Learn Map itself presents only state-machine edges.
  4. `STATE_VISUALS` codes (`S0`–`S4`) duplicate `LEARN_MAP_NODES[].code` and `STATE_VISUALS.shortTag` is used only by the map/other modes; both are consistent (`S0`–`S4` match). `STATE_VISUALS.subtitle` is not used in Learn Map but available if PDF adds state summaries.
  5. `validNextEvents` and `transition` fields are snapshots computed at module load from the frozen engine rules; static consistency holds as long as engine table is unchanged.

---

# Stage 11 — Consolidated Learn Map PDF Requirements

**Status:** Complete (Stage 11 only; implementation-focused consolidation; no source changes/tests/dependencies)

## 1. Exact Educational Content Required in the Learn Map PDF

The Learn Map PDF is fully static/deterministic (no simulation snapshot input) and must include:

1. **Document header/identity:** `CacheOS — Process Lifecycle Lab` / `Process State Transition Simulator`, mode label (`Learn Map — Process Lifecycle Blueprint`), `Group G3 · Team Cache`, `Operating System (CSIT-502) · Prof. Shruti Lashkari`, team members; title `Process Lifecycle Blueprint Map`. Static instruction copy may be adapted for print (the interactive “Click… Drag… scroll…” instructions are UI-only).
2. **Complete lifecycle blueprint map** (all 5 state nodes, `SPAWN` origin, all 7 valid arrows with labels, both blocked dashed-red arrows with `✕ BLOCKED` badges) plus a static legend explaining solid = valid, dashed red + `✕` = blocked, `SPAWN` = creation origin, state color/code keys.
3. **All five state guide entries** in lifecycle order with: state label/code/icon, `SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS` (each `{event} — {plain label}` or `None (final state)`), `COMMON MISTAKE`.
4. **All seven valid transitions** with map label, event name, plain-language event meaning, `From → To`, and engine explanation `transition.reason`.
5. **Both invalid transition examples** with title, blocked jump (`from` state, `event`, intended target `to`), `simpleReason`, `Engine rule: {transition.reason}`, and valid next events.
6. **Optional/reuse-only:** event plain-label table (`EVENT_PLAIN_LABELS`), state/edge key, shared footer/team credits. Avoid duplicating content already on the map unless it improves readability.

## 2. All Five States and Complete Explanations (verbatim from `STATE_GUIDE`)

Each entry: `state`, `meaning`, `analogy`, `commonMistake`, `validNextEvents`. PDF must render full text as stored.

| State | SIMPLE MEANING (`meaning`) | REAL-LIFE ANALOGY (`analogy`) | COMMON MISTAKE (`commonMistake`) | VALID NEXT EVENTS (raw + plain label) |
| --- | --- | --- | --- | --- |
| **New** (`S0` / `NEW`, “Entered building”) | The OS has just created the process and initialized its Process Control Block (PCB), before placing it in the scheduling queue. | Person entered the building. | Trying to Dispatch directly from New to Running — a process must pass Admit into Ready first. | `admit` — Allow it into the queue |
| **Ready** (`S1` / `RDY`, “Waiting in queue”) | The process is loaded in memory and waiting in FIFO order for an available CPU core. | Waiting in queue for the officer (CPU). | Triggering I/O Request or Timeout from Ready — only a Running process on the CPU can issue those. | `dispatch` — Give it the CPU |
| **Running** (`S2` / `RUN`, “Officer serving”) | The CPU core is actively executing the instructions of this process right now. | The officer (CPU) is serving them. | Trying to Dispatch another process while the CPU is busy, or clicking Admit on a Running process. | `timeout` — Time slice over, back to queue; `I/O request` — Needs disk/printer/network; `exit` — Process finished |
| **Waiting/Blocked** (`S3` / `WAIT`, “At document desk”) | Execution paused while the process waits for slow I/O (disk read, printer, or network response). | Sent to another desk (device) for documents (I/O). | Assuming I/O Complete jumps straight to Running — the process must wait its turn in Ready first. | `I/O complete` — Device work finished |
| **Terminated** (`S4` / `EXIT`, “Work finished”) | The process finished execution (or exited) and the kernel is reclaiming its memory and PCB. | Work finished, person leaves. | Attempting to Admit or Dispatch a Terminated process — Terminated is a permanent end state. | None (final state) (`validNextEvents: []`) |

Node diagram also displays `code · shortTag` and `analogyShort`; exact node labels/coordinates are in §5.

## 3. All Seven Valid Transitions (labels, plain labels, engine explanations)

Each PDF row should include: diagram label, plain event label, `event`, `From → To`, and stored `edge.transition.reason`.

| Edge id | From → To | Event | Label | Plain label (`EVENT_PLAIN_LABELS`) | Engine explanation (`transition.reason`) |
| --- | --- | --- | --- | --- | --- |
| `edge-create` | Spawn (`from: null`) → New | `create` | Create | Spawn a new process | Process created and placed in the New state. |
| `edge-admit` | New → Ready | `admit` | Admit | Allow it into the queue | Process admitted from New into the Ready queue. |
| `edge-dispatch` | Ready → Running | `dispatch` | Dispatch | Give it the CPU | CPU dispatcher assigned the Ready process to Running. |
| `edge-timeout` | Running → Ready | `timeout` | Timeout | Time slice over, back to queue | Time quantum expired; Running process preempted back to Ready. |
| `edge-io-request` | Running → Waiting/Blocked | `I/O request` | I/O Request | Needs disk/printer/network | Running process requested I/O and moved to Waiting/Blocked. |
| `edge-io-complete` | Waiting/Blocked → Ready | `I/O complete` | I/O Complete | Device work finished | I/O finished; Waiting/Blocked process returned to the Ready queue. |
| `edge-exit` | Running → Terminated | `exit` | Exit | Process finished | Running process finished execution and moved to Terminated. |

All `transition.ok === true`; `transition.validNextEvents` are `[admit]`, `[dispatch]`, `[timeout, I/O request, exit]`, `[dispatch]`, `[I/O complete]`, `[dispatch]`, `[]` respectively.

## 4. Both Invalid Transition Examples (explanations)

| Field | Example 1 (`invalid-new-running`) | Example 2 (`invalid-waiting-running`) |
| --- | --- | --- |
| Title | Blocked Jump: New ✕ Running | Blocked Jump: Waiting/Blocked ✕ Running |
| Blocked direction | New ✕ `dispatch` → intended target Running | Waiting/Blocked ✕ `dispatch` → intended target Running |
| `simpleReason` | A newly created process has not been admitted into the Ready queue yet, so the CPU scheduler cannot pick it. | Once device I/O finishes, the process must enter the Ready queue via I/O Complete and wait its turn for the CPU. |
| `transition.ok` | false | false |
| Engine rule (`transition.reason`) | Only a "Ready" process can be dispatched to the CPU (current state is "New"). Valid next events: admit. | A "Waiting/Blocked" process cannot jump directly to Running; wait for "I/O complete" to enter Ready first. Valid next events: I/O complete. |
| `transition.validNextEvents` | `['admit']` | `['I/O complete']` |
| Actual unchanged state (`transition.to`) | New | Waiting/Blocked |

**Data caveat:** example field `to` is the hypothetical Jump target (`Running`); `transition.to` is the unchanged actual state. Do not render `transition.to` as the blocked destination. PDF invalid cards should show title, simpleReason, `Engine rule:` + `transition.reason`, and optionally valid-next events.

## 5. Required Diagram Elements and Complete-Map Rendering (Independent of Zoom/Pan/Selection)

**Diagram coordinate system:** fixed SVG `viewBox="0 0 980 520"` (aspect ratio ~1.885:1). Use identity transform (zoom 1, pan 0) and scale uniformly to fit the page area; never clip to current viewport, never apply user pan/zoom, never tie to React selection/hover/animation.

**Required elements (all drawn from data, not DOM capture):**
- **5 state nodes** (`LEARN_MAP_NODES`): box `x,y,w,h`, 6px state-color left strip, card fill/border/shadow, text `{code} · {STATE_VISUALS[state].shortTag}`, state name, `analogyShort`:
  - New `S0 · NEW` / Entered building — (120,165,168,86)
  - Ready `S1 · RDY` / Waiting in queue — (365,165,170,86)
  - Running `S2 · RUN` / Officer serving — (625,165,184,86)
  - Waiting/Blocked `S3 · WAIT` / At document desk — (420,385,204,86)
  - Terminated `S4 · EXIT` / Work finished — (755,385,184,86)
- **SPAWN origin:** circle center `(30, 208)`, radius 8, card fill + ink stroke; label `SPAWN` centered at `(30, 236)`.
- **7 valid arrows** (`LEARN_MAP_EDGES`): path `d`, solid ink stroke (~2px, arrowhead marker `M 0 1 L 9 5 L 0 9 z`), label badge at `(labelX, labelY)` (rounded rect ~108×24 centered; text `edge.label`).
- **2 blocked arrows** (`INVALID_JUMP_EXAMPLES`): path `d`, dashed error-red stroke (`6 6` dash, ~2px, blocked arrowhead), cross badge at `(crossX, crossY)` (rect ~88×26 centered, error border/fill) with text `✕ BLOCKED`.
- **State color key/legend:** state bg/border/ink per `tokens.css`; solid vs dashed-red arrow key; spawn origin meaning. No active-edge highlighting, no animated token, no zoom percentage/controls.
- Optional state icons (`StateIcon` paths) in state guide cards/chips; not drawn inside SVG nodes (nodes show code/shortTag text).

**Data-driven geometry:** all node boxes, edge paths/label positions, invalid paths/cross positions are in `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`; only spawn dot/marker shapes and overall viewBox are constants in `LearnMapView`. Complete map, all state guides, all transition cards, and both invalid examples can be exported simultaneously regardless of which state/edge/example is selected in the live UI (default UI shows only Dispatch card + Ready guide; do not limit PDF to that selection).

## 6. Exact Source Files, Data Structures, Minimum Imports

**Minimum imports (pure data, no React/App state): from `src/data/lifecycleGuideData.js`:**
- `STATE_GUIDE` — 5 keys (state names) → `{ state, meaning, analogy, commonMistake, validNextEvents }` (validNextEvents computed from `getValidEvents`).
- `LEARN_MAP_NODES` — array of 5 `{ state, x, y, w, h, code, analogyShort }`.
- `LEARN_MAP_EDGES` — array of 7 `{ id, from, to, event, label, d, labelX, labelY, transition }`, `transition = { ok, from, event, to, reason, validNextEvents }`.
- `INVALID_JUMP_EXAMPLES` — array of 2 `{ id, title, from, to, event, d, crossX, crossY, simpleReason, transition }`.
- `EVENT_PLAIN_LABELS` — map of 7 events → plain strings.

**Optional supporting sources:**
- `src/components/stateVisuals.js` → `STATE_VISUALS[state]` (`bg`/`border`/`ink` CSS var names, `code`, `shortTag`, `subtitle`, `emptyText`; only `shortTag` needed for diagram text besides colors).
- `src/styles/tokens.css` → hex values: state palettes (New `#DCEBFA/#235B96/#133457`; Ready `#D5F0E9/#0F766E/#0B4A45`; Running `#FFE8C7/#B85D08/#5E2F02`; Waiting `#E4DEFA/#5B4B96/#2D2357`; Terminated `#FADFE2/#943B43/#541F24`), error feedback `#FDF2F2/#B42318/#611510`, valid `#EDF7F5/#0F766E/#0B4A45`, ink/borders/surfaces, fonts IBM Plex Sans / JetBrains Mono, shadow offset.
- `src/components/StateIcon.jsx` → 16×16 SVG paths per state if icons are included in guide chips.
- `src/engine/processStateMachine.js` `PROCESS_STATES`/`ALL_STATES` only for canonical ordering/validation if desired; already used internally by `lifecycleGuideData.js` to compute edge/guide data.

**Not needed:** `processSimulator.js`, `App.jsx` sim state, LearnMapView React local state (`selectedState`, `activeEdgeId`, `activeInvalidId`, `zoom`, `pan`, `isDragging`), `animejs`, `motion`, other modes/story data, DOM/SVG capture. `LearnMapView.jsx` is needed only as reference for static copy/const values (viewBox, spawn dot, marker geometry, labels like `SPAWN`, `✕ BLOCKED`, section headings, instruction text).

## 7. Recommended PDF Layout, Pagination, Long-Explanation Handling

**Recommended section order / page plan (A4; 3–5 pages depending on density):**
1. **Page 1 — Header + Map:** document/mode header & footer identity, short intro/legend key; full lifecycle map at full content width (consider landscape orientation for the map page if label readability requires it; otherwise portrait with map ~180mm wide × ~96mm tall). Include state/node color key and arrow style legend. Omit zoom controls/interaction instructions or convert to a short “How to read this map” legend.
2. **State Guide section (1–2 pages):** all 5 states in lifecycle order (New → Ready → Running → Waiting/Blocked → Terminated); one card/block per state containing state badge/code/icon, SIMPLE MEANING, REAL-LIFE ANALOGY, VALID NEXT EVENTS chips (plain labels), COMMON MISTAKE box. Keep each state card unbroken; 2–3 cards per page as space allows or a clean table if dense. Repeat shared section header only when spanning pages.
3. **Valid Transitions section (~1 page):** table/list of all 7 edges with label, plain label, From → To, full engine explanation. Repeat table header if it wraps; keep each row intact.
4. **Invalid Transitions section (~0.5–1 page):** two error-colored cards with title, blocked direction, simpleReason, Engine rule, valid next events; optionally reference the `✕ BLOCKED` paths on map.
5. **Optional appendix/footer:** event plain-label reference (`EVENT_PLAIN_LABELS`), project/team/course/footer (reuse shared shell info if included), page numbers.

**Pagination/typography rules:**
- Running header (document/mode title) + footer (team/project + `Page X of Y`) on all pages; page breaks between major sections; keep cards/rows/table rows unsplittable (`avoid break inside`), allow long text to wrap fully (no UI truncation/clamping exists in Learn Map data; copy is moderate length).
- Use vector text where possible (searchable/selectable), technical blueprint styling: light paper background `#F5F7FA`/white panels, ink navy `#0F1E36`/`#33465F`, thin borders, state colors as accents, mono for codes/labels and IBM Plex Sans for paragraphs. Do not rely on CSS variables in PDF renderer — resolve to hex.
- If map labels become too small in portrait (11px SVG text scaled to 180mm ≈ 5.7pt), place map on a landscape page or dedicate full page/width; keep minimum body font readable (~8–9pt for labels, ≥10–11pt for prose). The 980×520 viewBox has all content within bounds (nodes x≤939, y≤471; labels within ~910), so uniform scaling is safe with modest padding.

## 8. Risks / Special Rendering Considerations

- **No PDF/SVG library installed:** vector conversion/rendering approach (dedicated PDF library vs SVG-to-PDF embedding) must be chosen in Stage 19; avoid brittle screenshot capture that loses text quality/searchability.
- **SVG constructs:** paths include quadratic curves (`Q`), shared arrowhead markers, and transparent hit-area paths (`stroke="transparent"` width 18) — omit hit layers; reproduce markers/arrowheads and rounded label badges manually in PDF API. Keep viewBox coordinate mapping explicit.
- **CSS variables/colors:** `STATE_VISUALS` only stores CSS var references; use hex values from `tokens.css`; keep one palette mapping to avoid drift.
- **Icons are React JSX:** `StateIcon` has no data/asset copy; port its 16×16 path geometry if guide cards include icons, or use state color/code/label only.
- **Data semantics:** invalid example `to` (intended blocked target) ≠ `transition.to` (unchanged actual source state); use correct field for display. `edge-create` has `from: null` — display as `Spawn → New` / `SPAWN`, not `null`.
- **Unicode/glyphs:** text uses `→`, `✕`, `—`, `·`, smart quotes; ensure embedded/built-in PDF font supports them or normalize to safe equivalents. Map uses mono for codes/labels; embed or choose reliable fallback.
- **Deterministic content:** all Learn Map content is static; no user input/selection should affect PDF. Do not export only default active Dispatch/Ready or the animated token; include all 5 state guides, all 7 transitions, both blocked examples, and full unclipped map regardless of current UI state.
- **Minor content nuance:** Running `commonMistake` mentions dispatching while CPU busy (simulator invariant), not a state-machine edge; present as guidance without implying a state-table rule. `shortTag` labels exist only in `STATE_VISUALS` (not in `LEARN_MAP_NODES`), so include `STATE_VISUALS`/static tags if matching diagram labels exactly.
- **Optional shared footer/team photos:** base64 portraits may bloat PDF; omit or downscale if used. No Learn Map data varies over time, so pagination is predictable.

---

# Stage 12 — Final Learn Map PDF Implementation Specification

**Status:** Complete (Stage 12 only; specification synthesized from Stages 9–11; no new codebase inspection, no source changes/tests/dependencies)

## 1. Complete Content List That Must Appear in the PDF

**Mandatory:**
1. **Document header/identity:** `CacheOS — Process Lifecycle Lab` / `Process State Transition Simulator`; mode label `Learn Map — Process Lifecycle Blueprint`; `Group G3 · Team Cache`; `Operating System (CSIT-502) · OS Intensive Practice Assignment` (course kicker); team members (Kushagra Singh Tomar, Bhagyesh Jain, Harshit Singhi, Aanchal Gupta); faculty `Prof. Shruti Lashkari`. Short intro/scope line is optional; interactive click/drag/scroll instructions must not be exported as-is.
2. **Full lifecycle blueprint map** (all 5 state nodes, `SPAWN` origin, all 7 valid arrows with labels, both blocked dashed-red arrows with `✕ BLOCKED` badges) on a dedicated full-size area.
3. **Static map legend/key:** solid ink arrow = valid transition; dashed error-red arrow + `✕ BLOCKED` = blocked jump; `SPAWN` dot = process creation origin; state color/code key (`S0`–`S4` + short tags/colors) explaining node styling.
4. **All 5 state guide cards** (New → Ready → Running → Waiting/Blocked → Terminated), each with: state badge/code/icon or color, `SIMPLE MEANING` = `STATE_GUIDE[state].meaning`, `REAL-LIFE ANALOGY` = `.analogy`, `VALID NEXT EVENTS` = each `{event} — {EVENT_PLAIN_LABELS[event]}` or `None (final state)` when empty, `COMMON MISTAKE` = `.commonMistake`. Use exact stored wording from Stage 11 §2 / `STATE_GUIDE`.
5. **All 7 valid transition rows/cards** in `LEARN_MAP_EDGES` order: diagram label, raw `event`, plain label (`EVENT_PLAIN_LABELS[event]`), `From → To` (`from ?? 'Spawn'`), and engine explanation `transition.reason` (verbatim Stage 11 §3). Optional: `transition.validNextEvents` chips.
6. **Both invalid transition example cards** in `INVALID_JUMP_EXAMPLES` order: title, blocked direction (`from` ✕ `event` → intended target `to`), `simpleReason`, `Engine rule: {transition.reason}` (verbatim Stage 11 §4), optional valid-next events. Do not substitute `transition.to` for the intended target.
7. **Footer/page furniture:** document/mode title, group/project, `Page X of Y`; optional team/credits block.

**Recommended optional:**
- **Event plain-label reference table:** all 7 events → `EVENT_PLAIN_LABELS` values (`create`: Spawn a new process; `admit`: Allow it into the queue; `dispatch`: Give it the CPU; `timeout`: Time slice over, back to queue; `I/O request`: Needs disk/printer/network; `I/O complete`: Device work finished; `exit`: Process finished).
- Small explanatory keys for state colors/codes if not fully covered on the map page.
- Project/course footer (reuse existing App shell text); omit or downscale team photos.

## 2. Exact Data Imports and Source Files Required

**Mandatory imports — all from `src/data/lifecycleGuideData.js`:**
| Import | Structure/use in PDF |
| --- | --- |
| `STATE_GUIDE` | Object keyed by 5 state names → `{ state, meaning, analogy, commonMistake, validNextEvents }`; iterate in lifecycle order for state cards. |
| `LEARN_MAP_NODES` | Array of 5 `{ state, x, y, w, h, code, analogyShort }`; map node boxes/labels. |
| `LEARN_MAP_EDGES` | Array of 7 `{ id, from, to, event, label, d, labelX, labelY, transition }`; map arrows/labels + transition explanations (`transition.ok/from/event/to/reason/validNextEvents` precomputed). |
| `INVALID_JUMP_EXAMPLES` | Array of 2 `{ id, title, from, to, event, d, crossX, crossY, simpleReason, transition }`; map blocked arrows/badges + invalid cards. |
| `EVENT_PLAIN_LABELS` | Object mapping 7 raw events → plain-language labels; used for transition plain labels, valid-next chips, optional event reference. |

These imports are pure data; `lifecycleGuideData.js` already derives `transition`/`validNextEvents` from the engine, so **no direct engine import is required**.

**Optional supporting imports:**
- `STATE_VISUALS` from `src/components/stateVisuals.js`: `code` (`S0`–`S4`, duplicate of node codes), `shortTag` (`NEW`/`RDY`/`RUN`/`WAIT`/`EXIT` — required for exact map node `code · shortTag` text), CSS var names for state `bg`/`border`/`ink` (resolve to hex), `subtitle` if extra context wanted.
- Color/font constants from `src/styles/tokens.css`: state palettes (New `#DCEBFA/#235B96/#133457`; Ready `#D5F0E9/#0F766E/#0B4A45`; Running `#FFE8C7/#B85D08/#5E2F02`; Waiting/Blocked `#E4DEFA/#5B4B96/#2D2357`; Terminated `#FADFE2/#943B43/#541F24`), error `#FDF2F2/#B42318/#611510`, valid `#EDF7F5/#0F766E/#0B4A45`, ink `#0F1E36`/`#33465F`, border `#1B3256`/`#7E96B4`, surfaces `#F5F7FA`/`#EDF2F8`/`#F8FAFD`/`#FFFFFF`, shadow `#CBD6E6`, fonts IBM Plex Sans/JetBrains Mono.
- `StateIcon` geometry from `src/components/StateIcon.jsx` (only if state icons are placed in guide cards/chips; port 16×16 SVG paths).
- Static constants/copy from `src/components/LearnMapView.jsx` as reference only: `viewBox 0 0 980 520`, spawn circle/label geometry, marker path `M 0 1 L 9 5 L 0 9 z`, label/badge sizes, hardcoded text (`SPAWN`, `✕ BLOCKED`, section headings like `SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS`, `COMMON MISTAKE`, `Engine rule:`, `None (final state)`).

**Explicitly not required:** `processSimulator.js`, App `sim`/React state, `selectedState`/`activeEdgeId`/`activeInvalidId`/`zoom`/`pan`/`isDragging`, `animejs`, `motion`, other mode views/data, DOM/SVG capture.

## 3. Static Diagram Rendering Requirements

**Coordinate system and transform:**
- Draw in the original `viewBox="0 0 980 520"` coordinate space; map uniformly to a target page rectangle preserving 980:520 aspect ratio (~1.885:1). Apply identity transform only (no zoom/pan); center within available map area with padding.
- Use all data geometry from `LEARN_MAP_NODES` / `LEARN_MAP_EDGES` / `INVALID_JUMP_EXAMPLES`; only constants (spawn dot, marker shape, badge sizes, viewBox) come from `LearnMapView.jsx`.

**Required elements (in static default/unselected styling):**
1. **Background/grid (optional):** light blueprint surface `#F5F7FA`/white; do not need CSS grid/animations; keep contrast ≥4.5:1 for text.
2. **Spawn origin:** circle `cx=30, cy=208, r=8`, fill `#FFFFFF`, stroke `#1B3256` width 2; label `SPAWN` centered at `(30, 236)` in mono 11 bold, `#33465F`.
3. **Five state nodes** (`LEARN_MAP_NODES`): shadow rect offset `+2,+2` fill `#CBD6E6` (optional), card rect `x,y,w,h` rx 4, fill `#FFFFFF` (unselected default; do not use active fill), stroke state `border` width 1.5; left strip rect `x,y,width 6,height h` rx 2 fill state `border`; node texts:
   - `{node.code} · {STATE_VISUALS[node.state].shortTag}` at `(x+16, y+22)`, mono 11 bold, state `ink`;
   - state name at `(x+16, y+46)`, sans 16 bold, `#0F1E36`;
   - `node.analogyShort` at `(x+16, y+68)`, mono 12 medium, `#33465F`.
   Node data: New `S0 · NEW` / Entered building (120,165,168,86); Ready `S1 · RDY` / Waiting in queue (365,165,170,86); Running `S2 · RUN` / Officer serving (625,165,184,86); Waiting/Blocked `S3 · WAIT` / At document desk (420,385,204,86); Terminated `S4 · EXIT` / Work finished (755,385,184,86).
4. **Seven valid arrows** (`LEARN_MAP_EDGES`): each quadratic path `d` stroke `#1B3256` width 2, no dash, arrowhead marker polygon `M 0 1 L 9 5 L 0 9 z` fill `#1B3256` at path end (all paths `from`→`to`); label badge at `(labelX, labelY)`: rounded/square rect 108×24 centered (`x=-54..54, y=-13..11` relative), fill `#FFFFFF`, stroke `#7E96B4` width 1, text `edge.label` centered mono 12 bold `#0F1E36` at `y+3`.
5. **Two blocked arrows** (`INVALID_JUMP_EXAMPLES`): path `d` stroke `#B42318` width 2, dash `6 6`, arrowhead fill `#B42318`; cross badge at `(crossX, crossY)`: rect 88×26 centered (`x=-44..44, y=-14..12`), fill `#FFFFFF` (error bg `#FDF2F2` acceptable for emphasis), stroke `#B42318` width 1.5, text `✕ BLOCKED` centered mono 12 bold `#611510` at `y+3`. Coordinates: New→Running path `M 204 165 Q 458 18 714 161`, cross (458,91); Waiting/Blocked→Running path `M 548 385 Q 596 300 648 255`, cross (598,312).
6. **Map legend/key:** explicit text/shape key for valid arrow, blocked dashed arrow + `✕ BLOCKED`, `SPAWN` origin, state palettes/codes (e.g. colored chip `S0 New`, etc.). This replaces interactive discoverability.
7. **Omit:** transparent hit-area strokes (`stroke="transparent"` width 18), active marker `bp-arrow-active`, active edge widths/recolors, selected node fill/border emphasis, animated token, zoom controls/percentage, pan/drag behavior, hover/focus styling.

## 4. Inclusion of All Five State Explanations and All Seven Transition Explanations

- **State guides:** iterate `STATE_GUIDE` in fixed lifecycle order `['New', 'Ready', 'Running', 'Waiting/Blocked', 'Terminated']` (or `LEARN_MAP_NODES.map(n => n.state)`). For each state render an unbroken card with:
  - State chip: `StateIcon` (if ported) + `state` label, or color chip with code (`STATE_VISUALS[state].code`) / short tag.
  - `SIMPLE MEANING` → `guide.meaning` (full verbatim sentence).
  - `REAL-LIFE ANALOGY` → `guide.analogy` (verbatim).
  - `VALID NEXT EVENTS` → map `guide.validNextEvents` to `${ev} — ${EVENT_PLAIN_LABELS[ev]}` as chips/inline list; when length 0 render `None (final state)`.
  - `COMMON MISTAKE` → `guide.commonMistake` (verbatim, error-tinted box). Use exact wording from Stage 11 §2; do not paraphrase or hardcode separate copies.
- **Valid transitions:** iterate `LEARN_MAP_EDGES` in array order; render a table row/card per edge with: map label (`edge.label`), plain meaning (`EVENT_PLAIN_LABELS[edge.event]`), raw event (`edge.event`), route (`${edge.from ?? 'Spawn'} → ${edge.to}`), engine explanation (`edge.transition.reason` verbatim), optional valid-next list (`edge.transition.validNextEvents` mapped through `EVENT_PLAIN_LABELS`). Do not recompute transitions; use stored `transition`.
- **Invalid examples:** iterate `INVALID_JUMP_EXAMPLES`; each card shows `title`, blocked direction (`${from} ✕ ${event} → intended target ${to}`), `simpleReason` verbatim, `Engine rule: ${transition.reason}` verbatim, and optional `transition.validNextEvents` chips. Keep both examples visible even though the live UI shows only one active card at a time.
- **Event plain-label table (optional):** iterate `EVENT_PLAIN_LABELS` keys in `PROCESS_EVENTS` order (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`) → plain labels; useful standalone reference.
- All headings/section labels are static component copy (reproduce exactly or use equivalent clear headings if design stage approves).

## 5. Recommended Page Layout, Orientation, and Pagination

**Recommended orientation:** mixed A4 — **Page 1 landscape** for the full map + legend (ensures map labels are readable), **remaining pages portrait** for state guides and tables. If mixed orientation is rejected by the chosen PDF approach, fallback: all A4 portrait with the map dedicated to its own page at full width; scale labels up/keep map legible (11px SVG text at 180mm width is only ~5.7pt, so increase map area/font or accept landscape recommendation). Decide definitively at implementation.

**Recommended page flow (approx. 4 pages):**
1. **Page 1 (A4 landscape) — Header + Map:** document/mode header, short intro, full 980×520 map at maximum width within margins (~267×142mm usable in landscape), map legend/key (valid/dashed-blocked/spawn/state colors), footer `Page 1 of N`. No zoom controls/interaction instructions.
2. **Page 2–3 (A4 portrait) — State Guides:** section title `State Guide — Lifecycle Reference`; all 5 state cards in lifecycle order (2–3 cards per page depending on room). Keep each card unsplit; repeat running header/footer; if a card doesn't fit, move entire card to next page. Long meaning/commonMistake text wraps normally; never truncated.
3. **Page 3–4 (A4 portrait) — Valid Transitions:** section title; 7-row table (columns: Label, Event / Plain meaning, From → To, Engine explanation) or stacked cards if narrow. Repeat table header if rows span a page break; keep rows unbroken; wrap full reasons.
4. **Page 4 (A4 portrait) — Invalid Transitions + Reference:** both invalid example cards in error palette; optional event plain-label table; footer credits. If space is tight, put event reference on a separate final page.
- Running header (document/mode title) and footer (project/team + `Page X of Y`) on every page; consistent margins (~15–18mm), typography (IBM Plex Sans body, JetBrains Mono codes/labels; embed fonts or use reliable built-in fallback), light backgrounds, ink-navy text, state color accents; vector/searchable text where possible.
- Determine total page count dynamically; avoid orphaned section headings (keep heading with first card/row); avoid blank trailing page; optional footer/team photos only if not bloating file.

## 6. Content That Must Be Excluded

- **Transient animation/interaction state:** `animejs` moving token circle, animation timing/duration, reduced-motion behavior, hover/focus/active/pressed states, drag cursor, pointer/wheel handlers.
- **Selection/highlight styling:** active edge color/thickness/`bp-arrow-active` marker, active node filled state bg + `--border-ink` 2.5px stroke, selected edge/blocked emphasis, active transition/invalid card conditional rendering. Export all nodes/edges/blocked examples in uniform static style (all valid arrows ink solid; all blocked arrows error-red dashed).
- **Viewport/zoom controls:** zoom `−`/`+`, percentage badge, `Fit View`, pan offsets/scale transform, min/max zoom constants, canvas clipping.
- **Interactive controls/ARIA:** `TRACE EVENT` button strip, `BLOCKED EXAMPLES` quick buttons, `role="button"`, `tabIndex`, keyboard handlers, `aria-live` inspector behavior, clickable hit-area paths, screen-reader instructions; include only human-readable legend/static text.
- **Selection-dependent content:** do **not** export only the default active `Dispatch` transition and `Ready` guide, do not limit map to one blocked example, do not retain selected-state highlight or current zoom/pan; every state guide, every edge, both blocked examples must always appear.
- **UI-only copy:** “Click any state block or transition arrow. Drag canvas to pan; scroll or use buttons to zoom.” (replace with static legend/how-to-read text if needed), zoom percentage, active/invalid conditional headings as interactive hints (static section headings are fine).
- **Unrelated app content:** App mode tabs, Simulate data/logs/controls, Story Mode data, `processSimulator.js`, other mode copy, DOM/screenshot capture artifacts.
- **Not excluded:** full state guide text incl. common mistakes/analogies/valid-next labels, all 7 edge labels/reasons, both invalid simple/engine explanations, spawn/blocked badges, map legend, header/footer identity.

## 7. Unresolved Technical Decisions for Implementation

1. **PDF generation approach/library:** no PDF/SVG library is installed; choose dedicated PDF library with vector drawing, SVG-to-PDF converter, or hybrid. Must support paths/curves, dashes, arrowheads/markers, text layout, page breaks, UTF-8 glyphs; decision belongs to Stage 19/pdf-requirements and Stage 21/pdf-design-mode-2.
2. **SVG-to-PDF fidelity:** how to convert `Q` curves, marker arrowheads, dashed strokes, rounded badges; whether to redraw map via native vector API (recommended for control/text) vs embed SVG. Avoid raster screenshot if text/searchability matters.
3. **Orientation/page mix:** confirm mixed A4 landscape map page + portrait rest vs all-portrait; validate label readability at final scale. Define page dimensions/margins.
4. **Font embedding/glyphs:** app fonts load from Google Fonts; embedding/legal availability for PDF unresolved. Ensure `✕`, `→`, `—`, `·`, smart quotes render or normalize; fallback fonts for offline/client-only generation (no backend).
5. **Color token access:** components reference CSS variables in CSS files; PDF builder cannot import CSS vars directly. Decide shared JS palette constants vs build-time parsing to avoid duplication/drift; map all needed tokens to hex.
6. **Icon reuse:** `StateIcon` paths live only in JSX; decide whether to port/reuse geometry for guide cards or omit icons in favor of state color/code chips.
7. **Team/footer/optional content:** whether to include team photos (large base64 blobs), date/generated timestamp, document title/author metadata, and version; not present in data as metadata.
8. **Pagination implementation:** automatic flow/keep-together/repeated headers depends on chosen library; verify page count and no clipped cards/tables; test empty? (Learn Map data is constant, so only layout stress is long text/font scaling).
9. **Export button/UI placement:** purely a cross-mode/UI decision for later stages (shared header vs Learn Map panel); this spec assumes a trigger that imports static data with no App/simulation state dependency.
10. **Static heading/copy ownership:** some labels (`SIMPLE MEANING`, `REAL-LIFE ANALOGY`, `VALID NEXT EVENTS`, `COMMON MISTAKE`, `Engine rule:`, `None (final state)`, `SPAWN`, `✕ BLOCKED`) live in `LearnMapView.jsx` rather than data; decide whether to replicate in PDF builder or extract shared constants later (implementation stage; no source changes now).
11. **Accessibility/structure:** PDF tagging/reading order/alt text for diagram, selectable text ordering for map labels; not yet specified.
12. **Maintenance rule:** all output must derive from the 5 data exports so content updates propagate; avoid duplicating explanations/coordinates/reasons in PDF code.

---

# Stage 13 — Story Mode PDF Content Inspection

**Status:** Complete (Stage 13 only; no source changes/tests/dependencies)
**Scope:** `src/components/StoryModeView.jsx` (331 lines, targeted sections) and `src/data/lifecycleGuideData.js` lines 223–335 (`STORY_SCRIPT` private → `STORY_STEPS` export). Shared App shell content noted only as context from earlier stages (App header, lifecycle legend, footer remain visible in Story Mode; App description: “Follow process P1 step by step from admission through I/O wait, time-slice preemption, and exit.”).

## 1. All 10 Story Steps in Exact Sequence (from `STORY_STEPS`)

Each step stored fields: `id`, `title`, `prevState`, `event`, `state` (resolved via `transitionState(prevState,event)` when event exists; otherwise raw state), `sentence`, `technicalTerm`, plus computed `stepNumber` (index+1) and `validNextEvents = getValidEvents(resolvedState)`.

| # | id | Title | prevState → event → state | sentence (narrative, verbatim) | technicalTerm | validNextEvents |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `meet-p1` | Meet P1 | `null` → `null` (no event) → `null` | P1 is a new program about to enter the operating system building for execution. | Program Binary → Pre-Process Entry | `['create']` |
| 2 | `created-new` | Created / New | `null` → `create` → `New` | The kernel creates P1 and assigns it a Process Control Block — like a visitor entering the building. | PCB Allocation & PID Assignment | `['admit']` |
| 3 | `admitted-ready` | Admitted / Ready | `New` → `admit` → `Ready` | The long-term scheduler admits P1 into the Ready queue so it can wait in line for the CPU. | Long-Term Admission (New → Ready) | `['dispatch']` |
| 4 | `dispatched-running-1` | Dispatched / Running | `Ready` → `dispatch` → `Running` | The CPU becomes free and dispatches P1 from the front of the queue onto the core. | CPU Dispatch & Context Switch | `['timeout', 'I/O request', 'exit']` |
| 5 | `io-request-waiting` | I/O Request / Waiting | `Running` → `I/O request` → `Waiting/Blocked` | P1 needs a file from disk, so it leaves the CPU and waits at the I/O desk while other tasks run. | Blocking System Call (I/O Wait) | `['I/O complete']` |
| 6 | `io-complete-ready` | I/O Complete / Ready | `Waiting/Blocked` → `I/O complete` → `Ready` | The disk finishes delivering the data, so P1 moves back into the Ready queue to wait its turn. | I/O Interrupt & Ready Re-queue | `['dispatch']` |
| 7 | `dispatched-running-2` | Dispatched / Running | `Ready` → `dispatch` → `Running` | P1 reaches the head of the Ready queue and is dispatched back onto the CPU to continue work. | Short-Term Scheduler Dispatch | `['timeout', 'I/O request', 'exit']` |
| 8 | `timeout-ready` | Timeout / Ready | `Running` → `timeout` → `Ready` | P1 uses up its fair time slice, so the timer preempts it back to the Ready queue for another turn. | Time-Quantum Preemption | `['dispatch']` |
| 9 | `dispatched-running-3` | Dispatched / Running | `Ready` → `dispatch` → `Running` | P1 gets the CPU one final time and finishes its remaining instructions. | Final Execution Quantum | `['timeout', 'I/O request', 'exit']` |
| 10 | `exit-terminated` | Exit / Terminated | `Running` → `exit` → `Terminated` | Work complete! P1 exits cleanly to Terminated and the kernel frees its resources. | Process Termination & Cleanup | `[]` (displayed `None (Terminated)`) |

**Notes:** step 1 displays state `Not Created Yet` in the explanation card, its progress button label is `meet` (`step.event ?? 'meet'`), and `validNextEvents` is `['create']` (from `getValidEvents(null)`). Step 10 is the only step with empty `validNextEvents`. Two duplicate-title sequences exist by design: `Dispatched / Running` at steps 4, 7, 9 (distinct ids/sentences/technicalTerms). All states resolve through engine `transitionState`, so step states align with transition rules.

## 2. Per-Step Educational Content Summary

Every step displays/contains:
- Header kicker: `GUIDED WALKTHROUGH · PROCESS P1`; dynamic title `currentStep.title`; step badge `Step {stepNumber} / 10`.
- Progress stepper entries: two-digit step number (`01`–`10`) + `{event ?? 'meet'}` label (`meet`, `create`, `admit`, `dispatch`, `I/O request`, `I/O complete`, `dispatch`, `dispatch`, `timeout`, `dispatch`, `exit` wait count: step labels are: 01 meet, 02 create, 03 admit, 04 dispatch, 05 I/O request, 06 I/O complete, 07 dispatch, 08 timeout, 09 dispatch, 10 exit).
- 5-chamber state stage: each state shows `StateIcon`, state label, visual code (`S0`–`S4`); active state card contains token `P1 · worker` + `ACTIVE` badge; inactive cards show `—`; before creation (`currentStep.state === null`), New chamber shows `Awaiting create…` instead of token.
- Explanation card: `CURRENT STATE:` chip (state icon + state label, or `Not Created Yet` when null); narrative `sentence`; side panel `TECHNICAL TERM` → `technicalTerm`; `VALID NEXT EVENTS` → comma-joined raw events or `None (Terminated)`.

## 3. All Displayed Headings, Labels, Instructions, Explanatory Text (component-embedded)

- Section aria-label: `Guided P1 lifecycle story mode`.
- Header kicker `GUIDED WALKTHROUGH · PROCESS P1`; `Step N / 10`; current step title.
- Navigation button labels: `Back`, `Next`, `Auto-Play` (becomes `Pause` while autoplaying; becomes `Replay Auto` on last step when not autoplaying), `Restart`.
- Progress nav aria-label: `Story progress steps`; buttons show number + `meet`/raw event label.
- State token text: `P1 · worker`, badge `ACTIVE`; inactive placeholder `—`; pre-creation placeholder `Awaiting create…`.
- Explanation labels: `CURRENT STATE:`, `Not Created Yet`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`.
- No additional instructions/legend text inside `StoryModeView` beyond controls/labels; state visuals/colors/codes come from `STATE_VISUALS`, state icons from `StateIcon`, state list order from `ALL_STATES`.

## 4. Progress Indicator, Timeline, State Visualization, Navigation Controls

- **Progress indicator:** `Step {stepNumber} / 10` badge in header; 10-button stepper grid (`aria-label="Story progress steps"`, 5 cols mobile / 10 cols desktop). Each button shows `String(stepNumber).padStart(2,'0')` and `step.event ?? 'meet'`. Current step: dark ink background/white text; completed (`idx < stepIndex`): `--surface-step`; future: `--surface-panel-alt`. Clicking any step sets `stepIndex = idx` and stops autoplay.
- **State visualization:** horizontal/grid of all 5 states from `ALL_STATES` (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`). Inactive cards use panel-alt bg/border-subtle; active state card uses state bg, state border 2px, top border 4px state border. Active token (`motion.div`, `layoutId="story-p1-token"`, spring stiffness 420/damping 32) displays `P1 · worker` and `ACTIVE`. All steps use the same animated token element, so movement between state chambers is animated via shared layout; no token appears on step 1 (`state === null`); New card shows `Awaiting create…`.
- **Navigation controls:** `Back` (disabled at first), `Next` (disabled at last), `Auto-Play`/`Pause`/`Replay Auto` toggle, `Restart`.
- **Autoplay:** `isAutoPlaying` boolean; `useEffect` starts `setInterval(..., 2400)` when playing; increments `stepIndex` by 1 each 2.4s until last step, then stops (`setIsAutoPlaying(false)`). If autoplay is active while already at last step (effect fires), it stops immediately. Clicking Auto-Play at last step resets `stepIndex` to 0 and starts playing (“Replay Auto”). Any manual action (Back/Next/Restart/step click) stops autoplay. Auto-Play button toggles playing state otherwise.

## 5. Manual Navigation and Autoplay Effect on Displayed Content

- **State owned locally:** `stepIndex` (initial `0`) and `isAutoPlaying` (initial `false`); `currentStep = STORY_STEPS[stepIndex]`; derived `isFirst = stepIndex === 0`, `isLast = stepIndex === STORY_STEPS.length - 1`.
- **Manual navigation:** Back → `max(0, prev-1)`; Next → `min(last, prev+1)`; Restart → `0`; click progress step → `idx`; Back/Next/Restart/step-click all set `isAutoPlaying(false)`. Only `stepIndex` changes; all displayed fields (title, step badge, stepper current/done styles, active chamber/token, explanation state/sentence/technicalTerm/validNextEvents) derive from `currentStep`.
- **Autoplay:** toggles `isAutoPlaying`; 2400ms interval advances `stepIndex` until last, then stops; manual controls stop it; at last, Auto-Play becomes Replay Auto (restarts at 0).
- No user input fields, no engine/simulation state, no persistence; content is fixed `STORY_STEPS` and view state only chooses which step is displayed.

## 6. Export Independence from Current Step / Playback State

**Yes — all 10 steps and all content can be exported independently of `stepIndex` or `isAutoPlaying`.**
- `STORY_STEPS` is a static exported array of 10 precomputed step objects (`stepNumber`, resolved `state`, `validNextEvents` included); no App/simulation state, timers, or interaction needed. A PDF can iterate `STORY_STEPS` from 0 to 9 and render every step's title, state/event, sentence, technicalTerm, validNextEvents.
- PDF can represent each step's state stage statically: show the 5-state strip with the token `P1 · worker` placed in `step.state` (or step 1 shows `Awaiting create…` in New and `Not Created Yet` in the current-state chip). No need to capture current React state or animation position.
- All displayed explanatory content is either stored in `STORY_STEPS` or static component copy/structure; autoplay timing (2400ms), Back/Next/Restart/Auto-Play controls, progress highlighting/current/completed styles, `aria-current`, `aria-live`, and animation spring are interactive-only.
- If PDF mirrors the UI timeline, include all ten numbered step markers with event labels (`meet`, `create`, `admit`, `dispatch`, `I/O request`, `I/O complete`, `dispatch`, `timeout`, `dispatch`, `exit`) rather than just the currently selected step; do not export only `stepIndex`.

## 7. Essential Visual/Content Elements vs Animated/Interactive

**Essential for understanding the story (include in PDF):**
- Complete 10-step sequence with step number, title, event/prevState→state progression, narrative `sentence`, `technicalTerm`, `validNextEvents`, and current state label/chip.
- 5-state lifecycle stage/overview (New, Ready, Running, Waiting/Blocked, Terminated) with state code `S0`–`S4`, icons/colors, active/current state marker indicating P1's position at that step; P1 identity label (`P1 · worker`; header calls process P1) and pre-creation states (`Not Created Yet`, `Awaiting create…`) for step 1; final step termination/None valid events.
- Header/kicker context (`GUIDED WALKTHROUGH · PROCESS P1`), `Step N / 10` progress context, progress timeline of 10 steps with numbered/event labels (static visualization).
- State vocabulary/colors consistent with other modes (`STATE_VISUALS`); state name and code are sufficient if icons cannot be ported.
- Optional: current-step transition arrow/event notation (event stored; could show `prevState → state`), valid-next-events lists.

**Animated or interactive only (exclude from static PDF or replace with static representation):**
- `motion/react` shared-layout moving `P1 · worker` token spring animation (`layoutId="story-p1-token"`), animation timing/durations.
- Back/Next/Auto-Play/Pause/Replay Auto/Restart buttons, disabled/active styling, click handlers, keyboard focus.
- Autoplay 2400ms timer/interval and play/pause/replay state behavior.
- Current/completed/future progress-button styling based on `stepIndex` as interactive state; replace with a static 10-step timeline where every step is visible and none is “current-only.”
- `role="status"`/`aria-live` behavior, `aria-current`, hover/cursor/pointer states; dynamic only-one-step explanation card (PDF must expand all steps, not just current).
- Any hidden content behind step selection/playback state; no step is optional.

## 8. Exact Data Required for Complete Story Mode PDF

**Primary import:** `STORY_STEPS` from `src/data/lifecycleGuideData.js` — array of 10 objects with fields `{ id, title, prevState, event, state, sentence, technicalTerm, stepNumber, validNextEvents }` (all verbatim values in §1 table). `STORY_SCRIPT` itself is private/not exported; do not rely on it.

**Supporting imports (for state stage visuals):**
- `ALL_STATES` from `src/engine/processStateMachine.js` — ordered array `['New','Ready','Running','Waiting/Blocked','Terminated']` for the 5-chamber strip.
- `STATE_VISUALS` from `src/components/stateVisuals.js` — state `bg`/`border`/`ink` (CSS vars → resolve hex via tokens), `code` (`S0`–`S4`), `shortTag`, `subtitle` if desired; colors from `src/styles/tokens.css`.
- `StateIcon` from `src/components/StateIcon.jsx` paths if state icons are drawn in PDF.
- Hardcoded component copy to replicate if mirroring UI: header kicker `GUIDED WALKTHROUGH · PROCESS P1`, token label `P1 · worker`, `ACTIVE`, `Not Created Yet`, `Awaiting create…`, `CURRENT STATE:`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`, button labels (`Back`, `Next`, `Auto-Play`, `Pause`, `Replay Auto`, `Restart`), `Step N / 10`, progress label `meet` fallback.

**Not required:** React state (`stepIndex`, `isAutoPlaying`), `useEffect` timer, `motion/react`, App shell/interactive controls, `processSimulator.js`, Learn Map data, or any simulation state. `STORY_STEPS` is deterministic static data computed at module load from engine rules; all 10 steps can be rendered directly.

**Recommended story PDF content unit per step:** heading `Step {stepNumber} / 10 · {title}`; event line (`{event ?? 'meet'}` and `prevState → state` if desired); state marker in 5-state strip/token; `CURRENT STATE` chip; narrative `sentence`; `TECHNICAL TERM`; `VALID NEXT EVENTS`; plus a complete 10-step timeline/progress overview. No empty/edge-case data set exists (always 10 steps), so output is fully deterministic.

---

# Stage 14 — Story Mode PDF Data and Logic

**Status:** Complete (Stage 14 only; targeted verification of `lifecycleGuideData.js` lines 223–335, `processStateMachine.js` lines 1–170, and `StoryModeView.jsx` data usage; no source changes/tests/dependencies)

## 1. Exact Structure and Fields of All 10 `STORY_STEPS`

`STORY_SCRIPT` is a private 10-item array in `src/data/lifecycleGuideData.js`. `STORY_STEPS` is the exported value created by mapping `STORY_SCRIPT`:

```js
export const STORY_STEPS = STORY_SCRIPT.map((step, index) => {
  const engineCheck = step.event ? transitionState(step.prevState, step.event) : null;
  const resolvedState = engineCheck ? engineCheck.to : step.state;
  return {
    ...step,
    stepNumber: index + 1,
    state: resolvedState,
    validNextEvents: getValidEvents(resolvedState),
  };
});
```

Each exported step therefore has exactly these 9 fields:

| Field | Type / source | Notes |
| --- | --- | --- |
| `id` | string, script | Unique key (`meet-p1`, `created-new`, …) |
| `title` | string, script | e.g. `Meet P1`, `Created / New` |
| `prevState` | state string or `null`, script | `null` for step 1 (`meet-p1`) and step 2 (`created-new`); otherwise previous canonical state |
| `event` | event string or `null`, script | `null` only for step 1; otherwise one of 7 `PROCESS_EVENTS` |
| `state` | state string or `null`, **resolved** | Overwritten by engine `transitionState(prevState, event).to` whenever `event` is non-null; raw script `state` used only for step 1 (`null`) |
| `sentence` | string, script | Narrative displayed verbatim |
| `technicalTerm` | string, script | Displayed verbatim |
| `stepNumber` | number, computed | `index + 1` → 1…10 |
| `validNextEvents` | string[], computed | `getValidEvents(resolvedState)` at module load |

`STORY_STEPS` is **not frozen** (plain array/objects) unlike `STATE_GUIDE`; treat as read-only. `STORY_SCRIPT` is not exported and must not be imported. Exact per-step values match Stage 13 §1 table (sentence/technicalTerm/validNextEvents unchanged).

## 2. How Each Step's State and Transition Are Determined

- For steps with `event` truthy (steps 2–10): `engineCheck = transitionState(step.prevState, step.event)`. The exported `state` is **always `engineCheck.to`**, not the script's declared `state` field. `validNextEvents` then comes from `getValidEvents(resolvedState)`.
- Step 1 (`meet-p1`) has `event: null` → `engineCheck = null`; `resolvedState = step.state` = `null`; `validNextEvents = getValidEvents(null)` = `['create']` (engine resolves `null` to the `__initial__` table key whose only transition is `create → New`).
- Step 2 (`created-new`) has `prevState: null`, `event: 'create'` → valid transition to `New` (`engineCheck.ok === true`), even though `event` is non-null and `prevState` is `null` (special initial-key path).
- Steps 3–10 `prevState` matches the prior step's resolved state and each `transitionState(prevState, event)` succeeds (`ok: true`): admit New→Ready, dispatch Ready→Running, I/O request Running→Waiting/Blocked, I/O complete Waiting/Blocked→Ready, dispatch Ready→Running, timeout Running→Ready, dispatch Ready→Running, exit Running→Terminated.
- No step stores or displays `engineCheck.reason` or `engineCheck.ok`; only `.to` is consumed during module load. Story Mode does not expose transition reasons.

## 3. How Step 1 (Pre-Creation) Differs From Steps 2–10

| Aspect | Step 1 `meet-p1` | Steps 2–10 |
| --- | --- | --- |
| `event` | `null` | Non-null event (`create`/`admit`/…/`exit`) |
| `prevState` | `null` | `null` only for step 2 (`create`); otherwise canonical previous state |
| Engine transition evaluated | None (`engineCheck = null`) | `transitionState(prevState, event)` |
| Exported `state` | `null` (from script `step.state`) | Engine-resolved `engineCheck.to` (never null) |
| `validNextEvents` | `['create']` (via `getValidEvents(null)`) | State-specific lists per transition table |
| Stepper event label | `step.event ?? 'meet'` → `meet` | Raw event string (`create`, `admit`, …) |
| State stage | No active state; New chamber shows `Awaiting create…`; no P1 token | P1 token in active `currentStep.state` chamber with `ACTIVE` badge |
| Explanation state chip | Fallback chip `Not Created Yet` (no StateIcon/state colors) | State chip with `StateIcon` + state label and state palette colors |
| Title / technicalTerm | `Meet P1` / `Program Binary → Pre-Process Entry` | Step-specific titles/terms |
| `sentence` | P1 is a new program about to enter the operating system building for execution. | Step-specific narrative |

Note the UI `activeVisual = currentStep.state ? STATE_VISUALS[currentStep.state] : null`; the explanation card border falls back to `--border-ink` when `state` is `null`.

## 4. Valid-Next-Event Explanations and Relationship to Engine Rules

- `StoryModeView` displays `currentStep.validNextEvents` as **raw internal event names joined by `, `** (mono text), or the hardcoded string `None (Terminated)` when `length === 0`. It does **not** show `EVENT_PLAIN_LABELS` plain-language descriptions or transition reasons in Story Mode.
- Verified per-state arrays against `TRANSITION_TABLE` (`getValidEvents` returns `Object.keys` in table insertion order):
  - `null` (step 1): `['create']`
  - `New` (step 2): `['admit']`
  - `Ready` (steps 3, 6, 8): `['dispatch']`
  - `Running` (steps 4, 7, 9): `['timeout', 'I/O request', 'exit']` (order matches table)
  - `Waiting/Blocked` (step 5): `['I/O complete']`
  - `Terminated` (step 10): `[]` → displayed `None (Terminated)`
- Computed at module load from the same frozen engine table used by Simulate/Learn Map, so lists cannot drift unless `TRANSITION_TABLE` or `lifecycleGuideData.js` changes. All narrative sentences and `technicalTerm` labels are consistent with the resolved states/events (no contradicting step transitions found).

## 5. Content Generated Dynamically or Hardcoded in Component

**Generated at module load (data layer):**
- `stepNumber` (`index + 1`), resolved `state` (overwrites script state when `event` present), and `validNextEvents` (`getValidEvents(resolvedState)`).
- `engineCheck` itself is local/discarded (only `.to` retained); `transitionState` result reason/ok/validNextEvents on the transition object are not stored on steps.

**Lookup/formatting at render time in `StoryModeView.jsx` (no new prose):**
- Dynamic step fields: `currentStep.title`, `currentStep.sentence`, `currentStep.technicalTerm`, `currentStep.state`, `currentStep.stepNumber`, `currentStep.event ?? 'meet'`, `currentStep.validNextEvents.join(', ')`.
- Progress entries: `String(step.stepNumber).padStart(2, '0')` + `step.event ?? 'meet'`; header `Step {currentStep.stepNumber} / {STORY_STEPS.length}`.
- State stage: `ALL_STATES` order; active chamber check `currentStep.state === state`; `StateIcon` + state name; `P1 · worker` token; `ACTIVE` badge.
- Explanation card: state chip or fallback; `None (Terminated)` fallback; styling from `STATE_VISUALS[currentStep.state]`.

**Hardcoded in `StoryModeView.jsx` (static copy/structure):**
- `GUIDED WALKTHROUGH · PROCESS P1`; `P1 · worker`; `ACTIVE`; inactive placeholder `—`; `Awaiting create…` (shown only in `ALL_STATES[0]` when `currentStep.state === null`).
- Labels: `CURRENT STATE:`, `Not Created Yet`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`.
- Controls: `Back`, `Next`, `Auto-Play`, `Pause`, `Replay Auto`, `Restart`; aria labels `Guided P1 lifecycle story mode`, `Story progress steps`; `role="status"`, `aria-live`, `aria-current`.
- `motion.div` shared-layout token animation (`layoutId="story-p1-token"`), `useEffect` 2400ms autoplay interval, handlers.

## 6. Minimum Imports for Complete Story Mode PDF (No React State)

**Minimum mandatory (from `src/data/lifecycleGuideData.js`):**
- `STORY_STEPS` — all 10 steps with `id/title/prevState/event/state/sentence/technicalTerm/stepNumber/validNextEvents`. Sufficient to render the full 10-step narrative, transition sequence, technical terms, and valid-next lists.

**Recommended supporting imports for PDF visuals/context:**
- `ALL_STATES` from `src/engine/processStateMachine.js` — fixed 5-state chamber order (`['New','Ready','Running','Waiting/Blocked','Terminated']`) for the state stage.
- `STATE_VISUALS` from `src/components/stateVisuals.js` — state `bg`/`border`/`ink` CSS var names, `code` (`S0`–`S4`), `shortTag`, `subtitle`; resolve colors via `src/styles/tokens.css` hex values.
- `EVENT_PLAIN_LABELS` from `src/data/lifecycleGuideData.js` — **optional**, not used by Story Mode UI, but available in same file if PDF adds plain-language event subtitles alongside raw event names.
- `StateIcon` paths from `src/components/StateIcon.jsx` — optional if state icons are drawn; otherwise state code/color/name suffice.
- Static Story copy to replicate: header kicker, `Step N / 10`, `P1 · worker`, `ACTIVE`, `Awaiting create…`, `Not Created Yet`, `CURRENT STATE:`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`, `meet` fallback label.

**Not required for PDF:** `STORY_SCRIPT` (private), React `useState`/`useEffect`, `stepIndex`/`isAutoPlaying`, `motion/react` animation, autoplay interval, navigation controls/interaction styling, App shell controls, `processSimulator.js`, Learn Map data, or simulation state.

## 7. Inconsistencies / Missing Explanations / Logic Risks

1. **No transition engine explanation displayed or stored per step:** `transitionState(...).reason` and `.ok` are discarded at module load; Story Mode shows narrative `sentence` + `technicalTerm` only. This is an educational gap relative to Learn Map's engine rule explanations; if PDF should explain why a transition is valid, either import/derive `transitionState` reasons separately (not in `STORY_STEPS`) or stay narrative-only. `reason` is not part of the exported step objects.
2. **Story valid-next events use raw internal names, not plain-language labels:** UI displays `timeout, I/O request, exit` etc.; `EVENT_PLAIN_LABELS` exists in the same file but is unused by StoryModeView. PDF matching UI should use raw names; PDF improving clarity could map labels (would require adding import/formatting).
3. **Script `state` field is redundant and silently overridden for steps 2–10:** `state: resolvedState` replaces the hand-authored `state` whenever `event` is non-null. Verified all 10 script values match engine results currently, so no current inconsistency; but future edits to script `state` alone have no effect on export.
4. **No guard on `engineCheck.ok`:** if a future step pairs an invalid event/prevState, `transitionState` failure returns `to: prevState`, so the exported step would silently show the unchanged prior state rather than failing. Currently steps 2–10 are all valid (`ok: true`) and step 1 skips engine check, so current output is correct.
5. **Hardcoded `None (Terminated)` fallback:** display assumes zero valid next events implies Terminated. Correct today (only Terminated has `[]`; steps 1–9 all have non-empty lists), but fragile if step 1 or another state ever yields empty events (would misleadingly read `None (Terminated)`; Learn Map uses generic `None (final state)`).
6. **Step 1 special labels fallback:** progress uses `step.event ?? 'meet'`; explanation chip uses `Not Created Yet`; New chamber uses `Awaiting create…`. These strings are component-hardcoded and not present in `STORY_STEPS`; PDF builder must replicate them if matching UI.
7. **Step 5 title vs state naming:** title `I/O Request / Waiting`; state chip/resolved state is canonical `Waiting/Blocked`; this is a display title, not a rule contradiction.
8. **State/transition narrative alignment:** all step sentences and technical terms align with engine transitions; no rule contradictions found. Repeated `Dispatched / Running` titles at steps 4/7/9 are intentional distinct steps (different ids/sentences/terms).
9. **`STORY_STEPS` not frozen and `validNextEvents` arrays not frozen:** identical pattern to other guide data; read-only use only. Deterministic content always 10 steps regardless of state.

**PDF implication:** Import `STORY_STEPS` directly and render all 10 steps statically (do not read `stepIndex`/autoplay); add `ALL_STATES` + `STATE_VISUALS`/tokens (+ optional icons) for the 5-state stage. If the PDF adds plain-language next-event labels or transition engine reasons beyond the UI, mark those as deliberate enhancements requiring `EVENT_PLAIN_LABELS`/`transitionState` calls at PDF-build time, not existing `STORY_STEPS` fields.

---

# Stage 15 — Consolidated Story Mode PDF Requirements

**Status:** Complete (Stage 15 only; implementation-focused consolidation of Stages 13–14; no new codebase inspection, no source changes/tests/dependencies)

## 1–2. All 10 Story Steps (Exact Order, Complete Content)

Source: `STORY_STEPS` from `src/data/lifecycleGuideData.js` (step 1 pre-creation; steps 2–10 engine-resolved). Render in array order 1→10; never only the selected step.

| # | id | Title | Transition (resolved) | State (chip) | Sentence (verbatim) | Technical term (verbatim) |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `meet-p1` | Meet P1 | none — pre-creation | `null` → displayed `Not Created Yet` | P1 is a new program about to enter the operating system building for execution. | Program Binary → Pre-Process Entry |
| 2 | `created-new` | Created / New | `null` + `create` → New | New | The kernel creates P1 and assigns it a Process Control Block — like a visitor entering the building. | PCB Allocation & PID Assignment |
| 3 | `admitted-ready` | Admitted / Ready | New + `admit` → Ready | Ready | The long-term scheduler admits P1 into the Ready queue so it can wait in line for the CPU. | Long-Term Admission (New → Ready) |
| 4 | `dispatched-running-1` | Dispatched / Running | Ready + `dispatch` → Running | Running | The CPU becomes free and dispatches P1 from the front of the queue onto the core. | CPU Dispatch & Context Switch |
| 5 | `io-request-waiting` | I/O Request / Waiting | Running + `I/O request` → Waiting/Blocked | Waiting/Blocked | P1 needs a file from disk, so it leaves the CPU and waits at the I/O desk while other tasks run. | Blocking System Call (I/O Wait) |
| 6 | `io-complete-ready` | I/O Complete / Ready | Waiting/Blocked + `I/O complete` → Ready | Ready | The disk finishes delivering the data, so P1 moves back into the Ready queue to wait its turn. | I/O Interrupt & Ready Re-queue |
| 7 | `dispatched-running-2` | Dispatched / Running | Ready + `dispatch` → Running | Running | P1 reaches the head of the Ready queue and is dispatched back onto the CPU to continue work. | Short-Term Scheduler Dispatch |
| 8 | `timeout-ready` | Timeout / Ready | Running + `timeout` → Ready | Ready | P1 uses up its fair time slice, so the timer preempts it back to the Ready queue for another turn. | Time-Quantum Preemption |
| 9 | `dispatched-running-3` | Dispatched / Running | Ready + `dispatch` → Running | Running | P1 gets the CPU one final time and finishes its remaining instructions. | Final Execution Quantum |
| 10 | `exit-terminated` | Exit / Terminated | Running + `exit` → Terminated | Terminated | Work complete! P1 exits cleanly to Terminated and the kernel frees its resources. | Process Termination & Cleanup |

Each step object also carries `prevState`, `event`, `stepNumber`, `validNextEvents`. Steps 4/7/9 intentionally share title `Dispatched / Running`; keep step numbers and ids for uniqueness. Step 5 title uses “Waiting” while canonical state is `Waiting/Blocked`.

## 3. Valid-Next-Event Information Per Step

Display exactly as Story Mode does: raw event names joined by `, `; empty list as `None (Terminated)`. Do not replace with plain labels unless a deliberate enhancement is approved.

| Step | State | `validNextEvents` | Displayed string |
| ---: | --- | --- | --- |
| 1 | `null` | `['create']` | `create` |
| 2 | New | `['admit']` | `admit` |
| 3 | Ready | `['dispatch']` | `dispatch` |
| 4 | Running | `['timeout', 'I/O request', 'exit']` | `timeout, I/O request, exit` |
| 5 | Waiting/Blocked | `['I/O complete']` | `I/O complete` |
| 6 | Ready | `['dispatch']` | `dispatch` |
| 7 | Running | `['timeout', 'I/O request', 'exit']` | `timeout, I/O request, exit` |
| 8 | Ready | `['dispatch']` | `dispatch` |
| 9 | Running | `['timeout', 'I/O request', 'exit']` | `timeout, I/O request, exit` |
| 10 | Terminated | `[]` | `None (Terminated)` |

Optional PDF enhancement (not current UI): map raw events through `EVENT_PLAIN_LABELS` for prose clarity and/or include engine `transitionState(prevState, event).reason`. Requires extra imports/derivation at PDF-build time and must be flagged as enhancement, not UI parity.

## 4. Five-State Lifecycle Visualization and P1's Position at Each Step

- **Chambers (order `ALL_STATES`):** `New` (`S0` / NEW), `Ready` (`S1` / RDY), `Running` (`S2` / RUN), `Waiting/Blocked` (`S3` / WAIT), `Terminated` (`S4` / EXIT). Render as a 5-column strip/grid on each step card and/or a single overview legend with state palette from `STATE_VISUALS`/`tokens.css` + optional state icons.
- **P1 token position per step:** steps 2/3/4/5/6/7/8/9/10 place `P1 · worker` (with `ACTIVE` badge) in New / Ready / Running / Waiting/Blocked / Ready / Running / Ready / Running / Terminated respectively; step 1 has **no token**.
- **Static styling per step:** active chamber uses state background + state border (2px border, 4px top border state color); inactive chambers use `--surface-panel-alt` bg with `--border-subtle` border and `—` placeholder. In PDF, keep the complete 5-chamber strip visible for every step (do not show only active chamber); mark P1 position with a static token/chip/label, not animation.
- **State chips:** each step's `CURRENT STATE:` chip uses state name + `StateIcon` + state palette; step 1 uses neutral `Not Created Yet` chip.
- A single shared 5-state overview plus per-step static position markers is sufficient; per-step strips are clearest for self-contained cards.

## 5. Special Handling of Step 1 (Pre-Creation)

- `state: null`, `event: null`, `prevState: null`; no engine transition occurs and no token is placed in any chamber.
- Current-state chip reads `Not Created Yet` (neutral: card bg, ink border, no StateIcon).
- In the New chamber, render `Awaiting create…` instead of `P1 · worker`; other inactive chambers show `—`.
- Stepper/timeline label uses fallback `meet` (`step.event ?? 'meet'`), not an event.
- `validNextEvents` is `['create']` (derived from `getValidEvents(null)`); display `create`.
- Still render the full 5-state strip; step 1 is a pre-process introduction, not an unassigned state.
- Guard against looking up `STATE_VISUALS[null]` (active visual is absent; use neutral styling).

## 6. Headings, Labels, Explanations to Reuse from Component

Reuse `StoryModeView.jsx` static copy (not in data):
- Header kicker: `GUIDED WALKTHROUGH · PROCESS P1`; step counter `Step {stepNumber} / 10`; step title `currentStep.title`.
- Timeline/progress labels: two-digit step number (`01`–`10`) + `{step.event ?? 'meet'}` (→ `meet`, `create`, `admit`, `dispatch`, `I/O request`, `I/O complete`, `dispatch`, `timeout`, `dispatch`, `exit`).
- State stage/token copy: `P1 · worker`, `ACTIVE`, `—`, `Awaiting create…`.
- Explanation card labels: `CURRENT STATE:`, `Not Created Yet`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`.
- Section aria-label `Guided P1 lifecycle story mode` / nav `Story progress steps` indicate structure (human headings may substitute; not visible text).
- The “Guided Walkthrough” narrative concept and app description from `App.jsx` (already in Stage 4/13): story follows P1 step by step from admission through I/O wait, time-slice preemption, and exit.
- Do not reuse interactive control labels (`Back`, `Next`, `Auto-Play`, `Pause`, `Replay Auto`, `Restart`) as PDF buttons; they may be omitted entirely.

## 7. Animations, Playback Controls, Interactive Elements to Exclude

- `motion/react` shared-layout token animation (`layoutId="story-p1-token"`), spring/duration, any animation timing or reduced-motion behavior.
- Autoplay `useEffect` interval (2400ms), `isAutoPlaying`, play/pause/replay state transitions, “Replay Auto” restart-at-0 behavior.
- Navigation buttons `Back`, `Next`, `Auto-Play`/`Pause`/`Replay Auto`, `Restart`; disabled states, click handlers, keyboard focus/hover/cursor styling.
- Progress stepper interactive styling (current = dark ink, completed = `--surface-step`, future = `--surface-panel-alt`), `aria-current`, `role="status"`/`aria-live`, `useState`/`useEffect` machinery.
- Single-current-step rendering: PDF must not export only `STORY_STEPS[stepIndex]` or one highlighted step; render all 10 steps and a complete timeline.
- Keep: all data-driven prose, technical terms, state/event info, valid-next lists, static 5-state strips/position markers, static timeline, header/footer context.

## 8. Exact Source Files and Minimum Data Imports

**Primary (mandatory):** `STORY_STEPS` from `src/data/lifecycleGuideData.js` — 10 objects with `id`, `title`, `prevState`, `event`, `state` (engine-resolved, `null` for step 1), `sentence`, `technicalTerm`, `stepNumber`, `validNextEvents`. Do not import private `STORY_SCRIPT`.

**Supporting (for state visualization/visual parity):**
- `ALL_STATES` from `src/engine/processStateMachine.js` — canonical 5-state chamber order.
- `STATE_VISUALS` from `src/components/stateVisuals.js` — `bg`/`border`/`ink` CSS vars, `code` (`S0`–`S4`), `shortTag`, `subtitle` (optional); resolve hex colors from `src/styles/tokens.css` (state palettes, surfaces, borders, inks).
- `StateIcon` path geometry from `src/components/StateIcon.jsx` — optional; port paths if drawing state icons, otherwise use color/code/name only.
- `EVENT_PLAIN_LABELS` from `src/data/lifecycleGuideData.js` — optional enhancement only (not used by Story Mode UI).
- `src/components/StoryModeView.jsx` — reference only for static copy listed in §6 and layout semantics.
- Shared shell/footer identity from App/earlier stages if consistent with other mode PDFs (project/group/course/team/faculty/page numbers).

**Not required:** React/App/simulation state, `stepIndex`/`isAutoPlaying`, timers, `motion/react`, `processSimulator.js`, Learn Map data, DOM/screenshot capture.

## 9. Recommended PDF Layout, Pagination, Readability

**Orientation/format:** A4 portrait is sufficient (all content is text + horizontal 5-chamber strips; no complex wide diagram). Approx. 3–4 pages excluding optional cover; page count computed dynamically.

**Recommended page flow:**
1. **Page 1 — Header + Story Overview:** consistent document header (project/mode title e.g. `Story Mode — Guided Walkthrough: Process P1`, group/course/team/faculty); short intro; complete static **10-step timeline** (steps `01`–`10` with step number, title/event label, and state) showing the whole journey at a glance; 5-state lifecycle legend/key (`S0`–`S4` colors/codes + `P1 · worker` token legend).
2. **Pages 2+ — All 10 Step Cards in order:** 3–4 steps per page depending on density; each card includes:
   - Step header `Step {stepNumber} / 10 · {title}` + progress event label (`meet`/`create`/…/`exit`) and optional transition notation (`prevState + event → state`; step 1 `Pre-creation`, step 2 `Create → New` rather than `null → New` if desired for print clarity).
   - 5-state chamber strip (`New → Ready → Running → Waiting/Blocked → Terminated`) with static P1 token/`ACTIVE` marker in the step's state (or `Awaiting create…` in New on step 1) and `—` placeholders elsewhere.
   - Explanation block: `CURRENT STATE:` chip (state palette/icon or `Not Created Yet`), narrative `sentence` in prominent body type, side/inset metadata with `TECHNICAL TERM` and `VALID NEXT EVENTS`.
   - Keep each step card unsplit (`break-inside: avoid`); if a card cannot fit, move it whole to next page. Full text wraps; never truncate.
3. **Optional final page/section:** event glossary using `EVENT_PLAIN_LABELS` (7 raw events → plain meanings), state guide summary from `STATE_VISUALS.subtitle`/`STATE_GUIDE` if consistent with other mode PDFs, footer credits.
- Running header (document/mode title) + footer (project/group/team + `Page X of Y`) on all pages; consistent 15–18mm margins; light paper background, ink navy text, state colors as accents; IBM Plex Sans for prose, JetBrains Mono for codes/labels/events; embed or reliable fallback fonts; vector/searchable text.
- Readability: body prose ≥10–11pt; step labels/events ≥8–9pt mono; keep sufficient contrast (≥4.5:1) even for state-tinted chips; ensure 5-chamber strip fits portrait width (~170–180mm) with readable state names (`Waiting/Blocked` is longest — allow wrap or compact width); use full step titles without truncation.
- Optional compact alternative: one row per step in a long table with state strip column; cards are clearer for narrative and 5-state strips.

## 10. Unresolved Technical Decisions / Risks

1. **PDF library/vector approach** (no PDF/SVG dependency installed): decide in Stage 19/21/23; must support text layout, page breaks, vector shapes/rounded rects, optional icons, Unicode glyphs (`→`, `—`, `·`), font embedding. Avoid raster screenshot if searchable text matters.
2. **State strip layout choice:** per-step 5-chamber strip (recommended for self-contained cards) vs one shared overview with position markers; affects page count/vertical density. Also decide whether to highlight P1 state with full filled palette + border or a simpler chip inside the strip.
3. **Optional enhancements beyond UI parity:** whether to add plain event labels (`EVENT_PLAIN_LABELS`), transition notation (`prevState + event → state` on each card), or engine `transitionState.reason` explanations (not stored in `STORY_STEPS`; would need build-time derivation and separate consistency check). Recommend keeping UI parity first, enhancements optional/clearly scoped.
4. **Step 2 origin display:** `prevState: null` + `create`; decide whether to print `Create → New` / `Spawn → New` vs `null → New`; never print literal `null` for users (step 1 is `Not Created Yet`/pre-creation).
5. **Static copy ownership/duplication:** headings/labels (`GUIDED WALKTHROUGH · PROCESS P1`, `P1 · worker`, `ACTIVE`, `Awaiting create…`, `Not Created Yet`, `None (Terminated)`, etc.) live in `StoryModeView.jsx`, not data; replicate in PDF builder or later extract shared constants (no source changes now). Keep in sync with component.
6. **Data/logic risks to respect during implementation:** `STORY_STEPS` is not frozen; script `state` is silently overridden by engine for steps 2–10; `engineCheck.ok` is not checked at module load; `None (Terminated)` is hardcoded for any empty list; step 1 has no state so `STATE_VISUALS[null]` must be guarded. Currently all 10 steps are valid/deterministic, so PDF need not re-validate, but avoid hardcoding assumptions beyond current data.
7. **Icons/fonts/colors:** state icons are JSX-only `StateIcon` paths (port or omit); CSS vars in `STATE_VISUALS` must resolve to hex from `tokens.css`; Google Fonts embedding/offline availability unresolved; ensure glyph fallback if custom fonts unavailable.
8. **Timeline labels with spaces:** raw events include `I/O request`/`I/O complete`; ensure timeline chips can wrap or size appropriately in portrait; step-1 fallback label is `meet`.
9. **Duplicates and titles:** steps 4/7/9 share `Dispatched / Running`; always include step number for identification. Step 5 title `I/O Request / Waiting` differs from state `Waiting/Blocked` — show both correctly.
10. **Optional shared shell/metadata:** team photos (base64 bloat), generated timestamp/document metadata, footer identity, event glossary appendix, accessibility/tagging/reading order — decide at design/implementation stages.
11. **Maintenance rule:** derive all step content from `STORY_STEPS` and all state ordering/colors from `ALL_STATES`/`STATE_VISUALS`/tokens; do not duplicate sentences, technical terms, or step order in PDF code.

---

# Stage 16 — Final Story Mode PDF Implementation Specification

**Status:** Complete (Stage 16 only; implementation-ready specification synthesized from Stages 13–15; no new codebase inspection, no source changes/tests/dependencies)

## 1–3. Exact Content of All 10 Steps (Order, Narrative, Technical Terms, Transition Notation, Valid-Next Events)

Source of truth: `STORY_STEPS` from `src/data/lifecycleGuideData.js`, iterated index 0→9. All step text/fields below are verbatim and mandatory. Every step card/row must include: `Step {stepNumber} / 10`, title, state, transition notation (derived from `prevState`/`event`/`state`), timeline event label (`event ?? 'meet'`), verbatim `sentence`, verbatim `technicalTerm`, and `validNextEvents` (raw events joined by `, `, or `None (Terminated)` when empty).

| # | id | Title | Timeline label | Transition notation (print) | State | Narrative `sentence` (verbatim) | `technicalTerm` (verbatim) | Displayed valid next events |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `meet-p1` | Meet P1 | `meet` | None — pre-creation (not yet a process) | `null` (chip: `Not Created Yet`) | P1 is a new program about to enter the operating system building for execution. | Program Binary → Pre-Process Entry | `create` |
| 2 | `created-new` | Created / New | `create` | `Create → New` (data `prevState: null` + `create`) | New | The kernel creates P1 and assigns it a Process Control Block — like a visitor entering the building. | PCB Allocation & PID Assignment | `admit` |
| 3 | `admitted-ready` | Admitted / Ready | `admit` | `New → Admit → Ready` | Ready | The long-term scheduler admits P1 into the Ready queue so it can wait in line for the CPU. | Long-Term Admission (New → Ready) | `dispatch` |
| 4 | `dispatched-running-1` | Dispatched / Running | `dispatch` | `Ready → Dispatch → Running` | Running | The CPU becomes free and dispatches P1 from the front of the queue onto the core. | CPU Dispatch & Context Switch | `timeout, I/O request, exit` |
| 5 | `io-request-waiting` | I/O Request / Waiting | `I/O request` | `Running → I/O Request → Waiting/Blocked` | Waiting/Blocked | P1 needs a file from disk, so it leaves the CPU and waits at the I/O desk while other tasks run. | Blocking System Call (I/O Wait) | `I/O complete` |
| 6 | `io-complete-ready` | I/O Complete / Ready | `I/O complete` | `Waiting/Blocked → I/O Complete → Ready` | Ready | The disk finishes delivering the data, so P1 moves back into the Ready queue to wait its turn. | I/O Interrupt & Ready Re-queue | `dispatch` |
| 7 | `dispatched-running-2` | Dispatched / Running | `dispatch` | `Ready → Dispatch → Running` | Running | P1 reaches the head of the Ready queue and is dispatched back onto the CPU to continue work. | Short-Term Scheduler Dispatch | `timeout, I/O request, exit` |
| 8 | `timeout-ready` | Timeout / Ready | `timeout` | `Running → Timeout → Ready` | Ready | P1 uses up its fair time slice, so the timer preempts it back to the Ready queue for another turn. | Time-Quantum Preemption | `dispatch` |
| 9 | `dispatched-running-3` | Dispatched / Running | `dispatch` | `Ready → Dispatch → Running` | Running | P1 gets the CPU one final time and finishes its remaining instructions. | Final Execution Quantum | `timeout, I/O request, exit` |
| 10 | `exit-terminated` | Exit / Terminated | `exit` | `Running → Exit → Terminated` | Terminated | Work complete! P1 exits cleanly to Terminated and the kernel frees its resources. | Process Termination & Cleanup | `None (Terminated)` |

**Step object fields consumed:** `id` (React key/uniqueness), `stepNumber` (1–10), `title`, `prevState`, `event`, `state` (engine-resolved; `null` step 1), `sentence`, `technicalTerm`, `validNextEvents`. **Transition notation in stages 13–15 only confirms raw events/from/to; the UI itself does not print transition notation** — it prints title, progress event label, state chip, sentence, technical term, and valid-next events. Transition notation column above is an optional PDF enhancement; if included, use the print strings shown (steps 2–10 use `from + raw event → to`; step 1 has no transition). Raw `validNextEvents` mapping: step 1 `['create']`; step 2 `['admit']`; step 3 `['dispatch']`; steps 4/7/9 `['timeout','I/O request','exit']`; step 5 `['I/O complete']`; steps 6/8 `['dispatch']`; step 10 `[]`. Do not render literal `null` in user-facing text.

## 4. Five-State Visualization and P1 Position for Every Step

- **State stage:** always render all five chambers in `ALL_STATES` order: **New** (`S0` / NEW), **Ready** (`S1` / RDY), **Running** (`S2` / RUN), **Waiting/Blocked** (`S3` / WAIT), **Terminated** (`S4` / EXIT). Use `STATE_VISUALS[state]` palette (resolved via `tokens.css` hex values) and optional `StateIcon` geometry; state code + shortTag + name are sufficient if icons are omitted.
- **P1 token `P1 · worker` position by step:** 1 = none (pre-creation), 2 = New, 3 = Ready, 4 = Running, 5 = Waiting/Blocked, 6 = Ready, 7 = Running, 8 = Ready, 9 = Running, 10 = Terminated.
- **Static active/inactive styling:** active chamber = state background, state border (2px border + 4px top accent border); inactive chambers = `--surface-panel-alt` background, `--border-subtle` border, text `—`. Active chamber contains a static token/chip with text `P1 · worker` and badge `ACTIVE`; no animation, no current/completed stepper states.
- **Layout options:** per-step 5-chamber strip inside each step card (recommended for self-contained cards), or a single shared lifecycle overview on the cover page plus per-step P1 position chip/arrow. In either case, all five states and P1's exact position must be determinable for every step. The UI also shows state chips on the `CURRENT STATE:` line with `StateIcon` + state name in state palette; replicate that per-step chip.
- **Legend:** include a static key explaining chamber colors/codes (`S0`–`S4`), token `P1 · worker`/`ACTIVE`, and inactive `—`.

## 5. Special Handling of Step 1 (Pre-Creation)

- Step 1 (`meet-p1`) has `event: null`, `prevState: null`, `state: null`, and no engine transition; `validNextEvents = ['create']`.
- Current-state chip: neutral chip text `Not Created Yet` (card bg + ink border; no state icon or state palette).
- State stage: no P1 token in any chamber; the New chamber renders `Awaiting create…` in place of the token; all other chambers show `—`.
- Timeline/progress label uses fallback `meet` (`step.event ?? 'meet'`), while step 2 label is `create`.
- Card/explanation border uses neutral `--border-ink` fallback instead of a state palette; guard code against `STATE_VISUALS[null]`.
- Still render the full 5-state stage and all other step fields (title, sentence, technical term `Program Binary → Pre-Process Entry`, valid next event `create`).

## 6. Required Static Headings, Labels, Explanatory Content

**Document/mode header & identity (shared shell context, consistent with other mode PDFs):**
- Project/product: `CacheOS — Process Lifecycle Lab` / `Process State Transition Simulator`.
- Mode title/heading: Story Mode — Guided Walkthrough; component kicker `GUIDED WALKTHROUGH · PROCESS P1`; step header `Step {stepNumber} / 10` + `{title}`.
- Group/team/course/faculty identity as used in shared shell (Group G3 · Team Cache; course `Operating System (CSIT-502)`; faculty/team credits per earlier stages) if matching other mode PDFs; footer/project/page numbers.

**Story-specific static copy (from `StoryModeView.jsx`, not in data):**
- `GUIDED WALKTHROUGH · PROCESS P1`.
- `Step N / 10`; timeline step numbers `01`–`10` with labels `meet`, `create`, `admit`, `dispatch`, `I/O request`, `I/O complete`, `dispatch`, `timeout`, `dispatch`, `exit`.
- `P1 · worker`; `ACTIVE`; inactive placeholder `—`; pre-creation placeholder `Awaiting create…`.
- Explanation labels: `CURRENT STATE:`, `Not Created Yet`, `TECHNICAL TERM`, `VALID NEXT EVENTS`, `None (Terminated)`.
- All narrative `sentence` values and `technicalTerm` values from `STORY_STEPS` (verbatim §1–2 table); optionally state names/codes (`S0`–`S4`, shortTags, subtitles from `STATE_VISUALS`).
- Optional static intro/legend explaining the walkthrough sequence and how to read the state strip/timeline; no interactive instructions (“click”, autoplay) needed.

## 7. Excluded Animations, Playback Controls, Interactive UI

Exclude from PDF:
- `motion/react` shared-layout P1 token animation (`layoutId="story-p1-token"`), spring physics, durations, reduced-motion behavior.
- Autoplay timer (`window.setInterval` 2400ms), `isAutoPlaying` state, Pause/Replay Auto behavior, restart-at-0 behavior.
- Controls: `Back`, `Next`, `Auto-Play`, `Pause`, `Replay Auto`, `Restart` buttons; disabled states; click/keyboard handlers; hover/focus/cursor styling.
- Progress stepper interactive styling (current ink highlight, completed surface-step, future surface-panel-alt), `aria-current`, `role="status"`, `aria-live="polite"`, `useState`/`useEffect`.
- Selection-dependent display: **do not** export only `currentStep = STORY_STEPS[stepIndex]` or a single highlighted step; export all 10 steps and the complete timeline.
- React/DOM components, `StoryModeView` rendering internals, App tabs/controls, simulator state.

Retain static equivalents: all 10 step cards, complete 10-step timeline with per-step labels, static 5-state strips with P1 markers, and all explanatory text/labels above.

## 8. Minimum Data Imports and Source Files

**Mandatory:**
- `STORY_STEPS` — `src/data/lifecycleGuideData.js`. Contains all 10 steps with `id`, `title`, `prevState`, `event`, `state`, `sentence`, `technicalTerm`, `stepNumber`, `validNextEvents`. Do **not** import private `STORY_SCRIPT`.

**Supporting (recommended for visual/stage parity):**
- `ALL_STATES` — `src/engine/processStateMachine.js` for 5-chamber order.
- `STATE_VISUALS` — `src/components/stateVisuals.js` for state `code` (`S0`–`S4`), `shortTag` (`NEW`/`RDY`/`RUN`/`WAIT`/`EXIT`), `bg`/`border`/`ink` CSS var names and optional `subtitle`; resolve values to hex constants matching `src/styles/tokens.css` (state palettes, surfaces, borders, inks, `--feedback-error-*` not needed).
- `StateIcon` path data — `src/components/StateIcon.jsx` only if icons are drawn in PDF; otherwise use state code/color/name. (JSX-only, no data export; port 16×16 paths or omit.)
- Static copy reference — `src/components/StoryModeView.jsx` for labels/headings in §6.
- `EVENT_PLAIN_LABELS` — `src/data/lifecycleGuideData.js` **optional only** if PDF adds plain-language event labels (not in Story UI).
- `processStateMachine.transitionState` — **optional only** if PDF adds transition engine reason explanations (not stored in `STORY_STEPS`; would require build-time derivation).

**Not required:** React components/hooks, `motion/react`, timers, App state, `processSimulator.js`, Learn Map data/exports, other mode data, DOM/screenshot capture, `STORY_SCRIPT`.

## 9. Recommended Page Layout and Pagination

**Format:** A4 portrait (content = text + horizontal 5-chamber strips; no wide diagram requiring landscape). Estimate ~3–4 pages; compute actual page count dynamically.

**Page structure:**
1. **Page 1 — Cover/Overview:** document header identity; mode kicker `GUIDED WALKTHROUGH · PROCESS P1`; short intro; complete static 10-step timeline/overview (all steps `01`–`10` with step number, event label, title, and resulting state); static 5-state lifecycle legend (`S0`–`S4` colors/codes, `P1 · worker`/`ACTIVE` token, `—` inactive, pre-creation legend); footer.
2. **Pages 2+ — All 10 step cards in exact order:** 3–4 cards per page, or fewer if readability requires. Each card contains:
   - Header `Step {stepNumber} / 10 · {title}` plus timeline label (`meet`/event) and optional transition notation (`Create → New`, `New → Admit → Ready`, etc.; step 1 pre-creation).
   - 5-chamber lifecycle strip with static P1 token/`ACTIVE` placement for that step (step 1: `Awaiting create…` in New, no token).
   - `CURRENT STATE:` chip (state palette + optional StateIcon + state name; step 1 neutral `Not Created Yet`).
   - Narrative `sentence` as prominent body text; inset/side block with `TECHNICAL TERM` value and `VALID NEXT EVENTS` value (raw comma-separated or `None (Terminated)`).
   - Keep each step card unsplit (`break-inside: avoid`); move whole card to next page if needed; full text wraps, never truncates.
3. **Optional appendix/final page:** complete 10-step table view for quick reference (Step #, Title, State, Event, Technical Term, Valid Next Events), event glossary from `EVENT_PLAIN_LABELS`, team/course footer credits.

**Furniture/typography:** running header (document/mode title) + footer (project/group/team + `Page X of Y`) on every page; margins ~15–18mm; one palette mapping from tokens (resolve CSS vars to hex); IBM Plex Sans for prose, JetBrains Mono for codes/events/labels; embed fonts or use reliable equivalent supporting `→`, `—`, `·`, smart punctuation; searchable/selectable vector text; contrast ≥4.5:1; body prose ≥10–11pt, labels ≥8–9pt; ensure `Waiting/Blocked` and `I/O request`/`I/O complete` fit/wrap cleanly in strips and chips. Avoid orphaned headings; repeat section header if step cards span pages; no blank trailing page.

## 10. Technical Risks and Unresolved Implementation Decisions

**Risks / data caveats:**
- `STORY_STEPS` is not frozen; script `state` fields are overridden by engine results for steps 2–10 (currently all valid/matching); `engineCheck.ok` is not checked at load (invalid future step would silently resolve to `prevState`); `None (Terminated)` is hardcoded for any empty valid-next list; `state: null` on step 1 requires guarding `STATE_VISUALS[null]`.
- Static copy/labels (`GUIDED WALKTHROUGH · PROCESS P1`, `P1 · worker`, `ACTIVE`, `Awaiting create…`, `Not Created Yet`, `None (Terminated)`, `meet` fallback, section headings) lives in `StoryModeView.jsx`, not data; PDF builder must duplicate intentionally and keep in sync (or later extract shared constants — not in this investigation).
- Steps 4/7/9 share title `Dispatched / Running`; always pair with step number/id. Step 5 title says `Waiting` while canonical state is `Waiting/Blocked` — show both as given.
- Step 2 origin in data is `prevState: null`; never print `null`; use `Create → New`/`Spawn → New` if notation is added.
- State icons exist only as JSX path geometry; porting adds code. CSS vars cannot be consumed directly by PDF library; need shared JS hex palette to avoid drift. Unicode arrow/em-dash/dot/smart-quote glyph and font embedding support unresolved.
- Optional plain-label/transition-reason enhancements need extra imports/derivation (`EVENT_PLAIN_LABELS`, `transitionState`) and must not silently diverge from Story UI; treat as explicit enhancement decision.

**Unresolved decisions (resolve during implementation/design stages):**
1. PDF generation library/approach (vector text/shapes vs SVG-to-PDF vs hybrid) and pagination/keep-together support — Stage 19/21/23.
2. Whether step cards include per-step 5-state strip vs shared overview + position indicator; final card density/pages.
3. Whether to add transition notation, plain-language event labels, or engine `reason` explanations beyond Story UI parity.
4. Font embedding/fallback strategy and Unicode glyph handling; shared color-token mapping approach (JS constants vs generated tokens).
5. State icon reuse (port paths vs omit).
6. Header/footer/metadata/team credits, optional event glossary/appendix, team photos (base64 bloat), accessibility/PDF tagging/reading order.
7. Export trigger/UI placement (later cross-mode stage) — Story PDF depends only on `STORY_STEPS`/supporting data, not `stepIndex`/autoplay/App state.

**Maintenance rule:** all step content/order/sentences/technical terms/valid-next lists must derive from `STORY_STEPS`; state order/palette from `ALL_STATES`/`STATE_VISUALS`/tokens; `stepNumber` and `event ?? 'meet'` formatting reused; no duplicated narrative text in PDF code.

---

# Stage 17 — Shared PDF Components and Architecture

**Status:** Complete (Stage 17 only; targeted shared-code inspection; no source changes/tests/dependencies)
**Scope inspected:** `src/App.jsx` (lines 1–80, 78–89, 88–217, 210–309, 306–375, 376–455, 455–523), `src/components/stateVisuals.js`, `src/components/StateIcon.jsx`, `src/styles/tokens.css`, `src/index.css`, `src/main.jsx`, `index.html`, `package.json`, `src/components/ControlDeck.jsx` (lines 1–140), `src/data/teamPhotos.js` (size/header), `README.md` grep, `src/` file glob. No PDF-related code or dependencies exist today.

## 1. Shared Branding, Header, Footer, Title, Metadata for PDFs

**Header/identity evidence (`src/App.jsx` lines 104–163, `index.html` lines 6–11):**
- Course/assignment kicker (line 110): `Operating System (CSIT-502) · OS Innovative Practice Assignment` — **note:** exact source says “Innovative” (not “Intensive” as recorded in Stage 12; use this verified string for PDF headers).
- Main title (line 114): `CacheOS — Process Lifecycle Lab`.
- Group badge (line 125): `Group G3 · Team Cache`.
- Topic (line 129): `Topic: Process State Transition Simulator`.
- Team members (`TEAM_MEMBERS`, lines 22–27): `Kushagra Singh Tomar`, `Bhagyesh Jain`, `Harshit Singhi`, `Aanchal Gupta`.
- Faculty (line 151): `Faculty: Prof. Shruti Lashkari`.
- HTML title (index.html line 7): `CacheOS — Process State Transition Simulator | Group G3 Team Cache`.
- HTML description (line 10): interactive animated simulator of OS process lifecycle (New, Ready, Running, Waiting/Blocked, Terminated) by Group G3 Team Cache — Operating System (CSIT-502), Prof. Shruti Lashkari.
- Theme color (line 6): `#F5F7FA`.

**Mode tab identity (`MODE_TABS`, `App.jsx` lines 47–51):**
| Code | Label | Mode id |
| --- | --- | --- |
| M1 | Simulate | `simulate` |
| M2 | Learn Map | `learn` |
| M3 | Story Mode | `story` |

**Mode descriptions (`App.jsx` lines 158–162, useful PDF subtitles):**
- Simulate: `Create processes, select a card, and trigger kernel events. Valid transitions move across chambers; invalid ones explain the kernel rule.`
- Learn Map: `Inspect states, plain-English analogies, animated transition paths, and blocked jump rules on the interactive blueprint diagram.`
- Story Mode: `Follow process P1 step by step from admission through I/O wait, time-slice preemption, and exit.`

**Footer evidence (`App.jsx` lines 461–517):**
- Line 473: `CacheOS — Process State Transition Simulator`
- Line 475: `Group G3 · Team Cache`
- Line 476: `Operating System (CSIT-502) · Prof. Shruti Lashkari`
- Team photo strip (`TEAM_CARDS`, lines 30–35 + `TEAM_PHOTOS` from `src/data/teamPhotos.js`, 139,229 bytes base64 JPEGs). Photos are optional UI-only; omit from PDFs by default to avoid bloat.
- Shared PDF footer should carry project title, group/team, course+faculty, and `Page X of Y`; header should carry course kicker/title/badge or compact variant per page.

**Metadata recommendation:** centralize branding strings in a small shared module (e.g. new `src/pdf/pdfMeta.js` or `src/data/siteMeta.js` exporting `SITE_META = { courseKicker, title, group, topic, team, faculty, footerLine… }`) and use it both from `App.jsx` (replacing inline constants at lines 22–35/110–151/473–476) and PDF builders; avoids duplicating text drips. If minimizing source changes, define the meta in PDF module only and accept duplication risk. `package.json` description line also references Group G3 / Team Cache.

## 2. Shared State Labels, Colors, Icons, Styling Suitable for PDF

**Pure JS state data (`src/engine/processStateMachine.js` lines 6–25):**
- `PROCESS_STATES`: `New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`.
- `PROCESS_EVENTS`: `create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`.
- `ALL_STATES` (ordered values), `ALL_EVENTS` — zero DOM dependencies, directly usable in PDF builders.

**`STATE_VISUALS` (`src/components/stateVisuals.js`, imports `PROCESS_STATES`; pure data):**
| State | code | shortTag | bg / border / ink CSS vars | subtitle | emptyText |
| --- | --- | --- | --- | --- | --- |
| New | `S0` | `NEW` | `--state-new-{bg,border,ink}` | Admission Staging | No newly spawned processes. Create one above. |
| Ready | `S1` | `RDY` | `--state-ready-*` | FIFO Queue Order | Ready queue empty. Admit a New process or finish I/O. |
| Running | `S2` | `RUN` | `--state-running-*` | Single-Core Execution Unit | CPU idle. Dispatch the head of the Ready queue. |
| Waiting/Blocked | `S3` | `WAIT` | `--state-waiting-*` | Blocked on I/O Device | No blocked processes awaiting I/O. |
| Terminated | `S4` | `EXIT` | `--state-terminated-*` | Exited Lifecycle | No terminated processes logged. |

Note: `STATE_VISUALS` values are **CSS var strings**, not hex; PDF library cannot resolve CSS variables. Resolved hex from `src/styles/tokens.css` already documented (Stage 11/12) — New `#DCEBFA/#235B96/#133457`, Ready `#D5F0E9/#0F766E/#0B4A45`, Running `#FFE8C7/#B85D08/#5E2F02`, Waiting `#E4DEFA/#5B4B96/#2D2357`, Terminated `#FADFE2/#943B43/#541F24`. Other shared tokens: canvas `#F5F7FA`, step `#EDF2F8`, panel-alt `#F8FAFD`, card `#FFFFFF`, grid minor `#E3EAF3`/major `#CCD7E6`, ink `#0F1E36`/`#33465F`, border ink `#1B3256`/subtle `#7E96B4`, shadow `#CBD6E6`, focus `#1B3256`, error `#FDF2F2/#B42318/#611510`, valid `#EDF7F5/#0F766E/#0B4A45`, live CPU `#B85D08`/rgba; radii 10/8/6 px; shadow offsets 3px/2px; fonts `'IBM Plex Sans'` / `'JetBrains Mono'`.

**`StateIcon` (`src/components/StateIcon.jsx`, React JSX, 16×16 viewBox, `stroke="currentColor"`, 1.75 stroke):**
- New: rounded rect `(2,2,12,12,rx2)` + plus path `M8 5V11M5 8H11`.
- Ready: three horizontal lines `M3 4.5H13M3 8H13M3 11.5H9.5`.
- Running: filled triangle `points="4,3 13,8 4,13"`.
- Waiting/Blocked: two filled bars `(3.5,3,3,10)` + `(9.5,3,3,10)`.
- Terminated: square outline `(2.5,2.5,11,11)` + filled inner square `(5.5,5.5,5,5)`.
- Default fallback: circle `cx8 cy8 r5`.
- Icon geometry is JSX-only; for PDF either reference `StateIcon` DOM capture (not recommended), duplicate the five path specs in a shared pure JS module (e.g. `src/pdf/pdfIcons.js`), or omit icons and rely on state code/color/name (accessible per component comment: icon ensures state isn't color-only — in PDF keep text labels anyway).

**Shared styling useful for PDF (`src/index.css`):**
- `.blueprint-panel` (lines 59–69): 8px technical corner ticks in `--border-ink`; can be reproduced as small vector corner marks in PDF cards.
- `.tabular-nums` (77–79): numeric alignment for PIDs/ticks; PDF fonts should use tabular-aligned mono for codes/ticks.
- `.blueprint-grid-bg` (50–57): soft radial/linear gradient background — **not** suitable/should not replicate in PDF; use flat off-white `#F5F7FA` blueprint paper.
- Animation/feedback classes (`cpu-pulse`, `cpu-live-dot`, `feedback-pop`, `event-btn-valid/invalid`, `cpu-blueprint-rack` gradients) are UI-only; exclude from PDF.
- Fonts loaded in `index.html` lines 17–22 from Google Fonts (`IBM Plex Sans` 400–700, `JetBrains Mono` 400–700); PDF generation is client-side/offline and cannot rely on network loading — bundle/embed font files or use standard PDF font fallback.
- Shared lifecycle legend (`App.jsx` lines 37–45 `TRANSITION_STRIP` + lines 310–360): state chip with `StateIcon`, state name, count, then event arrow text: New→`admit`, Ready→`dispatch`, Running→`timeout / I/O request / exit`, Waiting/Blocked→`I/O complete → Ready`, Terminated no event. PDFs can reuse this as a generic lifecycle key (drop live process counts, which are Simulate state). Note App lifecycle legend includes `Lifecycle` kicker.
- `StateIcon`, `STATE_VISUALS`, `TRANSITION_STRIP`, and tokens cover all three modes; no other shared styling utility modules exist (no `src/lib/`, `src/utils/`, `src/hooks/`, `src/services/`).

## 3. Best Location for Each Mode's PDF Export Button

**Existing UI action patterns:**
- Simulate: top header panel (`App.jsx` lines 211–307) contains spawn form and action row with `Guided Demo` and `Reset` buttons (min-h 36px, bordered, state-tinted, `boxShadow: var(--shadow-offset-sm)`) at lines 275–304; `ControlDeck` owns kernel event controls/feedback (not export).
- Learn Map: `LearnMapView.jsx` panel header (lines 164–? from Stage 9) has title, instruction copy, zoom controls (`−`, percentage, `+`, `Fit View`) and `BLOCKED EXAMPLES`/`TRACE EVENT` controls. `LearnMapView` takes no props; component-local toolbar is natural.
- Story Mode: `StoryModeView.jsx` header (lines 75–155) has kicker/title/step badge and button row `Back`, `Next`, `Auto-Play`, `Restart`; stepper below. `StoryModeView` takes no props; static export needs no step state.
- Global header: mode tabs nav (`App.jsx` lines 167–207) always visible across modes; App owns `activeMode` and `sim`, so it can trigger any mode's export.

**Recommendation (simplest, most consistent):** one shared `ExportPdfButton` component placed in the **top App header next to the mode tabs** (`App.jsx` around lines 167–207 or its parent action cluster), labeled `Export PDF` with current mode noted (e.g. `Export PDF · M2` or tooltip “Export current mode to PDF”); `onClick` calls shared `exportPdf(activeMode, { sim, selectedProcess })` in `src/pdf/`. Advantages: single consistent affordance across all three modes, direct access to `activeMode`/`sim` snapshot in App, no prop plumbing into `LearnMapView`/`StoryModeView`, minimal new UI code. Style it like existing bordered action buttons (e.g. `--surface-step` bg, `--border-ink` border, `--ink-primary` text, `--radius-card`, `--shadow-offset-sm`, min-h 36px; `aria-label="Export current mode to PDF"`).

**Per-mode local alternative** (if product prefers mode-local action placement, still consistent with each toolbar):
- Simulate: `App.jsx` action row next to `Guided Demo`/`Reset` (lines 275–304), since it needs `sim` snapshot; label e.g. `Export PDF`.
- Learn Map: `LearnMapView.jsx` blueprint panel header beside `Fit View`/zoom controls, calling `exportLearnMapPdf()` (static data; no props needed).
- Story Mode: `StoryModeView.jsx` header controls row beside `Restart` (or right side of `Step N / 10` badge), calling `exportStoryPdf()` (static data).
- Trade-off: per-mode buttons feel contextual but add three call sites and require keeping styles consistent; global header button is one place and one handler. Unresolved UI decision for Stage 18/23; recommend global header button unless mode-specific placement is requested.

**Behavior notes:** button should capture current `sim` synchronously (immutable snapshot) before async PDF generation; export content is deterministic for Learn Map/Story and must not depend on selection/zoom/step/autoplay. For Simulate, Stage 6–8 define snapshot data; button lives where `sim` is in scope. Disable/aria-busy only while generating; show error feedback if generation fails (reuse `role="status"` pattern if desired).

## 4. One Shared PDF Utility/Layout vs Mode-Specific Builders

**Recommendation: yes — one shared PDF document toolkit/layout core serving all three modes, with three separate mode content builders.** Evidence supports clean separation:
- All mode content data is pure JS/static except Simulate (`sim` React state in `App.jsx`):
  - Mode 1 Simulate: snapshot from `sim` (`processes`, `selectedPid`/`selectedProcess`, `logs`, `tick`, `nextPidNumber`, `lastFeedback`) via App handler; content logic from Stages 5–8; builder takes plain snapshot object.
  - Mode 2 Learn Map: static `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`, `EVENT_PLAIN_LABELS` from `lifecycleGuideData.js` + visuals/tokens.
  - Mode 3 Story Mode: static `STORY_STEPS` + `ALL_STATES`/`STATE_VISUALS`/tokens.
- Shared pieces suitable across all three: document creation/save (`Blob` + download anchor or pdf library save), page size/mixed orientation/margins, running header/footer/page `X of Y`, shared branding/meta, typography/font registration, hex palette + radius/border/shadow constants, panel/card/table/badge/chip primitives, text wrapping/keep-together pagination helpers, state chip/icon + lifecycle legend drawing, optional blueprint corner ticks.
- Keep separate mode builders (`buildSimulatePdf`, `buildLearnMapPdf`, `buildStoryPdf`) because content structures differ substantially (Simulate chambers/details/logs; Learn Map vector blueprint + guide tables; Story timeline + step cards) and Stage 12/16 specifications are mode-specific. Shared core should expose page/layout primitives, not encode mode content conditionals beyond a small registry/dispatch (`exportModePdf(mode, payload)`).
- Shared layout must support per-page orientation/size overrides (Learn Map recommended landscape map page + portrait rest; Simulate/Story portrait) and optional multi-page sections; avoid over-abstraction (Ponytail Full): start with minimal helpers actually needed by all builders, don't build speculative template engine.

**Suggested module layout (new `src/pdf/` folder):**
- `src/pdf/pdfTheme.js` — resolved hex `PDF_COLORS` (from tokens.css), `PDF_FONTS`, page sizes/margins, radii/border widths, shared enum of state token keys (maps `STATE_VISUALS` names → hex), filename prefix.
- `src/pdf/pdfMeta.js` — shared branding constants (course kicker, title, group, topic, team, faculty, footer text, mode labels/descriptions from App).
- `src/pdf/pdfLayout.js` (or `pdfDocument.js`) — document creation/wrapper (`createPdfDocument({ orientation, size })`), `drawRunningHeader`, `drawRunningFooter` (with page X/Y after final page count), `drawSectionTitle`, `drawPanel/Card`, `drawChip/Badge`, `drawStateChip`, `drawStateIcon`, `drawTableRow`/keep-together helpers, `wrapText`, `savePdf`/download helper. PDF library chosen Stage 19; hide library specifics here.
- `src/pdf/buildSimulatePdf.js` — Mode 1 content builder (snapshot payload; per Stage 8/20 spec).
- `src/pdf/buildLearnMapPdf.js` — Mode 2 content builder (static imports; per Stage 12/21 spec).
- `src/pdf/buildStoryPdf.js` — Mode 3 content builder (static imports; per Stage 16/22 spec).
- `src/pdf/index.js` — `exportModePdf(mode, payload)` dispatch + named `exportSimulatePdf(sim)`, `exportLearnMapPdf()`, `exportStoryPdf()`; builds doc, runs builder, triggers download with deterministic filenames (e.g. `CacheOS-Simulate-<pid/tick>.pdf`, `CacheOS-LearnMap.pdf`, `CacheOS-StoryMode-P1.pdf`).
- `src/components/ExportPdfButton.jsx` (optional shared button) — if global/per-mode button extraction useful.

No code changes should touch engine rules (`src/engine/*`) or guide data; they remain sources of truth.

## 5. Exact Files and Functions Needing Changes, Additions, Dependencies

**Dependency (not installed):**
- `package.json` `dependencies` currently only `animejs`, `motion`, `react`, `react-dom`; dev deps Vite/Tailwind/ESLint/Vitest. **Add exactly one PDF generation dependency** (choice deferred to Stage 19; e.g. `pdf-lib` or `jspdf` + auto-table; recommended pure client-side, vector text, no backend per AGENTS.md). Font embedding may require bundling font assets (`src/assets/fonts/` or Vite `?url` imports) or using built-in Helvetica/Times fallback; no font files currently in `src/`.

**Files to add (new; implementation phase):**
| Path | Contents/responsibility |
| --- | --- |
| `src/pdf/pdfTheme.js` | Hex palette/colors/fonts/page defaults/radii/shadow/tick sizes, state key mapping `STATE_VISUALS` → hex |
| `src/pdf/pdfMeta.js` | Shared branding/title/footer strings + mode labels/descriptions |
| `src/pdf/pdfLayout.js` | Document/page primitives, header/footer/page numbers, cards/panels/badges/state chips/icons, text wrapping, save/download |
| `src/pdf/buildSimulatePdf.js` | `buildSimulatePdf(doc, simSnapshot, helpers)` using Stages 6–8/20 data schema |
| `src/pdf/buildLearnMapPdf.js` | `buildLearnMapPdf(doc, helpers)` using `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`, `EVENT_PLAIN_LABELS` |
| `src/pdf/buildStoryPdf.js` | `buildStoryPdf(doc, helpers)` using `STORY_STEPS`, `ALL_STATES`, `STATE_VISUALS` |
| `src/pdf/index.js` | Public API `exportModePdf(mode, payload)`, per-mode wrappers, filename logic |
| `src/components/ExportPdfButton.jsx` (optional) | Shared button matching existing bordered action-button styles; props `{ onClick, busy, label }` |

**Existing files to modify (implementation phase; no changes now):**
| File | Function/section | Change needed |
| --- | --- | --- |
| `package.json` | `dependencies` | Add chosen PDF library (and optional font asset tooling if needed) |
| `src/App.jsx` | lines 22–35 (`TEAM_MEMBERS`/`TEAM_CARDS`), header lines 92–207, action row 275–304, footer 461–477; new handler near `handleReset` (line 81) | Import `ExportPdfButton`/`exportModePdf`; add `handleExportPdf` (synchronously snapshot `sim` + `selectedProcess`, call `exportModePdf(activeMode, { sim, selectedProcess })`); render button in header next to mode tabs (recommended) or Simulate action row; optionally consume shared `SITE_META` constants instead of inline branding |
| `src/components/LearnMapView.jsx` | Header controls area (lines 164–? zoom/controls) | Only if mode-local button chosen: import `exportLearnMapPdf`/shared button and add `Export PDF` beside `Fit View`; no state passed (static data) |
| `src/components/StoryModeView.jsx` | Header controls row (lines 86–155) | Only if mode-local button chosen: import `exportStoryPdf`/shared button and add `Export PDF` near `Restart`; no `stepIndex` needed |
| `src/components/StateIcon.jsx` / new `src/pdf/pdfIcons.js` | Icon geometry | Optional: extract path specs to shared pure JS or duplicate in PDF module; no mandatory change if icons omitted from PDF |
| `src/components/stateVisuals.js` | exports `STATE_VISUALS` | No mandatory change; PDF theme maps state keys to hex values (or later extend visuals with hex fields if desired) |
| `src/styles/tokens.css` | hex tokens | No change; mirror values in `pdfTheme.js` (drift risk; optionally add consistency test later) |
| `src/data/teamPhotos.js` | base64 photos | No change; recommend omitting photos from PDFs (139 KB source bloats output) |
| `src/data/lifecycleGuideData.js`, `src/engine/processStateMachine.js`, `src/engine/processSimulator.js` | data/engine | **No change needed**; pure JS imports already support PDF data needs |
| `index.html` | Google Fonts links lines 17–22 | No mandatory change for UI; PDF font strategy handled in PDF module/assets (avoid runtime dependency on network) |

**Functions/APIs to add:**
- `exportModePdf(mode, payload)` / per-mode `exportSimulatePdf(sim)`, `exportLearnMapPdf()`, `exportStoryPdf()` (async optional).
- Layout helpers: `createPdfDocument`, `addPage` (orientation override), `drawHeader`, `drawFooter`, `drawStateChip(state, x, y, { code/shortTag? })`, `drawStateIcon(state, x, y, size)`, `drawPanel`, `drawBadge`, `drawLegend`, `wrapText`, `savePdf`.
- `App.jsx`: `handleExportPdf` closure over `activeMode`, `sim`, `selectedProcess`.
- Future tests (stage 23 implementation): optional unit tests for PDF builders using mocked doc/snapshot; no tests now.

## 6. Unresolved Decisions / Flags

1. **PDF library choice/generation dependencies** — deferred Stage 19; no PDF/SVG/font libs installed. Must stay client-side (no backend), support vector/text/Multi-page/mixed orientation.
2. **Global App-header button vs per-mode local buttons** — recommendation: single shared header button next to mode tabs; per-mode spots documented if different UX wanted.
3. **Branding source extraction** — `TEAM_MEMBERS`, `TEAM_CARDS`, header/footer copy, mode descriptions live inline in `App.jsx`; decide whether to extract to `src/pdf/pdfMeta.js` reused by App (slightly larger App refactor) or duplicate constants in PDF module (minimal change, drift risk). Also correct Stage 12 “Intensive” typo → source is `OS Innovative Practice Assignment`.
4. **StateIcon reuse** — React JSX component cannot be imported into plain PDF builder; port 16×16 path specs to pure JS or omit icons in PDF and rely on state code/shortTag/color/name/text.
5. **Fonts** — Google Fonts CDN links in `index.html`; decide whether to bundle local woff/ttf files for embedding or use PDF base-14 fonts; verify `→`, `—`, `·`, `✕`, smart quotes/ellipsis glyph coverage. Documented output should remain searchable text.
6. **Team photos** — `teamPhotos.js` is 139 KB base64; default omit from PDF footer/appendix or include tiny thumbnails only if layout permits; decision affects output size.
7. **Shared layout scope** — keep minimal: page/header/footer/panel/chip/text helpers only; mode builders own section structure. Mixed orientation (Learn Map landscape map page) must be supported by chosen library or fall back to all-portrait per Stage 12.
8. **Color token drift** — PDF theme constants duplicate `tokens.css` hex values; decide whether to add a small JS token source or a parity test in implementation.
9. **Filenames/metadata/accessibility** — deterministic filenames, PDF title/author/subject/keywords, timeline/timezone, tagging/reading order, and download vs new-tab behavior remain to define; Simulate filename should include tick/process summary or timestamp for uniqueness.
10. **Simulate snapshot timing** — export handler must capture `sim` synchronously before async PDF work; no event/selection side effects. No backend/login/database per AGENTS.md; all generation client-side.
11. **No shared component library exists** — `App.jsx` is monolithic shell for header/footer/tabs; `src/components/*` are mode/feature components; `stateVisuals.js` is the only shared visual data module. Any shared PDF module should not import React components; it should import only pure data/engine modules and the chosen PDF library.

---

# Stage 18 — Final Cross-Mode PDF Architecture

**Status:** Complete (Stage 18 only; consolidated architecture synthesized from Stages 1–17; no source changes/tests/dependencies, no new codebase exploration)

## 1. Shared PDF Core

**One pure-JS core in `src/pdf/`, no React/DOM imports inside builders/core except the isolated final download helper.** Components:

- **Theme / tokens (`src/pdf/pdfTheme.js`):** resolved hex palette mirrored from `src/styles/tokens.css` — offline single source for PDF drawing. Includes:
  - Surfaces: canvas `#F5F7FA`, step `#EDF2F8`, panel-alt `#F8FAFD`, card `#FFFFFF`, grid `#E3EAF3`/`#CCD7E6` (grid optional/minimal in PDF).
  - Ink/borders: `#0F1E36`, `#33465F`, `#1B3256`, `#7E96B4`, shadow `#CBD6E6`.
  - State palettes (`bg/border/ink`): New `#DCEBFA/#235B96/#133457`; Ready `#D5F0E9/#0F766E/#0B4A45`; Running `#FFE8C7/#B85D08/#5E2F02`; Waiting/Blocked `#E4DEFA/#5B4B96/#2D2357`; Terminated `#FADFE2/#943B43/#541F24`.
  - Feedback: valid `#EDF7F5/#0F766E/#0B4A45`; error `#FDF2F2/#B42318/#611510`; CPU live `#B85D08`.
  - Radii 10/8/6 px, border widths, 3px/2px shadow offsets, corner-tick size 8px; fonts `IBM Plex Sans` (sans) and `JetBrains Mono` (mono), with helvetica fallback if embedding unavailable.
  - State token mapping `STATE_VISUALS[state]` (CSS var refs) → hex palette above so all builders/draw helpers share one state-color lookup. Keep values duplicated from CSS with a future parity test note (no build-time token parser now).
- **Metadata/branding (`src/pdf/pdfMeta.js`):** shared strings from `App.jsx`/`index.html`:
  - `courseKicker`: `Operating System (CSIT-502) · OS Innovative Practice Assignment` (verified source spelling; **not** “Intensive”)
  - `title`: `CacheOS — Process Lifecycle Lab`; `projectTitle`: `CacheOS — Process State Transition Simulator`; `group`: `Group G3 · Team Cache`; `topic`: `Topic: Process State Transition Simulator`
  - `team`: `['Kushagra Singh Tomar', 'Bhagyesh Jain', 'Harshit Singhi', 'Aanchal Gupta']`; `faculty`: `Prof. Shruti Lashkari`
  - `footerLine`: `Operating System (CSIT-502) · Prof. Shruti Lashkari`
  - Mode labels/codes/descriptions (`M1 Simulate`, `M2 Learn Map`, `M3 Story Mode` + App lines 158–162 descriptions) and PDF mode titles (`Simulate Mode — Simulation Snapshot`, `Learn Map — Process Lifecycle Blueprint`, `Story Mode — Guided Walkthrough: Process P1`).
  - Exclusion by default: team photos from 139 KB `teamPhotos.js` (omit/bloat).
- **Page layout/flow (`src/pdf/pdfLayout.js`):** library-agnostic façade (library chosen Stage 19):
  - `createPdfDocument({ orientation/default page size, metadata })` with per-page `addPage(orientation)` support (mixed orientation Learn Map) or single-orientation fallback.
  - Shared running **header** (project/title + mode label, compact on pages after first) and **footer** (project/group/course+faculty + `Page X of Y`). `Page X of Y` requires buffering page content and stamping totals at finalize pass.
  - Section title + rule, card/panel primitive with optional 8px corner ticks + subtle shadow, badge/chip primitive, table helper with repeated header on page breaks and unbroken rows, bullet/chip list, text wrapping/clipping-free helpers, keep-together (`ensureSpace(neededHeight)`) pagination, and optional static lifecycle legend builder.
  - State drawing helpers: `drawStateChip(state, x, y, opts)` (state bg/border/ink + code/shortTag/name/optional icon), `drawStateIcon(state, x, y, size, color)` (ported 16×16 path specs for New plus-square, Ready 3 lines, Running play triangle, Waiting pause bars, Terminated square+inner square; fallback circle), `drawLifecycleLegend()` (5 states in `ALL_STATES` order + transition strip; counts omitted for static modes).
  - Typography: body prose ≥10–11pt, labels/codes ≥8–9pt mono, state-tinted text with contrast ≥4.5:1; Unicode-safe (`→`, `✕`, `✓`, `—`, `·`, smart quotes) via embedded/fallback font strategy.
- **Download handling (`src/pdf/index.js` or `pdfDownload.js`):** after builder finishes and final page totals stamped, obtain `Uint8Array`/`ArrayBuffer`/`Blob`; trigger client-side download via temporary `<a download>` + `URL.createObjectURL(blob)` (revoke afterward) or library's `save()`; no backend/login/database/network. Deterministic filenames recommended: `CacheOS-Simulate-t{tick}.pdf`, `CacheOS-LearnMap.pdf`, `CacheOS-StoryMode-P1.pdf` (filename decision still open for exact naming/hygiene).
- **Shared static data imported only when needed:** `PROCESS_STATES`, `ALL_STATES`, `EVENT_PLAIN_LABELS`, `STATE_GUIDE` are pure JS; `STATE_VISUALS` is pure data (CSS var refs mapped in theme); no engine mutation, no simulator re-execution.

## 2. Three Independent Content Builders and Exact Input Data

All builders receive `(doc, ctx)` where `ctx = { theme, meta, layout }` (or import helpers directly) and must not read React state/DOM. `exportModePdf(mode, payload)` dispatches:

| Mode | Builder | Exact input data |
| --- | --- | --- |
| `simulate` | `src/pdf/buildSimulatePdf.js` → `buildSimulatePdf(doc, snapshot, ctx)` | **Runtime snapshot captured synchronously at click** from `App.jsx`: `{ sim, chambers, selectedProcess }` where `sim` is current `createInitialSimulation()`/`createGuidedDemo()`/user state object `{ processes, readyOrder, selectedPid, nextPidNumber, tick, logs, lastFeedback }`; process records `{ pid, name, state, stepCount, history[{step,from,event,to,timestamp}] }`; log entries `{ id, tick, pid, processName, ok, from, event, to, reason, validNextEvents }`; feedback `{ ok, pid, processName, currentState, event, reason, validNextEvents, tick }`; `chambers = getProcessesByChamber(sim)` (state-grouped, Ready in FIFO order); `selectedProcess` record or `null`. Builder may call pure `getValidEvents(process.state)` for current valid-next chips; render all stored `reason` strings verbatim (do not regenerate); include optional `snapshot.generatedAt` only if wall-clock metadata chosen. Handles empty `sim` (`processes: []`, `logs: []`, `lastFeedback: null`). If PDF generation becomes async/deferred, shallow/deep-copy snapshot first; current `sim` is immutable so direct reference is safe synchronously. |
| `learn` | `src/pdf/buildLearnMapPdf.js` → `buildLearnMapPdf(doc, ctx)` | **No runtime input.** Static imports from `src/data/lifecycleGuideData.js`: `STATE_GUIDE` (5 states), `LEARN_MAP_NODES` (5 boxes/codes/analogyShort), `LEARN_MAP_EDGES` (7 edges/paths/labels/transitions), `INVALID_JUMP_EXAMPLES` (2 examples/titles/simpleReason/transitions), `EVENT_PLAIN_LABELS` (7 plain labels); plus `STATE_VISUALS`/theme hex palette and ported `StateIcon` geometry; fixed diagram viewBox `0 0 980 520`, spawn dot `(30,208) r=8` + `SPAWN` label, arrowhead marker geometry `M 0 1 L 9 5 L 0 9 z`. Content per Stage 12: full clean map + legend, all state guides, all 7 transition rows, both invalid cards, optional event reference/footer. Ignores selection/zoom/pan/animation. |
| `story` | `src/pdf/buildStoryPdf.js` → `buildStoryPdf(doc, ctx)` | **No runtime input.** Static imports: `STORY_STEPS` from `src/data/lifecycleGuideData.js` (10 items `{ id, title, prevState, event, state, sentence, technicalTerm, stepNumber, validNextEvents }`), `ALL_STATES` from engine, `STATE_VISUALS`/theme palette (+ optional icons), optional `EVENT_PLAIN_LABELS` only if plain event subtitles are approved (not current UI). Content per Stage 16: header/intro + complete 10-step timeline + state legend, all 10 step cards in order with 5-state strips/P1 positions (`P1 · worker`/`ACTIVE`, step 1 `Not Created Yet`/`Awaiting create…`/`meet`), verbatim sentences/technical terms, raw `validNextEvents` or `None (Terminated)`, optional appendix quick table/glossary. Ignores `stepIndex`/autoplay/animation. |

Each builder owns its section order/pagination plan from Stages 8/12/16; shared layout only provides primitives. Optional Simulate appendix (`STATE_GUIDE`/`EVENT_PLAIN_LABELS`) is an enhancement decision, not default UI parity.

## 3. Export Button Placement and Mode Detection — Recommendation

**Adopt one shared button in `App.jsx`'s top header action cluster next to the mode tabs** (existing nav lines 167–207). Rationale: App already owns `activeMode` (`simulate`/`learn`/`story`) and `sim`/`selectedProcess`; one consistent affordance across all modes; avoids adding prop plumbing into `LearnMapView` (no props) and `StoryModeView` (no props); button reads current mode directly.

- **Component:** `src/components/ExportPdfButton.jsx` (optional shared) or inline button; label `Export PDF`, `aria-label="Export current mode to PDF"`, matches existing bordered action style (`--surface-card`/`--surface-step` bg, `--border-ink`, `--ink-primary`, `--radius-card`, `--shadow-offset-sm`, min-h 36px); disabled + `aria-busy` while generating; small inline error status on failure (reuse existing status styling if needed).
- **Mode detection:** `activeMode` state in App (`MODE_TABS` ids). Handler:
  ```js
  function handleExportPdf() {
    const snapshot = { sim, chambers, selectedProcess }; // capture synchronously
    return exportModePdf(activeMode, snapshot); // learns/story ignore payload
  }
  ```
  Learn/Story exports are deterministic static content; Simulate always uses current `sim` even if other modes were visited. Exporting Simulate while `sim` is empty produces the documented explicit empty state. No auto-detect needed beyond `activeMode`; mode-local buttons are a rejected alternative (three call sites/prop changes) unless product later requests them.
- Button should be rendered in App shell always (or at least whenever active mode has an export); it is not inside tabs `role="tablist"` to preserve tab semantics — place adjacent to nav in header.

## 4. Page Orientation and Layout Strategy (All Modes)

**Adopted overall:** A4 portrait for Simulate and Story Mode; **mixed A4 landscape page 1 + portrait pages 2+ for Learn Map** (map labels need readable scale). If chosen PDF library cannot mix orientations cleanly, fallback: all A4 portrait, Learn Map map on its own full-width page with enlarged label badges/fonts; decide in Stage 19/21 against library capabilities.

| Mode | Orientation/pages | Section flow |
| --- | --- | --- |
| **Simulate** | A4 portrait; dynamic page count (unbounded logs/processes) | 1) Header + simulation summary (tick, totals, per-state counts, CPU/selected PID, ready order), 2) Lifecycle legend/state key + Ready queue line, 3) Processes grouped by state/chamber in lifecycle order with process tables/cards (PID, name, state, steps, selected/queue flags, valid-next events), 4) Per-process history tables (step/tick/from/event/to; creation row `from:null`), 5) Event log trace oldest→newest (or explicitly labeled newest-first), each entry with tick/PID/name, OK/BLOCKED badge, transition, full wrapped reason, valid-next chips; 6) Latest feedback block or idle placeholder, 7) Optional appendix (`STATE_GUIDE`/`EVENT_PLAIN_LABELS`). Keep entries/rows unsplit, repeat table headers, flow logs across pages; stress-test empty, single process, guided demo (6 processes/16 logs/tick 16/feedback), large logs. |
| **Learn Map** | A4 landscape page 1 + A4 portrait pages 2+ (fallback all portrait) | 1) Landscape: header, short intro, full static vector map (identity transform, viewBox `0 0 980 520` uniformly scaled to fit), legend (valid solid, blocked dashed red `✕ BLOCKED`, `SPAWN`, state colors/codes), 2) Portrait: 5 state guide cards in lifecycle order (2–3/page, unsplit, full `meaning`/`analogy`/`validNextEvents`/`commonMistake`), 3) Portrait: 7-row transitions table (label, event/plain label, From→To, engine reason), 4) Portrait: 2 invalid cards + optional event plain-label table/footer. |
| **Story Mode** | A4 portrait; ~3–4 pages | 1) Header + short intro + complete 10-step timeline overview (01–10 with event labels) + 5-state lifecycle legend, 2) All 10 step cards in order (3–4/page, unsplit): step header/title/event, optional transition notation, 5-chamber strip with static `P1 · worker` token in step's state (`Awaiting create…` in New on step 1; `—` elsewhere), `CURRENT STATE:` chip or `Not Created Yet`, verbatim `sentence`, `TECHNICAL TERM`, `VALID NEXT EVENTS` (raw joined or `None (Terminated)`), 3) Optional appendix quick table/event glossary. |

Common: running header/footer with `Page X of Y` on every page; consistent margins ~15–18mm; vector/searchable text; light surfaces/ink navy/state accent chips; no animation/selection highlights/zoom controls; keep cards and table rows unbroken; no blank trailing page; optional subtitles from mode descriptions.

## 5. File Structure, Exact Source Changes, Dependencies, Data Flow

**New files (`src/pdf/`):**
```
src/pdf/pdfTheme.js          // hex palette, fonts, geometry, stateColorMap, icon path specs or constants
src/pdf/pdfMeta.js           // branding/title/footer/team/faculty/mode labels & descriptions
src/pdf/pdfLayout.js         // createPdfDocument, addPage, drawHeader, drawFooter (Page X/Y), section/panel/card/badge/table, wrapText/ensureSpace, stateChip/stateIcon/legend helpers
src/pdf/buildSimulatePdf.js  // Mode 1 builder (snapshot → sections)
src/pdf/buildLearnMapPdf.js  // Mode 2 builder (static data → sections)
src/pdf/buildStoryPdf.js     // Mode 3 builder (static data → sections)
src/pdf/index.js             // exportModePdf(mode, payload), per-mode wrappers, save/download helper, filenames
src/components/ExportPdfButton.jsx // optional shared button (or inline in App)
```
(Optional `src/pdf/pdfDownload.js` split if browser download/shared save grows; optional icon path file if `pdfTheme.js` too crowded — keep minimal, no generic template engine.)

**Dependencies (`package.json`):** add **one** client-side PDF generation library supporting vector shapes/paths, dashed lines, rounded rects, text embedding/wrapping, custom page sizes/mixed orientation, table/manual pagination; choice deferred to Stage 19 (e.g. `pdf-lib` or `jspdf`; avoid heavy DOM screenshot/html2canvas approach so text stays vector/searchable). Optional font asset files (e.g. `src/assets/fonts/` + Vite URL imports or base64) if embedding IBM Plex Sans/JetBrains Mono; otherwise built-in font fallback (Helvetica/Courier) with glyph caveats. No backend/server dependency; no new runtime besides PDF lib.

**Existing files to change (implementation phase):**
- `src/App.jsx` — import `ExportPdfButton` + `exportModePdf`; add `handleExportPdf` (captures `{ sim, chambers, selectedProcess }` synchronously); render button in header near mode tabs (`lines 167–207`) or adjacent action cluster; optionally refactor branding/footer strings to consume `pdfMeta` (lines 22–35, 110–151, 461–477) to avoid duplication; optionally move `TRANSITION_STRIP` or share it for legend (currently App-local hand-written summary, lines 39–45 — PDF legend can reuse same text via shared constant or local PDF constant).
- `src/components/LearnMapView.jsx` / `src/components/StoryModeView.jsx` — **no change** with global header button; only if mode-local buttons chosen later add button calls beside existing controls.
- `src/components/StateIcon.jsx` — optional refactor: export icon path data to shared pure module so UI + PDF reuse geometry; otherwise duplicate 5 tiny path specs in PDF code or omit icons.
- `src/styles/tokens.css` — no change; hex mirrored in `pdfTheme.js` (risk: drift; optional parity test later).
- `src/data/lifecycleGuideData.js`, `src/engine/processStateMachine.js`, `src/engine/processSimulator.js`, `src/components/stateVisuals.js` — no changes; pure data/engine imports only.
- `index.html` — no change for PDF (Google Fonts network dependency handled by PDF font strategy, not HTML).
- `src/data/teamPhotos.js` — no change; omitted by default from PDFs.
- `package.json` — add PDF lib dependency (+ optional font handling note).

**Data flow:**
```
User clicks "Export PDF" in App header
  → handleExportPdf() (App.jsx; activeMode + current sim/chambers/selectedProcess captured synchronously)
  → exportModePdf(activeMode, payload)
      ├─ 'simulate' → buildSimulatePdf(doc, snapshot, ctx)  [pure snapshot; logs/feedback verbatim]
      ├─ 'learn'    → buildLearnMapPdf(doc, ctx)            [imports lifecycleGuideData static exports]
      └─ 'story'    → buildStoryPdf(doc, ctx)               [imports STORY_STEPS + ALL_STATES]
  → pdfLayout finalizes pages (headers/footers/Page X of Y)
  → index.js saves PDF via client-side Blob download (deterministic filename)
```
No React state is read inside builders (except the synchronous snapshot values passed in); no DOM scraping; no simulator mutation; engine purity unchanged; client-only (no backend/login/database per AGENTS.md).

## 6. Risks, Edge Cases, and Decisions to Settle Before Implementation

**Resolved by this architecture (evidence-backed):**
1. One shared PDF core + three independent pure content builders (not three separate PDF implementations).
2. One global `Export PDF` button in App header next to mode tabs; mode determined by `activeMode`; Simulate snapshot captured synchronously; Learn/Story static.
3. Branding uses verified App/index.html strings, including `OS Innovative Practice Assignment`.
4. Default orientations: A4 portrait Simulate/Story; page-1 landscape map + portrait rest for Learn Map (with all-portrait fallback).
5. Team photos omitted by default; transient animations/selection/zoom/autoplay/controls excluded; engine/data files unchanged.
6. Builders consume stored data/reasons directly (`sim.logs`/`sim.lastFeedback` reasons verbatim; static data exports verbatim); no rewriting explanations.

**Still uncertain / must be settled in Stages 19–23 (implementation gating):**
- **PDF library choice** and its capability matrix: vector path curves (`Q` Bézier), dashed lines, arrowheads/markers, rounded rects, embedded fonts/Unicode (`→ ✕ ✓ — ·`), mixed orientation, pagination/keep-together/table header repeat, bundle size/lazy loading. Stage 19.
- **Font distribution/embedding:** whether to bundle IBM Plex Sans/JetBrains Mono files (licensing/size/offline build), use base-14 fallback, or embed only subset; glyph fallback for arrows/cross/em dash/check. Google Fonts CDN currently used in UI.
- **Shared-meta extraction vs duplication:** exact `pdfMeta.js` source of truth; whether to refactor `App.jsx` constants or duplicate minimal strings in PDF module; maintain `TRANSITION_STRIP` divergence (App copy is hand-written, not engine-derived).
- **State icon strategy:** port 5 path specs into pure JS (recommended; reusable, tiny) vs omit icons relying on state code/color/name; accessibility text labels must remain regardless.
- **Simulate optional appendix:** whether to include `STATE_GUIDE`/`EVENT_PLAIN_LABELS` educational reference (not shown in current Simulate UI) or stay snapshot-only parity; affects page count.
- **Simulate log ordering:** oldest→newest recommended for reading vs UI newest-first; PDF must label order; verify unbounded log pagination and table/stacked-entry layout.
- **Filenames/document metadata/accessibility:** final filename scheme (tick timestamp vs deterministic), PDF Title/Author/Subject/Keywords, creation date/timezone (client wall-clock vs logical tick), PDF tagging/reading order/alt text for diagrams.
- **Learn Map map vector fidelity:** coordinate transform precision, label badge overflow prevention (`I/O Complete`, etc.), edge/cross label collisions at scaled width; test landscape vs portrait fallback readability; marker arrow geometry manually reproduced.
- **Mixed-orientation support / page-size fallback** per chosen library; page numbering finalization if library cannot edit pages after creation (may need precomputed page layout or two-pass).
- **Color drift:** mirrored hex tokens in `pdfTheme.js` vs `tokens.css`; optional parity test or JS token extraction later (no source changes now).
- **Edge cases to cover in builder tests/checks:** empty simulation, no selection, single process, guided demo (6 processes/16 logs/tick16/`lastFeedback` with synthetic `event:'demo'`), duplicate process names, Ready FIFO order/head, blocked/no-selection log sentinels (`pid:'—'`, `processName:'None'`, null from/to), `lastFeedback:null`, long reasons/logs, max 28-char names, step-1 Story `state:null` guard, Story steps 4/7/9 duplicate titles, Learn Map `to` vs `transition.to`, `from:null` create display.
- **UI details:** exact PDF button label/placement style within header action cluster, icon, busy/error feedback, disabled state, download feedback; whether button appears on all modes or hides if export unsupported; accessibility labels; browsers/Blob/URL support.

**Acceptance constraints for implementation:** no engine/data mutation; all PDF text derives from canonical data/logs; no backend/network persistence; lint/test/build must pass when implementation happens; no source modifications during Stages 1–23 investigation.

---

# Stage 19 — PDF Library Selection

**Status:** Complete (Stage 19 only; comparison/research using official docs and npm registry; no source changes, no installs, no tests)
**Scope:** `package.json` re-confirmed; compared `pdfmake`, `jspdf`, `pdf-lib` only. Inspected official docs/types/READMEs and npm registry metadata/files. No application source inspected beyond Stage 18 context.

## 1. Existing Dependencies and Constraints (confirmed)

`package.json` (lines 15–35):
- Runtime deps: `animejs ^4.5.0`, `motion ^12.4.7`, `react ^19.0.0`, `react-dom ^19.0.0`. **No PDF, SVG-to-PDF, font, or canvas library installed.**
- Dev deps: Vite (`@vitejs/plugin-react`, `rollup` wasm override), Tailwind CSS v4, ESLint 9, Vitest 3. Scripts exist for lint/test/build.
- Local environment: Node **v24.21.0**, npm **12.2.0**.
- Project constraints: client-side only (no backend/login/database), Vite+React+JS, minimal dependency footprint, output must remain vector/searchable, and must support Learn Map vector diagram, Simulate long histories/logs, Story cards, A4 mixed orientation. One runtime PDF dependency is preferred; fonts are static assets, not a PDF backend.

## 2. Candidate Versions, Size, Maintenance (registry/npm files checked 2026-12-25)

| Library | Latest version (published) | License | Browser bundle (min raw / gzip transfer) | Maintenance |
| --- | --- | --- | --- | --- |
| **pdfmake** | **0.3.16** (2026-12-04) | MIT | `build/pdfmake.min.js` **896 KB / 319 KB** + default Roboto `build/vfs_fonts.js` **855 KB / 465 KB** = **~1.75 MB / ~784 KB gzip**; custom fonts replace/add font assets; package engines `node >=20.19.0` | Active (recent release; docs current 0.3.x) |
| **jsPDF** | **4.2.1** (2026-03-17) | MIT | `dist/jspdf.es.min.js` **344 KB / 110 KB**; plugins (e.g. autotable/SVG) add extra | Active (frequent releases) |
| **pdf-lib** | **1.17.1** (2021-11-06) | MIT | `dist/pdf-lib.min.js` **525 KB / 206 KB**; custom fonts require `@pdf-lib/fontkit` **1.1.1** (2020-11-28), **758 KB / 339 KB** extra | No release since 2021 (stale, though API is stable) |

Sizes are from the jsDelivr package files; gzip figures are transfer-size measurements. Rounded sizes; pdfmake's default VFS is Roboto only and not the project's IBM Plex/JetBrains Mono fonts. Custom TTF weights would be additional static font assets (all three libraries need a font asset strategy for brand/Unicode text).

## 3. Capability Comparison

| Criterion | pdfmake 0.3.16 | jsPDF 4.2.1 | pdf-lib 1.17.1 |
| --- | --- | --- | --- |
| **Vector / Learn Map diagram** | Native `svg` node converts SVG strings/`SVGElement` to vector PDF via SVG-to-PDFKit; can pass a generated full-map `<svg viewBox="0 0 980 520">` using existing path data (`Q` curves, dashed strokes, rounded labels). Also `canvas` vector nodes. Markers/embedded SVG text font mapping should be verified; use explicit arrowhead polygons (no `<marker>` reliance). | Primitives: `line`, `lines`, `rect`, `roundedRect`, `triangle`, `circle`, `ellipse`, `path`/`moveTo`/`lineTo`/`curveTo` (cubic only), `setLineDashPattern`. No native SVG path importer; `addSvgAsImage` plugin rasterizes via canvas/image (not vector). Learn Map `Q` curves must be converted to cubic/polyline manually and all labels/badges drawn manually. | Excellent: `page.drawSvgPath(svgPath, ...)` directly accepts M/L/Q/C SVG path syntax; `borderDashArray`/`borderDashPhase`, `scale`, fill/stroke; lines/rectangles/circles/text manual. Learn Map can reuse path strings nearly directly with a coordinate transform and manual badges/arrowheads. |
| **Text wrapping / tables / pagination / repeated headers-footers** | Built-in line wrapping, auto/fixed/star widths, `table.headerRows` repeated on page break, `dontBreakRows`, `keepWithHeaderRows`, `pageBreakBefore` callback, `stack`/`columns` auto-flow, `header`/`footer` functions with `(currentPage, pageCount, pageSize)`, metadata, bookmarks/TOC. Best fit for Simulate long logs/process histories with minimal custom pagination code. | Manual: `splitTextToSize`/`getTextDimensions`, `cell`/`table` basics or separate `jspdf-autotable` plugin; header/footer/page totals manual (`putTotalPages` workaround). Long logs and tables require implementing our own pagination helpers. | Manual: low-level text measurement (`font.widthOfTextAtSize`), coordinate layout, no table/wrap/pagination/header-footer helpers. Our `pdfLayout.js` would need the entire flow engine plus a two-pass page-total stamp. |
| **A4 portrait/landscape + mixed orientation** | Explicitly supported: `pageSize`/`pageOrientation` root + per-content-node `pageOrientation` with `pageBreak: 'before'/'after'` (official 0.3 docs example). Supports landscape map page then portrait pages. | `addPage(format, orientation)` per page; mixed orientation works. | `addPage([width,height])` per page; arbitrary page sizes/mixed orientation fully supported. |
| **Fonts / Unicode** | TTF fonts embedded via custom VFS or URL (default Roboto VFS bundled); font embedding/subsetting through PDFKit. Standard 14 fonts are ANSI-only (not enough for `→ ✕ — ·`); custom IBM Plex Sans/JetBrains Mono TTF assets required for brand + symbols. | Standard fonts are WinAnsi; custom TTF via `addFileToVFS` + `addFont` (`Identity-H` encoding for Unicode) or URL `addFont`. Requires base64 font assets + glyph checks. | Standard fonts are WinAnsi; custom fonts via `@pdf-lib/fontkit` + `embedFont(fontBytes)`; supports TTF/OTF + subsetting. Extra dependency/size. |
| **Download** | `createPdf(dd).getBlob()` / `.download(filename)` / `.getBuffer()`; async methods. | `doc.save(filename)` or `doc.output('blob')`. | `pdfDoc.save()` returns `Uint8Array`; manual Blob/download anchor. |
| **Bundle / API complexity** | Largest total (~784 KB gzip with default Roboto; custom fonts vary) but should be lazy-loaded on export click. Declarative doc definitions; high payoff for tables/logs/pagination; Vite import of `build/` files requires implementation check. | Smallest (~110 KB gzip). Imperative, top-left coordinate API; easy primitives; most layout/table/pagination work is on us (or extra plugins). | Mid core (~206 KB gzip), plus fontkit (~339 KB gzip) if custom fonts. Imperative bottom-left coordinate API, clean but everything flow-related is manual. |

**Particular attention — Learn Map:** pdfmake's native SVG node is the shortest path and keeps the diagram vector/scale-fit; pdf-lib's `drawSvgPath` is the most precise low-level alternative; jsPDF has no vector SVG path import and needs manual Q→cubic conversion or curve sampling. Regardless of library, use explicit arrowhead triangles, omit transparent hit areas and animated tokens, and verify SVG text glyphs/font mapping.

**Particular attention — Simulate long histories/logs:** pdfmake is materially stronger: table `headerRows` repetition, `dontBreakRows`, automatic page breaks in stacks/columns, and `footer(currentPage, pageCount)` remove almost all custom pagination/page-total plumbing. jsPDF/pdf-lib would require building table row measuring, wrapping, keep-together, repeated headers, and page-count stamping in `pdfLayout.js` (Stage 18 already flagged those as helpers; pdfmake makes most of them built-in).

## 4. Recommendation — Use **pdfmake 0.3.16**

**Selected dependency:** add **one** runtime dependency: `"pdfmake": "^0.3.16"` (pin exact `0.3.16` acceptable; caret stays within 0.3.x). No `jspdf-autotable`, no `pdf-lib`, no `@pdf-lib/fontkit`, no `svg2pdf`/`html2canvas`. Keep client-side only; no backend/network persistence.

**Why pdfmake wins for this project:**
1. **Best fit for flow-heavy output:** Simulate histories/logs, Story step cards, guide tables, repeated table headers, page totals, and headers/footers are first-class; avoids hand-rolling a layout/pagination engine that is the main bug risk on unbounded logs.
2. **Mixed orientation is officially supported** (per-node `pageOrientation` + `pageBreak`), satisfying Learn Map landscape map page + portrait guides without a fallback or PDF merging hack.
3. **Learn Map SVG node is vector** via SVG-to-PDFKit and accepts a generated SVG string; can reuse `LEARN_MAP_NODES`/`LEARN_MAP_EDGES`/`INVALID_JUMP_EXAMPLES` geometry (`Q` curves, dashed error arrows, badge rects/text) with only arrowheads/cross formatting work.
4. **Active maintenance** (0.3.16 published 2026-12-04) and modern client API; local Node v24.21.0 satisfies package engine `>=20.19.0`.
5. **One dependency, browser-only**, MIT; default Roboto VFS can be replaced with custom project fonts; bundle can be dynamically imported on export click so initial app bundle is unaffected.

**Why not the others:**
- **jsPDF:** best bundle/maintenance, but lacks vector SVG path import and high-level tables/repeated headers/pagination; we would spend the saved KB on custom layout/pagination code and manual Q-curve handling. Keep as fallback only if bundle size becomes a hard constraint.
- **pdf-lib:** strongest low-level SVG path API, but no layout/tables/pagination, stale since 2021, and custom fonts need the extra fontkit bundle. Higher implementation cost for limited benefit given Stage 18's flow requirements.

## 5. Required Helper Approach / Adapting Stage 18 Architecture for pdfmake

**Adapt (not discard) Stage 18's `src/pdf/` split:**
- `pdfTheme.js` — unchanged: hex palette/state colors, fonts names, sizes/margins, icon geometry.
- `pdfMeta.js` — unchanged: branding/mode labels/metadata.
- `pdfLayout.js` — becomes a **pdfmake node factory / primitives layer**, not a custom PDF drawing engine:
  - Header/footer functions: `makeHeader(currentPage, pageCount, pageSize)` and `makeFooter(...)` involving project/group/course lines + `Page X of Y` (pdfmake passes pageCount directly; no manual two-pass needed).
  - Node builders: `sectionTitle`, `card/panel` (stack/table/columns with fill/border/corner ticks), `badge/chip`, `stateChip(state)`, `stateIcon(state)` (small SVG fragment or canvas), `lifecycleLegend()`, `dataTable(columns, rows, { headerRows, widths, dontBreakRows })`, `logEntryRow(entry)`, `buildMapSvg()` (full Learn Map SVG string from data; explicit arrowhead polygons, rounded label rects + text, no hit layers/token), `keepTogether(node)`/`pageBreak` helpers.
  - Page metadata/page setup helper: `createDocDefinition({ content, orientation, margins, info })`; root page A4, with first Learn Map page landscape and subsequent section `{ pageOrientation: 'portrait', pageBreak: 'before' }`.
- `buildSimulatePdf.js` — takes `{ sim, chambers, selectedProcess }`, returns pdfmake content/docDefinition: summary table/columns, state legend, processes-by-state tables, per-process history tables, event log table/stack (`headerRows` repeat, `dontBreakRows` for each entry), feedback panel, optional appendix. Long reasons wrap automatically in table cells; keep individual entries below page height and test oversized content (`unbreakableOverflow` option if needed).
- `buildLearnMapPdf.js` — no runtime input; builds landscape page 1 SVG node from `STATE_GUIDE`/`LEARN_MAP_NODES`/`LEARN_MAP_EDGES`/`INVALID_JUMP_EXAMPLES`/`EVENT_PLAIN_LABELS` + state colors/icons, then portrait state-guide cards, transitions table, invalid cards, optional event table.
- `buildStoryPdf.js` — no runtime input; builds portrait overview/timeline/legend, 10 step cards with 5-state strips/P1 static positions (step 1 guarded), optional appendix; uses `STORY_STEPS`/`ALL_STATES`/theme.
- `index.js` — `exportModePdf(mode, payload)` dispatches; **lazy dynamic import** of pdfmake + local font VFS on first export; sets document metadata/filename; calls `pdfMake.createPdf(docDefinition).getBlob()` then shared client-side Blob download helper (object URL + temporary `<a download>`, revoke after), or `.download(filename)`. Keeps busy/error handling in App button.
- `ExportPdfButton.jsx` — unchanged global header button recommendation from Stage 18; `App.jsx` handler captures `{ sim, chambers, selectedProcess }` synchronously and calls `exportModePdf(activeMode, snapshot)`.

**Fonts helper requirement:**
- Add local TTF assets under `src/assets/fonts/` (e.g. IBM Plex Sans regular/semibold/bold, JetBrains Mono regular/bold; SIL OFL) and register them with pdfmake via custom VFS base64 module or same-origin URL font protocol (`addVirtualFileSystem`/`addFonts`); do **not** rely on Google Fonts CDN at export time and drop unnecessary default Roboto VFS if custom VFS replaces it.
- Verify glyph coverage for `→`, `✕`, `—`, `·`, smart quotes/ellipsis, `✓`; pdfmake standard 14 fonts are ANSI-only. Test that SVG-node map labels resolve to the embedded font; otherwise adjust SVG font-family registration or render the `✕` badge cross as vector paths with text.
- Prefer lazy-loading font VFS + pdfmake together so both stay out of the initial bundle.

**Key limitations / gotchas to test during implementation:**
1. **SVG-to-PDFKit support:** verify rounded rects, dashed strokes, `Q` curves, label badge text, and text extraction/searchability; avoid `<marker>` and use explicit arrowhead polygons. SVG node cannot reference/reuse SVG definitions; pass full SVG strings. No DOM/`SVGElement` required (string works).
2. **Custom fonts in SVG text:** ensure SVG `font-family` maps to registered pdfmake/PDFKit fonts; test non-ASCII symbols in map labels.
3. **Mixed-orientation page-break sequencing:** confirm no blank page between landscape map and portrait rest; header/footer dimensions adapt to landscape vs portrait (footer function gets `pageSize`).
4. **Oversized unbreakable content:** table row/card taller than usable page can fail/warn; test long log reasons/names; use `unbreakableOverflow` option or split long cells/blocks; verify `dontBreakRows` and repeated `headerRows` behavior.
5. **Vite bundling:** pdfmake client docs show `import pdfMake from "pdfmake/build/pdfmake"` + font VFS; verify production build and lazy chunking (pre-bundling/UMD interop) and font asset URLs under Vite; package engine requires Node >=20.19.0 (local v24.21.0 passes).
6. **Bundle size:** ~784 KB gzip default (pdfmake+Roboto VFS) before replacing fonts; lazy chunk is essential; if deployment size becomes critical, jsPDF is the documented fallback at the cost of custom layout work.
7. **PDF metadata/accessibility/tagging:** pdfmake supports document metadata but not full PDF/UA tagging; screen-reader/reading-order limitations remain as in Stage 18. Deterministic filenames/scene metadata remain to finalize.

**Still uncertain (not blocking library choice):** exact font weights/files and VFS mechanism (base64 vs URL), whether SVG text needs special font registration/alternative, exact `unbreakableOverflow` strategy for pathological long logs, final metadata/filenames, optional appendix choices, and PDF/UA accessibility expectations. These settle in Stages 20–23.

## 6. Supporting Links (official / registry)

- pdfmake docs 0.3: https://pdfmake.github.io/docs/0.3/ — page/orientation: https://pdfmake.github.io/docs/0.3/document-definition-object/page/ — SVGs: https://pdfmake.github.io/docs/0.3/document-definition-object/svgs/ — tables: https://pdfmake.github.io/docs/0.3/document-definition-object/tables/ — headers/footers: https://pdfmake.github.io/docs/0.3/document-definition-object/headers-footers/ — fonts: https://pdfmake.github.io/docs/0.3/fonts/ and standard-14 note: https://pdfmake.github.io/docs/0.3/fonts/standard-14-fonts/ — client-side: https://pdfmake.github.io/docs/0.3/getting-started/client-side/ — methods/download: https://pdfmake.github.io/docs/0.3/getting-started/client-side/methods/ — npm: https://www.npmjs.com/package/pdfmake/v/0.3.16
- jsPDF repo/docs: https://github.com/parallax/jsPDF — type definitions inspected: https://github.com/parallax/jsPDF/blob/master/types/index.d.ts — npm: https://www.npmjs.com/package/jspdf/v/4.2.1
- pdf-lib docs: https://pdf-lib.js.org/ — repo: https://github.com/Hopding/pdf-lib — npm: https://www.npmjs.com/package/pdf-lib/v/1.17.1 — fontkit: https://www.npmjs.com/package/@pdf-lib/fontkit/v/1.1.1
- Registry metadata endpoint (versions/publish times): https://registry.npmjs.org/pdfmake, https://registry.npmjs.org/jspdf, https://registry.npmjs.org/pdf-lib

---

# Stage 20 — Consolidated PDF Implementation Design (All Three Modes)

**Status:** Complete (Stage 20 only; consolidated implementation-ready design using Stages 1–19; no source changes, no installs, no tests run)
**Scope:** One final design for Simulate, Learn Map, and Story Mode using `pdfmake ^0.3.16`. All decisions below are final for implementation unless an implementation-time library bug forces a documented fallback.

## 1. Final Decisions at a Glance

| Decision | Final choice |
| --- | --- |
| PDF library | `pdfmake ^0.3.16` (single runtime dependency); no jsPDF, pdf-lib, fontkit, SVG saver, or screenshot library |
| Shared core | `src/pdf/` pure builders + pdfmake node factories; builders return plain pdfmake docDefinition objects |
| Export UI | One `Export PDF` button in the App header beside mode tabs; routes by `activeMode`; snapshot captured synchronously |
| Lazy loading | App dynamically imports `src/pdf/index.js` on click; `pdfRuntime.js` + `pdfmake` + local fonts are not in the initial bundle |
| Fonts | Local IBM Plex Sans (Regular/Bold) + JetBrains Mono (Regular/Bold) TTFs under `src/assets/fonts/`; loaded through pdfmake's same-origin **URL font protocol** via Vite `?url`, not base64 VFS and not Google Fonts/Roboto VFS |
| PDF font names | `IBMPlexSans` and `JetBrainsMono`; every SVG `<text>` has an explicit `font-family` equal to one of these names |
| State icons | Omit `StateIcon` artwork from PDFs; use state code/shortTag/name + resolved hex palette + text labels everywhere (accessible, no JSX port) |
| Page geometry | A4; margins `[36, 52, 36, 46]` pt; portrait for Simulate/Story; Learn Map page 1 landscape then portrait pages |
| Page numbering | pdfmake `footer(currentPage, pageCount, pageSize)` callback directly, e.g. `Page 2 of 7` |
| Pagination safety | `createPdf(dd, { unbreakableOverflow: 'allowBreak' })`; table `headerRows` + `dontBreakRows`; cards/sections `unbreakable: true` |
| Filenames | `CacheOS-Simulate-t{tick}.pdf`, `CacheOS-LearnMap.pdf`, `CacheOS-StoryMode-P1.pdf` |
| Download | `getBlob()` then temporary same-document `<a download>` + object URL; no backend or network storage |
| Branding source | `pdfMeta.js` mirrors verified App strings without refactoring App copy; `pdfTheme.js` mirrors `tokens.css` hex (guarded by parity tests) |
| Learn Map SVG | Full generated `<svg viewBox="0 0 980 520">` string; explicit arrowhead `<polygon>`s, no `<marker>`, no defs/hit layers/token/CSS vars/animations |
| Simulate log order | Oldest → newest (stored `sim.logs` order), explicitly labeled `Chronological order · oldest → newest` |
| Team photos | Omitted (`teamPhotos.js` ~139 KB base64 is not imported or embedded) |

## 2. Exact Files, Responsibilities, and Dependencies

**Modify**
- `package.json` + lockfile: add only `"pdfmake": "^0.3.16"` to `dependencies`.
- `src/App.jsx`: add export state/handler, render `ExportPdfButton` next to mode tabs (outside `role="tablist"`), lazy-import `src/pdf/index.js` only on click.

**Add — PDF modules**
| File | Responsibility |
| --- | --- |
| `src/pdf/pdfTheme.js` | Resolved hex `PDF_COLORS`, state palette lookup (`getStateVisual(state)` merges `STATE_VISUALS` code/shortTag/subtitle/emptyText with hex bg/border/ink), `PDF_FONTS`, `PDF_PAGE`, `PDF_MARGINS`, spacing/type sizes, shared table layout object. No React/DOM. |
| `src/pdf/pdfMeta.js` | `PDF_META` (course kicker, title, project title, group, topic, team, faculty, footer lines), `PDF_MODES` (code/label/modeTitle/static PDF description), `LIFECYCLE_STRIP` (5 states + outgoing event labels copied from App), filename constants. Pure JS. |
| `src/pdf/pdfLayout.js` | pdfmake node factories only: `createDocDefinition`, `makeRunningHeader`, `makeRunningFooter`, `coverBlock`, `sectionHeading`, `panel`, `chip`, `stateChip`, `lifecycleLegend`, `makeTable`, `richText`, `normalizePdfText`, `formatTick`, `formatEventList`. No mode-specific content and no pdfmake runtime import. |
| `src/pdf/pdfRuntime.js` | Browser-only runtime: imports `pdfmake/build/pdfmake` plus local font URLs (`?url`), configures fonts/URL policy, and exports `generatePdfBlob(docDefinition)`. Only this module touches `window` or pdfmake. |
| `src/pdf/buildSimulatePdf.js` | `buildSimulatePdf(snapshot)` → complete docDefinition; snapshot normalization; all Simulate sections/pagination per §4. |
| `src/pdf/buildLearnMapPdf.js` | `buildLearnMapPdf()` → complete docDefinition; exports `buildLearnMapSvg()` and `buildLearnMapLegendSvg()` and arrowhead/XML helpers for tests; content per §5. |
| `src/pdf/buildStoryPdf.js` | `buildStoryPdf()` → complete docDefinition; all 10 step cards/strips/overview per §6. |
| `src/pdf/index.js` | Pure dispatch `buildModeDocument(mode, payload)`, `getPdfFileName(mode, payload)`, and async `exportModePdf(mode, payload)` that builds, lazily loads runtime, gets Blob, and downloads. No top-level pdfmake import so tests can import builder/filename APIs in Node. |
| `src/components/ExportPdfButton.jsx` | Presentational semantic button using existing CSS variables; props `{ modeCode, modeLabel, busy, onExport }`. |

**Add — font assets and licenses**
- `src/assets/fonts/IBMPlexSans-Regular.ttf` (~207,768 B), `IBMPlexSans-Bold.ttf` (~207,396 B), `JetBrainsMono-Regular.ttf` (~270,224 B), `JetBrainsMono-Bold.ttf` (~274,096 B); SIL OFL 1.1 license text files alongside them (not bundled unless imported).
- Total TTF payload ~959 KB, served as hashed same-origin static assets only when pdfmake fetches them during export. Do not import `pdfmake/build/vfs_fonts.js` or use `build/vfs_fonts.js`.

**Add — focused tests**
- `tests/pdfTheme.test.js`, `tests/pdfLayout.test.js`, `tests/pdfSimulate.test.js`, `tests/pdfLearnMap.test.js`, `tests/pdfStory.test.js` (detailed in §9).

**No change:** `src/engine/*`, `src/data/*`, `src/components/stateVisuals.js`, `src/styles/tokens.css`, `src/components/LearnMapView.jsx`, `src/components/StoryModeView.jsx`, `src/components/StateIcon.jsx`, `src/index.css`, `index.html`, `src/data/teamPhotos.js`. No new CSS or icons file.

## 3. Shared pdfmake Document Contract and Helpers

### 3.1 `createDocDefinition({ mode, title, subject, keywords, content, pageOrientation = 'portrait' })`

Returns a plain pdfmake document definition:
```js
{
  pageSize: 'A4',
  pageOrientation,                    // Learn Map root = 'landscape'; others 'portrait'
  pageMargins: [36, 52, 36, 46],
  language: 'en-US',
  info: {
    title: `${PDF_META.title} — ${PDF_MODES[mode].modeTitle}`,
    author: PDF_META.group,
    subject,
    keywords,
    creator: PDF_META.title,
    // creationDate/modDate left to pdfmake; not used in visible content or tests
  },
  defaultStyle: { font: 'IBMPlexSans', fontSize: 10, color: PDF_COLORS.ink },
  styles,                             // named heading/body/label/mono styles from pdfTheme
  header: (currentPage, pageCount, pageSize) => makeRunningHeader(mode, pageSize),
  footer: (currentPage, pageCount, pageSize) => makeRunningFooter(mode, currentPage, pageCount, pageSize),
  content,
}
```
Builder-specific visible content never includes wall-clock timestamps; only logical tick/time fields from the simulation or static text. `info.creationDate` is pdfmake's automatic metadata only.

### 3.2 Running header and footer

- **Header (all pages):** margin `[36, 14, 36, 0]`; left stack: course kicker `Operating System (CSIT-502) · OS Innovative Practice Assignment` (7pt mono bold uppercase, secondary) over `CacheOS — Process Lifecycle Lab` (9.5pt bold ink); right stack (right-aligned): `{code} · {label}` (8.5pt mono bold ink) over `Group G3 · Team Cache` (7.5pt mono secondary); a 0.75pt `#7E96B4` rule beneath, width `pageSize.width - 72`. Fits inside the 52pt top margin for section/portrait and landscape widths.
- **Footer (all pages):** margin `[36, 0, 36, 14]`; 0.75pt rule; left stack: `CacheOS — Process State Transition Simulator` (7.5pt bold secondary) over `Operating System (CSIT-502) · Prof. Shruti Lashkari` (7pt secondary); right stack right-aligned: `Group G3 · Team Cache` over `Page {currentPage} of {pageCount}` (7.5pt mono bold ink). Page count comes directly from the callback; no two-pass or manual stamping.
- Both callbacks use the passed `pageSize.width`, so portrait/landscape pages align at the same 36pt side margins.

### 3.3 Shared content primitives

- `coverBlock(mode)`: mode title (`PDF_MODES[mode].modeTitle`, 18pt bold ink), static PDF description (9.5pt secondary), and a compact identity line `Team: Kushagra Singh Tomar · Bhagyesh Jain · Harshit Singhi · Aanchal Gupta · Faculty: Prof. Shruti Lashkari` (8pt). Header already carries course/title/group; footer carries project/faculty/page.
- `sectionHeading(id, text, subtitle?)`: mono uppercase kicker-style 8pt secondary + 13pt bold ink heading + optional 8.5pt secondary subtitle; optional `id` for stable structure.
- `panel(content, { fill, border, accent, padding })`: 1×1 table with crisp 0.75pt border, optional 3pt left accent line/cell, white/panel-alt fill. Blueprint corner ticks are intentionally omitted in PDFs (flow layout cannot position bottom ticks reliably); blueprint character comes from thin rules, mono labels, grid-free flat surfaces, and state accents.
- `chip(text, { bg, border, color, font = sans, bold, size })`: compact 1×1 table cell with fill/stroke/padding, used for state, status, event, queue, and token labels. All text remains real selectable PDF text.
- `stateChip(state, { showCode = true })`: state palette chip with text `{code} · {name}` (e.g. `S0 · New`); no icon. `getStateVisual(null)` returns `null`, so callers must guard (Story step 1).
- `lifecycleLegend({ counts })`: 5 cells in `ALL_STATES` order; each cell shows code/shortTag, state name, visual subtitle, and outgoing strip text from `LIFECYCLE_STRIP` (`admit`, `dispatch`, `timeout / I/O request / exit`, `I/O complete → Ready`, `None (final state)`); Simulate may pass per-state counts. The strip is mirrored in `pdfMeta.js` from App lines 39–45.
- `makeTable({ widths, header, rows, headerRows = 1, keepWithHeaderRows = 1, dontBreakRows = true })`: returns pdfmake table with `headerRows`, `keepWithHeaderRows`, `dontBreakRows`, shared thin-rule layout (header fill `#EDF2F8`, 0.75pt lines `#7E96B4` / `#CBD6E6`, cell padding 5–6pt, vertical alignment top, zebra-free). Every body row is an array of cell nodes/strings.
- **Text helpers:**
  - `normalizePdfText(value)`: `null`/`undefined` → `''`; converts non-strings via `String`; normalizes CRLF/CR → LF; strips C0 controls except `\n`/`\t`; replaces valid non-BMP code points (emoji etc., outside embedded fonts) with U+FFFD. Canonical required text (including `→ ✕ — · ✓ × … smart quotes`) is unchanged.
  - `richText(value, baseStyle)`: runs `normalizePdfText`; splits on `✕` (U+2715) and emits a pdfmake text array where every `✕` span has `font: 'JetBrainsMono'` and the other spans keep the base font. Used for any sans-styled string that can contain `✕` (notably Learn Map invalid titles).
  - Mono-styled fields (transition notation, blocking lines, badge text) already use `JetBrainsMono`, which contains `✕`.
  - `formatTick(tick)`: `t=${String(tick).padStart(2, '0')}` (values above 99 keep all digits).
  - `formatEventList(events, emptyText = 'None')`: `Array.isArray(events) && events.length ? events.join(', ') : emptyText`.
- **PDF font-family rule:** `PDF_FONTS = { sans: 'IBMPlexSans', mono: 'JetBrainsMono' }`. pdfmake's SVG renderer resolves SVG `font-family` case-insensitively against registered font names; every SVG `<text>` and SVG root explicitly names one of these two, and the `svg` node also receives `font: 'IBMPlexSans'`. No text may rely on pdfmake's default `Roboto` (not registered).

### 3.4 Font runtime decision (URL protocol, no VFS)

1. `pdfRuntime.js` imports the four TTF files with Vite `?url`, converts each to an absolute same-origin URL via `new URL(url, window.location.href).href`, and calls `pdfMake.setFonts({...})` with both families (`normal`, `bold`, and italics fields mapped to the regular/bold files because PDF typography uses no italics).
2. Each font entry is `{ url: absoluteUrl, cache: true }` (pdfmake 0.3.16 supports URL objects/caching). `setUrlAccessPolicy` restricts requests to `window.location.origin`; no CDN or third-party origin is allowed.
3. `pdfMake.setFonts` replaces the default Roboto registration; only these two families are registered. Do not call `addVirtualFileSystem`, do not import Roboto/default VFS, and do not run any VFS builder. This avoids a >1 MB base64 JS font chunk and avoids relying on Google Fonts at export time.
4. `generatePdfBlob(docDefinition)` calls `pdfMake.createPdf(docDefinition, { unbreakableOverflow: 'allowBreak' }).getBlob()` and returns the Blob. Font fetch/layout failures reject the promise and surface through the App error state.

### 3.5 Pagination, orientation, and oversized content

- `unbreakableOverflow: 'allowBreak'` is always passed to `createPdf`. Blocks/rows are kept whole when they fit; a block taller than a page is relaxed/split rather than failing generation. `'error'` is not used.
- Tables set `headerRows: 1`, `keepWithHeaderRows: 1`, `dontBreakRows: true`; headers repeat automatically on page breaks. Header rows themselves are one line and always fit.
- Story step cards, Learn Map state cards, Learn Map invalid cards, and Simulate per-process history blocks are wrapped as `{ unbreakable: true, stack: [...] }` so headings stay with their content. Oversized content is handled by `allowBreak`.
- Learn Map mixed orientation: docDefinition root `pageOrientation: 'landscape'`; page 1 is the map section. The next top-level node is `{ pageBreak: 'before', pageOrientation: 'portrait', stack: [...] }` containing all guide/transition/invalid content; subsequent page breaks within that stack remain portrait. Implementation smoke-test must confirm no blank page between the landscape map and portrait guide. Simulate/Story root remains portrait and never changes orientation.
- No forced page break after a final section; no blank trailing page.

## 4. Mode 1 — Simulate PDF Design (`buildSimulatePdf`)

### 4.1 Input snapshot contract

App captures synchronously at click (before any `await`):
```js
{ sim, chambers, selectedProcess }
// sim = { processes, readyOrder, selectedPid, nextPidNumber, tick, logs, lastFeedback }
// chambers = getProcessesByChamber(sim)   // Ready already in FIFO order
// selectedProcess = sim.processes.find(p => p.pid === sim.selectedPid) ?? null
```
`normalizeSimulateSnapshot(snapshot)` in the builder returns the same shape, deriving `chambers`/`selectedProcess` from `snapshot.sim` only if those fields were omitted (useful for tests); it never mutates `sim`. Because every simulator operation replaces state immutably, references captured at click are a valid point-in-time snapshot even if React state changes while the lazy chunk loads. No deep copy and no DOM scraping.

Data used: `processes[].{pid,name,state,stepCount,history}`; `history[].{step,from,event,to,timestamp}`; `readyOrder`; `selectedPid`; `nextPidNumber`; `tick`; `logs[].{id,tick,pid,processName,ok,from,event,to,reason,validNextEvents}`; `lastFeedback.{ok,pid,processName,currentState,event,reason,validNextEvents,tick}`; `getValidEvents(process.state)` for process summary only; `STATE_VISUALS`/theme; `ALL_STATES`; `LIFECYCLE_STRIP`.

### 4.2 Page/section flow (A4 portrait)

1. **Cover block:** `Simulate Mode — Simulation Snapshot`, static description, team/faculty identity line.
2. **Simulation Summary** (`id: simulate-summary`):
   - Metadata grid/lines: `Snapshot tick` `t=NN`; `Total processes` `sim.processes.length`; `Next PID` `P{nextPidNumber}`; `CPU` `CPU IDLE` or `EXECUTING {pid} · {name}` from `chambers.Running[0]`; `Selected process` `{pid} · {name}` from `selectedProcess` or `None`; `Ready queue` `Empty` or `sim.readyOrder` entries formatted `P4 (QUEUE #1 · HEAD) → P5 (QUEUE #2) → …` (use `chambers.Ready` order / `readyOrder`; never infer order from `sim.processes`).
   - State counts in `ALL_STATES` order as `stateChip` + count, counts from `chambers[state].length`.
3. **Lifecycle Legend:** shared `lifecycleLegend({ counts })`; also explicitly prints the Ready queue line if non-empty (already in summary, so a compact `Ready queue: …` caption is sufficient).
4. **Processes by State/Chamber** (`id: simulate-processes`): iterate `ALL_STATES`. For each state render a heading `{code} · {shortTag} · {stateName} — {subtitle} ({count})` colored with the state border/ink, then:
   - If the chamber is empty: render `STATE_VISUALS[state].emptyText` in 8.5pt secondary text.
   - Else a table with columns/widths `[32, 112, 30, 92, 125, '*']` (sums to 523.28pt): `PID` (mono bold), `Process name` (verbatim, wraps, no truncation), `Steps` (right-aligned count), `Selected / Queue` (`Selected`; `QUEUE #i` / `QUEUE #1 · HEAD` from `sim.readyOrder`; combined with ` · ` when both apply; `—` otherwise), `Valid next events` (`formatEventList(getValidEvents(proc.state), 'None (final state)')`, wraps), `Last transition` (last `history` entry as mono `{from ?? 'None'} → {event} → {to}`; `—` only if history empty). Duplicate names are distinguished by PID; all processes appear exactly once, grouped by state rather than creation order.
5. **Process Transition Histories** (`id: simulate-histories`): subtitle `Full accepted transitions per process, in creation order.`; if `sim.processes.length === 0`, render one explicit empty panel `No process histories — the simulation has no processes.` and do not force a new page. Otherwise start with `pageBreak: 'before'` and iterate `sim.processes` in stored creation order: each process block is `{ unbreakable: true, stack: [heading, table] }`, heading `{pid} · {name} — {state} · {stepCount} step(s)`, table columns `[28, 44, 96, 84, '*']`: `Step`, `Tick` (`t=NN`), `From` (`from ?? 'None'`; creation row shows `None`), `Event` (raw mono), `To`. No history row is dropped; blocked attempts do not appear here (they live only in logs).
6. **Event Log Trace** (`id: simulate-logs`): subtitle/section note `Chronological order · oldest → newest · {sim.logs.length} entries` — this explicit label is mandatory. If `sim.logs.length === 0`, render `No kernel events have been recorded yet.` and do not force a new page. Otherwise start with `pageBreak: 'before'`, table columns/widths `[34, 86, 148, '*']`, `headerRows: 1`, `dontBreakRows: true`:
   - `Tick`: `t=NN`.
   - `Process`: two-line stack, PID mono bold (`—` sentinel preserved) and processName (`None` sentinel preserved); duplicate names are safe because PID is on its own line.
   - `Result / Transition`: status chip `OK` (valid palette) or `BLOCKED` (error palette), then mono line: `ok ? "{from ?? 'None'} → {event} → {to}" : "{from ?? 'None'} ✕ {event}"`. Creation shows `None → create → New`; no-selection blocked shows `None ✕ admit`. `✕` is safe because this line is JetBrains Mono.
   - `Reason and valid next`: full stored `entry.reason` verbatim (wrapped, never line-clamped), followed by `Valid next: {formatEventList(entry.validNextEvents, 'None')}` in 7.5pt mono.
   - Rows are emitted in stored `sim.logs` order (oldest→newest); no row is filtered, sorted, or deduplicated. Long tables repeat the header on each page; an oversized reason row is relaxed/split by `unbreakableOverflow: 'allowBreak'` rather than throwing.
7. **Latest Kernel Feedback** (`id: simulate-feedback`): if `sim.lastFeedback` is null render panel `No kernel feedback yet for this snapshot.` Otherwise a feedback panel tinted with valid/error palette: status chip `ACCEPTED` / `BLOCKED`; `Tick` `t=NN`; `Process` `pid ? "{pid} · {processName}" : processName` (no-selection feedback has pid `null`, processName `No process selected`); `Event` raw (`demo` stays `demo`); `Current state` stateChip if non-null else `None`; `Reason` full verbatim; `Valid next events` `formatEventList(feedback.validNextEvents, 'None')`. Guided-demo synthetic `event: 'demo'` is only in feedback, never added to the log table.

### 4.3 Simulate edge and pagination rules

- **Empty initial simulation:** summary shows `t=00`, 0 processes, `CPU IDLE`, selected `None`, `Ready queue Empty`, state counts all 0; legend renders; processes section shows five chamber empty messages; histories/logs sections show their empty notices; feedback shows idle note. No forced breaks (stays compact, no blank pages).
- **No-selection attempts after reset:** processes section is empty, logs contains the stored entry with `pid:'—'`, `processName:'None'`, `from:null`, `to:null`; render sentinels and blocked line `None ✕ {event}`; feedback `processName: 'No process selected'`, current state `None`; never print literal `null`/`undefined`.
- **Guided demo fixture:** 6 processes, 16 logs, tick 16, `lastFeedback.event === 'demo'`, CPU `P3 · cpu-worker`, Ready queue `P4 (QUEUE #1 · HEAD) → P5 (QUEUE #2)`, selected `P4 · cache-sync`. Verify these values in tests without regenerating them.
- **Duplicate names:** table includes PID on every process card/row; no map keyed by name.
- **Max 28-char names / long reasons:** preserve full text, rely on wrapping; table widths keep PID and tick columns fixed.
- **Log volume:** no truncation/cap; all entries included, table splits across pages with repeated header. Optional `STATE_GUIDE`/`EVENT_PLAIN_LABELS` appendix is **omitted** to keep Simulate snapshot-scoped and avoid duplicating Learn Map content.

## 5. Mode 2 — Learn Map PDF Design (`buildLearnMapPdf`)

### 5.1 Input and imports

No runtime input; ignores selection/zoom/pan/animation/App/simulator. Static imports only: `EVENT_PLAIN_LABELS`, `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES` from `src/data/lifecycleGuideData.js`; `ALL_STATES` from `src/engine/processStateMachine.js`; `STATE_VISUALS` via `getStateVisual`; theme/meta/layout. `INVALID_JUMP_EXAMPLES[].transition` and `LEARN_MAP_EDGES[].transition` are precomputed data and are read verbatim; no engine calls at PDF time.

### 5.2 Page 1 — landscape map

Doc root landscape A4. Page 1 content:
1. `Learn Map — Process Lifecycle Blueprint` cover block; short static caption `Static representation of all 5 states, 7 valid transitions, and 2 blocked jump examples.` (no "click"/interactive instructions).
2. `{ svg: buildLearnMapSvg(), fit: [770, 360], alignment: 'center', font: 'IBMPlexSans' }` — uniform scale ~0.692 of the 980×520 viewBox; 11px SVG mono text ≈ 7.6pt, 12px ≈ 8.3pt, 16px state names ≈ 11.1pt.
3. `{ svg: buildLearnMapLegendSvg(), fit: [770, 27], alignment: 'center', font: 'IBMPlexSans' }` — compact legend key.

Total page-1 content height stays under the 497pt usable landscape height (title block + 360pt map + 27pt legend + spacing).

### 5.3 `buildLearnMapSvg()` exact contents/order

Return one complete SVG string, no reusable defs, using `PDF_COLORS`/state hex only:
- Root: `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="520" viewBox="0 0 980 520" font-family="IBMPlexSans">`; background `<rect x="0" y="0" width="980" height="520" fill="#F8FAFD"/>`; optional 0.75pt border inset rect `#7E96B4`. No grid CSS, no `<defs>`, no `<style>`, no `<marker>`, no `<foreignObject>`, no `<animate>`, no transparent hit paths, no token/selection member.
- **Spawn origin:** circle `cx=30, cy=208, r=8`, fill `#FFFFFF`, stroke `#1B3256`, stroke-width 2; text `SPAWN` at `x=30, y=236`, `text-anchor="middle"`, `font-family="JetBrainsMono"`, font-size 11, weight 700, fill `#33465F`.
- **Invalid/blocked arrows** in `INVALID_JUMP_EXAMPLES` order: `<path d={jump.d} fill="none" stroke="#B42318" stroke-width="2" stroke-dasharray="6 6"/>`; explicit error arrowhead `<polygon>` at the path end; cross badge `<g transform="translate(crossX, crossY)">` with rect `x=-44 y=-14 width=88 height=26 rx=2` fill `#FFFFFF` stroke `#B42318` stroke-width 1.5, and text at `(0,3)` `text-anchor="middle"` `font-family="JetBrainsMono"` font-size 12 weight 700 fill `#611510` reading `✕ BLOCKED` (mono font has the glyph). Exactly 2 blocked arrows/badges.
- **Valid arrows** in `LEARN_MAP_EDGES` order: `<path d={edge.d} fill="none" stroke="#1B3256" stroke-width="2"/>`; explicit `#1B3256` arrowhead polygon at path end; label badge group `translate(labelX, labelY)`: rect `x=-54 y=-13 width=108 height=24 rx=2` fill `#FFFFFF` stroke `#7E96B4` stroke-width 1; text at `(0,3)` centered, `font-family="JetBrainsMono"` font-size 12 weight 700 fill `#0F1E36`, text `edge.label` (`Create`, `Admit`, `Dispatch`, `Timeout`, `I/O Request`, `I/O Complete`, `Exit`). Exactly 7 valid arrows/badges; all default/unselected styling.
- **Five state nodes** in `LEARN_MAP_NODES` order (New, Ready, Running, Waiting/Blocked, Terminated): shadow rect `x+2,y+2,w,h,rx=4` fill `#CBD6E6`; body rect `x,y,w,h,rx=4` fill `#FFFFFF` stroke `visual.border` stroke-width 1.5; left accent rect `x,y,width=6,height=h,rx=2` fill `visual.border`; text `x+16,y+22` mono 11 bold fill `visual.ink` = `{node.code} · {visual.shortTag}`; state name text `x+16,y+46` sans 16 bold fill `#0F1E36` = `node.state`; analogy text `x+16,y+68` mono 12 weight 500 fill `#33465F` = `node.analogyShort`. All node coordinates/sizes and `analogyShort` come from data, not hardcoded copies. Escape all XML text content/attributes via `escapeXml`.
- **Arrowhead helper:** `buildArrowHeadPolygon(d, { length: 9, halfWidth: 4, fill })` parses only the canonical `M`, `L`, `Q` tokens. Tip = final point; direction for `L` = end − previous point, for `Q` = end − control point; normalize; base = tip − direction×length; polygon points = `tip`, `base ± perpendicular×halfWidth`. Returns a `<polygon points="..." fill="..."/>`; throws on unsupported path commands so a future geometry change fails tests/loudly rather than drawing wrong arrows. No `<marker>` anywhere.
- **Map legend SVG (`buildLearnMapLegendSvg`, viewBox `0 0 980 36`):** solid `#1B3256` sample line + arrowhead + `Valid transition`; dashed `#B42318` sample line + arrowhead + `Blocked jump`; spawn circle + `SPAWN origin`; five compact state chips `S0 · NEW` … `S4 · EXIT` using state bg/border/ink. All text uses `IBMPlexSans`/`JetBrainsMono` explicitly. This supplies the non-interactive key for arrow styles, blocked path, spawn origin, and state colors/codes.

### 5.4 Portrait pages (after page break + orientation change)

All content is in a portrait section with `pageBreak: 'before'`, `pageOrientation: 'portrait'`:
1. **State Guide** (`id: learn-state-guide`): heading `State Guide`, subtitle `All five states in lifecycle order.` For each `state` in `ALL_STATES`, look up `guide = STATE_GUIDE[state]`, `visual = getStateVisual(state)`; render one `{ unbreakable: true }` card in state accent order containing:
   - Header: stateChip (`S0 · NEW · New` style using code/shortTag/name) + `visual.subtitle` (e.g. `Admission Staging`).
   - `SIMPLE MEANING` → `guide.meaning` verbatim.
   - `REAL-LIFE ANALOGY` → `guide.analogy` verbatim.
   - `VALID NEXT EVENTS` → for each `ev` in `guide.validNextEvents`, `{ev} — {EVENT_PLAIN_LABELS[ev]}`; if empty, `None (final state)`. (Running shows all three lines.)
   - `COMMON MISTAKE` → `guide.commonMistake` verbatim, error-ink label on subtle error-tinted inset or with error left rule.
   Cards use full body text, wrap, and move whole to the next page when needed. No content from selection inspector is skipped.
2. **Valid Transitions** (`id: learn-transitions`): starts on a new portrait page (`pageBreak: 'before'`); heading `Valid Transitions`, subtitle `Seven valid kernel transitions, with the engine rule stored for each.` Table `headerRows: 1`, `dontBreakRows: true`, columns `[72, 140, 104, '*']`: `Label` (`edge.label` bold), `Event` (`edge.event` mono bold + newline `EVENT_PLAIN_LABELS[edge.event]`), `From → To` (`{edge.from ?? 'Spawn'} → {edge.to}` — null origin displays `Spawn`, never `null`), `Engine rule` (`edge.transition.reason` verbatim, full wrap). Iterate `LEARN_MAP_EDGES` in stored order (all 7 rows).
3. **Blocked Jump Examples** (`id: learn-blocked`): follows the transition table in flow (cards unbreakable; no forced page break so it can share the page when space allows, otherwise moves whole cards). Heading `Blocked Jump Examples`. For each `jump` in `INVALID_JUMP_EXAMPLES` order, an error-tinted card with left error accent:
   - Kicker `INVALID JUMP EXAMPLE`; title `richText(jump.title)` (the `✕` glyph is rendered by JetBrains Mono via rich text; e.g. `Blocked Jump: New ✕ Running`).
   - `Attempted jump: {jump.from} + {jump.event} → {jump.to}` — **always use `jump.to` (the blocked target), not `jump.transition.to` (which remains the unchanged source state).** For example `New + dispatch → Running` and `Waiting/Blocked + dispatch → Running`.
   - `jump.simpleReason` verbatim; `Engine rule: {jump.transition.reason}` verbatim.
   Both invalid examples are always included; no selection state.
4. No optional event-glossary appendix, no team photos, no animation/token/controls/zoom/pan/selection highlights. Event plain labels already appear in the transitions table and state guide.

## 6. Mode 3 — Story Mode PDF Design (`buildStoryPdf`)

### 6.1 Input and imports

No runtime input; ignores current `stepIndex`, autoplay, playback, and React state. Imports `STORY_STEPS` from `src/data/lifecycleGuideData.js`, `ALL_STATES` from engine, and `getStateVisual`/theme/meta/layout. Treat `STORY_STEPS` as read-only; iterate in array order (0→9); never sort/group/re-validate. Do not import private `STORY_SCRIPT`. `EVENT_PLAIN_LABELS` and engine transition reasons are **not** added to Story cards (UI parity).

### 6.2 Page 1 — overview and legend

1. Cover block: `Story Mode — Guided Walkthrough: Process P1`, kicker `GUIDED WALKTHROUGH · PROCESS P1`, static description, team/faculty line.
2. **10-Step Timeline** (`id: story-timeline`): table with header `Step`, `Event`, `Title`, `State`, widths `[38, 82, '*', 112]`, one row per `STORY_STEPS` entry in order, `headerRows: 1`, `dontBreakRows: true`:
   - Step: `String(stepNumber).padStart(2, '0')` (01–10)
   - Event: `step.event ?? 'meet'` (raw mono; spaces preserved in `I/O request`, `I/O complete`)
   - Title: `step.title` verbatim (steps 4/7/9 each show `Dispatched / Running`, distinguished by step number)
   - State: state name/state chip for non-null; `Not Created Yet` for step 1
3. **Lifecycle Legend** (`id: story-legend`): shared 5-state legend in `ALL_STATES` order plus a token key line explaining `P1 · worker` / `ACTIVE` (active state), `—` (inactive chamber), and `Awaiting create…` (pre-creation, step 1).

### 6.3 Step cards (all 10, exact order)

Start the cards on a new page: section heading `Step-by-Step Walkthrough` with `pageBreak: 'before'`; then one card per `step` in `STORY_STEPS` order, each `{ unbreakable: true, stack: [...] }` with `id: 'story-step-' + step.stepNumber` (stable; duplicate titles are never used as keys). Every card contains:

1. **Header:** `Step {stepNumber} / 10 · {step.title}` (10.5pt bold ink) with right-aligned event chip `{step.event ?? 'meet'}` in mono. Add a compact mono transition line: `formatStepTransition(step)`:
   - `event == null` (step 1): `Pre-creation — not yet a process`
   - `prevState == null` and event present (step 2): `Create → {step.state}` → `Create → New`
   - otherwise: `{step.prevState} → {step.event} → {step.state}` (e.g. `New → admit → Ready`, `Running → I/O request → Waiting/Blocked`). Never prints literal `null`.
2. **Five-state strip:** one 5-column table in `ALL_STATES` order with narrow padding, each cell a compact chamber:
   - Every cell shows state code/shortTag (e.g. `S0 NEW`) and state name (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`); `Waiting/Blocked` may wrap.
   - Active cell (only when `step.state !== null`): fill `state.bg`, cell border color `state.border`, text ink `state.ink`; contains the token block `P1 · worker` (bold) and `ACTIVE` (mono 6.5–7pt). Exact P1 positions: step 2 New, 3 Ready, 4 Running, 5 Waiting/Blocked, 6 Ready, 7 Running, 8 Ready, 9 Running, 10 Terminated.
   - Inactive cells: fill `#F8FAFD`, subtle border, code/name in primary/secondary, placeholder `—` centered at the bottom.
   - **Step 1 (`state === null`):** guard `visual = step.state ? getStateVisual(step.state) : null`; no cell uses active state fill/border; New cell shows `Awaiting create…` instead of `P1 · worker`; the other four cells show `—`. Never index `STATE_VISUALS[null]`.
3. **Explanation block** (white/panel-alt panel with left accent = state border or `#1B3256` for step 1):
   - `CURRENT STATE:` label + chip: stateChip (state palette) for steps 2–10, or neutral chip `Not Created Yet` (no state color) for step 1.
   - Narrative `step.sentence` verbatim, prominent 10pt body, full wrap.
   - `TECHNICAL TERM` label + `step.technicalTerm` verbatim.
   - `VALID NEXT EVENTS` label + `formatEventList(step.validNextEvents, 'None (Terminated)')` — raw internal event names joined by `, `; empty list renders exactly `None (Terminated)`. Step 1 renders `create`; step 5 `I/O complete`; Terminated step 10 renders `None (Terminated)`.
   - Step 5 retains title `I/O Request / Waiting` while canonical state reads `Waiting/Blocked`; both appear as given.
   - All 10 sentence/technicalTerm values come directly from `STORY_STEPS`; no duplicated narrative text in builder code, no truncation. No optional event glossary or duplicate quick-reference appendix (page-1 timeline is the quick reference).

## 7. Export UI, Lazy Loading, Download, and Error Handling

### 7.1 App integration (exact)

- Add state near existing App state: `const [isExporting, setIsExporting] = useState(false);` and `const [exportError, setExportError] = useState(null);`.
- Handler near `handleReset`:
  ```js
  async function handleExportPdf() {
    if (isExporting) return;
    const mode = activeMode;                                  // fixed at click
    const snapshot = { sim, chambers, selectedProcess };        // synchronous snapshot
    setExportError(null);
    setIsExporting(true);
    try {
      const { exportModePdf } = await import('../pdf/index.js');
      await exportModePdf(mode, snapshot);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportError('Could not generate the PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }
  ```
  Learn/Story ignore the snapshot argument; Simulate uses it. Changing mode while busy does not change the captured `mode` or snapshot.
- Render `ExportPdfButton` in the header beside the mode tabs, **outside** the `<nav role="tablist">` (place nav + button/error in a right-side flex action cluster so tab semantics are preserved). Pass the active mode's `{ code, label }` from `MODE_TABS`, `busy={isExporting}`, `onExport={handleExportPdf}`. Render `exportError` below the button as `<p role="alert">…</p>` in error ink/bg tokens; clear on the next click. Button is available in all three modes.

### 7.2 `ExportPdfButton`

- Semantic `<button type="button" disabled={busy} aria-busy={busy ? 'true' : undefined} aria-label={busy ? 'Preparing PDF' : 'Export ' + modeLabel + ' to PDF'} onClick={onExport}>`.
- Visible content: `Export PDF` + monospace mode code (`M1`/`M2`/`M3`) normally; `Preparing PDF…` while busy. Styling matches existing bordered action buttons: `min-h-[36px]`, border `var(--border-ink)`, background `var(--surface-card)` (hover-agnostic), text `var(--ink-primary)`, `borderRadius: var(--radius-card)`, `boxShadow: var(--shadow-offset-sm)`, mono/small labels, cursor pointer/busy wait; visible `:focus-visible` ring already global. Disabled only while generating.

### 7.3 Dispatch, filenames, download

- `buildModeDocument(mode, payload)`:
  - `'simulate'` → `buildSimulatePdf(payload)`
  - `'learn'` → `buildLearnMapPdf()` (payload ignored)
  - `'story'` → `buildStoryPdf()` (payload ignored)
  - any other mode → `throw new Error('Unknown PDF mode: ' + mode)`.
- `getPdfFileName(mode, payload)`:
  - Simulate: ``CacheOS-Simulate-t${payload?.sim?.tick ?? 0}.pdf`` (raw integer tick, no spaces; e.g. `CacheOS-Simulate-t16.pdf`)
  - Learn: `CacheOS-LearnMap.pdf`
  - Story: `CacheOS-StoryMode-P1.pdf`
  - Unknown mode throws the same error.
- `exportModePdf(mode, payload)` flow:
  1. `const docDefinition = buildModeDocument(mode, payload);` (pure; can run before loading pdfmake)
  2. `const filename = getPdfFileName(mode, payload);`
  3. `const { generatePdfBlob } = await import('./pdfRuntime.js');` (loads pdfmake + font URL module only here)
  4. `const blob = await generatePdfBlob(docDefinition);`
  5. `downloadBlob(blob, filename)`: create object URL, hidden `<a download={filename}>`, append to `document.body`, click, remove anchor, revoke URL on next tick. No `window.open`, popup, server upload, or storage.
- App dynamically imports `src/pdf/index.js` only inside `handleExportPdf`, so the initial bundle gains no pdfmake/builder code (aside from the tiny button); `pdfRuntime.js` + pdfmake + font bytes load on first export. Font URLs are cached (`cache: true`) for subsequent exports.
- Error sources (dynamic import/chunk load, font fetch, pdfmake layout, download) all reject/throw into the App catch; button busy resets in `finally`; retry is clicking again. No partial/empty file is downloaded because Blob generation precedes download.

## 8. Exact Source Fields, Transformations, and Safeguards

### 8.1 Source-to-PDF mapping (must remain true in implementation)

| Source | Fields | PDF transformation rule |
| --- | --- | --- |
| App snapshot | `sim`, `chambers`, `selectedProcess` | Captured synchronously; builders never read React/DOM or re-run simulator. `sim` immutable data is not mutated. |
| `sim.processes` / `history` | `pid,name,state,stepCount,history[{step,from,event,to,timestamp}]` | Name/PID/state/values verbatim; creation `from:null` → `None`; one row per stored history entry, original order; no blocked attempts added to history. |
| `sim.logs` | `tick,pid,processName,ok,from,event,to,reason,validNextEvents` | Stored order oldest→newest, all entries; reason verbatim full; `ok` → `OK`, `!ok` → `BLOCKED`; sentinels `'—'`/`'None'` preserved; null `from`/`to` displayed as `None`; `lastFeedback.event:'demo'` remains `demo`. |
| `sim.lastFeedback` | `{ok,pid,processName,currentState,event,reason,validNextEvents,tick}` | Verbatim; null block explicit idle notice; pid null/currentState null rendered safely; no log addition. |
| `sim.readyOrder` / `chambers` | ready PIDs/grouped processes | FIFO order preserved; head labeled `QUEUE #1 · HEAD`; Ready table order from chambers, other chambers in creation order. CPU from `chambers.Running[0]`. |
| `STATE_VISUALS` + engine | `ALL_STATES`, `code`, `shortTag`, `subtitle`, `emptyText`, `getValidEvents` | State order from `ALL_STATES`; labels from visuals; hex from `PDF_COLORS`; valid-next for process summary computed with pure `getValidEvents(proc.state)`, same as UI. |
| `STATE_GUIDE` + `LEARN_MAP_*` + `INVALID_JUMP_EXAMPLES` + `EVENT_PLAIN_LABELS` | all canonical fields | Iterate stored arrays/keys; `guide.meaning/analogy/commonMistake/validNextEvents`, `node.*`, `edge.transition.reason`, `jump.simpleReason`, `jump.transition.reason`, `EVENT_PLAIN_LABELS[event]` verbatim. `edge.from:null` displays `Spawn`; `jump.to` is the blocked target; `jump.transition.to` is never used as destination. |
| `STORY_STEPS` + `ALL_STATES` | all 9 step fields; state visuals | Exact array order 0→9; `sentence`/`technicalTerm`/`title` verbatim; event label `event ?? 'meet'`; valid-next raw joined or `None (Terminated)`; step 1 guarded; positions from `step.state`; no `STORY_SCRIPT`, no engine re-validation, no `null` in visible text. |
| Branding | App/index.html verified strings | Mirrored in `pdfMeta.js`, including `OS Innovative Practice Assignment`; tests pin exact strings. Team photos never imported. |

### 8.2 Font/glyph, SVG, and page-break safeguards

- **Embedding:** all visible text uses embedded local TTFs (`IBMPlexSans`/`JetBrainsMono`), no base-14 fallback, no Roboto registration, no Google Fonts dependency at generation time. CMAP checks on the selected files confirmed Plex has `→ — · ✓ × – … “ ” ‘ ’` but **not** `✕` U+2715; Mono has `✕` and all the others. Therefore every `✕` must be mono-font either by field font (badges/transition lines) or `richText` splitting; tests assert no sans span contains `✕`. Both fonts contain U+FFFD and ASCII/Latin punctuation.
- **Arbitrary user text:** `normalizePdfText` normalizes line endings/control characters and replaces non-BMP characters (emoji etc.) with U+FFFD because no emoji/CJK fallback font is bundled; standard names and engine reasons remain verbatim. No silent truncation of text.
- **SVG compatibility:** generated string only; no `<defs>`, `<marker>`, `<use>`, `<style>`, `foreignObject`, CSS variables, external hrefs, filters, or animations. Explicit presentation attributes, text-anchor, rx, Q curves, dashed strokes, and polygons only. All text explicitly font-family-mapped; XML-escaped; root SVG and node specify Plex fallback. No DOM/SVGElement capture. Smoke-test rounded label rects, dashes, Q curves, centered labels, and `✕` in Mono during implementation.
- **Oversized content:** `unbreakableOverflow: 'allowBreak'` explicitly passed; `dontBreakRows`+`headerRows` on tables; `unbreakable:true` on cards/process history blocks; no fixed-height text boxes or clipping; no line clamps. Test a synthetic long Reason (e.g. 5,000+ chars) and many logs; `allowBreak` must let rows split rather than generate an error. Header rows remain one line.
- **Mixed orientation:** Learn Map root landscape + portrait node `pageBreak:'before'`; Simulate/Story never set per-node orientation. Smoke-check no blank page and correct header/footer width per page. `footer` uses pdfmake's `pageCount` directly; no blank trailing page.
- **Page furniture:** header/footer/section/table style values all come from `pdfTheme.js`/`pdfMeta.js`, not literal hex scattered in builders. `PDF_COLORS` mirrors tokens; `pdfTheme.test.js` parses `tokens.css` and asserts relevant hex parity to catch drift.
- **Determinism:** file content is deterministic for a given snapshot/static data (only pdfmake's automatic PDF metadata timestamp varies); filenames deterministic; tests don't rely on wall-clock text.

## 9. Focused Test Plan (implementation phase; no tests run now)

All new tests run under existing Vitest (`npm test`) in Node without DOM, importing builders/helpers only. Use a small recursive helper to collect text/inline strings and node ids from docDefinitions. Fixtures come from engine functions (`createInitialSimulation`, `createGuidedDemo`, `spawnProcess`, `triggerSimulationEvent`, `getProcessesByChamber`) and static data; no mocks of engine/data.

| Test file | Focused assertions |
| --- | --- |
| `tests/pdfTheme.test.js` | Parse `src/styles/tokens.css` and assert `PDF_COLORS` surface/ink/border/state/feedback hex parity; state visuals lookup resolves all 5 states and `getStateVisual(null) === null`; `PDF_FONTS` keys match exact SVG font-family rule; `pdfMeta` exact branding strings (including `OS Innovative Practice Assignment`), team/faculty, lifecycle strip, mode codes/titles; `getPdfFileName` for simulate tick 0/16/123, learn, story, unknown; `normalizePdfText` CRLF/control/non-BMP behavior; `richText('New ✕ Running')` emits `✕` only in a mono span and preserves surrounding text; `formatTick`; filename/fixture map. |
| `tests/pdfLayout.test.js` | `createDocDefinition` A4/margins/orientation/info/language/styles; header callback includes course kicker, title, group, mode, rule with passed landscape/portrait width; footer callback called with `(2, 7, pageSize)` contains `Page 2 of 7`, project/group/course/faculty; table helper sets `headerRows`, `dontBreakRows`, `keepWithHeaderRows`; `panel`/`chip`/`stateChip`/`lifecycleLegend` contain expected labels and all 5 states in order; no state icon path data required. |
| `tests/pdfSimulate.test.js` | **Empty:** initial snapshot summary `t=00`, 0 processes, CPU IDLE, selected None, queue Empty, all 5 chamber empty texts, history/log empty notices, feedback idle, no `null`/`undefined` in collected text. **Single create:** P1 table, creation-only history `None → create → New`, log creation, valid-next `admit`. **Guided demo:** all 6 processes, 16 logs, tick `t=16`, CPU P3/`cpu-worker`, Ready FIFO P4 head then P5, selected P4, P4 token selected flag, every stored log reason/valid-next present, `demo` feedback present and no demo log. **No selection:** reset + trigger event gives blocked log with `—`/`None` and line `None ✕ admit`, feedback current state None; assertions no literal `null`. **Blocked CPU/FIFO:** log has BLOCKED status, full stored reason, valid-next chips. **Edge:** duplicate names keep distinct PIDs; 28-char name intact; synthetic 300+ logs retain all rows and chronological order (first/last index in collected text); synthetic 6,000-char reason stored verbatim; section node ids/pageBreak flags expected; doc options tested via exported runtime option constant or `index.js` config; all final feedback fields. |
| `tests/pdfLearnMap.test.js` | `buildLearnMapSvg()`: contains 5 state nodes (names/codes/analogies at data x/y), spawn circle/label, 7 valid `d` paths/labels, 2 invalid `d` paths, 9 arrowhead polygons, exactly 2 `✕ BLOCKED` texts in mono, no `<marker`/`<defs`/`<animate`/`<script`/`foreignObject`/`var(--`/`transparent`; every `<text>` has explicit `font-family="IBMPlexSans"` or `"JetBrainsMono"`; `✕` only inside Mono text/rich text. Legend SVG contains valid/blocked/spawn/5 states. Arrowhead helper produces a triangle for every canonical path and throws on unsupported command. **Document:** root landscape; map node `svg`/`fit`; portrait node has `pageBreak: 'before'` and `pageOrientation:'portrait'`; all 5 guide cards have exact `meaning`/`analogy`/`commonMistake`/valid-next with plain labels and Terminated `None (final state)`; transition table has all 7 labels/events/from-to/reasons with `edge-create` origin `Spawn`; invalid cards have both titles (rich text), attempted target uses `jump.to` (New→Running, Waiting/Blocked→Running) not `transition.to`, both reasons verbatim; no selection/animation copy. |
| `tests/pdfStory.test.js` | Timeline contains steps `01`–`10` in exact order with event labels `meet, create, admit, dispatch, I/O request, I/O complete, dispatch, timeout, dispatch, exit`, step 1 state `Not Created Yet`; legend has all 5 states + token key. For each `STORY_STEPS` item: retrieve card by `id='story-step-N'`; assert `Step N / 10`, title, event fallback/label, transition line, verbatim `sentence`, verbatim `technicalTerm`, `CURRENT STATE`, raw valid-next list or `None (Terminated)`, and correct strip: 5 chambers in `ALL_STATES` order; steps 2–10 have exactly one active-colored chamber matching `step.state` containing `P1 · worker`/`ACTIVE`; step 1 has no active fill and contains `Not Created Yet`, `Awaiting create…`, `meet`, and no token text in its card. Steps 4/7/9 all present with distinct step numbers; step 5 shows both `I/O Request / Waiting` and `Waiting/Blocked`; step 10 has `None (Terminated)`; no literal `null`/`undefined` in any card/timeline/legend. Stored `STORY_STEPS` order/fields not mutated. |

In addition to unit tests, implementation must run the required `npm run lint`, `npm test`, and `npm run build`, then manually open PDFs in a browser for: empty Simulate, Guided Demo Simulate, long synthetic log/reason Simulate, Learn Map (map/legend/guides/transitions/invalid), and Story (all 10 cards), checking vector/searchable text, fonts/`✕`, page numbers/header/footer alignment, mixed orientation/no blank page, no clipping/truncation, and download filename. No source/test/dependency changes are made in Stage 20; Stage 21 is the final implementation roadmap.

---

# Stage 21 — Final Implementation Roadmap

**Status:** Complete (planning only; no source edits, dependency installs, tests, or Git operations performed)
**Basis:** All Stage 20 decisions are final and are treated as binding. This stage sequences the work, names exact files/assets, and defines completion gates. Implementation starts only after explicit user approval.

## 1. Implementation Stages (Exact Order)

| Order | Stage | Scope | Primary files |
| ---: | --- | --- | --- |
| 1 | I1 | Add `pdfmake` and local font assets | `package.json`, `package-lock.json`, `src/assets/fonts/*` |
| 2 | I2 | Shared theme, metadata, state palette, runtime options | `src/pdf/pdfTheme.js`, `src/pdf/pdfMeta.js`, `tests/pdfTheme.test.js` |
| 3 | I3 | Shared pdfmake node/layout/text helpers | `src/pdf/pdfLayout.js`, `tests/pdfLayout.test.js`, extend `tests/pdfTheme.test.js` |
| 4 | I4 | Simulate builder part A: snapshot, cover, summary, legend, process tables, histories | `src/pdf/buildSimulatePdf.js`, `tests/pdfSimulate.test.js` |
| 5 | I5 | Simulate builder part B: event log, latest feedback, stress/pagination tests | `src/pdf/buildSimulatePdf.js`, `tests/pdfSimulate.test.js` |
| 6 | I6 | Learn Map SVG helpers and full vector map/legend | `src/pdf/buildLearnMapPdf.js`, `tests/pdfLearnMap.test.js` |
| 7 | I7 | Learn Map document builder and portrait sections | `src/pdf/buildLearnMapPdf.js`, `tests/pdfLearnMap.test.js` |
| 8 | I8 | Story Mode builder: overview, timeline, legend, all 10 step cards | `src/pdf/buildStoryPdf.js`, `tests/pdfStory.test.js` |
| 9 | I9 | pdfmake runtime, dispatch, filenames, Blob download | `src/pdf/pdfRuntime.js`, `src/pdf/index.js`, extend `tests/pdfTheme.test.js` |
| 10 | I10 | Global `Export PDF` button and App integration | `src/components/ExportPdfButton.jsx`, `src/App.jsx` |
| 11 | I11 | Final automated + manual verification and acceptance pass | Defect fixes only within files listed above |

**No-change boundary for all stages:** `src/engine/*`, `src/data/*`, `src/components/stateVisuals.js`, `src/components/LearnMapView.jsx`, `src/components/StoryModeView.jsx`, `src/components/StateIcon.jsx`, `src/styles/tokens.css`, `src/index.css`, `index.html`, `src/data/teamPhotos.js`. No new CSS file, no new DOM/UI test stack, no second PDF library.

## 2. Stage Details

### I1 — Dependency and font assets

- **Scope:** Install the single approved PDF dependency and place the four local TTF files plus licenses. No application code changes.
- **Files:**
  - Modify `package.json`: add runtime dependency `"pdfmake": "^0.3.16"` only (lockfile must resolve `0.3.16`). No jsPDF, pdf-lib, fontkit, SVG/image savers, or HTML-to-canvas libraries.
  - Modify `package-lock.json`: generated by the install; commit it.
  - Create `src/assets/fonts/IBMPlexSans-Regular.ttf`, `src/assets/fonts/IBMPlexSans-Bold.ttf`, `src/assets/fonts/JetBrainsMono-Regular.ttf`, `src/assets/fonts/JetBrainsMono-Bold.ttf` (official IBM Plex Sans / JetBrains Mono releases, SIL OFL 1.1).
  - Create license files alongside fonts: `src/assets/fonts/OFL-IBMPlexSans.txt`, `src/assets/fonts/OFL-JetBrainsMono.txt`.
- **Expected output:** `node_modules/pdfmake` at 0.3.16; four TTFs (~959 KB total) and license texts present; nothing imports pdfmake yet.
- **Completion criteria:** `package.json` has only the one added PDF dependency; font files exist at the exact paths and are valid non-empty TTFs; license files present; `npm run lint`, `npm test`, `npm run build` pass with the existing test suite; no bundle change yet.

### I2 — PDF theme and metadata

- **Scope:** Create the pure-JS palette/metadata foundation and initial tests.
- **Files:**
  - Create `src/pdf/pdfTheme.js`: `PDF_COLORS` resolved hex mirror of `src/styles/tokens.css` (surfaces, ink/borders, five state bg/border/ink palettes, feedback valid/error, CPU live, rule colors), `getStateVisual(state)` merging `STATE_VISUALS` presentation (`code`, `shortTag`, `subtitle`, `emptyText`) with hex palette and returning `null` for `null`/unknown, `PDF_FONTS = { sans: 'IBMPlexSans', mono: 'JetBrainsMono' }`, `PDF_PAGE`, `PDF_MARGINS = [36, 52, 36, 46]`, spacing/type sizes, shared table layout object, and `PDF_CREATE_OPTIONS = Object.freeze({ unbreakableOverflow: 'allowBreak' })` (shared constant for runtime/tests). No React/DOM/pdfmake imports.
  - Create `src/pdf/pdfMeta.js`: `PDF_META` (course kicker with `OS Innovative Practice Assignment`, title, project title, group, topic, team list, faculty, footer lines), `PDF_MODES` (codes/labels/mode titles/static PDF descriptions), `LIFECYCLE_STRIP` (5 states + outgoing strip labels mirrored from App lines 39–45), deterministic filename constants/templates. Pure JS.
  - Create `tests/pdfTheme.test.js`: parse `src/styles/tokens.css` and assert hex parity for all mirrored surface/ink/border/state/feedback tokens; assert `getStateVisual` resolves all five states and returns `null` for `null`; assert `PDF_FONTS` names; assert exact branding strings (`OS Innovative Practice Assignment`), team/faculty, mode codes/titles, lifecycle strip, `PDF_CREATE_OPTIONS`; assert no `teamPhotos` import/reference.
- **Expected output:** Two pure modules and passing theme/meta tests.
- **Completion criteria:** Tests in `tests/pdfTheme.test.js` pass; modules have zero React/DOM/pdfmake runtime imports; `npm run lint` and `npm test` pass; no builder/UI files changed.

### I3 — Shared PDF layout primitives

- **Scope:** Implement the pdfmake node factories and text/format helpers shared by all builders.
- **Files:**
  - Create `src/pdf/pdfLayout.js`: `createDocDefinition({ mode, title, subject, keywords, content, pageOrientation = 'portrait' })` (A4, margins `[36,52,36,46]`, `language: 'en-US'`, `info`, `defaultStyle`, named styles, header/footer callbacks); `makeRunningHeader(mode, pageSize)` and `makeRunningFooter(mode, currentPage, pageCount, pageSize)` using `pageSize.width` (exact header/footer content, margins, rules, `Page X of Y`); `coverBlock`, `sectionHeading`, `panel` (1×1 bordered table, optional left accent; no corner ticks), `chip`, `stateChip(state, { showCode = true })` (guards `null`), `lifecycleLegend({ counts })` (five states in `ALL_STATES` order + strip labels, optional counts), `makeTable({ widths, header, rows, headerRows = 1, keepWithHeaderRows = 1, dontBreakRows = true })`, `richText(value, baseStyle)` (splits `✕` into `JetBrainsMono` spans only), `normalizePdfText` (null/undefined→`''`, non-strings→`String`, CRLF/CR→LF, strip C0 controls except `\n`/`\t`, non-BMP → U+FFFD, canonical `→ ✕ — · ✓ × … smart quotes` unchanged), `formatTick` (`t=NN`, padStart 2, keep 100+ digits), `formatEventList(events, emptyText = 'None')`.
  - Create `tests/pdfLayout.test.js`: docDefinition A4/margins/orientation/info/language/styles; header callbacks include course kicker, title, group, mode and rule width for both portrait and landscape `pageSize`; footer with `(2, 7, pageSize)` includes `Page 2 of 7`, project/group/course/faculty; table helper sets `headerRows`/`keepWithHeaderRows`/`dontBreakRows`; `panel`/`chip`/`stateChip`/`lifecycleLegend` labels/order/colors; no mode-specific content.
  - Extend `tests/pdfTheme.test.js`: `normalizePdfText` edge inputs (CRLF, control chars, emoji/non-BMP, canonical glyphs preserved); `richText('New ✕ Running')` emits `✕` only in a `JetBrainsMono` span and preserves surrounding text; `formatTick(0/2/100)`; `formatEventList` empty/non-empty.
- **Expected output:** Reusable layout module + passing layout/text tests.
- **Completion criteria:** `pdfLayout.js` imports only pure theme/meta/state visuals/engine constants, never React/DOM/pdfmake runtime; all new tests pass; `npm run lint` and `npm test` pass.

### I4 — Simulate builder part A (snapshot, cover, summary, legend, processes, histories)

- **Scope:** Start `buildSimulatePdf(snapshot)` covering snapshot normalization and sections 1–5 of the Simulate design. Sections 6–7 are added in I5; builder is not wired to UI yet.
- **Files:**
  - Create `src/pdf/buildSimulatePdf.js`: `normalizeSimulateSnapshot(snapshot)` (derive `chambers` via `getProcessesByChamber(sim)` and `selectedProcess` from `sim` only if omitted; never mutate `sim`); build `createDocDefinition` with mode `simulate`, portrait; cover (`Simulate Mode — Simulation Snapshot`, static description, identity line); **Simulation Summary** (`id: 'simulate-summary'`: Snapshot tick, Total processes, Next PID, CPU from `chambers.Running[0]`, Selected process, Ready queue in FIFO order using `chambers.Ready`/`sim.readyOrder`, state counts in `ALL_STATES` order); **Lifecycle Legend** with counts and Ready queue caption; **Processes by State/Chamber** (`id: 'simulate-processes'`: all 5 states in `ALL_STATES` order, state-colored heading, empty-chamber `STATE_VISUALS[state].emptyText`, otherwise table columns `[32,112,30,92,125,'*']` with PID, verbatim wrapping name, right-aligned Steps, Selected/Queue flags with `QUEUE #1 · HEAD`, valid-next via `formatEventList(getValidEvents(proc.state), 'None (final state)')`, last transition `{from ?? 'None'} → {event} → {to}` or `—`); **Process Transition Histories** (`id: 'simulate-histories'`: subtitle, empty panel `No process histories — the simulation has no processes.` with no forced break when empty, else `pageBreak: 'before'` and unbreakable process blocks in creation order with heading and table `[28,44,96,84,'*']` Step / Tick / From (`None` for create) / Event / To).
  - Create `tests/pdfSimulate.test.js` (part A): empty snapshot summary/empty texts/no `null`/`undefined`; single created process; guided demo fixture values (6 processes, tick 16, CPU P3 `cpu-worker`, Ready FIFO P4 head then P5, selected P4, per-state grouping); duplicate names distinguished by PID; 28-char name intact; histories preserve every accepted transition and creation `None → create → New`; no blocked attempts in histories; node ids/pageBreak flags.
- **Expected output:** Partial Simulate builder returning a valid docDefinition through histories, with passing part-A tests.
- **Completion criteria:** Modules pure (no React/DOM/pdfmake runtime); tests pass; `npm run lint`, `npm test`, `npm run build` pass; no engine/data changes.

### I5 — Simulate builder part B (event log, latest feedback, stress/pagination)

- **Scope:** Complete the Simulate builder with sections 6–7 and all remaining edge-case tests.
- **Files:**
  - Modify `src/pdf/buildSimulatePdf.js`: add **Event Log Trace** (`id: 'simulate-logs'`: mandatory label `Chronological order · oldest → newest · {n} entries`; empty notice with no forced break when `logs` empty; else `pageBreak: 'before'`; table `[34,86,148,'*']` with `headerRows: 1`, `dontBreakRows: true`; Tick `t=NN`; Process two-line PID mono bold + name preserving `—`/`None` sentinels; Result/Transition `OK`/`BLOCKED` chip + mono line `{from ?? 'None'} → {event} → {to}` or `{from ?? 'None'} ✕ {event}`; full stored `reason` verbatim; `Valid next: {formatEventList(entry.validNextEvents, 'None')}`; stored order, all entries, no filter/sort/dedupe; oversized rows allowed to split via global `unbreakableOverflow`) and **Latest Kernel Feedback** (`id: 'simulate-feedback'`: null idle panel `No kernel feedback yet for this snapshot.`; else valid/error tinted panel with ACCEPTED/BLOCKED chip, Tick, Process `pid ? "{pid} · {processName}" : processName`, raw Event including `demo`, Current state chip or `None`, full verbatim Reason, Valid next events with `None` fallback). Omit optional appendix.
  - Extend `tests/pdfSimulate.test.js`: no-selection blocked after reset (sentinels `pid:'—'`, `processName:'None'`, line `None ✕ admit`, feedback `No process selected`, current state `None`, no literal `null`); blocked CPU/FIFO entries show BLOCKED, full stored reason, valid-next list; guided-demo `lastFeedback.event === 'demo'` appears only in feedback, never as a log row; synthetic 300+ logs retain all rows in chronological order; synthetic 6,000-char reason stored verbatim and present; all final feedback fields; section ids and pageBreak flags.
- **Expected output:** Complete `buildSimulatePdf(snapshot)` for all documented snapshot states.
- **Completion criteria:** All Simulate tests (I4 + I5) pass; every field/edge case in section 4 below is covered; `npm run lint`, `npm test`, `npm run build` pass.

### I6 — Learn Map SVG helpers and vector diagram

- **Scope:** Implement and test the pure SVG builders for the Learn Map diagram and legend. No document builder yet.
- **Files:**
  - Create `src/pdf/buildLearnMapPdf.js` exporting `buildLearnMapSvg()`, `buildLearnMapLegendSvg()`, `buildArrowHeadPolygon(d, opts)`, and XML escaping helper (internal or exported for tests). Use `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES` from `src/data/lifecycleGuideData.js`, `getStateVisual` and `PDF_COLORS`.
  - `buildLearnMapSvg()`: exact `viewBox="0 0 980 520"` SVG string with `#F8FAFD` background; spawn circle `(30,208,r=8)` + SPAWN label at `(30,236)`; 2 dashed `#B42318` blocked paths in `INVALID_JUMP_EXAMPLES` order with explicit arrowhead polygons and `✕ BLOCKED` mono badges; 7 `#1B3256` solid valid paths in `LEARN_MAP_EDGES` order with explicit arrowhead polygons and label badges (`edge.label`, mono bold); 5 state nodes in `LEARN_MAP_NODES` order with shadow, white body/state border, 6px accent, `{code} · {shortTag}` mono line, `node.state` sans line, `node.analogyShort` mono line; all geometry from data; XML-escape all text/attributes; explicit `font-family` on every `<text>` and root; no `<defs>`, `<marker>`, `<use>`, `<style>`, `foreignObject`, CSS vars, transparent hit layers, animations, or token/selection elements.
  - `buildArrowHeadPolygon(d, { length: 9, halfWidth: 4, fill })`: parse only canonical `M`/`L`/`Q` tokens; tip = final point; direction for `L` = end − previous, for `Q` = end − control; normalize; polygon at tip/base ± perpendicular; throw on unsupported commands.
  - `buildLearnMapLegendSvg()`: `viewBox="0 0 980 36"`; valid solid sample + arrow, blocked dashed sample + arrow, spawn circle, five state chips `S0 · NEW`…`S4 · EXIT`; explicit fonts.
  - Create `tests/pdfLearnMap.test.js` (part A): all SVG assertions from Stage 20 §9 (5 nodes at data coordinates with names/codes/analogies; spawn; 7 valid paths/labels; 2 invalid paths; 9 arrowhead polygons; exactly 2 `✕ BLOCKED` mono texts; forbidden tags/strings absent; every `<text>` has explicit `IBMPlexSans`/`JetBrainsMono` font-family; `✕` only in mono text; XML escaping; arrowhead helper geometry and throw on unsupported command; legend content).
- **Expected output:** Deterministic, vector-safe SVG strings with passing tests.
- **Completion criteria:** All SVG tests pass; `buildLearnMapPdf` does not import React/DOM/pdfmake runtime; `npm run lint`, `npm test`, `npm run build` pass.

### I7 — Learn Map document builder and portrait sections

- **Scope:** Complete `buildLearnMapPdf()` with landscape map page 1 and portrait sections.
- **Files:**
  - Modify `src/pdf/buildLearnMapPdf.js`: add `buildLearnMapPdf()` returning `createDocDefinition` with root `pageOrientation: 'landscape'`, cover (`Learn Map — Process Lifecycle Blueprint`, static caption `Static representation of all 5 states, 7 valid transitions, and 2 blocked jump examples.`), map node `{ svg: buildLearnMapSvg(), fit: [770, 360], alignment: 'center', font: 'IBMPlexSans' }`, legend node `{ svg: buildLearnMapLegendSvg(), fit: [770, 27], alignment: 'center', font: 'IBMPlexSans' }`; then a single portrait section `{ pageBreak: 'before', pageOrientation: 'portrait', stack: [...] }` containing **State Guide** (`id: 'learn-state-guide'`, 5 unbreakable cards in `ALL_STATES` order: stateChip + subtitle, `SIMPLE MEANING` = `STATE_GUIDE[state].meaning`, `REAL-LIFE ANALOGY` = `analogy`, `VALID NEXT EVENTS` = each `{ev} — {EVENT_PLAIN_LABELS[ev]}` or `None (final state)`, `COMMON MISTAKE` = `commonMistake` in error-styled inset), **Valid Transitions** (`id: 'learn-transitions'`, `pageBreak: 'before'`, table `[72,140,104,'*']` with all 7 `LEARN_MAP_EDGES` rows in order: label bold, event mono bold + newline plain label, From→To with `edge.from ?? 'Spawn'` → `edge.to`, `edge.transition.reason` verbatim), and **Blocked Jump Examples** (`id: 'learn-blocked'`, follows in flow with no forced break, 2 unbreakable error-accent cards in `INVALID_JUMP_EXAMPLES` order: kicker `INVALID JUMP EXAMPLE`, `richText(jump.title)`, `Attempted jump: {jump.from} + {jump.event} → {jump.to}` using `jump.to` not `transition.to`, `jump.simpleReason` verbatim, `Engine rule: {jump.transition.reason}` verbatim).
  - Extend `tests/pdfLearnMap.test.js`: root landscape; map/legend `svg` nodes with fits/fonts; portrait section `pageBreak:'before'` + `pageOrientation:'portrait'`; 5 guide cards with exact `meaning`/`analogy`/`commonMistake`/valid-next+plain labels incl. Terminated `None (final state)`; 7 transition rows with labels/events/plain labels/From→To/reasons and `spawn → New` for null origin; both invalid cards with titles via rich text, attempted targets `New → Running` and `Waiting/Blocked → Running` (not `transition.to`), both reasons verbatim; no selection/zoom/animation copy or optional glossary.
- **Expected output:** Complete Learn Map docDefinition with no runtime inputs.
- **Completion criteria:** All Learn Map tests pass; `buildLearnMapPdf()` deterministic across calls and ignores any argument; `npm run lint`, `npm test`, `npm run build` pass.

### I8 — Story Mode builder

- **Scope:** Implement `buildStoryPdf()` completely (page 1 overview/timeline/legend + all 10 step cards) and its test file.
- **Files:**
  - Create `src/pdf/buildStoryPdf.js`: static imports of `STORY_STEPS`, `ALL_STATES`, `getStateVisual`, theme/meta/layout only; `formatStepTransition(step)` per rules (event null → `Pre-creation — not yet a process`; prevState null with event → `Create → {state}`; else `{prev} → {event} → {state}`; never `null`). `buildStoryPdf()` returns portrait docDefinition: cover (`Story Mode — Guided Walkthrough: Process P1`, kicker `GUIDED WALKTHROUGH · PROCESS P1`, static description, identity line); **10-Step Timeline** (`id: 'story-timeline'`, table `[38,82,'*',112]`, header Step/Event/Title/State, 10 rows in order: `01`–`10`, event `step.event ?? 'meet'` raw mono, verbatim title, state chip/name or `Not Created Yet` for step 1); **Lifecycle Legend** (`id: 'story-legend'`, 5 states + token key line explaining `P1 · worker`/`ACTIVE`, `—`, `Awaiting create…`); then `pageBreak: 'before'` section heading `Step-by-Step Walkthrough` followed by 10 unbreakable cards in `STORY_STEPS` order with `id: 'story-step-' + step.stepNumber`. Each card: header `Step {n} / 10 · {title}` + event chip; mono transition line; 5-state strip in `ALL_STATES` order (codes/shortTag + state names, active cell styling + `P1 · worker`/`ACTIVE` for steps 2–10 with exact positions, inactive cells `#F8FAFD` + `—`, step 1 guarded with no active cell, New `Awaiting create…`, other four `—`); explanation block (accent state border or `#1B3256` step 1; `CURRENT STATE:` chip or neutral `Not Created Yet`; verbatim `sentence`; `TECHNICAL TERM` + verbatim `technicalTerm`; `VALID NEXT EVENTS` + `formatEventList(step.validNextEvents, 'None (Terminated)')`). No engine re-validation, no `STORY_SCRIPT`, no event plain labels/engine reasons, no optional appendix.
  - Create `tests/pdfStory.test.js`: all assertions from Stage 20 §9 — timeline steps `01`–`10` in exact order with events `meet, create, admit, dispatch, I/O request, I/O complete, dispatch, timeout, dispatch, exit`; step 1 state `Not Created Yet`; legend 5 states + token key; for every `STORY_STEPS` item, locate `story-step-N` and assert `Step N / 10`, title, event, transition line, verbatim sentence/technicalTerm, current state, raw valid-next list or `None (Terminated)`, correct strip (exactly one active chamber for steps 2–10 matching `step.state` with `P1 · worker`/`ACTIVE`); step 1 has no active fill, contains `Not Created Yet`, `Awaiting create…`, `meet`, and no token text; steps 4/7/9 distinct with duplicate titles; step 5 shows both `I/O Request / Waiting` and `Waiting/Blocked`; step 10 `None (Terminated)`; no `null`/`undefined` in visible text; `STORY_STEPS` unchanged.
- **Expected output:** Complete Story docDefinition with no runtime inputs.
- **Completion criteria:** All Story tests pass; `STORY_STEPS` not mutated; pure modules only; `npm run lint`, `npm test`, `npm run build` pass.

### I9 — PDF runtime, dispatch, filenames, download

- **Scope:** Add the browser-only pdfmake runtime and the pure dispatch/filename/export entry module. No App UI changes yet.
- **Files:**
  - Create `src/pdf/pdfRuntime.js` (only module touching `window`/pdfmake): import `pdfMake` from `pdfmake/build/pdfmake`; import the four TTFs with Vite `?url`; resolve absolute same-origin URLs via `new URL(url, window.location.href).href`; `pdfMake.setFonts({ IBMPlexSans: { normal, bold, italics: normal, bolditalics: bold }, JetBrainsMono: { ... } })` with `{ url, cache: true }` entries; restrict URL access via `setUrlAccessPolicy` to `window.location.origin`; never import `build/vfs_fonts.js` or register Roboto; export `generatePdfBlob(docDefinition)` calling `pdfMake.createPdf(docDefinition, PDF_CREATE_OPTIONS).getBlob()`.
  - Create `src/pdf/index.js` (no top-level pdfmake/runtime import): export `buildModeDocument(mode, payload)` dispatching `'simulate'` → `buildSimulatePdf(payload)`, `'learn'` → `buildLearnMapPdf()`, `'story'` → `buildStoryPdf()`, else throw `Unknown PDF mode: ${mode}`; export `getPdfFileName(mode, payload)` returning `CacheOS-Simulate-t${payload?.sim?.tick ?? 0}.pdf`, `CacheOS-LearnMap.pdf`, `CacheOS-StoryMode-P1.pdf`, else same throw; export async `exportModePdf(mode, payload)` that builds docDefinition and filename first, then `await import('./pdfRuntime.js')`, `await generatePdfBlob(docDefinition)`, then downloads via helper: object URL + hidden `<a download>` appended to `document.body`, click, remove anchor, revoke object URL (next tick/timeout). No `window.open`, popup, upload, or storage.
  - Extend `tests/pdfTheme.test.js`: `getPdfFileName` for simulate ticks 0/16/123, learn, story, unknown mode throw; `buildModeDocument` returns docDefinitions for all 3 modes from fixtures/static data and throws on unknown mode; dispatch ignores payload for learn/story.
- **Expected output:** Node-testable export entry plus browser runtime module.
- **Completion criteria:** Pure tests pass; `npm run build` succeeds and Vite output places pdfmake + builders/runtime in a separate dynamic chunk (not the initial entry); runtime browser smoke test is completed in I10 through the real button (Node environment cannot exercise `?url`/pdfmake browser API). `npm run lint` passes.

### I10 — Global Export PDF button and App integration

- **Scope:** Add the single header export control and wire the synchronous Simulate snapshot + lazy import. No changes to Learn/Story views.
- **Files:**
  - Create `src/components/ExportPdfButton.jsx`: semantic `<button type="button" disabled={busy} aria-busy={busy ? 'true' : undefined} aria-label={busy ? 'Preparing PDF' : `Export ${modeLabel} to PDF`} onClick={onExport}>`; visible `Export PDF` + monospace mode code normally, `Preparing PDF…` while busy; existing CSS-variable styling (`min-h-[36px]`, `var(--border-ink)`, `var(--surface-card)`, `var(--ink-primary)`, `var(--radius-card)`, `var(--shadow-offset-sm)`, global `:focus-visible`); props `{ modeCode, modeLabel, busy, onExport }`.
  - Modify `src/App.jsx`: import `ExportPdfButton` statically; add `isExporting` and `exportError` state near existing state; add `handleExportPdf` near `handleReset`:
    - guard `if (isExporting) return;`;
    - capture `const mode = activeMode;` and `const snapshot = { sim, chambers, selectedProcess };` synchronously before any `await`;
    - `setExportError(null); setIsExporting(true);`;
    - `try { const { exportModePdf } = await import('./pdf/index.js'); await exportModePdf(mode, snapshot); } catch (err) { console.error('PDF export failed:', err); setExportError('Could not generate the PDF. Please try again.'); } finally { setIsExporting(false); }`
    - Dynamic import path is `./pdf/index.js` relative to `src/App.jsx` (Stage 20 snippet's `../pdf/index.js` is a path typo; architecture and lazy behavior are unchanged).
    - Render `ExportPdfButton` in the header next to mode tabs but outside `<nav role="tablist">` (right-side flex action cluster preserving tab semantics), passing the active `MODE_TABS` entry's `code`/`label`, `busy={isExporting}`, `onExport={handleExportPdf}`. Render `exportError` below/adjacent as `<p role="alert">` using error tokens; clear on next click. Button visible in all three modes.
- **Expected output:** Working export entry point in the App header.
- **Completion criteria:** `npm run lint`, `npm test`, `npm run build` pass; manual browser export succeeds for Simulate, Learn Map, and Story with correct filenames; lazy chunk/network check shows no pdfmake/font fetch before first click; busy state prevents double clicks; simulated failure (e.g., blocked font request in DevTools) shows the error alert and re-enables the button; switching mode while busy still exports the mode/snapshot captured at click.

### I11 — Final verification and acceptance pass

- **Scope:** No new features. Run complete automated + manual verification, fix only in-scope defects, and re-run all checks.
- **Files:** Only files already listed above if fixes are required; no new feature files, no debug hooks, no temporary scripts left in the repo. Record results in PR/commit description (not in application code).
- **Expected output:** Final green evidence and ready-to-review branch.
- **Completion criteria:** Sections 6 and 8 below fully pass; all required PDFs generated and inspected; `npm run lint`, `npm test`, `npm run build` clean; no temporary verification files remain.

## 3. Dependencies and Assets (Exact)

- **Runtime dependency:** `pdfmake` declared as `"pdfmake": "^0.3.16"`; lockfile resolves `0.3.16` (MIT; Node engine `>=20.19.0`, satisfied by local Node v24.21.0). Single PDF library; no other PDF/SVG/font-generation package. Import path `pdfmake/build/pdfmake`; never import `pdfmake/build/vfs_fonts.js` or default Roboto.
- **Fonts (exact files under `src/assets/fonts/`):**

  | File | Family/weight | Approx. size | Registered as |
  | --- | --- | ---: | --- |
  | `IBMPlexSans-Regular.ttf` | IBM Plex Sans Regular | 207,768 B | `IBMPlexSans.normal` (also italics) |
  | `IBMPlexSans-Bold.ttf` | IBM Plex Sans Bold | 207,396 B | `IBMPlexSans.bold` (also bolditalics) |
  | `JetBrainsMono-Regular.ttf` | JetBrains Mono Regular | 270,224 B | `JetBrainsMono.normal` (also italics) |
  | `JetBrainsMono-Bold.ttf` | JetBrains Mono Bold | 274,096 B | `JetBrainsMono.bold` (also bolditalics) |

  Plus `OFL-IBMPlexSans.txt` and `OFL-JetBrainsMono.txt` (SIL OFL 1.1). Total TTF payload approx. 959 KB.
- **Loading:** Vite `?url` imports only in `src/pdf/pdfRuntime.js`; absolute same-origin URLs; `{ url, cache: true }`; origin restricted by URL access policy; no Google Fonts fetch at generation, no base64 VFS, no Roboto. Font binaries should not be imported anywhere else and must not enter the initial bundle.
- **Glyph rule:** IBM Plex Sans contains `→ — · ✓ × – … smart quotes` but not U+2715 `✕`; JetBrains Mono contains all of them. Every `✕` must be in mono-styled text or a mono span emitted by `richText`; non-BMP user text is normalized to U+FFFD via `normalizePdfText`. All visible text must use the embedded fonts; no base-14 fallback.

## 4. Mode Implementation Completion Requirements

### Simulate (`buildSimulatePdf`) — must contain, in order

1. **Snapshot contract:** input `{ sim, chambers, selectedProcess }` where `sim = { processes, readyOrder, selectedPid, nextPidNumber, tick, logs, lastFeedback }`; `chambers = getProcessesByChamber(sim)` (Ready in FIFO order); `selectedProcess` record or `null`. `normalizeSimulateSnapshot` derives missing `chambers`/`selectedProcess` only, never mutates `sim`; no React/DOM/simulator re-run.
2. **Cover:** `Simulate Mode — Simulation Snapshot`, static description, team/faculty identity line.
3. **Simulation Summary:** `Snapshot tick t=NN`; `Total processes`; `Next PID P{n}`; `CPU` = `CPU IDLE` or `EXECUTING {pid} · {name}` from `chambers.Running[0]`; `Selected process` = `{pid} · {name}` or `None`; `Ready queue` = `Empty` or `P4 (QUEUE #1 · HEAD) → P5 (QUEUE #2) → …` from `chambers.Ready`/`readyOrder`; five state counts in `ALL_STATES` order.
4. **Lifecycle Legend:** shared 5-state legend with counts; optional compact Ready queue caption when non-empty.
5. **Processes by State/Chamber:** iterate `ALL_STATES`; heading `{code} · {shortTag} · {stateName} — {subtitle} ({count})` in state colors; empty chamber shows `STATE_VISUALS[state].emptyText`; non-empty table columns `[32,112,30,92,125,'*']`: `PID` (mono bold), `Process name` verbatim wrapped, `Steps` right-aligned, `Selected / Queue` (`Selected`, `QUEUE #i`, `QUEUE #1 · HEAD`, combine with ` · `, else `—`), `Valid next events` = `formatEventList(getValidEvents(proc.state), 'None (final state)')`, `Last transition` = mono `{from ?? 'None'} → {event} → {to}` or `—` if history empty. Every process exactly once, grouped by state; duplicate names distinguished by PID; Ready order from `chambers.Ready`.
6. **Process Transition Histories:** subtitle `Full accepted transitions per process, in creation order.`; empty panel `No process histories — the simulation has no processes.` without forced page break when no processes; otherwise `pageBreak: 'before'`, one unbreakable block per process in creation order: heading `{pid} · {name} — {state} · {stepCount} step(s)`; table `[28,44,96,84,'*']` columns `Step`, `Tick` (`t=NN`), `From` (`from ?? 'None'`; creation row `None`), `Event` raw mono, `To`; every stored history row in order; blocked attempts never appear in histories.
7. **Event Log Trace:** mandatory order label `Chronological order · oldest → newest · {n} entries`; empty notice `No kernel events have been recorded yet.` without forced break when empty; otherwise `pageBreak: 'before'`, table `[34,86,148,'*']`, `headerRows: 1`, `dontBreakRows: true`. Columns: `Tick` (`t=NN`); `Process` two-line stack with PID mono bold (`—` sentinel preserved) and `processName` (`None` sentinel preserved); `Result / Transition` with `OK` (valid palette) or `BLOCKED` (error palette) chip plus mono line `ok ? "{from ?? 'None'} → {event} → {to}" : "{from ?? 'None'} ✕ {event}"`; `Reason and valid next` with full verbatim `entry.reason` wrapped and `Valid next: {formatEventList(entry.validNextEvents, 'None')}`. Stored `sim.logs` order; no filtering/sorting/dedup; all entries; headers repeat on page breaks; oversized rows relaxed via `unbreakableOverflow: 'allowBreak'`.
8. **Latest Kernel Feedback:** null → `No kernel feedback yet for this snapshot.`; otherwise valid/error tinted panel: `ACCEPTED`/`BLOCKED` chip, `Tick t=NN`, `Process pid ? "{pid} · {processName}" : processName`, raw `Event` (`demo` stays `demo`), `Current state` stateChip or `None`, full verbatim `Reason`, `Valid next events` with `None` fallback.
9. **Required edge cases:** empty initial sim (`t=00`, 0 processes, CPU IDLE, selected None, Ready queue Empty, zero counts, five chamber empty messages, empty histories/logs notices, idle feedback, no forced blank pages); no-selection blocked log after reset (`pid:'—'`, `processName:'None'`, null from/to shown as `None`, line `None ✕ admit`, feedback `No process selected`, current state `None`, never literal `null`/`undefined`); guided demo (6 processes, 16 logs, tick 16, CPU `P3 · cpu-worker`, Ready queue `P4 (QUEUE #1 · HEAD) → P5 (QUEUE #2)`, selected `P4 · cache-sync`, `lastFeedback.event === 'demo'` only in feedback); duplicate names; max 28-char names; arbitrarily long reasons/logs untouched and unclipped; optional `STATE_GUIDE`/`EVENT_PLAIN_LABELS` appendix omitted.

### Learn Map (`buildLearnMapPdf`) — must contain, in order

1. **Inputs:** static `EVENT_PLAIN_LABELS`, `STATE_GUIDE`, `LEARN_MAP_NODES`, `LEARN_MAP_EDGES`, `INVALID_JUMP_EXAMPLES`, `ALL_STATES`, theme/meta/layout/state visuals. Precomputed `transition.reason` values are read verbatim; no engine calls, no runtime input; ignore selection/zoom/pan/animation.
2. **Page 1 (landscape):** cover `Learn Map — Process Lifecycle Blueprint`; static caption `Static representation of all 5 states, 7 valid transitions, and 2 blocked jump examples.` (no click/interactive wording); map SVG node `fit: [770, 360]`, centered, `font: 'IBMPlexSans'`; legend SVG node `fit: [770, 27]`, centered, `font: 'IBMPlexSans'`; all page-1 content fits within usable landscape height.
3. **Map SVG:** root `viewBox="0 0 980 520"` + `#F8FAFD` background; spawn circle `(30,208,r=8)` white fill `#1B3256` stroke 2 and `SPAWN` label at `(30,236)` mono 11 bold `#33465F`; blocked arrows in `INVALID_JUMP_EXAMPLES` order (dashed `6 6`, `#B42318`, width 2, explicit arrowhead polygon, `✕ BLOCKED` mono 12 bold `#611510` inside white 88×26 rx2 badge with `#B42318` stroke); valid arrows in `LEARN_MAP_EDGES` order (`#1B3256`, width 2, explicit arrowhead polygon, label badge 108×24 rx2 white fill with `#7E96B4` stroke, text `edge.label` mono 12 bold `#0F1E36`); exactly 7 valid + 2 blocked arrows, 9 arrowhead polygons, 2 blocked badges; five nodes in `LEARN_MAP_NODES` order with shadow `(x+2,y+2)` `#CBD6E6`, white body with state border 1.5, 6px state accent, `{node.code} · {visual.shortTag}` mono 11 bold state ink at `(x+16,y+22)`, `node.state` sans 16 bold `#0F1E36` at `(x+16,y+46)`, `node.analogyShort` mono 12 weight 500 `#33465F` at `(x+16,y+68)`; all geometry/strings from data, XML-escaped; no `<defs>`, `<marker>`, `<use>`, `<style>`, `<foreignObject>`, animations, CSS variables, transparent hit paths, or token/selection elements.
4. **Legend SVG:** `viewBox="0 0 980 36"`: valid solid sample + arrow (`Valid transition`), blocked dashed sample + arrow (`Blocked jump`), spawn circle (`SPAWN origin`), five compact chips `S0 · NEW`…`S4 · EXIT` in state bg/border/ink; explicit fonts.
5. **Portrait section (`pageBreak:'before'`, `pageOrientation:'portrait'`):**
   - **State Guide** (`id: 'learn-state-guide'`): heading `State Guide`, subtitle `All five states in lifecycle order.`; 5 unbreakable cards in `ALL_STATES` order: header stateChip + `visual.subtitle`; `SIMPLE MEANING` + `guide.meaning`; `REAL-LIFE ANALOGY` + `guide.analogy`; `VALID NEXT EVENTS` each `{ev} — {EVENT_PLAIN_LABELS[ev]}` or `None (final state)`; `COMMON MISTAKE` + `guide.commonMistake` with error styling.
   - **Valid Transitions** (`id: 'learn-transitions'`, `pageBreak:'before'`): heading `Valid Transitions`, subtitle `Seven valid kernel transitions, with the engine rule stored for each.`; table `[72,140,104,'*']`, `headerRows:1`, `dontBreakRows:true`; 7 rows in `LEARN_MAP_EDGES` order: `Label` = `edge.label` bold; `Event` = `edge.event` mono bold + newline `EVENT_PLAIN_LABELS[edge.event]`; `From → To` = `{edge.from ?? 'Spawn'} → {edge.to}` (null origin shows `Spawn`, never `null`); `Engine rule` = `edge.transition.reason` verbatim.
   - **Blocked Jump Examples** (`id: 'learn-blocked'`, follows transitions in flow, no forced break): heading `Blocked Jump Examples`; 2 unbreakable error-tinted cards in `INVALID_JUMP_EXAMPLES` order: kicker `INVALID JUMP EXAMPLE`; `richText(jump.title)`; `Attempted jump: {jump.from} + {jump.event} → {jump.to}` (always target `jump.to`, never `jump.transition.to`); `jump.simpleReason` verbatim; `Engine rule: {jump.transition.reason}` verbatim.
6. **Required edge cases:** null edge origin → `Spawn`; blocked target uses `jump.to` (`New → Running`, `Waiting/Blocked → Running`); all XML-sensitive characters escaped; `✕` only mono; no optional event-glossary appendix, team photos, controls, or animated/selected styling.

### Story Mode (`buildStoryPdf`) — must contain, in order

1. **Inputs:** static `STORY_STEPS` (all 10, read-only, exact array order), `ALL_STATES`, `getStateVisual`/theme/meta/layout. Ignore current step/autoplay; never import private `STORY_SCRIPT`; no engine re-validation, no `EVENT_PLAIN_LABELS` or engine reasons added.
2. **Page 1:** cover `Story Mode — Guided Walkthrough: Process P1`, kicker `GUIDED WALKTHROUGH · PROCESS P1`, static description, identity line; **10-Step Timeline** (`id: 'story-timeline'`, table `[38,82,'*',112]`, header `Step`/`Event`/`Title`/`State`, `headerRows:1`, `dontBreakRows:true`): Step `String(stepNumber).padStart(2,'0')` (`01`–`10`), Event `step.event ?? 'meet'` raw mono, Title verbatim (steps 4/7/9 share `Dispatched / Running` and are distinguished by number), State chip/name or `Not Created Yet` for step 1; **Lifecycle Legend** (`id: 'story-legend'`, 5 states in `ALL_STATES` order) + token key line: `P1 · worker`/`ACTIVE` active chamber, `—` inactive chamber, `Awaiting create…` pre-creation step 1.
3. **Step cards setup:** heading `Step-by-Step Walkthrough` with `pageBreak:'before'`; one `{ unbreakable: true, stack, id: 'story-step-' + step.stepNumber }` per step in `STORY_STEPS` order (all 10).
4. **Each card header:** `Step {stepNumber} / 10 · {step.title}` + right event chip `{step.event ?? 'meet'}`; mono transition line via `formatStepTransition`: event null → `Pre-creation — not yet a process`; prevState null + event → `Create → {step.state}`; else `{prevState} → {step.event} → {step.state}`; never literal `null`.
5. **Each card 5-state strip:** 5-column table in `ALL_STATES` order; every cell shows state code/shortTag and state name (allow `Waiting/Blocked` wrap); active cell only when `step.state !== null`: fill `state.bg`, border `state.border`, text `state.ink`, token `P1 · worker` bold + `ACTIVE` mono 6.5–7pt. Exact positions: step 2 New, 3 Ready, 4 Running, 5 Waiting/Blocked, 6 Ready, 7 Running, 8 Ready, 9 Running, 10 Terminated. Inactive cells fill `#F8FAFD`, subtle border, code/name, placeholder `—`. Step 1 guard: `visual = step.state ? getStateVisual(step.state) : null`; no active fill/border; New cell `Awaiting create…` instead of token; other four `—`; never index `STATE_VISUALS[null]`.
6. **Each card explanation block:** white/panel-alt panel with left accent = state border or `#1B3256` for step 1; `CURRENT STATE:` + stateChip (steps 2–10) or neutral `Not Created Yet` chip (step 1); `step.sentence` verbatim at readable 10pt body; `TECHNICAL TERM` + `step.technicalTerm` verbatim; `VALID NEXT EVENTS` + `formatEventList(step.validNextEvents, 'None (Terminated)')` with raw internal event names joined by `, ` (step 1 `create`; step 5 `I/O complete`; step 10 `None (Terminated)`). Step 5 keeps title `I/O Request / Waiting` and state `Waiting/Blocked`. No duplicated narrative text, no truncation, no optional glossary/appendix.
7. **Required edge cases:** step 1 null `state`/`prevState`/`event` guards and no `null`/`undefined` visible; duplicate titles never used as keys; empty valid-next renders exactly `None (Terminated)`; all 10 cards present in order; `STORY_STEPS` not mutated.

## 5. Integration Requirements (Global Export)

- **Button:** one `ExportPdfButton` in `App.jsx` header beside the mode tabs, outside `<nav role="tablist">`; visible in all three modes; props `{ modeCode, modeLabel, busy, onExport }`; label `Export PDF` + mode code, `Preparing PDF…` while busy; disabled/`aria-busy="true"` only while generating; accessible `aria-label` per mode; existing token-based bordered action style and global focus ring.
- **Handler and synchronous snapshot:** `handleExportPdf` captures `mode = activeMode` and `snapshot = { sim, chambers, selectedProcess }` before any `await`; changing mode or simulation state while loading must not alter the export target/content. Guard concurrent clicks with `isExporting`.
- **Mode dispatch:** `exportModePdf(mode, snapshot)` → `'simulate'` builds from snapshot; `'learn'` and `'story'` ignore the payload and build from static data; unknown mode throws. Filenames: `CacheOS-Simulate-t{tick}.pdf` (raw integer, e.g. `t16`), `CacheOS-LearnMap.pdf`, `CacheOS-StoryMode-P1.pdf`.
- **Lazy loading:** App dynamically imports `./pdf/index.js` inside `handleExportPdf` (correct path relative to `src/App.jsx`); `src/pdf/index.js` dynamically imports `./pdfRuntime.js`; `pdfRuntime.js` statically imports `pdfmake/build/pdfmake` and font `?url` assets. No top-level pdfmake/runtime/font import in App or `index.js`; initial bundle contains only the tiny button/state changes; pdfmake, builders, and runtime load into separate chunks on first export; fonts cached after first load.
- **Runtime/fonts:** configure `pdfMake.setFonts` with `IBMPlexSans`/`JetBrainsMono` from same-origin absolute `?url` assets with `{ url, cache: true }` and both normal/bold (italics mapped to regular/bold); restrict URL access policy to `window.location.origin`; no Roboto/VFS/Google Fonts; `generatePdfBlob` uses `pdfMake.createPdf(docDefinition, PDF_CREATE_OPTIONS).getBlob()` where `PDF_CREATE_OPTIONS = { unbreakableOverflow: 'allowBreak' }`.
- **Download:** after `exportModePdf` builds document + filename and `generatePdfBlob` resolves, create Blob object URL, hidden `<a download={filename}>` appended to `document.body`, click, remove anchor, revoke URL on next tick. No `window.open`, popup, server upload, or storage; no partial file is downloaded if generation fails.
- **Busy/error feedback:** `setExportError(null)` on new click; during export button disabled + busy label + `aria-busy`; catch all errors (dynamic import, font fetch, layout, download), `console.error('PDF export failed:', err)`, show `<p role="alert">Could not generate the PDF. Please try again.</p>` in error tokens; `finally` resets `isExporting`; retry by clicking again. Error clears on next click.

## 6. Testing and Verification

### Automated unit/integration tests (Vitest, Node, no DOM; existing 16 tests must remain green)

| Test file | Introduced/extended | Required assertions |
| --- | --- | --- |
| `tests/pdfTheme.test.js` | I2, I3, I9 | `tokens.css` ↔ `PDF_COLORS` hex parity; `getStateVisual` all 5 + null; font names; exact `pdfMeta` branding (`OS Innovative Practice Assignment`), team/faculty, modes, lifecycle strip, filenames; `PDF_CREATE_OPTIONS`; `normalizePdfText`, `richText` mono-only `✕`, `formatTick`, `formatEventList`; `getPdfFileName` simulate 0/16/123, learn, story, unknown throw; `buildModeDocument` dispatch for all 3 modes + unknown throw + payload ignored for learn/story |
| `tests/pdfLayout.test.js` | I3 | A4/margins/orientation/info/language/styles; header/footer content and rule widths for portrait/landscape; `Page 2 of 7`; table flags; panel/chip/stateChip/legend labels/order; no mode-specific content |
| `tests/pdfSimulate.test.js` | I4, I5 | Empty, single create, guided demo exact fixture values, no-selection sentinels/line/feedback, blocked CPU/FIFO, duplicate names, 28-char name, 300+ logs chronological complete, 6,000-char reason verbatim, `demo` feedback not logged, node ids/pageBreak flags, no literal `null`/`undefined`, every log reason/valid-next present |
| `tests/pdfLearnMap.test.js` | I6, I7 | SVG structure/counts/text/fonts/visual attributes, forbidden constructs absent, arrowhead helper geometry + throw, legend; doc root landscape, map/legend fits, portrait section flags, all guide fields/plain labels, all 7 transitions with `Spawn` origin, both invalid cards with `jump.to` targets and verbatim reasons, XML escaping, no selection/animation copy |
| `tests/pdfStory.test.js` | I8 | Timeline `01`–`10` exact order/events/state for step 1; legend + token key; every card id/title/event/transition line/sentence/term/current state/valid-next; strip order, single active chamber per step 2–10 with `P1 · worker`/`ACTIVE`; step 1 guards/no token; duplicate-title steps 4/7/9; step 5 title+state; step 10 `None (Terminated)`; no `null`/`undefined`; data immutability |

- **Integration boundary:** `tests/pdfTheme.test.js` covers dispatch/filename pure integration. `pdfRuntime.js` (pdfmake browser build, Vite `?url`, font fetch, Blob download, `<a download>`) is not unit-tested in Node; it is verified through the real app in manual checks below. No jsdom/Testing Library is added.
- **Build checks (run at every stage completion, before every commit, and in I11):** `npm run lint`, `npm test`, `npm run build`. Verify clean output; verify built `dist` entry does not include pdfmake/builders/runtime and dynamic chunks exist for them; verify the four TTFs are emitted as hashed assets; preview via `npm run preview` under the relative `./` base to confirm font URLs and download work on a subpath.

### Manual browser verification (I10 smoke + I11 full matrix; use dev server and built preview)

- **Global integration (all modes):** button present/enabled in header beside tabs, focus-visible ring, busy label/disabled during generation, double-click safe, mode switch while busy still exports captured mode, error alert appears on forced failure (e.g., block font request in DevTools), retry succeeds, no console errors; first page load fetches no pdfmake/font assets; first export loads lazy chunks/fonts same-origin only; download filename exact; no popup; no page navigation.
- **Simulate:** export empty initial simulation; single spawned process; Guided Demo; reset then trigger event with no selection; duplicate names; max-28-char name; blocked CPU/FIFO actions; high-volume log/long-reason stress (generate 300+ logs via repeated UI actions or a temporary uncommitted local verification harness/test; remove harness before commit). Inspect all sections/values/ordering/page breaks, oldest→newest label, verbatim reasons, sentinel handling, repeated headers, `demo` only in feedback.
- **Learn Map:** switch to Learn Map, change selection/zoom/pan first; export; verify landscape page 1 map + legend, no blank page, portrait guide cards (5), 7-row transitions table, 2 blocked cards; vector paths/arrowheads/dashes/badges, `✕ BLOCKED` glyph, all 7 labels, `Spawn → New`, blocked targets, no clipping/collisions/overflow.
- **Story Mode:** advance/autoplay to different step then export; verify page 1 timeline/legend and all 10 step cards in order regardless of current step; step 1 `Not Created Yet`/`Awaiting create…`/`meet`, P1 positions in strips, verbatim sentence/term, raw valid-next, step 5 title/state pair, step 10 `None (Terminated)`, duplicate-title steps, no `null`/`undefined`.
- **PDF reader inspection (all outputs):** text selectable/searchable; embedded IBM Plex Sans / JetBrains Mono (no Roboto/base-14); glyphs `→ ✕ ✓ — · × … smart quotes` render correctly; no tofu/broken glyphs; no clipping, truncation, or overflow; header/footer aligned on landscape and portrait pages; `Page X of Y` correct on every page; no blank trailing page; mixed orientation correct; long content paginates cleanly.
- **Regression spot-checks:** existing Simulate interactions, Learn Map interactions/animations, Story playback, legend/footer rendering, reduced-motion behavior, and keyboard tab order/focus rings unchanged; existing `tests/engine` behavior untouched.

## 7. Git Workflow Recommendation (No Git Operations Performed)

- **Before implementation:** after user approval, review and commit the planning artifacts (`opencode-review/inventory.md`, `opencode-review/progress.md`) as a docs-only change, then create a feature branch (e.g., `feat/pdf-export`) from updated `main`.
- **Review points:** review the stage diff at each stage boundary, especially before I4/I5/I6/I7/I8 builder work and before I10 App integration. Do not mix unrelated refactors (branding extraction, icon porting, CSS changes) into PDF commits.
- **Commit points (only when that stage's lint/test/build is green):** suggested commits: (1) I1 dependency/fonts; (2) I2–I3 shared core + tests; (3) I4–I5 Simulate builder + tests; (4) I6–I7 Learn Map builder + tests; (5) I8 Story builder + tests; (6) I9 runtime/index + tests; (7) I10 button/App integration; (8) I11 any verification fixes (if needed). Small stages may be committed individually if preferred; never commit with failing checks. Commit `package-lock.json`, font binaries, and OFL license files; never commit `node_modules`, `dist`, generated PDFs, or temporary verification harnesses.
- **Push point:** push the branch only after I11 fully passes (automated + manual matrix + acceptance checklist), then open a PR for review; merge/push to `main` only after review approval. No force-push or history rewrites. Do not push intermediate incomplete builds unless the user explicitly asks for an in-progress branch backup.

## 8. Final Acceptance Checklist

- [ ] **Scope/files:** only intended files added/modified; no changes to engine, data, tokens, views, StateIcon, CSS/HTML, or team photos; single runtime dependency `pdfmake` 0.3.16 (`^0.3.16` in `package.json`); four TTFs + OFL licenses committed; no Roboto/VFS/Google Fonts at generation.
- [ ] **Integration:** global `Export PDF` button in header beside tabs, visible all modes, outside tablist; `activeMode` dispatch correct; Simulate snapshot captured synchronously before `await`; Learn/Story ignore payload; lazy import path `./pdf/index.js` and runtime `./pdfRuntime.js`; pdfmake/builders/fonts absent from initial bundle; download via Blob + `<a download>` with deterministic filenames; busy/disabled/`aria-busy`; error `role="alert"` with retry and reset; mode switch while busy safe; no popups/network upload/storage.
- [ ] **Simulate completeness:** all 8 sections present in order; summary fields exact (tick, totals, next PID, CPU, selected, FIFO Ready queue, state counts); legend with counts; all 5 chamber groupings + empty texts; every process appears once with PID/name/steps/selected-queue/valid-next/last-transition; full histories in creation order with `None` create origin; all logs oldest→newest with mandatory order label, OK/BLOCKED chips, full verbatim reasons, valid-next, sentinel handling; latest feedback incl. null idle, no-selection, guided-demo `demo` only in feedback; no optional appendix; edge cases (empty, single, demo, duplicates, 28-char names, long reasons, 300+ logs) pass.
- [ ] **Learn Map completeness:** page 1 landscape with title/caption, full map SVG, legend SVG; 5 nodes in data coordinates/order with exact text/fonts; 7 valid arrows + 7 badges + 7 labels; 2 blocked arrows + 2 `✕ BLOCKED` badges; 9 arrowheads; spawn origin; forbidden SVG constructs absent; XML escaped; portrait section after `pageBreak:'before'`; 5 state guide cards with meaning/analogy/valid-next+plain labels/common mistake; 7 transition rows with labels/plain labels/From→To (`Spawn` origin)/verbatim engine reasons; 2 blocked cards using `jump.to` targets and verbatim simple/engine reasons; no selection/zoom/animation/glossary content; no blank page between orientations.
- [ ] **Story completeness:** page 1 title/kicker/description + 10-row timeline (`01`–`10`, event fallback, verbatim titles, `Not Created Yet` step 1) + 5-state legend + token key; all 10 unbreakable cards in order with ids `story-step-1`…`10`; headers/event chips; transition lines with no `null` (step 1 pre-creation, step 2 `Create → New`); 5-state strips in order with single active chamber + `P1 · worker`/`ACTIVE` at exact step positions; inactive `—`; step 1 guarded (New `Awaiting create…`, no token); explanation block current state chip/neutral, verbatim sentence/term, raw valid-next or exactly `None (Terminated)`; step 5 title/state pair; duplicate-title steps distinct; no glossary/appendix; data unmutated.
- [ ] **No clipping/missing text:** no truncation/line clamps/fixed-height text boxes; every name/reason/sentence/guide field/label rendered in full; duplicates retained; logs uncapped; all characters normalized safely (non-BMP → U+FFFD, no visible `null`/`undefined`); repeated table headers; unbreakable cards/rows intact when fitting and relaxed via `allowBreak` when oversized; no blank pages (including trailing).
- [ ] **Fonts/glyphs:** embedded `IBMPlexSans`/`JetBrainsMono` only; SVG text explicitly font-mapped and matches registered names; every `✕` rendered via mono font/span; arrows/checks/em dashes/dots/smart quotes render; no tofu/broken glyphs; text vector/searchable; same-origin font loading with caching and origin policy.
- [ ] **Correct transitions/data fidelity:** no engine/data mutations or re-validation; stored reasons verbatim; Simulate valid-next via pure `getValidEvents` in summary only; Ready FIFO order and head labeling preserved; CPU from Running; blocked attempts only in logs; demo only in feedback; Learn Map edges/invalid examples read precomputed data, `edge.from:null` → `Spawn`, `jump.to` not `transition.to`; Story raw `validNextEvents` and guards; deterministic output for a given snapshot/static data; filenames deterministic and correct.
- [ ] **Automated checks:** `npm run lint` clean; `npm test` all green (existing 16 + new PDF tests); `npm run build` clean; Vite chunks/assets verified; preview works under relative base.
- [ ] **Manual + regression:** full manual matrix in section 6 passes for all three modes; busy/error/retry verified; UI of all modes unchanged; keyboard/focus/reduced-motion intact; no console errors; no temporary harnesses/debug code/generated PDFs left behind.
- [ ] **Release readiness:** changes reviewed and committed in logical commits; branch pushed and PR opened only after all checklist items pass; investigation is complete and implementation is the next phase, awaiting explicit user approval to start I1.
