import { toJpeg } from 'html-to-image'
import type { StepId } from '../types'
import { useStore } from '../store'

/** Elements marked with data-report-ignore are not part of the report screenshots. */
function isIgnored(node: HTMLElement): boolean {
  return node.dataset?.reportIgnore !== undefined
}

/**
 * Take a JPEG screenshot of the current screen (the visible app area).
 * The guide card, the language switch and the restart button are left out.
 * Returns null when the browser cannot make the image.
 */
export async function captureScreen(): Promise<string | null> {
  const node = document.getElementById('root')?.firstElementChild
  if (!(node instanceof HTMLElement)) return null
  const width = window.innerWidth
  const height = window.innerHeight
  try {
    const dataUrl = await toJpeg(node, {
      quality: 0.9,
      pixelRatio: width > 1700 ? 1 : Math.min(1.25, 1600 / width),
      width,
      height,
      backgroundColor: '#dde6ef',
      style: { margin: '0' },
      filter: (child) => !(child instanceof HTMLElement && isIgnored(child)),
    })
    return typeof dataUrl === 'string' && dataUrl.startsWith('data:image/jpeg') ? dataUrl : null
  } catch {
    return null
  }
}

/** Capture the current screen and save it as the report screenshot of a step. */
export async function captureStep(step: StepId): Promise<void> {
  const shot = await captureScreen()
  if (shot) useStore.getState().setShot(step, shot)
}
