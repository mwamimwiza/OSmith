import type { DiskFormat, FormState, Partition, PartitionDraft } from '../types'

export function formatGB(value: number): string {
  if (!Number.isFinite(value)) return '0'
  const s = (Math.round(value * 100) / 100).toFixed(2).replace(/\.?0+$/, '')
  return s === '' ? '0' : s
}

export function formatMB(mb: number): string {
  if (mb >= 1024) return `${formatGB(mb / 1024)} GB`
  return `${mb} MB`
}

export function diskCapacityGB(form: FormState): number {
  return form.vm.diskSizeMB / 1024
}

/** File extension for a virtual disk format. */
export function diskExt(format: DiskFormat): string {
  return format === 'VHD' ? 'vhd' : format === 'VMDK' ? 'vmdk' : 'vdi'
}

/**
 * The recommended layout for this machine: EFI (GPT only), swap, root and home.
 * Guided mode and the manual-mode recommendation both use it.
 */
export function recommendedPartitions(form: FormState): PartitionDraft[] {
  const capacity = Math.floor(form.vm.diskSizeMB / 1024)
  const parts: PartitionDraft[] = []
  let remaining = capacity

  if (form.partitioning.scheme === 'GPT') {
    parts.push({ mount: '/boot/efi', sizeGB: 1, fstype: 'fat32' })
    remaining -= 1
  }

  const ramGB = form.vm.ramMB / 1024
  const swapRule = ramGB <= 2 ? ramGB * 2 : ramGB <= 8 ? ramGB : 4
  let swap = Math.max(1, Math.round(swapRule))
  swap = Math.min(swap, Math.max(1, Math.floor(remaining / 2)))
  parts.push({ mount: 'swap', sizeGB: swap, fstype: 'swap' })
  remaining -= swap

  const root = Math.max(1, Math.round(remaining * 0.5))
  const home = Math.max(0, remaining - root)
  parts.push({ mount: '/', sizeGB: root, fstype: 'ext4' })
  if (home > 0) parts.push({ mount: '/home', sizeGB: home, fstype: 'ext4' })

  return parts
}

/** Partitions the installer would create in guided mode. */
export function guidedPartitions(form: FormState): Partition[] {
  return recommendedPartitions(form).map((p, i) => ({ ...p, id: `guided-${i + 1}` }))
}

/** Partitions used by the summary, the installer log and the exports. */
export function effectivePartitions(form: FormState): Partition[] {
  if (form.partitioning.mode === 'guided') return guidedPartitions(form)
  return form.partitioning.partitions.filter((p) => p.sizeGB > 0 && p.mount.trim() !== '')
}

export function partitionTotalGB(parts: Partition[]): number {
  return parts.reduce((sum, p) => (Number.isFinite(p.sizeGB) && p.sizeGB > 0 ? sum + p.sizeGB : sum), 0)
}

export function slugify(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'linux-vm'
  )
}
