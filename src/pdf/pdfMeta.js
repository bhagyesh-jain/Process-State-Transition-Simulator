/**
 * Shared PDF branding, metadata, mode labels, lifecycle strip, and filenames.
 * Mirrors verified App.jsx / index.html strings without refactoring App copy.
 */
import { PROCESS_STATES } from '../engine/processStateMachine.js';

export const PDF_META = Object.freeze({
  courseKicker: 'Operating System (CSIT-502) · OS Innovative Practice Assignment',
  title: 'CacheOS — Process Lifecycle Lab',
  projectTitle: 'CacheOS — Process State Transition Simulator',
  group: 'Group G3 · Team Cache',
  topic: 'Topic: Process State Transition Simulator',
  team: Object.freeze([
    'Kushagra Singh Tomar',
    'Bhagyesh Jain',
    'Harshit Singhi',
    'Aanchal Gupta',
  ]),
  faculty: 'Prof. Shruti Lashkari',
  footerLine: 'Operating System (CSIT-502) · Prof. Shruti Lashkari',
});

export const PDF_MODES = Object.freeze({
  simulate: Object.freeze({
    code: 'M1',
    label: 'Simulate',
    modeTitle: 'Simulate Mode — Simulation Snapshot',
    description:
      'Create processes, select a card, and trigger kernel events. Valid transitions move across chambers; invalid ones explain the kernel rule.',
    subject: 'Simulate mode simulation snapshot',
    keywords: 'CacheOS, process lifecycle, simulate, simulation snapshot, kernel events',
  }),
  learn: Object.freeze({
    code: 'M2',
    label: 'Learn Map',
    modeTitle: 'Learn Map — Process Lifecycle Blueprint',
    description:
      'Inspect all five process states, plain-English analogies, valid kernel transitions, and blocked jump rules on the lifecycle blueprint diagram.',
    subject: 'Learn Map process lifecycle blueprint',
    keywords: 'CacheOS, process lifecycle, learn map, states, transitions, blocked jumps',
  }),
  story: Object.freeze({
    code: 'M3',
    label: 'Story Mode',
    modeTitle: 'Story Mode — Guided Walkthrough: Process P1',
    description:
      'Follow process P1 step by step from admission through I/O wait, time-slice preemption, and exit.',
    subject: 'Story Mode guided walkthrough of process P1',
    keywords: 'CacheOS, process lifecycle, story mode, process P1, guided walkthrough',
  }),
});

export const LIFECYCLE_STRIP = Object.freeze([
  Object.freeze({ state: PROCESS_STATES.NEW, event: 'admit' }),
  Object.freeze({ state: PROCESS_STATES.READY, event: 'dispatch' }),
  Object.freeze({
    state: PROCESS_STATES.RUNNING,
    event: 'timeout / I/O request / exit',
  }),
  Object.freeze({
    state: PROCESS_STATES.WAITING,
    event: 'I/O complete → Ready',
  }),
  Object.freeze({ state: PROCESS_STATES.TERMINATED, event: null }),
]);

export const PDF_FILENAMES = Object.freeze({
  simulatePrefix: 'CacheOS-Simulate-t',
  learn: 'CacheOS-LearnMap.pdf',
  story: 'CacheOS-StoryMode-P1.pdf',
  extension: '.pdf',
});
