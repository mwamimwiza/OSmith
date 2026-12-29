import { useState, type FormEvent } from 'react'
import { FSTYPES, FSTYPE_INFO, MOUNT_INFO, MOUNT_SUGGESTIONS } from '../data/catalog'
import { formatGB } from '../export/plan'
import { useT } from '../i18n'
import type { FsType, PartitionDraft } from '../types'
import { DialogOverlay, vBtn, vInput, vPrimary } from '../vbox/controls'
import { Tux } from '../vbox/icons'
import { WindowFrame } from '../vbox/WindowFrame'

function normalize(d: PartitionDraft): PartitionDraft {
  const mount = d.mount.trim()
  if (mount === 'swap' || d.fstype === 'swap') return { mount: 'swap', sizeGB: d.sizeGB, fstype: 'swap' }
  if (mount === '/boot/efi') return { mount, sizeGB: d.sizeGB, fstype: 'fat32' }
  return { mount, sizeGB: d.sizeGB, fstype: d.fstype }
}

export function PartitionDialog({
  mode,
  initial,
  deviceIndex,
  freeGB,
  onOk,
  onCancel,
}: {
  mode: 'create' | 'edit'
  initial: PartitionDraft
  deviceIndex: number
  freeGB: number
  onOk: (draft: PartitionDraft) => void
  onCancel: () => void
}) {
  const { t } = useT()
  const [mount, setMount] = useState(initial.mount)
  const [size, setSize] = useState(String(initial.sizeGB))
  const [fstype, setFstype] = useState<FsType>(initial.fstype)
  const [error, setError] = useState<string | null>(null)
  const mountInfo = MOUNT_INFO[mount.trim()]
  const fsInfo = FSTYPE_INFO[fstype]

  function changeMount(v: string) {
    setError(null)
    setMount(v)
    if (v.trim() === 'swap') setFstype('swap')
    else if (v.trim() === '/boot/efi') setFstype('fat32')
    else if (fstype === 'swap') setFstype('ext4')
  }

  function changeFs(v: FsType) {
    setError(null)
    setFstype(v)
    if (v === 'swap') setMount('swap')
    else if (mount.trim() === 'swap') setMount('')
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const m = mount.trim()
    const s = Number(size)
    if (!m) {
      setError(
        t(
          'Enter a mount point, for example / or /home. Use "swap" for a swap partition.',
          'Entrez un point de montage, par exemple / ou /home. Utilisez « swap » pour une partition d’échange.',
        ),
      )
      return
    }
    if (m !== 'swap' && !m.startsWith('/')) {
      setError(
        t(
          'A mount point must start with / (or be "swap").',
          'Un point de montage doit commencer par / (ou être « swap »).',
        ),
      )
      return
    }
    if (!Number.isFinite(s) || s <= 0) {
      setError(t('Enter a size greater than 0 GB.', 'Entrez une taille supérieure à 0 Go.'))
      return
    }
    if (s > freeGB + 1e-6) {
      setError(
        t(
          `This partition is larger than the free space (${formatGB(Math.max(0, freeGB))} GB).`,
          `Cette partition est plus grande que l’espace libre (${formatGB(Math.max(0, freeGB))} Go).`,
        ),
      )
      return
    }
    onOk(normalize({ mount: m, sizeGB: Math.round(s * 100) / 100, fstype }))
  }

  return (
    <DialogOverlay z="z-50">
      <WindowFrame
        modal
        title={
          mode === 'create'
            ? t('Create partition', 'Créer une partition')
            : t(`Edit partition /dev/sda${deviceIndex}`, `Modifier la partition /dev/sda${deviceIndex}`)
        }
        icon={<Tux className="h-4 w-4" />}
        className="mx-auto max-w-md"
      >
        <form onSubmit={submit}>
          <div className="space-y-3 bg-white p-4">
            <p className="text-[12.5px] leading-relaxed text-slate-600">
              {mode === 'create'
                ? t(
                    `New partition /dev/sda${deviceIndex} on the virtual disk.`,
                    `Nouvelle partition /dev/sda${deviceIndex} sur le disque virtuel.`,
                  )
                : t(
                    `Partition /dev/sda${deviceIndex} on the virtual disk.`,
                    `Partition /dev/sda${deviceIndex} sur le disque virtuel.`,
                  )}{' '}
              {t('Space available for it:', 'Espace disponible :')}{' '}
              <strong className="font-semibold text-slate-900">{formatGB(Math.max(0, freeGB))} GB</strong>.
            </p>

            <div>
              <label htmlFor="pd-mount" className="mb-1 block text-[12.5px] font-medium text-slate-700">
                {t('Mount point', 'Point de montage')}
              </label>
              <input
                id="pd-mount"
                list="pd-mounts"
                className={`${vInput} font-mono`}
                value={mount}
                placeholder={t('/home or swap', '/home ou swap')}
                autoFocus={mode === 'create'}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => changeMount(e.target.value)}
              />
              <datalist id="pd-mounts">
                {MOUNT_SUGGESTIONS.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
              {mountInfo ? (
                <p className="mt-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-sky-900">
                  <strong className="font-semibold">{t(mountInfo.title, mountInfo.titleFr)} :</strong>{' '}
                  {t(mountInfo.blurb, mountInfo.blurbFr)}{' '}
                  <span className="text-sky-700">{t(mountInfo.useFor, mountInfo.useForFr)}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  {t('Where this partition appears in the file tree.', 'L’endroit où cette partition apparaît dans l’arborescence.')}{' '}
                  <code>/</code> {t('is the root and is required.', 'est la racine et elle est obligatoire.')}{' '}
                  <code>swap</code> {t('has no mount point.', 'n’a pas de point de montage.')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pd-size" className="mb-1 block text-[12.5px] font-medium text-slate-700">
                  {t('Size (GB)', 'Taille (Go)')}
                </label>
                <input
                  id="pd-size"
                  type="number"
                  min={0.5}
                  step={0.5}
                  inputMode="decimal"
                  className={vInput}
                  value={size}
                  onChange={(e) => {
                    setError(null)
                    setSize(e.target.value)
                  }}
                />
              </div>
              <div>
                <label htmlFor="pd-fs" className="mb-1 block text-[12.5px] font-medium text-slate-700">
                  {t('Use as', 'Utiliser comme')}
                </label>
                <select
                  id="pd-fs"
                  className={vInput}
                  value={fstype}
                  onChange={(e) => changeFs(e.target.value as FsType)}
                >
                  {FSTYPES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-emerald-900">
              <strong className="font-semibold">{fsInfo.name} :</strong>{' '}
              {t(fsInfo.blurb, fsInfo.blurbFr)}{' '}
              <span className="text-emerald-700">
                {t('Use for: ', 'Pour : ')}
                {t(fsInfo.useFor, fsInfo.useForFr)}.
              </span>
            </p>

            {error ? (
              <p className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[12px] text-rose-700" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-300 bg-[#eef0f3] px-4 py-2.5">
            <button type="button" className={vBtn} onClick={onCancel}>
              {t('Cancel', 'Annuler')}
            </button>
            <button type="submit" className={vPrimary}>
              {mode === 'create' ? t('Create', 'Créer') : t('OK', 'OK')}
            </button>
          </div>
        </form>
      </WindowFrame>
    </DialogOverlay>
  )
}
