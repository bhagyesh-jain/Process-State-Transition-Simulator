/**
 * Pure JavaScript multi-process simulation coordinator (zero React/DOM dependencies).
 * Enforces single-CPU execution and FIFO Ready-queue order while delegating all
 * state transitions to processStateMachine.js.
 */

import {
  PROCESS_EVENTS,
  PROCESS_STATES,
  applyProcessEvent,
  createProcess,
  getValidEvents,
} from './processStateMachine.js';

export function createInitialSimulation() {
  return {
    processes: [],
    readyOrder: [],
    selectedPid: null,
    nextPidNumber: 1,
    tick: 0,
    logs: [],
    lastFeedback: null,
  };
}

function buildFeedback({ ok, pid, processName, currentState, event, reason, validNextEvents, tick }) {
  return {
    ok,
    pid,
    processName,
    currentState,
    event,
    reason,
    validNextEvents,
    tick,
  };
}

function buildLogEntry({ tick, pid, processName, ok, from, event, to, reason, validNextEvents }) {
  return {
    id: `t${tick}-${pid ?? 'none'}-${event}`,
    tick,
    pid,
    processName,
    ok,
    from,
    event,
    to,
    reason,
    validNextEvents,
  };
}

export function spawnProcess(sim, rawName = '') {
  const nextTick = sim.tick + 1;
  const num = sim.nextPidNumber;
  const pid = `P${num}`;
  const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
  const name = trimmed ? trimmed.slice(0, 28) : `Task ${num}`;
  const created = createProcess({ pid, name, timestamp: nextTick });
  const validNextEvents = getValidEvents(created.state);
  const reason = `Created ${pid} (${name}) in the New state.`;

  return {
    ...sim,
    processes: [...sim.processes, created],
    selectedPid: pid,
    nextPidNumber: num + 1,
    tick: nextTick,
    logs: [
      ...sim.logs,
      buildLogEntry({
        tick: nextTick,
        pid,
        processName: name,
        ok: true,
        from: null,
        event: PROCESS_EVENTS.CREATE,
        to: created.state,
        reason,
        validNextEvents,
      }),
    ],
    lastFeedback: buildFeedback({
      ok: true,
      pid,
      processName: name,
      currentState: created.state,
      event: PROCESS_EVENTS.CREATE,
      reason,
      validNextEvents,
      tick: nextTick,
    }),
  };
}

export function selectProcess(sim, pid) {
  if (!sim.processes.some((proc) => proc.pid === pid)) {
    return sim;
  }
  return {
    ...sim,
    selectedPid: pid,
  };
}

export function triggerSimulationEvent(sim, event) {
  const nextTick = sim.tick + 1;
  const target = sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null;

  if (!target) {
    const emptyResult = applyProcessEvent(null, event, nextTick);
    const feedback = buildFeedback({
      ok: false,
      pid: null,
      processName: 'No process selected',
      currentState: null,
      event,
      reason: emptyResult.reason,
      validNextEvents: emptyResult.validNextEvents,
      tick: nextTick,
    });
    return {
      ...sim,
      tick: nextTick,
      logs: [
        ...sim.logs,
        buildLogEntry({
          tick: nextTick,
          pid: '—',
          processName: 'None',
          ok: false,
          from: null,
          event,
          to: null,
          reason: emptyResult.reason,
          validNextEvents: emptyResult.validNextEvents,
        }),
      ],
      lastFeedback: feedback,
    };
  }

  // Enforce multi-process CPU & Ready queue invariants only when Dispatch is valid on the target's state
  if (target.state === PROCESS_STATES.READY && event === PROCESS_EVENTS.DISPATCH) {
    const runningProc = sim.processes.find((proc) => proc.state === PROCESS_STATES.RUNNING);
    if (runningProc) {
      const validNextEvents = getValidEvents(PROCESS_STATES.RUNNING);
      const reason = `CPU is busy running ${runningProc.pid} (${runningProc.name}). Only one process can run at a time; trigger timeout, I/O request, or exit on ${runningProc.pid} before dispatching ${target.pid}.`;
      const feedback = buildFeedback({
        ok: false,
        pid: target.pid,
        processName: target.name,
        currentState: target.state,
        event,
        reason,
        validNextEvents,
        tick: nextTick,
      });
      return {
        ...sim,
        tick: nextTick,
        logs: [
          ...sim.logs,
          buildLogEntry({
            tick: nextTick,
            pid: target.pid,
            processName: target.name,
            ok: false,
            from: target.state,
            event,
            to: target.state,
            reason,
            validNextEvents,
          }),
        ],
        lastFeedback: feedback,
      };
    }

    const headPid = sim.readyOrder[0];
    if (headPid && target.pid !== headPid) {
      const validNextEvents = getValidEvents(PROCESS_STATES.READY);
      const reason = `Ready queue enforces FIFO order: ${headPid} is first in the Ready queue ahead of ${target.pid}. Select ${headPid} (queue head) to dispatch next.`;
      const feedback = buildFeedback({
        ok: false,
        pid: target.pid,
        processName: target.name,
        currentState: target.state,
        event,
        reason,
        validNextEvents,
        tick: nextTick,
      });
      return {
        ...sim,
        tick: nextTick,
        logs: [
          ...sim.logs,
          buildLogEntry({
            tick: nextTick,
            pid: target.pid,
            processName: target.name,
            ok: false,
            from: target.state,
            event,
            to: target.state,
            reason,
            validNextEvents,
          }),
        ],
        lastFeedback: feedback,
      };
    }
  }

  const result = applyProcessEvent(target, event, nextTick);

  if (!result.ok) {
    const feedback = buildFeedback({
      ok: false,
      pid: target.pid,
      processName: target.name,
      currentState: target.state,
      event,
      reason: result.reason,
      validNextEvents: result.validNextEvents,
      tick: nextTick,
    });
    return {
      ...sim,
      tick: nextTick,
      logs: [
        ...sim.logs,
        buildLogEntry({
          tick: nextTick,
          pid: target.pid,
          processName: target.name,
          ok: false,
          from: target.state,
          event,
          to: target.state,
          reason: result.reason,
          validNextEvents: result.validNextEvents,
        }),
      ],
      lastFeedback: feedback,
    };
  }

  let nextReadyOrder = sim.readyOrder;
  if (result.transition.to === PROCESS_STATES.READY) {
    nextReadyOrder = [...sim.readyOrder, target.pid];
  } else if (result.transition.from === PROCESS_STATES.READY) {
    nextReadyOrder = sim.readyOrder.filter((pid) => pid !== target.pid);
  }

  const nextProcesses = sim.processes.map((proc) =>
    proc.pid === target.pid ? result.process : proc,
  );

  const feedback = buildFeedback({
    ok: true,
    pid: target.pid,
    processName: target.name,
    currentState: result.process.state,
    event,
    reason: result.reason,
    validNextEvents: result.validNextEvents,
    tick: nextTick,
  });

  return {
    ...sim,
    processes: nextProcesses,
    readyOrder: nextReadyOrder,
    tick: nextTick,
    logs: [
      ...sim.logs,
      buildLogEntry({
        tick: nextTick,
        pid: target.pid,
        processName: target.name,
        ok: true,
        from: result.transition.from,
        event,
        to: result.transition.to,
        reason: result.reason,
        validNextEvents: result.validNextEvents,
      }),
    ],
    lastFeedback: feedback,
  };
}

export function createGuidedDemo() {
  let sim = createInitialSimulation();

  // P1: boot-check -> Terminated
  sim = spawnProcess(sim, 'boot-check');
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.EXIT);

  // P2: disk-io -> Waiting/Blocked
  sim = spawnProcess(sim, 'disk-io');
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.IO_REQUEST);

  // P3: cpu-worker -> Running
  sim = spawnProcess(sim, 'cpu-worker');
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.DISPATCH);

  // P4 & P5: cache-sync, log-flush -> Ready (FIFO queue)
  sim = spawnProcess(sim, 'cache-sync');
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);

  sim = spawnProcess(sim, 'log-flush');
  sim = triggerSimulationEvent(sim, PROCESS_EVENTS.ADMIT);

  // P6: net-probe -> New
  sim = spawnProcess(sim, 'net-probe');

  // Focus P4 (head of Ready queue) so teacher can immediately show CPU-busy Dispatch
  sim = selectProcess(sim, 'P4');

  return {
    ...sim,
    lastFeedback: buildFeedback({
      ok: true,
      pid: 'P4',
      processName: 'cache-sync',
      currentState: PROCESS_STATES.READY,
      event: 'demo',
      reason:
        'Guided demo loaded with 6 processes across all 5 states. Try Dispatch on P4 while P3 is Running, or select P5 to test Ready queue FIFO order.',
      validNextEvents: getValidEvents(PROCESS_STATES.READY),
      tick: sim.tick,
    }),
  };
}

export function getProcessesByChamber(sim) {
  const byPid = new Map(sim.processes.map((proc) => [proc.pid, proc]));
  const grouped = {
    [PROCESS_STATES.NEW]: [],
    [PROCESS_STATES.READY]: [],
    [PROCESS_STATES.RUNNING]: [],
    [PROCESS_STATES.WAITING]: [],
    [PROCESS_STATES.TERMINATED]: [],
  };

  for (const pid of sim.readyOrder) {
    const proc = byPid.get(pid);
    if (proc && proc.state === PROCESS_STATES.READY) {
      grouped[PROCESS_STATES.READY].push(proc);
    }
  }

  for (const proc of sim.processes) {
    if (proc.state !== PROCESS_STATES.READY) {
      grouped[proc.state].push(proc);
    }
  }

  return grouped;
}
