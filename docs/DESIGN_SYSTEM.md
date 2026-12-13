# Design System — Pastel Kernel / Cache Steps

## Visual Direction
**Pastel Kernel / Cache Steps** combines warm chalk drafting-paper surfaces with crisp 2px kernel-ink borders, subtle stepped/pixel background motifs, and distinct pastel state chambers. Every color pairing is calibrated for >= 4.5:1 WCAG AA text contrast.

## Core Palette Tokens
| Token | Hex | Role |
|-------|-----|------|
| `--surface-canvas` | `#FBF9F4` | Warm chalk paper page ground |
| `--surface-step` | `#F3EFE6` | Recessed stepped background & timeline track |
| `--surface-card` | `#FFFFFF` | Primary panel surface |
| `--ink-primary` | `#181A1F` | Primary headings, labels, PIDs |
| `--ink-secondary` | `#4B5160` | Supporting descriptions & metadata |
| `--border-ink` | `#1E222B` | Crisp structural chamber borders |
| `--shadow-step` | `#D7D0C1` | Hard 2px–3px stepped offset shadow |

## State Chamber Tokens (Pastel Fill / Crisp Border / High-Contrast Ink)
| State | Fill (`--state-*-bg`) | Border (`--state-*-border`) | Ink (`--state-*-ink`) |
|-------|------------------------|-----------------------------|-----------------------|
| `New` | `#DDF0FF` (Sky Mist) | `#2F74B5` | `#0E3254` |
| `Ready` | `#D8F5E3` (Mint Cache) | `#247D4C` | `#0D3A21` |
| `Running` | `#FFF0C2` (Butter Pulse) | `#B87B0A` | `#472E00` |
| `Waiting/Blocked` | `#EAE4FF` (Lavender Wait) | `#5E4FA2` | `#231A52` |
| `Terminated` | `#FADCE6` (Soft Pink) | `#A13E60` | `#4A1427` |
| `Error / Invalid` | `#FFD6D6` (Coral Alert) | `#B83232` | `#571010` |

## Typography
- **UI & Headings:** `IBM Plex Sans` (`--font-sans`), sentence case for controls, `text-wrap: balance` on headings.
- **Telemetry & Identifiers:** `JetBrains Mono` (`--font-mono`) with `font-variant-numeric: tabular-nums` for PIDs, event names, and step counters.

## Layout & Anti-Patterns
- **Layout:** Asymmetric interlocking bento grid — Ready queue on the side, tall central CPU/Running chamber, process details & action panel, and bottom chronological event timeline.
- **Avoid:** Purple gradients, dark-mode SaaS glow cards, uniform blurred glassmorphism, and `transition: all`.
