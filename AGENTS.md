# AGENTS.md — CacheOS Process Lifecycle Lab

## Project Identity
- **Project:** CacheOS — Process Lifecycle Lab
- **Group:** G3 | **Team:** Cache
- **Topic:** OS Process State Transition Simulator
- **Stack:** Vite + React + JavaScript + Tailwind CSS (v4)
- **Animation Stack:** `motion` for process-card movement; `animejs` v4 for Learn Map SVG path drawing / token motion.
- **Constraints:** No backend, no login, no database. Pure client-side simulation.

## Engineering Rules
1. **Engine Purity:** Keep all process state-machine rules in `src/engine/` as pure JavaScript with zero React, DOM, or browser dependencies.
2. **Strict Transition Enforcement:** Every state transition must pass through the engine. Invalid transitions must never mutate state; they must return a human-readable `reason` and the exact `validNextEvents` list.
3. **Minimalism (Ponytail Full):** Write the smallest clean solution that covers all requirements and edge cases. Avoid premature abstractions, dead options, or speculative complexity.
4. **Design Fidelity (Technical Blueprint):**
   - Use semantic CSS custom properties from `src/styles/tokens.css`. Never hardcode raw hex values in components.
   - Off-white engineering paper with subtle blueprint grid, ink navy/slate text, white and light blue-grey panels, thin crisp borders, technical corner marks, measurement ticks, and restrained state accents.
   - Asymmetric interlocking bento layout: tall central CPU/Running chamber, side Ready queue, details/actions panel, and bottom event timeline.
   - No pastel candy panels, no generic dark AI SaaS aesthetics, no purple gradients, and no identical glassmorphic cards.
5. **Accessibility & Web Guidelines:**
   - Maintain WCAG AA contrast (>= 4.5:1) between surfaces and ink navy text.
   - Use semantic `<button>` elements, visible `:focus-visible` rings, `tabular-nums` for PIDs/ticks, and honor `prefers-reduced-motion`.

## Required Verification Before Any Phase Completion
Run and verify clean output for:
- `npm run lint`
- `npm test`
- `npm run build`
