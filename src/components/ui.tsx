import type { ReactNode } from 'react'

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100'

export const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500'

export const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {children}
    </section>
  )
}

export function StepTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-5">
      <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
      {children ? <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{children}</p> : null}
    </header>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  hint?: ReactNode
  error?: string | null
  children: ReactNode
}) {
  return (
    <div>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
          {label}
        </label>
      ) : (
        <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-rose-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}

const CALLOUT_STYLES = {
  info: { box: 'border-sky-200 bg-sky-50', title: 'text-sky-900', body: 'text-sky-800', icon: 'ℹ️' },
  tip: { box: 'border-emerald-200 bg-emerald-50', title: 'text-emerald-900', body: 'text-emerald-800', icon: '💡' },
  warn: { box: 'border-amber-200 bg-amber-50', title: 'text-amber-900', body: 'text-amber-800', icon: '⚠️' },
} as const

export function Callout({
  tone = 'tip',
  title,
  children,
  className = '',
  compact = false,
}: {
  tone?: keyof typeof CALLOUT_STYLES
  title: string
  children: ReactNode
  className?: string
  /** Smaller text and padding, for knowledge rails with narrow columns. */
  compact?: boolean
}) {
  const s = CALLOUT_STYLES[tone]
  return (
    <div className={`border ${compact ? 'rounded-lg p-2.5' : 'rounded-xl p-3.5'} ${s.box} ${className}`}>
      <p
        className={`flex items-center gap-1.5 font-semibold ${compact ? 'text-[12px] leading-snug' : 'text-sm'} ${s.title}`}
      >
        <span aria-hidden="true">{s.icon}</span>
        {title}
      </p>
      <div className={`mt-1 ${compact ? 'text-[11.5px] leading-snug' : 'text-[13px] leading-relaxed'} ${s.body}`}>
        {children}
      </div>
    </div>
  )
}

export function Pill({
  active = false,
  onClick,
  children,
  title,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  title?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={onClick ? active : undefined}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  )
}
