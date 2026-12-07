import type { SVGProps } from 'react';

type IconName =
  | 'arrow-right'
  | 'arrow-up-right'
  | 'arrow-down-right'
  | 'globe'
  | 'list'
  | 'grid'
  | 'copy'
  | 'check'
  | 'close'
  | 'menu'
  | 'command'
  | 'pause'
  | 'play';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

/**
 * Minimal decorative UI icon glyphs (always marked aria-hidden; accessible names belong on parent controls).
 */
export function Icon({ name, size = 16, className, ...props }: IconProps) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className,
    ...props,
  };

  switch (name) {
    case 'arrow-right':
      return (
        <svg {...shared}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );
    case 'arrow-up-right':
      return (
        <svg {...shared}>
          <path d="M7 17 17 7" />
          <path d="M8 7h9v9" />
        </svg>
      );
    case 'arrow-down-right':
      return (
        <svg {...shared}>
          <path d="m7 7 10 10" />
          <path d="M17 7v10H7" />
        </svg>
      );
    case 'globe':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19" />
          <path d="M12 2.5a14 14 0 0 1 0 19" />
          <path d="M12 2.5a14 14 0 0 0 0 19" />
        </svg>
      );
    case 'list':
      return (
        <svg {...shared}>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      );
    case 'grid':
      return (
        <svg {...shared}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...shared}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case 'check':
      return (
        <svg {...shared}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'close':
      return (
        <svg {...shared}>
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...shared}>
          <path d="M4 8h16" />
          <path d="M4 16h16" />
        </svg>
      );
    case 'command':
      return (
        <svg {...shared}>
          <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...shared}>
          <path d="M9 6v12" />
          <path d="M15 6v12" />
        </svg>
      );
    case 'play':
      return (
        <svg {...shared}>
          <polygon points="7 5 19 12 7 19 7 5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}
