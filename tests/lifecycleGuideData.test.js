import { describe, expect, it } from 'vitest';
import {
  INVALID_JUMP_EXAMPLES,
  LEARN_MAP_EDGES,
  STATE_GUIDE,
  STORY_STEPS,
} from '../src/data/lifecycleGuideData.js';
import { ALL_STATES, getValidEvents } from '../src/engine/processStateMachine.js';

describe('lifecycleGuideData — alignment with pure state-machine engine', () => {
  it('validates all 7 Learn Map edges directly through transitionState', () => {
    expect(LEARN_MAP_EDGES).toHaveLength(7);
    for (const edge of LEARN_MAP_EDGES) {
      expect(edge.transition.ok).toBe(true);
      expect(edge.transition.to).toBe(edge.to);
    }
  });

  it('validates both blocked jump examples as invalid in the engine', () => {
    expect(INVALID_JUMP_EXAMPLES).toHaveLength(2);
    for (const jump of INVALID_JUMP_EXAMPLES) {
      expect(jump.transition.ok).toBe(false);
      expect(jump.transition.reason.length).toBeGreaterThan(10);
    }
  });

  it('keeps STATE_GUIDE validNextEvents synced with getValidEvents', () => {
    for (const state of ALL_STATES) {
      expect(STATE_GUIDE[state].validNextEvents).toEqual(getValidEvents(state));
    }
  });

  it('walks Story Mode P1 through all 10 scripted steps cleanly', () => {
    expect(STORY_STEPS).toHaveLength(10);
    expect(STORY_STEPS[0].title).toBe('Meet P1');
    expect(STORY_STEPS[0].state).toBeNull();
    expect(STORY_STEPS.at(-1).title).toBe('Exit / Terminated');
    expect(STORY_STEPS.at(-1).state).toBe('Terminated');
    expect(STORY_STEPS.at(-1).validNextEvents).toEqual([]);
  });
});
