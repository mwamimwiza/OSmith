import type { Lang } from '../types'
import { tr } from '../i18n'

export type FakeEntry =
  | { kind: 'folder'; name: string; path: string }
  | { kind: 'file'; name: string; path: string; iso: boolean; size: string; modified: string }

export const HOME_DIR = '/home/student'
export const ISO_DIR = '/home/student/isos'

/** Sidebar places of the fake file dialog. The folder name is not translated. */
export const SIDEBAR_LOCATIONS = [
  { label: 'Home', labelFr: 'Dossier personnel', path: HOME_DIR },
  { label: 'Downloads', labelFr: 'Téléchargements', path: `${HOME_DIR}/Downloads` },
  { label: 'Documents', labelFr: 'Documents', path: `${HOME_DIR}/Documents` },
  { label: 'isos', labelFr: 'isos', path: ISO_DIR },
]

export function sidebarLabel(loc: { label: string; labelFr: string }, lang: Lang): string {
  return tr(lang, loc.label, loc.labelFr)
}

export const DIRECTORIES: Record<string, FakeEntry[]> = {
  [HOME_DIR]: [
    { kind: 'folder', name: 'Documents', path: `${HOME_DIR}/Documents` },
    { kind: 'folder', name: 'Downloads', path: `${HOME_DIR}/Downloads` },
    { kind: 'folder', name: 'isos', path: ISO_DIR },
  ],
  [`${HOME_DIR}/Downloads`]: [],
  [`${HOME_DIR}/Documents`]: [],
  [ISO_DIR]: [
    {
      kind: 'file',
      name: 'ubuntu-24.04-desktop-amd64.iso',
      path: `${ISO_DIR}/ubuntu-24.04-desktop-amd64.iso`,
      iso: true,
      size: '5.1 GB',
      modified: '25 Apr 2024  18:42',
    },
    {
      kind: 'file',
      name: 'debian-12.5.0-amd64-DVD-1.iso',
      path: `${ISO_DIR}/debian-12.5.0-amd64-DVD-1.iso`,
      iso: true,
      size: '3.7 GB',
      modified: '10 Feb 2024  11:05',
    },
    {
      kind: 'file',
      name: 'Fedora-Workstation-Live-x86_64-40-1.14.iso',
      path: `${ISO_DIR}/Fedora-Workstation-Live-x86_64-40-1.14.iso`,
      iso: true,
      size: '2.3 GB',
      modified: '23 Apr 2024  20:17',
    },
    {
      kind: 'file',
      name: 'archlinux-2024.06.01-x86_64.iso',
      path: `${ISO_DIR}/archlinux-2024.06.01-x86_64.iso`,
      iso: true,
      size: '1.2 GB',
      modified: '01 Jun 2024  09:03',
    },
    {
      kind: 'file',
      name: 'linux-64.iso',
      path: `${ISO_DIR}/linux-64.iso`,
      iso: true,
      size: '1.0 GB',
      modified: '15 Mar 2024  14:30',
    },
    {
      kind: 'file',
      name: 'SHA256SUMS.txt',
      path: `${ISO_DIR}/SHA256SUMS.txt`,
      iso: false,
      size: '4.1 kB',
      modified: '01 Jun 2024  09:04',
    },
  ],
}
