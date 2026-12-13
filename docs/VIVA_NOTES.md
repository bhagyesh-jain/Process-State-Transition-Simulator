# Viva Defense Notes — CacheOS (Group G3 / Team Cache)

## 1. What is CacheOS in one sentence?
CacheOS is a pure client-side OS process lifecycle simulator that models how an operating system kernel moves a process across 5 states (`New`, `Ready`, `Running`, `Waiting/Blocked`, `Terminated`) using 7 kernel events while blocking illegal jumps with clear explanations.

## 2. Why are there 5 states instead of 3?
- `New` separates process creation (allocating PCB/resources) from being ready to run.
- `Waiting/Blocked` separates processes waiting for slow I/O (disk, network, user input) from `Ready` processes that only need CPU time.
- `Terminated` retains exit status briefly before PCB cleanup.

## 3. Why can't a process go from `Waiting/Blocked` straight to `Running`?
Because CPU scheduling only picks from the `Ready` queue. Once I/O finishes (`I/O complete`), the process must wait its turn in `Ready` before the dispatcher assigns it to the CPU (`dispatch`).

## 4. Why can't a `Ready` process trigger `I/O request` or `timeout`?
A `Ready` process is not executing instructions on the CPU yet—only a `Running` process can exhaust a time quantum (`timeout`), request I/O (`I/O request`), or finish (`exit`).

## 5. How is the engine structured in code?
- A plain JavaScript lookup table (`TRANSITION_TABLE`) maps each `state` to its allowed `{ event: nextState }` pairs.
- `transitionState(currentState, event)` checks the table:
  - If `(currentState, event)` exists, it returns `{ ok: true, from, event, to, reason, validNextEvents }`.
  - If not, it leaves the state unchanged and returns `{ ok: false, from, event, to: currentState, reason, validNextEvents }` explaining why the event is invalid and what events *are* allowed next.
- Because the engine has zero React imports, it can be tested standalone with Vitest and reused by any UI.
