import { useEffect, useMemo, useRef, useState } from 'react'
import { Callout } from '../components/ui'
import { osTypeById } from '../data/catalog'
import { buildInstallLog } from '../export/installLog'
import { useT } from '../i18n'
import { captureStep } from '../report/capture'
import { useStore } from '../store'
import { accentFor, InstallerScreen, VmSession } from '../vbox/Session'

export function InstallStep() {
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const logout = useStore((s) => s.logout)
  const setStep = useStore((s) => s.setStep)
  const { t, lang } = useT()
  const logs = useMemo(() => buildInstallLog(form, installer, lang), [form, installer, lang])
  const [progress, setProgress] = useState(0)
  const logRef = useRef<HTMLDivElement>(null)
  const done = progress >= 100
  const os = osTypeById(form.vm.ostype)
  const accent = accentFor(form.vm.ostype)
  const osShort = os.label.split(' (')[0]
  const frInstalling = `Installation ${/^[aeiouy]/i.test(osShort) ? 'd’' : 'de '}${osShort}, veuillez patienter...`

  useEffect(() => {
    if (done) return
    const id = window.setTimeout(() => setProgress((p) => Math.min(100, p + 1)), 65)
    return () => window.clearTimeout(id)
  }, [progress, done])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [progress])

  // The report screenshot of this step shows the finished installation.
  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => void captureStep('install'), 700)
    return () => window.clearTimeout(id)
  }, [done])

  const visible = logs.filter((l) => l.at <= progress / 100)

  function restart() {
    logout()
    setStep('login')
  }

  return (
    <VmSession>
      <InstallerScreen active="install">
        <h2 className="text-[20px] font-bold leading-tight text-slate-900">
          {done
            ? t('Installation complete', 'Installation terminée')
            : t(`Installing ${osShort}, please wait...`, frInstalling)}
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
          {done
            ? t(
                'The new system is on the virtual disk. Restart the machine to start it.',
                'Le nouveau système est sur le disque virtuel. Redémarrez la machine pour le lancer.',
              )
            : t(
                'A short simulation of the real installer. The log shows what the installer does with your settings.',
                "Une courte simulation de l'installateur réel. Le journal montre ce que fait l'installateur avec vos réglages.",
              )}
        </p>

        <div className="mt-4 flex items-center justify-between text-[12.5px]">
          <span className="text-slate-600">{done ? t('Finished', 'Terminé') : t('Working…', 'En cours…')}</span>
          <span className="font-semibold" style={{ color: accent }}>
            {progress}%
          </span>
        </div>
        <div
          className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full transition-[width] duration-100"
            style={{ width: `${progress}%`, backgroundColor: accent }}
          />
        </div>

        <div
          ref={logRef}
          className="mt-4 h-72 overflow-auto rounded-lg bg-[#1e1e1e] p-4 font-mono text-[11.5px] leading-relaxed text-slate-200"
          aria-live="polite"
        >
          {visible.map((l, i) => (
            <p key={i} className="whitespace-pre-wrap break-words">
              {l.text}
            </p>
          ))}
          {!done ? <p className="text-slate-400">▍</p> : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-slate-500">
            {done
              ? t(
                  'Restart now and sign in with the user name and password you created.',
                  'Redémarrez maintenant et connectez-vous avec le nom d’utilisateur et le mot de passe que vous avez créés.',
                )
              : t(
                  'A real installation must not be interrupted. Wait for the completion message.',
                  'Une installation réelle ne doit pas être interrompue. Attendez le message de fin.',
                )}
          </p>
          {done ? (
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 rounded-md px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-95"
              style={{ backgroundColor: accent }}
            >
              {t('Restart now →', 'Redémarrer maintenant →')}
            </button>
          ) : null}
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Callout tone="info" title={t('What the installer does', 'Ce que fait l’installateur')}>
            {t(
              'It writes the partition table, creates a file system on each partition, copies the base system, installs the selected packages, installs the boot loader (GRUB) and creates your user account.',
              "Il écrit la table de partitions, crée un système de fichiers sur chaque partition, copie le système de base, installe les paquets choisis, installe le chargeur d'amorçage (GRUB) et crée votre compte utilisateur.",
            )}
          </Callout>
          <Callout tone="warn" title={t('After the restart', 'Après le redémarrage')}>
            {t(
              'Remove the ISO from the virtual DVD drive, or let the installer eject it. Otherwise the VM starts the installer again instead of the new system.',
              "Retirez l'ISO du lecteur DVD virtuel, ou laissez l'installateur l'éjecter. Sinon, la machine virtuelle relance l'installateur au lieu du nouveau système.",
            )}
          </Callout>
        </div>
      </InstallerScreen>
    </VmSession>
  )
}
