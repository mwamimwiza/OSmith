import type { ReactNode } from 'react'
import { useT } from '../i18n'
import { VBoxLogo } from './icons'
import { WindowFrame } from './WindowFrame'

const PAGES: Record<'name' | 'hardware' | 'disk', { n: number; en: string; fr: string }> = {
  name: { n: 1, en: 'Name and Operating System', fr: "Nom et système d'exploitation" },
  hardware: { n: 2, en: 'Hardware', fr: 'Matériel' },
  disk: { n: 3, en: 'Virtual Hard Disk', fr: 'Disque dur virtuel' },
}

export function CreateVmDialog({
  page,
  children,
  description,
  footer,
  wideAside = false,
}: {
  page: 'name' | 'hardware' | 'disk'
  children: ReactNode
  description: ReactNode
  footer: ReactNode
  /** Set true when the knowledge panel has several columns and needs more width. */
  wideAside?: boolean
}) {
  const p = PAGES[page]
  const { t } = useT()
  return (
    <WindowFrame
      modal
      title={t('Create Virtual Machine', 'Créer une machine virtuelle')}
      icon={<VBoxLogo className="h-4 w-4" />}
      className={`mx-auto ${wideAside ? 'max-w-6xl xl:max-w-7xl' : 'max-w-5xl'}`}
    >
      <div className={`flex flex-col ${wideAside ? 'lg:flex-row' : 'md:flex-row'}`}>
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
                {p.n}
              </span>
              {t(p.en, p.fr)}
            </p>
            <div className="flex items-center gap-1" aria-label={t(`Wizard page ${p.n} of 3`, `Page ${p.n} sur 3 de l'assistant`)}>
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 rounded-full transition-all ${
                    n === p.n ? 'w-5 bg-sky-600' : n < p.n ? 'w-2.5 bg-sky-300' : 'w-2.5 bg-slate-300'
                  }`}
                />
              ))}
              <span className="ml-1 text-[11px] text-slate-400">{t(`Step ${p.n} of 3`, `Étape ${p.n} sur 3`)}</span>
            </div>
          </div>
          {children}
        </div>
        <aside
          className={`w-full shrink-0 border-t border-slate-300 bg-white p-4 text-[12.5px] leading-relaxed text-slate-600 ${
            wideAside
              ? 'lg:w-[56%] lg:border-l lg:border-t-0'
              : 'md:w-[21rem] md:border-l md:border-t-0 lg:w-[24rem]'
          }`}
        >
          {description}
        </aside>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-300 bg-[#eef0f3] px-4 py-2.5">{footer}</div>
    </WindowFrame>
  )
}
