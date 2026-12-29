import type { ReactNode } from 'react'
import { Callout } from '../components/ui'
import {
  GROUP_OPTIONS,
  TIMEZONE_REGIONS,
  desktopById,
  keyboardById,
  languageById,
  nicModeById,
  osTypeById,
} from '../data/catalog'
import type { Lang, StepId } from '../types'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { diskCapacityGB, effectivePartitions, formatGB, formatMB } from '../export/plan'
import { fullNameError, stepIssue } from '../validation'
import { Guide } from '../vbox/Guide'
import { InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

/** City name for a time zone, in the interface language. */
function cityLabel(tz: string, lang: Lang): string {
  for (const r of TIMEZONE_REGIONS) {
    const z = r.zones.find((x) => x.tz === tz)
    if (z) return lang === 'fr' ? z.cityFr : z.city
  }
  return tz
}

/** French label of a software group. */
function groupLabelFr(id: string): string {
  return GROUP_OPTIONS.find((g) => g.id === id)?.labelFr ?? id
}

function Summary({
  title,
  links,
  children,
}: {
  title: string
  links: { en: string; fr: string; step: StepId }[]
  children: ReactNode
}) {
  const setStep = useStore((s) => s.setStep)
  const { t } = useT()
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-slate-900">{title}</h2>
        <div className="flex flex-wrap gap-2">
          {links.map((l) => (
            <button
              key={l.step}
              type="button"
              onClick={() => setStep(l.step)}
              className="text-[11.5px] font-semibold text-indigo-600 hover:text-indigo-800"
            >
              {t(`Edit ${l.en}`, `Modifier : ${l.fr}`)}
            </button>
          ))}
        </div>
      </div>
      {children}
    </div>
  )
}

function Row({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5 text-[12.5px]">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className={`min-w-0 break-all text-right text-slate-900 ${mono ? 'font-mono text-[11.5px]' : ''}`}>{value}</dd>
    </div>
  )
}

export function ReviewStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { lang, t } = useT()
  const vm = form.vm
  const os = osTypeById(vm.ostype)
  const capacity = diskCapacityGB(form)
  const parts = effectivePartitions(form)
  const nic = nicModeById(vm.nicMode)
  const language = languageById(installer.language)
  const keyboard = keyboardById(installer.keyboard)
  const desktop = desktopById(form.packages.desktop)
  const issue = fullNameError(installer.fullName, lang) ?? stepIssue('review', form, installer.confirmPassword, lang)
  const yesNo = (v: boolean) => (v ? t('Yes', 'Oui') : t('No', 'Non'))
  const none = t('None', 'Aucun')

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="review"
          footer={
            <InstallerFooter
              onBack={back}
              onNext={next}
              nextLabel={t('Install', 'Installer')}
              nextGuide="install-btn"
              issue={issue}
            />
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t('Ready to install', 'Prêt pour l’installation')}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'Check the summary. Use the Edit links to change a section. The next step copies the system to the virtual disk.',
              'Vérifiez le résumé. Utilisez les liens Modifier pour changer une section. L’étape suivante copie le système sur le disque virtuel.',
            )}
          </p>

          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <Summary
              title={t('Virtual machine', 'Machine virtuelle')}
              links={[
                { en: 'name & OS', fr: 'nom et système', step: 'vm' },
                { en: 'hardware', fr: 'matériel', step: 'hardware' },
                { en: 'disk', fr: 'disque', step: 'disk' },
                { en: 'display', fr: 'affichage', step: 'display' },
              ]}
            >
              <dl>
                <Row label={t('Name', 'Nom')} value={vm.name.trim()} />
                <Row label={t('OS type', 'Type de système')} value={`${t(os.label, os.labelFr)} (${os.id})`} />
                <Row
                  label={t('Memory / CPUs', 'Mémoire / processeurs')}
                  value={`${formatMB(vm.ramMB)} · ${vm.cpus} CPU · ${vm.vramMB} MB ${t('video', 'vidéo')}`}
                />
                <Row
                  label={t('Disk', 'Disque')}
                  value={`${formatGB(capacity)} GB (${vm.diskFormat}, ${
                    vm.diskVariant === 'fixed' ? t('fixed', 'taille fixe') : t('dynamic', 'allocation dynamique')
                  })`}
                />
              </dl>
            </Summary>

            <Summary
              title={t('Installer media & network', 'Support d’installation et réseau')}
              links={[
                { en: 'ISO', fr: 'ISO', step: 'iso' },
                { en: 'network', fr: 'réseau', step: 'network' },
              ]}
            >
              <dl>
                <Row label={t('ISO file', 'Fichier ISO')} value={vm.isoPath.trim() || t('None selected', 'Aucun fichier sélectionné')} mono />
                <Row
                  label={t('Network mode', 'Mode réseau')}
                  value={`${t(nic.label, nic.labelFr)} · ${t(nic.summary, nic.summaryFr)}`}
                />
              </dl>
            </Summary>

            <Summary
              title={t('Language, keyboard & region', 'Langue, clavier et région')}
              links={[
                { en: 'language', fr: 'langue', step: 'language' },
                { en: 'keyboard', fr: 'clavier', step: 'keyboard' },
                { en: 'region', fr: 'région', step: 'region' },
              ]}
            >
              <dl>
                <Row label={t('Language', 'Langue')} value={`${t(language.label, language.labelFr)} (${language.native})`} />
                <Row
                  label={t('Keyboard', 'Clavier')}
                  value={`${t(keyboard.label, keyboard.labelFr)} · ${keyboard.layout}`}
                />
                <Row
                  label={t('Time zone', 'Fuseau horaire')}
                  value={`${cityLabel(installer.timezone, lang)} · ${installer.timezone}`}
                  mono
                />
              </dl>
            </Summary>

            <Summary title={t('Updates', 'Mises à jour')} links={[{ en: 'updates', fr: 'mises à jour', step: 'updates' }]}>
              <dl>
                <Row
                  label={t('Download updates while installing', 'Télécharger les mises à jour pendant l’installation')}
                  value={yesNo(installer.downloadUpdates)}
                />
                <Row label={t('Third-party software', 'Logiciels tiers')} value={yesNo(installer.thirdParty)} />
              </dl>
            </Summary>

            <Summary title={t('Partitions', 'Partitions')} links={[{ en: 'installation type', fr: 'type d’installation', step: 'partitionMode' }]}>
              <dl>
                <Row
                  label={t('Mode', 'Mode')}
                  value={`${
                    form.partitioning.mode === 'guided' ? t('Guided (automatic)', 'Guidé (automatique)') : t('Manual', 'Manuel')
                  } · ${form.partitioning.scheme}`}
                />
              </dl>
              <div className="mt-2 overflow-hidden rounded-md border border-slate-200">
                <table className="w-full text-left text-[11.5px]">
                  <thead className="bg-slate-50 text-[10.5px] uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-2.5 py-1.5 font-semibold">{t('Device', 'Périphérique')}</th>
                      <th className="px-2.5 py-1.5 font-semibold">{t('Mount', 'Montage')}</th>
                      <th className="px-2.5 py-1.5 text-right font-semibold">{t('Size', 'Taille')}</th>
                      <th className="px-2.5 py-1.5 font-semibold">FS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parts.map((p, i) => (
                      <tr key={p.id} className="border-t border-slate-100">
                        <td className="px-2.5 py-1.5 font-mono text-slate-500">/dev/sda{i + 1}</td>
                        <td className="px-2.5 py-1.5 font-mono font-semibold text-slate-900">{p.mount}</td>
                        <td className="px-2.5 py-1.5 text-right text-slate-700">{formatGB(p.sizeGB)} GB</td>
                        <td className="px-2.5 py-1.5 font-mono text-slate-600">{p.fstype}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Summary>

            <Summary
              title={t('Software & account', 'Logiciels et compte')}
              links={[
                { en: 'software', fr: 'logiciels', step: 'packages' },
                { en: 'user', fr: 'utilisateur', step: 'user' },
              ]}
            >
              <dl>
                <Row label={t('Desktop', 'Bureau')} value={`${desktop.label} (${t(desktop.tag, desktop.tagFr)})`} />
                <Row
                  label={t('Groups', 'Groupes')}
                  value={
                    form.packages.groups.length
                      ? form.packages.groups.map((g) => (lang === 'fr' ? groupLabelFr(g) : GROUP_OPTIONS.find((o) => o.id === g)?.label ?? g)).join(', ')
                      : none
                  }
                />
                <Row label={t('Extra packages', 'Paquets supplémentaires')} value={form.packages.extra.length ? form.packages.extra.join(', ') : none} />
                <Row label={t('Full name', 'Nom complet')} value={installer.fullName.trim()} />
                <Row label={t('User / host', 'Utilisateur / hôte')} value={`${form.user.username}@${form.user.hostname}`} />
                <Row label={t('Password', 'Mot de passe')} value="••••••••" />
              </dl>
            </Summary>
          </div>

          <Callout tone="tip" title={t('What happens next', 'Ce qui se passe ensuite')} className="mt-4">
            {t(
              'You will see a simulated installation, with a log of what the installer does. When it finishes, restart the machine, sign in with the password you chose, and open the export window on the desktop to download the',
              'Vous allez voir une installation simulée, avec un journal de ce que fait l’installateur. Quand elle est terminée, redémarrez la machine, connectez-vous avec le mot de passe choisi et ouvrez la fenêtre d’export sur le bureau pour télécharger le',
            )}{' '}
            <code>VBoxManage</code> {t('script and the Ansible playbook.', 'script, le playbook Ansible et le rapport PDF.')}
          </Callout>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('review', lang)}
        target="install-btn"
        title={t('Start the installation', 'Lancez l’installation')}
        text={t(
          'Check the summary. If something is wrong, use the Edit links. Click Install to copy the system to the virtual disk.',
          'Vérifiez le résumé. Si quelque chose ne va pas, utilisez les liens Modifier. Cliquez sur Installer pour copier le système sur le disque virtuel.',
        )}
      />
    </>
  )
}
