# Architecture & Design Decisions — CacheOS

## ADR-001: Pure JS Finite State Machine Outside React
- **Decision:** Implement `processStateMachine.js` as pure, side-effect-free JavaScript functions with no React dependency.
- **Why:** Allows unit testing all 5×7+ state/event combinations directly in Node/Vitest in milliseconds, simplifies viva explanation, and keeps UI animations decoupled from kernel rules.

## ADR-002: Canonical 5-State Textbook Transition Model
- **Decision:** Model `null -> New` via `create`, `New -> Ready` via `admit`, `Ready -> Running` via `dispatch`, `Running -> Ready` via `timeout`, `Running -> Waiting/Blocked` via `I/O request`, `Waiting/Blocked -> Ready` via `I/O complete`, and `Running -> Terminated` via `exit`.
- **Why:** Matches standard OS textbooks (Silberschatz / Stallings) and uses every requested event exactly in its canonical role without ambiguous shortcuts.

## ADR-003: Explicit Reason + Valid Next Events on Every Invalid Transition
- **Decision:** Invalid calls never throw exceptions; they return `{ ok: false, from, event, to: from, reason, validNextEvents }`.
- **Why:** The UI needs structured feedback to educate the user on *why* a transition failed and *which* buttons/events are valid next without try/catch boilerplate.

## ADR-004: Technical Blueprint Over Pastel / Dark SaaS Defaults
- **Decision:** Retheme from Pastel Kernel to **Technical Blueprint** — off-white engineering drafting paper (`#F5F7FA`), ink navy text (`#0F1E36`), crisp `1px` borders with corner ticks, and restrained per-state accents (steel blue, teal, amber, violet-slate, muted red-grey).
- **Why:** Fits a third-year systems-engineering lab presentation cleanly without looking playful or like generic SaaS templates, while keeping >= 4.5:1 WCAG AA contrast.

## ADR-005: Tailwind CSS v4 + CSS Custom Properties + Vitest
- **Decision:** Use Tailwind v4 (`@tailwindcss/vite`) backed by `:root` CSS variables in `tokens.css`, plus Vitest for testing.
- **Why:** Zero-config Vite integration, native CSS variables inspectable in DevTools, and fast ESM testing without extra transpilation layers.

## ADR-006: `@rollup/wasm-node` Override for Windows Application Control
- **Decision:** Override `rollup` with `npm:@rollup/wasm-node@^4.71.0` in `package.json`.
- **Why:** Windows Application Control blocks the native `@rollup/rollup-win32-x64-msvc` `.node` addon (`ERR_DLOPEN_FAILED`). Rollup's official WASM package runs both Vite builds and Vitest reliably without native binary loading.

## ADR-007: Learn Map & Story Mode Sharing Engine Truth
- **Decision:** Power `Learn Map` explanations/invalid-jump demonstrations and `Story Mode` transitions directly from `src/engine/processStateMachine.js`, using `animejs` v4 (`svg.createMotionPath`) for token travel along SVG paths.
- **Why:** Guarantees zero duplicated transition rules between teaching modes and the live simulator.
