import { Callout } from '../components/ui'
import { osTypeById } from '../data/catalog'
import { diskCapacityGB, diskExt, formatGB } from '../export/plan'
import { KnowledgeRail } from '../installer/diskUi'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import type { PartitionMode } from '../types'
import { Guide } from '../vbox/Guide'
import { accentFor, InstallerFooter, InstallerScreen, VmSession } from '../vbox/Session'

export function PartitionModeStep() {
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
  const safeName = (form.vm.name.trim() || 'linux-vm').replace(/[^A-Za-z0-9._ -]/g, '_')
  const diskName = `${safeName}.${diskExt(form.vm.diskFormat)}`

  const modes: { id: PartitionMode; label: string; desc: string }[] = [
    {
      id: 'guided',
      label: t(`Erase disk and install ${osShort}`, `Effacer le disque et installer ${osShort}`),
      desc: t(
        'The installer uses the whole virtual disk and creates the partitions for you. The normal choice for a new system.',
        'L’installateur utilise tout le disque virtuel et crée les partitions pour vous. Le choix normal pour un nouveau système.',
      ),
    },
    {
      id: 'manual',
      label: t('Manual installation', 'Installation manuelle'),
      desc: t(
        'The disk starts empty. You create each partition yourself: size, file system and mount point. A guide shows the layout a good Linux system needs.',
        'Le disque démarre vide. Vous créez chaque partition vous-même : taille, système de fichiers et point de montage. Un guide montre la disposition dont un bon système Linux a besoin.',
      ),
    },
  ]

  return (
    <>
      <VmSession>
        <InstallerScreen
          active="disk"
          footer={<InstallerFooter onBack={back} onNext={next} nextLabel={t('Next', 'Suivant')} />}
          wideAside
          aside={
            <KnowledgeRail
              title={t(
                'Installation type — knowledge · in order of importance',
                "Type d'installation — savoir · par ordre d'importance",
              )}
              columns={[
                {
                  title: t('Which one should I choose?', 'Lequel choisir ?'),
                  children: (
                    <Callout compact tone="info" title={t('Which one should I choose?', 'Lequel choisir ?')}>
                      {t('Choose', 'Choisissez')} <strong>{t('Erase disk', 'Effacer le disque')}</strong>{' '}
                      {t('for a new lab machine. Choose', 'pour une nouvelle machine de lab. Choisissez')}{' '}
                      <strong>{t('Manual', 'Manuel')}</strong>{' '}
                      {t(
                        'when you need your own layout, for example a separate',
                        'quand vous avez besoin de votre propre disposition, par exemple une partition',
                      )}{' '}
                      <code>/home</code> {t('or', 'ou')} <code>/var</code>,{' '}
                      {t('or a smaller root partition.', 'ou une partition racine plus petite.')}
                    </Callout>
                  ),
                },
                {
                  title: t('The whole disk is erased', 'Tout le disque est effacé'),
                  children: (
                    <Callout compact tone="warn" title={t('The whole disk is erased', 'Tout le disque est effacé')}>
                      {t(
                        'The virtual disk is empty now, so nothing is lost. On a real computer this step deletes all data on the chosen disk. Check the disk name before you continue.',
                        'Le disque virtuel est vide, donc rien n’est perdu. Sur un vrai ordinateur, cette étape supprime toutes les données du disque choisi. Vérifiez le nom du disque avant de continuer.',
                      )}
                    </Callout>
                  ),
                },
                {
                  title: t('What happens next', 'Ce qui se passe ensuite'),
                  children: (
                    <p className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] leading-relaxed text-slate-600">
                      {partition.mode === 'guided' ? (
                        <>
                          {t(
                            'Next, the installer shows the partitions it will create. You do not type anything. Just check the layout and confirm it.',
                            'Ensuite, l’installateur montre les partitions qu’il va créer. Vous ne tapez rien. Vérifiez la disposition et confirmez-la.',
                          )}
                        </>
                      ) : (
                        <>
                          {t('Next, you get the empty partition table of', 'Ensuite, vous obtenez la table de partitions vide de')}{' '}
                          <span className="font-mono text-[11.5px]">/dev/sda</span>.{' '}
                          {t(
                            'A guide on the right shows which partitions to create, and you add, change and delete them.',
                            'Un guide à droite montre quelles partitions créer. Vous les ajoutez, les modifiez et les supprimez.',
                          )}
                        </>
                      )}
                    </p>
                  ),
                },
              ]}
            />
          }
        >
          <h2 className="text-[20px] font-bold leading-tight text-slate-900">
            {t(`How do you want to install ${osShort}?`, `Comment voulez-vous installer ${osShort} ?`)}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            {t('The virtual disk', 'Le disque virtuel')}{' '}
            <span className="font-mono text-[12px]">{diskName}</span> {t('has', 'a')} {formatGB(capacity)} GB{' '}
            {t('of free space. Choose how the installer uses it.', 'd’espace libre. Choisissez comment l’installateur l’utilise.')}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-700">
            <span className="font-mono text-[11.5px] font-semibold">/dev/sda</span>
            <span className="text-slate-400">·</span>
            <span className="font-mono text-[11.5px]">{diskName}</span>
            <span className="text-slate-400">·</span>
            <span>{formatGB(capacity)} GB</span>
            <span className="text-slate-400">·</span>
            <span>{t('SATA port 0', 'Port SATA 0')}</span>
          </div>

          <div
            className="mt-3 grid gap-3 sm:grid-cols-2"
            role="radiogroup"
            aria-label={t('Installation type', "Type d'installation")}
            data-guide="partition-mode"
          >
            {modes.map((m) => {
              const active = partition.mode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updatePartitioning({ mode: m.id })}
                  className={`rounded-lg border-2 bg-white p-4 text-left transition ${
                    active ? 'shadow-sm' : 'border-slate-200 hover:border-slate-300'
                  }`}
                  style={active ? { borderColor: accent } : undefined}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? '' : 'border-slate-300'
                      }`}
                      style={active ? { borderColor: accent } : undefined}
                    >
                      {active ? <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} /> : null}
                    </span>
                    <span className="text-[13.5px] font-semibold text-slate-900">{m.label}</span>
                  </span>
                  <span className="mt-1.5 block pl-6 text-[12px] leading-relaxed text-slate-600">{m.desc}</span>
                </button>
              )
            })}
          </div>

        </InstallerScreen>
      </VmSession>
      <Guide
        step={guideStep('partitionMode', lang)}
        target="partition-mode"
        title={t('Choose the installation type', "Choisissez le type d'installation")}
        text={t(
          'Erase disk is the normal choice: the installer uses the whole virtual disk. Manual installation lets you create each partition yourself.',
          'Effacer le disque est le choix normal : l’installateur utilise tout le disque virtuel. L’installation manuelle vous laisse créer chaque partition vous-même.',
        )}
      />
    </>
  )
}
