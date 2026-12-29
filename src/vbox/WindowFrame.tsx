import type { ReactNode } from 'react'

export function WindowFrame({
  title,
  icon,
  children,
  className = '',
  menubar,
  modal = false,
}: {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
  menubar?: string[]
  modal?: boolean
}) {
  return (
    <div
      className={`overflow-hidden rounded-[6px] border ${
        modal ? 'border-slate-400/80 shadow-2xl' : 'border-slate-300/90 shadow-lg'
      } bg-[#f3f4f6] ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b border-slate-300 px-3 py-[7px] ${
          modal ? 'bg-[#eef0f3]' : 'bg-white'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {icon}
          <span className="truncate text-[13px] font-medium text-slate-800">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <WindowButton glyph="min" />
          <WindowButton glyph="max" />
          <WindowButton glyph="close" />
        </div>
      </div>
      {menubar ? (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-1 text-[12.5px] text-slate-700">
          {menubar.map((m) => (
            <span key={m} className="shrink-0 cursor-default rounded px-1.5 py-0.5 hover:bg-slate-100">
              {m}
            </span>
          ))}
        </div>
      ) : null}
      {children}
    </div>
  )
}

function WindowButton({ glyph }: { glyph: 'min' | 'max' | 'close' }) {
  return (
    <span className="flex h-[18px] w-[22px] items-center justify-center rounded-[3px] border border-slate-300 bg-white text-slate-500">
      {glyph === 'min' ? (
        <span className="block h-[1.5px] w-2.5 bg-current" />
      ) : glyph === 'max' ? (
        <span className="block h-2 w-2 border border-current" />
      ) : (
        <span className="text-[11px] leading-none">×</span>
      )}
    </span>
  )
}
