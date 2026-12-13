# Design System — Technical Blueprint

## Visual Direction
**Technical Blueprint** frames CacheOS as a serious third-year systems-engineering laboratory instrument: off-white drafting paper (`#F5F7FA`) ruled with major/minor blueprint grid lines, ink-navy typography, white and light blue-grey panels, thin crisp borders, corner registration marks, and measurement ticks. Every pairing maintains >= 4.5:1 WCAG AA contrast.

## Core Palette Tokens
| Token | Hex | Role |
|-------|-----|------|
| `--surface-canvas` | `#F5F7FA` | Off-white engineering paper ground |
| `--surface-step` | `#EDF2F8` | Light blue-grey control & timeline track |
| `--surface-panel-alt` | `#F8FAFD` | Recessed panel surface |
| `--surface-card` | `#FFFFFF` | Primary blueprint panel surface |
| `--grid-minor` / `--grid-major` | `#E3EAF3` / `#CCD7E6` | 24px minor / 120px major blueprint grid |
| `--ink-primary` | `#0F1E36` | Ink navy headings, labels, PIDs |
| `--ink-secondary` | `#43536D` | Slate metadata & annotations |
| `--border-ink` | `#1B3256` | Crisp technical registration borders |
| `--border-subtle` | `#9FB1C8` | Hairline structural grid dividers |

## Restrained State Accents (Left/Top Bar + Mono Badge Tint / Ink)
| State | Accent (`--state-*-border`) | Subtle Tint (`--state-*-bg`) | Ink (`--state-*-ink`) |
|-------|-----------------------------|------------------------------|-----------------------|
| `New` (Steel Blue) | `#235B96` | `#EEF4FB` | `#133457` |
| `Ready` (Teal / Green) | `#0F766E` | `#EDF7F5` | `#0B4A45` |
| `Running` (Amber / Orange) | `#B85D08` | `#FFF6EA` | `#5E2F02` |
| `Waiting/Blocked` (Violet / Slate) | `#5B4B96` | `#F3F1FA` | `#2D2357` |
| `Terminated` (Muted Red / Grey) | `#943B43` | `#FBF1F2` | `#541F24` |
| `Error / Invalid` | `#B42318` | `#FDF2F2` | `#611510` |

## Typography
- **UI & Headings:** `IBM Plex Sans` (`--font-sans`), strong weight contrast, `text-wrap: balance` on headings.
- **Telemetry & Identifiers:** `JetBrains Mono` (`--font-mono`) with `font-variant-numeric: tabular-nums` for PIDs, coordinates, ticks, and state tags.

## Anti-Patterns
- **Avoid:** Pastel candy fills, playful stickers, purple gradients, dark-mode SaaS glow cards, blurred glassmorphism, and `transition: all`.
