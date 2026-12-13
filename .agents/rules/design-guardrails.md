# Rule: Pastel Kernel Design Guardrails

- Never use raw hex colors inside React JSX or component CSS; reference `var(--...)` tokens from `src/styles/tokens.css`.
- Do not use purple gradients, generic dark-mode SaaS cards, or identical glassmorphic panels.
- Keep asymmetric interlocking bento geometry with crisp 2px ink borders (`--border-ink`) and stepped pixel/offset accents (`--shadow-step`).
- Honor `prefers-reduced-motion`, `:focus-visible` outlines, semantic `<button>` elements, and >= 4.5:1 contrast.
