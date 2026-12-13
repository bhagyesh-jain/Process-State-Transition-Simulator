# CacheOS — Process Lifecycle Lab

**Group:** G3 | **Team:** Cache  
**Topic:** Visual Operating System Process State Transition Simulator

CacheOS is an interactive, browser-based OS process lifecycle laboratory built with Vite, React, JavaScript, and Tailwind CSS. It models the 5-state process lifecycle (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`) driven by 7 kernel events (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`), enforcing strict transition validation in a pure JavaScript engine.

## Design Direction
- **Theme:** Technical Blueprint — off-white engineering drafting paper (`#F5F7FA`) with major/minor blueprint grid lines, ink navy typography, thin crisp borders, technical corner ticks, and restrained state accents.
- **Modes:** `Simulate` (interactive bento lifecycle lab), `Learn Map` (interactive SVG state-transition diagram with pan/zoom and token animation), and `Story Mode` (guided step-by-step walkthrough of `P1`).
- **Layout:** Asymmetric interlocking bento architecture featuring a tall central CPU (`Running`) chamber, left `New` & `Ready` FIFO queue, right `Waiting/Blocked`, `Terminated`, & PCB inspector, and bottom event controls + chronological timeline.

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
