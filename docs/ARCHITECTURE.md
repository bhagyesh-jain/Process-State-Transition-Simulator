# Architecture — CacheOS

## Separation of Concerns
CacheOS strictly separates **kernel simulation logic** from **React presentation**:

```text
+-------------------------------------------------------+
|  React UI Layer (Phase 2)                             |
|  Bento Chambers, Controls, Motion Cards, Timeline     |
+---------------------------+---------------------------+
                            | dispatches events / reads state
                            v
+-------------------------------------------------------+
|  Pure JS Engine (src/engine/processStateMachine.js)   |
|  - States & Events constants                          |
|  - Transition Table (lookup map)                      |
|  - transitionState(currentState, event)               |
|  - createProcess(...) & applyProcessEvent(...)        |
+-------------------------------------------------------+
```

## Module Responsibilities (Phase 1)
1. `src/engine/processStateMachine.js`
   - Zero framework imports (`react`, `window`, `document` are never referenced).
   - Exports `PROCESS_STATES`, `PROCESS_EVENTS`, `TRANSITION_TABLE`, `getValidEvents`, `canTransition`, `transitionState`, `createProcess`, and `applyProcessEvent`.
   - Deterministic and immutable: `applyProcessEvent` never mutates the input process object; invalid events return the exact original process reference alongside `ok: false`, a descriptive `reason`, and `validNextEvents`.
2. `src/styles/tokens.css` & `src/index.css`
   - Defines all CSS custom properties (`--surface-*`, `--state-*`, `--ink-*`, `--font-*`, `--radius-*`) and maps them into Tailwind v4 `@theme`.
3. `src/App.jsx`
   - Phase 1 verification shell displaying the theme tokens and engine readiness without jumping ahead to the full Phase 2 UI.
