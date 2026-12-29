type IconProps = { className?: string }

export function VBoxLogo({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2 22 7 12 12 2 7z" fill="#60a5fa" />
      <path d="M2 7 12 12v10L2 17z" fill="#2563eb" />
      <path d="M22 7 12 12v10l10-5z" fill="#1e40af" />
    </svg>
  )
}

export function Tux({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="21" cy="57" rx="9" ry="4" fill="#f59e0b" />
      <ellipse cx="43" cy="57" rx="9" ry="4" fill="#f59e0b" />
      <ellipse cx="12" cy="40" rx="5" ry="11" fill="#111827" transform="rotate(22 12 40)" />
      <ellipse cx="52" cy="40" rx="5" ry="11" fill="#111827" transform="rotate(-22 52 40)" />
      <ellipse cx="32" cy="44" rx="18" ry="17" fill="#111827" />
      <ellipse cx="32" cy="46" rx="11" ry="13" fill="#f9fafb" />
      <circle cx="32" cy="22" r="14" fill="#111827" />
      <ellipse cx="26" cy="20" rx="3.6" ry="4.4" fill="#fff" />
      <ellipse cx="38" cy="20" rx="3.6" ry="4.4" fill="#fff" />
      <circle cx="27" cy="21" r="1.8" fill="#111827" />
      <circle cx="37" cy="21" r="1.8" fill="#111827" />
      <ellipse cx="32" cy="27" rx="6.5" ry="3.4" fill="#f59e0b" />
    </svg>
  )
}

export function IconNew({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#2b7de9" />
      <path d="M12 7.5v9M7.5 12h9" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function IconAdd({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#e8f1fb" stroke="#2b7de9" strokeWidth="1.5" />
      <path d="M12 8v8M8 12h8" stroke="#2b7de9" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function IconGear({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
    </svg>
  )
}

export function IconStart({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M7 4.5 19 12 7 19.5z" fill="#16a34a" />
    </svg>
  )
}

export function IconDisc({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#c7d2fe" stroke="#64748b" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="3" fill="#fff" stroke="#64748b" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="1" fill="#64748b" />
    </svg>
  )
}

export function IconHdd({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="3" y="7" width="18" height="10" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
      <circle cx="17" cy="12" r="1.2" fill="#64748b" />
      <path d="M6 10h7M6 13h5" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function IconMonitor({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="12" rx="1.5" fill="#e0f2fe" stroke="#64748b" strokeWidth="1.2" />
      <path d="M9 20h6M12 16.5V20" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function IconNetwork({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="#dcfce7" stroke="#64748b" strokeWidth="1.2" />
      <ellipse cx="12" cy="12" rx="3.6" ry="8.5" fill="none" stroke="#64748b" strokeWidth="1.1" />
      <path d="M3.5 12h17M5.2 8h13.6M5.2 16h13.6" stroke="#64748b" strokeWidth="1.1" />
    </svg>
  )
}

export function IconFolder({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"
        fill="#fde68a"
        stroke="#b45309"
        strokeWidth="1.1"
      />
    </svg>
  )
}

export function IconFile({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M6.5 3.5h7L18 8v12a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"
        fill="#e2e8f0"
        stroke="#64748b"
        strokeWidth="1.1"
      />
      <path d="M13.5 3.5V8H18" fill="none" stroke="#64748b" strokeWidth="1.1" />
    </svg>
  )
}

export function IconArrowLeft({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  )
}

export function IconArrowRight({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function IconChevronDown({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export function IconChevronRight({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

export function IconHome({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10" />
    </svg>
  )
}

export function IconDownload({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15" />
    </svg>
  )
}

export function IconDocument({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="3.5" width="14" height="17" rx="1.5" />
      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" />
    </svg>
  )
}

export function IconSearch({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15.5 15.5 20 20" />
    </svg>
  )
}

export function IconChip({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="#ede9fe" stroke="#64748b" strokeWidth="1.2" />
      <path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 19.5V17M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function IconSpeaker({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M15 9a4.2 4.2 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

export function IconUsb({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="8" y="10" width="8" height="10" rx="1.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
      <path d="M10 10V4.5M14 10V4.5M10 7h4" fill="none" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

export function IconCheck({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5 10 17.5 19.5 7" />
    </svg>
  )
}
