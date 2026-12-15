import { useSyncExternalStore } from 'react'
import zhCN from './locales/zh-CN'
import en from './locales/en'

/**
 * Lightweight i18n layer.
 *
 * Messages are keyed by their original English UI string, so:
 *  - a missing translation falls back to the English source text;
 *  - adding a language means adding one dictionary file (no key refactor).
 * Only text that is *displayed* goes through `t()`. Anything that is written
 * to JoyShockMapper (command names, values, profile file contents) must stay
 * untouched — those are protocol strings, not translations.
 */

export type LocaleId = 'zh-CN' | 'en'

export type MessageParams = Record<string, string | number | null | undefined>

type LocaleDefinition = {
  id: LocaleId
  /** Label shown in the language picker, written in that language. */
  label: string
  /** BCP 47 tag applied to <html lang>. */
  htmlLang: string
  messages: Record<string, string>
}

export const LOCALES: LocaleDefinition[] = [
  { id: 'zh-CN', label: '简体中文', htmlLang: 'zh-CN', messages: zhCN },
  { id: 'en', label: 'English', htmlLang: 'en', messages: en },
]

export const DEFAULT_LOCALE: LocaleId = 'zh-CN'

const STORAGE_KEY = 'jsm-gui.locale'

const isLocaleId = (value: unknown): value is LocaleId =>
  value === 'zh-CN' || value === 'en'

const findLocale = (id: LocaleId): LocaleDefinition =>
  LOCALES.find((locale) => locale.id === id) ?? LOCALES[0]

const readStoredLocale = (): LocaleId => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isLocaleId(stored)) return stored
  } catch {
    // localStorage can be unavailable (privacy mode); fall back to the default.
  }
  return DEFAULT_LOCALE
}

let currentLocale: LocaleId = readStoredLocale()

const listeners = new Set<() => void>()

const applyHtmlLang = (id: LocaleId) => {
  try {
    document.documentElement.lang = findLocale(id).htmlLang
  } catch {
    // No document (e.g. unit tests) — nothing to do.
  }
}

const emit = () => {
  listeners.forEach((listener) => listener())
}

export const subscribeToLocale = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getLocale = (): LocaleId => currentLocale

export const setLocale = (id: LocaleId) => {
  if (id === currentLocale) return
  currentLocale = id
  try {
    window.localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // Persisting is best-effort.
  }
  applyHtmlLang(id)
  emit()
}

const interpolate = (template: string, params?: MessageParams) => {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value === undefined || value === null ? match : String(value)
  })
}

/** Translate a display string. Unknown strings fall back to the English key. */
export const t = (key: string, params?: MessageParams): string =>
  interpolate(findLocale(currentLocale).messages[key] ?? key, params)

/** React hook: re-renders the caller when the locale changes. */
export function useI18n() {
  const locale = useSyncExternalStore(subscribeToLocale, getLocale, getLocale)
  return {
    locale,
    setLocale,
    t,
    locales: LOCALES,
  }
}

applyHtmlLang(currentLocale)
