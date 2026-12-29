import { useEffect, useState } from 'react'
import { useT } from '../i18n'
import { vPrimary } from './controls'

/**
 * Guided arrow. It highlights the element with [data-guide="<target>"] and
 * shows a small card with an explanation. It never blocks clicks on the target.
 */
export function Guide({
  target,
  title,
  text,
  step,
}: {
  target: string
  title: string
  text: string
  step?: string
}) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [open, setOpen] = useState(true)
  const { t } = useT()

  useEffect(() => {
    let cancelled = false
    const update = () => {
      if (cancelled) return
      const el = document.querySelector(`[data-guide="${target}"]`)
      if (!el) {
        setRect(null)
        return
      }
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      setRect(el.getBoundingClientRect())
    }
    const id = window.setTimeout(update, 60)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      cancelled = true
      window.clearTimeout(id)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [target, open])

  if (!open || !rect) return null

  const pad = 4
  const boxW = 264
  const below = rect.bottom + 170 < window.innerHeight
  const centerX = rect.left + rect.width / 2
  const boxLeft = Math.min(Math.max(8, centerX - boxW / 2), window.innerWidth - boxW - 8)
  const boxTop = below ? rect.bottom + 14 : rect.top - 14
  const arrowLeft = Math.min(Math.max(16, centerX - boxLeft - 7), boxW - 30)

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" data-report-ignore>
      <div
        className="absolute rounded-[5px] ring-[3px] ring-amber-400 ring-offset-1 ring-offset-white/40 transition-all duration-200"
        style={{
          left: rect.left - pad,
          top: rect.top - pad,
          width: rect.width + pad * 2,
          height: rect.height + pad * 2,
        }}
      />
      <div
        className="pointer-events-auto absolute rounded-lg border border-amber-300 bg-white p-3 shadow-xl"
        style={{
          left: boxLeft,
          top: boxTop,
          width: boxW,
          transform: below ? undefined : 'translateY(-100%)',
        }}
        role="dialog"
        aria-label={t('Step guide', "Guide de l'étape")}
      >
        <span
          className="absolute h-3.5 w-3.5 rotate-45 border-amber-300 bg-white"
          style={{
            left: arrowLeft,
            top: below ? -8 : undefined,
            bottom: below ? undefined : -8,
            borderTopWidth: below ? 1 : undefined,
            borderLeftWidth: below ? 1 : undefined,
            borderRightWidth: below ? undefined : 1,
            borderBottomWidth: below ? undefined : 1,
          }}
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
            {t('Guide', 'Guide')}
            {step ? ` · ${step}` : ''}
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t('Close guide', 'Fermer le guide')}
            className="-mr-0.5 -mt-0.5 rounded px-1 text-sm leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>
        </div>
        <p className="mt-0.5 text-[13px] font-semibold text-slate-900">{title}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{text}</p>
        <div className="mt-2.5 flex justify-end">
          <button type="button" onClick={() => setOpen(false)} className={`${vPrimary} px-3 py-1 text-[12px]`}>
            {t('Got it', 'Compris')}
          </button>
        </div>
      </div>
    </div>
  )
}
