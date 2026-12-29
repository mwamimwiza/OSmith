import { Callout } from '../components/ui'
import { OS_TYPES, osTypeById } from '../data/catalog'
import { diskExt } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { vmNameError } from '../validation'
import { DialogOverlay, vBtn, vInput, vPrimary } from '../vbox/controls'
import { CreateVmDialog } from '../vbox/CreateVmDialog'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'

export function VmStep() {
  const vm = useStore((s) => s.form.vm)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const issue = vmNameError(vm.name, lang)
  const os = osTypeById(vm.ostype)
  const safeName = (vm.name.trim() || 'your-vm').replace(/[^A-Za-z0-9._ -]/g, '_')
  const diskName = `${safeName}.${diskExt(vm.diskFormat)}`
  const osLabel = t(os.label, os.labelFr)

  return (
    <>
      <ManagerWindow hasVm={false} dimmed />
      <DialogOverlay>
        <CreateVmDialog
          page="name"
          description={
            <>
              <h3 className="text-[13px] font-semibold text-slate-900">{t('Name and Operating System', "Nom et système d'exploitation")}</h3>
              <p className="mt-1.5">
                {t(
                  'Choose a name for the new virtual machine and pick the operating system you will install inside it.',
                  "Choisissez un nom pour la nouvelle machine virtuelle, puis le système d'exploitation que vous allez installer dedans.",
                )}
              </p>
              <div className="mt-3 space-y-2">
                <Callout tone="info" title={t('What the OS type does', "Rôle du type de système d'exploitation")}>
                  {t(
                    'VirtualBox does not read the ISO here. The type and version only set sensible defaults: 64-bit, disk controller, recommended memory. They are stored in the export as ',
                    "VirtualBox ne lit pas le fichier ISO ici. Le type et la version fixent seulement des réglages par défaut : 64 bits, contrôleur de disque, mémoire recommandée. Ils sont enregistrés dans l'export sous la forme ",
                  )}
                  <code>--ostype {os.id}</code>.
                </Callout>
                <Callout tone="tip" title={t('Distribution not in the list?', 'Distribution absente de la liste ?')}>
                  {t('Choose ', 'Choisissez ')}
                  <strong>{t('Other Linux (64-bit)', 'Autre Linux (64 bits)')}</strong>
                  {t(
                    '. The name also becomes the folder and the disk file name on the host: ',
                    ". Le nom sert aussi de dossier et de nom de fichier de disque sur l'hôte : ",
                  )}
                  <code>{diskName}</code>.
                </Callout>
              </div>
            </>
          }
          footer={
            <>
              <span className="hidden text-[12px] text-slate-500 sm:block">
                {t('Next: choose the hardware for this machine.', 'Suivant : choisissez le matériel de cette machine.')}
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
                  {t('Next', 'Suivant')} →
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="vm-name" className="mb-1 block text-[13px] text-slate-700">
                  {t('Name:', 'Nom :')}
                </label>
                <input
                  id="vm-name"
                  data-guide="vm-name"
                  className={vInput}
                  value={vm.name}
                  onChange={(e) => updateVm({ name: e.target.value })}
                  maxLength={40}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div>
                <label htmlFor="vm-folder" className="mb-1 block text-[13px] text-slate-700">
                  {t('Folder:', 'Dossier :')}
                </label>
                <input
                  id="vm-folder"
                  className={`${vInput} font-mono text-[12px]`}
                  readOnly
                  tabIndex={-1}
                  value={`/home/student/VirtualBox VMs/${safeName}`}
                />
              </div>
            </div>

            {issue ? (
              <p className="text-[12px] text-rose-600" role="alert">
                {issue}
              </p>
            ) : (
              <p className="text-[12px] text-slate-500">
                {t('VirtualBox creates this folder on the host and puts the disk file ', "VirtualBox crée ce dossier sur l'hôte et y place le fichier de disque ")}
                <span className="font-mono text-[11px]">{diskName}</span>
                {t(' inside it.', '.')}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="vm-type" className="mb-1 block text-[13px] text-slate-700">
                  {t('Type:', 'Type :')}
                </label>
                <select id="vm-type" className={vInput} disabled value="Linux" onChange={() => {}}>
                  <option value="Linux">Linux</option>
                </select>
              </div>
              <div>
                <label htmlFor="vm-version" className="mb-1 block text-[13px] text-slate-700">
                  {t('Version:', 'Version :')}
                </label>
                <select
                  id="vm-version"
                  data-guide="vm-version"
                  className={vInput}
                  value={os.id}
                  onChange={(e) => updateVm({ ostype: e.target.value })}
                >
                  {OS_TYPES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {t(o.label, o.labelFr)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="rounded-[4px] border border-slate-300 bg-white p-2.5 text-[12px] leading-relaxed text-slate-600">
              <span className="font-medium text-slate-800">{osLabel} :</span> {t(os.blurb, os.blurbFr)}{' '}
              <span className="whitespace-nowrap font-mono text-[11px] text-slate-400">ostype: {os.id}</span>
            </p>
          </div>
        </CreateVmDialog>
      </DialogOverlay>
      <Guide
        step={guideStep('vm', lang)}
        target="vm-name"
        title={t('Name your virtual machine', 'Donnez un nom à votre machine virtuelle')}
        text={t(
          'Type a name, for example ubuntu-lab. Then check the Version: it sets the 64-bit defaults for your Linux distribution.',
          'Tapez un nom, par exemple ubuntu-lab. Vérifiez ensuite la Version : elle fixe les réglages 64 bits pour votre distribution Linux.',
        )}
      />
    </>
  )
}
