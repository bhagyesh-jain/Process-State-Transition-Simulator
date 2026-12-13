import { PROCESS_EVENTS } from '../engine/processStateMachine.js';

const CONTROL_BUTTONS = [
  { event: PROCESS_EVENTS.ADMIT, label: 'Admit', hint: 'New → Ready' },
  { event: PROCESS_EVENTS.DISPATCH, label: 'Dispatch', hint: 'Ready → Running' },
  { event: PROCESS_EVENTS.TIMEOUT, label: 'Timeout', hint: 'Running → Ready' },
  { event: PROCESS_EVENTS.IO_REQUEST, label: 'I/O Request', hint: 'Running → Waiting' },
  { event: PROCESS_EVENTS.IO_COMPLETE, label: 'I/O Complete', hint: 'Waiting → Ready' },
  { event: PROCESS_EVENTS.EXIT, label: 'Exit', hint: 'Running → Terminated' },
];

export function ControlDeck({ onTriggerEvent, lastFeedback }) {
  const isError = lastFeedback && !lastFeedback.ok;

  return (
    <section
      aria-label="Kernel event controls and transition feedback"
      className="blueprint-panel border p-4"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
      }}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="lg:max-w-xl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight">Kernel Event Controls</h2>
            <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              ALL SIGNALS ENABLED
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CONTROL_BUTTONS.map(({ event, label, hint }) => (
              <button
                key={event}
                type="button"
                onClick={() => onTriggerEvent(event)}
                className="min-h-[48px] cursor-pointer border px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-panel-alt)]"
                style={{
                  backgroundColor: 'var(--surface-step)',
                  borderColor: 'var(--border-ink)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-offset-sm)',
                  color: 'var(--ink-primary)',
                }}
              >
                <span className="block text-sm font-bold">{label}</span>
                <span className="block font-mono text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  {hint}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="flex-1 border p-3.5"
          style={{
            backgroundColor: !lastFeedback
              ? 'var(--surface-panel-alt)'
              : isError
                ? 'var(--feedback-error-bg)'
                : 'var(--feedback-valid-bg)',
            borderColor: !lastFeedback
              ? 'var(--border-subtle)'
              : isError
                ? 'var(--feedback-error-border)'
                : 'var(--feedback-valid-border)',
            borderLeftWidth: '4px',
            color: !lastFeedback
              ? 'var(--ink-primary)'
              : isError
                ? 'var(--feedback-error-ink)'
                : 'var(--feedback-valid-ink)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          {!lastFeedback ? (
            <div>
              <p className="font-mono text-xs font-bold">KERNEL BUS · READY</p>
              <p className="mt-1 text-sm font-medium">
                Create a process or load Guided Demo, select any process card, and trigger a
                kernel event to test valid or invalid transitions.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">
                  {lastFeedback.ok ? 'TRANSITION ACCEPTED' : 'INVALID TRANSITION BLOCKED'}
                </span>
                <span className="tabular-nums font-mono text-xs font-semibold">
                  t={String(lastFeedback.tick).padStart(2, '0')}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs font-semibold">
                <span>
                  Process: {lastFeedback.pid ?? 'None'}
                  {lastFeedback.pid ? ` (${lastFeedback.processName})` : ''}
                </span>
                <span>State: {lastFeedback.currentState ?? 'None'}</span>
                <span>Event: {lastFeedback.event}</span>
              </div>

              <p className="text-sm font-semibold leading-snug">{lastFeedback.reason}</p>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="font-mono text-xs font-bold">Valid next events:</span>
                {lastFeedback.validNextEvents.length === 0 ? (
                  <span className="font-mono text-xs font-semibold">None (Terminated)</span>
                ) : (
                  lastFeedback.validNextEvents.map((ev) => (
                    <span
                      key={ev}
                      className="border px-1.5 py-0.5 font-mono text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--surface-card)',
                        borderColor: 'var(--border-ink)',
                        color: 'var(--ink-primary)',
                        borderRadius: 'var(--radius-chip)',
                      }}
                    >
                      {ev}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
