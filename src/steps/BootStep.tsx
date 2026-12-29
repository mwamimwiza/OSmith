import { useEffect } from 'react'
import { osTypeById } from '../data/catalog'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { Guide } from '../vbox/Guide'
import { VmSession } from '../vbox/Session'

export function BootStep() {
  const form = useStore((s) => s.form)
  const next = useStore((s) => s.next)
  const { t, lang } = useT()
  const os = osTypeById(form.vm.ostype)
  const osShort = os.label.split(' (')[0]
  const isoName = form.vm.isoPath.split('/').pop() || t('Empty', 'Vide')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  const entries = [
    `*Try or Install ${osShort}`,
    `${osShort} (safe graphics)`,
    'Boot from next volume',
    'UEFI Firmware Settings',
    'Memory test',
  ]

  return (
    <>
      <VmSession>
        <div className="flex min-h-[540px] flex-col bg-black px-6 py-5 font-mono text-[13px] leading-relaxed text-slate-200 sm:px-10 sm:py-7">
          <div className="mx-auto w-full max-w-2xl flex-1">
            <p className="text-slate-300">GNU GRUB  version 2.06</p>
            <div className="mt-4 border-y border-slate-500/60 py-3">
              <ul className="space-y-1" aria-label={t('Boot menu', 'Menu de démarrage')}>
                {entries.map((label, i) => (
                  <li key={label}>
                    {i === 0 ? (
                      <button
                        type="button"
                        data-guide="boot-entry"
                        onClick={next}
                        className="block w-full rounded-sm bg-slate-200 px-2 py-0.5 text-left text-black outline-none transition hover:bg-white focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        {label}
                      </button>
                    ) : (
                      <span
                        className="block px-2 py-0.5 text-slate-400"
                        title={t(
                          'Not used in this lab. Choose the first entry to start the installer.',
                          "Non utilisé dans ce lab. Choisissez la première entrée pour démarrer l'installateur.",
                        )}
                      >
                        {label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 space-y-1 text-[12px] text-slate-400">
              <p>{t('Use the ↑ and ↓ keys to select which entry is highlighted.', 'Utilisez les touches ↑ et ↓ pour choisir l’entrée en surbrillance.')}</p>
              <p>
                {t(
                  'Press enter to boot the selected OS. The highlighted entry will be executed automatically in 5 seconds.',
                  "Appuyez sur Entrée pour démarrer le système choisi. L'entrée en surbrillance sera exécutée automatiquement dans 5 secondes.",
                )}
              </p>
            </div>
            <p className="mt-6 text-[12px] text-slate-500">
              {t('DVD drive:', 'Lecteur DVD :')} <span className="text-slate-300">{isoName}</span>
            </p>
          </div>
        </div>
      </VmSession>
      <Guide
        step={guideStep('boot', lang)}
        target="boot-entry"
        title={t("Boot the installer from the ISO", "Démarrez l'installateur depuis l'ISO")}
        text={t(
          'The VM started from the ISO image in the virtual DVD drive. GRUB is the boot loader. Click the first entry or press Enter to start the installer.',
          "La VM a démarré depuis l'image ISO du lecteur DVD virtuel. GRUB est le chargeur de démarrage. Cliquez sur la première entrée ou appuyez sur Entrée pour lancer l'installateur.",
        )}
      />
    </>
  )
}
