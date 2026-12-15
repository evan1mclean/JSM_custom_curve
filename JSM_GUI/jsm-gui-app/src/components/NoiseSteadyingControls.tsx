import { Card } from './Card'
import { SensitivityValues } from '../utils/keymap'
import { TelemetryBanner } from './TelemetryBanner'
import telemetryStyles from './Telemetry.module.css'
import { SectionActions } from './SectionActions'
import { getLockMessage } from '../constants/messages'
import { t } from '../i18n'
import { HelpTip } from './HelpTip'
import { NumberField } from './NumberField'

type NoiseSteadyingControlsProps = {
  sensitivity: SensitivityValues
  isCalibrating: boolean
  hasPendingChanges: boolean
  statusMessage?: string | null
  onApply: () => void
  onCancel: () => void
  lockMessage?: string
  onCutoffSpeedChange: (value: string) => void
  onCutoffRecoveryChange: (value: string) => void
  onSmoothTimeChange: (value: string) => void
  onSmoothThresholdChange: (value: string) => void
  onSmoothingDecayChange: (value: string) => void
  onOneEuroFilterChange: (value: string) => void
  onOneEuroMinCutoffChange: (value: string) => void
  onOneEuroSpeedCoeffChange: (value: string) => void
  onAngleSnapChange: (value: string) => void
  onAngleSnapSmoothChange: (value: string) => void
  onDecelBrakeStrengthChange: (value: string) => void
  onDecelBrakeThresholdChange: (value: string) => void
  telemetry: {
    omega: string
    timestamp: string
    sampleHz?: string
  }
}

export function NoiseSteadyingControls({
  sensitivity,
  isCalibrating,
  hasPendingChanges,
  statusMessage,
  onApply,
  onCancel,
  lockMessage = getLockMessage(),
  onCutoffSpeedChange,
  onCutoffRecoveryChange,
  onSmoothTimeChange,
  onSmoothThresholdChange,
  onSmoothingDecayChange,
  onOneEuroFilterChange,
  onOneEuroMinCutoffChange,
  onOneEuroSpeedCoeffChange,
  onAngleSnapChange,
  onAngleSnapSmoothChange,
  onDecelBrakeStrengthChange,
  onDecelBrakeThresholdChange,
  telemetry,
}: NoiseSteadyingControlsProps) {
  return (
    <Card
      className="control-panel"
      lockable
      locked={isCalibrating}
      lockMessage={lockMessage}
    >
      <div className="section-header">
        <h2 className="section-title">{t('Noise & Steadying')}</h2>
        <p className="section-caption compact">
          {t('Increase deadzone/steadying to damp the live gyro noise shown below; higher values reduce tiny movements when the controller is at rest.')}
        </p>
      </div>
      <div className={telemetryStyles.telemetryInline}>
        <TelemetryBanner {...telemetry} />
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Deadzone (°/s)')}</span>
            <HelpTip id="deadzone" />
          </div>
          <NumberField
            step="0.01"
            min="0"
            value={sensitivity.cutoffSpeed ?? ''}
            onChange={(value) => onCutoffSpeedChange(value)}
          />
          <input
            type="range"
            min="0"
            max="5"
            step="0.01"
            value={sensitivity.cutoffSpeed ?? 0}
            onChange={(e) => onCutoffSpeedChange(e.target.value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Steadying (°/s)')}</span>
            <HelpTip id="steadying" />
          </div>
          <NumberField
            step="0.01"
            min="0"
            value={sensitivity.cutoffRecovery ?? ''}
            onChange={(value) => onCutoffRecoveryChange(value)}
          />
          <input
            type="range"
            min="0"
            max="5"
            step="0.01"
            value={sensitivity.cutoffRecovery ?? 0}
            onChange={(e) => onCutoffRecoveryChange(e.target.value)}
          />
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Gyro Smooth Time (sec)')}</span>
            <HelpTip id="smoothTime" />
          </div>
          <NumberField
            step="0.001"
            min="0"
            value={sensitivity.smoothTime ?? ''}
            onChange={(value) => onSmoothTimeChange(value)}
          />
          <input
            type="range"
            min="0"
            max="0.03"
            step="0.001"
            value={sensitivity.smoothTime ?? 0}
            onChange={(e) => onSmoothTimeChange(e.target.value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Gyro Smooth Threshold (RWS)')}</span>
            <HelpTip id="smoothThreshold" />
          </div>
          <NumberField
            step="1"
            min="0"
            value={sensitivity.smoothThreshold ?? ''}
            onChange={(value) => onSmoothThresholdChange(value)}
          />
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={sensitivity.smoothThreshold ?? 0}
            onChange={(e) => onSmoothThresholdChange(e.target.value)}
          />
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Gyro Smoothing Decay')}</span>
            <HelpTip id="smoothingDecay" />
          </div>
          <select
            value={sensitivity.smoothingDecay ?? 'OFF'}
            onChange={(e) => onSmoothingDecayChange(e.target.value)}
          >
            <option value="OFF">{t('Off')}</option>
            <option value="ON">{t('On')}</option>
          </select>
        </label>
        <label>
          <div className="label-row">
            <span>{t('One Euro Filter')}</span>
            <HelpTip id="oneEuro" />
          </div>
          <select
            value={sensitivity.oneEuroFilter ? 'ON' : 'OFF'}
            onChange={(e) => onOneEuroFilterChange(e.target.value)}
          >
            <option value="OFF">{t('Off')}</option>
            <option value="ON">{t('On')}</option>
          </select>
        </label>
      </div>
      {sensitivity.oneEuroFilter && (
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('One Euro Min Cutoff (default 6.0)')}</span>
            <HelpTip id="oneEuroMinCutoff" />
          </div>
          <NumberField
            step="0.1"
            min="0"
            value={sensitivity.oneEuroMinCutoff ?? ''}
            onChange={(value) => onOneEuroMinCutoffChange(value)}
          />
          <input
            type="range"
            min="0"
            max="20"
            step="0.1"
            value={sensitivity.oneEuroMinCutoff ?? 6}
            onChange={(e) => onOneEuroMinCutoffChange(e.target.value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('One Euro Speed Coeff (default 0.3)')}</span>
            <HelpTip id="oneEuroSpeed" />
          </div>
          <NumberField
            step="0.01"
            min="0"
            value={sensitivity.oneEuroSpeedCoeff ?? ''}
            onChange={(value) => onOneEuroSpeedCoeffChange(value)}
          />
          <input
            type="range"
            min="0"
            max="2"
            step="0.01"
            value={sensitivity.oneEuroSpeedCoeff ?? 0.3}
            onChange={(e) => onOneEuroSpeedCoeffChange(e.target.value)}
          />
        </label>
      </div>
      )}
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Angle Snapping (degrees)')}</span>
            <HelpTip id="angleSnap" />
          </div>
          <NumberField
            step="0.1"
            min="0"
            max="45"
            value={sensitivity.angleSnap ?? ''}
            onChange={(value) => onAngleSnapChange(value)}
          />
          <input
            type="range"
            min="0"
            max="45"
            step="0.1"
            value={sensitivity.angleSnap ?? 0}
            onChange={(e) => onAngleSnapChange(e.target.value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Ease Angle Snapping')}</span>
            <HelpTip id="angleSnapEase" />
          </div>
          <select
            value={sensitivity.angleSnapEase ?? 'OFF'}
            onChange={(e) => onAngleSnapSmoothChange(e.target.value)}
          >
            <option value="OFF">{t('Off')}</option>
            <option value="ON">{t('On')}</option>
          </select>
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Decel Brake Strength')}</span>
            <HelpTip id="decelBrake" />
          </div>
          <NumberField
            step="0.01"
            min="0"
            max="1"
            value={sensitivity.decelBrakeStrength ?? ''}
            onChange={(value) => onDecelBrakeStrengthChange(value)}
          />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={sensitivity.decelBrakeStrength ?? 0}
            onChange={(e) => onDecelBrakeStrengthChange(e.target.value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('Decel Brake Threshold (°/s)')}</span>
            <HelpTip id="decelBrakeThreshold" />
          </div>
          <NumberField
            step="0.1"
            min="1"
            max="60"
            value={sensitivity.decelBrakeThreshold ?? ''}
            onChange={(value) => onDecelBrakeThresholdChange(value)}
          />
          <input
            type="range"
            min="1"
            max="60"
            step="0.5"
            value={sensitivity.decelBrakeThreshold ?? 25}
            onChange={(e) => onDecelBrakeThresholdChange(e.target.value)}
          />
        </label>
      </div>
      <SectionActions
        hasPendingChanges={hasPendingChanges}
        statusMessage={statusMessage}
        onApply={onApply}
        onCancel={onCancel}
        applyDisabled={isCalibrating}
        className="control-actions"
      />
    </Card>
  )
}
