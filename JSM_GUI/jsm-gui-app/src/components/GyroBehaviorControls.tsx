import { useEffect, useState } from 'react'
import { SensitivityValues } from '../utils/keymap'
import { Card } from './Card'
import { SectionActions } from './SectionActions'
import { getLockMessage } from '../constants/messages'
import { controllerLabel, formatVidPid } from '../utils/controllers'
import { t } from '../i18n'
import { HelpTip } from './HelpTip'
import styles from './Gyro.module.css'
import { NumberField } from './NumberField'


const TICK_TIME_OPTIONS = [
  { value: '1', label: '1 ms' },
  { value: '2', label: '2 ms' },
  { value: '3', label: '3 ms' },
]

// `value` is the JSM GYRO_SPACE argument — never translated. Only the visible
// label is localised, at render time so it follows the active language.
const GYRO_SPACE_OPTIONS = [
  { value: 'LOCAL', labelKey: 'Local' },
  { value: 'YAW_PLUS_ROLL', labelKey: 'Yaw + Roll' },
  { value: 'PLAYER_TURN', labelKey: 'Player Turn' },
  { value: 'WORLD_TURN', labelKey: 'World Turn' },
]

type GyroBehaviorControlsProps = {
  sensitivity: SensitivityValues
  isCalibrating: boolean
  statusMessage?: string | null
  devices?: {
    handle: number
    type: number
    split?: number
    vid?: number
    pid?: number
  }[]
  ignoredDevices?: string[]
  onToggleIgnoreDevice?: (vid: number, pid: number, ignore: boolean) => void
  autoConnect?: boolean
  onAutoConnectChange?: (enabled: boolean) => void
  onRefreshDevices?: () => Promise<boolean>
  onInGameSensChange: (value: string) => void
  onRealWorldCalibrationChange: (value: string) => void
  onTickTimeChange: (value: string) => void
  onGyroSpaceChange: (value: string) => void
  onGyroAxisXChange: (value: string) => void
  onGyroAxisYChange: (value: string) => void
  counterOsMouseSpeed: boolean
  onCounterOsMouseSpeedChange: (enabled: boolean) => void
  onOpenCalibration?: () => void
  onOpenRwcGuide?: () => void
  hasPendingChanges: boolean
  onApply: () => void
  onCancel: () => void
  lockMessage?: string
  appliedSampleHz?: string
  backendChoice?: 'SDL' | 'legacy'
}

export function GyroBehaviorControls({
  sensitivity,
  isCalibrating,
  statusMessage,
  devices,
  ignoredDevices,
  onToggleIgnoreDevice,
  autoConnect = true,
  onAutoConnectChange,
  onRefreshDevices,
  onInGameSensChange,
  onRealWorldCalibrationChange,
  onTickTimeChange,
  onGyroSpaceChange,
  onGyroAxisXChange,
  onGyroAxisYChange,
  counterOsMouseSpeed,
  onCounterOsMouseSpeedChange,
  onOpenCalibration,
  onOpenRwcGuide,
  hasPendingChanges,
  onApply,
  onCancel,
  lockMessage = getLockMessage(),
  appliedSampleHz,
  backendChoice = 'SDL',
}: GyroBehaviorControlsProps) {
  const [scanning, setScanning] = useState(false)
  const [osMouseSpeed, setOsMouseSpeed] = useState<{ registryValue: number; multiplier: number; outputFactor: number } | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = () => {
      window.electronAPI?.getOsMouseSpeed?.()
        .then(result => {
          if (cancelled || !result?.success) return
          if (typeof result.multiplier !== 'number' || typeof result.registryValue !== 'number') return
          setOsMouseSpeed({
            registryValue: result.registryValue,
            multiplier: result.multiplier,
            outputFactor: typeof result.outputFactor === 'number' ? result.outputFactor : 1 / result.multiplier,
          })
        })
        .catch(err => console.error('Failed to read OS mouse speed', err))
    }
    load()
    window.addEventListener('focus', load)
    return () => {
      cancelled = true
      window.removeEventListener('focus', load)
    }
  }, [])

  const formatMultiplier = (value: number) => {
    const rounded = Math.round(value * 100) / 100
    return Number.isInteger(rounded) ? rounded.toFixed(1) : String(rounded)
  }

  const handleRefreshDevices = async () => {
    if (!onRefreshDevices || scanning) return
    setScanning(true)
    try {
      await onRefreshDevices()
    } finally {
      setScanning(false)
    }
  }

  return (
    <Card className="control-panel" lockable locked={isCalibrating} lockMessage={lockMessage}>
      <h2>{t('Gyro Behavior')}</h2>
      {(onOpenCalibration || onOpenRwcGuide) && (
        <div className="flex-inputs">
          {onOpenRwcGuide && (
            <button type="button" className="secondary-btn full-width-btn" onClick={onOpenRwcGuide} disabled={isCalibrating}>
              {t('Easy real world calibration method')}
            </button>
          )}
          {onOpenCalibration && (
            <button type="button" className="secondary-btn full-width-btn" onClick={onOpenCalibration} disabled={isCalibrating}>
              {t('Calculate real world calibration manually')}
            </button>
          )}
        </div>
      )}
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Real World Calibration')}</span>
            <HelpTip id="rwc" />
          </div>
          <NumberField
            step="0.1"
            value={sensitivity.realWorldCalibration ?? ''}
            onChange={(value) => onRealWorldCalibrationChange(value)}
          />
        </label>
        <label>
          <div className="label-row">
            <span>{t('In-Game Sensitivity')}</span>
            <HelpTip id="inGameSens" />
          </div>
          <NumberField
            step="0.1"
            value={sensitivity.inGameSens ?? ''}
            onChange={(value) => onInGameSensChange(value)}
          />
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Polling Tick Time')}</span>
            {appliedSampleHz && <span className="field-description inline-helper">{appliedSampleHz} Hz</span>}
            <HelpTip id="tickTime" />
          </div>
          <select
            value={sensitivity.tickTime?.toString() ?? ''}
            onChange={(e) => onTickTimeChange(e.target.value)}
          >
            <option value="">{t('Use default')}</option>
            {TICK_TIME_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <div className="label-row">
            <span>{t('Gyro Space')}</span>
            <HelpTip id="gyroSpace" />
          </div>
          <select
            value={sensitivity.gyroSpace ?? ''}
            onChange={(e) => onGyroSpaceChange(e.target.value)}
          >
            <option value="">{t('Use default')}</option>
            {GYRO_SPACE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          {t('Gyro Axis X')}
          <select
            value={sensitivity.gyroAxisX ?? ''}
            onChange={(e) => onGyroAxisXChange(e.target.value)}
          >
            <option value="">{t('Default')}</option>
            <option value="INVERTED">{t('Inverted')}</option>
          </select>
        </label>
        <label>
          {t('Gyro Axis Y')}
          <select
            value={sensitivity.gyroAxisY ?? ''}
            onChange={(e) => onGyroAxisYChange(e.target.value)}
          >
            <option value="">{t('Default')}</option>
            <option value="INVERTED">{t('Inverted')}</option>
          </select>
        </label>
      </div>
      <div className="flex-inputs">
        <label>
          <div className="label-row">
            <span>{t('Counter OS mouse speed')}</span>
            <HelpTip id="counterOs" />
          </div>
          <p className="field-description">{t('Enable for non-raw-input games when Windows pointer speed isn’t 6/11.')}</p>
          {osMouseSpeed && (
            <p className={osMouseSpeed.multiplier === 1 ? 'field-description' : styles.mouseSpeedHint}>
              {t('Windows mouse multiplier: {multiplier}× (registry value {registry})', {
                multiplier: formatMultiplier(osMouseSpeed.multiplier),
                registry: osMouseSpeed.registryValue,
              })}
              {' · '}
              {osMouseSpeed.multiplier === 1
                ? t('System multiplier is 1.0× — Counter OS mouse speed does not change output.')
                : t('With Counter OS mouse speed ON, JSM output is scaled ×{factor}. Raw Input games ignore this — keep it OFF for them.', {
                    factor: formatMultiplier(osMouseSpeed.outputFactor),
                  })}
            </p>
          )}
          <select
            className="app-select"
            value={counterOsMouseSpeed ? 'ON' : 'OFF'}
            onChange={(event) => onCounterOsMouseSpeedChange(event.target.value === 'ON')}
            disabled={isCalibrating}
          >
            <option value="OFF">{t('Off (default)')}</option>
            <option value="ON">{t('On')}</option>
          </select>
        </label>
      </div>
      <div className="flex-inputs">
        <div>
          <div className="label-row">
            <span>{t('Connected controllers')}</span>
            <HelpTip id="deviceHotplug" />
          </div>
          <p className="field-description">{t('Controller type and VID:PID detected by JSM. Toggle to ignore gyro output per device.')}</p>
          <div className={styles.deviceToolbar}>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleRefreshDevices}
              disabled={isCalibrating || scanning || backendChoice === 'legacy'}
            >
              {scanning ? t('Scanning…') : t('Scan for controllers')}
            </button>
            <label
              className={styles.autoConnectInline}
              title={t('Toggles JSM AUTOCONNECT: when off, newly connected controllers are not picked up until you scan.')}
            >
              <input
                type="checkbox"
                checked={autoConnect}
                disabled={isCalibrating || scanning || backendChoice === 'legacy'}
                onChange={(event) => onAutoConnectChange?.(event.target.checked)}
              />
              <span>{t('Auto-detect new controllers')}</span>
            </label>
          </div>
          {devices && devices.length > 0 ? (
            <div className={styles.controllerList}>
              {devices.map(dev => {
                const id = formatVidPid(dev.vid, dev.pid)
                const isIgnored = id ? ignoredDevices?.includes(id.toLowerCase()) : false
                const disabled = !dev.vid || !dev.pid
                return (
                  <div key={dev.handle} className={styles.controllerCard}>
                    <div className={styles.controllerEntry}>
                      {controllerLabel(dev.type)}
                      {id && <span className={styles.controllerVidpid}>: {id}</span>}
                    </div>
                    <label className={styles.toggleSwitch}>
                      <span className={styles.toggleLabel}>{t('Ignore gyro output')}</span>
                      <div className={styles.toggleWrapper}>
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={Boolean(isIgnored)}
                          onChange={(event) => {
                            if (!dev.vid || !dev.pid) return
                            onToggleIgnoreDevice?.(dev.vid, dev.pid, event.target.checked)
                          }}
                        />
                        <span className={styles.toggleSlider} />
                      </div>
                    </label>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className={styles.deviceEmpty}>
              {backendChoice === 'legacy'
                ? t('Controller detection needs the SDL backend. Switch to SDL in the top-right menu.')
                : t('No controller detected. Connect a controller, then click Scan for controllers.')}
            </p>
          )}
        </div>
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
