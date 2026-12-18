import { motion } from 'motion/react';
import { StateIcon } from './StateIcon.jsx';
import { STATE_VISUALS } from './stateVisuals.js';

const MotionButton = motion.button;

export function ProcessCard({ process, isSelected, onSelect, queueIndex = null }) {
  const visual = STATE_VISUALS[process.state];

  return (
    <MotionButton
      type="button"
      layout
      layoutId={`process-card-${process.pid}`}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      onClick={() => onSelect(process.pid)}
      aria-pressed={isSelected}
      className="w-full cursor-pointer border px-3.5 py-3 text-left transition-colors duration-150"
      style={{
        backgroundColor: isSelected ? 'var(--surface-panel-alt)' : 'var(--surface-card)',
        borderColor: isSelected ? 'var(--border-ink)' : 'var(--border-subtle)',
        borderWidth: isSelected ? '2px' : '1px',
        borderLeftWidth: '6px',
        borderLeftColor: visual.border,
        borderRadius: 'var(--radius-card)',
        boxShadow: isSelected ? 'var(--shadow-offset)' : 'var(--shadow-offset-sm)',
        color: 'var(--ink-primary)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="tabular-nums border px-2 py-0.5 font-mono text-sm font-bold"
            style={{
              backgroundColor: visual.bg,
              borderColor: visual.border,
              color: visual.ink,
              borderRadius: 'var(--radius-chip)',
            }}
          >
            {process.pid}
          </span>
          <span className="truncate text-base font-semibold">{process.name}</span>
        </div>

        {queueIndex !== null ? (
          <span
            className="tabular-nums shrink-0 border px-2 py-0.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: queueIndex === 0 ? visual.bg : 'var(--surface-step)',
              borderColor: queueIndex === 0 ? visual.border : 'var(--border-subtle)',
              color: queueIndex === 0 ? visual.ink : 'var(--ink-secondary)',
              borderRadius: 'var(--radius-chip)',
            }}
          >
            {queueIndex === 0 ? 'QUEUE #1 · HEAD' : `QUEUE #${queueIndex + 1}`}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[11px] font-semibold"
          style={{
            backgroundColor: visual.bg,
            borderColor: visual.border,
            color: visual.ink,
            borderRadius: 'var(--radius-chip)',
          }}
        >
          <StateIcon state={process.state} size={13} />
          <span>{process.state}</span>
        </span>

        <span className="flex items-center gap-2">
          {isSelected ? (
            <span
              className="border px-1.5 py-0.5 font-mono text-[11px] font-bold"
              style={{
                backgroundColor: 'var(--border-ink)',
                borderColor: 'var(--border-ink)',
                color: 'var(--surface-card)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              SELECTED
            </span>
          ) : null}
          <span
            className="tabular-nums font-mono text-xs"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {process.stepCount} {process.stepCount === 1 ? 'step' : 'steps'}
          </span>
        </span>
      </div>
    </MotionButton>
  );
}
