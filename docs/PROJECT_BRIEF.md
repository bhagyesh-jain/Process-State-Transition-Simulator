# Project Brief — CacheOS: Process Lifecycle Lab

- **Group:** G3
- **Team:** Cache
- **Topic:** Process State Transition Simulator
- **Target Audience:** OS students, lab evaluators, and instructors demonstrating process scheduling & lifecycle transitions.

## Problem Statement
Operating system process lifecycles are often taught via static textbook diagrams. Students struggle to see why certain transitions are forbidden (e.g., why a `Waiting/Blocked` process cannot jump straight to `Running`, or why a `Ready` process cannot issue an `I/O request` before being dispatched).

## Core Objectives
1. **Interactive State Machine:** Model the 5 classic OS states (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`) and 7 lifecycle events (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`).
2. **Strict Guardrails with Clear Feedback:** Enforce valid transitions in pure JavaScript. Whenever an invalid event is triggered, explain *why* it is invalid in plain language and list the valid next events for the current state.
3. **Tactile Visual Identity:** Present the simulator as a **Technical Blueprint** systems-engineering lab — off-white drafting paper, ink navy typography, restrained state accents, tall central CPU chamber, side Ready queue, inspectable process details/actions, and bottom event timeline — avoiding pastel candy fills, generic dark-mode SaaS tropes, purple gradients, and uniform glass cards.
4. **Zero Backend Footprint:** Run 100% in the browser with no login, database, or external API.

## Delivery Phases
- **Phase 1:** Project context & documentation, Vite + React + JS + Tailwind scaffold, design tokens, pure JS state-machine engine, and full transition test suite.
- **Phase 2:** Full asymmetric bento simulator UI (`Simulate`), `motion` process-card transitions, FIFO Ready queue & single-CPU enforcement, and accessibility polish.
- **Phase 2.5 (Current):** Technical Blueprint retheme plus interactive `Learn Map` (SVG flowchart with Anime.js v4 token motion & pan/zoom) and guided `Story Mode` following `P1`.
