import { getValidEvents } from '../engine/processStateMachine.js';
import { StateIcon } from './StateIcon.jsx';
import { STATE_VISUALS } from './stateVisuals.js';

export function ProcessDetailsPanel({ selectedProcess }) {
  const validNextEvents = selectedProcess ? getValidEvents(selectedProcess.state) : ['create'];
  const visual = selectedProcess ? STATE_VISUALS[selectedProcess.state] : null;

  return (
    <section
      aria-label="Selected process details"
      className="blueprint-panel border p-4"
      style={{
        backgroundColor: 'var(--surface-panel-alt)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
      }}
    >
      <header
        className="flex items-center justify-between gap-2 border-b pb-2"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <h2 className="text-lg font-bold tracking-tight">Selected Process</h2>
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
          PCB INSPECTOR
        </span>
      </header>

      {!selectedProcess ? (
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          No process selected. Create a process or load the Guided Demo to inspect its PCB and
          valid transitions.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="tabular-nums border px-2 py-0.5 font-mono text-sm font-bold"
                style={{
                  backgroundColor: visual.bg,
                  borderColor: visual.border,
                  color: visual.ink,
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                {selectedProcess.pid}
              </span>
              <span className="text-base font-bold">{selectedProcess.name}</span>
            </div>

            <span
              className="tabular-nums font-mono text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Steps: {selectedProcess.stepCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              STATE:
            </span>
            <span
              className="inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-xs font-bold"
              style={{
                backgroundColor: visual.bg,
                borderColor: visual.border,
                color: visual.ink,
                borderRadius: 'var(--radius-chip)',
              }}
            >
              <StateIcon state={selectedProcess.state} size={13} />
              <span>{selectedProcess.state}</span>
            </span>
          </div>

          {selectedProcess.history.length > 0 ? (
            <p className="font-mono text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Last:{' '}
              {selectedProcess.history[selectedProcess.history.length - 1].from ?? 'None'}{' '}
              —{selectedProcess.history[selectedProcess.history.length - 1].event}→{' '}
              {selectedProcess.history[selectedProcess.history.length - 1].to}
            </p>
          ) : null}

          <div>
            <p className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              VALID NEXT EVENTS (highlighted in controls below):
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {validNextEvents.length === 0 ? (
                <span
                  className="border px-2 py-0.5 font-mono text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--surface-step)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-chip)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  None (Terminated)
                </span>
              ) : (
                validNextEvents.map((ev) => (
                  <span
                    key={ev}
                    className="border px-2 py-0.5 font-mono text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--feedback-valid-bg)',
                      borderColor: 'var(--feedback-valid-border)',
                      color: 'var(--feedback-valid-ink)',
                      borderRadius: 'var(--radius-chip)',
                    }}
                  >
                    {ev}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
