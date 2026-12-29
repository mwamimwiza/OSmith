import type { DesktopEnv, DiskFormat, DiskVariant, FsType, NicMode } from '../types'

export type DistroFamily = 'ubuntu' | 'debian' | 'fedora' | 'arch' | 'linux'

export interface OsType {
  id: string
  label: string
  labelFr: string
  family: DistroFamily
  blurb: string
  blurbFr: string
  isoExample: string
}

export const OS_TYPES: OsType[] = [
  {
    id: 'Ubuntu_64',
    label: 'Ubuntu (64-bit)',
    labelFr: 'Ubuntu (64 bits)',
    family: 'ubuntu',
    blurb: 'Popular beginner-friendly distribution with long-term support releases.',
    blurbFr: 'Distribution populaire et facile pour débuter, avec des versions à support long terme.',
    isoExample: '/home/student/isos/ubuntu-24.04-desktop-amd64.iso',
  },
  {
    id: 'Debian_64',
    label: 'Debian (64-bit)',
    labelFr: 'Debian (64 bits)',
    family: 'debian',
    blurb: 'Very stable and free. Many other distributions are built on it.',
    blurbFr: 'Très stable et libre. Beaucoup d’autres distributions sont construites sur elle.',
    isoExample: '/home/student/isos/debian-12.5.0-amd64-DVD-1.iso',
  },
  {
    id: 'Fedora_64',
    label: 'Fedora (64-bit)',
    labelFr: 'Fedora (64 bits)',
    family: 'fedora',
    blurb: 'New software arrives early. Each release gets about 13 months of support.',
    blurbFr: 'Les nouveaux logiciels arrivent tôt. Chaque version est prise en charge environ 13 mois.',
    isoExample: '/home/student/isos/Fedora-Workstation-Live-x86_64-40-1.14.iso',
  },
  {
    id: 'ArchLinux_64',
    label: 'Arch Linux (64-bit)',
    labelFr: 'Arch Linux (64 bits)',
    family: 'arch',
    blurb: 'Rolling release. You build the system yourself from the command line.',
    blurbFr: 'Version continue (rolling release). Vous construisez le système vous-même en ligne de commande.',
    isoExample: '/home/student/isos/archlinux-2024.06.01-x86_64.iso',
  },
  {
    id: 'Linux_64',
    label: 'Other Linux (64-bit)',
    labelFr: 'Autre Linux (64 bits)',
    family: 'linux',
    blurb: 'Generic 64-bit Linux profile. Use it when your distribution is not listed.',
    blurbFr: 'Profil Linux 64 bits générique. À utiliser quand votre distribution n’est pas dans la liste.',
    isoExample: '/home/student/isos/linux-64.iso',
  },
]

export function osTypeById(id: string): OsType {
  return OS_TYPES.find((o) => o.id === id) ?? OS_TYPES[OS_TYPES.length - 1]
}

export function familyOf(ostype: string): DistroFamily {
  return osTypeById(ostype).family
}

export interface DesktopOption {
  id: DesktopEnv
  label: string
  tag: string
  tagFr: string
  blurb: string
  blurbFr: string
  size: string
  sizeGB: number
}

export const DESKTOP_OPTIONS: DesktopOption[] = [
  {
    id: 'gnome',
    label: 'GNOME',
    tag: 'Full desktop',
    tagFr: 'Bureau complet',
    blurb: 'Modern and simple. The default on Ubuntu and Fedora Workstation.',
    blurbFr: 'Moderne et simple. C’est le bureau par défaut d’Ubuntu et de Fedora Workstation.',
    size: '~4–6 GB',
    sizeGB: 5,
  },
  {
    id: 'kde',
    label: 'KDE Plasma',
    tag: 'Full desktop',
    tagFr: 'Bureau complet',
    blurb: 'Very customizable, with many settings and built-in applications.',
    blurbFr: 'Très personnalisable, avec beaucoup de réglages et d’applications intégrées.',
    size: '~4–6 GB',
    sizeGB: 5,
  },
  {
    id: 'xfce',
    label: 'XFCE',
    tag: 'Light desktop',
    tagFr: 'Bureau léger',
    blurb: 'Small and fast. A good choice for old computers or 2–4 GB of RAM.',
    blurbFr: 'Petit et rapide. Un bon choix pour les vieux ordinateurs ou 2 à 4 GB de RAM.',
    size: '~1–2 GB',
    sizeGB: 1.5,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    tag: 'No desktop',
    tagFr: 'Sans bureau',
    blurb: 'Base system only, with a text terminal. Smallest footprint.',
    blurbFr: 'Système de base seulement, avec un terminal texte. C’est la taille la plus petite.',
    size: '~0.5–1 GB',
    sizeGB: 0.8,
  },
  {
    id: 'server',
    label: 'Server',
    tag: 'No desktop',
    tagFr: 'Sans bureau',
    blurb: 'Text-only system with server tools and remote access (SSH).',
    blurbFr: 'Système texte seulement, avec des outils serveur et l’accès à distance (SSH).',
    size: '~1–2 GB',
    sizeGB: 1.5,
  },
]

export function desktopById(id: DesktopEnv): DesktopOption {
  return DESKTOP_OPTIONS.find((d) => d.id === id) ?? DESKTOP_OPTIONS[0]
}

export interface GroupOption {
  id: string
  label: string
  labelFr: string
  blurb: string
  blurbFr: string
  sizeGB: number
}

export const GROUP_OPTIONS: GroupOption[] = [
  {
    id: 'standard',
    label: 'Standard',
    labelFr: 'Standard',
    blurb: 'Basic tools: a browser, archive tools, a text editor, curl and wget.',
    blurbFr: 'Outils de base : un navigateur, des outils d’archives, un éditeur de texte, curl et wget.',
    sizeGB: 0.2,
  },
  {
    id: 'development',
    label: 'Development',
    labelFr: 'Développement',
    blurb: 'Compilers and build tools such as gcc, make and git.',
    blurbFr: 'Compilateurs et outils de construction comme gcc, make et git.',
    sizeGB: 0.5,
  },
  {
    id: 'server',
    label: 'Server',
    labelFr: 'Serveur',
    blurb: 'Remote access and services: OpenSSH server and tmux.',
    blurbFr: 'Accès à distance et services : le serveur OpenSSH et tmux.',
    sizeGB: 0.1,
  },
  {
    id: 'multimedia',
    label: 'Multimedia',
    labelFr: 'Multimédia',
    blurb: 'Audio and video codecs, players and ffmpeg.',
    blurbFr: 'Codecs audio et vidéo, lecteurs et ffmpeg.',
    sizeGB: 0.4,
  },
]

export function groupLabel(id: string): string {
  return GROUP_OPTIONS.find((g) => g.id === id)?.label ?? id
}

export function groupLabelFr(id: string): string {
  return GROUP_OPTIONS.find((g) => g.id === id)?.labelFr ?? id
}

export interface ExtraPackage {
  name: string
  blurb: string
  blurbFr: string
}

export const EXTRA_PACKAGES: ExtraPackage[] = [
  { name: 'vim', blurb: 'Powerful text editor for the terminal', blurbFr: 'Éditeur de texte puissant pour le terminal' },
  { name: 'git', blurb: 'Version control', blurbFr: 'Gestion de versions' },
  { name: 'docker', blurb: 'Containers', blurbFr: 'Conteneurs' },
  { name: 'htop', blurb: 'Interactive process viewer', blurbFr: 'Observateur de processus interactif' },
  { name: 'python3', blurb: 'Python interpreter', blurbFr: 'Interpréteur Python' },
  { name: 'curl', blurb: 'Download files from URLs', blurbFr: 'Télécharger des fichiers depuis des URL' },
]

export const FSTYPES: { id: FsType; label: string }[] = [
  { id: 'ext4', label: 'ext4' },
  { id: 'xfs', label: 'xfs' },
  { id: 'btrfs', label: 'btrfs' },
  { id: 'fat32', label: 'fat32' },
  { id: 'swap', label: 'swap' },
]

export const FSTYPE_INFO: Record<FsType, { name: string; blurb: string; blurbFr: string; useFor: string; useForFr: string }> = {
  ext4: {
    name: 'ext4',
    blurb: 'The default Linux file system. It keeps a journal, so a crash does less damage. Fast, well tested and supported by every tool.',
    blurbFr:
      'Le système de fichiers Linux par défaut. Il tient un journal, donc une panne fait moins de dégâts. Rapide, bien testé et pris en charge par tous les outils.',
    useFor: '/, /home, /var, /boot',
    useForFr: '/, /home, /var, /boot',
  },
  xfs: {
    name: 'xfs',
    blurb: 'Fast file system for large files and many parallel writes. It cannot be shrunk, only grown.',
    blurbFr:
      'Système de fichiers rapide pour les gros fichiers et beaucoup d’écritures en parallèle. On ne peut pas le réduire, seulement l’agrandir.',
    useFor: 'large data disks and busy servers',
    useForFr: 'les gros disques de données et les serveurs très occupés',
  },
  btrfs: {
    name: 'btrfs',
    blurb: 'Copy-on-write file system. It gives snapshots, checksums and compression. More complex to manage.',
    blurbFr:
      'Système de fichiers copy-on-write. Il offre des instantanés (snapshots), des sommes de contrôle et la compression. Plus complexe à gérer.',
    useFor: 'advanced users who want snapshots',
    useForFr: 'les utilisateurs avancés qui veulent des instantanés',
  },
  fat32: {
    name: 'fat32',
    blurb: 'Very simple file system that firmware and almost every system can read. It has no Linux permissions and files are limited to 4 GB.',
    blurbFr:
      'Système de fichiers très simple que le micrologiciel et presque tous les systèmes savent lire. Il n’a pas de permissions Linux et les fichiers sont limités à 4 GB.',
    useFor: 'the /boot/efi partition only',
    useForFr: 'la partition /boot/efi seulement',
  },
  swap: {
    name: 'swap',
    blurb: 'Not a real file system. Linux uses this space as extra RAM when memory is full and to hibernate.',
    blurbFr:
      'Ce n’est pas un vrai système de fichiers. Linux utilise cet espace comme RAM supplémentaire quand la mémoire est pleine, et pour la mise en veille prolongée.',
    useFor: 'the swap partition',
    useForFr: 'la partition swap',
  },
}

export const MOUNT_SUGGESTIONS = ['/', '/home', '/var', '/boot', '/boot/efi', '/tmp', 'swap']

export const MOUNT_INFO: Record<string, { title: string; titleFr: string; blurb: string; blurbFr: string; useFor: string; useForFr: string }> = {
  '/': {
    title: 'Root file system',
    titleFr: 'Système de fichiers racine',
    blurb: 'The top of the file tree. It holds the system, the programs and the settings. Linux cannot start without it.',
    blurbFr:
      'Le sommet de l’arborescence. Il contient le système, les programmes et les réglages. Linux ne peut pas démarrer sans lui.',
    useFor: 'Required on every system. 15–30 GB is a good size for a desktop.',
    useForFr: 'Obligatoire sur tout système. 15 à 30 GB est une bonne taille pour un bureau.',
  },
  '/home': {
    title: 'User files',
    titleFr: 'Fichiers utilisateur',
    blurb: 'Personal files and settings for each user. A separate /home lets you reinstall the system and keep your files.',
    blurbFr:
      'Fichiers personnels et réglages de chaque utilisateur. Un /home séparé permet de réinstaller le système et de garder vos fichiers.',
    useFor: 'Recommended for desktops. Give it the space that is left.',
    useForFr: 'Recommandé pour les bureaux. Donnez-lui l’espace qui reste.',
  },
  '/var': {
    title: 'Variable data',
    titleFr: 'Données variables',
    blurb: 'Data that changes all the time: logs, web sites, databases and package caches.',
    blurbFr: 'Données qui changent tout le temps : journaux, sites web, bases de données et caches de paquets.',
    useFor: 'Servers with web sites, databases or many logs. 5–10 GB or more.',
    useForFr: 'Serveurs avec des sites web, des bases de données ou beaucoup de journaux. 5 à 10 GB ou plus.',
  },
  '/boot': {
    title: 'Boot files',
    titleFr: 'Fichiers de démarrage',
    blurb: 'The kernel and the files the boot loader reads. Separate only when you encrypt the root.',
    blurbFr: 'Le noyau et les fichiers que lit le chargeur de démarrage. À séparer seulement si vous chiffrez la racine.',
    useFor: 'Optional. About 1 GB.',
    useForFr: 'Facultatif. Environ 1 GB.',
  },
  '/boot/efi': {
    title: 'EFI system partition',
    titleFr: 'Partition système EFI',
    blurb: 'Holds the boot loader on UEFI systems. The firmware reads it to start Linux. It must be fat32.',
    blurbFr:
      'Contient le chargeur de démarrage sur les systèmes UEFI. Le micrologiciel le lit pour démarrer Linux. Il doit être en fat32.',
    useFor: 'GPT systems only. About 512 MB–1 GB.',
    useForFr: 'Systèmes GPT seulement. Environ 512 MB à 1 GB.',
  },
  '/tmp': {
    title: 'Temporary files',
    titleFr: 'Fichiers temporaires',
    blurb: 'Temporary files. A separate /tmp stops a full temp folder from filling the root file system.',
    blurbFr:
      'Fichiers temporaires. Un /tmp séparé empêche un dossier temporaire plein de remplir le système de fichiers racine.',
    useFor: 'Optional. 2–4 GB.',
    useForFr: 'Facultatif. 2 à 4 GB.',
  },
  swap: {
    title: 'Swap space',
    titleFr: 'Espace d’échange (swap)',
    blurb: 'Disk space that extends the RAM when memory is full. It is not mounted in the file tree.',
    blurbFr:
      'Espace disque qui étend la RAM quand la mémoire est pleine. Il n’est pas monté dans l’arborescence des fichiers.',
    useFor: '2× RAM when RAM ≤ 2 GB, RAM when RAM is 2–8 GB, 4 GB on larger machines.',
    useForFr: '2× la RAM quand la RAM ≤ 2 GB, la RAM quand elle est de 2 à 8 GB, 4 GB sur les machines plus grandes.',
  },
}

export interface DiskFormatOption {
  id: DiskFormat
  label: string
  labelFr: string
  ext: string
  blurb: string
  blurbFr: string
}

export const DISK_FORMATS: DiskFormatOption[] = [
  {
    id: 'VDI',
    label: 'VDI (VirtualBox Disk Image)',
    labelFr: 'VDI (image de disque VirtualBox)',
    ext: 'vdi',
    blurb: 'The native VirtualBox format. It works with every VirtualBox feature. Best choice for this lab.',
    blurbFr: 'Le format natif de VirtualBox. Il marche avec toutes les fonctions de VirtualBox. Le meilleur choix pour ce lab.',
  },
  {
    id: 'VHD',
    label: 'VHD (Virtual Hard Disk)',
    labelFr: 'VHD (disque dur virtuel)',
    ext: 'vhd',
    blurb: 'Format from Microsoft. Windows can mount it directly and Hyper-V uses it. VirtualBox can also read and write it.',
    blurbFr:
      'Format de Microsoft. Windows peut le monter directement et Hyper-V l’utilise. VirtualBox peut aussi le lire et y écrire.',
  },
  {
    id: 'VMDK',
    label: 'VMDK (Virtual Machine Disk)',
    labelFr: 'VMDK (disque de machine virtuelle)',
    ext: 'vmdk',
    blurb: 'Format from VMware. Use it when you move a disk between VirtualBox and VMware.',
    blurbFr: 'Format de VMware. À utiliser quand vous déplacez un disque entre VirtualBox et VMware.',
  },
]

export function diskFormatById(id: DiskFormat): DiskFormatOption {
  return DISK_FORMATS.find((f) => f.id === id) ?? DISK_FORMATS[0]
}

export interface DiskVariantOption {
  id: DiskVariant
  label: string
  labelFr: string
  blurb: string
  blurbFr: string
}

export const DISK_VARIANTS: DiskVariantOption[] = [
  {
    id: 'dynamic',
    label: 'Dynamically allocated',
    labelFr: 'Allocation dynamique',
    blurb: 'The file starts small and grows as the guest writes data, up to the disk size. Good for labs: it uses only the space you need.',
    blurbFr:
      'Le fichier commence petit et grandit quand le système invité écrit des données, jusqu’à la taille du disque. Bon pour les labs : il n’utilise que l’espace nécessaire.',
  },
  {
    id: 'fixed',
    label: 'Fixed size',
    labelFr: 'Taille fixe',
    blurb: 'All the space is reserved on the host disk now. A little faster, but a 32 GB disk becomes a 32 GB file even when it is empty.',
    blurbFr:
      'Tout l’espace est réservé tout de suite sur le disque de l’hôte. Un peu plus rapide, mais un disque de 32 GB devient un fichier de 32 GB même s’il est vide.',
  },
]

export function diskVariantById(id: DiskVariant): DiskVariantOption {
  return DISK_VARIANTS.find((v) => v.id === id) ?? DISK_VARIANTS[0]
}

export interface NicOption {
  id: NicMode
  label: string
  labelFr: string
  summary: string
  summaryFr: string
  blurb: string
  blurbFr: string
  best: string
  bestFr: string
}

export const NIC_MODES: NicOption[] = [
  {
    id: 'nat',
    label: 'NAT',
    labelFr: 'NAT',
    summary: 'Shares the host internet connection',
    summaryFr: 'Partage la connexion Internet de l’hôte',
    blurb:
      'The VM starts connections to the internet and to your local network, through the host. Other machines cannot start connections to the VM, unless you add port forwarding.',
    blurbFr:
      'La VM ouvre des connexions vers Internet et vers votre réseau local, à travers l’hôte. Les autres machines ne peuvent pas ouvrir de connexion vers la VM, sauf si vous ajoutez une redirection de port.',
    best: 'Default choice. Safe for most labs.',
    bestFr: 'Choix par défaut. Sûr pour la plupart des labs.',
  },
  {
    id: 'bridged',
    label: 'Bridged Adapter',
    labelFr: 'Pont (Bridged)',
    summary: 'Puts the VM on your real network',
    summaryFr: 'Place la VM sur votre vrai réseau',
    blurb:
      'The VM gets its own IP address from your router, like a second computer on the LAN. Other devices can reach the VM, and the VM can reach them.',
    blurbFr:
      'La VM reçoit sa propre adresse IP de votre routeur, comme un deuxième ordinateur sur le réseau local. Les autres appareils peuvent joindre la VM, et la VM peut les joindre.',
    best: 'Servers, SSH from other devices, network labs.',
    bestFr: 'Serveurs, SSH depuis d’autres appareils, labs réseau.',
  },
  {
    id: 'hostonly',
    label: 'Host-only Adapter',
    labelFr: 'Hôte uniquement (Host-only)',
    summary: 'Private link between host and VM only',
    summaryFr: 'Lien privé entre l’hôte et la VM seulement',
    blurb:
      'The VM talks only to your host machine on a private virtual network. It has no internet access.',
    blurbFr:
      'La VM parle seulement à votre machine hôte sur un réseau virtuel privé. Elle n’a pas accès à Internet.',
    best: 'Isolated tests and security labs.',
    bestFr: 'Tests isolés et labs de sécurité.',
  },
]

export function nicModeById(id: NicMode): NicOption {
  return NIC_MODES.find((n) => n.id === id) ?? NIC_MODES[0]
}

export interface LanguageOption {
  id: string
  label: string
  labelFr: string
  native: string
}

export const LANGUAGES: LanguageOption[] = [
  { id: 'en', label: 'English', labelFr: 'Anglais', native: 'English' },
  { id: 'fr', label: 'French', labelFr: 'Français', native: 'Français' },
  { id: 'de', label: 'German', labelFr: 'Allemand', native: 'Deutsch' },
  { id: 'es', label: 'Spanish', labelFr: 'Espagnol', native: 'Español' },
  { id: 'pt', label: 'Portuguese', labelFr: 'Portugais', native: 'Português' },
  { id: 'sw', label: 'Swahili', labelFr: 'Swahili', native: 'Kiswahili' },
  { id: 'ar', label: 'Arabic', labelFr: 'Arabe', native: 'العربية' },
  { id: 'zh', label: 'Chinese (Simplified)', labelFr: 'Chinois (simplifié)', native: '中文（简体）' },
]

export function languageById(id: string): LanguageOption {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]
}

export interface KeyboardOption {
  id: string
  label: string
  labelFr: string
  layout: string
}

export const KEYBOARDS: KeyboardOption[] = [
  { id: 'us', label: 'English (US)', labelFr: 'Anglais (US)', layout: 'QWERTY' },
  { id: 'gb', label: 'English (UK)', labelFr: 'Anglais (GB)', layout: 'QWERTY' },
  { id: 'fr', label: 'French', labelFr: 'Français', layout: 'AZERTY' },
  { id: 'de', label: 'German', labelFr: 'Allemand', layout: 'QWERTZ' },
  { id: 'es', label: 'Spanish', labelFr: 'Espagnol', layout: 'QWERTY' },
  { id: 'pt', label: 'Portuguese (Brazil)', labelFr: 'Portugais (Brésil)', layout: 'QWERTY (ABNT2)' },
  { id: 'sw', label: 'Swahili (Kenya)', labelFr: 'Swahili (Kenya)', layout: 'QWERTY' },
]

export function keyboardById(id: string): KeyboardOption {
  return KEYBOARDS.find((k) => k.id === id) ?? KEYBOARDS[0]
}

export interface TimezoneZone {
  city: string
  cityFr: string
  tz: string
}

export interface TimezoneRegion {
  region: string
  regionFr: string
  zones: TimezoneZone[]
}

export const TIMEZONE_REGIONS: TimezoneRegion[] = [
  {
    region: 'Africa',
    regionFr: 'Afrique',
    zones: [
      { city: 'Nairobi', cityFr: 'Nairobi', tz: 'Africa/Nairobi' },
      { city: 'Cairo', cityFr: 'Le Caire', tz: 'Africa/Cairo' },
      { city: 'Lagos', cityFr: 'Lagos', tz: 'Africa/Lagos' },
      { city: 'Johannesburg', cityFr: 'Johannesburg', tz: 'Africa/Johannesburg' },
    ],
  },
  {
    region: 'America',
    regionFr: 'Amérique',
    zones: [
      { city: 'New York', cityFr: 'New York', tz: 'America/New_York' },
      { city: 'Chicago', cityFr: 'Chicago', tz: 'America/Chicago' },
      { city: 'Mexico City', cityFr: 'Mexico', tz: 'America/Mexico_City' },
      { city: 'São Paulo', cityFr: 'São Paulo', tz: 'America/Sao_Paulo' },
      { city: 'Los Angeles', cityFr: 'Los Angeles', tz: 'America/Los_Angeles' },
    ],
  },
  {
    region: 'Asia',
    regionFr: 'Asie',
    zones: [
      { city: 'Dubai', cityFr: 'Dubaï', tz: 'Asia/Dubai' },
      { city: 'Kolkata', cityFr: 'Calcutta', tz: 'Asia/Kolkata' },
      { city: 'Bangkok', cityFr: 'Bangkok', tz: 'Asia/Bangkok' },
      { city: 'Singapore', cityFr: 'Singapour', tz: 'Asia/Singapore' },
      { city: 'Shanghai', cityFr: 'Shanghai', tz: 'Asia/Shanghai' },
      { city: 'Tokyo', cityFr: 'Tokyo', tz: 'Asia/Tokyo' },
    ],
  },
  {
    region: 'Europe',
    regionFr: 'Europe',
    zones: [
      { city: 'London', cityFr: 'Londres', tz: 'Europe/London' },
      { city: 'Paris', cityFr: 'Paris', tz: 'Europe/Paris' },
      { city: 'Berlin', cityFr: 'Berlin', tz: 'Europe/Berlin' },
      { city: 'Madrid', cityFr: 'Madrid', tz: 'Europe/Madrid' },
      { city: 'Amsterdam', cityFr: 'Amsterdam', tz: 'Europe/Amsterdam' },
      { city: 'Kyiv', cityFr: 'Kyiv', tz: 'Europe/Kyiv' },
    ],
  },
  {
    region: 'Oceania',
    regionFr: 'Océanie',
    zones: [
      { city: 'Sydney', cityFr: 'Sydney', tz: 'Australia/Sydney' },
      { city: 'Perth', cityFr: 'Perth', tz: 'Australia/Perth' },
      { city: 'Auckland', cityFr: 'Auckland', tz: 'Pacific/Auckland' },
    ],
  },
]

export function zoneCity(tz: string): string {
  for (const r of TIMEZONE_REGIONS) {
    const z = r.zones.find((x) => x.tz === tz)
    if (z) return z.city
  }
  return tz
}

export function zoneCityFr(tz: string): string {
  for (const r of TIMEZONE_REGIONS) {
    const z = r.zones.find((x) => x.tz === tz)
    if (z) return z.cityFr
  }
  return tz
}

export function zoneRegion(tz: string): string | null {
  for (const r of TIMEZONE_REGIONS) {
    if (r.zones.some((x) => x.tz === tz)) return r.region
  }
  return null
}
