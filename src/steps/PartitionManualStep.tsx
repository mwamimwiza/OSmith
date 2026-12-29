import { useState } from 'react'
import { Callout } from '../components/ui'
import { FSTYPE_INFO, MOUNT_INFO, MOUNT_SUGGESTIONS } from '../data/catalog'
import { CapacityBar, FsGuide, KnowledgeRail, MountGuide, SchemeToggle } from '../installer/diskUi'
import { PartitionDialog } from '../installer/PartitionDialog'
import {
  diskCapacityGB,
  diskExt,
  formatGB,
  formatMB,
  partitionTotalGB,
  recommendedPartitions,
} from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import type { Partition, PartitionDraft } from '../types'
import { partitionIssues } from '../validation'
import { Guide } from '../vbox/Guide'
import { IconHdd } from '../vbox/icons'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

const smallBtn =
  'rounded-[4px] border border-slate-400/80 bg-gradient-to-b from-white to-slate-100 px-2.5 py-1 text-[12px] text-slate-800 shadow-sm transition hover:from-slate-50 hover:to-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-50'

const applyBtn =
  'rounded-[4px] border border-emerald-600 bg-emerald-600 px-2.5 py-1.5 text-[12px] font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300'

type DialogState = { mode: 'create' } | { mode: 'edit'; part: Partition }

const CHECKLIST: { mount: string; need: 'required' | 'uefi' | 'recommended' }[] = [
  { mount: '/boot/efi', need: 'uefi' },
  { mount: 'swap', need: 'recommended' },
  { mount: '/', need: 'required' },
  { mount: '/home', need: 'recommended' },
]

export function PartitionManualStep() {
  const { t, lang } = useT()
  const form = useStore((s) => s.form)
  const partition = form.partitioning
  const updatePartitioning = useStore((s) => s.updatePartitioning)
  const addPartition = useStore((s) => s.addPartition)
  const applyRecommendedLayout = useStore((s) => s.applyRecommendedLayout)
  const updatePartition = useStore((s) => s.updatePartition)
  const removePartition = useStore((s) => s.removePartition)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)

  const accent = accentFor(form.vm.ostype)
  const capacity = diskCapacityGB(form)
  const issues = partitionIssues(form, lang)
  const safeName = (form.vm.name.trim() || 'linux-vm').replace(/[^A-Za-z0-9._ -]/g, '_')

  const parts = partition.partitions
  const used = partitionTotalGB(parts)
  const free = capacity - used
  const recommended = recommendedPartitions(form)

  const [selectedId, setSelectedId] = useState<string | null>(parts[0]?.id ?? null)
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const selected = parts.find((p) => p.id === selectedId) ?? null

  const checklist = CHECKLIST.filter((c) => c.need !== 'uefi' || partition.scheme === 'GPT')
  const hasMount = (mount: string) => parts.some((p) => p.mount.trim() === mount)
  const nextToAdd = checklist.find((c) => !hasMount(c.mount)) ?? null

  const usedMounts = new Set(parts.map((p) => p.mount.trim()))
  const suggestedMount = MOUNT_SUGGESTIONS.find((m) => !usedMounts.has(m)) ?? ''
  const createMax = Math.max(1, Math.floor(Math.min(free, 8)))
  const createInitial: PartitionDraft = {
    mount: suggestedMount,
    sizeGB: createMax,
    fstype: suggestedMount === 'swap' ? 'swap' : suggestedMount === '/boot/efi' ? 'fat32' : 'ext4',
  }
  const editInitial: PartitionDraft | null = dialog?.mode === 'edit'
    ? { mount: dialog.part.mount, sizeGB: dialog.part.sizeGB, fstype: dialog.part.fstype }
    : null
  const usedByOthers = dialog?.mode === 'edit' ? used - dialog.part.sizeGB : used
  const freeForDialog = capacity - usedByOthers
  const dialogIndex =
    dialog?.mode === 'edit' ? parts.findIndex((p) => p.id === dialog.part.id) + 1 : parts.length + 1

  function handleOk(draft: PartitionDraft) {
    if (dialog?.mode === 'edit') {
      updatePartition(dialog.part.id, { mount: draft.mount, sizeGB: draft.sizeGB, fstype: draft.fstype })
    } else {
      setSelectedId(addPartition(draft))
    }
    setDialog(null)
  }

  function handleRecommended() {
    applyRecommendedLayout()
    setSelectedId(null)
  }

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="disk"
          footer={
            <InstallerFooter
              onBack={back}
              onNext={next}
              nextLabel={t('Next', 'Suivant')}
              issue={issues.errors[0] ?? null}
            />
          }
          wideAside
          aside={
            <KnowledgeRail
              title={t(
                'Manual partitioning — knowledge · in order of importance',
                'Partitionnement manuel — savoir · par ordre d’importance',
              )}
              columns={[
                {
                  title: t('A good Linux system needs', 'Ce dont un bon système Linux a besoin'),
                  children: (
                    <>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                      <p className="text-[11.5px] leading-relaxed text-emerald-800">
                        {t(
                          'Create the partitions in this order. The installer names them /dev/sda1, /dev/sda2, … in the order you add them.',
                          'Créez les partitions dans cet ordre. L’installateur les nomme /dev/sda1, /dev/sda2, … dans l’ordre où vous les ajoutez.',
                        )}
                      </p>
                      <ol className="mt-2 space-y-1.5">
                        {checklist.map((c, i) => {
                          const info = MOUNT_INFO[c.mount]
                          const done = hasMount(c.mount)
                          const isNext = nextToAdd?.mount === c.mount
                          const size = recommended.find((r) => r.mount === c.mount)?.sizeGB
                          return (
                            <li
                              key={c.mount}
                              className={`flex items-start gap-2 rounded border px-2 py-1.5 text-[11.5px] leading-snug ${
                                done
                                  ? 'border-emerald-300 bg-white text-emerald-900'
                                  : isNext
                                    ? 'border-emerald-500 bg-white text-slate-800'
                                    : 'border-emerald-200/70 bg-white/60 text-slate-600'
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  done ? 'bg-emerald-600 text-white' : 'border border-slate-300 text-slate-500'
                                }`}
                                aria-hidden="true"
                              >
                                {done ? '✓' : i + 1}
                              </span>
                              <span className="min-w-0">
                                <span className="font-mono font-semibold">{c.mount}</span>
                                {size !== undefined ? (
                                  <span className="text-slate-500"> · {formatGB(size)} GB</span>
                                ) : null}
                                {isNext ? (
                                  <span className="ml-1 rounded-full bg-emerald-600 px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-wide text-white">
                                    {t('next', 'suivant')}
                                  </span>
                                ) : null}
                                <span className="block font-medium text-slate-800">
                                  {info ? t(info.title, info.titleFr) : null}
                                </span>
                                <span className="block">{info ? t(info.blurb, info.blurbFr) : null}</span>
                              </span>
                            </li>
                          )
                        })}
                      </ol>
                      <button type="button" className={`${applyBtn} mt-2 w-full`} onClick={handleRecommended}>
                        {parts.length === 0
                          ? t('Create the recommended layout', 'Créer la disposition recommandée')
                          : t('Reset to the recommended layout', 'Revenir à la disposition recommandée')}
                      </button>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-800">
                        {t(
                          `Sizes come from your ${formatGB(capacity)} GB disk and ${formatMB(form.vm.ramMB)} RAM. You can change or delete any partition after.`,
                          `Les tailles viennent de votre disque de ${formatGB(capacity)} Go et de vos ${formatMB(form.vm.ramMB)} de RAM. Vous pouvez modifier ou supprimer chaque partition ensuite.`,
                        )}
                      </p>
                    </div>
                    <Callout compact tone="info" title={t('Why the root partition is required', 'Pourquoi la partition racine est obligatoire')}>
                      {t('Every file lives below', 'Chaque fichier se trouve sous')} <code>/</code>,{' '}
                      {t('so Linux cannot start without a partition mounted at', 'donc Linux ne peut pas démarrer sans une partition montée sur')}{' '}
                      <code>/</code>.{' '}
                      {t('Add more partitions only when you need them.', 'Ajoutez d’autres partitions seulement si vous en avez besoin.')}
                    </Callout>
                    </>
                  ),
                },
                {
                  title: t('Mount points and scheme', 'Points de montage et type de table'),
                  children: (
                    <>
                      <Callout compact tone="tip" title={t('Mount point and file system', 'Point de montage et système de fichiers')}>
                        {t(
                          'The mount point says where the partition appears in the file tree. The file system says how files are stored on it. Use',
                          'Le point de montage indique où la partition apparaît dans l’arborescence. Le système de fichiers indique comment les fichiers y sont stockés. Utilisez',
                        )}{' '}
                        <code>ext4</code>{' '}
                        {t('unless you have a reason for another choice.', 'sauf si vous avez une raison de faire un autre choix.')}
                      </Callout>
                      <Callout compact tone="warn" title={t('MBR and GPT limits', 'Limites de MBR et GPT')}>
                        {t(
                          'An MBR disk holds up to 4 primary partitions. GPT works with UEFI, allows up to 128 partitions and disks larger than 2 TB. On GPT systems start with',
                          'Un disque MBR accepte jusqu’à 4 partitions principales. GPT fonctionne avec UEFI, permet jusqu’à 128 partitions et des disques de plus de 2 To. Sur les systèmes GPT, commencez par',
                        )}{' '}
                        <code>/boot/efi</code> (<code>fat32</code>,{' '}
                        {t('about 1 GB', 'environ 1 Go')}).
                      </Callout>
                      <div className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="mb-1.5 text-[12.5px] font-semibold text-slate-900">
                          {t('More mount points (optional)', 'Autres points de montage (facultatif)')}
                        </p>
                        <MountGuide compact mounts={['/var', '/boot', '/tmp']} />
                      </div>
                    </>
                  ),
                },
                {
                  title: t('File systems and swap', 'Systèmes de fichiers et swap'),
                  children: (
                    <>
                      <Callout compact tone="info" title={t('Swap rule of thumb', 'Règle simple pour le swap')}>
                        {t(FSTYPE_INFO.swap.blurb, FSTYPE_INFO.swap.blurbFr)}{' '}
                        {t(
                          'Size: 2× RAM when RAM is 2 GB or less, RAM when RAM is 2–8 GB, 4 GB on larger machines.',
                          'Taille : 2× la RAM quand la RAM fait 2 Go ou moins, la RAM quand elle fait 2 à 8 Go, 4 Go sur les machines plus grandes.',
                        )}
                      </Callout>
                      <div className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="mb-1.5 text-[12.5px] font-semibold text-slate-900">
                          {t('File systems explained', 'Les systèmes de fichiers expliqués')}
                        </p>
                        <FsGuide compact />
                      </div>
                    </>
                  ),
                },
              ]}
            />
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t('Manual partitioning', 'Partitionnement manuel')}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'The disk starts empty. Build your own partition table. Read the guide on the right first, then click a row to select a partition. Use the buttons to add, change or delete, or double-click to edit.',
              'Le disque démarre vide. Construisez votre propre table de partitions. Lisez d’abord le guide à droite, puis cliquez sur une ligne pour sélectionner une partition. Utilisez les boutons pour ajouter, modifier ou supprimer, ou double-cliquez pour modifier.',
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-slate-700">
              <IconHdd className="h-4 w-4 shrink-0" />
              <span className="font-mono text-[11.5px] font-semibold">/dev/sda</span>
              <span className="text-slate-400">·</span>
              <span className="truncate font-mono text-[11.5px]">
                {safeName}.{diskExt(form.vm.diskFormat)}
              </span>
              <span className="text-slate-400">·</span>
              <span>{formatGB(capacity)} GB</span>
            </span>
            <span className="flex items-center gap-2 text-[12px] text-slate-500">
              {t('Partition table:', 'Table de partitions :')}
              <SchemeToggle
                scheme={partition.scheme}
                onChange={(scheme) => updatePartitioning({ scheme })}
                accent={accent}
              />
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-slate-800">
              {t('Partitions on /dev/sda', 'Partitions sur /dev/sda')}{' '}
              <span className="font-normal text-slate-500">({parts.length})</span>
            </p>
            <div className="flex flex-wrap gap-1.5" data-guide="partition-actions">
              <button
                type="button"
                className={smallBtn}
                onClick={() => setDialog({ mode: 'create' })}
                disabled={free < 0.5}
                title={
                  free < 0.5
                    ? t('No free space left on the virtual disk.', 'Plus d’espace libre sur le disque virtuel.')
                    : t('Create a new partition', 'Créer une nouvelle partition')
                }
              >
                + {t('Add partition…', 'Ajouter une partition…')}
              </button>
              <button
                type="button"
                className={smallBtn}
                onClick={() => selected && setDialog({ mode: 'edit', part: selected })}
                disabled={!selected}
                title={
                  selected
                    ? t('Change the selected partition', 'Modifier la partition sélectionnée')
                    : t('Select a partition first', 'Sélectionnez d’abord une partition')
                }
              >
                {t('Change…', 'Modifier…')}
              </button>
              <button
                type="button"
                className={smallBtn}
                onClick={() => {
                  if (!selected) return
                  removePartition(selected.id)
                  setSelectedId(null)
                }}
                disabled={!selected}
                title={
                  selected
                    ? t('Delete the selected partition', 'Supprimer la partition sélectionnée')
                    : t('Select a partition first', 'Sélectionnez d’abord une partition')
                }
              >
                {t('Delete', 'Supprimer')}
              </button>
            </div>
          </div>

          {parts.length === 0 ? (
            <div className="mt-2 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-[12.5px] leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-900">{t('The disk is empty', 'Le disque est vide')}</p>
              <p className="mt-1">
                {t(
                  'There is no partition table yet. Add partitions one by one with',
                  'Il n’y a pas encore de table de partitions. Ajoutez les partitions une par une avec',
                )}{' '}
                <strong>+ {t('Add partition…', 'Ajouter une partition…')}</strong>{' '}
                {t('following the guide on the right, or start from the recommended layout and change it after.', 'en suivant le guide à droite, ou partez de la disposition recommandée et modifiez-la ensuite.')}
              </p>
              <button type="button" className={`${applyBtn} mt-2.5`} onClick={handleRecommended}>
                {t(
                  `Create the recommended layout (${recommended.length} partitions)`,
                  `Créer la disposition recommandée (${recommended.length} partitions)`,
                )}
              </button>
            </div>
          ) : (
            <>
              <div className="mt-2 overflow-x-auto rounded-lg border border-slate-300 bg-white">
                <table className="w-full min-w-[460px] text-left text-[12.5px]">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t('Device', 'Périphérique')}</th>
                      <th className="px-3 py-2 font-semibold">{t('Mount point', 'Point de montage')}</th>
                      <th className="px-3 py-2 text-right font-semibold">{t('Size', 'Taille')}</th>
                      <th className="px-3 py-2 font-semibold">{t('File system', 'Système de fichiers')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parts.map((p, i) => {
                      const sel = p.id === selectedId
                      return (
                        <tr
                          key={p.id}
                          onClick={() => setSelectedId(p.id)}
                          onDoubleClick={() => setDialog({ mode: 'edit', part: p })}
                          aria-selected={sel}
                          className={`cursor-pointer border-t border-slate-100 ${
                            sel ? 'bg-[#dbeafe]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-3 py-2 font-mono text-[11.5px] text-slate-500">/dev/sda{i + 1}</td>
                          <td className="px-3 py-2 font-mono text-[11.5px] font-semibold text-slate-900">
                            {p.mount || <span className="font-sans font-normal text-amber-700">{t('not set', 'non défini')}</span>}
                          </td>
                          <td className="px-3 py-2 text-right text-slate-700">{formatGB(p.sizeGB)} GB</td>
                          <td className="px-3 py-2 font-mono text-[11.5px] text-slate-600">{p.fstype}</td>
                        </tr>
                      )
                    })}
                    {free > 0.001 ? (
                      <tr className="border-t border-slate-100 bg-slate-50/70 text-slate-500">
                        <td className="px-3 py-2 font-mono text-[11.5px]">{t('free space', 'espace libre')}</td>
                        <td className="px-3 py-2">—</td>
                        <td className="px-3 py-2 text-right">{formatGB(free)} GB</td>
                        <td className="px-3 py-2">—</td>
                      </tr>
                    ) : null}
                    {free < -0.001 ? (
                      <tr className="border-t border-slate-100 bg-rose-50 text-rose-700">
                        <td className="px-3 py-2 font-mono text-[11.5px]">{t('over by', 'dépassement')}</td>
                        <td className="px-3 py-2">—</td>
                        <td className="px-3 py-2 text-right">{formatGB(-free)} GB</td>
                        <td className="px-3 py-2">—</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>

              <div className="mt-3">
                <CapacityBar parts={parts} capacity={capacity} />
              </div>

              {issues.errors.length > 0 ? (
                <ul className="mt-3 space-y-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700">
                  {issues.errors.map((e) => (
                    <li key={e}>• {e}</li>
                  ))}
                </ul>
              ) : null}
              {issues.warnings.length > 0 ? (
                <ul className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-800">
                  {issues.warnings.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </InstallerScreen>
      </VmSession>

      {dialog ? (
        <PartitionDialog
          key={dialog.mode === 'edit' ? dialog.part.id : 'new'}
          mode={dialog.mode}
          initial={dialog.mode === 'edit' && editInitial ? editInitial : createInitial}
          deviceIndex={dialog.mode === 'edit' ? Math.max(1, dialogIndex) : dialogIndex}
          freeGB={freeForDialog}
          onCancel={() => setDialog(null)}
          onOk={handleOk}
        />
      ) : null}

      {dialog ? null : (
        <Guide
          step={guideStep('partitionManual', lang)}
          target="partition-actions"
          title={t('Build your partition layout', 'Construisez votre disposition de partitions')}
          text={t(
            'The disk is empty. Read the guide on the right, then use Add, Change and Delete to build the layout. The root partition / is required. Next shows the final warning before anything is written.',
            'Le disque est vide. Lisez le guide à droite, puis utilisez Ajouter, Modifier et Supprimer pour construire la disposition. La partition racine / est obligatoire. Suivant affiche le dernier avertissement avant toute écriture.',
          )}
        />
      )}
    </>
  )
}
