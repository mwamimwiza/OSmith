import type { ReactNode } from 'react'
import { Callout } from '../components/ui'
import { nicModeById, osTypeById } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

function OptionCard({
  checked,
  onChange,
  title,
  children,
  guide,
  accent,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  title: string
  children: ReactNode
  guide: string
  accent: string
}) {
  return (
    <label
      data-guide={guide}
      className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 bg-white p-3.5 transition ${
        checked ? 'border-slate-400 shadow-sm' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0"
        style={{ accentColor: accent }}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="min-w-0">
        <span className="block text-[13.5px] font-semibold text-slate-900">{title}</span>
        <span className="mt-1 block text-[12px] leading-relaxed text-slate-600">{children}</span>
      </span>
    </label>
  )
}

export function UpdatesStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const updateInstaller = useStore((s) => s.updateInstaller)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const accent = accentFor(form.vm.ostype)
  const osShort = osTypeById(form.vm.ostype).label.split(' (')[0]
  const nic = nicModeById(form.vm.nicMode)
  const hasInternet = nic.id !== 'hostonly'

  return (
    <>
      <VmSession>
        <InstallerScreen active="updates" footer={<InstallerFooter onBack={back} onNext={next} nextLabel={t('Next', 'Suivant')} />}>
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">{t('Updates and other software', 'Mises à jour et autres logiciels')}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'While the installer copies the system, it can also download updates and add software that Linux cannot ship by default.',
              'Pendant que l’installateur copie le système, il peut aussi télécharger des mises à jour et ajouter des logiciels que Linux ne peut pas fournir par défaut.',
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px]">
            <span className="flex items-center gap-2 text-slate-700">
              <span
                className={`h-2 w-2 rounded-full ${hasInternet ? 'bg-emerald-500' : 'bg-amber-500'}`}
                aria-hidden="true"
              />
              {t('Network:', 'Réseau :')} <strong className="font-semibold text-slate-900">{t(nic.label, nic.labelFr)}</strong> —{' '}
              {hasInternet
                ? t('the VM can reach the internet.', 'la VM peut accéder à internet.')
                : t('no internet access.', 'pas d’accès à internet.')}
            </span>
            <span className="text-[11.5px] text-slate-400">{t('Set in VirtualBox → Network', 'Réglé dans VirtualBox → Réseau')}</span>
          </div>

          <div className="mt-3 space-y-2.5">
            <OptionCard
              guide="update-download"
              accent={accent}
              checked={installer.downloadUpdates}
              onChange={(v) => updateInstaller({ downloadUpdates: v })}
              title={t(`Download updates while installing ${osShort}`, `Télécharger les mises à jour pendant l'installation de ${osShort}`)}
            >
              {t(
                'Downloads the latest security fixes and package lists during installation. This needs internet access. It makes the new system safer from the first start.',
                'Télécharge les derniers correctifs de sécurité et les listes de paquets pendant l’installation. Cela demande un accès à internet. Le nouveau système est plus sûr dès le premier démarrage.',
              )}
            </OptionCard>
            <OptionCard
              guide="update-thirdparty"
              accent={accent}
              checked={installer.thirdParty}
              onChange={(v) => updateInstaller({ thirdParty: v })}
              title={t(
                'Install third-party software for graphics and Wi-Fi hardware and additional media formats',
                'Installer des logiciels tiers pour le matériel graphique et Wi-Fi et pour des formats multimédias supplémentaires',
              )}
            >
              {t(
                'Closed-source drivers and codecs, for example NVIDIA or Wi-Fi firmware and MP3 or video playback. Some hardware needs them. They also need internet access and are not part of the free Linux system.',
                'Pilotes et codecs à code source fermé, par exemple du micrologiciel NVIDIA ou Wi-Fi et la lecture MP3 ou vidéo. Certains matériels en ont besoin. Ils demandent aussi un accès à internet et ne font pas partie du système Linux libre.',
              )}
            </OptionCard>
          </div>

          {!hasInternet ? (
            <div className="mt-3">
              <Callout tone="warn" title={t('Host-only network: no internet', 'Réseau privé hôte : pas d’internet')}>
                {t('The selected network mode', 'Le mode réseau choisi')} <strong>{t('Host-only', 'Réseau privé hôte')}</strong>{' '}
                {t(
                  'has no internet access, so the installer cannot download updates during installation. You can change the mode later in VirtualBox → Settings → Network, or install updates after the first start.',
                  'n’a pas d’accès à internet : l’installateur ne peut donc pas télécharger de mises à jour pendant l’installation. Vous pouvez changer le mode plus tard dans VirtualBox → Réglages → Réseau, ou installer les mises à jour après le premier démarrage.',
                )}
              </Callout>
            </div>
          ) : null}

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title={t('Why update during the install?', 'Pourquoi mettre à jour pendant l’installation ?')}>
              {t(
                'A new install starts with the packages on the ISO, which can be months old. Downloading updates now closes known security holes before you first use the system.',
                'Une nouvelle installation démarre avec les paquets de l’ISO, qui peuvent avoir plusieurs mois. Télécharger les mises à jour maintenant ferme les failles de sécurité connues avant la première utilisation du système.',
              )}
            </Callout>
            <Callout tone="tip" title={t('Third-party software is optional', 'Les logiciels tiers sont facultatifs')}>
              {t(
                'If your Wi-Fi card or video card does not work after the install, run the installer again or add the drivers from the driver tool of your distribution.',
                'Si votre carte Wi-Fi ou votre carte graphique ne fonctionne pas après l’installation, relancez l’installateur ou ajoutez les pilotes depuis l’outil de pilotes de votre distribution.',
              )}
            </Callout>
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('updates', lang)}
        target="update-download"
        title={t('Choose updates and extra software', 'Choisissez les mises à jour et les logiciels supplémentaires')}
        text={t(
          'Keep Download updates while installing turned on if the VM has internet. Third-party software is optional: some Wi-Fi and video cards need it.',
          'Gardez « Télécharger les mises à jour pendant l’installation » activé si la VM a internet. Les logiciels tiers sont facultatifs : certaines cartes Wi-Fi et cartes graphiques en ont besoin.',
        )}
      />
    </>
  )
}
