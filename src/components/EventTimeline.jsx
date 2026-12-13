export function EventTimeline({ logs }) {
  const orderedLogs = [...logs].reverse();

  return (
    <section
      aria-label="Event log timeline"
      className="blueprint-panel border p-4"
      style={{
        backgroundColor: 'var(--surface-step)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight">Event Log Timeline</h2>
          <span
            className="tabular-nums border px-2 py-0.5 font-mono text-xs font-bold"
            style={{
              backgroundColor: 'var(--surface-card)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-chip)',
            }}
          >
            {logs.length} events
          </span>
        </div>
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
          CHRONOLOGICAL TRACE · LATEST FIRST
        </span>
      </header>

      {orderedLogs.length === 0 ? (
        <p className="mt-3 font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>
          Trace buffer empty. Every create, transition, and blocked attempt appears here with tick
          order.
        </p>
      ) : (
        <ol className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {orderedLogs.map((entry) => (
            <li
              key={entry.id}
              className="min-w-[235px] max-w-[275px] shrink-0 border p-2.5"
              style={{
                backgroundColor: 'var(--surface-card)',
                borderColor: entry.ok
                  ? 'var(--feedback-valid-border)'
                  : 'var(--feedback-error-border)',
                borderLeftWidth: '4px',
                borderRadius: 'var(--radius-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="tabular-nums font-mono text-xs font-bold">
                  t={String(entry.tick).padStart(2, '0')} · {entry.pid}
                </span>
                <span
                  className="border px-1.5 py-0.5 font-mono text-[11px] font-bold"
                  style={{
                    backgroundColor: entry.ok
                      ? 'var(--feedback-valid-bg)'
                      : 'var(--feedback-error-bg)',
                    borderColor: entry.ok
                      ? 'var(--feedback-valid-border)'
                      : 'var(--feedback-error-border)',
                    color: entry.ok ? 'var(--feedback-valid-ink)' : 'var(--feedback-error-ink)',
                    borderRadius: 'var(--radius-chip)',
                  }}
                >
                  {entry.ok ? 'OK' : 'BLOCKED'}
                </span>
              </div>

              <p className="mt-1.5 font-mono text-xs font-semibold">
                {entry.ok
                  ? `${entry.from ?? 'None'} → ${entry.event} → ${entry.to}`
                  : `${entry.from ?? 'None'} ✕ ${entry.event}`}
              </p>

              <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {entry.reason}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
