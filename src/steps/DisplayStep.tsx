import { Callout } from '../components/ui'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { hardwareErrors } from '../validation'
import { DialogOverlay, GroupBox, vBtn, vInput, vPrimary } from '../vbox/controls'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'
import { SettingsDialog } from '../vbox/SettingsDialog'

const DISPLAY_TABS = ['Screen', 'Recording', 'Remote Display']

export function DisplayStep() {
  const vm = useStore((s) => s.form.vm)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const issue = hardwareErrors(vm, lang).vram ?? null
  const vmName = vm.name.trim() || 'Linux VM'

  return (
    <>
      <ManagerWindow hasVm dimmed />
      <DialogOverlay>
        <SettingsDialog
          vmName={vmName}
          active="display"
          footer={
            <>
              <span className="hidden text-[12px] text-slate-500 sm:block">
                {issue ?? t('The video memory is saved with the VM settings.', 'La mémoire vidéo est enregistrée avec les réglages de la VM.')}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className={vBtn} onClick={back}>
                  {t('Cancel', 'Annuler')}
                </button>
                <button
                  type="button"
                  className={vPrimary}
                  onClick={next}
                  disabled={issue !== null}
                  title={issue ?? undefined}
                >
                  OK
                </button>
              </div>
            </>
          }
        >
          <div className="flex gap-1 overflow-x-auto border-b border-slate-300">
            {DISPLAY_TABS.map((tab, i) => (
              <span
                key={tab}
                className={`shrink-0 rounded-t-[4px] px-3 py-1.5 text-[12.5px] ${
                  i === 0
                    ? 'border border-b-0 border-slate-300 bg-[#f7f8fa] font-medium text-slate-900'
                    : 'text-slate-400'
                }`}
              >
                {tab === 'Screen' ? t('Screen', 'Écran') : tab === 'Recording' ? t('Recording', 'Enregistrement') : t('Remote Display', 'Affichage distant')}
              </span>
            ))}
          </div>

          <div className="rounded-b-[4px] border border-t-0 border-slate-300 bg-[#f7f8fa] p-3 sm:p-4">
            <GroupBox title={t('Screen', 'Écran')}>
              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="vram" className="text-[13px] text-slate-700">
                      {t('Video Memory:', 'Mémoire vidéo :')}
                    </label>
                    <span className="text-[13px] font-semibold text-slate-900" aria-live="polite">
                      {vm.vramMB} MB
                    </span>
                  </div>
                  <input
                    id="vram"
                    data-guide="vram"
                    type="range"
                    min={16}
                    max={128}
                    step={16}
                    value={Math.min(128, Math.max(16, vm.vramMB))}
                    onChange={(e) => updateVm({ vramMB: Number(e.target.value) })}
                    className="mt-2 w-full accent-sky-600"
                  />
                  <div className="mt-1 flex items-center justify-between text-[11.5px] text-slate-500">
                    <span>16 MB</span>
                    <span>128 MB</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gfx" className="mb-1 block text-[13px] text-slate-700">
                      {t('Graphics Controller:', 'Contrôleur graphique :')}
                    </label>
                    <select
                      id="gfx"
                      className={vInput}
                      disabled
                      value="VMSVGA"
                      onChange={() => {}}
                      title={t('VMSVGA is the right controller for Linux guests.', 'VMSVGA est le bon contrôleur pour les systèmes invités Linux.')}
                    >
                      <option value="VMSVGA">VMSVGA</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="monitors" className="mb-1 block text-[13px] text-slate-700">
                      {t('Monitor Count:', 'Nombre d’écrans :')}
                    </label>
                    <input id="monitors" className={vInput} readOnly tabIndex={-1} value="1" />
                  </div>
                </div>

                <label
                  className="flex items-center gap-2 text-[12.5px] text-slate-500"
                  title={t('3D acceleration is not needed for this lab.', 'L’accélération 3D n’est pas nécessaire pour ce lab.')}
                >
                  <input type="checkbox" className="accent-sky-600" disabled />
                  {t('Enable 3D Acceleration (not needed in this lab)', 'Activer l’accélération 3D (pas nécessaire dans ce lab)')}
                </label>
              </div>
            </GroupBox>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title={t('What video memory does', 'À quoi sert la mémoire vidéo')}>
              {t(
                'Video memory holds the picture of the virtual screen. 16–32 MB is enough for text and simple desktops. 64–128 MB helps a full desktop with effects and larger resolutions.',
                'La mémoire vidéo contient l’image de l’écran virtuel. 16–32 Mo suffisent pour du texte et des bureaux simples. 64–128 Mo aident un bureau complet avec effets et de plus grandes résolutions.',
              )}
            </Callout>
            <Callout tone="tip" title={t('How much do you need?', 'Combien en faut-il ?')}>
              {t('Use 32 MB for a light desktop and 64 MB for GNOME or KDE. The controller', 'Utilisez 32 Mo pour un bureau léger et 64 Mo pour GNOME ou KDE. Le contrôleur')}{' '}
              <strong>VMSVGA</strong> {t('is the normal choice for Linux guests.', 'est le choix normal pour les systèmes invités Linux.')}
            </Callout>
          </div>
        </SettingsDialog>
      </DialogOverlay>
      <Guide
        step={guideStep('display', lang)}
        target="vram"
        title={t('Set the video memory', 'Réglez la mémoire vidéo')}
        text={t(
          'Drag the Video Memory slider. 32–64 MB is enough for a Linux desktop. The VM gets its virtual screen card from these settings.',
          'Déplacez le curseur de mémoire vidéo. 32–64 Mo suffisent pour un bureau Linux. La VM tire sa carte graphique virtuelle de ces réglages.',
        )}
      />
    </>
  )
}
