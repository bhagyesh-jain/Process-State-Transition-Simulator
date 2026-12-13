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
import { LearnMapView } from './components/LearnMapView.jsx';
import { ProcessDetailsPanel } from './components/ProcessDetailsPanel.jsx';
import { StoryModeView } from './components/StoryModeView.jsx';

const MODE_TABS = [
  { id: 'simulate', label: 'Simulate', code: 'M1' },
  { id: 'learn', label: 'Learn Map', code: 'M2' },
  { id: 'story', label: 'Story Mode', code: 'M3' },
];

export default function App() {
  const [activeMode, setActiveMode] = useState('simulate');
  const [sim, setSim] = useState(() => createInitialSimulation());
  const [processName, setProcessName] = useState('');

  const chambers = getProcessesByChamber(sim);
  const selectedProcess =
    sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null;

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
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        CacheOS — Process Lifecycle Lab
                      </h1>
                      <span
                        className="border px-2 py-0.5 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: 'var(--surface-step)',
                          borderColor: 'var(--border-ink)',
                          borderRadius: 'var(--radius-chip)',
                        }}
                      >
                        Group G3 · Team Cache
                      </span>
                    </div>
                    <p
                      className="mt-1 text-sm leading-snug"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {activeMode === 'simulate'
                        ? 'Create processes, select a card, and trigger kernel events. Valid transitions move across chambers; invalid ones explain the kernel rule.'
                        : activeMode === 'learn'
                          ? 'Inspect states, plain-English analogies, animated transition paths, and blocked jump rules on the interactive blueprint diagram.'
                          : 'Follow process P1 step by step from admission through I/O wait, time-slice preemption, and exit.'}
                    </p>
                  </div>

                  {/* Top-Level Mode Tabs */}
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
                      className="tabular-nums font-mono text-xs font-semibold"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      Active processes: {sim.processes.length}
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

            {/* Active Mode Workspace */}
            <main>
              {activeMode === 'simulate' ? (
                <div className="flex flex-col gap-3.5">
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
                  />
                  <EventTimeline logs={sim.logs} />
                </div>
              ) : activeMode === 'learn' ? (
                <LearnMapView />
              ) : (
                <StoryModeView />
              )}
            </main>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
