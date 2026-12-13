# Testing Strategy — CacheOS

## Scope (Phase 1)
All verification in Phase 1 focuses on **100% transition matrix coverage** of `src/engine/processStateMachine.js`:
1. **Valid Transitions (7/7):**
   - `null + create -> New`
   - `New + admit -> Ready`
   - `Ready + dispatch -> Running`
   - `Running + timeout -> Ready`
   - `Running + I/O request -> Waiting/Blocked`
   - `Waiting/Blocked + I/O complete -> Ready`
   - `Running + exit -> Terminated`
2. **Invalid Transitions (Every remaining `(state, event)` pair):**
   - Every invalid event from `null`, `New`, `Ready`, `Running`, `Waiting/Blocked`, and `Terminated`.
   - Unknown/unrecognized event strings and invalid states.
   - Verification that invalid events return `ok: false`, preserve state (`to === from`), include a clear human-readable `reason`, and return the exact `validNextEvents` array.
3. **Process Lifecycle Wrapper (`createProcess` & `applyProcessEvent`):**
   - Creating a process initializes `state: 'New'` with an initial `create` history entry.
   - Valid `applyProcessEvent` calls return a new immutable process object without mutating the input process.
   - Invalid `applyProcessEvent` calls return the untouched process state and surface `reason` + `validNextEvents`.

## Commands
- `npm test` — Runs Vitest once (`vitest run`) and reports every test case.
- `npm run lint` — Runs ESLint across all JS/JSX files.
- `npm run build` — Verifies Vite production bundling succeeds cleanly.
