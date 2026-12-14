import { ReactNode } from 'react'
import { STICK_MODE_VALUES, formatStickModeLabel } from '../constants/sticks'
import { t } from '../i18n'
import { HelpTip } from './HelpTip'
import { NumberField } from './NumberField'
import styles from './Sticks.module.css'

type StickSettingsCardProps = {
  title: string
  innerValue: string
  outerValue: string
  defaultInner: string
  defaultOuter: string
  modeValue: string
  ringValue: string
  onModeChange: (value: string) => void
  onRingChange: (value: string) => void
  disabled?: boolean
  onInnerChange: (value: string) => void
  onOuterChange: (value: string) => void
  modeExtras?: ReactNode
}

const clamp = (value: number) => {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

export function StickSettingsCard({
  title,
  innerValue,
  outerValue,
  defaultInner,
  defaultOuter,
  modeValue,
  ringValue,
  onModeChange,
  onRingChange,
  disabled = false,
  onInnerChange,
  onOuterChange,
  modeExtras,
}: StickSettingsCardProps) {
  const resolvedInner = clamp(parseFloat(innerValue || defaultInner))
  const resolvedOuter = clamp(parseFloat(outerValue || defaultOuter))

  const selectableStickModes = STICK_MODE_VALUES.filter(mode => mode !== 'NO_MOUSE')

  return (
    <div className={styles.stickModeCard} data-capture-ignore="true">
      <h3>{t(title)}</h3>
      <label>
        <div className="label-row">
          <span>{t('Stick mode')}</span>
          <HelpTip id="stickMode" />
        </div>
        <select
          className="app-select"
          value={modeValue}
          onChange={(event) => onModeChange(event.target.value)}
          disabled={disabled}
        >
          <option value="">{t('Default ({value})', { value: t(formatStickModeLabel('NO_MOUSE')) })}</option>
          {selectableStickModes.map(mode => (
            <option key={mode} value={mode}>
              {t(formatStickModeLabel(mode))}
            </option>
          ))}
        </select>
      </label>
      <label>
        <div className="label-row">
          <span>{t('Ring mode')}</span>
          <HelpTip id="ringMode" />
        </div>
        <select
          className="app-select"
          value={ringValue}
          onChange={(event) => onRingChange(event.target.value)}
          disabled={disabled}
        >
          <option value="">{t('Default (OUTER)')}</option>
          <option value="INNER">{t('Inner')}</option>
          <option value="OUTER">{t('Outer')}</option>
        </select>
      </label>
      <label>
        <div className="label-row">
          <span>
            {t('Inner deadzone')}
            {innerValue ? '' : t('(default {value})', { value: defaultInner })}
          </span>
          <HelpTip id="innerDeadzone" />
        </div>
        <NumberField
          step="0.01"
          min="0"
          max="1"
          value={innerValue}
          placeholder={defaultInner}
          onChange={onInnerChange}
          disabled={disabled}
        />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={resolvedInner}
          onChange={(event) => onInnerChange(event.target.value)}
          disabled={disabled}
        />
      </label>
      <label>
        <div className="label-row">
          <span>
            {t('Outer deadzone')}
            {outerValue ? '' : t('(default {value})', { value: defaultOuter })}
          </span>
          <HelpTip id="outerDeadzone" />
        </div>
        <NumberField
          step="0.01"
          min="0"
          max="1"
          value={outerValue}
          placeholder={defaultOuter}
          onChange={onOuterChange}
          disabled={disabled}
        />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={resolvedOuter}
          onChange={(event) => onOuterChange(event.target.value)}
          disabled={disabled}
        />
      </label>
      {modeExtras && <div className={styles.stickModeExtras}>{modeExtras}</div>}
    </div>
  )
}
