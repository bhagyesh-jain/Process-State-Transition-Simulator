# CacheOS — Process Lifecycle Lab

**Group:** G3 | **Team:** Cache  
**Topic:** Visual Operating System Process State Transition Simulator

CacheOS is an interactive, browser-based OS process lifecycle laboratory built with Vite, React, JavaScript, and Tailwind CSS. It models the 5-state process lifecycle (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`) driven by 7 kernel events (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`), enforcing strict transition validation in a pure JavaScript engine.

## Design Direction
- **Theme:** Pastel Kernel / Cache Steps — warm chalk paper canvas with stepped pixel accents, crisp ink borders, high-contrast pastel state chambers, and monospace telemetry.
- **Layout:** Asymmetric interlocking bento architecture featuring a tall central CPU (`Running`) chamber, side `Ready` queue, process details & action controls, and a bottom chronological event timeline.

## Architecture Overview
- `src/engine/` — Pure JavaScript finite state machine (`processStateMachine.js`) decoupled from React. Validates transitions and returns clear explanations + allowed next events for invalid actions.
- `src/styles/` — Design tokens (`tokens.css`) and Tailwind CSS entry (`index.css`) implementing the Pastel Kernel / Cache Steps palette, typography, and stepped borders.
- `tests/` — Exhaustive unit tests covering every valid `(state, event)` pair and every invalid `(state, event)` combination.

## Scripts (Phase 1)
```bash
npm run lint     # ESLint checks across source and test files
npm test         # Vitest unit suite for the state-machine engine
npm run build    # Production Vite bundle verification
```
