import { Callout } from '../components/ui'
import { CapacityBar, FsGuide, KnowledgeRail, MountGuide, PartitionTable, SchemeToggle } from '../installer/diskUi'
import { osTypeById } from '../data/catalog'
import { diskCapacityGB, diskExt, effectivePartitions, formatGB } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { partitionIssues } from '../validation'
import { Guide } from '../vbox/Guide'
import { IconHdd } from '../vbox/icons'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function PartitionGuidedStep() {
  const { t, lang } = useT()
  const form = useStore((s) => s.form)
  const partition = form.partitioning
  const updatePartitioning = useStore((s) => s.updatePartitioning)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)

  const os = osTypeById(form.vm.ostype)
  const osShort = os.label.split(' (')[0]
  const accent = accentFor(form.vm.ostype)
  const capacity = diskCapacityGB(form)
  const issues = partitionIssues(form, lang)
  const parts = effectivePartitions(form)
  const safeName = (form.vm.name.trim() || 'linux-vm').replace(/[^A-Za-z0-9._ -]/g, '_')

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
                'Automatic layout — knowledge · in order of importance',
                'Disposition automatique — savoir · par ordre d’importance',
              )}
              columns={[
                {
                  title: t('MBR or GPT?', 'MBR ou GPT ?'),
                  children: (
                    <>
                      <Callout compact tone="info" title={t('Partition table scheme', 'Type de table de partitions')}>
                        {t(
                          'GPT is for modern UEFI systems: it allows up to 128 partitions and disks larger than 2 TB. MBR is the old style for legacy BIOS: at most 4 primary partitions and disks up to 2 TB.',
                          'GPT est fait pour les systèmes UEFI modernes : il permet jusqu’à 128 partitions et des disques de plus de 2 To. MBR est l’ancien style du BIOS hérité : au plus 4 partitions principales et des disques jusqu’à 2 To.',
                        )}
                      </Callout>
                      <Callout compact tone="tip" title={t('Guided is safe for a new system', 'Le guidé est sûr pour un nouveau système')}>
                        {t(
                          'The installer picks a size for each partition from your disk size and RAM. You can still choose a different layout with Back → Manual installation.',
                          'L’installateur choisit une taille pour chaque partition selon la taille du disque et la RAM. Vous pouvez quand même choisir une autre disposition avec Retour → Installation manuelle.',
                        )}
                      </Callout>
                    </>
                  ),
                },
                {
                  title: t('Mount points explained', 'Les points de montage expliqués'),
                  children: (
                    <MountGuide
                      compact
                      mounts={
                        partition.scheme === 'GPT'
                          ? ['/', '/home', 'swap', '/boot/efi']
                          : ['/', '/home', 'swap']
                      }
                    />
                  ),
                },
                {
                  title: t('File systems explained', 'Les systèmes de fichiers expliqués'),
                  children: <FsGuide compact />,
                },
              ]}
            />
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t(`Erase disk and install ${osShort}`, `Effacer le disque et installer ${osShort}`)}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'The installer will use the whole virtual disk. This screen shows the layout it will create. Nothing is written yet: the next screen asks you to confirm.',
              'L’installateur va utiliser tout le disque virtuel. Cet écran montre la disposition qu’il va créer. Rien n’est encore écrit : l’écran suivant vous demande de confirmer.',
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

          <div className="mt-3">
            <CapacityBar parts={parts} capacity={capacity} />
          </div>
          <div className="mt-3" data-guide="guided-layout">
            <PartitionTable parts={parts} />
          </div>

          {issues.warnings.length > 0 ? (
            <ul className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-800">
              {issues.warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          ) : null}
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('partitionGuided', lang)}
        target="scheme-toggle"
        title={t('Check the automatic layout', 'Vérifiez la disposition automatique')}
        text={t(
          'GPT is for modern UEFI systems and MBR for legacy BIOS. Look at the partitions below, change the scheme if you need to, then click Next. The next screen asks for confirmation.',
          'GPT est fait pour les systèmes UEFI modernes et MBR pour le BIOS hérité. Regardez les partitions ci-dessous, changez le type si besoin, puis cliquez sur Suivant. L’écran suivant demande confirmation.',
        )}
      />
    </>
  )
}
