import { t } from '../i18n'
import styles from './Keymap.module.css'

type SpecialOption = { value: string; label: string; disabled?: boolean }

type ModifierOption = {
  value: string
  label: string
  disabled?: boolean
}

type BindingRowProps = {
  label: string
  showHeader: boolean
  displayValue: string
  isManual: boolean
  isCapturing: boolean
  captureLabel: string
  onBeginCapture: () => void
  onCancelCapture: () => void
  onClear: () => void
  onRemoveRow?: () => void
  disableClear?: boolean
  specialOptions?: SpecialOption[]
  specialValue?: string
  onSpecialChange?: (value: string) => void
  modifierLabel?: string
  modifierOptions?: ModifierOption[]
  modifierValue?: string
  onModifierChange?: (value: string) => void
}

export function BindingRow({
  label,
  showHeader,
  displayValue,
  isManual,
  isCapturing,
  captureLabel,
  onBeginCapture,
  onCancelCapture,
  onClear,
  onRemoveRow,
  disableClear,
  specialOptions,
  specialValue,
  onSpecialChange,
  modifierLabel,
  modifierOptions,
  modifierValue,
  onModifierChange,
}: BindingRowProps) {
  const buttonLabel = isCapturing ? captureLabel : displayValue || t('Click to set binding')
  const clearLabel = isManual ? t('Remove Row') : t('Clear')
  const handleClear = () => {
    onClear()
    if (isManual) {
      onRemoveRow?.()
    }
  }
  return (
    <div className={styles.bindingRow}>
      {showHeader && (
        <div className={styles.bindingRowHeader}>
          <span>{t(label)}</span>
        </div>
      )}
      {modifierOptions && modifierOptions.length > 0 && (
        <div className={styles.rowModifierSelect} data-capture-ignore="true">
          <label>{t(modifierLabel ?? 'Modifier button')}</label>
          <select className="app-select" value={modifierValue ?? ''} onChange={(event) => onModifierChange?.(event.target.value)}>
            {modifierOptions.map(option => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>
      )}
      {specialOptions && specialOptions.length > 0 && (
        <div className={styles.rowSpecialSelectWrapper} data-capture-ignore="true">
          <select
            className={`${styles.rowSpecialSelect} app-select`}
            value={specialValue ?? ''}
            onChange={(event) => onSpecialChange?.(event.target.value)}
          >
            <option value="">{t('Special Binds')}</option>
            {specialOptions.map(option => (
              <option key={option.value || 'placeholder'} value={option.value} disabled={option.disabled}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className={styles.primaryBindingRow}>
        <button
          type="button"
          className={`${styles.bindingInput} ${isCapturing ? styles.bindingInputRecording : ''}`}
          onClick={onBeginCapture}
        >
          {buttonLabel}
        </button>
        <button
          type="button"
          className={`${styles.clearBindingBtn}`}
          onClick={handleClear}
          disabled={!isManual && disableClear}
          data-capture-ignore="true"
        >
          {clearLabel}
        </button>
        {isCapturing && (
          <button type="button" className="link-btn" onClick={onCancelCapture} data-capture-ignore="true">
            {t('Cancel')}
          </button>
        )}
      </div>
    </div>
  )
}
