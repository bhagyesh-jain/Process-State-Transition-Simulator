# Component Reference — Process Cards & State Chambers

## Process Card (`ProcessCard` — Phase 2)
- Displays: PID (`P1` in `JetBrains Mono` + `tabular-nums`), process name, current state pill, and step counter.
- Movement: Uses `motion.div` with `layoutId={process.pid}` so transitioning between chambers animates smoothly along the grid.
- Accessibility: Selectable via `<button>` with `aria-pressed` and `:focus-visible` ring.

## State Chamber (`StateChamber` — Phase 2)
- Each chamber renders its pastel token background, 2px `--border-ink` outline, hard stepped shadow (`2px 2px 0 var(--shadow-step)`), and active count badge.
- Tall central `Running` chamber highlights whether the CPU is idle or executing a process.

## Action Panel & Invalid Feedback (`ControlPanel` — Phase 2)
- Renders the 7 lifecycle event buttons (`create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`).
- Clicking any invalid event displays an `aria-live="polite"` Coral Alert banner showing the exact `reason` returned by `transitionState` / `applyProcessEvent` and highlights `validNextEvents`.
