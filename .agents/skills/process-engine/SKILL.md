---
name: process-engine
description: Reference guide for modifying or extending the CacheOS pure JS process state-machine engine.
---

# Process Engine Skill

## Canonical States & Events
- **States:** `New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`
- **Events:** `create`, `admit`, `dispatch`, `timeout`, `I/O request`, `I/O complete`, `exit`

## Extending Rules Safely
1. Update `TRANSITION_TABLE` in `src/engine/processStateMachine.js`.
2. Add or refine state-specific rejection explanations in `INVALID_REASON_HINTS`.
3. Update `tests/processStateMachine.test.js` so every `(state, event)` matrix cell remains explicitly verified.
4. Run `npm test` and `npm run lint` after every change.
