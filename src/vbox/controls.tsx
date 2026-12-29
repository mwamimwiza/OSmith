import type { ReactNode } from 'react'

export const vInput =
  'w-full rounded-[4px] border border-slate-400/70 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'

export const vBtn =
  'inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-slate-400/80 bg-gradient-to-b from-white to-slate-100 px-4 py-1.5 text-[13px] text-slate-800 shadow-sm transition hover:from-slate-50 hover:to-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50'

export const vPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-sky-700 bg-sky-600 px-4 py-1.5 text-[13px] font-medium text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50'

export function GroupBox({
  title,
  children,
  className = '',
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <fieldset className={`min-w-0 rounded-[4px] border border-slate-300 bg-[#f7f8fa] px-3 pb-3 pt-1 ${className}`}>
      <legend className="px-1.5 text-[12px] font-medium text-slate-600">{title}</legend>
      {children}
    </fieldset>
  )
}

export function DialogOverlay({ children, z = 'z-30' }: { children: ReactNode; z?: string }) {
  return (
    <div
      className={`fixed inset-0 ${z} flex items-start justify-center overflow-y-auto bg-slate-900/25 p-3 backdrop-blur-[1px] sm:items-center sm:p-6`}
    >
      <div className="my-auto w-full">{children}</div>
    </div>
  )
}
