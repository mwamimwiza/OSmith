import type { ReactNode } from 'react'
import { FSTYPE_INFO, MOUNT_INFO } from '../data/catalog'
import type { Partition, Scheme } from '../types'
import { formatGB, partitionTotalGB } from '../export/plan'
import { useT } from '../i18n'

const BAR_COLORS = [
  'bg-indigo-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-fuchsia-500',
  'bg-rose-500',
  'bg-teal-500',
  'bg-orange-400',
]

export function CapacityBar({ parts, capacity }: { parts: Partition[]; capacity: number }) {
  const { t } = useT()
  const used = partitionTotalGB(parts)
  const free = capacity - used
  return (
    <div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        {parts.map((p, i) => {
          const w = Math.max(0, Math.min(100, (p.sizeGB / capacity) * 100))
          return (
            <div
              key={p.id}
              className={BAR_COLORS[i % BAR_COLORS.length]}
              style={{ width: `${w}%` }}
              title={`${p.mount}: ${formatGB(p.sizeGB)} GB`}
            />
          )
        })}
      </div>
      <p className="mt-1.5 text-[12px] text-slate-500">
        {t('Used', 'Utilisé')} <span className="font-semibold text-slate-700">{formatGB(used)} GB</span>{' '}
        {t('of', 'sur')} {formatGB(capacity)} GB
        {free > 0.001 ? (
          <>
            {' '}
            · <span className="font-medium text-amber-700">{formatGB(free)} GB {t('unallocated', 'non alloué')}</span>
          </>
        ) : null}
      </p>
    </div>
  )
}

export function PartitionTable({ parts, showAction = false }: { parts: Partition[]; showAction?: boolean }) {
  const { t } = useT()
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
      <table className="w-full min-w-[380px] text-left text-[12.5px]">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-3 py-2 font-semibold">{t('Device', 'Périphérique')}</th>
            <th className="px-3 py-2 font-semibold">{t('Mount point', 'Point de montage')}</th>
            <th className="px-3 py-2 text-right font-semibold">{t('Size', 'Taille')}</th>
            <th className="px-3 py-2 font-semibold">{t('File system', 'Système de fichiers')}</th>
            {showAction ? <th className="px-3 py-2 font-semibold">{t('Action', 'Action')}</th> : null}
          </tr>
        </thead>
        <tbody>
          {parts.length === 0 ? (
            <tr>
              <td colSpan={showAction ? 5 : 4} className="px-3 py-4 text-center text-slate-400">
                {t('No partitions yet.', 'Aucune partition pour le moment.')}
              </td>
            </tr>
          ) : null}
          {parts.map((p, i) => (
            <tr key={p.id} className="border-t border-slate-100">
              <td className="px-3 py-2 font-mono text-[11.5px] text-slate-500">/dev/sda{i + 1}</td>
              <td className="px-3 py-2 font-mono text-[11.5px] font-semibold text-slate-900">{p.mount}</td>
              <td className="px-3 py-2 text-right text-slate-700">{formatGB(p.sizeGB)} GB</td>
              <td className="px-3 py-2 font-mono text-[11.5px] text-slate-600">{p.fstype}</td>
              {showAction ? (
                <td className="px-3 py-2 text-slate-600">
                  {p.fstype === 'swap' ? t('format as swap', 'formater en swap') : t('format', 'formater')}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SchemeToggle({
  scheme,
  onChange,
  accent,
}: {
  scheme: Scheme
  onChange: (s: Scheme) => void
  accent: string
}) {
  const { t } = useT()
  return (
    <div
      className="inline-flex rounded-md border border-slate-300 bg-white p-0.5"
      role="radiogroup"
      aria-label={t('Partition table scheme', 'Type de table de partitions')}
      data-guide="scheme-toggle"
    >
      {(['GPT', 'MBR'] as const).map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={scheme === s}
          onClick={() => onChange(s)}
          title={
            s === 'GPT'
              ? t('GPT: for UEFI systems, many partitions', 'GPT : pour les systèmes UEFI, beaucoup de partitions')
              : t(
                  'MBR: for legacy BIOS, up to 4 primary partitions',
                  'MBR : pour le BIOS hérité, jusqu’à 4 partitions principales',
                )
          }
          className={`rounded px-3 py-1 text-[12px] font-medium transition ${
            scheme === s ? 'text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
          style={scheme === s ? { backgroundColor: accent } : undefined}
        >
          {s}
        </button>
      ))}
    </div>
  )
}

export type KnowledgeColumn = { title: string; children: ReactNode }

/**
 * Knowledge rail on the right side of a screen.
 * Pass `columns` to split the rail into numbered columns, most important first.
 */
export function KnowledgeRail({
  title,
  columns,
  children,
}: {
  title?: string
  columns?: KnowledgeColumn[]
  children?: ReactNode
}) {
  const { t } = useT()
  const heading = title ?? t('Knowledge', 'Savoir')
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3" aria-label={heading}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{heading}</p>
      {columns ? (
        <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
          {columns.map((col, i) => (
            <div key={col.title} className="min-w-0 space-y-2.5">
              <p className="flex items-start gap-1.5 text-[12.5px] font-semibold leading-snug text-slate-900">
                <span
                  className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span>{col.title}</span>
              </p>
              {col.children}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-2.5 space-y-2.5">{children}</div>
      )}
    </section>
  )
}

/** Short list of file systems with what each one is for. */
export function FsGuide({ compact = false }: { compact?: boolean }) {
  const { t } = useT()
  return (
    <ul className={compact ? 'space-y-1.5 text-[11.5px] leading-snug text-slate-600' : 'space-y-2 text-[12px] leading-relaxed text-slate-600'}>
      {Object.entries(FSTYPE_INFO).map(([id, info]) => (
        <li key={id}>
          <span className="font-mono text-[11.5px] font-semibold text-slate-900">{info.name}</span>
          <span className="block">{t(info.blurb, info.blurbFr)}</span>
          <span className={`block ${compact ? 'text-[10.5px]' : 'text-[11px]'} text-slate-500`}>
            {t('Use for: ', 'Pour : ')}
            {t(info.useFor, info.useForFr)}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Short list of mount points with what each one holds. */
export function MountGuide({
  mounts = Object.keys(MOUNT_INFO),
  compact = false,
}: {
  mounts?: string[]
  compact?: boolean
}) {
  const { t } = useT()
  return (
    <ul className={compact ? 'space-y-1.5 text-[11.5px] leading-snug text-slate-600' : 'space-y-2 text-[12px] leading-relaxed text-slate-600'}>
      {mounts.map((m) => {
        const info = MOUNT_INFO[m]
        if (!info) return null
        return (
          <li key={m}>
            <span className="font-mono text-[11.5px] font-semibold text-slate-900">{m}</span>{' '}
            <span className="font-medium text-slate-700">{t(info.title, info.titleFr)}</span>
            <span className="block">{t(info.blurb, info.blurbFr)}</span>
            <span className={`block ${compact ? 'text-[10.5px]' : 'text-[11px]'} text-slate-500`}>
              {t(info.useFor, info.useForFr)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Collapsible block for extra explanations, so a screen stays short. */
export function LearnMore({ label, children }: { label?: string; children: ReactNode }) {
  const { t } = useT()
  return (
    <details className="group mt-3 rounded-lg border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-[12.5px] font-medium text-slate-700 [&::-webkit-details-marker]:hidden">
        <span>{label ?? t('Learn more', 'En savoir plus')}</span>
        <span className="text-slate-400 transition group-open:rotate-180" aria-hidden="true">
          ▾
        </span>
      </summary>
      <div className="space-y-2 border-t border-slate-200 p-2.5">{children}</div>
    </details>
  )
}
