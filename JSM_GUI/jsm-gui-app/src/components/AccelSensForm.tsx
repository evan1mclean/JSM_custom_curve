import { SensitivityValues } from '../utils/keymap'
import { t } from '../i18n'
import { HelpTip } from './HelpTip'
import { NumberField } from './NumberField'

type AccelSensFormProps = {
  sensitivity: SensitivityValues
  onCurveChange: (value: string) => void
  onNaturalVHalfChange: (value: string) => void
  onPowerVRefChange: (value: string) => void
  onPowerExponentChange: (value: string) => void
  onSigmoidMidChange: (value: string) => void
  onSigmoidWidthChange: (value: string) => void
  onJumpTauChange: (value: string) => void
  onMinThresholdChange: (value: string) => void
  onMaxThresholdChange: (value: string) => void
  onMinSensXChange: (value: string) => void
  onMinSensYChange: (value: string) => void
  onMaxSensXChange: (value: string) => void
  onMaxSensYChange: (value: string) => void
  onRollContributionChange: (value: string) => void
}

export function AccelSensForm({
  sensitivity,
  onCurveChange,
  onNaturalVHalfChange,
  onPowerVRefChange,
  onPowerExponentChange,
  onSigmoidMidChange,
  onSigmoidWidthChange,
  onJumpTauChange,
  onMinThresholdChange,
  onMaxThresholdChange,
  onMinSensXChange,
  onMinSensYChange,
  onMaxSensXChange,
  onMaxSensYChange,
  onRollContributionChange,
}: AccelSensFormProps) {
  // ACCEL_CURVE values (LINEAR/NATURAL/…) are JSM arguments — never translated.
  const curveValue = (sensitivity.accelCurve ?? 'LINEAR').toUpperCase()
  const isNatural = curveValue === 'NATURAL'
  const isPower = curveValue === 'POWER'
  const isSigmoid = curveValue === 'SIGMOID'
  const isJump = curveValue === 'JUMP'
  const vHalfValue = sensitivity.naturalVHalf ?? ''
  const powerVRefValue = sensitivity.powerVRef ?? ''
  const powerExponentValue = sensitivity.powerExponent ?? ''
  const sigmoidMidValue = sensitivity.sigmoidMid ?? ''
  const sigmoidWidthValue = sensitivity.sigmoidWidth ?? ''
  const jumpTauValue = sensitivity.jumpTau ?? ''

  const minSensXValue = sensitivity.minSensX ?? ''
  const minSensYValue = sensitivity.minSensY ?? ''
  const maxSensXValue = sensitivity.maxSensX ?? ''
  const maxSensYValue = sensitivity.maxSensY ?? ''
  const minSensXRange = sensitivity.minSensX ?? 0
  const minSensYRange = sensitivity.minSensY ?? 0
  const maxSensXRange = sensitivity.maxSensX ?? 0
  const maxSensYRange = sensitivity.maxSensY ?? 0
  const showRollContribution = sensitivity.gyroSpace?.trim().toUpperCase() === 'YAW_PLUS_ROLL'

  return (
    <>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Acceleration curve')}</span>
            <HelpTip id="accelCurve" />
          </div>
          <select value={curveValue} onChange={(e) => onCurveChange(e.target.value)}>
            <option value="LINEAR">{t('Linear')}</option>
            <option value="NATURAL">{t('Natural')}</option>
            <option value="POWER">{t('Power')}</option>
            <option value="SIGMOID">{t('Sigmoid')}</option>
            <option value="QUADRATIC">{t('Quadratic')}</option>
            <option value="JUMP">{t('Jump')}</option>
          </select>
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Min Sens (X)')}</span>
            <HelpTip id="sensitivityRange" />
          </div>
          <NumberField step="0.1" min="0" value={minSensXValue} onChange={(value) => onMinSensXChange(value)} />
          <input type="range" min="0" max="30" step="0.1" value={minSensXRange} onChange={(e) => onMinSensXChange(e.target.value)} />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Min Sens (Y)')}</span>
            <HelpTip id="sensitivityRange" />
          </div>
          <NumberField step="0.1" min="0" value={minSensYValue} onChange={(value) => onMinSensYChange(value)} />
          <input type="range" min="0" max="30" step="0.1" value={minSensYRange} onChange={(e) => onMinSensYChange(e.target.value)} />
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Max Sens (X)')}</span>
            <HelpTip id="sensitivityRange" />
          </div>
          <NumberField step="0.1" min="0" value={maxSensXValue} onChange={(value) => onMaxSensXChange(value)} />
          <input type="range" min="0" max="30" step="0.1" value={maxSensXRange} onChange={(e) => onMaxSensXChange(e.target.value)} />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Max Sens (Y)')}</span>
            <HelpTip id="sensitivityRange" />
          </div>
          <NumberField step="0.1" min="0" value={maxSensYValue} onChange={(value) => onMaxSensYChange(value)} />
          <input type="range" min="0" max="30" step="0.1" value={maxSensYRange} onChange={(e) => onMaxSensYChange(e.target.value)} />
        </label>
      </div>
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
              onChange={(value) => onRollContributionChange(value)}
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
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Min Threshold')}</span>
            <HelpTip id="minThreshold" />
          </div>
          <NumberField step="1" min="0" value={sensitivity.minThreshold ?? ''} onChange={(value) => onMinThresholdChange(value)} />
          <input type="range" min="0" max="500" step="1" value={sensitivity.minThreshold ?? 0} onChange={(e) => onMinThresholdChange(e.target.value)} />
        </label>
        {isNatural ? (
          <label>
            <div className="label-row">
              <span>{t('Natural midpoint (vHalf)')}</span>
              <HelpTip id="naturalVHalf" />
            </div>
            <NumberField
              step="1"
              min="0"
              value={vHalfValue}
              onChange={(value) => onNaturalVHalfChange(value)}
              placeholder={t('deg/sec')}
            />
            <input
              type="range"
              min="1"
              max="500"
              step="1"
              value={vHalfValue || 0}
              onChange={(e) => onNaturalVHalfChange(e.target.value)}
            />
            </label>
        ) : isSigmoid ? (
          <>
            <label>
              <div className="label-row">
                <span>{t('Sigmoid midpoint (vMid)')}</span>
                <HelpTip id="sigmoidMid" />
              </div>
              <NumberField
                step="1"
                min="0"
                value={sigmoidMidValue}
                onChange={(value) => onSigmoidMidChange(value)}
                placeholder={t('deg/sec')}
              />
              <input
                type="range"
                min="0"
                max="1000"
                step="1"
                value={sigmoidMidValue || 0}
                onChange={(e) => onSigmoidMidChange(e.target.value)}
              />
            </label>
            <label>
              <div className="label-row">
                <span>{t('Sigmoid width')}</span>
                <HelpTip id="sigmoidWidth" />
              </div>
              <NumberField
                step="0.1"
                min="0"
                value={sigmoidWidthValue}
                onChange={(value) => onSigmoidWidthChange(value)}
              />
              <input
                type="range"
                min="0.1"
                max="500"
                step="0.1"
                value={sigmoidWidthValue || 0}
                onChange={(e) => onSigmoidWidthChange(e.target.value)}
              />
            </label>
          </>
        ) : isJump ? (
          <>
            <label>
              <div className="label-row">
                <span>{t('Jump tau (smoothness)')}</span>
                <HelpTip id="jumpTau" />
              </div>
              <NumberField
                step="0.1"
                min="0"
                value={jumpTauValue}
                onChange={(value) => onJumpTauChange(value)}
              />
              <input
                type="range"
                min="0"
                max="500"
                step="0.1"
                value={jumpTauValue || 0}
                onChange={(e) => onJumpTauChange(e.target.value)}
              />
            </label>
            <label>
              {t('Max Threshold (jump point)')}
              <NumberField step="1" min="0" value={sensitivity.maxThreshold ?? ''} onChange={(value) => onMaxThresholdChange(value)} />
              <input type="range" min="0" max="500" step="1" value={sensitivity.maxThreshold ?? 0} onChange={(e) => onMaxThresholdChange(e.target.value)} />
            </label>
          </>
        ) : isPower ? (
          <>
            <label>
              <div className="label-row">
                <span>{t('Power vRef')}</span>
                <HelpTip id="powerVRef" />
              </div>
              <NumberField
                step="1"
                min="0"
                value={powerVRefValue}
                onChange={(value) => onPowerVRefChange(value)}
                placeholder={t('deg/sec')}
              />
              <input
                type="range"
                min="1"
                max="1000"
                step="1"
                value={powerVRefValue || 0}
                onChange={(e) => onPowerVRefChange(e.target.value)}
              />
            </label>
            <label>
              <div className="label-row">
                <span>{t('Power exponent')}</span>
                <HelpTip id="powerExponent" />
              </div>
              <NumberField
                step="0.1"
                min="0"
                value={powerExponentValue}
                onChange={(value) => onPowerExponentChange(value)}
              />
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={powerExponentValue || 0}
                onChange={(e) => onPowerExponentChange(e.target.value)}
              />
            </label>
          </>
        ) : (
          <label>
            <div className="label-row">
              <span>{t('Max Threshold')}</span>
              <HelpTip id="maxThreshold" />
            </div>
            <NumberField step="1" min="0" value={sensitivity.maxThreshold ?? ''} onChange={(value) => onMaxThresholdChange(value)} />
            <input type="range" min="0" max="500" step="1" value={sensitivity.maxThreshold ?? 0} onChange={(e) => onMaxThresholdChange(e.target.value)} />
          </label>
        )}
      </div>
    </>
  )
}
