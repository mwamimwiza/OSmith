import { Callout } from '../components/ui'
import { NIC_MODES } from '../data/catalog'
import { useT } from '../i18n'
import type { NicMode } from '../types'
import { useStore } from '../store'
import { guideStep } from '../stepsMeta'
import { DialogOverlay, vBtn, vInput, vPrimary } from '../vbox/controls'
import { Guide } from '../vbox/Guide'
import { ManagerWindow } from '../vbox/ManagerWindow'
import { SettingsDialog } from '../vbox/SettingsDialog'

const TABS = ['Adapter 1', 'Adapter 2', 'Adapter 3', 'Adapter 4', 'Advanced']

export function NetworkStep() {
  const vm = useStore((s) => s.form.vm)
  const updateVm = useStore((s) => s.updateVm)
  const next = useStore((s) => s.next)
  const back = useStore((s) => s.back)
  const { t, lang } = useT()
  const selected = NIC_MODES.find((n) => n.id === vm.nicMode) ?? NIC_MODES[0]
  const nicName = vm.nicMode === 'nat' ? '' : vm.nicMode === 'bridged' ? 'enp0s3' : 'vboxnet0'

  return (
    <>
      <ManagerWindow hasVm dimmed />
      <DialogOverlay>
        <SettingsDialog
          vmName={vm.name.trim() || 'Linux VM'}
          active="network"
          footer={
            <>
              <span className="hidden text-[12px] text-slate-500 sm:block">
                {t('OK saves the settings and closes the window.', 'OK enregistre les réglages et ferme la fenêtre.')}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className={vBtn} onClick={back}>
                  {t('Cancel', 'Annuler')}
                </button>
                <button type="button" className={vPrimary} onClick={next}>
                  OK
                </button>
              </div>
            </>
          }
        >
          <div className="flex gap-1 overflow-x-auto border-b border-slate-300">
            {TABS.map((tab, i) => (
              <span
                key={tab}
                className={`shrink-0 rounded-t-[4px] px-3 py-1.5 text-[12.5px] ${
                  i === 0
                    ? 'border border-b-0 border-slate-300 bg-[#f3f4f6] font-medium text-slate-900'
                    : 'text-slate-400'
                }`}
              >
                {tab === 'Advanced' ? t('Advanced', 'Avancé') : tab.startsWith('Adapter') ? t(tab, `Carte réseau ${tab.slice(-1)}`) : tab}
              </span>
            ))}
          </div>

          <div className="rounded-b-[4px] border border-t-0 border-slate-300 bg-[#f7f8fa] p-3 sm:p-4">
            <label className="flex items-center gap-2 text-[13px] text-slate-700">
              <input type="checkbox" className="accent-sky-600" checked disabled onChange={() => {}} />
              {t('Enable Network Adapter', 'Activer la carte réseau')}
            </label>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="nic-attach" className="mb-1 block text-[13px] text-slate-700">
                  {t('Attached to:', 'Connectée à :')}
                </label>
                <select
                  id="nic-attach"
                  data-guide="nic-attach"
                  className={vInput}
                  value={vm.nicMode}
                  onChange={(e) => updateVm({ nicMode: e.target.value as NicMode })}
                >
                  {NIC_MODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      {t(n.label, n.labelFr)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="nic-name" className="mb-1 block text-[13px] text-slate-700">
                  {t('Name:', 'Nom :')}
                </label>
                <select id="nic-name" className={vInput} disabled value={nicName} onChange={() => {}}>
                  <option value="">—</option>
                  <option value="enp0s3">enp0s3</option>
                  <option value="vboxnet0">vboxnet0</option>
                </select>
              </div>
            </div>

            <div className="mt-3 grid gap-1.5 text-[12px] text-slate-600 sm:grid-cols-2">
              <p>
                <span className="text-slate-400">{t('Adapter Type:', "Type de carte :")}</span> 82540EM (Intel PRO/1000 MT Desktop)
              </p>
              <p>
                <span className="text-slate-400">{t('MAC Address:', 'Adresse MAC :')}</span> <span className="font-mono">0800271C2F4A</span>
              </p>
              <p>
                <span className="text-slate-400">{t('Promiscuous Mode:', 'Mode promiscuité :')}</span> {t('Deny', 'Refuser')}
              </p>
              <p>
                <span className="text-slate-400">{t('Cable Connected:', 'Câble connecté :')}</span> ✓
              </p>
            </div>

            <p className="mt-3 rounded-[4px] border border-slate-300 bg-white p-2.5 text-[12px] leading-relaxed text-slate-600">
              <span className="font-medium text-slate-800">{t(selected.label, selected.labelFr)}:</span>{' '}
              {t(selected.blurb, selected.blurbFr)}{' '}
              <span className="text-slate-500">({t(selected.summary, selected.summaryFr)}.)</span>
            </p>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Callout tone="info" title="NAT">
              {t('Network Address Translation. The VM shares the host IP address. It works almost everywhere (hotel Wi-Fi, campus networks). For SSH from the host, add port forwarding:', "Traduction d'adresses réseau. La VM partage l'adresse IP de l'hôte. Elle fonctionne presque partout (Wi-Fi d'hôtel, réseaux du campus). Pour SSH depuis l'hôte, ajoutez une redirection de port :")}{' '}
              <code>--natpf1 "ssh,tcp,,2222,,22"</code>
              {t(', then connect to', ', puis connectez-vous à')} <code>localhost:2222</code>.
            </Callout>
            <Callout tone="info" title={t('Bridged Adapter', 'Accès par pont')}>
              {t(
                'The VM becomes a full member of your LAN and gets an IP address from your router. Good for servers and for SSH from other computers. Some networks (guest Wi-Fi) block this mode.',
                'La VM devient un membre à part entière de votre réseau local et reçoit une adresse IP de votre routeur. Pratique pour les serveurs et pour SSH depuis d’autres ordinateurs. Certains réseaux (Wi-Fi invité) bloquent ce mode.',
              )}
            </Callout>
            <Callout tone="info" title={t('Host-only Adapter', 'Réseau privé hôte')}>
              {t(
                'VirtualBox creates a private virtual network with only the host on it. No internet, no other machines. Good for malware tests, firewall labs and isolated practice.',
                'VirtualBox crée un réseau virtuel privé qui ne contient que l’hôte. Pas d’internet, pas d’autres machines. Pratique pour les tests de logiciels malveillants, les labs de pare-feu et les exercices isolés.',
              )}
            </Callout>
            <Callout tone="tip" title={t('You can change it later', 'Vous pouvez le changer plus tard')}>
              {t(
                'The adapter is a virtual device. Change the mode in VirtualBox under Settings → Network at any time without reinstalling the guest system.',
                "La carte réseau est un périphérique virtuel. Changez le mode dans VirtualBox sous Réglages → Réseau à tout moment, sans réinstaller le système invité.",
              )}
            </Callout>
          </div>
        </SettingsDialog>
      </DialogOverlay>
      <Guide
        step={guideStep('network', lang)}
        target="nic-attach"
        title={t('Choose the network mode', 'Choisissez le mode réseau')}
        text={t(
          'NAT shares your host internet connection. Bridged puts the VM on your real network. Host-only keeps it private.',
          "NAT partage la connexion internet de l'hôte. Le pont place la VM sur votre vrai réseau. Le réseau privé hôte la garde isolée.",
        )}
      />
    </>
  )
}
