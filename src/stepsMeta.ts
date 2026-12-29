import type { Lang, PartitionMode, StepId } from './types'
import { tr } from './i18n'

export interface StepMeta {
  id: StepId
  label: string
  labelFr: string
  phase: string
  phaseFr: string
}

export const STEPS: StepMeta[] = [
  { id: 'welcome', label: 'Welcome', labelFr: 'Bienvenue', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'vm', label: 'Name & OS', labelFr: 'Nom et système', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'hardware', label: 'Hardware', labelFr: 'Matériel', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'disk', label: 'Virtual hard disk', labelFr: 'Disque dur virtuel', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'display', label: 'Display', labelFr: 'Affichage', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'iso', label: 'ISO image', labelFr: 'Image ISO', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'network', label: 'Network', labelFr: 'Réseau', phase: 'VirtualBox', phaseFr: 'VirtualBox' },
  { id: 'boot', label: 'Boot menu', labelFr: 'Menu de démarrage', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'language', label: 'Language', labelFr: 'Langue', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'keyboard', label: 'Keyboard', labelFr: 'Clavier', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'region', label: 'Region', labelFr: 'Région', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'packages', label: 'Software', labelFr: 'Logiciels', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'updates', label: 'Updates', labelFr: 'Mises à jour', phase: 'Installer', phaseFr: 'Installateur' },
  {
    id: 'partitionMode',
    label: 'Installation type',
    labelFr: "Type d'installation",
    phase: 'Installer',
    phaseFr: 'Installateur',
  },
  { id: 'partitionGuided', label: 'Erase disk', labelFr: 'Effacer le disque', phase: 'Installer', phaseFr: 'Installateur' },
  {
    id: 'partitionManual',
    label: 'Manual partitioning',
    labelFr: 'Partitionnement manuel',
    phase: 'Installer',
    phaseFr: 'Installateur',
  },
  {
    id: 'partitionConfirm',
    label: 'Confirm disk',
    labelFr: 'Confirmer le disque',
    phase: 'Installer',
    phaseFr: 'Installateur',
  },
  { id: 'user', label: 'User account', labelFr: 'Compte utilisateur', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'review', label: 'Summary', labelFr: 'Récapitulatif', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'install', label: 'Install', labelFr: 'Installer', phase: 'Installer', phaseFr: 'Installateur' },
  { id: 'login', label: 'Login', labelFr: 'Connexion', phase: 'Finish', phaseFr: 'Fin' },
  { id: 'desktop', label: 'Desktop & export', labelFr: 'Bureau et export', phase: 'Finish', phaseFr: 'Fin' },
]

/** Step label in the given language. */
export function stepLabel(meta: StepMeta, lang: Lang): string {
  return tr(lang, meta.label, meta.labelFr)
}

/** Phase label in the given language. */
export function stepPhase(meta: StepMeta, lang: Lang): string {
  return tr(lang, meta.phase, meta.phaseFr)
}

export const STEP_INDEX: Record<StepId, number> = STEPS.reduce(
  (acc, s, i) => {
    acc[s.id] = i
    return acc
  },
  {} as Record<StepId, number>,
)

/** Next step in the flow. The disk setup has two branches: guided and manual. */
const NEXT: Partial<Record<StepId, StepId>> = {
  welcome: 'vm',
  vm: 'hardware',
  hardware: 'disk',
  disk: 'display',
  display: 'iso',
  iso: 'network',
  network: 'boot',
  boot: 'language',
  language: 'keyboard',
  keyboard: 'region',
  region: 'packages',
  packages: 'updates',
  updates: 'partitionMode',
  partitionGuided: 'partitionConfirm',
  partitionManual: 'partitionConfirm',
  partitionConfirm: 'user',
  user: 'review',
  review: 'install',
  install: 'login',
  login: 'desktop',
}

const BACK: Partial<Record<StepId, StepId>> = {
  vm: 'welcome',
  hardware: 'vm',
  disk: 'hardware',
  display: 'disk',
  iso: 'display',
  network: 'iso',
  boot: 'network',
  language: 'network',
  keyboard: 'language',
  region: 'keyboard',
  packages: 'region',
  updates: 'packages',
  partitionMode: 'updates',
  partitionGuided: 'partitionMode',
  partitionManual: 'partitionMode',
  user: 'partitionConfirm',
  review: 'user',
  install: 'review',
  login: 'install',
  desktop: 'login',
}

export function nextStep(step: StepId, mode: PartitionMode): StepId | null {
  if (step === 'partitionMode') return mode === 'guided' ? 'partitionGuided' : 'partitionManual'
  return NEXT[step] ?? null
}

export function prevStep(step: StepId, mode: PartitionMode): StepId | null {
  if (step === 'partitionConfirm') return mode === 'guided' ? 'partitionGuided' : 'partitionManual'
  return BACK[step] ?? null
}

/** Number of arrows in the guide tour. The two disk branches share one number. */
export const GUIDE_TOTAL = 19

const GUIDE_NO: Partial<Record<StepId, number>> = {
  welcome: 1,
  vm: 2,
  hardware: 3,
  disk: 4,
  display: 5,
  iso: 6,
  network: 7,
  boot: 8,
  language: 9,
  keyboard: 10,
  region: 11,
  packages: 12,
  updates: 13,
  partitionMode: 14,
  partitionGuided: 15,
  partitionManual: 15,
  partitionConfirm: 16,
  user: 17,
  review: 18,
  login: 19,
}

/** Label for the guide card, for example "3 of 19" or "3 sur 19". */
export function guideStep(step: StepId, lang: Lang = 'en'): string | undefined {
  const n = GUIDE_NO[step]
  if (!n) return undefined
  return lang === 'fr' ? `${n} sur ${GUIDE_TOTAL}` : `${n} of ${GUIDE_TOTAL}`
}
