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

## ADR-004: Pastel Kernel / Cache Steps Over Dark SaaS Defaults
- **Decision:** Use warm chalk paper (`#FBF9F4`), deep ink borders (`#1E222B`), and high-contrast semantic pastels instead of dark glassmorphism or purple gradients.
- **Why:** Differentiates each OS state immediately at a glance, preserves >= 4.5:1 text contrast, and honors the project brief.

## ADR-005: Tailwind CSS v4 + CSS Custom Properties + Vitest
- **Decision:** Use Tailwind v4 (`@tailwindcss/vite`) backed by `:root` CSS variables in `tokens.css`, plus Vitest for testing.
- **Why:** Zero-config Vite integration, native CSS variables inspectable in DevTools, and fast ESM testing without extra transpilation layers.

## ADR-006: `@rollup/wasm-node` Override for Windows Application Control
- **Decision:** Override `rollup` with `npm:@rollup/wasm-node@^4.71.0` in `package.json`.
- **Why:** Windows Application Control blocks the native `@rollup/rollup-win32-x64-msvc` `.node` addon (`ERR_DLOPEN_FAILED`). Rollup's official WASM package runs both Vite builds and Vitest reliably without native binary loading.
