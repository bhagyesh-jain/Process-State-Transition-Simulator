# Layout Reference — Asymmetric Interlocking Bento Grid

Target workspace layout for Phase 2 (desktop >= 1024px, collapses cleanly to stacked flow on mobile):

```text
+-------------------------------------------------------------------+
| Header: CacheOS — Process Lifecycle Lab    [New Process] [Reset]  |
+------------------+-------------------------+----------------------+
| NEW CHAMBER      |                         | DETAILS & ACTIONS    |
| (Sky Mist)       |   CPU / RUNNING         | Selected Process PCB |
| [P2]             |   CHAMBER               | Event Buttons (7)    |
+------------------+   (Butter Pulse, Tall)  | Feedback / Valid     |
| READY QUEUE      |                         | Next Events Banner   |
| (Mint Cache)     |        [ P1 ]           +----------------------+
| [P3] [P4]        |                         | WAITING / BLOCKED    |
|                  |   Core Cycle / Ticks    | (Apricot Wait) [P5]  |
+------------------+-------------------------+----------------------+
| TERMINATED BIN (Rose Chalk) | EVENT TIMELINE (Bottom Stepped Bar) |
| [P0]                        | #1 create -> New | #2 admit -> ...  |
+-----------------------------+-------------------------------------+
```

## Alignment & Proportions
- Left-aligned technical labels and monospace PIDs (`tabular-nums`).
- Tall central CPU/Running chamber spans two bento rows so the active CPU slot visually anchors the diagram.
- Stepped/pixel grid background (`--surface-step` pattern) sits behind the bento gaps so the interlocking structure feels like hardware cache steps.
