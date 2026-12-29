import { Callout } from '../components/ui'
import { DISK_FORMATS, DISK_VARIANTS, diskFormatById, diskVariantById } from '../data/catalog'
import { diskExt } from '../export/plan'
import { useT } from '../i18n'
import { KnowledgeRail } from '../installer/diskUi'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { hardwareErrors } from '../validation'
import { DialogOverlay, GroupBox, vBtn, vInput, vPrimary } from '../vbox/controls'
import { CreateVmDialog } from '../vbox/CreateVmDialog'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'

const DISK_PRESETS = [20, 40, 60]

const presetClass = (active: boolean) =>
  `rounded-[3px] border px-2 py-0.5 text-[11.5px] transition ${
    active
      ? 'border-sky-500 bg-sky-50 text-sky-800'
      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
  }`

const choiceClass = (active: boolean) =>
  `flex w-full items-center gap-2 rounded-[4px] border px-2 py-1.5 text-left text-[12px] transition ${
    active
      ? 'border-sky-500 bg-sky-50 text-slate-900'
      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
  }`

function RadioDot({ active }: { active: boolean }) {
  return (
    <span
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${
        active ? 'border-sky-600' : 'border-slate-400'
      }`}
    >
      {active ? <span className="h-1.5 w-1.5 rounded-full bg-sky-600" /> : null}
    </span>
  )
}

export function DiskStep() {
  const vm = useStore((s) => s.form.vm)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const issue = hardwareErrors(vm, lang).disk ?? null
  const diskGB = Math.max(1, Math.round(vm.diskSizeMB / 1024))
  const format = diskFormatById(vm.diskFormat)
  const variant = diskVariantById(vm.diskVariant)
  const ext = diskExt(vm.diskFormat)
  const safeName = (vm.name.trim() || 'your-vm').replace(/[^A-Za-z0-9._ -]/g, '_')

  return (
    <>
      <ManagerWindow hasVm={false} dimmed />
      <DialogOverlay>
        <CreateVmDialog
          page="disk"
          wideAside
          description={
            <>
              <h3 className="text-[13px] font-semibold text-slate-900">{t('Virtual Hard Disk — knowledge', 'Disque dur virtuel — connaissances')}</h3>
              <p className="mt-1.5">
                {t(
                  'A virtual hard disk is one large file on your host. Inside the VM, the Linux installer sees it as a real disk: ',
                  "Un disque dur virtuel est un seul gros fichier sur votre hôte. Dans la VM, l'installateur Linux le voit comme un vrai disque : ",
                )}
                <code>/dev/sda</code>.
              </p>
              <div className="mt-3">
                <KnowledgeRail
                  title={t('Disk knowledge · in order of importance', "Connaissances sur le disque · par ordre d'importance")}
                  columns={[
                    {
                      title: t('Hard disk file type', 'Type de fichier du disque dur'),
                      children: (
                        <Callout compact tone="info" title={t('Choose the file type', 'Choisissez le type de fichier')}>
                          <ul className="space-y-1.5">
                            {DISK_FORMATS.map((f) => (
                              <li key={f.id}>
                                <strong className={f.id === vm.diskFormat ? 'text-slate-900' : ''}>
                                  {t(f.label, f.labelFr)}
                                </strong>
                                {f.id === vm.diskFormat ? t(' — selected', ' — sélectionné') : ''}. {t(f.blurb, f.blurbFr)}{' '}
                                {t('File name:', 'Nom du fichier :')}{' '}
                                <code>
                                  {safeName}.{f.ext}
                                </code>
                              </li>
                            ))}
                          </ul>
                        </Callout>
                      ),
                    },
                    {
                      title: t('Variant: dynamic or fixed', 'Variante : dynamique ou fixe'),
                      children: (
                        <Callout compact tone="tip" title={t('Choose the variant', 'Choisissez la variante')}>
                          <ul className="space-y-1.5">
                            {DISK_VARIANTS.map((v) => (
                              <li key={v.id}>
                                <strong className={v.id === vm.diskVariant ? 'text-slate-900' : ''}>
                                  {t(v.label, v.labelFr)}
                                </strong>
                                {v.id === vm.diskVariant ? t(' — selected', ' — sélectionnée') : ''}. {t(v.blurb, v.blurbFr)}
                              </li>
                            ))}
                          </ul>
                        </Callout>
                      ),
                    },
                    {
                      title: t('Size and the disk file', 'Taille et fichier du disque'),
                      children: (
                        <>
                          <Callout compact tone="info" title={t('How big should it be?', 'Quelle taille choisir ?')}>
                            {t(
                              'A Linux desktop needs about 25–40 GB, a server 15–20 GB. Make the disk larger than the sum of all partitions you will create in the installer.',
                              "Un bureau Linux demande environ 25 à 40 GB, un serveur 15 à 20 GB. Faites un disque plus grand que la somme de toutes les partitions que vous créerez dans l'installateur.",
                            )}
                          </Callout>
                          <Callout compact tone="warn" title={t('The disk is a file', 'Le disque est un fichier')}>
                            {t('VirtualBox stores it as ', 'VirtualBox le stocke sous le nom ')}
                            <code>{safeName}.{ext}</code>
                            {t(
                              ' in the machine folder. You can copy or delete it without touching your real disks.',
                              " dans le dossier de la machine. Vous pouvez le copier ou le supprimer sans toucher à vos vrais disques.",
                            )}
                          </Callout>
                        </>
                      ),
                    },
                  ]}
                />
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
          <div className="space-y-2.5">
            <div className="rounded-[4px] border border-sky-300 bg-sky-50/60 p-3">
              <label className="flex items-start gap-2.5">
                <input type="radio" name="disk-option" className="mt-1 accent-sky-600" checked readOnly />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium text-slate-900">
                    {t('Create a Virtual Hard Disk Now', 'Créer un disque dur virtuel maintenant')}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-relaxed text-slate-600">
                    {t('A new ', 'Un nouveau fichier ')}
                    <strong>{vm.diskFormat}</strong>
                    {t(' file on your host, stored as ', ' sur votre hôte, enregistré sous ')}
                    <span className="font-mono text-[11px]">{safeName}.{ext}</span>.
                  </span>
                </span>
              </label>
              <div className="mt-3 pl-6">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="disk" className="text-[13px] text-slate-700">
                    {t('Disk Size:', 'Taille du disque :')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="disk"
                      type="number"
                      min={8}
                      max={256}
                      step={4}
                      value={diskGB}
                      aria-label={t('Disk size in GB', 'Taille du disque en GB')}
                      onChange={(e) =>
                        updateVm({
                          diskSizeMB: e.target.value === '' ? 0 : Math.round(Number(e.target.value)) * 1024,
                        })
                      }
                      className={`${vInput} w-24 text-right`}
                    />
                    <span className="w-6 text-[12px] text-slate-500">GB</span>
                  </div>
                </div>
                <input
                  type="range"
                  data-guide="disk-size"
                  min={8}
                  max={256}
                  step={4}
                  value={Math.min(256, Math.max(8, diskGB))}
                  aria-label={t('Disk size slider', 'Curseur de taille du disque')}
                  onChange={(e) => updateVm({ diskSizeMB: Number(e.target.value) * 1024 })}
                  className="mt-2 w-full accent-sky-600"
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {DISK_PRESETS.map((gb) => (
                    <button
                      key={gb}
                      type="button"
                      onClick={() => updateVm({ diskSizeMB: gb * 1024 })}
                      className={presetClass(diskGB === gb)}
                    >
                      {gb} GB
                    </button>
                  ))}
                  <span className="ml-auto text-[11.5px] text-slate-500">{vm.diskSizeMB} MB</span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p id="disk-format-label" className="mb-1 text-[12.5px] text-slate-700">
                      {t('Hard disk file type:', 'Type de fichier du disque dur :')}
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="disk-format-label"
                      data-guide="disk-format"
                      className="space-y-1"
                    >
                      {DISK_FORMATS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          role="radio"
                          aria-checked={vm.diskFormat === f.id}
                          onClick={() => updateVm({ diskFormat: f.id })}
                          title={t(f.blurb, f.blurbFr)}
                          className={choiceClass(vm.diskFormat === f.id)}
                        >
                          <RadioDot active={vm.diskFormat === f.id} />
                          <span className="min-w-0">
                            <span className="block font-semibold">{f.id}</span>
                            <span className="block text-[11px] text-slate-500">{t(`.${f.ext} file`, `fichier .${f.ext}`)}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p id="disk-variant-label" className="mb-1 text-[12.5px] text-slate-700">
                      {t('Storage on physical hard disk:', 'Stockage sur le disque dur physique :')}
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="disk-variant-label"
                      data-guide="disk-variant"
                      className="space-y-1"
                    >
                      {DISK_VARIANTS.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          role="radio"
                          aria-checked={vm.diskVariant === v.id}
                          onClick={() => updateVm({ diskVariant: v.id })}
                          title={t(v.blurb, v.blurbFr)}
                          className={choiceClass(vm.diskVariant === v.id)}
                        >
                          <RadioDot active={vm.diskVariant === v.id} />
                          <span className="min-w-0">
                            <span className="block font-semibold">{t(v.label, v.labelFr)}</span>
                            <span className="block text-[11px] text-slate-500">
                              {v.id === 'dynamic' ? t('Grows as needed', 'Grandit selon les besoins') : t('Takes all space now', "Prend tout l'espace maintenant")}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
                      {format.id} · {t(variant.label, variant.labelFr).toLowerCase()}.{' '}
                      {t('Full explanations are in the panel on the right.', 'Les explications complètes sont dans le panneau à droite.')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-[4px] border border-slate-300 bg-white p-3 opacity-75">
              <input
                type="radio"
                name="disk-option"
                className="mt-1"
                disabled
                title={t('Not used in this lab.', 'Inutilisé dans ce lab.')}
              />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-[13px] text-slate-700">
                  {t('Use an Existing Virtual Hard Disk File', 'Utiliser un fichier de disque dur virtuel existant')}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] text-slate-500">{t('Not used in this lab', 'Inutilisé dans ce lab')}</span>
                </span>
                <span className="mt-0.5 block text-[12px] text-slate-500">
                  {t(
                    'Attach a .vdi, .vmdk or .vhd file that already exists on the host.',
                    "Attacher un fichier .vdi, .vmdk ou .vhd qui existe déjà sur l'hôte.",
                  )}
                </span>
              </span>
            </div>

            <div className="flex items-start gap-2.5 rounded-[4px] border border-slate-300 bg-white p-3 opacity-75">
              <input
                type="radio"
                name="disk-option"
                className="mt-1"
                disabled
                title={t('Not used in this lab: Linux needs a disk to install on.', "Inutilisé dans ce lab : Linux a besoin d'un disque pour s'installer.")}
              />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-[13px] text-slate-700">
                  {t('Do Not Add a Virtual Hard Disk', 'Ne pas ajouter de disque dur virtuel')}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] text-slate-500">{t('Not used in this lab', 'Inutilisé dans ce lab')}</span>
                </span>
                <span className="mt-0.5 block text-[12px] text-slate-500">
                  {t(
                    'Creates a VM with no disk. Linux needs a disk to install on, so choose the first option.',
                    "Crée une VM sans disque. Linux a besoin d'un disque pour s'installer : choisissez la première option.",
                  )}
                </span>
              </span>
            </div>

            {issue ? (
              <p className="text-[12px] text-rose-600" role="alert">
                {issue}
              </p>
            ) : null}
          </div>

          <GroupBox title={t('Summary', 'Résumé')} className="mt-3">
            <p className="pt-1.5 text-[12px] text-slate-600">
              {vm.ramMB} MB RAM · {vm.cpus} {t(vm.cpus === 1 ? 'CPU' : 'CPUs', 'CPU')} · {diskGB} GB{' '}
              {t('virtual disk', 'disque virtuel')} ({format.id}, {t(variant.label, variant.labelFr).toLowerCase()}) ·{' '}
              {safeName}.{ext}
            </p>
          </GroupBox>
        </CreateVmDialog>
      </DialogOverlay>
      <Guide
        step={guideStep('disk', lang)}
        target="disk-size"
        title={t('Create the virtual hard disk', 'Créez le disque dur virtuel')}
        text={t(
          'Set the Disk Size (32 GB is good for a Linux lab). Then pick the file type (VDI for VirtualBox) and the variant (Dynamically allocated saves host space). The panel on the right explains each choice.',
          "Réglez la taille du disque (32 GB convient pour un lab Linux). Choisissez ensuite le type de fichier (VDI pour VirtualBox) et la variante (Allocation dynamique économise l'espace de l'hôte). Le panneau à droite explique chaque choix.",
        )}
      />
    </>
  )
}
