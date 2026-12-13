import { useEffect, useRef, useState } from 'react';
import { animate, svg } from 'animejs';
import { PROCESS_STATES } from '../engine/processStateMachine.js';
import {
  EVENT_PLAIN_LABELS,
  INVALID_JUMP_EXAMPLES,
  LEARN_MAP_EDGES,
  LEARN_MAP_NODES,
  STATE_GUIDE,
} from '../data/lifecycleGuideData.js';
import { StateIcon } from './StateIcon.jsx';
import { STATE_VISUALS } from './stateVisuals.js';

const MIN_ZOOM = 0.65;
const MAX_ZOOM = 1.85;

export function LearnMapView() {
  const [selectedState, setSelectedState] = useState(PROCESS_STATES.READY);
  const [activeEdgeId, setActiveEdgeId] = useState('edge-dispatch');
  const [activeInvalidId, setActiveInvalidId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, moved: false });
  const tokenRef = useRef(null);
  const pathRefs = useRef({});

  const activeEdge = LEARN_MAP_EDGES.find((edge) => edge.id === activeEdgeId) ?? null;
  const activeInvalid =
    INVALID_JUMP_EXAMPLES.find((item) => item.id === activeInvalidId) ?? null;
  const selectedGuide = selectedState ? STATE_GUIDE[selectedState] : null;

  // Animate process token along the selected valid path (or snap on reduced motion)
  useEffect(() => {
    const tokenEl = tokenRef.current;
    const activeId = activeEdgeId || activeInvalidId;
    const pathEl = activeId ? pathRefs.current[activeId] : null;

    if (!tokenEl || !pathEl) {
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const length = pathEl.getTotalLength();
      const mid = pathEl.getPointAtLength(length * 0.52);
      tokenEl.setAttribute('transform', `translate(${mid.x}, ${mid.y})`);
      return undefined;
    }

    const motionPath = svg.createMotionPath(pathEl);
    const anim = animate(tokenEl, {
      ...motionPath,
      duration: activeInvalidId ? 1400 : 1150,
      ease: 'inOutQuad',
      loop: true,
    });

    return () => {
      if (typeof anim?.pause === 'function') anim.pause();
      if (typeof anim?.revert === 'function') anim.revert();
    };
  }, [activeEdgeId, activeInvalidId]);

  function handleSelectNode(state) {
    setSelectedState(state);
    setActiveEdgeId(null);
    setActiveInvalidId(null);
  }

  function handleSelectEdge(edgeId) {
    setActiveEdgeId(edgeId);
    setActiveInvalidId(null);
    const edge = LEARN_MAP_EDGES.find((item) => item.id === edgeId);
    if (edge) {
      setSelectedState(edge.to);
    }
  }

  function handleSelectInvalid(invalidId) {
    setActiveInvalidId(invalidId);
    setActiveEdgeId(null);
    const item = INVALID_JUMP_EXAMPLES.find((ex) => ex.id === invalidId);
    if (item) {
      setSelectedState(item.from);
    }
  }

  function adjustZoom(delta) {
    setZoom((prev) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2)))));
  }

  function handleResetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handlePointerDown(e) {
    if (e.target.closest('[data-interactive="true"]')) {
      return;
    }
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    setPan({
      x: dragRef.current.originX + dx,
      y: dragRef.current.originY + dy,
    });
  }

  function handlePointerUp(e) {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleWheel(e) {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.1 : -0.1);
  }

  const activeVisual = activeEdge
    ? STATE_VISUALS[activeEdge.to]
    : activeInvalid
      ? { border: 'var(--feedback-error-border)', bg: 'var(--feedback-error-bg)' }
      : null;

  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      {/* Interactive SVG Blueprint Canvas */}
      <section
        aria-label="Interactive process lifecycle blueprint map"
        className="blueprint-panel flex flex-col border p-4 lg:col-span-8"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-chamber)',
          boxShadow: 'var(--shadow-offset)',
        }}
      >
        <header className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Process Lifecycle Blueprint Map
            </h2>
            <p className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Click any state block or transition arrow. Drag canvas to pan; scroll or use buttons to zoom.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustZoom(-0.15)}
              aria-label="Zoom out"
              className="min-h-[36px] min-w-[36px] cursor-pointer border px-2.5 font-mono text-sm font-bold"
              style={{
                backgroundColor: 'var(--surface-step)',
                borderColor: 'var(--border-ink)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              −
            </button>
            <span
              className="tabular-nums min-w-[54px] border px-2 py-1 text-center font-mono text-xs font-bold"
              style={{
                backgroundColor: 'var(--surface-panel-alt)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(0.15)}
              aria-label="Zoom in"
              className="min-h-[36px] min-w-[36px] cursor-pointer border px-2.5 font-mono text-sm font-bold"
              style={{
                backgroundColor: 'var(--surface-step)',
                borderColor: 'var(--border-ink)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              +
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="min-h-[36px] cursor-pointer border px-2.5 font-mono text-xs font-bold"
              style={{
                backgroundColor: 'var(--surface-step)',
                borderColor: 'var(--border-ink)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              Fit View
            </button>
          </div>
        </header>

        {/* Quick-access Invalid Jump Example Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
            BLOCKED EXAMPLES:
          </span>
          {INVALID_JUMP_EXAMPLES.map((ex) => {
            const isActive = activeInvalidId === ex.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectInvalid(ex.id)}
                aria-pressed={isActive}
                className="min-h-[34px] cursor-pointer border px-2.5 py-1 font-mono text-xs font-bold"
                style={{
                  backgroundColor: isActive ? 'var(--feedback-error-bg)' : 'var(--surface-panel-alt)',
                  borderColor: 'var(--feedback-error-border)',
                  color: 'var(--feedback-error-ink)',
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                {ex.title}
              </button>
            );
          })}
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className={`blueprint-grid-bg relative mt-3 overflow-hidden border ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            borderColor: 'var(--border-ink)',
            borderRadius: 'var(--radius-card)',
            touchAction: 'none',
          }}
        >
          <svg
            viewBox="0 0 980 520"
            className="h-[360px] w-full select-none sm:h-[460px] lg:h-[510px]"
            role="img"
            aria-label="5-state OS process transition diagram"
          >
            <defs>
              <marker
                id="bp-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--border-ink)" />
              </marker>
              <marker
                id="bp-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--state-running-border)" />
              </marker>
              <marker
                id="bp-arrow-blocked"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--feedback-error-border)" />
              </marker>
            </defs>

            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`} style={{ transformOrigin: 'center' }}>
              {/* Spawn origin dot */}
              <circle
                cx="30"
                cy="208"
                r="8"
                fill="var(--surface-card)"
                stroke="var(--border-ink)"
                strokeWidth="2"
              />
              <text
                x="30"
                y="236"
                textAnchor="middle"
                fill="var(--ink-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
                fontWeight="700"
              >
                SPAWN
              </text>

              {/* Invalid jump examples (dashed red with cross markers) */}
              {INVALID_JUMP_EXAMPLES.map((jump) => {
                const isActive = activeInvalidId === jump.id;
                return (
                  <g
                    key={jump.id}
                    data-interactive="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect blocked transition ${jump.title}`}
                    onClick={() => handleSelectInvalid(jump.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectInvalid(jump.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <path
                      ref={(el) => {
                        pathRefs.current[jump.id] = el;
                      }}
                      d={jump.d}
                      fill="none"
                      stroke="var(--feedback-error-border)"
                      strokeWidth={isActive ? 3.5 : 2}
                      strokeDasharray="6 6"
                      markerEnd="url(#bp-arrow-blocked)"
                    />
                    <path d={jump.d} fill="none" stroke="transparent" strokeWidth="18" />
                    <g transform={`translate(${jump.crossX}, ${jump.crossY})`}>
                      <rect
                        x="-44"
                        y="-14"
                        width="88"
                        height="26"
                        rx="2"
                        fill={isActive ? 'var(--feedback-error-bg)' : 'var(--surface-card)'}
                        stroke="var(--feedback-error-border)"
                        strokeWidth="1.5"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill="var(--feedback-error-ink)"
                        fontFamily="var(--font-mono)"
                        fontSize="12"
                        fontWeight="700"
                      >
                        ✕ BLOCKED
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 7 Valid transition arrows */}
              {LEARN_MAP_EDGES.map((edge) => {
                const isActive = activeEdgeId === edge.id;
                const targetVisual = STATE_VISUALS[edge.to];
                return (
                  <g
                    key={edge.id}
                    data-interactive="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect transition ${edge.label}: ${edge.from ?? 'Spawn'} to ${edge.to}`}
                    onClick={() => handleSelectEdge(edge.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectEdge(edge.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <path
                      ref={(el) => {
                        pathRefs.current[edge.id] = el;
                      }}
                      d={edge.d}
                      fill="none"
                      stroke={isActive ? targetVisual.border : 'var(--border-ink)'}
                      strokeWidth={isActive ? 3.5 : 2}
                      markerEnd={isActive ? 'url(#bp-arrow-active)' : 'url(#bp-arrow)'}
                    />
                    <path d={edge.d} fill="none" stroke="transparent" strokeWidth="18" />
                    <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                      <rect
                        x="-54"
                        y="-13"
                        width="108"
                        height="24"
                        rx="2"
                        fill={isActive ? targetVisual.bg : 'var(--surface-card)'}
                        stroke={isActive ? targetVisual.border : 'var(--border-subtle)'}
                        strokeWidth={isActive ? 2 : 1}
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill={isActive ? targetVisual.ink : 'var(--ink-primary)'}
                        fontFamily="var(--font-mono)"
                        fontSize="12"
                        fontWeight="700"
                      >
                        {edge.label}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 5 State Nodes */}
              {LEARN_MAP_NODES.map((node) => {
                const visual = STATE_VISUALS[node.state];
                const isSelected = selectedState === node.state;
                return (
                  <g
                    key={node.state}
                    data-interactive="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select state ${node.state}`}
                    onClick={() => handleSelectNode(node.state)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectNode(node.state);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x + 2}
                      y={node.y + 2}
                      width={node.w}
                      height={node.h}
                      rx="4"
                      fill="var(--shadow-step)"
                    />
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.w}
                      height={node.h}
                      rx="4"
                      fill={isSelected ? visual.bg : 'var(--surface-card)'}
                      stroke={isSelected ? 'var(--border-ink)' : visual.border}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <rect
                      x={node.x}
                      y={node.y}
                      width="6"
                      height={node.h}
                      rx="2"
                      fill={visual.border}
                    />
                    <text
                      x={node.x + 16}
                      y={node.y + 22}
                      fill={visual.ink}
                      fontFamily="var(--font-mono)"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {node.code} · {visual.shortTag}
                    </text>
                    <text
                      x={node.x + 16}
                      y={node.y + 46}
                      fill="var(--ink-primary)"
                      fontFamily="var(--font-sans)"
                      fontSize="16"
                      fontWeight="700"
                    >
                      {node.state}
                    </text>
                    <text
                      x={node.x + 16}
                      y={node.y + 68}
                      fill="var(--ink-secondary)"
                      fontFamily="var(--font-mono)"
                      fontSize="12"
                      fontWeight="500"
                    >
                      {node.analogyShort}
                    </text>
                  </g>
                );
              })}

              {/* Animated Process Token travelling along active edge */}
              {activeVisual ? (
                <g ref={tokenRef} pointerEvents="none">
                  <circle
                    r="11"
                    fill={activeVisual.bg}
                    stroke={activeVisual.border}
                    strokeWidth="2.5"
                  />
                  <circle r="4.5" fill={activeVisual.border} />
                </g>
              ) : null}
            </g>
          </svg>
        </div>

        {/* Keyboard-friendly event selector strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
            TRACE EVENT:
          </span>
          {LEARN_MAP_EDGES.map((edge) => {
            const isActive = activeEdgeId === edge.id;
            return (
              <button
                key={edge.id}
                type="button"
                onClick={() => handleSelectEdge(edge.id)}
                aria-pressed={isActive}
                className="min-h-[34px] cursor-pointer border px-2.5 py-1 font-mono text-xs font-bold"
                style={{
                  backgroundColor: isActive ? 'var(--surface-step)' : 'var(--surface-card)',
                  borderColor: isActive ? 'var(--border-ink)' : 'var(--border-subtle)',
                  borderWidth: isActive ? '2px' : '1px',
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                {edge.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Explanation Inspector Panel */}
      <aside
        aria-label="State and transition explanation"
        aria-live="polite"
        className="blueprint-panel flex flex-col gap-3.5 border p-4 lg:col-span-4"
        style={{
          backgroundColor: 'var(--surface-panel-alt)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-chamber)',
          boxShadow: 'var(--shadow-offset)',
        }}
      >
        {/* Active Transition / Blocked Jump Card */}
        {activeInvalid ? (
          <div
            className="border p-3.5"
            style={{
              backgroundColor: 'var(--feedback-error-bg)',
              borderColor: 'var(--feedback-error-border)',
              borderLeftWidth: '4px',
              color: 'var(--feedback-error-ink)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <p className="font-mono text-xs font-bold">INVALID JUMP EXAMPLE</p>
            <h3 className="mt-1 text-base font-bold">{activeInvalid.title}</h3>
            <p className="mt-1.5 text-sm font-medium leading-relaxed">
              {activeInvalid.simpleReason}
            </p>
            <p className="mt-2 font-mono text-xs font-semibold">
              Engine rule: {activeInvalid.transition.reason}
            </p>
          </div>
        ) : activeEdge ? (
          <div
            className="border p-3.5"
            style={{
              backgroundColor: 'var(--surface-card)',
              borderColor: STATE_VISUALS[activeEdge.to].border,
              borderLeftWidth: '4px',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <p
              className="font-mono text-xs font-bold"
              style={{ color: STATE_VISUALS[activeEdge.to].ink }}
            >
              ACTIVE TRANSITION · {activeEdge.from ?? 'Spawn'} → {activeEdge.to}
            </p>
            <h3 className="mt-1 text-base font-bold">
              {activeEdge.label}: {EVENT_PLAIN_LABELS[activeEdge.event]}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {activeEdge.transition.reason}
            </p>
          </div>
        ) : null}

        {/* Selected State Node Breakdown */}
        {selectedGuide ? (
          <div
            className="flex-1 space-y-3 border p-4"
            style={{
              backgroundColor: 'var(--surface-card)',
              borderColor: 'var(--border-subtle)',
              borderLeftWidth: '4px',
              borderLeftColor: STATE_VISUALS[selectedGuide.state].border,
              borderRadius: 'var(--radius-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-xs font-bold"
                style={{
                  backgroundColor: STATE_VISUALS[selectedGuide.state].bg,
                  borderColor: STATE_VISUALS[selectedGuide.state].border,
                  color: STATE_VISUALS[selectedGuide.state].ink,
                  borderRadius: 'var(--radius-chip)',
                }}
              >
                <StateIcon state={selectedGuide.state} size={14} />
                <span>{selectedGuide.state}</span>
              </div>
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                STATE SPEC
              </span>
            </div>

            <div>
              <h4 className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
                SIMPLE MEANING
              </h4>
              <p className="mt-1 text-sm leading-relaxed">{selectedGuide.meaning}</p>
            </div>

            <div
              className="border p-2.5"
              style={{
                backgroundColor: 'var(--surface-step)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              <h4 className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
                REAL-LIFE ANALOGY
              </h4>
              <p className="mt-1 text-sm font-semibold">{selectedGuide.analogy}</p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-bold" style={{ color: 'var(--ink-secondary)' }}>
                VALID NEXT EVENTS
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedGuide.validNextEvents.length === 0 ? (
                  <span
                    className="border px-2 py-0.5 font-mono text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--surface-step)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-chip)',
                    }}
                  >
                    None (final state)
                  </span>
                ) : (
                  selectedGuide.validNextEvents.map((ev) => (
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
                      {ev} — {EVENT_PLAIN_LABELS[ev]}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div
              className="border p-2.5"
              style={{
                backgroundColor: 'var(--feedback-error-bg)',
                borderColor: 'var(--feedback-error-border)',
                color: 'var(--feedback-error-ink)',
                borderRadius: 'var(--radius-chip)',
              }}
            >
              <h4 className="font-mono text-xs font-bold">COMMON MISTAKE</h4>
              <p className="mt-1 text-xs font-medium leading-relaxed">
                {selectedGuide.commonMistake}
              </p>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
