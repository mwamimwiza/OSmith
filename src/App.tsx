import { useEffect } from 'react'
import { useStore } from './store'
import type { StepId } from './types'
import { useT } from './i18n'
import { CaptureWatcher } from './report/CaptureWatcher'
import { WelcomeStep } from './steps/WelcomeStep'
import { VmStep } from './steps/VmStep'
import { HardwareStep } from './steps/HardwareStep'
import { DiskStep } from './steps/DiskStep'
import { DisplayStep } from './steps/DisplayStep'
import { IsoStep } from './steps/IsoStep'
import { NetworkStep } from './steps/NetworkStep'
import { BootStep } from './steps/BootStep'
import { LanguageStep } from './steps/LanguageStep'
import { KeyboardStep } from './steps/KeyboardStep'
import { RegionStep } from './steps/RegionStep'
import { PackagesStep } from './steps/PackagesStep'
import { UpdatesStep } from './steps/UpdatesStep'
import { PartitionModeStep } from './steps/PartitionModeStep'
import { PartitionGuidedStep } from './steps/PartitionGuidedStep'
import { PartitionManualStep } from './steps/PartitionManualStep'
import { PartitionConfirmStep } from './steps/PartitionConfirmStep'
import { UserStep } from './steps/UserStep'
import { ReviewStep } from './steps/ReviewStep'
import { InstallStep } from './steps/InstallStep'
import { LoginStep } from './steps/LoginStep'
import { DesktopStep } from './steps/DesktopStep'

const SCREENS: Record<StepId, () => JSX.Element> = {
  welcome: WelcomeStep,
  vm: VmStep,
  hardware: HardwareStep,
  disk: DiskStep,
  display: DisplayStep,
  iso: IsoStep,
  network: NetworkStep,
  boot: BootStep,
  language: LanguageStep,
  keyboard: KeyboardStep,
  region: RegionStep,
  packages: PackagesStep,
  updates: UpdatesStep,
  partitionMode: PartitionModeStep,
  partitionGuided: PartitionGuidedStep,
  partitionManual: PartitionManualStep,
  partitionConfirm: PartitionConfirmStep,
  user: UserStep,
  review: ReviewStep,
  install: InstallStep,
  login: LoginStep,
  desktop: DesktopStep,
}

export default function App() {
  const step = useStore((s) => s.step)
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const reset = useStore((s) => s.reset)
  const { t } = useT()
  const Screen = SCREENS[step] ?? WelcomeStep

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'OSmith'
  }, [lang, t])

  function handleReset() {
    if (
      window.confirm(
        t(
          'Clear all settings and go back to the first step?',
          'Effacer tous les réglages et revenir à la première étape ?',
        ),
      )
    )
      reset()
  }

  return (
    <div className="min-h-screen bg-[#dde6ef] bg-[radial-gradient(circle_at_15%_10%,#eef3f8_0%,transparent_55%),radial-gradient(circle_at_85%_90%,#c3d2e0_0%,transparent_55%)] px-3 py-4 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-3 flex items-center justify-end print:hidden" data-report-ignore>
          <div
            role="group"
            aria-label={t('Interface language', "Langue de l'interface")}
            className="inline-flex items-center overflow-hidden rounded-full border border-slate-300 bg-white/85 p-0.5 text-[11.5px] font-semibold shadow-sm backdrop-blur"
          >
            <span className="px-2 text-slate-400" aria-hidden="true">
              🌐
            </span>
            {(
              [
                { id: 'en', label: 'English', title: 'Switch to English' },
                { id: 'fr', label: 'Français', title: 'Passer en français' },
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                title={l.id === 'en' ? l.title : l.title}
                className={`rounded-full px-2.5 py-1 transition ${
                  lang === l.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <Screen />
        <CaptureWatcher />

        <div className="mt-5 flex justify-center print:hidden" data-report-ignore>
          <button
            type="button"
            onClick={handleReset}
            title={t('Clear all settings and start again', 'Effacer tous les réglages et recommencer')}
            className="rounded-full border border-slate-300 bg-white/80 px-3 py-1.5 text-[11.5px] font-medium text-slate-500 shadow-sm backdrop-blur transition hover:bg-white hover:text-slate-900"
          >
            {t('Restart lab', 'Recommencer le lab')}
          </button>
        </div>
      </div>
    </div>
  )
}
