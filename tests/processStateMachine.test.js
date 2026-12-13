import { describe, expect, it } from 'vitest';
import {
  ALL_EVENTS,
  ALL_STATES,
  PROCESS_EVENTS,
  PROCESS_STATES,
  applyProcessEvent,
  canTransition,
  createProcess,
  getValidEvents,
  transitionState,
} from '../src/engine/processStateMachine.js';

const EXPECTED_VALID_MATRIX = [
  { from: null, event: PROCESS_EVENTS.CREATE, to: PROCESS_STATES.NEW, next: [PROCESS_EVENTS.ADMIT] },
  { from: PROCESS_STATES.NEW, event: PROCESS_EVENTS.ADMIT, to: PROCESS_STATES.READY, next: [PROCESS_EVENTS.DISPATCH] },
  {
    from: PROCESS_STATES.READY,
    event: PROCESS_EVENTS.DISPATCH,
    to: PROCESS_STATES.RUNNING,
    next: [PROCESS_EVENTS.TIMEOUT, PROCESS_EVENTS.IO_REQUEST, PROCESS_EVENTS.EXIT],
  },
  {
    from: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.TIMEOUT,
    to: PROCESS_STATES.READY,
    next: [PROCESS_EVENTS.DISPATCH],
  },
  {
    from: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.IO_REQUEST,
    to: PROCESS_STATES.WAITING,
    next: [PROCESS_EVENTS.IO_COMPLETE],
  },
  {
    from: PROCESS_STATES.WAITING,
    event: PROCESS_EVENTS.IO_COMPLETE,
    to: PROCESS_STATES.READY,
    next: [PROCESS_EVENTS.DISPATCH],
  },
  {
    from: PROCESS_STATES.RUNNING,
    event: PROCESS_EVENTS.EXIT,
    to: PROCESS_STATES.TERMINATED,
    next: [],
  },
];

const EXPECTED_VALID_BY_STATE = {
  null: [PROCESS_EVENTS.CREATE],
  [PROCESS_STATES.NEW]: [PROCESS_EVENTS.ADMIT],
  [PROCESS_STATES.READY]: [PROCESS_EVENTS.DISPATCH],
  [PROCESS_STATES.RUNNING]: [
    PROCESS_EVENTS.TIMEOUT,
    PROCESS_EVENTS.IO_REQUEST,
    PROCESS_EVENTS.EXIT,
  ],
  [PROCESS_STATES.WAITING]: [PROCESS_EVENTS.IO_COMPLETE],
  [PROCESS_STATES.TERMINATED]: [],
};

describe('processStateMachine — canonical valid transitions', () => {
  it('defines the exact 5 states and 7 events', () => {
    expect(ALL_STATES).toEqual(['New', 'Ready', 'Running', 'Waiting/Blocked', 'Terminated']);
    expect(ALL_EVENTS).toEqual([
      'create',
      'admit',
      'dispatch',
      'timeout',
      'I/O request',
      'I/O complete',
      'exit',
    ]);
  });

  it.each(EXPECTED_VALID_MATRIX)(
    'allows $from --($event)--> $to',
    ({ from, event, to, next }) => {
      expect(canTransition(from, event)).toBe(true);

      const result = transitionState(from, event);
      expect(result.ok).toBe(true);
      expect(result.from).toBe(from);
      expect(result.event).toBe(event);
      expect(result.to).toBe(to);
      expect(result.reason).toEqual(expect.any(String));
      expect(result.reason.length).toBeGreaterThan(10);
      expect(result.validNextEvents).toEqual(next);
    },
  );
});

describe('processStateMachine — every invalid (state, event) transition', () => {
  const allStateSlots = [null, ...ALL_STATES];
  const invalidPairs = [];

  for (const state of allStateSlots) {
    const allowed = EXPECTED_VALID_BY_STATE[String(state)];
    for (const event of ALL_EVENTS) {
      if (!allowed.includes(event)) {
        invalidPairs.push({ state, event, expectedValidNext: allowed });
      }
    }
  }

  it('covers all 35 invalid pairs across the 6x7 state-event matrix (42 total - 7 valid)', () => {
    expect(invalidPairs).toHaveLength(35);
  });

  it.each(invalidPairs)(
    'rejects $state + "$event" with clear reason and validNextEvents',
    ({ state, event, expectedValidNext }) => {
      expect(canTransition(state, event)).toBe(false);
      expect(getValidEvents(state)).toEqual(expectedValidNext);

      const result = transitionState(state, event);
      expect(result.ok).toBe(false);
      expect(result.from).toBe(state);
      expect(result.to).toBe(state);
      expect(result.event).toBe(event);
      expect(result.validNextEvents).toEqual(expectedValidNext);
      expect(result.reason).toEqual(expect.any(String));
      expect(result.reason.length).toBeGreaterThan(15);

      if (expectedValidNext.length > 0) {
        for (const validEvent of expectedValidNext) {
          expect(result.reason).toContain(validEvent);
        }
      } else {
        expect(result.reason).toContain('Terminated');
      }
    },
  );

  it('rejects unknown events and still returns validNextEvents for the current state', () => {
    const result = transitionState(PROCESS_STATES.READY, 'pause');
    expect(result.ok).toBe(false);
    expect(result.to).toBe(PROCESS_STATES.READY);
    expect(result.reason).toContain('Unknown event "pause"');
    expect(result.validNextEvents).toEqual([PROCESS_EVENTS.DISPATCH]);
  });

  it('rejects unknown states cleanly without throwing', () => {
    const result = transitionState('Suspended', PROCESS_EVENTS.ADMIT);
    expect(result.ok).toBe(false);
    expect(result.reason).toContain('Unknown process state "Suspended"');
    expect(result.validNextEvents).toEqual([]);
  });
});

describe('processStateMachine — process record lifecycle', () => {
  it('spawns a New process via createProcess and walks a complete lifecycle', () => {
    const p0 = createProcess({ pid: 101, name: 'init', timestamp: 1 });
    expect(p0).toEqual({
      pid: 101,
      name: 'init',
      state: 'New',
      stepCount: 1,
      history: [{ step: 1, from: null, event: 'create', to: 'New', timestamp: 1 }],
    });

    const step2 = applyProcessEvent(p0, PROCESS_EVENTS.ADMIT, 2);
    expect(step2.ok).toBe(true);
    expect(step2.process.state).toBe('Ready');
    expect(p0.state).toBe('New');

    const step3 = applyProcessEvent(step2.process, PROCESS_EVENTS.DISPATCH, 3);
    expect(step3.ok).toBe(true);
    expect(step3.process.state).toBe('Running');

    const step4 = applyProcessEvent(step3.process, PROCESS_EVENTS.TIMEOUT, 4);
    expect(step4.ok).toBe(true);
    expect(step4.process.state).toBe('Ready');

    const step5 = applyProcessEvent(step4.process, PROCESS_EVENTS.DISPATCH, 5);
    expect(step5.ok).toBe(true);
    expect(step5.process.state).toBe('Running');

    const step6 = applyProcessEvent(step5.process, PROCESS_EVENTS.IO_REQUEST, 6);
    expect(step6.ok).toBe(true);
    expect(step6.process.state).toBe('Waiting/Blocked');

    const step7 = applyProcessEvent(step6.process, PROCESS_EVENTS.IO_COMPLETE, 7);
    expect(step7.ok).toBe(true);
    expect(step7.process.state).toBe('Ready');

    const step8 = applyProcessEvent(step7.process, PROCESS_EVENTS.DISPATCH, 8);
    expect(step8.ok).toBe(true);
    expect(step8.process.state).toBe('Running');

    const step9 = applyProcessEvent(step8.process, PROCESS_EVENTS.EXIT, 9);
    expect(step9.ok).toBe(true);
    expect(step9.process.state).toBe('Terminated');
    expect(step9.validNextEvents).toEqual([]);
    expect(step9.process.stepCount).toBe(9);
    expect(step9.process.history).toHaveLength(9);
  });

  it('keeps the process unchanged and exposes reason + validNextEvents on invalid event', () => {
    const p = createProcess({ pid: 7, name: 'cache-worker' });
    const blocked = applyProcessEvent(p, PROCESS_EVENTS.DISPATCH);

    expect(blocked.ok).toBe(false);
    expect(blocked.process).toBe(p);
    expect(blocked.process.state).toBe('New');
    expect(blocked.validNextEvents).toEqual(['admit']);
    expect(blocked.reason).toContain('Ready');
  });

  it('handles missing process argument safely', () => {
    const res = applyProcessEvent(null, PROCESS_EVENTS.ADMIT);
    expect(res.ok).toBe(false);
    expect(res.process).toBeNull();
    expect(res.validNextEvents).toEqual(['create']);
  });
});
