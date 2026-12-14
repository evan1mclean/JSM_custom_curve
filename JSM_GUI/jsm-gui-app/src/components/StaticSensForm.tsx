import { SensitivityValues } from '../utils/keymap'
import { t } from '../i18n'
import { HelpTip } from './HelpTip'
import { NumberField } from './NumberField'

type StaticSensFormProps = {
  sensitivity: SensitivityValues
  onChangeX: (value: string) => void
  onChangeY: (value: string) => void
  onRollContributionChange: (value: string) => void
}

export function StaticSensForm({ sensitivity, onChangeX, onChangeY, onRollContributionChange }: StaticSensFormProps) {
  // GYRO_SPACE is a JSM command value — compared, never translated.
  const showRollContribution = sensitivity.gyroSpace?.trim().toUpperCase() === 'YAW_PLUS_ROLL'

  return (
    <>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Static Sens (X)')}</span>
            <HelpTip id="staticSens" />
          </div>
          <NumberField
            step="0.1"
            min="0"
            placeholder="1"
            value={sensitivity.gyroSensX ?? ''}
            onChange={onChangeX}
          />
          <input type="range" min="0" max="30" step="0.1" value={sensitivity.gyroSensX ?? 0} onChange={(e) => onChangeX(e.target.value)} />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Static Sens (Y)')}</span>
            <HelpTip id="staticSens" />
          </div>
          <NumberField
            step="0.1"
            min="0"
            placeholder="1"
            value={sensitivity.gyroSensY ?? ''}
            onChange={onChangeY}
          />
          <input type="range" min="0" max="30" step="0.1" value={sensitivity.gyroSensY ?? 0} onChange={(e) => onChangeY(e.target.value)} />
        </label>
      </div>
      <p className="field-description">{t('1 = base speed · Real World Calibration (RWC) is the overall multiplier')}</p>
      {showRollContribution && (
        <div className="flex-inputs">
          <label>
            <div className="label-row">
              <span>{t('Roll Contribution (%)')}</span>
              <HelpTip id="rollContribution" />
            </div>
            <NumberField
              step="1"
              min="-100"
              max="100"
              value={sensitivity.rollContribution ?? ''}
              onChange={onRollContributionChange}
            />
            <input
              type="range"
              min="-100"
              max="100"
              step="1"
              value={sensitivity.rollContribution ?? 0}
              onChange={(e) => onRollContributionChange(e.target.value)}
            />
          </label>
        </div>
      )}
    </>
  )
}
