import type { ComponentType, ReactNode } from 'react'
import { useT } from '../i18n'
import {
  IconChip,
  IconFolder,
  IconGear,
  IconHdd,
  IconMonitor,
  IconNetwork,
  IconSpeaker,
  IconUsb,
  VBoxLogo,
} from './icons'
import { WindowFrame } from './WindowFrame'

const SECTIONS: { id: string; en: string; fr: string; Icon: ComponentType<{ className?: string }> }[] = [
  { id: 'general', en: 'General', fr: 'Général', Icon: IconGear },
  { id: 'system', en: 'System', fr: 'Système', Icon: IconChip },
  { id: 'display', en: 'Display', fr: 'Affichage', Icon: IconMonitor },
  { id: 'storage', en: 'Storage', fr: 'Stockage', Icon: IconHdd },
  { id: 'audio', en: 'Audio', fr: 'Audio', Icon: IconSpeaker },
  { id: 'network', en: 'Network', fr: 'Réseau', Icon: IconNetwork },
  { id: 'usb', en: 'USB', fr: 'USB', Icon: IconUsb },
  { id: 'shared', en: 'Shared Folders', fr: 'Dossiers partagés', Icon: IconFolder },
  { id: 'ui', en: 'User Interface', fr: 'Interface utilisateur', Icon: IconMonitor },
]

export function SettingsDialog({
  vmName,
  active,
  children,
  footer,
}: {
  vmName: string
  active: 'display' | 'storage' | 'network'
  children: ReactNode
  footer: ReactNode
}) {
  const { t } = useT()
  return (
    <WindowFrame modal title={`${vmName} - ${t('Settings', 'Paramètres')}`} icon={<VBoxLogo className="h-4 w-4" />} className="mx-auto max-w-3xl">
      <div className="flex min-h-[440px] flex-col sm:flex-row">
        <nav className="w-full shrink-0 border-b border-slate-300 bg-white p-1.5 sm:w-44 sm:border-b-0 sm:border-r" aria-label={t('Settings sections', 'Sections des paramètres')}>
          {SECTIONS.map((s) => {
            const isActive = s.id === active
            return (
              <div
                key={s.id}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-[3px] px-2 py-1.5 text-[12.5px] ${
                  isActive ? 'bg-[#cfe6fa] font-medium text-slate-900' : 'text-slate-500'
                }`}
              >
                <s.Icon className="h-4 w-4 shrink-0" />
                {t(s.en, s.fr)}
              </div>
            )
          })}
        </nav>
        <div className="min-w-0 flex-1 bg-[#f3f4f6] p-3 sm:p-4">{children}</div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-300 bg-[#eef0f3] px-4 py-2.5">{footer}</div>
    </WindowFrame>
  )
}
