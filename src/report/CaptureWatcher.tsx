import { useEffect } from 'react'
import { useStore } from '../store'
import { captureStep } from './capture'

/**
 * Keeps the report screenshot of the current step up to date.
 * After the user stops changing things for a short moment, the screen is
 * captured and stored for the step that is on screen. When the user moves to
 * the next step, the last capture of the old step is already in the store.
 */
export function CaptureWatcher() {
  const step = useStore((s) => s.step)
  const form = useStore((s) => s.form)
  const installer = useStore((s) => s.installer)
  const loggedIn = useStore((s) => s.loggedIn)
  const lang = useStore((s) => s.lang)

  useEffect(() => {
    // The install step takes its screenshot when the progress reaches 100 %.
    if (step === 'install') return
    let cancelled = false
    const id = window.setTimeout(() => {
      if (!cancelled) void captureStep(step)
    }, 650)
    return () => {
      cancelled = true
      window.clearTimeout(id)
    }
  }, [step, form, installer, loggedIn, lang])

  return null
}
