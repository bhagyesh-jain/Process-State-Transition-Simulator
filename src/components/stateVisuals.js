import { PROCESS_STATES } from '../engine/processStateMachine.js';

export const STATE_VISUALS = {
  [PROCESS_STATES.NEW]: {
    bg: 'var(--state-new-bg)',
    border: 'var(--state-new-border)',
    ink: 'var(--state-new-ink)',
    code: 'S0',
    shortTag: 'NEW',
    emptyText: 'No newly spawned processes. Create one above.',
    subtitle: 'Admission Staging',
  },
  [PROCESS_STATES.READY]: {
    bg: 'var(--state-ready-bg)',
    border: 'var(--state-ready-border)',
    ink: 'var(--state-ready-ink)',
    code: 'S1',
    shortTag: 'RDY',
    emptyText: 'Ready queue empty. Admit a New process or finish I/O.',
    subtitle: 'FIFO Queue Order',
  },
  [PROCESS_STATES.RUNNING]: {
    bg: 'var(--state-running-bg)',
    border: 'var(--state-running-border)',
    ink: 'var(--state-running-ink)',
    code: 'S2',
    shortTag: 'RUN',
    emptyText: 'CPU idle. Dispatch the head of the Ready queue.',
    subtitle: 'Single-Core Execution Unit',
  },
  [PROCESS_STATES.WAITING]: {
    bg: 'var(--state-waiting-bg)',
    border: 'var(--state-waiting-border)',
    ink: 'var(--state-waiting-ink)',
    code: 'S3',
    shortTag: 'WAIT',
    emptyText: 'No blocked processes awaiting I/O.',
    subtitle: 'Blocked on I/O Device',
  },
  [PROCESS_STATES.TERMINATED]: {
    bg: 'var(--state-terminated-bg)',
    border: 'var(--state-terminated-border)',
    ink: 'var(--state-terminated-ink)',
    code: 'S4',
    shortTag: 'EXIT',
    emptyText: 'No terminated processes logged.',
    subtitle: 'Exited Lifecycle',
  },
};
