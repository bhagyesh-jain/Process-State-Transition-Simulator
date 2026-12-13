---
name: pastel-kernel-ui
description: Visual and layout standards for Technical Blueprint CacheOS chambers, process cards, Learn Map, and Story Mode.
---

# Technical Blueprint UI Skill (formerly Pastel Kernel)

## Chamber Hierarchy
1. **Left Column (`New` + `Ready` FIFO Queue):** White blueprint panels with steel-blue (`New`) and teal (`Ready`) left accent bars.
2. **Centre Hero (`CPU / Running`):** Tall central rack chamber with subtle measurement ticks and amber accent header.
3. **Right Column (`Waiting/Blocked`, `Terminated`, `Selected Process`):** Violet-slate (`Waiting/Blocked`), muted red-grey (`Terminated`), and PCB inspector card.
4. **Bottom Dock (`Kernel Event Controls` + `Event Log Timeline`):** 6 active buttons, `aria-live="polite"` feedback card, and horizontal chronological log strip.

## Motion Rules
- Use `motion` (`layoutId`) for process-card movement between chambers.
- Use `animejs` v4 (`svg.createMotionPath`) for Learn Map SVG token travel, with `revert()` cleanup on unmount.
- Respect `prefers-reduced-motion` across both `motion` and `animejs`.
