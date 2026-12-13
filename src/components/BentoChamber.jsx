import { PROCESS_STATES } from '../engine/processStateMachine.js';
import { ProcessCard } from './ProcessCard.jsx';
import { StateIcon } from './StateIcon.jsx';
import { STATE_VISUALS } from './stateVisuals.js';

export function BentoChamber({
  state,
  processes,
  selectedPid,
  onSelectProcess,
  isCpuChamber = false,
  className = '',
}) {
  const visual = STATE_VISUALS[state];
  const isReady = state === PROCESS_STATES.READY;

  return (
    <section
      aria-label={`${state} chamber`}
      className={`flex flex-col border-2 p-4 ${isCpuChamber ? 'cpu-cache-steps' : ''} ${className}`}
      style={{
        backgroundColor: isCpuChamber ? undefined : visual.bg,
        borderColor: 'var(--border-ink)',
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
        color: visual.ink,
      }}
    >
      <header className="flex items-start justify-between gap-2 border-b-2 pb-2.5" style={{ borderColor: visual.border }}>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StateIcon state={state} size={18} />
            <h2 className="text-base font-bold tracking-tight md:text-lg">
              {isCpuChamber ? 'CPU / Running' : state}
            </h2>
          </div>
          <p className="mt-0.5 font-mono text-xs font-medium" style={{ color: visual.ink }}>
            {visual.subtitle}
          </p>
        </div>

        <span
          className="tabular-nums shrink-0 border-2 px-2 py-0.5 font-mono text-xs font-bold"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: 'var(--border-ink)',
            color: 'var(--ink-primary)',
            borderRadius: 'var(--radius-chip)',
          }}
        >
          {processes.length}
        </span>
      </header>

      <div
        className={`mt-3 flex flex-1 flex-col gap-2.5 ${
          isCpuChamber ? 'justify-center' : 'justify-start'
        }`}
      >
        {processes.length === 0 ? (
          <div
            className="flex flex-1 items-center justify-center border-2 border-dashed px-3 py-5 text-center"
            style={{
              backgroundColor: 'var(--surface-card)',
              borderColor: visual.border,
              borderRadius: 'var(--radius-card)',
              color: 'var(--ink-secondary)',
            }}
          >
            <p className="max-w-[24ch] text-xs font-medium leading-relaxed md:text-sm">
              {visual.emptyText}
            </p>
          </div>
        ) : (
          processes.map((proc, index) => (
            <ProcessCard
              key={proc.pid}
              process={proc}
              isSelected={proc.pid === selectedPid}
              onSelect={onSelectProcess}
              queueIndex={isReady ? index : null}
            />
          ))
        )}
      </div>

      {isCpuChamber ? (
        <footer
          className="mt-3 flex items-center justify-between border-2 px-3 py-2 font-mono text-xs font-semibold"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: 'var(--border-ink)',
            borderRadius: 'var(--radius-card)',
            color: 'var(--ink-primary)',
          }}
        >
          <span>CORE 0 STATUS</span>
          <span className="tabular-nums">
            {processes.length > 0 ? `EXECUTING ${processes[0].pid}` : 'IDLE'}
          </span>
        </footer>
      ) : null}
    </section>
  );
}
