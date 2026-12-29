export type Lang = 'en' | 'fr'
export type NicMode = 'nat' | 'bridged' | 'hostonly'
export type PartitionMode = 'guided' | 'manual'
export type Scheme = 'MBR' | 'GPT'
export type FsType = 'ext4' | 'xfs' | 'btrfs' | 'fat32' | 'swap'
export type DiskFormat = 'VDI' | 'VHD' | 'VMDK'
export type DiskVariant = 'dynamic' | 'fixed'
export type DesktopEnv = 'gnome' | 'kde' | 'xfce' | 'minimal' | 'server'

export interface Partition {
  id: string
  mount: string
  sizeGB: number
  fstype: FsType
}

export interface PartitionDraft {
  mount: string
  sizeGB: number
  fstype: FsType
}

export interface VmConfig {
  name: string
  ostype: string
  ramMB: number
  cpus: number
  vramMB: number
  diskSizeMB: number
  diskFormat: DiskFormat
  diskVariant: DiskVariant
  isoPath: string
  nicMode: NicMode
}

export interface PackageConfig {
  desktop: DesktopEnv
  groups: string[]
  extra: string[]
}

export interface UserConfig {
  username: string
  hostname: string
  password: string
}

export interface PartitionConfig {
  mode: PartitionMode
  scheme: Scheme
  partitions: Partition[]
}

/** Choices made inside the Linux installer. They are not part of the exported form model. */
export interface InstallerConfig {
  language: string
  keyboard: string
  region: string
  timezone: string
  fullName: string
  confirmPassword: string
  downloadUpdates: boolean
  thirdParty: boolean
}

export interface FormState {
  vm: VmConfig
  partitioning: PartitionConfig
  packages: PackageConfig
  user: UserConfig
}

export type StepId =
  | 'welcome'
  | 'vm'
  | 'hardware'
  | 'disk'
  | 'display'
  | 'iso'
  | 'network'
  | 'boot'
  | 'language'
  | 'keyboard'
  | 'region'
  | 'packages'
  | 'updates'
  | 'partitionMode'
  | 'partitionGuided'
  | 'partitionManual'
  | 'partitionConfirm'
  | 'user'
  | 'review'
  | 'install'
  | 'login'
  | 'desktop'
