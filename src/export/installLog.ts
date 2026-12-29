import type { FormState, InstallerConfig, Lang } from '../types'
import { desktopById, groupLabelFr, keyboardById, languageById, osTypeById, zoneCityFr } from '../data/catalog'
import { diskCapacityGB, effectivePartitions, formatGB, formatMB } from './plan'

export interface LogLine {
  at: number
  text: string
}

export function buildInstallLog(form: FormState, installer?: InstallerConfig, lang: Lang = 'en'): LogLine[] {
  const vm = form.vm
  const os = osTypeById(vm.ostype)
  const capacity = diskCapacityGB(form)
  const parts = effectivePartitions(form)
  const lines: LogLine[] = []
  const fr = lang === 'fr'
  const yes = (v: boolean) => (fr ? (v ? 'oui' : 'non') : v ? 'yes' : 'no')

  const push = (at: number, en: string, frText: string) => {
    const secs = 0.3 + at * 7.5
    const mm = String(Math.floor(secs / 60)).padStart(2, '0')
    const ss = (secs % 60).toFixed(1).padStart(4, '0')
    lines.push({ at, text: `[${mm}:${ss}] ${fr ? frText : en}` })
  }

  push(0.02, `${os.label} installer started`, `Installateur ${os.labelFr} démarré`)
  if (installer) {
    const langName = fr ? languageById(installer.language).labelFr : languageById(installer.language).label
    const kbName = fr ? keyboardById(installer.keyboard).labelFr : keyboardById(installer.keyboard).label
    const city = fr ? zoneCityFr(installer.timezone) : installer.timezone.split('/').pop()?.replace(/_/g, ' ') ?? installer.timezone
    push(
      0.04,
      `Language: ${langName} · Keyboard: ${kbName} · Time zone: ${installer.timezone} (${city})`,
      `Langue : ${langName} · Clavier : ${kbName} · Fuseau horaire : ${installer.timezone} (${city})`,
    )
  }
  push(
    0.07,
    `Probing hardware: ${formatMB(vm.ramMB)} RAM, ${vm.cpus} vCPU, ${vm.vramMB} MB video, ${formatGB(capacity)} GB virtual disk (/dev/sda)`,
    `Détection du matériel : ${formatMB(vm.ramMB)} de RAM, ${vm.cpus} vCPU, ${vm.vramMB} MB de vidéo, disque virtuel de ${formatGB(capacity)} GB (/dev/sda)`,
  )
  push(
    0.13,
    `Writing the partition table on /dev/sda (${form.partitioning.scheme}) ...`,
    `Écriture de la table de partitions sur /dev/sda (${form.partitioning.scheme}) ...`,
  )
  parts.forEach((p, i) => {
    push(
      0.18 + i * 0.025,
      `  /dev/sda${i + 1}  ${p.mount.padEnd(10)} ${formatGB(p.sizeGB).padStart(6)} GB  ${p.fstype}`,
      `  /dev/sda${i + 1}  ${p.mount.padEnd(10)} ${formatGB(p.sizeGB).padStart(6)} GB  ${p.fstype}`,
    )
  })
  push(0.32, 'Creating file systems ...', 'Création des systèmes de fichiers ...')
  parts
    .filter((p) => p.fstype !== 'swap')
    .forEach((p, i) => {
      push(
        0.35 + i * 0.02,
        `  mkfs.${p.fstype} /dev/sda${parts.indexOf(p) + 1} (${p.mount})`,
        `  mkfs.${p.fstype} /dev/sda${parts.indexOf(p) + 1} (${p.mount})`,
      )
    })
  push(0.44, 'Mounting the new file systems on /target ...', 'Montage des nouveaux systèmes de fichiers sur /target ...')
  push(0.5, 'Copying the base system to /target ...', 'Copie du système de base vers /target ...')

  const desktop = desktopById(form.packages.desktop)
  const desktopText = fr ? `bureau ${desktop.label} (${desktop.tagFr.toLowerCase()})` : `${desktop.label} desktop set`
  const groups = form.packages.groups.map((g) => (fr ? `${groupLabelFr(g)} (groupe)` : `${groupLabelFr(g)} group`))
  const software: string[] = [desktopText, ...groups, ...form.packages.extra]
  push(0.6, `Installing software: ${software.join(', ')}`, `Installation des logiciels : ${software.join(', ')}`)

  if (installer) {
    push(
      0.68,
      `Updates and other software: download updates = ${yes(installer.downloadUpdates)}, third-party software = ${yes(installer.thirdParty)}`,
      `Mises à jour et autres logiciels : télécharger les mises à jour = ${yes(installer.downloadUpdates)}, logiciels tiers = ${yes(installer.thirdParty)}`,
    )
  }
  push(0.78, 'Installing the boot loader (GRUB) on /dev/sda ...', 'Installation du chargeur de démarrage (GRUB) sur /dev/sda ...')
  const fullName = installer?.fullName.trim()
  push(
    0.86,
    `Creating user "${form.user.username}"${fullName ? ` (${fullName})` : ''} and setting the host name "${form.user.hostname}" ...`,
    `Création de l'utilisateur « ${form.user.username} »${fullName ? ` (${fullName})` : ''} et réglage du nom d'hôte « ${form.user.hostname} » ...`,
  )
  if (installer) {
    push(
      0.9,
      `Applying keyboard layout "${installer.keyboard}" and time zone "${installer.timezone}" ...`,
      `Application de la disposition du clavier « ${installer.keyboard} » et du fuseau horaire « ${installer.timezone} » ...`,
    )
  }
  push(0.94, 'Installation complete. The system is ready to restart.', 'Installation terminée. Le système est prêt à redémarrer.')

  return lines.sort((a, b) => a.at - b.at)
}
