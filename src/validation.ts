import type { FormState, Lang, PackageConfig, StepId, UserConfig, VmConfig } from './types'
import { diskCapacityGB, formatGB } from './export/plan'
import { tr } from './i18n'

export function vmNameError(name: string, lang: Lang = 'en'): string | null {
  const n = name.trim()
  if (!n) return tr(lang, 'Enter a name for the virtual machine.', 'Entrez un nom pour la machine virtuelle.')
  if (n.length > 40) return tr(lang, 'Use 40 characters or fewer.', 'Utilisez 40 caractères au maximum.')
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._-]*$/.test(n)) {
    return tr(
      lang,
      'Use letters, numbers, spaces, dots, dashes or underscores. Start with a letter or a number.',
      'Utilisez des lettres, des chiffres, des espaces, des points, des tirets ou des traits de soulignement. Commencez par une lettre ou un chiffre.',
    )
  }
  return null
}

export interface HardwareErrors {
  ram?: string
  cpus?: string
  vram?: string
  disk?: string
}

export function hardwareErrors(vm: VmConfig, lang: Lang = 'en'): HardwareErrors {
  const e: HardwareErrors = {}
  if (!Number.isInteger(vm.ramMB) || vm.ramMB < 512 || vm.ramMB > 16384) {
    e.ram = tr(lang, 'Use between 512 MB and 16 GB of RAM.', 'Utilisez entre 512 Mo et 16 Go de RAM.')
  }
  if (!Number.isInteger(vm.cpus) || vm.cpus < 1 || vm.cpus > 16) {
    e.cpus = tr(lang, 'Use between 1 and 16 virtual CPUs.', 'Utilisez entre 1 et 16 processeurs virtuels.')
  }
  if (!Number.isInteger(vm.vramMB) || vm.vramMB < 16 || vm.vramMB > 128 || vm.vramMB % 16 !== 0) {
    e.vram = tr(
      lang,
      'Choose 16–128 MB of video memory (steps of 16 MB).',
      'Choisissez entre 16 et 128 Mo de mémoire vidéo (par pas de 16 Mo).',
    )
  }
  if (!Number.isInteger(vm.diskSizeMB) || vm.diskSizeMB < 4096 || vm.diskSizeMB > 1048576) {
    e.disk = tr(lang, 'Use a disk between 4 GB and 1024 GB.', 'Utilisez un disque entre 4 Go et 1024 Go.')
  }
  return e
}

export function isoError(path: string, lang: Lang = 'en'): string | null {
  const p = path.trim()
  if (!p) {
    return tr(
      lang,
      'Enter the path to the ISO file on your host machine.',
      "Entrez le chemin du fichier ISO sur votre machine hôte.",
    )
  }
  if (!/\.iso$/i.test(p)) {
    return tr(
      lang,
      'The file must be an ISO image (the name must end with .iso).',
      'Le fichier doit être une image ISO (le nom doit finir par .iso).',
    )
  }
  return null
}

export function isoWarnings(path: string, lang: Lang = 'en'): string[] {
  const w: string[] = []
  const p = path.trim()
  if (!p) return w
  if (/\s/.test(p)) {
    w.push(
      tr(
        lang,
        'The path contains spaces. Quote the path in shell commands (the generated scripts do this for you).',
        'Le chemin contient des espaces. Mettez le chemin entre guillemets dans les commandes du shell (les scripts générés le font pour vous).',
      ),
    )
  }
  if (!p.startsWith('/') && !/^[A-Za-z]:[\\/]/.test(p)) {
    w.push(
      tr(
        lang,
        'Use a full path, for example /home/student/isos/ubuntu.iso.',
        'Utilisez un chemin complet, par exemple /home/student/isos/ubuntu.iso.',
      ),
    )
  }
  if (/["'$`\\]/.test(p)) {
    w.push(
      tr(
        lang,
        'The path contains special characters. Check that the generated scripts quote it correctly.',
        'Le chemin contient des caractères spéciaux. Vérifiez que les scripts générés le mettent correctement entre guillemets.',
      ),
    )
  }
  return w
}

export interface PartitionIssues {
  errors: string[]
  warnings: string[]
}

export function partitionIssues(form: FormState, lang: Lang = 'en'): PartitionIssues {
  const errors: string[] = []
  const warnings: string[] = []
  const capacity = diskCapacityGB(form)

  if (form.partitioning.mode === 'guided') {
    if (capacity < 4) {
      errors.push(
        tr(
          lang,
          'Guided partitioning needs a disk of at least 4 GB. Increase the disk size in the Hard disk step.',
          'Le partitionnement guidé demande un disque de 4 Go au minimum. Augmentez la taille du disque à l’étape Disque dur.',
        ),
      )
    } else if (form.partitioning.scheme === 'GPT' && capacity < 8) {
      errors.push(
        tr(
          lang,
          'Guided partitioning with GPT needs a disk of at least 8 GB. Increase the disk size in the Hard disk step.',
          'Le partitionnement guidé avec GPT demande un disque de 8 Go au minimum. Augmentez la taille du disque à l’étape Disque dur.',
        ),
      )
    }
    return { errors, warnings }
  }

  const parts = form.partitioning.partitions
  if (parts.length === 0) {
    errors.push(
      tr(
        lang,
        'Add at least one partition. The root partition (/) is required.',
        'Ajoutez au moins une partition. La partition racine (/) est obligatoire.',
      ),
    )
    return { errors, warnings }
  }

  const seen = new Map<string, number>()
  let total = 0
  let hasRoot = false
  let hasEfi = false

  parts.forEach((p, i) => {
    const n = i + 1
    const mount = p.mount.trim()

    if (!mount) {
      errors.push(
        tr(
          lang,
          `Partition ${n}: enter a mount point (for example / or /home) or "swap".`,
          `Partition ${n} : entrez un point de montage (par exemple / ou /home) ou « swap ».`,
        ),
      )
    } else if (mount !== 'swap' && !mount.startsWith('/')) {
      errors.push(
        tr(
          lang,
          `Partition ${n}: a mount point must start with / (or be "swap").`,
          `Partition ${n} : un point de montage doit commencer par / (ou être « swap »).`,
        ),
      )
    }

    if (mount === '/') {
      hasRoot = true
      if (p.fstype === 'swap') {
        errors.push(
          tr(
            lang,
            'The root partition / cannot use the swap file system.',
            'La partition racine / ne peut pas utiliser le système de fichiers swap.',
          ),
        )
      }
    }
    if (p.fstype === 'swap' && mount !== 'swap') {
      errors.push(
        tr(
          lang,
          `Partition ${n}: the swap file system must use the mount name "swap".`,
          `Partition ${n} : le système de fichiers swap doit utiliser le nom de montage « swap ».`,
        ),
      )
    }
    if (mount === '/boot/efi') {
      hasEfi = true
      if (p.fstype !== 'fat32') {
        errors.push(
          tr(
            lang,
            'Partition /boot/efi: use the fat32 file system (EFI system partition).',
            'Partition /boot/efi : utilisez le système de fichiers fat32 (partition système EFI).',
          ),
        )
      }
    }

    if (mount) {
      const key = mount === 'swap' ? 'swap' : mount.replace(/\/+$/, '') || '/'
      if (seen.has(key)) {
        errors.push(
          tr(lang, `Mount point ${key} is used more than once.`, `Le point de montage ${key} est utilisé plusieurs fois.`),
        )
      } else seen.set(key, i)
    }

    if (!Number.isFinite(p.sizeGB) || p.sizeGB <= 0) {
      errors.push(
        tr(lang, `Partition ${n}: the size must be greater than 0 GB.`, `Partition ${n} : la taille doit être supérieure à 0 Go.`),
      )
    } else {
      total += p.sizeGB
    }
  })

  if (!hasRoot) {
    errors.push(
      tr(
        lang,
        'Add a partition mounted at / (the root file system). Linux cannot start without it.',
        'Ajoutez une partition montée sur / (le système de fichiers racine). Linux ne peut pas démarrer sans elle.',
      ),
    )
  }
  if (total > capacity + 1e-6) {
    errors.push(
      tr(
        lang,
        `The partitions use ${formatGB(total)} GB, but the virtual disk has only ${formatGB(capacity)} GB. Make the disk larger or the partitions smaller.`,
        `Les partitions utilisent ${formatGB(total)} Go, mais le disque virtuel ne fait que ${formatGB(capacity)} Go. Agrandissez le disque ou réduisez les partitions.`,
      ),
    )
  }

  const root = parts.find((p) => p.mount.trim() === '/')
  if (root && root.sizeGB > 0 && root.sizeGB < 10) {
    warnings.push(
      tr(
        lang,
        'A root partition smaller than 10 GB fills up quickly on a desktop system.',
        'Une partition racine de moins de 10 Go se remplit vite sur un système de bureau.',
      ),
    )
  }
  if (form.partitioning.scheme === 'MBR' && hasEfi) {
    warnings.push(
      tr(
        lang,
        'MBR disks start in legacy BIOS mode. /boot/efi is only used with UEFI and GPT.',
        'Les disques MBR démarrent en mode BIOS hérité. /boot/efi ne sert qu’avec UEFI et GPT.',
      ),
    )
  }
  if (form.partitioning.scheme === 'MBR' && parts.length > 4) {
    warnings.push(
      tr(
        lang,
        'An MBR disk supports up to 4 primary partitions. With more partitions the installer must use logical partitions inside an extended partition. GPT is simpler for many partitions.',
        'Un disque MBR accepte jusqu’à 4 partitions principales. Avec plus de partitions, l’installateur doit utiliser des partitions logiques dans une partition étendue. GPT est plus simple pour beaucoup de partitions.',
      ),
    )
  }

  return { errors, warnings }
}

export interface UserErrors {
  username?: string
  hostname?: string
  password?: string
  confirm?: string
}

export function userErrors(user: UserConfig, confirm?: string, lang: Lang = 'en'): UserErrors {
  const e: UserErrors = {}

  if (!user.username) {
    e.username = tr(lang, 'Enter a user name.', 'Entrez un nom d’utilisateur.')
  } else if (!/^[a-z_][a-z0-9_-]{0,31}$/.test(user.username)) {
    e.username = tr(
      lang,
      'Use 1–32 lowercase letters, digits, "_" or "-". Start with a letter or "_".',
      'Utilisez 1 à 32 lettres minuscules, chiffres, « _ » ou « - ». Commencez par une lettre ou « _ ».',
    )
  } else if (user.username === 'root') {
    e.username = tr(
      lang,
      'Do not use "root" as the daily account. Create a normal user with sudo rights instead.',
      'N’utilisez pas « root » comme compte quotidien. Créez plutôt un utilisateur normal avec les droits sudo.',
    )
  }

  if (!user.hostname) {
    e.hostname = tr(lang, 'Enter a host name.', 'Entrez un nom d’hôte.')
  } else if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(user.hostname)) {
    e.hostname = tr(
      lang,
      'Use 1–63 lowercase letters, digits or "-". Do not start or end with "-".',
      'Utilisez 1 à 63 lettres minuscules, chiffres ou « - ». Ne commencez pas et ne finissez pas par « - ».',
    )
  }

  if (!user.password) {
    e.password = tr(lang, 'Enter a password.', 'Entrez un mot de passe.')
  } else if (user.password.length < 6) {
    e.password = tr(lang, 'Use at least 6 characters.', 'Utilisez au moins 6 caractères.')
  } else if (user.password === user.username) {
    e.password = tr(
      lang,
      'Do not use the same text as the user name.',
      'N’utilisez pas le même texte que le nom d’utilisateur.',
    )
  }

  if (confirm !== undefined) {
    if (!confirm) {
      e.confirm = tr(lang, 'Type the password again to confirm it.', 'Tapez le mot de passe à nouveau pour le confirmer.')
    } else if (user.password && confirm !== user.password) {
      e.confirm = tr(lang, 'The two passwords do not match.', 'Les deux mots de passe ne correspondent pas.')
    }
  }

  return e
}

export function fullNameError(name: string, lang: Lang = 'en'): string | null {
  const n = name.trim()
  if (!n) return tr(lang, 'Enter your name.', 'Entrez votre nom.')
  if (n.length > 60) return tr(lang, 'Use 60 characters or fewer.', 'Utilisez 60 caractères au maximum.')
  return null
}

export type PasswordScore = 0 | 1 | 2 | 3 | 4

export function passwordScore(pw: string): PasswordScore {
  if (!pw) return 0
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++
  return Math.min(4, score) as PasswordScore
}

export function passwordLabel(score: PasswordScore, lang: Lang = 'en'): string {
  const en = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
  const fr = ['Trop court', 'Faible', 'Moyen', 'Bon', 'Fort']
  return tr(lang, en[score], fr[score])
}

export function packageNameError(name: string, lang: Lang = 'en'): string | null {
  const n = name.trim()
  if (!n) return tr(lang, 'Enter a package name.', 'Entrez un nom de paquet.')
  if (!/^[a-z0-9][a-z0-9+.-]*$/.test(n)) {
    return tr(
      lang,
      'Use lowercase letters, digits, "+", "." or "-" (for example python3 or neovim).',
      'Utilisez des lettres minuscules, des chiffres, « + », « . » ou « - » (par exemple python3 ou neovim).',
    )
  }
  return null
}

export function packagesErrors(pkg: PackageConfig, lang: Lang = 'en'): string[] {
  const errors: string[] = []
  const valid = ['gnome', 'kde', 'xfce', 'minimal', 'server']
  if (!valid.includes(pkg.desktop)) {
    errors.push(tr(lang, 'Choose a desktop option.', 'Choisissez une option de bureau.'))
  }
  for (const name of pkg.extra) {
    const err = packageNameError(name, lang)
    if (err) errors.push(tr(lang, `Package "${name}": ${err}`, `Paquet « ${name} » : ${err}`))
  }
  return errors
}

const REVIEW_STEPS: StepId[] = [
  'vm',
  'hardware',
  'disk',
  'display',
  'iso',
  'network',
  'packages',
  'user',
  'partitionConfirm',
]

/** First problem that blocks the step, or null when the step is valid. */
export function stepIssue(
  step: StepId,
  form: FormState,
  confirmPassword?: string,
  lang: Lang = 'en',
): string | null {
  switch (step) {
    case 'vm':
      return vmNameError(form.vm.name, lang)
    case 'hardware': {
      const e = hardwareErrors(form.vm, lang)
      return e.ram ?? e.cpus ?? null
    }
    case 'disk':
      return hardwareErrors(form.vm, lang).disk ?? null
    case 'display':
      return hardwareErrors(form.vm, lang).vram ?? null
    case 'iso':
      return isoError(form.vm.isoPath, lang)
    case 'packages':
      return packagesErrors(form.packages, lang)[0] ?? null
    case 'user': {
      const e = userErrors(form.user, confirmPassword, lang)
      return e.username ?? e.hostname ?? e.password ?? e.confirm ?? null
    }
    case 'partitionGuided':
    case 'partitionManual':
    case 'partitionConfirm':
      return partitionIssues(form, lang).errors[0] ?? null
    case 'review':
      for (const s of REVIEW_STEPS) {
        const issue = stepIssue(s, form, confirmPassword, lang)
        if (issue) return issue
      }
      return null
    default:
      return null
  }
}

export function isStepValid(step: StepId, form: FormState, confirmPassword?: string, lang: Lang = 'en'): boolean {
  return stepIssue(step, form, confirmPassword, lang) === null
}
