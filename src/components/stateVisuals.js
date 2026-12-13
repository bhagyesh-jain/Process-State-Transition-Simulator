import { PROCESS_STATES } from '../engine/processStateMachine.js';

export const STATE_VISUALS = {
  [PROCESS_STATES.NEW]: {
    bg: 'var(--state-new-bg)',
    border: 'var(--state-new-border)',
    ink: 'var(--state-new-ink)',
    shortTag: 'NEW',
    emptyText: 'No newly created processes. Spawn one above.',
    subtitle: 'Admission Staging',
  },
  [PROCESS_STATES.READY]: {
    bg: 'var(--state-ready-bg)',
    border: 'var(--state-ready-border)',
    ink: 'var(--state-ready-ink)',
    shortTag: 'RDY',
    emptyText: 'Ready queue is empty. Admit a New process or finish I/O.',
    subtitle: 'FIFO Queue Order',
  },
  [PROCESS_STATES.RUNNING]: {
    bg: 'var(--state-running-bg)',
    border: 'var(--state-running-border)',
    ink: 'var(--state-running-ink)',
    shortTag: 'RUN',
    emptyText: 'CPU is idle. Dispatch the head of the Ready queue.',
    subtitle: 'Single-Core CPU Slot',
  },
  [PROCESS_STATES.WAITING]: {
    bg: 'var(--state-waiting-bg)',
    border: 'var(--state-waiting-border)',
    ink: 'var(--state-waiting-ink)',
    shortTag: 'WAIT',
    emptyText: 'No blocked processes waiting on I/O.',
    subtitle: 'Blocked on I/O',
  },
  [PROCESS_STATES.TERMINATED]: {
    bg: 'var(--state-terminated-bg)',
    border: 'var(--state-terminated-border)',
    ink: 'var(--state-terminated-ink)',
    shortTag: 'DONE',
    emptyText: 'No terminated processes yet.',
    subtitle: 'Exited Lifecycle',
  },
};
