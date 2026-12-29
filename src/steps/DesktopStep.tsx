import { useMemo, useState } from 'react'
import { Callout } from '../components/ui'
import { desktopById, nicModeById, osTypeById } from '../data/catalog'
import { diskCapacityGB, formatGB, formatMB } from '../export/plan'
import { generateVboxScript, vboxFileName } from '../export/vbox'
import { ansibleFileName, generateAnsiblePlaybook } from '../export/ansible'
import { buildReportPdf, pdfFileName } from '../export/pdf'
import { useT } from '../i18n'
import { useStore } from '../store'
import { VmSession } from '../vbox/Session'

type Tab = 'vbox' | 'ansible' | 'pdf'
type CopyState = 'idle' | 'ok' | 'fail'

export function DesktopStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const shots = useStore((s) => s.shots)
  const { t, lang } = useT()
  const [tab, setTab] = useState<Tab>('vbox')
  const [copied, setCopied] = useState<CopyState>('idle')

  const vbox = useMemo(() => generateVboxScript(form, installer), [form, installer])
  const ansible = useMemo(() => generateAnsiblePlaybook(form), [form])
  const pdf = useMemo(() => buildReportPdf(form, installer, lang, shots), [form, installer, lang, shots])
  const pdfUrl = useMemo(() => pdf.output('bloburl') as unknown as string, [pdf])
  const pdfName = pdfFileName(form, lang)

  const code = tab === 'vbox' ? vbox : ansible
  const fileName = tab === 'vbox' ? vboxFileName(form) : tab === 'ansible' ? ansibleFileName(form) : pdfName
  const os = osTypeById(form.vm.ostype)
  const capacity = diskCapacityGB(form)
  const desktop = desktopById(form.packages.desktop)
  const nic = nicModeById(form.vm.nicMode)
  const clock = useMemo(
    () => new Date().toLocaleTimeString(lang === 'fr' ? 'fr-FR' : [], { hour: '2-digit', minute: '2-digit' }),
    [lang],
  )

  function switchTab(next: Tab) {
    setTab(next)
    setCopied('idle')
  }

  async function handleCopy() {
    if (tab === 'pdf') return
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code)
      } else {
        const ta = document.createElement('textarea')
        ta.value = code
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        const ok = document.execCommand('copy')
        ta.remove()
        if (!ok) throw new Error('copy failed')
      }
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
    window.setTimeout(() => setCopied('idle'), 2000)
  }

  function handleDownload() {
    if (tab === 'pdf') {
      pdf.save(pdfName)
      return
    }
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const chips = [
    t(os.label, os.labelFr),
    `${formatMB(form.vm.ramMB)} ${t('RAM', 'RAM')}`,
    `${form.vm.cpus} vCPU`,
    `${formatGB(capacity)} GB ${t('disk', 'disque')}`,
    desktop.label,
    t(nic.label, nic.labelFr),
    `${form.user.username}@${form.user.hostname}`,
  ]

  const tabs: { id: Tab; label: string }[] = [
    { id: 'vbox', label: t('VBoxManage script', 'Script VBoxManage') },
    { id: 'ansible', label: t('Ansible playbook', 'Playbook Ansible') },
    { id: 'pdf', label: t('PDF report', 'Rapport PDF') },
  ]

  return (
    <VmSession showIso={false}>
      <div className="overflow-hidden bg-gradient-to-br from-[#0f2740] via-[#1b2a4a] to-[#241a3d]">
        <div className="flex items-center justify-between gap-2 bg-black/30 px-4 py-2 text-xs text-slate-200 backdrop-blur">
          <span className="font-medium">Activities</span>
          <span className="truncate font-semibold">{form.user.hostname}</span>
          <span className="shrink-0">
            {clock} · {form.user.username} ▾
          </span>
        </div>

        <div className="p-3 sm:p-6">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-lg border border-white/10 bg-slate-50 text-slate-900 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-rose-400" aria-hidden="true" />
              <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="ml-2 truncate text-xs font-semibold text-slate-600">
                {t('Export your lab — OSmith', 'Exportez votre lab — OSmith')}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                {t('Your Linux machine is ready', 'Votre machine Linux est prête')}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                <span className="font-semibold text-emerald-700">✓</span>{' '}
                {t('Signed in as', 'Connecté en tant que')}{' '}
                <strong className="font-semibold text-slate-900">{form.user.username}</strong> {t('on', 'sur')}{' '}
                <strong className="font-semibold text-slate-900">{form.user.hostname}</strong>.{' '}
                {t(
                  'Download the files below to repeat this setup on a real computer with VirtualBox, or to share the full report of every step.',
                  'Téléchargez les fichiers ci-dessous pour reproduire cette installation sur un vrai ordinateur avec VirtualBox, ou pour partager le rapport complet de toutes les étapes.',
                )}
              </p>

              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t('Configuration summary', 'Résumé de la configuration')}>
                {chips.map((c) => (
                  <li
                    key={c}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                  >
                    {c}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={t('Export file', 'Fichier à exporter')}>
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`tab-${item.id}`}
                    aria-selected={tab === item.id}
                    aria-controls="export-panel"
                    onClick={() => switchTab(item.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                      tab === item.id ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-2 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3 py-2">
                  <span className="truncate font-mono text-[11px] text-slate-300">{fileName}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {tab !== 'pdf' ? (
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
                      >
                        {copied === 'ok' ? t('Copied ✓', 'Copié ✓') : t('Copy', 'Copier')}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="rounded-md bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-400"
                    >
                      {tab === 'pdf' ? t('Download PDF', 'Télécharger le PDF') : t('Download', 'Télécharger')}
                    </button>
                  </div>
                </div>
                {tab === 'pdf' ? (
                  <div id="export-panel" role="tabpanel" aria-labelledby="tab-pdf" className="bg-slate-800 p-2">
                    <iframe
                      title={t('PDF report preview', 'Aperçu du rapport PDF')}
                      src={pdfUrl}
                      className="h-[420px] w-full rounded-md bg-white"
                    />
                  </div>
                ) : (
                  <pre
                    id="export-panel"
                    role="tabpanel"
                    aria-labelledby={tab === 'vbox' ? 'tab-vbox' : 'tab-ansible'}
                    tabIndex={0}
                    className="max-h-[420px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-slate-100 sm:text-xs"
                  >
                    <code>{code}</code>
                  </pre>
                )}
              </div>

              {copied === 'fail' ? (
                <p className="mt-2 text-xs text-rose-600" role="alert">
                  {t(
                    'Copy did not work in this browser. Select the text in the box and copy it manually, or use Download.',
                    "La copie n'a pas fonctionné dans ce navigateur. Sélectionnez le texte dans le cadre et copiez-le à la main, ou utilisez Télécharger.",
                  )}
                </p>
              ) : null}

              <div className="mt-4 grid gap-2">
                {tab === 'vbox' ? (
                  <Callout tone="info" title={t('How to use the VBoxManage script', 'Comment utiliser le script VBoxManage')}>
                    {t('Save it on the ', 'Enregistrez-le sur la machine ')}
                    <strong>{t('host', 'hôte')}</strong>
                    {t(', then run ', ', puis exécutez ')}
                    <code>chmod +x {fileName}</code> {t('and', 'et')} <code>./{fileName}</code>.{' '}
                    {t(
                      'It creates the VM with your hardware settings, creates the virtual disk, attaches the ISO and starts the VM. Partitioning, packages and the user are chosen inside the installer; the plan is written as comments at step 7 of the script.',
                      "Il crée la VM avec vos réglages matériels, crée le disque virtuel, attache l'ISO et démarre la VM. Le partitionnement, les paquets et l'utilisateur se choisissent dans l'installateur ; le plan est écrit en commentaires à l'étape 7 du script.",
                    )}
                  </Callout>
                ) : tab === 'ansible' ? (
                  <Callout tone="info" title={t('How to use the Ansible playbook', 'Comment utiliser le playbook Ansible')}>
                    {t('Run it from the host against the installed VM over SSH:', 'Exécutez-le depuis l’hôte sur la VM installée, en SSH :')}{' '}
                    <code>ansible-playbook -i &quot;&lt;vm-ip&gt;,&quot; -u &lt;admin-user&gt; --ask-become-pass {fileName}</code>.{' '}
                    {t('It sets the host name, creates the user with administrator rights and installs the desktop and packages for ', "Il règle le nom d'hôte, crée l'utilisateur avec les droits d'administrateur et installe le bureau et les paquets pour ")}
                    <strong>{t(os.label, os.labelFr)}</strong>.{' '}
                    {t('It asks for the new password when it runs.', 'Il demande le nouveau mot de passe au moment de son exécution.')}
                  </Callout>
                ) : (
                  <Callout tone="info" title={t('What the PDF report contains', 'Ce que contient le rapport PDF')}>
                    {t(
                      'The report is written in the language of the interface. It shows a screenshot of each finished step with the settings of that step: the virtual machine and its hardware, the disk format and size, the ISO, the network, the language, keyboard and region, the software, the updates, the partition table and the user account. A text summary of every choice and the steps to repeat the setup follow the screenshots, and the VBoxManage script and the Ansible playbook are added as appendices. The password is not written in the report. Give the PDF to another person to repeat this machine.',
                      "Le rapport est écrit dans la langue de l'interface. Il montre une capture d'écran de chaque étape terminée avec les réglages de cette étape : la machine virtuelle et son matériel, le format et la taille du disque, l'ISO, le réseau, la langue, le clavier et la région, les logiciels, les mises à jour, la table de partitions et le compte utilisateur. Un résumé texte de chaque choix et les étapes pour reproduire l'installation suivent les captures, et le script VBoxManage et le playbook Ansible sont ajoutés en annexes. Le mot de passe n'est pas écrit dans le rapport. Donnez le PDF à une autre personne pour reproduire cette machine.",
                    )}
                  </Callout>
                )}
                <Callout tone="tip" title={t('Partitioning is not in the files', "Le partitionnement n'est pas dans les fichiers")}>
                  {t(
                    'VirtualBox only provides an empty disk. The partition layout lives in the Linux installer (or in an unattended-install file). Both exports list your partition plan as a comment so you can enter the same values in the installer.',
                    "VirtualBox fournit seulement un disque vide. Le plan de partitions se trouve dans l'installateur Linux (ou dans un fichier d'installation automatique). Les deux exports listent votre plan de partitions en commentaire pour saisir les mêmes valeurs dans l'installateur.",
                  )}
                </Callout>
              </div>
            </div>
          </div>
        </div>
      </div>
    </VmSession>
  )
}
