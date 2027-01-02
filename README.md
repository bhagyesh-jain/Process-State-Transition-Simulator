# CacheOS — Process Lifecycle Lab

**Group:** G3 | **Team:** Cache
**Topic:** Process State Transition Simulator
**Subject:** Operating System (CSIT-502) — OS Innovative Practice Assignment
**Faculty:** Prof. Shruti Lashkari

**Team members:**
- Kushagra Singh Tomar
- Bhagyesh Jain
- Harshit Singhi
- Aanchal Gupta

**Live demo:** https://bhagyesh-jain.github.io/Process-State-Transition-Simulator/ (mirror: https://kushagra31-coder.github.io/Process-State-Transition-Simulator/)
**Repository:** https://github.com/kushagra31-coder/Process-State-Transition-Simulator
**Original team repository:** https://github.com/bhagyesh-jain/Process-State-Transition-Simulator

CacheOS is an interactive, animated, browser-based OS process lifecycle laboratory built with Vite, React, JavaScript, and Tailwind CSS. It models the 5-state process lifecycle (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`) driven by 7 kernel events (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`), enforcing strict transition validation in a pure JavaScript engine. Multiple processes run against a single CPU with a FIFO Ready queue; invalid transitions are blocked with a plain-English explanation of the kernel rule and the list of valid next events.

## Modes
- **Simulate** — interactive lifecycle lab: create processes, select a card, trigger kernel events. Events valid for the selected process are highlighted; invalid ones stay clickable so the blocking rule is shown. Includes PCB inspector, success/blocked feedback banner, and a chronological event timeline.
- **Learn Map** — interactive SVG state-transition diagram with pan/zoom and animated token movement along transition paths.
- **Story Mode** — guided step-by-step walkthrough of process `P1` from admission through I/O wait, time-slice preemption, and exit.

## Design Direction
- **Theme:** Technical Blueprint — off-white engineering drafting paper (`#F5F7FA`) with major/minor blueprint grid lines, ink navy typography, thin crisp borders, technical corner ticks, and colour-coded state chambers (each state keeps one colour across chambers, cards, legend, and controls).
- **Layout:** Asymmetric interlocking bento architecture featuring a tall central CPU (`Running`) chamber with a live executing indicator, left `New` & `Ready` FIFO queue with visible queue positions, right `Waiting/Blocked`, `Terminated`, & PCB inspector, and bottom event controls + chronological timeline. Header carries the topic, team, and faculty; a lifecycle legend strip shows every state with live counts.

## Architecture Overview
- `src/engine/` — Pure JavaScript finite state machine (`processStateMachine.js`) and multi-process coordinator (`processSimulator.js`), decoupled from React. Validates transitions and returns clear explanations + allowed next events for invalid actions.
- `src/styles/` — Design tokens (`tokens.css`) and Tailwind CSS entry (`index.css`) implementing the Technical Blueprint palette, typography, and stepped borders.
- `tests/` — Exhaustive unit tests covering every valid `(state, event)` pair and every invalid `(state, event)` combination.

## Run Locally
```bash
npm ci            # install dependencies
npm run dev       # start the Vite dev server
npm run lint      # ESLint checks across source and test files
npm test          # Vitest unit suite for the state-machine engine
npm run build     # production build into dist/
```

## Deployment (GitHub Pages)
The production build (`dist/`) is published on the `gh-pages` branch and served by GitHub Pages. The Vite `base` is set to `'./'` so asset paths work under the repository sub-path.

To redeploy after changes: `npm run build`, then publish the contents of `dist/` to the `gh-pages` branch root.
