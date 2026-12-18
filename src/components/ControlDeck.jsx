import { PROCESS_EVENTS, getValidEvents } from '../engine/processStateMachine.js';

const CONTROL_BUTTONS = [
  { event: PROCESS_EVENTS.ADMIT, label: 'Admit', hint: 'New → Ready' },
  { event: PROCESS_EVENTS.DISPATCH, label: 'Dispatch', hint: 'Ready → Running' },
  { event: PROCESS_EVENTS.TIMEOUT, label: 'Timeout', hint: 'Running → Ready' },
  { event: PROCESS_EVENTS.IO_REQUEST, label: 'I/O Request', hint: 'Running → Waiting' },
  { event: PROCESS_EVENTS.IO_COMPLETE, label: 'I/O Complete', hint: 'Waiting → Ready' },
  { event: PROCESS_EVENTS.EXIT, label: 'Exit', hint: 'Running → Terminated' },
];

export function ControlDeck({ onTriggerEvent, lastFeedback, selectedProcess = null }) {
  const isError = lastFeedback && !lastFeedback.ok;
  // Events the engine would accept for the selected process right now.
  // Invalid buttons stay enabled on purpose: clicking one shows the kernel
  // rule that blocks it, which is half the teaching value of the lab.
  const validEvents = selectedProcess ? getValidEvents(selectedProcess.state) : [];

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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight">Kernel Event Controls</h2>
            <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {selectedProcess
                ? `SELECTED: ${selectedProcess.pid} · ${selectedProcess.state.toUpperCase()}`
                : 'NO PROCESS SELECTED'}
            </span>
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {selectedProcess
              ? 'Highlighted events are valid for the selected process now. Greyed events still respond — the kernel explains why they are blocked.'
              : 'Create or select a process first; its valid events will light up here.'}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {CONTROL_BUTTONS.map(({ event, label, hint }) => {
              const isValid = validEvents.includes(event);
              return (
                <button
                  key={event}
                  type="button"
                  onClick={() => onTriggerEvent(event)}
                  aria-label={`${label} (${hint})${isValid ? ' — valid for selected process' : ''}`}
                  title={
                    isValid
                      ? `Valid now for ${selectedProcess.pid}`
                      : 'Not valid for the selected process — click to see the kernel rule'
                  }
                  className={`min-h-[60px] cursor-pointer border px-3 py-2 text-left transition-all duration-150 ${
                    isValid ? 'event-btn-valid' : 'event-btn-invalid'
                  }`}
                  style={{
                    backgroundColor: isValid
                      ? 'var(--feedback-valid-bg)'
                      : 'var(--surface-step)',
                    borderColor: isValid
                      ? 'var(--feedback-valid-border)'
                      : 'var(--border-subtle)',
                    borderWidth: isValid ? '2px' : '1px',
                    borderRadius: 'var(--radius-card)',
                    boxShadow: 'var(--shadow-offset-sm)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-base font-bold">{label}</span>
                    {isValid ? (
                      <span
                        className="border px-1.5 py-0.5 font-mono text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--surface-card)',
                          borderColor: 'var(--feedback-valid-border)',
                          color: 'var(--feedback-valid-ink)',
                          borderRadius: 'var(--radius-chip)',
                        }}
                      >
                        ✓ VALID
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={lastFeedback ? lastFeedback.tick : 'idle'}
          role="status"
          aria-live="polite"
          className="feedback-banner flex-1 border p-4"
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
            borderLeftWidth: '6px',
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
              <p className="font-mono text-sm font-bold">KERNEL BUS · READY</p>
              <p className="mt-1 text-base font-medium">
                Create a process or load Guided Demo, select any process card, and trigger a
                kernel event to test valid or invalid transitions.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold">
                  {lastFeedback.ok
                    ? '✓ TRANSITION ACCEPTED'
                    : '✕ INVALID TRANSITION BLOCKED'}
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

              <p className="text-base font-semibold leading-snug">{lastFeedback.reason}</p>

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
