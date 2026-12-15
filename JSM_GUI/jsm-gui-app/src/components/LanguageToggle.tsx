import styles from './LanguageToggle.module.css'
import { useI18n } from '../i18n'
import type { LocaleId } from '../i18n'

type LanguageToggleProps = {
  compact?: boolean
  className?: string
}

/**
 * Interface language picker. Adding a language only requires registering it in
 * src/i18n/index.ts — this control lists whatever is registered there.
 */
export function LanguageToggle({ compact = false, className = '' }: LanguageToggleProps) {
  const { locale, setLocale, locales, t } = useI18n()
  const label = t('Interface language')

  return (
    <div className={`${styles.languageRow} ${compact ? styles.compact : ''} ${className}`.trim()}>
      {!compact && <span className={styles.languageLabel}>{label}</span>}
      <select
        className={styles.languageSelect}
        aria-label={label}
        title={label}
        value={locale}
        onChange={(event) => setLocale(event.target.value as LocaleId)}
      >
        {locales.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  )
}
