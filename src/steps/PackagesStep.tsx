import { useState, type FormEvent } from 'react'
import { Callout } from '../components/ui'
import { DESKTOP_OPTIONS, EXTRA_PACKAGES, GROUP_OPTIONS, desktopById } from '../data/catalog'
import { useT } from '../i18n'
import { KnowledgeRail } from '../installer/diskUi'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { packageNameError, packagesErrors } from '../validation'
import { vBtn, vInput } from '../vbox/controls'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function PackagesStep() {
  const form = useStore((s) => s.form)
  const pkg = form.packages
  const updatePackages = useStore((s) => s.updatePackages)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const [custom, setCustom] = useState('')
  const [customError, setCustomError] = useState<string | null>(null)
  const errors = packagesErrors(pkg, lang)
  const accent = accentFor(form.vm.ostype)

  const estimate =
    desktopById(pkg.desktop).sizeGB +
    GROUP_OPTIONS.filter((g) => pkg.groups.includes(g.id)).reduce((sum, g) => sum + g.sizeGB, 0) +
    pkg.extra.length * 0.05

  function toggleGroup(id: string) {
    updatePackages({
      groups: pkg.groups.includes(id) ? pkg.groups.filter((g) => g !== id) : [...pkg.groups, id],
    })
  }

  function addExtra(name: string) {
    const n = name.trim()
    if (!n || pkg.extra.includes(n)) return
    updatePackages({ extra: [...pkg.extra, n] })
  }

  function addCustom(e: FormEvent) {
    e.preventDefault()
    const err = packageNameError(custom, lang)
    if (err) {
      setCustomError(err)
      return
    }
    addExtra(custom)
    setCustom('')
    setCustomError(null)
  }

  const unselectedExtras = EXTRA_PACKAGES.filter((e) => !pkg.extra.includes(e.name))

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="packages"
          footer={<InstallerFooter onBack={back} onNext={next} issue={errors[0] ?? null} />}
          aside={
            <KnowledgeRail title={t('Software — knowledge', 'Logiciels — à savoir')}>
              <Callout compact tone="info" title={t('Desktop environment', 'Environnement de bureau')}>
                {t(
                  'The desktop is the graphical interface. GNOME and KDE Plasma are full desktops with many programs (several GB). XFCE is lighter and faster on old hardware.',
                  "Le bureau est l'interface graphique. GNOME et KDE Plasma sont des bureaux complets, avec beaucoup de programmes (plusieurs Go). XFCE est plus léger et plus rapide sur du matériel ancien.",
                )}{' '}
                <strong>{t('Minimal', 'Minimal')}</strong> {t('and', 'et')}{' '}
                <strong>{t('Server', 'Server')}</strong>{' '}
                {t(
                  'install no desktop at all: you work in a text console.',
                  "n'installent aucun bureau : vous travaillez dans une console texte.",
                )}
              </Callout>
              <Callout compact tone="info" title={t('Software groups', 'Groupes de logiciels')}>
                {t('Groups are ready-made sets of packages.', 'Les groupes sont des ensembles de paquets prêts à l’emploi.')}{' '}
                <em>{t('Standard', 'Standard')}</em>{' '}
                {t('gives you everyday tools;', 'vous donne les outils du quotidien ;')}{' '}
                <em>{t('Development', 'Development')}</em>{' '}
                {t('adds compilers and git;', 'ajoute les compilateurs et git ;')}{' '}
                <em>{t('Server', 'Server')}</em>{' '}
                {t('adds OpenSSH for remote login;', 'ajoute OpenSSH pour la connexion à distance ;')}{' '}
                <em>{t('Multimedia', 'Multimedia')}</em>{' '}
                {t('adds codecs and players.', 'ajoute des codecs et des lecteurs multimédias.')}
              </Callout>
              <Callout compact tone="tip" title={t('Package names and your distro', 'Noms des paquets et votre distribution')}>
                {t('Package names differ between distributions.', 'Les noms de paquets changent selon la distribution.')}{' '}
                <code>ubuntu-desktop</code> {t('is', 's’appelle')} <code>task-gnome-desktop</code>{' '}
                {t('on Debian and', 'sur Debian et')} <code>@gnome-desktop</code> {t('on Fedora.', 'sur Fedora.')}{' '}
                {t(
                  'The exported Ansible playbook uses the correct names for the OS type you selected.',
                  'Le playbook Ansible exporté utilise les bons noms pour le type de système que vous avez choisi.',
                )}
              </Callout>
              <Callout compact tone="warn" title={t('Mind the disk space', 'Attention à l’espace disque')}>
                {t('The system must fit on the root partition', 'Le système doit tenir sur la partition racine')}{' '}
                <code>/</code>{' '}
                {t(
                  'with room for updates and your files. Choose a lighter desktop or a larger disk if the estimate is close to the size of',
                  'avec de la place pour les mises à jour et vos fichiers. Choisissez un bureau plus léger ou un disque plus grand si l’estimation est proche de la taille de',
                )}{' '}
                <code>/</code>.
              </Callout>
            </KnowledgeRail>
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t('What applications will you install?', 'Quelles applications voulez-vous installer ?')}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'Pick a desktop environment, software groups and extra packages. The installer adds them to the base system.',
              "Choisissez un environnement de bureau, des groupes de logiciels et des paquets supplémentaires. L'installateur les ajoute au système de base.",
            )}
          </p>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <fieldset className="min-w-0">
              <legend className="mb-2 text-[13px] font-medium text-slate-800">
                {t('Desktop environment', 'Environnement de bureau')}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" data-guide="desktop-option">
                {DESKTOP_OPTIONS.map((d) => {
                  const active = pkg.desktop === d.id
                  return (
                    <label
                      key={d.id}
                      className={`flex cursor-pointer gap-2.5 rounded-lg border-2 bg-white p-3 transition ${
                        active ? 'shadow-sm' : 'border-slate-200 hover:border-slate-300'
                      }`}
                      style={active ? { borderColor: accent } : undefined}
                    >
                      <input
                        type="radio"
                        name="desktop"
                        className="mt-1"
                        style={{ accentColor: accent }}
                        checked={active}
                        onChange={() => updatePackages({ desktop: d.id })}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13.5px] font-semibold text-slate-900">{d.label}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-600">
                            {t(d.tag, d.tagFr)}
                          </span>
                          <span className="ml-auto text-[11px] font-medium text-slate-400">{d.size}</span>
                        </span>
                        <span className="mt-1 block text-[12px] leading-relaxed text-slate-600">
                          {t(d.blurb, d.blurbFr)}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="min-w-0 space-y-4">
              <fieldset>
                <legend className="mb-2 text-[13px] font-medium text-slate-800">
                  {t('Software groups', 'Groupes de logiciels')}
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {GROUP_OPTIONS.map((g) => {
                    const active = pkg.groups.includes(g.id)
                    return (
                      <label
                        key={g.id}
                        className={`flex cursor-pointer gap-2.5 rounded-lg border bg-white p-3 transition ${
                          active ? 'border-slate-400' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5"
                          style={{ accentColor: accent }}
                          checked={active}
                          onChange={() => toggleGroup(g.id)}
                        />
                        <span>
                          <span className="block text-[13px] font-semibold text-slate-900">{t(g.label, g.labelFr)}</span>
                          <span className="mt-0.5 block text-[12px] leading-relaxed text-slate-600">
                            {t(g.blurb, g.blurbFr)}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-[13px] font-semibold text-slate-900">
                  {t('Extra packages', 'Paquets supplémentaires')}
                </p>
                <p className="mt-0.5 text-[12px] text-slate-500">
                  {t('Single programs installed on top of the groups.', 'Programmes seuls, installés en plus des groupes.')}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {pkg.extra.length === 0 ? (
                    <span className="text-[12px] text-slate-400">
                      {t('No extra packages selected.', 'Aucun paquet supplémentaire sélectionné.')}
                    </span>
                  ) : null}
                  {pkg.extra.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-50 py-1 pl-3 pr-1.5 font-mono text-[11.5px] font-medium text-slate-800"
                    >
                      {name}
                      <button
                        type="button"
                        aria-label={t(`Remove ${name}`, `Retirer ${name}`)}
                        onClick={() => updatePackages({ extra: pkg.extra.filter((p) => p !== name) })}
                        className="flex h-4 w-4 items-center justify-center rounded-full text-slate-500 transition hover:bg-rose-100 hover:text-rose-700"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                {unselectedExtras.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {unselectedExtras.map((e) => (
                      <button
                        key={e.name}
                        type="button"
                        title={t(e.blurb, e.blurbFr)}
                        onClick={() => addExtra(e.name)}
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-[11.5px] font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
                      >
                        + {e.name}
                      </button>
                    ))}
                  </div>
                ) : null}

                <form onSubmit={addCustom} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="custom-package" className="sr-only">
                    {t('Custom package name', 'Nom d’un paquet personnalisé')}
                  </label>
                  <input
                    id="custom-package"
                    className={`${vInput} font-mono sm:max-w-xs`}
                    value={custom}
                    onChange={(e) => {
                      setCustom(e.target.value)
                      setCustomError(null)
                    }}
                    placeholder={t('custom package, for example neovim', 'paquet personnalisé, par exemple neovim')}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="submit" className={`${vBtn} sm:shrink-0`}>
                    {t('Add package', 'Ajouter le paquet')}
                  </button>
                </form>
                {customError ? (
                  <p className="mt-1.5 text-[12px] text-rose-600" role="alert">
                    {customError}
                  </p>
                ) : null}
                {errors.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-[12px] text-rose-600">
                    {errors.map((e) => (
                      <li key={e}>• {e}</li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px]">
                <span className="text-slate-600">{t('Approximate download size', 'Taille approximative du téléchargement')}</span>
                <span className="font-semibold text-slate-900">~{estimate.toFixed(1)} GB</span>
              </div>
            </div>
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('packages', lang)}
        target="desktop-option"
        title={t('Choose the software', 'Choisissez les logiciels')}
        text={t(
          'Pick a desktop environment. GNOME is the default on Ubuntu. XFCE is lighter for slow computers, and Minimal or Server has no desktop.',
          'Choisissez un environnement de bureau. GNOME est le bureau par défaut sur Ubuntu. XFCE est plus léger pour les ordinateurs lents, et Minimal ou Server n’ont pas de bureau.',
        )}
      />
    </>
  )
}
