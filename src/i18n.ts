import { useStore } from './store'
import type { Lang } from './types'

export type { Lang }

/** Pick the English or French text for the given language. Use outside React components. */
export function tr(lang: Lang, en: string, fr: string): string {
  return lang === 'fr' ? fr : en
}

/** UI language and a small translate helper: t('English', 'Français'). */
export function useT() {
  const lang = useStore((s) => s.lang)
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return { lang, t }
}
