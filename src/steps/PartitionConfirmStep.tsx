import { Callout } from '../components/ui'
import { FsGuide, KnowledgeRail, PartitionTable } from '../installer/diskUi'
import { osTypeById } from '../data/catalog'
import { diskCapacityGB, diskExt, effectivePartitions, formatGB, partitionTotalGB } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { partitionIssues } from '../validation'
import { Guide } from '../vbox/Guide'
import { InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function PartitionConfirmStep() {
  const { t, lang } = useT()
  const form = useStore((s) => s.form)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)

  const os = osTypeById(form.vm.ostype)
  const osShort = os.label.split(' (')[0]
  const capacity = diskCapacityGB(form)
  const parts = effectivePartitions(form)
  const issues = partitionIssues(form, lang)
  const manual = form.partitioning.mode === 'manual'
  const safeName = (form.vm.name.trim() || 'linux-vm').replace(/[^A-Za-z0-9._ -]/g, '_')
  const ext = diskExt(form.vm.diskFormat)
  const free = capacity - partitionTotalGB(parts)

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="disk"
          footer={
            <InstallerFooter
              onBack={back}
              onNext={next}
              nextLabel={t('Continue', 'Continuer')}
              nextGuide="partition-continue"
              issue={issues.errors[0] ?? null}
            />
          }
          wideAside
          aside={
            <KnowledgeRail
              title={t(
                'Disk changes — knowledge · in order of importance',
                'Modifications du disque — savoir · par ordre d’importance',
              )}
              columns={[
                {
                  title: t('Before you continue', 'Avant de continuer'),
                  children: (
                    <>
                      <Callout compact tone="info" title={t('What Continue does', 'Ce que fait Continuer')}>
                        {t(
                          'The installer writes the partition table, creates a file system on each partition and mounts them. Then it asks for your user account, shows the summary and starts the installation.',
                          'L’installateur écrit la table de partitions, crée un système de fichiers sur chaque partition et les monte. Ensuite, il demande votre compte utilisateur, affiche le récapitulatif et lance l’installation.',
                        )}
                      </Callout>
                      <Callout compact tone="tip" title={t('Made a mistake?', 'Une erreur ?')}>
                        {t('Click', 'Cliquez sur')} <strong>{t('Back', 'Retour')}</strong>{' '}
                        {t(
                          'to change the partition layout. The disk is still untouched until you press Continue.',
                          'pour changer la disposition des partitions. Le disque reste intact jusqu’à ce que vous appuyiez sur Continuer.',
                        )}
                      </Callout>
                    </>
                  ),
                },
                {
                  title: t('Format or use', 'Formater ou utiliser'),
                  children: (
                    <Callout compact tone="info" title={t('Format or use', 'Formater ou utiliser')}>
                      {t(
                        'A normal partition is formatted: its old data is erased and a new file system is written. A swap partition is prepared as swap space.',
                        'Une partition normale est formatée : ses anciennes données sont effacées et un nouveau système de fichiers est écrit. Une partition swap est préparée comme espace d’échange.',
                      )}{' '}
                      <code>/boot/efi</code> {t('is kept as', 'reste en')} <code>fat32</code>{' '}
                      {t('because the firmware reads the boot loader from it.', 'car le firmware y lit le chargeur de démarrage.')}
                    </Callout>
                  ),
                },
                {
                  title: t('File systems in this layout', 'Systèmes de fichiers de cette disposition'),
                  children: <FsGuide compact />,
                },
              ]}
            />
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t('Write the changes to disks?', 'Écrire les modifications sur les disques ?')}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t(
              'If you continue, the changes below will be written to the virtual disk. Otherwise you can go back and change the layout. Nothing has been written yet.',
              'Si vous continuez, les modifications ci-dessous seront écrites sur le disque virtuel. Sinon, vous pouvez revenir en arrière et changer la disposition. Rien n’a encore été écrit.',
            )}
          </p>

          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[12.5px] leading-relaxed text-amber-900">
            <p className="font-semibold">
              {manual
                ? t(
                    `The partition table on /dev/sda (${safeName}.${ext}) will be replaced.`,
                    `La table de partitions de /dev/sda (${safeName}.${ext}) va être remplacée.`,
                  )
                : t(
                    `The whole disk /dev/sda (${safeName}.${ext}, ${formatGB(capacity)} GB) will be erased and ${osShort} will be installed on it.`,
                    `Tout le disque /dev/sda (${safeName}.${ext}, ${formatGB(capacity)} Go) va être effacé et ${osShort} y sera installé.`,
                  )}
            </p>
            <p className="mt-1">
              {t(
                'All data on /dev/sda is lost. On a real computer this includes every file on the disk.',
                'Toutes les données de /dev/sda sont perdues. Sur un vrai ordinateur, cela comprend chaque fichier du disque.',
              )}
            </p>
          </div>

          <div className="mt-3">
            <p className="mb-1.5 text-[12.5px] font-medium text-slate-700">
              {t(
                'The following partitions will be formatted or used:',
                'Les partitions suivantes vont être formatées ou utilisées :',
              )}
            </p>
            <PartitionTable parts={parts} showAction />
            {manual && free > 0.001 ? (
              <p className="mt-1.5 text-[12px] text-slate-500">
                {t(
                  `${formatGB(free)} GB of the disk stays unallocated. You can use it later for another partition or leave it empty.`,
                  `${formatGB(free)} Go du disque restent non alloués. Vous pouvez les utiliser plus tard pour une autre partition ou les laisser vides.`,
                )}
              </p>
            ) : null}
          </div>
        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('partitionConfirm', lang)}
        target="partition-continue"
        title={t('Confirm the disk changes', 'Confirmez les modifications du disque')}
        text={t(
          'This is the last warning before the disk is formatted. Press Continue to accept, or Back to change the layout.',
          'C’est le dernier avertissement avant le formatage du disque. Appuyez sur Continuer pour accepter, ou sur Retour pour changer la disposition.',
        )}
      />
    </>
  )
}
