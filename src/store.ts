import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  FormState,
  FsType,
  InstallerConfig,
  Lang,
  PackageConfig,
  Partition,
  PartitionConfig,
  PartitionDraft,
  StepId,
  UserConfig,
  VmConfig,
} from './types'
import { STEPS, STEP_INDEX, nextStep, prevStep } from './stepsMeta'
import { recommendedPartitions } from './export/plan'

/** A manual install starts with an empty disk: the student builds the table. */
function defaultPartitions(): Partition[] {
  return []
}

export const DEFAULT_FORM: FormState = {
  vm: {
    name: 'ubuntu-lab',
    ostype: 'Ubuntu_64',
    ramMB: 4096,
    cpus: 2,
    vramMB: 32,
    diskSizeMB: 32768,
    diskFormat: 'VDI',
    diskVariant: 'dynamic',
    isoPath: '',
    nicMode: 'nat',
  },
  partitioning: {
    mode: 'guided',
    scheme: 'GPT',
    partitions: defaultPartitions(),
  },
  packages: {
    desktop: 'gnome',
    groups: ['standard', 'development'],
    extra: ['vim', 'git'],
  },
  user: {
    username: 'student',
    hostname: 'ubuntu-lab',
    password: 'linux123',
  },
}

export const DEFAULT_INSTALLER: InstallerConfig = {
  language: 'en',
keyboard: 'us',
  region: 'Africa',
  timezone: 'Africa/Nairobi',
  fullName: 'Student User',
  confirmPassword: 'linux123',
  downloadUpdates: true,
  thirdParty: false,
}

function freshForm(): FormState {
  return {
    vm: { ...DEFAULT_FORM.vm },
    partitioning: { ...DEFAULT_FORM.partitioning, partitions: defaultPartitions() },
    packages: { ...DEFAULT_FORM.packages, groups: [...DEFAULT_FORM.packages.groups], extra: [...DEFAULT_FORM.packages.extra] },
    user: { ...DEFAULT_FORM.user },
  }
}

function freshInstaller(): InstallerConfig {
  return { ...DEFAULT_INSTALLER }
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `p-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

interface SimulatorStore {
  form: FormState
  installer: InstallerConfig
  step: StepId
  furthest: number
  loggedIn: boolean
  /** Report screenshots of finished steps (JPEG data URLs), kept in memory only. */
  shots: Partial<Record<StepId, string>>
  setShot: (step: StepId, dataUrl: string) => void
  /** Interface language (English or French). */
  lang: Lang
  setLang: (lang: Lang) => void
  setStep: (step: StepId) => void
  next: () => void
  back: () => void
  updateVm: (patch: Partial<VmConfig>) => void
  updatePartitioning: (patch: Partial<PartitionConfig>) => void
  addPartition: (data?: PartitionDraft) => string
  applyRecommendedLayout: () => void
  updatePartition: (id: string, patch: Partial<Partition>) => void
  removePartition: (id: string) => void
  updatePackages: (patch: Partial<PackageConfig>) => void
  updateUser: (patch: Partial<UserConfig>) => void
  updateInstaller: (patch: Partial<InstallerConfig>) => void
  login: () => void
  logout: () => void
  reset: () => void
}

export const useStore = create<SimulatorStore>()(
  persist(
    (set, get) => ({
      form: freshForm(),
      installer: freshInstaller(),
      step: 'welcome',
      furthest: 0,
      loggedIn: false,
      shots: {},
      lang: 'en',

      setShot: (step, dataUrl) => set((s) => (s.shots[step] === dataUrl ? s : { shots: { ...s.shots, [step]: dataUrl } })),

      setLang: (lang) => set({ lang }),

      setStep: (step) => set((s) => ({ step, furthest: Math.max(s.furthest, STEP_INDEX[step]) })),

      next: () => {
        const s = get()
        const to = nextStep(s.step, s.form.partitioning.mode)
        if (to) set({ step: to, furthest: Math.max(s.furthest, STEP_INDEX[to]) })
      },

      back: () => {
        const s = get()
        const to = prevStep(s.step, s.form.partitioning.mode)
        if (to) set({ step: to })
      },

      updateVm: (patch) => set((s) => ({ form: { ...s.form, vm: { ...s.form.vm, ...patch } } })),

      updatePartitioning: (patch) =>
        set((s) => {
          const prev = s.form.partitioning
          // The first time the student chooses manual mode, the disk is empty.
          const partitions = patch.mode === 'manual' && prev.mode !== 'manual' ? [] : prev.partitions
          return { form: { ...s.form, partitioning: { ...prev, ...patch, partitions } } }
        }),

      addPartition: (data) => {
        const id = newId()
        set((s) => {
          const parts = s.form.partitioning.partitions
          const used = new Set(parts.map((p) => p.mount.trim()))
          let mount = data?.mount.trim() ?? ['/home', '/var', '/boot', '/boot/efi', '/tmp'].find((m) => !used.has(m)) ?? ''
          let fstype: FsType = data?.fstype ?? (mount === '/boot/efi' ? 'fat32' : mount === 'swap' ? 'swap' : 'ext4')
          if (fstype === 'swap' || mount === 'swap') {
            mount = 'swap'
            fstype = 'swap'
          } else if (mount === '/boot/efi') {
            fstype = 'fat32'
          }
          const next: Partition = {
            id,
            mount,
            sizeGB: data?.sizeGB ?? 4,
            fstype,
          }
          return {
            form: {
              ...s.form,
              partitioning: { ...s.form.partitioning, partitions: [...parts, next] },
            },
          }
        })
        return id
      },

      applyRecommendedLayout: () =>
        set((s) => ({
          form: {
            ...s.form,
            partitioning: {
              ...s.form.partitioning,
              partitions: recommendedPartitions(s.form).map((p) => ({ ...p, id: newId() })),
            },
          },
        })),

      updatePartition: (id, patch) =>
        set((s) => ({
          form: {
            ...s.form,
            partitioning: {
              ...s.form.partitioning,
              partitions: s.form.partitioning.partitions.map((p) => {
                if (p.id !== id) return p
                const q: Partition = { ...p, ...patch }
                if (patch.fstype === 'swap' || patch.mount?.trim() === 'swap') {
                  q.mount = 'swap'
                  q.fstype = 'swap'
                } else if (q.mount.trim() === 'swap') {
                  q.fstype = 'swap'
                } else {
                  if (patch.fstype && patch.fstype !== 'fat32' && p.mount === 'swap') {
                    q.mount = ''
                  }
                  if (patch.mount?.trim() === '/boot/efi') q.fstype = 'fat32'
                }
                return q
              }),
            },
          },
        })),

      removePartition: (id) =>
        set((s) => ({
          form: {
            ...s.form,
            partitioning: {
              ...s.form.partitioning,
              partitions: s.form.partitioning.partitions.filter((p) => p.id !== id),
            },
          },
        })),

      updatePackages: (patch) => set((s) => ({ form: { ...s.form, packages: { ...s.form.packages, ...patch } } })),

      updateUser: (patch) => set((s) => ({ form: { ...s.form, user: { ...s.form.user, ...patch } } })),

      updateInstaller: (patch) => set((s) => ({ installer: { ...s.installer, ...patch } })),

      login: () => set({ loggedIn: true }),
      logout: () => set({ loggedIn: false }),

      reset: () => set({ form: freshForm(), installer: freshInstaller(), step: 'welcome', furthest: 0, loggedIn: false, shots: {} }),
    }),
    {
      name: 'osmith',
      version: 4,
      // Screenshots are large: keep them out of localStorage.
      partialize: (s) => ({
        form: s.form,
        installer: s.installer,
        step: s.step,
        furthest: s.furthest,
        loggedIn: s.loggedIn,
        lang: s.lang,
      }),
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Partial<SimulatorStore>
        const valid = typeof old.step === 'string' && STEPS.some((s) => s.id === old.step)
        const oldForm = old.form
        const state: Partial<SimulatorStore> = {
          ...old,
          step: valid ? old.step : 'welcome',
          // Version 4: interface language.
          lang: old.lang === 'fr' ? 'fr' : 'en',
          installer: { ...DEFAULT_INSTALLER, ...(old.installer ?? {}) },
          form: oldForm
            ? {
                ...oldForm,
                vm: { ...DEFAULT_FORM.vm, ...oldForm.vm },
                // Version 3: manual mode starts with an empty disk, and new disk fields exist.
                partitioning:
                  version < 3
                    ? { ...DEFAULT_FORM.partitioning, ...oldForm.partitioning, partitions: [] }
                    : { ...DEFAULT_FORM.partitioning, ...oldForm.partitioning },
              }
            : undefined,
        }
        return state as SimulatorStore
      },
    },
  ),
)
