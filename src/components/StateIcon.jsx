import { PROCESS_STATES } from '../engine/processStateMachine.js';

/**
 * Distinct geometric SVG icon per OS process state so state is never conveyed by color alone.
 */
export function StateIcon({ state, size = 16 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    'aria-hidden': 'true',
    className: 'shrink-0',
  };

  switch (state) {
    case PROCESS_STATES.NEW:
      return (
        <svg {...common}>
          <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M8 5V11M5 8H11" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
        </svg>
      );
    case PROCESS_STATES.READY:
      return (
        <svg {...common}>
          <path
            d="M3 4.5H13M3 8H13M3 11.5H9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        </svg>
      );
    case PROCESS_STATES.RUNNING:
      return (
        <svg {...common}>
          <polygon
            points="4,3 13,8 4,13"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case PROCESS_STATES.WAITING:
      return (
        <svg {...common}>
          <rect x="3.5" y="3" width="3" height="10" fill="currentColor" />
          <rect x="9.5" y="3" width="3" height="10" fill="currentColor" />
        </svg>
      );
    case PROCESS_STATES.TERMINATED:
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="11" height="11" stroke="currentColor" strokeWidth="1.75" />
          <rect x="5.5" y="5.5" width="5" height="5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
  }
}
