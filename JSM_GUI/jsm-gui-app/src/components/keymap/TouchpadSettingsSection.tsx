import { KeymapSection } from '../KeymapSection'
import { SectionActions } from '../SectionActions'
import { t } from '../../i18n'
import styles from './Touchpad.module.css'
import keymapStyles from '../Keymap.module.css'
import { NumberField } from '../NumberField'

type TouchpadSettingsSectionProps = {
  touchpadMode: string
  gridColumns: number
  gridRows: number
  onTouchpadModeChange?: (value: string) => void
  onGridSizeChange?: (cols: number, rows: number) => void
  touchpadSensitivity?: number
  onTouchpadSensitivityChange?: (value: string) => void
  hasPendingChanges: boolean
  statusMessage?: string | null
  onApply: () => void
  onCancel: () => void
  applyDisabled?: boolean
}

export function TouchpadSettingsSection({
  touchpadMode,
  gridColumns,
  gridRows,
  onTouchpadModeChange,
  onGridSizeChange,
  touchpadSensitivity,
  onTouchpadSensitivityChange,
  hasPendingChanges,
  statusMessage,
  onApply,
  onCancel,
  applyDisabled,
}: TouchpadSettingsSectionProps) {
  return (
    <>
      <KeymapSection
        title={t('Touchpad mode and grid')}
        description={t('Adjust mode, grid size, and sensitivity for the touchpad.')}
      >
        <div className={styles.touchpadSettings}>
          <label>
            {t('Mode')}
            <select className="app-select" value={touchpadMode} onChange={(event) => onTouchpadModeChange?.(event.target.value)}>
              <option value="">{t('None selected')}</option>
              <option value="GRID_AND_STICK">{t('Grid and Stick')}</option>
              <option value="MOUSE">{t('Mouse')}</option>
            </select>
          </label>
          {touchpadMode === 'GRID_AND_STICK' && (
            <>
              <div className={styles.gridSizeInputs}>
                <label>
                  {t('Columns')}
                  <NumberField
                    min={1}
                    max={5}
                    value={gridColumns}
                    onChange={(value) => onGridSizeChange?.(Number(value) || 1, gridRows)}
                  />
                </label>
                <label>
                  {t('Rows')}
                  <NumberField
                    min={1}
                    max={5}
                    value={gridRows}
                    onChange={(value) => onGridSizeChange?.(gridColumns, Number(value) || 1)}
                  />
                </label>
              </div>
              <small className={styles.gridLimitHint}>{t('Columns × Rows cannot exceed 25 total regions.')}</small>
            </>
          )}
          {touchpadMode === 'MOUSE' && (
            <label>
              {t('Touchpad sensitivity')}
              <NumberField
                step="0.1"
                value={touchpadSensitivity ?? ''}
                onChange={(value) => onTouchpadSensitivityChange?.(value)}
                placeholder={t('Default')}
              />
            </label>
          )}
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
