import type { ReactNode } from 'react'
import { familyOf, nicModeById, osTypeById } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { IconChevronRight, IconDisc, IconHdd, IconNetwork, Tux, VBoxLogo } from './icons'
import { WindowFrame } from './WindowFrame'

export function accentFor(ostype: string): string {
  switch (familyOf(ostype)) {
    case 'ubuntu':
      return '#E95420'
    case 'debian':
      return '#a81d33'
    case 'fedora':
      return '#3c6eb4'
    case 'arch':
      return '#1793d1'
    default:
      return '#475569'
  }
}

/** The VirtualBox virtual machine window: black canvas with the guest screen inside. */
export function VmSession({ children, showIso = true }: { children: ReactNode; showIso?: boolean }) {
  const form = useStore((s) => s.form)
  const { t } = useT()
  const vm = form.vm
  const nic = nicModeById(vm.nicMode)
  const isoName = vm.isoPath.split('/').pop() ?? ''

  return (
    <div className="mx-auto w-full max-w-7xl">
      <WindowFrame
        title={`${vm.name.trim() || t('Linux VM', 'Machine Linux')} [${t('Running', 'En cours')}] - Oracle VirtualBox`}
        icon={<VBoxLogo className="h-4 w-4" />}
        menubar={[
          t('File', 'Fichier'),
          t('Machine', 'Machine'),
          t('View', 'Affichage'),
          t('Input', 'Entrée'),
          t('Devices', 'Périphériques'),
          t('Help', 'Aide'),
        ]}
      >
        <div className="bg-black p-2 sm:p-3">
          <div className="overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">{children}</div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-slate-300 bg-[#f3f4f6] px-3 py-1 text-[11px] text-slate-500">
          <span className="truncate">{t('Right Ctrl = Host key', 'Ctrl droit = touche Hôte')}</span>
          <span className="flex items-center gap-2.5">
            <span className="flex items-center gap-1" title={t('Hard disk', 'Disque dur')}>
              <IconHdd className="h-3.5 w-3.5" /> SATA
            </span>
            {showIso ? (
              <span className="hidden items-center gap-1 truncate sm:flex" title={isoName || t('No disc', 'Aucun disque')}>
                <IconDisc className="h-3.5 w-3.5" /> {isoName || t('Empty', 'Vide')}
              </span>
            ) : null}
            <span className="flex items-center gap-1" title={`${t('Network', 'Réseau')} : ${t(nic.label, nic.labelFr)}`}>
              <IconNetwork className="h-3.5 w-3.5" /> {t(nic.label, nic.labelFr)}
            </span>
          </span>
        </div>
      </WindowFrame>
    </div>
  )
}

const INSTALLER_STEPS = [
  { id: 'language', en: 'Language', fr: 'Langue' },
  { id: 'keyboard', en: 'Keyboard', fr: 'Clavier' },
  { id: 'region', en: 'Region', fr: 'Région' },
  { id: 'packages', en: 'Software', fr: 'Logiciels' },
  { id: 'updates', en: 'Updates', fr: 'Mises à jour' },
  { id: 'disk', en: 'Disk', fr: 'Disque' },
  { id: 'user', en: 'Account', fr: 'Compte' },
  { id: 'review', en: 'Summary', fr: 'Résumé' },
  { id: 'install', en: 'Install', fr: 'Installer' },
] as const

export type InstallerTab = (typeof INSTALLER_STEPS)[number]['id']

/** The guest operating system installer, drawn inside the VM window. */
export function InstallerScreen({
  active,
  children,
  footer,
  aside,
  wideAside = false,
}: {
  active: InstallerTab
  children: ReactNode
  footer?: ReactNode
  /** Knowledge rail on the right side. It sits below the content on small screens. */
  aside?: ReactNode
  /** Set true when the rail has several columns and needs more width. */
  wideAside?: boolean
}) {
  const form = useStore((s) => s.form)
  const { t } = useT()
  const os = osTypeById(form.vm.ostype)
  const accent = accentFor(form.vm.ostype)
  const activeIdx = INSTALLER_STEPS.findIndex((s) => s.id === active)
  const osLabel = t(os.label, os.labelFr)
  const osShort = osLabel.split(' (')[0]

  return (
    <div className="flex min-h-[540px] flex-col bg-[#faf9f7] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Tux className="h-5 w-5 shrink-0" />
            <span className="truncate text-[13px] font-semibold">
              {t(`${osShort} installer`, `Installateur ${osShort}`)}
            </span>
          </div>
          <span className="hidden shrink-0 text-[11px] text-slate-400 sm:block">{osLabel}</span>
        </div>
        <ol className="mt-2 hidden items-center gap-0.5 overflow-x-auto md:flex" aria-label={t('Installer steps', "Étapes de l'installation")}>
          {INSTALLER_STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center gap-0.5">
              {i > 0 ? <IconChevronRight className="h-3 w-3 shrink-0 text-slate-300" /> : null}
              <span
                className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={
                  i === activeIdx
                    ? { backgroundColor: `${accent}1f`, color: accent }
                    : i < activeIdx
                      ? { color: '#047857' }
                      : { color: '#94a3b8' }
                }
                aria-current={i === activeIdx ? 'step' : undefined}
              >
                {i < activeIdx ? '✓ ' : ''}
                {t(s.en, s.fr)}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex-1 px-4 py-5 sm:px-8 sm:py-6">
        <div
          className={`mx-auto flex max-w-7xl flex-col gap-6 ${
            aside ? (wideAside ? 'xl:flex-row' : 'lg:flex-row') : ''
          }`}
        >
          <div className="min-w-0 flex-1">{children}</div>
          {aside ? (
            <aside
              className={`shrink-0 ${wideAside ? 'xl:w-[58%]' : 'lg:w-80 xl:w-96'}`}
              aria-label={t('Knowledge', 'Connaissances')}
            >
              {aside}
            </aside>
          ) : null}
        </div>
      </div>
      {footer ? <div className="border-t border-slate-200 bg-white px-4 py-3 sm:px-8">{footer}</div> : null}
    </div>
  )
}

export function InstallerFooter({
  onBack,
  onNext,
  nextLabel,
  issue = null,
  nextGuide,
  backLabel,
}: {
  onBack?: () => void
  onNext: () => void
  nextLabel?: string
  issue?: string | null
  nextGuide?: string
  backLabel?: string
}) {
  const form = useStore((s) => s.form)
  const { t } = useT()
  const accent = accentFor(form.vm.ostype)
  return (
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
      <div>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
          >
            ← {backLabel ?? t('Back', 'Retour')}
          </button>
        ) : null}
      </div>
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          data-guide={nextGuide}
          onClick={onNext}
          disabled={issue !== null}
          title={issue ?? undefined}
          className="inline-flex items-center gap-1.5 rounded-md px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: accent }}
        >
          {nextLabel ?? t('Next', 'Suivant')} →
        </button>
        {issue ? (
          <p className="max-w-xs text-right text-[11px] text-rose-600" role="status">
            {issue}
          </p>
        ) : null}
      </div>
    </div>
  )
}
