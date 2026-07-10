export default function SpeciesIcon({ icon, className }) {
  const common = {
    className,
    viewBox: '0 0 40 40',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    xmlns: 'http://www.w3.org/2000/svg',
  }

  switch (icon) {
    case 'elephant':
      return (
        <svg {...common}>
          <path d="M9 24c0 6 4.5 9 11 9s12-3 12-10c0-6-4-11-11-11-4 0-6 2-8 2-2 0-3-2-3-2" />
          <path d="M9 24c-2 0-4-1-4-4s2-4 3-4" />
          <path d="M12 27c-1 3-1 6 1 8" />
          <path d="M18 33v5M25 33v5" />
          <circle cx="22" cy="17" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'leopard':
      return (
        <svg {...common}>
          <path d="M6 26c0-7 5-12 12-12s13 4 15 10" />
          <path d="M8 25c-2 1-3 3-2 5M31 24c2 0 4 1 4 3" />
          <ellipse cx="14" cy="19" rx="1.4" ry="1" fill="currentColor" stroke="none" />
          <ellipse cx="20" cy="17" rx="1.4" ry="1" fill="currentColor" stroke="none" />
          <ellipse cx="26" cy="19" rx="1.4" ry="1" fill="currentColor" stroke="none" />
          <ellipse cx="17" cy="23" rx="1.4" ry="1" fill="currentColor" stroke="none" />
          <ellipse cx="23" cy="23" rx="1.4" ry="1" fill="currentColor" stroke="none" />
          <path d="M12 14l2 3M28 13l-2 4" />
        </svg>
      )
    case 'bear':
      return (
        <svg {...common}>
          <circle cx="20" cy="22" r="11" />
          <circle cx="12" cy="12" r="3" />
          <circle cx="28" cy="12" r="3" />
          <ellipse cx="20" cy="25" rx="4" ry="3" />
          <circle cx="16" cy="19" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="24" cy="19" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'boar':
      return (
        <svg {...common}>
          <path d="M7 24c0-6 5-10 12-10s14 3 14 9c0 5-4 8-11 8H16c-5 0-9-3-9-7z" />
          <path d="M28 18l4-2-1 4" />
          <path d="M12 22l-3-1M12 22l-3 2" />
          <circle cx="30" cy="20" r="1" fill="currentColor" stroke="none" />
          <path d="M15 32v3M25 32v3" />
        </svg>
      )
    case 'monkey':
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="10" />
          <circle cx="9" cy="16" r="3.5" />
          <circle cx="31" cy="16" r="3.5" />
          <ellipse cx="20" cy="23" rx="5" ry="4" />
          <circle cx="17" cy="18" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="23" cy="18" r="0.9" fill="currentColor" stroke="none" />
          <path d="M30 26c3 1 5 4 4 8" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="10" />
        </svg>
      )
  }
}
