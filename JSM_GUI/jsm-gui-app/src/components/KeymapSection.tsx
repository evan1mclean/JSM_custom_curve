import { ReactNode } from 'react'
import { t } from '../i18n'
import styles from './Keymap.module.css'

type KeymapSectionProps = {
  title: string
  description?: string
  children: ReactNode
}

export function KeymapSection({ title, description, children }: KeymapSectionProps) {
  return (
    <section className={styles.keymapSection}>
      <div className={styles.keymapSectionHeader}>
        <div>
          <h3>{t(title)}</h3>
          {description && <p>{t(description)}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

