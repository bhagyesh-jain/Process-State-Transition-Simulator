import { useState } from 'react';
import { LayoutGroup, MotionConfig } from 'motion/react';
import { PROCESS_STATES } from './engine/processStateMachine.js';
import {
  createGuidedDemo,
  createInitialSimulation,
  getProcessesByChamber,
  selectProcess,
  spawnProcess,
  triggerSimulationEvent,
} from './engine/processSimulator.js';
import { BentoChamber } from './components/BentoChamber.jsx';
import { ControlDeck } from './components/ControlDeck.jsx';
import { EventTimeline } from './components/EventTimeline.jsx';
import { ExportPdfButton } from './components/ExportPdfButton.jsx';
import { LearnMapView } from './components/LearnMapView.jsx';
import { ProcessDetailsPanel } from './components/ProcessDetailsPanel.jsx';
import { StateIcon } from './components/StateIcon.jsx';
import { STATE_VISUALS } from './components/stateVisuals.js';
import { TEAM_PHOTOS } from './data/teamPhotos.js';
import { StoryModeView } from './components/StoryModeView.jsx';

const TEAM_MEMBERS = [
  'Kushagra Singh Tomar',
  'Bhagyesh Jain',
  'Harshit Singhi',
  'Aanchal Gupta',
];

// Photo shown below each member's name in the footer team strip.
const TEAM_CARDS = [
  { name: 'Kushagra Singh Tomar', photo: TEAM_PHOTOS.kushagra },
  { name: 'Bhagyesh Jain', photo: TEAM_PHOTOS.bhagyesh },
  { name: 'Harshit Singhi', photo: TEAM_PHOTOS.harshit },
  { name: 'Aanchal Gupta', photo: TEAM_PHOTOS.aanchal },
];

// Compact lifecycle strip shown under the header in every mode:
// state chip, then the kernel event that moves a process out of it.
const TRANSITION_STRIP = [
  { state: PROCESS_STATES.NEW, event: 'admit' },
  { state: PROCESS_STATES.READY, event: 'dispatch' },
  { state: PROCESS_STATES.RUNNING, event: 'timeout / I/O request / exit' },
  { state: PROCESS_STATES.WAITING, event: 'I/O complete → Ready' },
  { state: PROCESS_STATES.TERMINATED, event: null },
];

const MODE_TABS = [
  { id: 'simulate', label: 'Simulate', code: 'M1' },
  { id: 'learn', label: 'Learn Map', code: 'M2' },
  { id: 'story', label: 'Story Mode', code: 'M3' },
];

export default function App() {
  const [activeMode, setActiveMode] = useState('simulate');
  const [sim, setSim] = useState(() => createInitialSimulation());
  const [processName, setProcessName] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(null);

  const chambers = getProcessesByChamber(sim);
  const selectedProcess =
    sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null;
  const activeModeTab =
    MODE_TABS.find((tab) => tab.id === activeMode) ?? MODE_TABS[0];

  function handleCreateProcess(e) {
    e.preventDefault();
    setSim((prev) => spawnProcess(prev, processName));
    setProcessName('');
  }

  function handleSelectProcess(pid) {
    setSim((prev) => selectProcess(prev, pid));
  }

  function handleTriggerEvent(event) {
    setSim((prev) => triggerSimulationEvent(prev, event));
  }

  function handleGuidedDemo() {
    setSim(createGuidedDemo());
    setProcessName('');
  }

  function handleReset() {
    setSim(createInitialSimulation());
    setProcessName('');
  }

  async function handleExportPdf() {
    if (isExporting) return;
    const mode = activeMode;
    const snapshot = { sim, chambers, selectedProcess };
    setExportError(null);
    setIsExporting(true);
    try {
      const { exportModePdf } = await import('./pdf/index.js');
      await exportModePdf(mode, snapshot);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportError('Could not generate the PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className="blueprint-grid-bg min-h-screen p-3 sm:p-4 lg:p-5">
          <div className="mx-auto flex max-w-[1480px] flex-col gap-3.5">
            {/* Top Engineering Header + Mode Tabs + Optional Spawn Bar */}
            <header className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
              <div
                className={`blueprint-panel flex flex-col justify-between gap-3 border p-4 ${
                  activeMode === 'simulate' ? 'lg:col-span-7' : 'lg:col-span-12'
                }`}
                style={{
                  backgroundColor: 'var(--surface-card)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-chamber)',
                  boxShadow: 'var(--shadow-offset)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="font-mono text-xs font-bold uppercase tracking-widest"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      Operating System (CSIT-502) · OS Innovative Practice Assignment
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        CacheOS — Process Lifecycle Lab
                      </h1>
                      <span
                        className="border px-2.5 py-1 font-mono text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--border-ink)',
                          borderColor: 'var(--border-ink)',
                          color: 'var(--surface-card)',
                          borderRadius: 'var(--radius-chip)',
                        }}
                      >
                        Group G3 · Team Cache
                      </span>
                    </div>
                    <p className="mt-1 text-base font-semibold leading-snug">
                      Topic: Process State Transition Simulator
                    </p>
                    <p
                      className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <span className="font-mono text-xs font-bold">TEAM:</span>
                      {TEAM_MEMBERS.map((name) => (
                        <span
                          key={name}
                          className="border px-2 py-0.5 text-sm font-semibold"
                          style={{
                            backgroundColor: 'var(--surface-step)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--ink-primary)',
                            borderRadius: 'var(--radius-chip)',
                          }}
                        >
                          {name}
                        </span>
                      ))}
                      <span className="ml-1 font-medium">
                        Faculty: Prof. Shruti Lashkari
                      </span>
                    </p>
                    <p
                      className="mt-2 text-sm leading-snug sm:text-base"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {activeMode === 'simulate'
                        ? 'Create processes, select a card, and trigger kernel events. Valid transitions move across chambers; invalid ones explain the kernel rule.'
                        : activeMode === 'learn'
                          ? 'Inspect states, plain-English analogies, animated transition paths, and blocked jump rules on the interactive blueprint diagram.'
                          : 'Follow process P1 step by step from admission through I/O wait, time-slice preemption, and exit.'}
                    </p>
                  </div>

                  {/* Top-Level Mode Tabs + Export PDF action */}
                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <div className="flex flex-wrap items-start gap-2">
                      <nav
                        role="tablist"
                        aria-label="CacheOS workspace modes"
                        className="flex flex-wrap gap-1.5 border p-1"
                        style={{
                          backgroundColor: 'var(--surface-step)',
                          borderColor: 'var(--border-subtle)',
                          borderRadius: 'var(--radius-card)',
                        }}
                      >
                        {MODE_TABS.map((tab) => {
                          const isActive = activeMode === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => setActiveMode(tab.id)}
                              className="min-h-[36px] cursor-pointer border px-3 py-1 text-xs font-bold transition-colors duration-150 sm:text-sm"
                              style={{
                                backgroundColor: isActive
                                  ? 'var(--border-ink)'
                                  : 'var(--surface-card)',
                                borderColor: isActive
                                  ? 'var(--border-ink)'
                                  : 'var(--border-subtle)',
                                color: isActive
                                  ? 'var(--surface-card)'
                                  : 'var(--ink-primary)',
                                borderRadius: 'var(--radius-chip)',
                              }}
                            >
                              <span className="mr-1.5 font-mono text-[11px] opacity-80">
                                {tab.code}
                              </span>
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </nav>
                      <div className="flex flex-col items-end gap-1.5">
                        <ExportPdfButton
                          modeCode={activeModeTab.code}
                          modeLabel={activeModeTab.label}
                          busy={isExporting}
                          onExport={handleExportPdf}
                        />
                        {exportError ? (
                          <p
                            role="alert"
                            className="max-w-[260px] border px-2 py-1 text-xs font-semibold leading-snug"
                            style={{
                              backgroundColor: 'var(--feedback-error-bg)',
                              borderColor: 'var(--feedback-error-border)',
                              color: 'var(--feedback-error-ink)',
                              borderRadius: 'var(--radius-chip)',
                            }}
                          >
                            {exportError}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {activeMode === 'simulate' ? (
                <div
                  className="blueprint-panel flex flex-col justify-between gap-2.5 border p-4 lg:col-span-5"
                  style={{
                    backgroundColor: 'var(--surface-card)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-chamber)',
                    boxShadow: 'var(--shadow-offset)',
                  }}
                >
                  <form
                    onSubmit={handleCreateProcess}
                    className="flex flex-col gap-2 sm:flex-row sm:items-end"
                  >
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="process-name-input"
                        className="block font-mono text-xs font-bold"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        NEXT PID: P{sim.nextPidNumber}
                      </label>
                      <input
                        id="process-name-input"
                        name="processName"
                        type="text"
                        value={processName}
                        onChange={(e) => setProcessName(e.target.value)}
                        placeholder="Process name (e.g. cache-sync)…"
                        autoComplete="off"
                        spellCheck={false}
                        className="mt-1 min-h-[40px] w-full border px-3 py-1.5 text-sm font-medium"
                        style={{
                          backgroundColor: 'var(--surface-panel-alt)',
                          borderColor: 'var(--border-ink)',
                          borderRadius: 'var(--radius-card)',
                          color: 'var(--ink-primary)',
                        }}
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[40px] shrink-0 cursor-pointer border px-3.5 py-1.5 text-sm font-bold transition-colors duration-150"
                      style={{
                        backgroundColor: 'var(--state-new-bg)',
                        borderColor: 'var(--state-new-border)',
                        color: 'var(--state-new-ink)',
                        borderRadius: 'var(--radius-card)',
                        boxShadow: 'var(--shadow-offset-sm)',
                      }}
                    >
                      Create Process
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="tabular-nums font-mono text-sm font-semibold"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      Processes: {sim.processes.length} · CPU:{' '}
                      {chambers[PROCESS_STATES.RUNNING][0]?.pid ?? 'idle'} · Tick t=
                      {String(sim.tick).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleGuidedDemo}
                        className="min-h-[36px] cursor-pointer border px-3 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--state-ready-bg)',
                          borderColor: 'var(--state-ready-border)',
                          color: 'var(--state-ready-ink)',
                          borderRadius: 'var(--radius-card)',
                          boxShadow: 'var(--shadow-offset-sm)',
                        }}
                      >
                        Guided Demo
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="min-h-[36px] cursor-pointer border px-3 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--state-terminated-bg)',
                          borderColor: 'var(--state-terminated-border)',
                          color: 'var(--state-terminated-ink)',
                          borderRadius: 'var(--radius-card)',
                          boxShadow: 'var(--shadow-offset-sm)',
                        }}
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </header>

            {/* State legend / transition strip — the whole lifecycle at a glance */}
            <section
              aria-label="Process lifecycle legend"
              className="blueprint-panel border px-4 py-3"
              style={{
                backgroundColor: 'var(--surface-card)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-chamber)',
                boxShadow: 'var(--shadow-offset)',
              }}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                <span
                  className="font-mono text-xs font-bold uppercase tracking-widest"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Lifecycle
                </span>
                {TRANSITION_STRIP.map(({ state, event }) => {
                  const visual = STATE_VISUALS[state];
                  const count = chambers[state].length;
                  return (
                    <span key={state} className="flex items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-sm font-bold"
                        style={{
                          backgroundColor: visual.bg,
                          borderColor: visual.border,
                          color: visual.ink,
                          borderRadius: 'var(--radius-chip)',
                        }}
                      >
                        <StateIcon state={state} size={15} />
                        {state}
                        <span className="tabular-nums font-mono text-xs">
                          ({count})
                        </span>
                      </span>
                      {event ? (
                        <span
                          className="font-mono text-xs font-semibold"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          —{event}→
                        </span>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </section>

            {/* Active Mode Workspace */}
            <main>
              {activeMode === 'simulate' ? (
                <div className="flex flex-col gap-3.5">
                  {sim.processes.length === 0 ? (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-3 border px-4 py-3"
                      style={{
                        backgroundColor: 'var(--state-new-bg)',
                        borderColor: 'var(--state-new-border)',
                        color: 'var(--state-new-ink)',
                        borderRadius: 'var(--radius-chamber)',
                        boxShadow: 'var(--shadow-offset)',
                      }}
                    >
                      <p className="text-base font-semibold">
                        Create a process to begin — name it above and press{' '}
                        <strong>Create Process</strong>, or load the ready-made demo
                        scenario.
                      </p>
                      <button
                        type="button"
                        onClick={handleGuidedDemo}
                        className="min-h-[40px] shrink-0 cursor-pointer border px-4 py-1.5 text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--surface-card)',
                          borderColor: 'var(--state-new-border)',
                          color: 'var(--state-new-ink)',
                          borderRadius: 'var(--radius-card)',
                          boxShadow: 'var(--shadow-offset-sm)',
                        }}
                      >
                        Load Guided Demo
                      </button>
                    </div>
                  ) : null}
                  <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
                    {/* Left Column: New + Ready Queue */}
                    <div className="flex flex-col gap-3.5 lg:col-span-4">
                      <BentoChamber
                        state={PROCESS_STATES.NEW}
                        processes={chambers[PROCESS_STATES.NEW]}
                        selectedPid={sim.selectedPid}
                        onSelectProcess={handleSelectProcess}
                      />
                      <BentoChamber
                        state={PROCESS_STATES.READY}
                        processes={chambers[PROCESS_STATES.READY]}
                        selectedPid={sim.selectedPid}
                        onSelectProcess={handleSelectProcess}
                        className="flex-1"
                      />
                    </div>

                    {/* Center Column: Tall CPU / Running Chamber */}
                    <div className="flex flex-col lg:col-span-4">
                      <BentoChamber
                        state={PROCESS_STATES.RUNNING}
                        processes={chambers[PROCESS_STATES.RUNNING]}
                        selectedPid={sim.selectedPid}
                        onSelectProcess={handleSelectProcess}
                        isCpuChamber
                        className="min-h-[260px] flex-1"
                      />
                    </div>

                    {/* Right Column: Waiting/Blocked + Terminated + Selected Details */}
                    <div className="flex flex-col gap-3.5 lg:col-span-4">
                      <BentoChamber
                        state={PROCESS_STATES.WAITING}
                        processes={chambers[PROCESS_STATES.WAITING]}
                        selectedPid={sim.selectedPid}
                        onSelectProcess={handleSelectProcess}
                      />
                      <BentoChamber
                        state={PROCESS_STATES.TERMINATED}
                        processes={chambers[PROCESS_STATES.TERMINATED]}
                        selectedPid={sim.selectedPid}
                        onSelectProcess={handleSelectProcess}
                      />
                      <ProcessDetailsPanel selectedProcess={selectedProcess} />
                    </div>
                  </div>

                  <ControlDeck
                    onTriggerEvent={handleTriggerEvent}
                    lastFeedback={sim.lastFeedback}
                    selectedProcess={selectedProcess}
                  />
                  <EventTimeline logs={sim.logs} />
                </div>
              ) : activeMode === 'learn' ? (
                <LearnMapView />
              ) : (
                <StoryModeView />
              )}
            </main>

            <footer
              className="blueprint-panel border px-4 py-4 text-sm"
              style={{
                backgroundColor: 'var(--surface-card)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-chamber)',
                boxShadow: 'var(--shadow-offset)',
                color: 'var(--ink-secondary)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  CacheOS — Process State Transition Simulator
                </span>
                <span>Group G3 · Team Cache</span>
                <span>Operating System (CSIT-502) · Prof. Shruti Lashkari</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TEAM_CARDS.map((member) => (
                  <figure key={member.name} className="flex flex-col items-center gap-2 text-center">
                    <figcaption
                      className="text-sm font-bold leading-tight"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {member.name}
                    </figcaption>
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        width="440"
                        height="550"
                        loading="lazy"
                        className="aspect-[4/5] w-full max-w-[180px] border object-cover"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          borderRadius: 'var(--radius-card)',
                        }}
                      />
                    ) : (
                      <div
                        aria-label={`${member.name} photo coming soon`}
                        className="flex aspect-[4/5] w-full max-w-[180px] items-center justify-center border text-3xl font-bold"
                        style={{
                          backgroundColor: 'var(--surface-step)',
                          borderColor: 'var(--border-subtle)',
                          borderRadius: 'var(--radius-card)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        BJ
                      </div>
                    )}
                  </figure>
                ))}
              </div>
            </footer>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
