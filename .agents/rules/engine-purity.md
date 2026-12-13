# Rule: Engine Purity & Strict Transitions

- All OS process state-machine logic lives in `src/engine/`.
- Files under `src/engine/` MUST NOT import `react`, `react-dom`, `motion`, or access DOM/browser globals (`window`, `document`).
- Every state change MUST go through `transitionState` or `applyProcessEvent`.
- Invalid transitions MUST return `{ ok: false, reason, validNextEvents }` with a plain-English reason and exact array of allowed events—never silently ignore or throw.
