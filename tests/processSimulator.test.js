import { describe, expect, it } from 'vitest';
import { PROCESS_EVENTS, PROCESS_STATES } from '../src/engine/processStateMachine.js';
import {
  createGuidedDemo,
  createInitialSimulation,
  getProcessesByChamber,
  selectProcess,
  spawnProcess,
  triggerSimulationEvent,
} from '../src/engine/processSimulator.js';

describe('processSimulator — single-CPU & Ready FIFO queue rules', () => {
  it('blocks Dispatch when CPU is already Running another process', () => {
    let sim = createInitialSimulation();
    sim = spawnProcess(sim, 'alpha'); // P1
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH); // P1 Running

    sim = spawnProcess(sim, 'beta'); // P2
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT); // P2 Ready

    const blocked = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
    expect(blocked.lastFeedback.ok).toBe(false);
    expect(blocked.lastFeedback.currentState).toBe(PROCESS_STATES.READY);
    expect(blocked.lastFeedback.event).toBe(PROCESS_EVENTS.DISPATCH);
    expect(blocked.lastFeedback.reason).toContain('P1');
    expect(blocked.lastFeedback.reason).toContain('Only one process can run at a time');
    expect(blocked.lastFeedback.validNextEvents).toEqual([
      PROCESS_EVENTS.TIMEOUT,
      PROCESS_EVENTS.IO_REQUEST,
      PROCESS_EVENTS.EXIT,
    ]);

    const chambers = getProcessesByChamber(blocked);
    expect(chambers[PROCESS_STATES.RUNNING].map((p) => p.pid)).toEqual(['P1']);
    expect(chambers[PROCESS_STATES.READY].map((p) => p.pid)).toEqual(['P2']);
    expect(blocked.logs.at(-1).ok).toBe(false);
  });

  it('preserves Ready FIFO queue order and blocks dispatching a non-head Ready process', () => {
    let sim = createInitialSimulation();
    sim = spawnProcess(sim, 'first'); // P1
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);

    sim = spawnProcess(sim, 'second'); // P2
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);

    // P2 is currently selected, behind P1 in Ready queue
    const blocked = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
    expect(blocked.lastFeedback.ok).toBe(false);
    expect(blocked.lastFeedback.currentState).toBe(PROCESS_STATES.READY);
    expect(blocked.lastFeedback.reason).toContain('FIFO');
    expect(blocked.lastFeedback.reason).toContain('P1');
    expect(blocked.lastFeedback.validNextEvents).toEqual([PROCESS_EVENTS.DISPATCH]);
    expect(getProcessesByChamber(blocked)[PROCESS_STATES.READY].map((p) => p.pid)).toEqual([
      'P1',
      'P2',
    ]);

    // Selecting P1 (queue head) dispatches P1 cleanly and moves P2 to head
    sim = selectProcess(blocked, 'P1');
    const dispatched = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
    expect(dispatched.lastFeedback.ok).toBe(true);
    expect(getProcessesByChamber(dispatched)[PROCESS_STATES.RUNNING].map((p) => p.pid)).toEqual([
      'P1',
    ]);
    expect(getProcessesByChamber(dispatched)[PROCESS_STATES.READY].map((p) => p.pid)).toEqual([
      'P2',
    ]);

    // Timeout on P1 moves P1 to the tail of Ready behind P2
    const timedOut = triggerSimulationEvent(dispatched, PROCESS_EVENTS.TIMEOUT);
    expect(timedOut.lastFeedback.ok).toBe(true);
    expect(getProcessesByChamber(timedOut)[PROCESS_STATES.READY].map((p) => p.pid)).toEqual([
      'P2',
      'P1',
    ]);
  });

  it('allows dispatching Ready process once Running process requests I/O or exits', () => {
    let sim = createInitialSimulation();
    sim = spawnProcess(sim, 'io-job'); // P1
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);

    sim = spawnProcess(sim, 'next-job'); // P2
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);

    sim = selectProcess(sim, 'P1');
    sim = triggerSimulationEvent(sim, PROCESS_EVENTS.IO_REQUEST);

    sim = selectProcess(sim, 'P2');
    const okDispatch = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
    expect(okDispatch.lastFeedback.ok).toBe(true);
    expect(getProcessesByChamber(okDispatch)[PROCESS_STATES.RUNNING].map((p) => p.pid)).toEqual([
      'P2',
    ]);
    expect(getProcessesByChamber(okDispatch)[PROCESS_STATES.WAITING].map((p) => p.pid)).toEqual([
      'P1',
    ]);
  });

  it('rejects events cleanly when no process exists yet', () => {
    const sim = createInitialSimulation();
    const res = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
    expect(res.lastFeedback.ok).toBe(false);
    expect(res.lastFeedback.validNextEvents).toEqual([PROCESS_EVENTS.CREATE]);
    expect(res.logs).toHaveLength(1);
    expect(res.logs[0].ok).toBe(false);
  });

  it('createGuidedDemo populates all 5 states cleanly through the engine', () => {
    const demo = createGuidedDemo();
    const chambers = getProcessesByChamber(demo);
    expect(chambers[PROCESS_STATES.NEW].map((p) => p.pid)).toEqual(['P6']);
    expect(chambers[PROCESS_STATES.READY].map((p) => p.pid)).toEqual(['P4', 'P5']);
    expect(chambers[PROCESS_STATES.RUNNING].map((p) => p.pid)).toEqual(['P3']);
    expect(chambers[PROCESS_STATES.WAITING].map((p) => p.pid)).toEqual(['P2']);
    expect(chambers[PROCESS_STATES.TERMINATED].map((p) => p.pid)).toEqual(['P1']);
    expect(demo.selectedPid).toBe('P4');
  });
});
