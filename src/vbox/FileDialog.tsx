import { useState } from 'react'
import { DIRECTORIES, HOME_DIR, ISO_DIR, SIDEBAR_LOCATIONS, type FakeEntry } from '../data/fileSystem'
import { useT } from '../i18n'
import { DialogOverlay, vBtn, vInput, vPrimary } from './controls'
import {
  IconArrowLeft,
  IconArrowRight,
  IconChevronRight,
  IconDocument,
  IconDownload,
  IconFile,
  IconFolder,
  IconHome,
  IconSearch,
  VBoxLogo,
} from './icons'
import { WindowFrame } from './WindowFrame'

export function FileDialog({
  initialPath = ISO_DIR,
  onPick,
  onCancel,
}: {
  initialPath?: string
  onPick: (path: string) => void
  onCancel: () => void
}) {
  const [cwd, setCwd] = useState(initialPath)
  const [selected, setSelected] = useState<FakeEntry | null>(null)
  const { t } = useT()
  const entries = DIRECTORIES[cwd] ?? []
  const breadcrumbs = cwd.split('/').filter(Boolean)
  const canOpen = selected?.kind === 'file' && selected.iso

  function goTo(path: string) {
    if (DIRECTORIES[path]) {
      setCwd(path)
      setSelected(null)
    }
  }

  function openEntry(e: FakeEntry) {
    if (e.kind === 'folder') goTo(e.path)
    else if (e.iso) onPick(e.path)
  }

  function goUp() {
    if (cwd === HOME_DIR) return
    const parent = cwd.split('/').slice(0, -1).join('/')
    if (DIRECTORIES[parent]) goTo(parent)
  }

  function placeLabel(path: string, fallback: string): string {
    if (path === HOME_DIR) return t('Home', 'Accueil')
    if (path.endsWith('/Downloads')) return t('Downloads', 'Téléchargements')
    if (path.endsWith('/Documents')) return t('Documents', 'Documents')
    return fallback
  }

  return (
    <DialogOverlay z="z-50">
      <WindowFrame
        modal
        title={t('Select a virtual optical disk file', 'Sélectionner un fichier de disque optique virtuel')}
        icon={<VBoxLogo className="h-4 w-4" />}
        className="mx-auto max-w-2xl"
      >
        <div className="flex h-[440px] flex-col bg-white sm:h-[470px]">
          <div className="flex items-center gap-1.5 border-b border-slate-300 bg-[#f3f4f6] px-2 py-1.5">
            <button
              type="button"
              aria-label={t('Back', 'Retour')}
              onClick={goUp}
              disabled={cwd === HOME_DIR}
              className="rounded p-1 text-slate-600 transition hover:bg-slate-200 disabled:opacity-30"
            >
              <IconArrowLeft className="h-4 w-4" />
            </button>
            <span className="rounded p-1 text-slate-300" aria-hidden="true">
              <IconArrowRight className="h-4 w-4" />
            </span>
            <div
              className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden rounded-[4px] border border-slate-300 bg-white px-2 py-1 text-[12px] text-slate-700"
              aria-label={t('Current folder', 'Dossier actuel')}
            >
              <IconFolder className="h-3.5 w-3.5 shrink-0" />
              {breadcrumbs.map((part, i) => {
                const path = '/' + breadcrumbs.slice(0, i + 1).join('/')
                return (
                  <span key={path} className="flex min-w-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => goTo(path)}
                      disabled={!DIRECTORIES[path]}
                      className="truncate hover:underline disabled:no-underline"
                    >
                      {part}
                    </button>
                    {i < breadcrumbs.length - 1 ? (
                      <IconChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
                    ) : null}
                  </span>
                )
              })}
            </div>
            <span className="hidden items-center gap-1 rounded-[4px] border border-slate-300 bg-white px-2 py-1 text-[12px] text-slate-400 sm:flex">
              <IconSearch className="h-3.5 w-3.5" /> {t('Search', 'Rechercher')}
            </span>
          </div>

          <div className="flex min-h-0 flex-1">
            <nav className="w-32 shrink-0 space-y-0.5 border-r border-slate-200 bg-[#f7f8fa] p-1.5 sm:w-36" aria-label={t('Places', 'Emplacements')}>
              {SIDEBAR_LOCATIONS.map((loc) => {
                const Icon =
                  loc.path === HOME_DIR
                    ? IconHome
                    : loc.path.endsWith('/Downloads')
                      ? IconDownload
                      : loc.path.endsWith('/Documents')
                        ? IconDocument
                        : IconFolder
                return (
                  <button
                    key={loc.path}
                    type="button"
                    onClick={() => goTo(loc.path)}
                    className={`flex w-full items-center gap-2 rounded-[3px] px-2 py-1.5 text-left text-[12.5px] transition ${
                      cwd === loc.path
                        ? 'bg-[#cfe6fa] font-medium text-slate-900'
                        : 'text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="truncate">{placeLabel(loc.path, loc.label)}</span>
                  </button>
                )
              })}
            </nav>

            <div className="min-w-0 flex-1 overflow-auto" data-guide="file-list">
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-white text-[11px] text-slate-500 shadow-[inset_0_-1px_0_#e2e8f0]">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">{t('Name', 'Nom')}</th>
                    <th className="px-3 py-1.5 font-medium">{t('Size', 'Taille')}</th>
                    <th className="hidden px-3 py-1.5 font-medium sm:table-cell">{t('Modified', 'Modifié')}</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-3 py-12 text-center text-slate-400">
                        {t('This folder is empty', 'Ce dossier est vide')}
                      </td>
                    </tr>
                  ) : null}
                  {entries.map((e) => {
                    const isSel = selected?.path === e.path
                    const isFile = e.kind === 'file'
                    const selectable = e.kind === 'folder' || e.iso
                    return (
                      <tr
                        key={e.path}
                        onClick={() => selectable && setSelected(e)}
                        onDoubleClick={() => openEntry(e)}
                        className={`${selectable ? 'cursor-pointer' : 'cursor-default text-slate-400'} ${
                          isSel ? 'bg-[#cfe6fa]' : selectable ? 'hover:bg-slate-100' : ''
                        }`}
                      >
                        <td className="whitespace-nowrap px-3 py-1.5">
                          <span className="flex items-center gap-2">
                            {e.kind === 'folder' ? (
                              <IconFolder className="h-4 w-4 shrink-0" />
                            ) : (
                              <IconFile className="h-4 w-4 shrink-0" />
                            )}
                            <span>{e.name}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-1.5 text-slate-500">
                          {isFile ? e.size : '—'}
                        </td>
                        <td className="hidden whitespace-nowrap px-3 py-1.5 text-slate-500 sm:table-cell">
                          {isFile ? e.modified : ''}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-300 bg-[#f3f4f6] px-3 py-2.5">
            <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
              <label className="flex items-center gap-2 text-[12.5px] text-slate-700">
                <span className="shrink-0">{t('Name:', 'Nom :')}</span>
                <input
                  className={vInput}
                  readOnly
                  tabIndex={-1}
                  value={selected?.kind === 'file' ? selected.name : ''}
                  placeholder={t('Select an ISO file', 'Choisissez un fichier ISO')}
                />
              </label>
              <select className={`${vInput} sm:w-56`} disabled value="iso" aria-label={t('File type', 'Type de fichier')}>
                <option value="iso">{t('Virtual Optical Disk File (*.iso)', 'Fichier de disque optique virtuel (*.iso)')}</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="hidden text-[11.5px] text-slate-500 sm:block">
                {selected?.kind === 'file' && !selected.iso
                  ? t('Only .iso files can be opened. This file is a checksum list.', "Seuls les fichiers .iso peuvent être ouverts. Ce fichier est une liste de sommes de contrôle.")
                  : t('Click a file to select it. Double-click to open it.', "Cliquez sur un fichier pour le sélectionner. Double-cliquez pour l'ouvrir.")}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className={vBtn} onClick={onCancel}>
                  {t('Cancel', 'Annuler')}
                </button>
                <button
                  type="button"
                  className={vPrimary}
                  disabled={!canOpen}
                  onClick={() => {
                    if (selected?.kind === 'file' && selected.iso) onPick(selected.path)
                  }}
                >
                  {t('Open', 'Ouvrir')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </WindowFrame>
    </DialogOverlay>
  )
}
