import { useState } from 'react'
import { Callout } from '../components/ui'
import { KEYBOARDS, keyboardById } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { vInput } from '../vbox/controls'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function KeyboardStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const updateInstaller = useStore((s) => s.updateInstaller)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const accent = accentFor(form.vm.ostype)
  const chosen = keyboardById(installer.keyboard)
  const [test, setTest] = useState('')

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="keyboard"
          footer={<InstallerFooter onBack={back} onNext={next} nextLabel={t('Next', 'Suivant')} />}
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">{t('Keyboard layout', 'Disposition du clavier')}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'Choose the layout that matches your keyboard. The layout tells the system which character each key types.',
              'Choisissez la disposition qui correspond à votre clavier. La disposition indique au système quel caractère produit chaque touche.',
            )}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div
              className="overflow-hidden rounded-lg border border-slate-300 bg-white"
              role="radiogroup"
              aria-label={t('Keyboard layout', 'Disposition du clavier')}
              data-guide="keyboard-list"
            >
              <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                {KEYBOARDS.map((k) => {
                  const active = installer.keyboard === k.id
                  return (
                    <li key={k.id}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateInstaller({ keyboard: k.id })}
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
                        <span className="min-w-0 flex-1 truncate">{t(k.label, k.labelFr)}</span>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-500">
                          {k.layout}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <label htmlFor="keyboard-test" className="block text-[12.5px] font-medium text-slate-700">
                  {t('Test your keyboard', 'Testez votre clavier')}
                </label>
                <input
                  id="keyboard-test"
                  className={`${vInput} mt-1.5 font-mono`}
                  value={test}
                  onChange={(e) => setTest(e.target.value)}
                  placeholder={t('Type here to test your keyboard', 'Tapez ici pour tester votre clavier')}
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
                  {t('Selected:', 'Choisi :')}{' '}
                  <strong className="font-semibold text-slate-700">{t(chosen.label, chosen.labelFr)}</strong> · {t('layout', 'disposition')}{' '}
                  {chosen.layout}. {t('Type a few symbols such as', 'Tapez quelques symboles comme')} <code>@</code>{' '}
                  <code>/</code> <code>-</code> <code>:</code> {t('to check that your keys match.', 'pour vérifier que vos touches correspondent.')}
                </p>
              </div>
              <Callout tone="info" title="QWERTY, AZERTY, QWERTZ">
                {t(
                  'Keyboards for English and Spanish use QWERTY: the top row starts Q-W-E-R-T-Y. French keyboards use AZERTY and German keyboards QWERTZ. With the wrong layout some symbols and letters (Y and Z on German) appear in the wrong place.',
                  'Les claviers anglais et espagnols utilisent QWERTY : la rangée du haut commence par Q-W-E-R-T-Y. Les claviers français utilisent AZERTY et les claviers allemands QWERTZ. Avec une mauvaise disposition, certains symboles et lettres (Y et Z en allemand) n’apparaissent pas au bon endroit.',
                )}
              </Callout>
              <Callout tone="tip" title={t('Change it later', 'Changez-la plus tard')}>
                {t('The layout can be changed on the installed system with the command', 'La disposition peut être changée sur le système installé avec la commande')}{' '}
                <code>setxkbmap fr</code> {t('or in Settings → Keyboard.', 'ou dans Réglages → Clavier.')}
              </Callout>
            </div>
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('keyboard', lang)}
        target="keyboard-list"
        title={t('Choose the keyboard layout', 'Choisissez la disposition du clavier')}
        text={t(
          'Click the layout that matches your keyboard, then type in the test box to check it. You can change it later on the installed system.',
          'Cliquez sur la disposition qui correspond à votre clavier, puis tapez dans la zone de test pour vérifier. Vous pourrez la changer plus tard sur le système installé.',
        )}
      />
    </>
  )
}
