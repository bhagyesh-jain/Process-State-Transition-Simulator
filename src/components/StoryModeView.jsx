import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ALL_STATES } from '../engine/processStateMachine.js';
import { STORY_STEPS } from '../data/lifecycleGuideData.js';
import { StateIcon } from './StateIcon.jsx';
import { STATE_VISUALS } from './stateVisuals.js';

const MotionDiv = motion.div;

export function StoryModeView() {
  const [stepIndex, setStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const currentStep = STORY_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STORY_STEPS.length - 1;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    if (isLast) {
      setIsAutoPlaying(false);
      return undefined;
    }

    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= STORY_STEPS.length - 1) {
          setIsAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isLast]);

  function handleBack() {
    setIsAutoPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }

  function handleNext() {
    setIsAutoPlaying(false);
    setStepIndex((prev) => Math.min(STORY_STEPS.length - 1, prev + 1));
  }

  function handleRestart() {
    setIsAutoPlaying(false);
    setStepIndex(0);
  }

  function handleToggleAutoPlay() {
    if (isLast && !isAutoPlaying) {
      setStepIndex(0);
      setIsAutoPlaying(true);
      return;
    }
    setIsAutoPlaying((prev) => !prev);
  }

  const activeVisual = currentStep.state ? STATE_VISUALS[currentStep.state] : null;

  return (
    <section
      aria-label="Guided P1 lifecycle story mode"
      className="blueprint-panel flex flex-col gap-4 border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
      }}
    >
      {/* Header & Progress Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <p className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
            GUIDED WALKTHROUGH · PROCESS P1
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl">
            {currentStep.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="tabular-nums border px-2.5 py-1 font-mono text-xs font-bold"
            style={{
              backgroundColor: 'var(--surface-step)',
              borderColor: 'var(--border-ink)',
              borderRadius: 'var(--radius-chip)',
            }}
          >
            Step {currentStep.stepNumber} / {STORY_STEPS.length}
          </span>

          <button
            type="button"
            onClick={handleBack}
            disabled={isFirst}
            className="min-h-[38px] cursor-pointer border px-3 py-1.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--surface-step)',
              borderColor: 'var(--border-ink)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isLast}
            className="min-h-[38px] cursor-pointer border px-3.5 py-1.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--state-new-bg)',
              borderColor: 'var(--border-ink)',
              color: 'var(--state-new-ink)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            Next
          </button>

          <button
            type="button"
            onClick={handleToggleAutoPlay}
            aria-pressed={isAutoPlaying}
            className="min-h-[38px] cursor-pointer border px-3 py-1.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: isAutoPlaying ? 'var(--state-running-bg)' : 'var(--surface-step)',
              borderColor: 'var(--border-ink)',
              color: isAutoPlaying ? 'var(--state-running-ink)' : 'var(--ink-primary)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            {isAutoPlaying ? 'Pause' : isLast ? 'Replay Auto' : 'Auto-Play'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[38px] cursor-pointer border px-3 py-1.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: 'var(--surface-panel-alt)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            Restart
          </button>
        </div>
      </header>

      {/* Progress Stepper */}
      <nav aria-label="Story progress steps" className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {STORY_STEPS.map((step, idx) => {
          const isCurrent = idx === stepIndex;
          const isDone = idx < stepIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                setIsAutoPlaying(false);
                setStepIndex(idx);
              }}
              aria-current={isCurrent ? 'step' : undefined}
              className="cursor-pointer border px-2 py-1.5 text-left font-mono text-[11px] font-bold"
              style={{
                backgroundColor: isCurrent
                  ? 'var(--border-ink)'
                  : isDone
                    ? 'var(--surface-step)'
                    : 'var(--surface-panel-alt)',
                borderColor: isCurrent ? 'var(--border-ink)' : 'var(--border-subtle)',
                color: isCurrent ? 'var(--surface-card)' : 'var(--ink-primary)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              <span className="tabular-nums block">{String(step.stepNumber).padStart(2, '0')}</span>
              <span className="block truncate font-sans text-[11px] font-semibold">
                {step.event ?? 'meet'}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 5-Chamber Blueprint Stage with Moving P1 Token */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ALL_STATES.map((state) => {
          const visual = STATE_VISUALS[state];
          const isActive = currentStep.state === state;
          return (
            <div
              key={state}
              className="flex min-h-[126px] flex-col justify-between border p-3"
              style={{
                backgroundColor: isActive ? visual.bg : 'var(--surface-panel-alt)',
                borderColor: isActive ? visual.border : 'var(--border-subtle)',
                borderWidth: isActive ? '2px' : '1px',
                borderTopWidth: '4px',
                borderTopColor: visual.border,
                borderRadius: 'var(--radius-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2" style={{ color: visual.ink }}>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                  <StateIcon state={state} size={14} />
                  <span>{state}</span>
                </span>
                <span className="font-mono text-[11px] font-bold opacity-80">{visual.code}</span>
              </div>

              {isActive ? (
                <MotionDiv
                  layoutId="story-p1-token"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="mt-3 flex items-center justify-between border bg-[var(--surface-card)] px-2.5 py-2"
                  style={{
                    borderColor: 'var(--border-ink)',
                    borderRadius: 'var(--radius-chip)',
                    boxShadow: 'var(--shadow-offset-sm)',
                  }}
                >
                  <span className="font-mono text-xs font-bold">P1 · worker</span>
                  <span
                    className="border px-1.5 py-0.5 font-mono text-[10px] font-bold"
                    style={{
                      backgroundColor: visual.bg,
                      borderColor: visual.border,
                      color: visual.ink,
                      borderRadius: 'var(--radius-chip)',
                    }}
                  >
                    ACTIVE
                  </span>
                </MotionDiv>
              ) : (
                <p
                  className="mt-3 font-mono text-[11px]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {currentStep.state === null && state === ALL_STATES[0]
                    ? 'Awaiting create…'
                    : '—'}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Step Explanation Card */}
      <div
        role="status"
        aria-live="polite"
        className="grid grid-cols-1 gap-3 border p-4 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--surface-step)',
          borderColor: activeVisual ? activeVisual.border : 'var(--border-ink)',
          borderLeftWidth: '4px',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
              CURRENT STATE:
            </span>
            {currentStep.state ? (
              <span
                className="inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-xs font-bold"
                style={{
                  backgroundColor: activeVisual.bg,
                  borderColor: activeVisual.border,
                  color: activeVisual.ink,
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                <StateIcon state={currentStep.state} size={13} />
                <span>{currentStep.state}</span>
              </span>
            ) : (
              <span
                className="border px-2 py-0.5 font-mono text-xs font-bold"
                style={{
                  backgroundColor: 'var(--surface-card)',
                  borderColor: 'var(--border-ink)',
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                Not Created Yet
              </span>
            )}
          </div>

          <p className="mt-2 text-base font-semibold leading-relaxed sm:text-lg">
            {currentStep.sentence}
          </p>
        </div>

        <div
          className="flex flex-col justify-between gap-2 border bg-[var(--surface-card)] p-3 lg:col-span-4"
          style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-chip)' }}
        >
          <div>
            <p className="font-mono text-[11px] font-bold" style={{ color: 'var(--ink-secondary)' }}>
              TECHNICAL TERM
            </p>
            <p className="mt-0.5 text-sm font-bold">{currentStep.technicalTerm}</p>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold" style={{ color: 'var(--ink-secondary)' }}>
              VALID NEXT EVENTS
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold">
              {currentStep.validNextEvents.length > 0
                ? currentStep.validNextEvents.join(', ')
                : 'None (Terminated)'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
