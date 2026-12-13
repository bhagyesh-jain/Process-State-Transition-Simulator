import {
  PROCESS_EVENTS,
  PROCESS_STATES,
  getValidEvents,
  transitionState,
} from '../engine/processStateMachine.js';

export const EVENT_PLAIN_LABELS = Object.freeze({
  [PROCESS_EVENTS.CREATE]: 'Spawn a new process',
  [PROCESS_EVENTS.ADMIT]: 'Allow it into the queue',
  [PROCESS_EVENTS.DISPATCH]: 'Give it the CPU',
  [PROCESS_EVENTS.TIMEOUT]: 'Time slice over, back to queue',
  [PROCESS_EVENTS.IO_REQUEST]: 'Needs disk/printer/network',
  [PROCESS_EVENTS.IO_COMPLETE]: 'Device work finished',
  [PROCESS_EVENTS.EXIT]: 'Process finished',
});

export const STATE_GUIDE = Object.freeze({
  [PROCESS_STATES.NEW]: {
    state: PROCESS_STATES.NEW,
    meaning:
      'The OS has just created the process and initialized its Process Control Block (PCB), before placing it in the scheduling queue.',
    analogy: 'Person entered the building.',
    commonMistake:
      'Trying to Dispatch directly from New to Running — a process must pass Admit into Ready first.',
    validNextEvents: getValidEvents(PROCESS_STATES.NEW),
  },
  [PROCESS_STATES.READY]: {
    state: PROCESS_STATES.READY,
    meaning:
      'The process is loaded in memory and waiting in FIFO order for an available CPU core.',
    analogy: 'Waiting in queue for the officer (CPU).',
    commonMistake:
      'Triggering I/O Request or Timeout from Ready — only a Running process on the CPU can issue those.',
    validNextEvents: getValidEvents(PROCESS_STATES.READY),
  },
  [PROCESS_STATES.RUNNING]: {
    state: PROCESS_STATES.RUNNING,
    meaning:
      'The CPU core is actively executing the instructions of this process right now.',
    analogy: 'The officer (CPU) is serving them.',
    commonMistake:
      'Trying to Dispatch another process while the CPU is busy, or clicking Admit on a Running process.',
    validNextEvents: getValidEvents(PROCESS_STATES.RUNNING),
  },
  [PROCESS_STATES.WAITING]: {
    state: PROCESS_STATES.WAITING,
    meaning:
      'Execution paused while the process waits for slow I/O (disk read, printer, or network response).',
    analogy: 'Sent to another desk (device) for documents (I/O).',
    commonMistake:
      'Assuming I/O Complete jumps straight to Running — the process must wait its turn in Ready first.',
    validNextEvents: getValidEvents(PROCESS_STATES.WAITING),
  },
  [PROCESS_STATES.TERMINATED]: {
    state: PROCESS_STATES.TERMINATED,
    meaning:
      'The process finished execution (or exited) and the kernel is reclaiming its memory and PCB.',
    analogy: 'Work finished, person leaves.',
    commonMistake:
      'Attempting to Admit or Dispatch a Terminated process — Terminated is a permanent end state.',
    validNextEvents: getValidEvents(PROCESS_STATES.TERMINATED),
  },
});

export const LEARN_MAP_NODES = [
  {
    state: PROCESS_STATES.NEW,
    x: 120,
    y: 165,
    w: 168,
    h: 86,
    code: 'S0',
    analogyShort: 'Entered building',
  },
  {
    state: PROCESS_STATES.READY,
    x: 365,
    y: 165,
    w: 170,
    h: 86,
    code: 'S1',
    analogyShort: 'Waiting in queue',
  },
  {
    state: PROCESS_STATES.RUNNING,
    x: 625,
    y: 165,
    w: 184,
    h: 86,
    code: 'S2',
    analogyShort: 'Officer serving',
  },
  {
    state: PROCESS_STATES.WAITING,
    x: 420,
    y: 385,
    w: 204,
    h: 86,
    code: 'S3',
    analogyShort: 'At document desk',
  },
  {
    state: PROCESS_STATES.TERMINATED,
    x: 755,
    y: 385,
    w: 184,
    h: 86,
    code: 'S4',
    analogyShort: 'Work finished',
  },
];

export const LEARN_MAP_EDGES = [
  {
    id: 'edge-create',
    from: null,
    to: PROCESS_STATES.NEW,
    event: PROCESS_EVENTS.CREATE,
    label: 'Create',
    d: 'M 36 208 L 116 208',
    labelX: 74,
    labelY: 192,
    transition: transitionState(null, PROCESS_EVENTS.CREATE),
  },
  {
    id: 'edge-admit',
    from: PROCESS_STATES.NEW,
    to: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.ADMIT,
    label: 'Admit',
    d: 'M 288 208 L 361 208',
    labelX: 325,
    labelY: 192,
    transition: transitionState(PROCESS_STATES.NEW, PROCESS_EVENTS.ADMIT),
  },
  {
    id: 'edge-dispatch',
    from: PROCESS_STATES.READY,
    to: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.DISPATCH,
    label: 'Dispatch',
    d: 'M 535 208 L 621 208',
    labelX: 578,
    labelY: 192,
    transition: transitionState(PROCESS_STATES.READY, PROCESS_EVENTS.DISPATCH),
  },
  {
    id: 'edge-timeout',
    from: PROCESS_STATES.RUNNING,
    to: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.TIMEOUT,
    label: 'Timeout',
    d: 'M 696 165 Q 576 90 456 161',
    labelX: 576,
    labelY: 118,
    transition: transitionState(PROCESS_STATES.RUNNING, PROCESS_EVENTS.TIMEOUT),
  },
  {
    id: 'edge-io-request',
    from: PROCESS_STATES.RUNNING,
    to: PROCESS_STATES.WAITING,
    event: PROCESS_EVENTS.IO_REQUEST,
    label: 'I/O Request',
    d: 'M 688 251 Q 666 338 627 402',
    labelX: 706,
    labelY: 332,
    transition: transitionState(PROCESS_STATES.RUNNING, PROCESS_EVENTS.IO_REQUEST),
  },
  {
    id: 'edge-io-complete',
    from: PROCESS_STATES.WAITING,
    to: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.IO_COMPLETE,
    label: 'I/O Complete',
    d: 'M 468 385 Q 415 316 432 255',
    labelX: 374,
    labelY: 322,
    transition: transitionState(PROCESS_STATES.WAITING, PROCESS_EVENTS.IO_COMPLETE),
  },
  {
    id: 'edge-exit',
    from: PROCESS_STATES.RUNNING,
    to: PROCESS_STATES.TERMINATED,
    event: PROCESS_EVENTS.EXIT,
    label: 'Exit',
    d: 'M 760 251 Q 832 308 846 381',
    labelX: 856,
    labelY: 312,
    transition: transitionState(PROCESS_STATES.RUNNING, PROCESS_EVENTS.EXIT),
  },
];

export const INVALID_JUMP_EXAMPLES = [
  {
    id: 'invalid-new-running',
    title: 'Blocked Jump: New ✕ Running',
    from: PROCESS_STATES.NEW,
    to: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.DISPATCH,
    d: 'M 204 165 Q 458 18 714 161',
    crossX: 458,
    crossY: 91,
    simpleReason:
      'A newly created process has not been admitted into the Ready queue yet, so the CPU scheduler cannot pick it.',
    transition: transitionState(PROCESS_STATES.NEW, PROCESS_EVENTS.DISPATCH),
  },
  {
    id: 'invalid-waiting-running',
    title: 'Blocked Jump: Waiting/Blocked ✕ Running',
    from: PROCESS_STATES.WAITING,
    to: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.DISPATCH,
    d: 'M 548 385 Q 596 300 648 255',
    crossX: 598,
    crossY: 312,
    simpleReason:
      'Once device I/O finishes, the process must enter the Ready queue via I/O Complete and wait its turn for the CPU.',
    transition: transitionState(PROCESS_STATES.WAITING, PROCESS_EVENTS.DISPATCH),
  },
];

const STORY_SCRIPT = [
  {
    id: 'meet-p1',
    title: 'Meet P1',
    prevState: null,
    event: null,
    state: null,
    sentence:
      'P1 is a new program about to enter the operating system building for execution.',
    technicalTerm: 'Program Binary → Pre-Process Entry',
  },
  {
    id: 'created-new',
    title: 'Created / New',
    prevState: null,
    event: PROCESS_EVENTS.CREATE,
    state: PROCESS_STATES.NEW,
    sentence:
      'The kernel creates P1 and assigns it a Process Control Block — like a visitor entering the building.',
    technicalTerm: 'PCB Allocation & PID Assignment',
  },
  {
    id: 'admitted-ready',
    title: 'Admitted / Ready',
    prevState: PROCESS_STATES.NEW,
    event: PROCESS_EVENTS.ADMIT,
    state: PROCESS_STATES.READY,
    sentence:
      'The long-term scheduler admits P1 into the Ready queue so it can wait in line for the CPU.',
    technicalTerm: 'Long-Term Admission (New → Ready)',
  },
  {
    id: 'dispatched-running-1',
    title: 'Dispatched / Running',
    prevState: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.DISPATCH,
    state: PROCESS_STATES.RUNNING,
    sentence:
      'The CPU becomes free and dispatches P1 from the front of the queue onto the core.',
    technicalTerm: 'CPU Dispatch & Context Switch',
  },
  {
    id: 'io-request-waiting',
    title: 'I/O Request / Waiting',
    prevState: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.IO_REQUEST,
    state: PROCESS_STATES.WAITING,
    sentence:
      'P1 needs a file from disk, so it leaves the CPU and waits at the I/O desk while other tasks run.',
    technicalTerm: 'Blocking System Call (I/O Wait)',
  },
  {
    id: 'io-complete-ready',
    title: 'I/O Complete / Ready',
    prevState: PROCESS_STATES.WAITING,
    event: PROCESS_EVENTS.IO_COMPLETE,
    state: PROCESS_STATES.READY,
    sentence:
      'The disk finishes delivering the data, so P1 moves back into the Ready queue to wait its turn.',
    technicalTerm: 'I/O Interrupt & Ready Re-queue',
  },
  {
    id: 'dispatched-running-2',
    title: 'Dispatched / Running',
    prevState: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.DISPATCH,
    state: PROCESS_STATES.RUNNING,
    sentence:
      'P1 reaches the head of the Ready queue and is dispatched back onto the CPU to continue work.',
    technicalTerm: 'Short-Term Scheduler Dispatch',
  },
  {
    id: 'timeout-ready',
    title: 'Timeout / Ready',
    prevState: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.TIMEOUT,
    state: PROCESS_STATES.READY,
    sentence:
      'P1 uses up its fair time slice, so the timer preempts it back to the Ready queue for another turn.',
    technicalTerm: 'Time-Quantum Preemption',
  },
  {
    id: 'dispatched-running-3',
    title: 'Dispatched / Running',
    prevState: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.DISPATCH,
    state: PROCESS_STATES.RUNNING,
    sentence:
      'P1 gets the CPU one final time and finishes its remaining instructions.',
    technicalTerm: 'Final Execution Quantum',
  },
  {
    id: 'exit-terminated',
    title: 'Exit / Terminated',
    prevState: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.EXIT,
    state: PROCESS_STATES.TERMINATED,
    sentence:
      'Work complete! P1 exits cleanly to Terminated and the kernel frees its resources.',
    technicalTerm: 'Process Termination & Cleanup',
  },
];

export const STORY_STEPS = STORY_SCRIPT.map((step, index) => {
  const engineCheck = step.event ? transitionState(step.prevState, step.event) : null;
  const resolvedState = engineCheck ? engineCheck.to : step.state;
  return {
    ...step,
    stepNumber: index + 1,
    state: resolvedState,
    validNextEvents: getValidEvents(resolvedState),
  };
});
