/**
 * Pure JavaScript OS Process State-Machine Engine (zero React/DOM dependencies).
 * Models the canonical 5-state process lifecycle driven by 7 kernel events.
 */

export const PROCESS_STATES = Object.freeze({
  NEW: 'New',
  READY: 'Ready',
  RUNNING: 'Running',
  WAITING: 'Waiting/Blocked',
  TERMINATED: 'Terminated',
});

export const PROCESS_EVENTS = Object.freeze({
  CREATE: 'create',
  ADMIT: 'admit',
  DISPATCH: 'dispatch',
  TIMEOUT: 'timeout',
  IO_REQUEST: 'I/O request',
  IO_COMPLETE: 'I/O complete',
  EXIT: 'exit',
});

export const ALL_STATES = Object.freeze(Object.values(PROCESS_STATES));
export const ALL_EVENTS = Object.freeze(Object.values(PROCESS_EVENTS));

const INITIAL_KEY = '__initial__';

/**
 * Canonical transition lookup table keyed by current state (or INITIAL_KEY for null).
 */
export const TRANSITION_TABLE = Object.freeze({
  [INITIAL_KEY]: Object.freeze({
    [PROCESS_EVENTS.CREATE]: PROCESS_STATES.NEW,
  }),
  [PROCESS_STATES.NEW]: Object.freeze({
    [PROCESS_EVENTS.ADMIT]: PROCESS_STATES.READY,
  }),
  [PROCESS_STATES.READY]: Object.freeze({
    [PROCESS_EVENTS.DISPATCH]: PROCESS_STATES.RUNNING,
  }),
  [PROCESS_STATES.RUNNING]: Object.freeze({
    [PROCESS_EVENTS.TIMEOUT]: PROCESS_STATES.READY,
    [PROCESS_EVENTS.IO_REQUEST]: PROCESS_STATES.WAITING,
    [PROCESS_EVENTS.EXIT]: PROCESS_STATES.TERMINATED,
  }),
  [PROCESS_STATES.WAITING]: Object.freeze({
    [PROCESS_EVENTS.IO_COMPLETE]: PROCESS_STATES.READY,
  }),
  [PROCESS_STATES.TERMINATED]: Object.freeze({}),
});

const VALID_REASON_DESCRIPTIONS = Object.freeze({
  [`${INITIAL_KEY}:${PROCESS_EVENTS.CREATE}`]:
    'Process created and placed in the New state.',
  [`${PROCESS_STATES.NEW}:${PROCESS_EVENTS.ADMIT}`]:
    'Process admitted from New into the Ready queue.',
  [`${PROCESS_STATES.READY}:${PROCESS_EVENTS.DISPATCH}`]:
    'CPU dispatcher assigned the Ready process to Running.',
  [`${PROCESS_STATES.RUNNING}:${PROCESS_EVENTS.TIMEOUT}`]:
    'Time quantum expired; Running process preempted back to Ready.',
  [`${PROCESS_STATES.RUNNING}:${PROCESS_EVENTS.IO_REQUEST}`]:
    'Running process requested I/O and moved to Waiting/Blocked.',
  [`${PROCESS_STATES.WAITING}:${PROCESS_EVENTS.IO_COMPLETE}`]:
    'I/O finished; Waiting/Blocked process returned to the Ready queue.',
  [`${PROCESS_STATES.RUNNING}:${PROCESS_EVENTS.EXIT}`]:
    'Running process finished execution and moved to Terminated.',
});

const EVENT_REQUIREMENT_HINTS = Object.freeze({
  [PROCESS_EVENTS.CREATE]: (state) =>
    `Cannot "create" an existing process that is already in "${state}".`,
  [PROCESS_EVENTS.ADMIT]: (state) =>
    `Only a "New" process can be admitted to the Ready queue (current state is "${state}").`,
  [PROCESS_EVENTS.DISPATCH]: (state) =>
    state === PROCESS_STATES.WAITING
      ? 'A "Waiting/Blocked" process cannot jump directly to Running; wait for "I/O complete" to enter Ready first.'
      : `Only a "Ready" process can be dispatched to the CPU (current state is "${state}").`,
  [PROCESS_EVENTS.TIMEOUT]: (state) =>
    `Only a "Running" process on the CPU can trigger a "timeout" (current state is "${state}").`,
  [PROCESS_EVENTS.IO_REQUEST]: (state) =>
    `Only a "Running" process on the CPU can issue an "I/O request" (current state is "${state}").`,
  [PROCESS_EVENTS.IO_COMPLETE]: (state) =>
    `Only a "Waiting/Blocked" process can receive "I/O complete" (current state is "${state}").`,
  [PROCESS_EVENTS.EXIT]: (state) =>
    `Only a "Running" process can "exit" normally to Terminated (current state is "${state}").`,
});

function resolveTableKey(state) {
  return state === null ? INITIAL_KEY : state;
}

function formatValidNextEvents(validNextEvents) {
  if (validNextEvents.length === 0) {
    return 'No further events are valid.';
  }
  return `Valid next events: ${validNextEvents.join(', ')}.`;
}

/**
 * Returns a fresh array of valid event names for the given state (or null before creation).
 */
export function getValidEvents(state) {
  const key = resolveTableKey(state);
  const transitions = TRANSITION_TABLE[key];
  return transitions ? Object.keys(transitions) : [];
}

/**
 * Returns true if applying `event` from `state` is allowed by the kernel state machine.
 */
export function canTransition(state, event) {
  const key = resolveTableKey(state);
  const transitions = TRANSITION_TABLE[key];
  return Boolean(transitions && Object.hasOwn(transitions, event));
}

/**
 * Evaluates a state transition without mutating external state.
 * Always returns { ok, from, event, to, reason, validNextEvents }.
 */
export function transitionState(currentState, event) {
  const isKnownState = currentState === null || ALL_STATES.includes(currentState);
  if (!isKnownState) {
    return {
      ok: false,
      from: currentState,
      event,
      to: currentState,
      reason: `Unknown process state "${String(currentState)}". Expected one of: ${ALL_STATES.join(', ')}.`,
      validNextEvents: [],
    };
  }

  const validFromCurrent = getValidEvents(currentState);
  const isKnownEvent = ALL_EVENTS.includes(event);

  if (!isKnownEvent) {
    return {
      ok: false,
      from: currentState,
      event,
      to: currentState,
      reason: `Unknown event "${String(event)}". ${formatValidNextEvents(validFromCurrent)}`,
      validNextEvents: validFromCurrent,
    };
  }

  const key = resolveTableKey(currentState);
  const transitions = TRANSITION_TABLE[key];

  if (Object.hasOwn(transitions, event)) {
    const nextState = transitions[event];
    return {
      ok: true,
      from: currentState,
      event,
      to: nextState,
      reason: VALID_REASON_DESCRIPTIONS[`${key}:${event}`],
      validNextEvents: getValidEvents(nextState),
    };
  }

  let explanation;
  if (currentState === null) {
    explanation = `Cannot trigger "${event}" before a process exists. Run "create" first to spawn a process in New.`;
  } else if (currentState === PROCESS_STATES.TERMINATED) {
    explanation = `Cannot trigger "${event}" because the process is already Terminated (final state).`;
  } else {
    explanation = EVENT_REQUIREMENT_HINTS[event](currentState);
  }

  return {
    ok: false,
    from: currentState,
    event,
    to: currentState,
    reason: `${explanation} ${formatValidNextEvents(validFromCurrent)}`,
    validNextEvents: validFromCurrent,
  };
}

/**
 * Spawns a new immutable process record in the `New` state using the state machine.
 */
export function createProcess({ pid = 1, name = `Process ${pid}`, timestamp = 0 } = {}) {
  const creation = transitionState(null, PROCESS_EVENTS.CREATE);
  return {
    pid,
    name,
    state: creation.to,
    stepCount: 1,
    history: [
      {
        step: 1,
        from: creation.from,
        event: creation.event,
        to: creation.to,
        timestamp,
      },
    ],
  };
}

/**
 * Applies an event to an immutable process object.
 * On invalid events, returns the original process unchanged alongside reason and validNextEvents.
 */
export function applyProcessEvent(process, event, timestamp = 0) {
  if (!process || typeof process !== 'object') {
    const result = transitionState(null, event);
    return {
      ok: false,
      process: null,
      transition: result,
      reason: result.reason,
      validNextEvents: result.validNextEvents,
    };
  }

  const result = transitionState(process.state, event);
  if (!result.ok) {
    return {
      ok: false,
      process,
      transition: result,
      reason: result.reason,
      validNextEvents: result.validNextEvents,
    };
  }

  const nextStep = process.stepCount + 1;
  const updatedProcess = {
    ...process,
    state: result.to,
    stepCount: nextStep,
    history: [
      ...process.history,
      {
        step: nextStep,
        from: result.from,
        event: result.event,
        to: result.to,
        timestamp,
      },
    ],
  };

  return {
    ok: true,
    process: updatedProcess,
    transition: result,
    reason: result.reason,
    validNextEvents: result.validNextEvents,
  };
}
