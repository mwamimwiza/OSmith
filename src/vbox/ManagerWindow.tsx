import { desktopById, nicModeById, osTypeById } from '../data/catalog'
import { diskCapacityGB, diskExt, formatGB } from '../export/plan'
import { useT } from '../i18n'
import { useStore } from '../store'
import {
  IconAdd,
  IconGear,
  IconHdd,
  IconNew,
  IconStart,
  Tux,
  VBoxLogo,
} from './icons'
import { WindowFrame } from './WindowFrame'

export function ManagerWindow({ hasVm, dimmed = false }: { hasVm: boolean; dimmed?: boolean }) {
  const form = useStore((s) => s.form)
  const next = useStore((s) => s.next)
  const { t } = useT()
  const vm = form.vm
  const os = osTypeById(vm.ostype)
  const capacity = diskCapacityGB(form)
  const nic = nicModeById(vm.nicMode)
  const desktop = desktopById(form.packages.desktop)
  const isoName = vm.isoPath.split('/').pop() ?? ''
  const safeName = (vm.name.trim() || 'your-vm').replace(/[^A-Za-z0-9._ -]/g, '_')

  return (
    <div className={`mx-auto w-full max-w-5xl transition duration-200 ${dimmed ? 'pointer-events-none select-none opacity-60 saturate-50' : ''}`}>
      <WindowFrame title="Oracle VirtualBox Manager" icon={<VBoxLogo className="h-4 w-4" />}>
        <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-2 py-1 text-[12.5px] text-slate-700">
          {[t('File', 'Fichier'), t('Machine', 'Machine'), t('Help', 'Aide')].map((m) => (
            <span key={m} className="cursor-default rounded px-1.5 py-0.5 hover:bg-slate-100">
              {m}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 border-b border-slate-300 bg-[#f3f4f6] px-2 py-1.5">
          <span className="hidden cursor-default items-center gap-1 rounded px-2 py-1 text-[12.5px] text-slate-600 hover:bg-slate-200/60 sm:flex">
            {t('Tools', 'Outils')}
            <span className="text-[9px] text-slate-400" aria-hidden="true">
              ▾
            </span>
          </span>
          <span className="mx-1 hidden h-5 w-px bg-slate-300 sm:block" aria-hidden="true" />
          <button
            type="button"
            data-guide="new"
            onClick={next}
            title={t('Create a new virtual machine', 'Créer une nouvelle machine virtuelle')}
            className="flex items-center gap-1.5 rounded-[4px] px-2 py-1 text-[13px] text-slate-800 transition hover:bg-sky-100/80 active:bg-sky-200/70"
          >
            <IconNew className="h-5 w-5" /> {t('New', 'Nouvelle')}
          </button>
          <button
            type="button"
            disabled
            title={t('Add an existing machine (not needed in this lab)', 'Ajouter une machine existante (inutile dans ce lab)')}
            className="flex cursor-default items-center gap-1.5 rounded-[4px] px-2 py-1 text-[13px] text-slate-600"
          >
            <IconAdd className="h-5 w-5" /> {t('Add', 'Ajouter')}
          </button>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              disabled
              title={hasVm ? t('Open the machine settings', 'Ouvrir la configuration de la machine') : t('Create a machine first', "Créez d'abord une machine")}
              className={`flex cursor-default items-center gap-1.5 rounded-[4px] px-2 py-1 text-[13px] ${
                hasVm ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              <IconGear className="h-[18px] w-[18px]" /> {t('Settings', 'Configuration')}
            </button>
            <button
              type="button"
              disabled
              title={hasVm ? t('Start the machine', 'Démarrer la machine') : t('Create a machine first', "Créez d'abord une machine")}
              className={`flex cursor-default items-center gap-1.5 rounded-[4px] px-2 py-1 text-[13px] ${
                hasVm ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              <IconStart className="h-[18px] w-[18px]" /> {t('Start', 'Démarrer')}
            </button>
          </div>
        </div>

        <div className="flex min-h-[440px] bg-white">
          <div className="w-56 shrink-0 border-r border-slate-200 bg-white sm:w-64">
            <div className="border-b border-slate-200 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {t('Machine list', 'Liste des machines')}
            </div>
            {hasVm ? (
              <div className="p-1.5">
                <div className="flex items-start gap-2.5 rounded-[4px] border border-sky-300 bg-[#cfe6fa] px-2.5 py-2">
                  <Tux className="mt-0.5 h-7 w-7 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-slate-900">{vm.name.trim() || t('Linux VM', 'Machine Linux')}</p>
                    <p className="text-[11.5px] text-slate-600">{t('Powered Off', 'Éteinte')}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="px-3 py-3 text-[12px] text-slate-400">{t('No virtual machines', 'Aucune machine virtuelle')}</p>
            )}
          </div>

          <div className="min-w-0 flex-1 bg-[#f7f8fa] p-4 sm:p-6">
            {hasVm ? (
              <div>
                <div className="flex items-center gap-3">
                  <Tux className="h-10 w-10 shrink-0" />
                  <div className="min-w-0">
                    <h1 className="truncate text-[17px] font-semibold text-slate-900">{vm.name.trim() || t('Linux VM', 'Machine Linux')}</h1>
                    <p className="text-[12px] text-slate-500">{t(os.label, os.labelFr)}</p>
                  </div>
                </div>
                <dl className="mt-5 grid gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-[140px_1fr]">
                  <dt className="text-slate-500">{t('Base Memory', 'Mémoire de base')}</dt>
                  <dd className="text-slate-900">{vm.ramMB} MB</dd>
                  <dt className="text-slate-500">{t('Processors', 'Processeurs')}</dt>
                  <dd className="text-slate-900">{vm.cpus}</dd>
                  <dt className="text-slate-500">{t('Video Memory', 'Mémoire vidéo')}</dt>
                  <dd className="text-slate-900">{vm.vramMB} MB · VMSVGA</dd>
                  <dt className="text-slate-500">{t('Desktop', 'Bureau')}</dt>
                  <dd className="text-slate-900">{desktop.label}</dd>
                  <dt className="text-slate-500">{t('Storage', 'Stockage')}</dt>
                  <dd className="min-w-0 text-slate-900">
                    <p className="flex items-center gap-1.5">
                      <IconHdd className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {safeName}.{diskExt(vm.diskFormat)} ({formatGB(capacity)} GB)
                      </span>
                    </p>
                    <p className="mt-0.5 break-all text-slate-500">IDE · {isoName || t('Empty', 'Vide')}</p>
                  </dd>
                  <dt className="text-slate-500">{t('Network Adapter', 'Carte réseau')}</dt>
                  <dd className="text-slate-900">{t(nic.label, nic.labelFr)}</dd>
                </dl>
              </div>
            ) : (
              <div className="max-w-xl">
                <h1 className="text-[19px] font-semibold text-slate-900">{t('Welcome to VirtualBox!', 'Bienvenue dans VirtualBox !')}</h1>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  {t(
                    'VirtualBox is a general-purpose full virtualizer. It lets you run other operating systems inside windows on your computer. Create a new virtual machine by pressing the ',
                    "VirtualBox est un virtualiseur complet polyvalent. Il permet d'exécuter d'autres systèmes d'exploitation dans des fenêtres sur votre ordinateur. Créez une nouvelle machine virtuelle en appuyant sur le bouton ",
                  )}
                  <strong className="font-semibold text-slate-900">{t('New', 'Nouvelle')}</strong>
                  {t(' button in the toolbar above.', ' de la barre d\'outils ci-dessus.')}
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-[4px] border border-slate-200 bg-white p-3 text-[12px] leading-relaxed text-slate-600">
                    <p className="font-semibold text-slate-800">{t('What is a virtual machine?', "Qu'est-ce qu'une machine virtuelle ?")}</p>
                    <p className="mt-1">
                      {t(
                        'A VM is a computer that runs inside your computer. VirtualBox gives it virtual hardware: RAM, CPUs, a disk and a network card. The guest system runs on that hardware.',
                        "Une machine virtuelle (VM) est un ordinateur qui fonctionne à l'intérieur de votre ordinateur. VirtualBox lui donne un matériel virtuel : RAM, processeurs, disque et carte réseau. Le système invité fonctionne sur ce matériel.",
                      )}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-slate-200 bg-white p-3 text-[12px] leading-relaxed text-slate-600">
                    <p className="font-semibold text-slate-800">{t('What you take home', 'Ce que vous emportez')}</p>
                    <p className="mt-1">
                      {t('At the end you download a ', 'À la fin, vous téléchargez un script ')}
                      <code>VBoxManage</code>
                      {t(' script and an Ansible playbook. They repeat the same VM setup on a real computer with VirtualBox.', ' et un playbook Ansible. Ils refont la même configuration de VM sur un vrai ordinateur avec VirtualBox.')}
                    </p>
                  </div>
                </div>
                <div className="mt-3 rounded-[4px] border border-amber-200 bg-amber-50 p-3 text-[12px] leading-relaxed text-amber-800">
                  <strong className="font-semibold">{t('This is a simulator.', 'Ceci est un simulateur.')}</strong>{' '}
                  {t(
                    'Nothing is installed on your computer. Your settings stay in this browser, so you can close the tab and continue later.',
                    "Rien n'est installé sur votre ordinateur. Vos réglages restent dans ce navigateur : vous pouvez fermer l'onglet et continuer plus tard.",
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-300 bg-[#f3f4f6] px-3 py-1 text-[11px] text-slate-500">
          <span>{t('VirtualBox 7.0 · simulator', 'VirtualBox 7.0 · simulateur')}</span>
          <span>{hasVm ? t('1 virtual machine', '1 machine virtuelle') : t('0 virtual machines', '0 machine virtuelle')}</span>
        </div>
      </WindowFrame>
    </div>
  )
}
