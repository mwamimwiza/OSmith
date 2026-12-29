import { Callout } from '../components/ui'
import { LANGUAGES, languageById, osTypeById } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function LanguageStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const updateInstaller = useStore((s) => s.updateInstaller)
  const next = useStore((s) => s.next)
  const { t, lang } = useT()
  const accent = accentFor(form.vm.ostype)
  const osShort = osTypeById(form.vm.ostype).label.split(' (')[0]
  const chosen = languageById(installer.language)

  return (
    <>
      <VmSession>
        <InstallerScreen active="language" footer={<InstallerFooter onNext={next} nextLabel={t('Next', 'Suivant')} />}>
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">{t('Choose your language', 'Choisissez votre langue')}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              `Pick the language for the ${osShort} installer and for your new system. It also sets the locale: the date, number and currency formats.`,
              `Choisissez la langue de l'installateur ${osShort} et de votre nouveau système. Elle règle aussi la locale : le format des dates, des nombres et de la monnaie.`,
            )}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div
              className="overflow-hidden rounded-lg border border-slate-300 bg-white"
              role="radiogroup"
              aria-label={t('Language', 'Langue')}
              data-guide="language-list"
            >
              <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                {LANGUAGES.map((l) => {
                  const active = installer.language === l.id
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateInstaller({ language: l.id })}
                        className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition ${
                          active ? 'font-medium text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                        style={active ? { backgroundColor: `${accent}1f` } : undefined}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                            active ? '' : 'border-slate-300'
                          }`}
                          style={active ? { borderColor: accent } : undefined}
                        >
                          {active ? (
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{l.native}</span>
                        <span className="shrink-0 text-[11.5px] text-slate-400">{t(l.label, l.labelFr)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-[12.5px]">
                <p className="text-slate-500">{t('Selected language', 'Langue choisie')}</p>
                <p className="mt-0.5 text-[14px] font-semibold text-slate-900">{t(chosen.label, chosen.labelFr)}</p>
                <p className="text-[12px] text-slate-500">
                  {t('Native name:', 'Nom natif :')} {chosen.native}
                </p>
              </div>
              <Callout tone="info" title={t('Language and locale', 'Langue et locale')}>
                {t(
                  'The language sets the menus, messages and help text. The locale also sets how dates, numbers and currency look: 29/12/2026 or 12/29/2026.',
                  'La langue règle les menus, les messages et le texte d’aide. La locale règle aussi l’affichage des dates, des nombres et de la monnaie : 29/12/2026 ou 12/29/2026.',
                )}
              </Callout>
              <Callout tone="tip" title={t('Not sure?', 'Vous hésitez ?')}>
                {t('Keep English. You can add more languages later in Settings → Region & Language on the installed system.', 'Gardez l’anglais. Vous pourrez ajouter d’autres langues plus tard dans Réglages → Région et langue, sur le système installé.')}
              </Callout>
            </div>
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('language', lang)}
        target="language-list"
        title={t('Choose the language', 'Choisissez la langue')}
        text={t(
          'This is the first screen of the installer. Click your language in the list, then click Next. The installer now runs from the ISO image in the virtual DVD drive.',
          "C'est le premier écran de l'installateur. Cliquez sur votre langue dans la liste, puis sur Suivant. L'installateur s'exécute maintenant depuis l'image ISO du lecteur DVD virtuel.",
        )}
      />
    </>
  )
}
