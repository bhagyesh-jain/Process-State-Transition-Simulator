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
  const cpuBusy = isCpuChamber && processes.length > 0;

  return (
    <section
      aria-label={`${state} chamber`}
      className={`blueprint-panel flex flex-col border p-4 ${isCpuChamber ? 'cpu-blueprint-rack' : ''} ${cpuBusy ? 'cpu-chamber-live' : ''} ${className}`}
      style={{
        backgroundColor: isCpuChamber ? undefined : 'var(--surface-card)',
        borderColor: cpuBusy ? visual.border : 'var(--border-subtle)',
        borderWidth: cpuBusy ? '2px' : '1px',
        borderLeftWidth: '6px',
        borderLeftColor: visual.border,
        borderRadius: 'var(--radius-chamber)',
        boxShadow: 'var(--shadow-offset)',
        color: 'var(--ink-primary)',
      }}
    >
      <header
        className="flex items-start justify-between gap-2 border-b px-2.5 py-2"
        style={{
          backgroundColor: visual.bg,
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-chip)',
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2" style={{ color: visual.ink }}>
            <span className="font-mono text-xs font-bold opacity-80">{visual.code}</span>
            <StateIcon state={state} size={19} />
            <h2 className="text-lg font-bold tracking-tight md:text-xl">
              {isCpuChamber ? 'CPU / Running' : state}
            </h2>
          </div>
          <p className="mt-0.5 font-mono text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {visual.subtitle}
          </p>
        </div>

        <span
          className="tabular-nums shrink-0 border px-2.5 py-1 font-mono text-sm font-bold"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: visual.border,
            color: visual.ink,
            borderRadius: 'var(--radius-chip)',
          }}
        >
          {processes.length} {processes.length === 1 ? 'process' : 'processes'}
        </span>
      </header>

      {isCpuChamber ? (
        <div
          aria-hidden="true"
          className="mt-2 flex items-center justify-between border-b pb-1 font-mono text-[10px] font-semibold tracking-wider"
          style={{ borderColor: 'var(--grid-major)', color: 'var(--ink-secondary)' }}
        >
          <span>| 00</span>
          <span>| 25</span>
          <span>| 50</span>
          <span>| 75</span>
          <span>| 100 CLK</span>
        </div>
      ) : null}

      <div
        className={`mt-3 flex flex-1 flex-col gap-2 ${
          isCpuChamber ? 'justify-center' : 'justify-start'
        }`}
      >
        {processes.length === 0 ? (
          <div
            className="flex flex-1 items-center justify-center border border-dashed px-3 py-5 text-center"
            style={{
              backgroundColor: 'var(--surface-panel-alt)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
              color: 'var(--ink-secondary)',
            }}
          >
            <p className="max-w-[30ch] text-sm font-medium leading-relaxed md:text-base">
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
          className="mt-3 flex items-center justify-between border px-3 py-2 font-mono text-xs font-semibold"
          style={{
            backgroundColor: 'var(--surface-step)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
            color: 'var(--ink-primary)',
          }}
        >
          <span>CORE 0 REGISTER</span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cpuBusy ? 'cpu-live-dot inline-block h-3 w-3 rounded-full' : 'inline-block h-3 w-3 rounded-full'}
              style={{
                backgroundColor: cpuBusy ? 'var(--cpu-live)' : 'var(--border-subtle)',
              }}
            />
            <span className="tabular-nums text-sm font-bold" style={{ color: visual.ink }}>
              {cpuBusy ? `EXECUTING ${processes[0].pid}` : 'CPU IDLE'}
            </span>
          </span>
        </footer>
      ) : null}
    </section>
  );
}
