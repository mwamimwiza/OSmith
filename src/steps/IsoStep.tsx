import { useState } from 'react'
import { Callout } from '../components/ui'
import { diskCapacityGB, diskExt, formatGB } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { vBtn, vInput, vPrimary } from '../vbox/controls'
import { DialogOverlay, GroupBox } from '../vbox/controls'
import { FileDialog } from '../vbox/FileDialog'
import { Guide } from '../vbox/Guide'
import { IconChevronDown, IconDisc, IconHdd } from '../vbox/icons'
import { ManagerWindow } from '../vbox/ManagerWindow'
import { SettingsDialog } from '../vbox/SettingsDialog'

export function IsoStep() {
  const form = useStore((s) => s.form)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const [fileDialogOpen, setFileDialogOpen] = useState(false)

  const vm = form.vm
  const capacity = diskCapacityGB(form)
  const isoPath = vm.isoPath
  const isoName = isoPath.split('/').pop() ?? ''
  const attached = isoPath.trim() !== ''
  const safeName = (vm.name.trim() || 'your-vm').replace(/[^A-Za-z0-9._ -]/g, '_')
  const vmName = vm.name.trim() || 'Linux VM'

  return (
    <>
      <ManagerWindow hasVm dimmed />
      <DialogOverlay>
        <SettingsDialog
          vmName={vmName}
          active="storage"
          footer={
            <>
              <span className="text-[12px] text-slate-500">
                {attached
                  ? t("The ISO image is attached to the virtual DVD drive.", "L'image ISO est attachée au lecteur DVD virtuel.")
                  : t('Attach an ISO image before you start the VM.', 'Attachez une image ISO avant de démarrer la VM.')}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className={vBtn} onClick={back}>
                  {t('Cancel', 'Annuler')}
                </button>
                <button
                  type="button"
                  data-guide="settings-ok"
                  className={vPrimary}
                  onClick={next}
                  disabled={!attached}
                  title={attached ? undefined : t('Choose an ISO file first.', "Choisissez d'abord un fichier ISO.")}
                >
                  OK
                </button>
              </div>
            </>
          }
        >
          <div className="grid gap-3 lg:grid-cols-2">
            <GroupBox title={t('Storage Tree', 'Arborescence de stockage')}>
              <ul className="space-y-1 pt-1 text-[13px]">
                <li>
                  <div className="flex items-center gap-1.5 py-0.5 font-medium text-slate-800">
                    <IconChevronDown className="h-3 w-3 text-slate-500" /> {t('Controller: IDE', 'Contrôleur : IDE')}
                  </div>
                  <button
                    type="button"
                    data-guide="optical-drive"
                    onClick={() => setFileDialogOpen(true)}
                    title={
                      attached
                        ? isoName
                        : t('Empty optical drive. Click to choose a disk file.', 'Lecteur optique vide. Cliquez pour choisir un fichier disque.')
                    }
                    className={`ml-5 flex w-[calc(100%-1.25rem)] items-center gap-2 rounded-[3px] px-2 py-1 text-left text-[12.5px] transition ${
                      attached
                        ? 'text-slate-700 hover:bg-sky-50'
                        : 'bg-[#cfe6fa] text-slate-900 ring-1 ring-sky-400'
                    }`}
                  >
                    <IconDisc className="h-4 w-4 shrink-0" />
                    <span className="truncate">{attached ? isoName : t('Empty', 'Vide')}</span>
                  </button>
                </li>
                <li>
                  <div className="flex items-center gap-1.5 py-0.5 font-medium text-slate-800">
                    <IconChevronDown className="h-3 w-3 text-slate-500" /> {t('Controller: SATA', 'Contrôleur : SATA')}
                  </div>
                  <div className="ml-5 flex items-center gap-2 px-2 py-1 text-[12.5px] text-slate-700">
                    <IconHdd className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {safeName}.{diskExt(vm.diskFormat)} ({formatGB(capacity)} GB)
                    </span>
                  </div>
                </li>
              </ul>
              <p className="mt-3 text-[11.5px] leading-relaxed text-slate-500">
                {t(
                  'Click the optical drive to select it. Use the button on the right to choose a disk image.',
                  'Cliquez sur le lecteur optique pour le sélectionner. Utilisez le bouton de droite pour choisir une image disque.',
                )}
              </p>
            </GroupBox>

            <GroupBox title={t('Attributes', 'Attributs')}>
              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="optical-drive-select" className="mb-1 block text-[12.5px] text-slate-600">
                    {t('Optical Drive:', 'Lecteur optique :')}
                  </label>
                  <select id="optical-drive-select" className={vInput} disabled value="IDE Secondary Device 0" onChange={() => {}}>
                    <option value="IDE Secondary Device 0">IDE Secondary Device 0</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-[12.5px] text-slate-600">
                  <input type="checkbox" className="accent-sky-600" checked={attached} disabled onChange={() => {}} />
                  Live CD/DVD
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" data-guide="choose-file" className={vBtn} onClick={() => setFileDialogOpen(true)}>
                    {t('Choose a disk file...', 'Choisir un fichier disque...')}
                  </button>
                  {attached ? (
                    <button type="button" className={vBtn} onClick={() => updateVm({ isoPath: '' })}>
                      {t('Remove Disk from Virtual Drive', 'Retirer le disque du lecteur virtuel')}
                    </button>
                  ) : null}
                </div>
                {attached ? (
                  <div className="rounded-[4px] border border-slate-300 bg-white p-2.5 text-[12px] text-slate-600">
                    <p className="break-words font-medium text-slate-800">
                      {t('Attached:', 'Attaché :')} {isoName}
                    </p>
                    <p className="mt-1 break-all font-mono text-[11px] text-slate-500">{isoPath}</p>
                  </div>
                ) : (
                  <p className="text-[12px] text-slate-500">
                    {t('No disk attached. The virtual DVD drive is empty.', 'Aucun disque attaché. Le lecteur DVD virtuel est vide.')}
                  </p>
                )}
              </div>
            </GroupBox>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title={t('The ISO file is on the host', "Le fichier ISO est sur l'hôte")}>
              {t(
                'The installer inside the VM cannot see this file. Only VirtualBox reads it and puts it into the virtual DVD drive. If a VM says “FATAL: Could not read from the boot medium”, this file is usually missing or wrong.',
                "L'installateur dans la VM ne voit pas ce fichier. Seul VirtualBox le lit et le place dans le lecteur DVD virtuel. Si une VM affiche « FATAL: Could not read from the boot medium », ce fichier est généralement absent ou incorrect.",
              )}
            </Callout>
            <Callout tone="tip" title={t('Check the download', 'Vérifiez le téléchargement')}>
              {t('Run', 'Exécutez')} <code>sha256sum ubuntu.iso</code> (Linux) {t('or', 'ou')}{' '}
              <code>certutil -hashfile ubuntu.iso SHA256</code> (Windows){' '}
              {t(
                'and compare the result with the checksum on the download page. Choose the 64-bit image.',
                'et comparez le résultat avec la somme de contrôle de la page de téléchargement. Choisissez l’image 64 bits.',
              )}
            </Callout>
            <Callout tone="tip" title={t('After the installation', "Après l'installation")} className="sm:col-span-2">
              {t(
                'Remove the ISO from the virtual DVD drive, or let the installer eject it, so the new system starts from its disk and not from the installer again.',
                "Retirez l'ISO du lecteur DVD virtuel, ou laissez l'installateur l'éjecter, pour que le nouveau système démarre depuis son disque et non plus depuis l'installateur.",
              )}
            </Callout>
          </div>
        </SettingsDialog>
      </DialogOverlay>

      {fileDialogOpen ? (
        <FileDialog
          onCancel={() => setFileDialogOpen(false)}
          onPick={(path) => {
            updateVm({ isoPath: path })
            setFileDialogOpen(false)
          }}
        />
      ) : null}

      {fileDialogOpen ? (
        <Guide
          key="guide-dialog"
          step={guideStep('iso', lang)}
          target="file-list"
          title={t('Pick the ISO image', "Choisissez l'image ISO")}
          text={t(
            'This is a file browser that looks like the real one. Click an .iso file, then click Open, or double-click the file.',
            "C'est un navigateur de fichiers qui ressemble au vrai. Cliquez sur un fichier .iso, puis sur Ouvrir, ou double-cliquez sur le fichier.",
          )}
        />
      ) : attached ? (
        <Guide
          key="guide-ok"
          step={guideStep('iso', lang)}
          target="settings-ok"
          title={t('The ISO is attached', "L'ISO est attachée")}
          text={t(
            'The file now sits in the virtual DVD drive. Click OK to close the Settings window.',
            'Le fichier est maintenant dans le lecteur DVD virtuel. Cliquez sur OK pour fermer la fenêtre Réglages.',
          )}
        />
      ) : (
        <Guide
          key="guide-choose"
          step={guideStep('iso', lang)}
          target="choose-file"
          title={t('Attach the installer ISO', "Attachez l'ISO de l'installateur")}
          text={t(
            'Select the optical drive in the Storage Tree, then click Choose a disk file... to browse your computer for the ISO image.',
            "Sélectionnez le lecteur optique dans l'arborescence de stockage, puis cliquez sur Choisir un fichier disque... pour parcourir votre ordinateur à la recherche de l'image ISO.",
          )}
        />
      )}
    </>
  )
}
