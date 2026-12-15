import { ReactNode } from 'react'
import { KeymapSection } from '../KeymapSection'
import { SectionActions } from '../SectionActions'
import { type ButtonDefinition } from '../../keymap/schema'
import { t } from '../../i18n'
import styles from './Touchpad.module.css'
import keymapStyles from '../Keymap.module.css'

type TouchpadGridSectionProps = {
  gridColumns: number
  gridCells: number
  renderButton: (button: ButtonDefinition) => ReactNode
  touchpadButtons: ButtonDefinition[]
  hasPendingChanges: boolean
  statusMessage?: string | null
  onApply: () => void
  onCancel: () => void
  applyDisabled?: boolean
}

export function TouchpadGridSection({
  gridColumns,
  gridCells,
  renderButton,
  touchpadButtons,
  hasPendingChanges,
  statusMessage,
  onApply,
  onCancel,
  applyDisabled,
}: TouchpadGridSectionProps) {
  return (
    <>
      <KeymapSection
        title={t('Touchpad grid')}
        description={t('This preview mirrors the touchpad. Configure each region using the rows below.')}
      >
        <div className={styles.touchpadGridPreview} style={{ gridTemplateColumns: `repeat(${gridColumns}, 1fr)` }}>
          {Array.from({ length: gridCells }).map((_, index) => {
            const rowIndex = Math.floor(index / gridColumns)
            const colIndex = index % gridColumns
            return (
              <div className={styles.touchpadGridCell} key={`cell-${index}`}>
                <span>T{index + 1}</span>
                <small>
                  {t('Row {row}, Col {col}', { row: rowIndex + 1, col: colIndex + 1 })}
                </small>
              </div>
            )
          })}
        </div>
        <div className={styles.touchpadBindingList} data-touchpad-binding-list>
          <div className={keymapStyles.keymapGrid}>
            {touchpadButtons.map(button => (
              <div key={button.command}>{renderButton(button)}</div>
            ))}
          </div>
        </div>
      </KeymapSection>
      <SectionActions
        className={keymapStyles.keymapSectionActions}
        hasPendingChanges={hasPendingChanges}
        statusMessage={statusMessage}
        onApply={onApply}
        onCancel={onCancel}
        applyDisabled={applyDisabled}
      />
    </>
  )
}
