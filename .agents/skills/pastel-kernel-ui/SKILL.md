---
name: pastel-kernel-ui
description: Visual and layout standards for building Phase 2 CacheOS bento chambers and process cards.
---

# Pastel Kernel UI Skill

## Chamber Hierarchy
1. **Ready Queue (Side Panel):** Mint Cache (`--state-ready-bg`), vertical FIFO list of queued process cards.
2. **CPU / Running Chamber (Tall Central Hero):** Butter Pulse (`--state-running-bg`), prominent center slot showing the active running process and core telemetry.
3. **New & Waiting/Blocked Chambers (Asymmetric Bento Slots):** Sky Mist (`--state-new-bg`) and Apricot Wait (`--state-waiting-bg`) flanking/interlocking around the CPU core.
4. **Terminated & Details/Actions Panel:** Rose Chalk (`--state-terminated-bg`) archive + control panel with event trigger buttons and live invalid-event feedback banner.
5. **Event Timeline (Bottom Strip):** Recessed `--surface-step` horizontal log strip showing chronological `(from -> to)` transitions with `tabular-nums` timestamps.

## Motion Rules
- Use `motion` (`layoutId`) for process-card movement between chambers.
- Use Anime.js v4 only if SVG connector path drawing is needed.
- Always disable/simplify movement when `prefers-reduced-motion: reduce` is active.
