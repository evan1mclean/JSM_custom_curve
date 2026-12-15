import { t } from '../i18n'

export const STICK_MODE_VALUES = [
  'NO_MOUSE',
  'AIM',
  'FLICK',
  'FLICK_ONLY',
  'ROTATE_ONLY',
  'MOUSE_AREA',
  'SCROLL_WHEEL',
  'HYBRID_AIM',
  'INNER_RING',
  'OUTER_RING',
] as const

export type StickMode = (typeof STICK_MODE_VALUES)[number]

/**
 * Display labels for the stick-mode dropdown.
 *
 * The English strings are the i18n keys, and each one is resolved through `t()`
 * on every read (getters) so switching the interface language updates the
 * labels without reloading the window. The mode tokens themselves are JSM
 * protocol values and are never translated.
 */
export const STICK_MODE_LABELS: Record<StickMode, string> = {
  get NO_MOUSE() {
    return t('No Mouse')
  },
  get AIM() {
    return t('Aim')
  },
  get FLICK() {
    return t('Flick Stick')
  },
  get FLICK_ONLY() {
    return t('Flick Only')
  },
  get ROTATE_ONLY() {
    return t('Rotate Only')
  },
  get MOUSE_AREA() {
    return t('Mouse Area')
  },
  get SCROLL_WHEEL() {
    return t('Scroll Wheel')
  },
  get HYBRID_AIM() {
    return t('Hybrid Aim')
  },
  get INNER_RING() {
    return t('Inner Ring')
  },
  get OUTER_RING() {
    return t('Outer Ring')
  },
}

export const formatStickModeLabel = (mode: string) => {
  const upper = mode?.toUpperCase()
  if (STICK_MODE_LABELS[upper as StickMode]) return STICK_MODE_LABELS[upper as StickMode]
  return upper ? upper.replace(/_/g, ' ') : ''
}
