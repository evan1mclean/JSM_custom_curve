import { useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { getTip } from '../i18n/locales/tips'
import styles from './HelpTip.module.css'

type HelpTipProps = {
  /** Stable id from `src/i18n/locales/tips.ts`. */
  id: string
}

/**
 * Small `?` badge for advanced settings.
 *
 * The popover is CSS-driven (`:hover` / `:focus-within`) so it works with mouse,
 * keyboard and touch, and it never becomes part of the tab order twice. Content
 * comes from the tips table, not from the label dictionaries — a tip explains
 * feel, direction and a beginner range, which does not fit a one-line label.
 */
export function HelpTip({ id }: HelpTipProps) {
  const { locale } = useI18n()
  const language = locale.startsWith('zh') ? 'zh' : 'en'
  const lines = getTip(id, language)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  // Flip above the icon when there is not enough room below (e.g. bottom of the page).
  const updatePlacement = () => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    setPlacement(rect.top > window.innerHeight * 0.55 ? 'top' : 'bottom')
  }

  if (lines.length === 0) return null

  const label = language === 'zh' ? '参数说明' : 'Parameter help'

  return (
    <span
      className={styles.wrap}
      ref={wrapRef}
      onMouseEnter={updatePlacement}
      onFocus={updatePlacement}
    >
      <button type="button" className={styles.icon} aria-label={label}>
        ?
      </button>
      <span
        className={`${styles.popover} ${placement === 'top' ? styles.popoverTop : ''}`}
        role="tooltip"
      >
        {lines.map((line, index) => {
          const split = line.search(/[：:]/)
          if (split <= 0) {
            return (
              <span key={index} className={styles.line}>
                {line}
              </span>
            )
          }
          return (
            <span key={index} className={styles.line}>
              <strong className={styles.lineLabel}>{line.slice(0, split + 1)}</strong>
              {line.slice(split + 1)}
            </span>
          )
        })}
      </span>
    </span>
  )
}
