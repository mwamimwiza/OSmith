import { Callout } from '../components/ui'
import { formatMB } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { hardwareErrors } from '../validation'
import { DialogOverlay, GroupBox, vBtn, vInput, vPrimary } from '../vbox/controls'
import { CreateVmDialog } from '../vbox/CreateVmDialog'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'

const RAM_PRESETS = [1024, 2048, 4096, 8192]
const CPU_PRESETS = [1, 2, 4]

const presetClass = (active: boolean) =>
  `rounded-[3px] border px-2 py-0.5 text-[11.5px] transition ${
    active
      ? 'border-sky-500 bg-sky-50 text-sky-800'
      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
  }`

export function HardwareStep() {
  const vm = useStore((s) => s.form.vm)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const errors = hardwareErrors(vm, lang)
  const issue = errors.ram ?? errors.cpus ?? null

  return (
    <>
      <ManagerWindow hasVm={false} dimmed />
      <DialogOverlay>
        <CreateVmDialog
          page="hardware"
          description={
            <>
              <h3 className="text-[13px] font-semibold text-slate-900">{t('Hardware', 'Matériel')}</h3>
              <p className="mt-1.5">
                {t(
                  'Set the memory and the processors for the new virtual machine. The host lends this hardware to the VM while it runs.',
                  "Réglez la mémoire et les processeurs de la nouvelle machine virtuelle. L'hôte prête ce matériel à la VM pendant qu'elle fonctionne.",
                )}
              </p>
              <div className="mt-3 space-y-2">
                <Callout tone="info" title={t('Base Memory (RAM)', 'Mémoire de base (RAM)')}>
                  {t(
                    'A Linux desktop is usable with 2 GB and comfortable with 4 GB or more. A text-only server works fine with 1 GB. The RAM is taken from your host while the VM runs, so do not give the VM more memory than the host can spare.',
                    "Un bureau Linux est utilisable avec 2 GB et confortable avec 4 GB ou plus. Un serveur en mode texte fonctionne très bien avec 1 GB. La RAM est prise sur votre hôte pendant que la VM fonctionne : ne donnez pas à la VM plus de mémoire que l'hôte ne peut en prêter.",
                  )}
                </Callout>
                <Callout tone="info" title={t('Processors', 'Processeurs')}>
                  {t(
                    'Virtual CPUs share time on real host cores. On a dual-core host give the VM 1–2 CPUs. Leave at least half of the host cores for the host system.',
                    "Les processeurs virtuels partagent le temps des cœurs réels de l'hôte. Sur un hôte à deux cœurs, donnez 1 à 2 processeurs à la VM. Laissez au moins la moitié des cœurs de l'hôte au système hôte.",
                  )}
                </Callout>
                <Callout tone="tip" title={t('Next page: Virtual Hard Disk', 'Page suivante : Disque dur virtuel')}>
                  {t(
                    'After this page VirtualBox asks for the disk size. The disk is a file on your host, not a real disk partition.',
                    "Après cette page, VirtualBox demande la taille du disque. Le disque est un fichier sur votre hôte, pas une vraie partition de disque.",
                  )}
                </Callout>
              </div>
            </>
          }
          footer={
            <>
              <button type="button" className={vBtn} onClick={back}>
                ← {t('Back', 'Retour')}
              </button>
              <div className="flex flex-col items-end gap-1">
                <button
                  type="button"
                  className={vPrimary}
                  onClick={next}
                  disabled={issue !== null}
                  title={issue ?? undefined}
                >
                  {t('Next', 'Suivant')} →
                </button>
                {issue ? (
                  <p className="text-[11px] text-rose-600" role="status">
                    {issue}
                  </p>
                ) : null}
              </div>
            </>
          }
        >
          <GroupBox title={t('Hardware', 'Matériel')}>
            <div className="space-y-4 pt-2">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="ram" className="text-[13px] text-slate-700">
                    {t('Base Memory:', 'Mémoire de base :')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={512}
                      max={16384}
                      step={512}
                      value={vm.ramMB}
                      aria-label={t('Base memory in MB', 'Mémoire de base en MB')}
                      onChange={(e) => updateVm({ ramMB: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className={`${vInput} w-24 text-right`}
                    />
                    <span className="w-6 text-[12px] text-slate-500">MB</span>
                  </div>
                </div>
                <input
                  id="ram"
                  data-guide="ram"
                  type="range"
                  min={512}
                  max={16384}
                  step={512}
                  value={Math.min(16384, Math.max(512, vm.ramMB))}
                  onChange={(e) => updateVm({ ramMB: Number(e.target.value) })}
                  className="mt-2 w-full accent-sky-600"
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {RAM_PRESETS.map((mb) => (
                    <button
                      key={mb}
                      type="button"
                      onClick={() => updateVm({ ramMB: mb })}
                      className={presetClass(vm.ramMB === mb)}
                    >
                      {formatMB(mb)}
                    </button>
                  ))}
                  <span className="ml-auto text-[11.5px] text-slate-500">{t('Slider: 512 MB – 16 GB', 'Curseur : 512 MB – 16 GB')}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="cpus" className="text-[13px] text-slate-700">
                    {t('Processors:', 'Processeurs :')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={16}
                      step={1}
                      value={vm.cpus}
                      aria-label={t('Number of processors', 'Nombre de processeurs')}
                      onChange={(e) => updateVm({ cpus: e.target.value === '' ? 0 : Number(e.target.value) })}
                      className={`${vInput} w-24 text-right`}
                    />
                    <span className="w-6 text-[12px] text-slate-500">CPU</span>
                  </div>
                </div>
                <input
                  id="cpus"
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={Math.min(16, Math.max(1, vm.cpus))}
                  onChange={(e) => updateVm({ cpus: Number(e.target.value) })}
                  className="mt-2 w-full accent-sky-600"
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {CPU_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => updateVm({ cpus: n })}
                      className={presetClass(vm.cpus === n)}
                    >
                      {n} {t(n === 1 ? 'CPU' : 'CPUs', 'CPU')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </GroupBox>
          <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
            {t(
              'Video memory is not on this page. It belongs to the Display settings, which come after the disk page.',
              "La mémoire vidéo n'est pas sur cette page. Elle se règle dans les paramètres d'Affichage, après la page du disque.",
            )}
          </p>
        </CreateVmDialog>
      </DialogOverlay>
      <Guide
        step={guideStep('hardware', lang)}
        target="ram"
        title={t('Choose the memory and processors', 'Choisissez la mémoire et les processeurs')}
        text={t(
          'Move the Base Memory slider. 4 GB is comfortable for a Linux desktop. Then set the number of processors and click Next.',
          "Déplacez le curseur de la mémoire de base. 4 GB est confortable pour un bureau Linux. Réglez ensuite le nombre de processeurs et cliquez sur Suivant.",
        )}
      />
    </>
  )
}
