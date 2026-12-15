import { KeymapSection } from '../KeymapSection'
import { SectionActions } from '../SectionActions'
import { t } from '../../i18n'
import keymapStyles from '../Keymap.module.css'
import { NumberField } from '../NumberField'

type GlobalControlsSectionProps = {
  holdPressTimeSeconds: number
  holdPressTimeIsCustom: boolean
  holdPressTimeDefault: number
  onHoldPressTimeChange: (value: string) => void
  doublePressWindowSeconds: number
  doublePressWindowIsCustom: boolean
  onDoublePressWindowChange: (value: string) => void
  simPressWindowSeconds: number
  simPressWindowIsCustom: boolean
  onSimPressWindowChange: (value: string) => void
  lightBarColor: string | null
  onLightBarChange: (color: string | null) => void
  hasPendingChanges: boolean
  statusMessage?: string | null
  onApply: () => void
  onCancel: () => void
  applyDisabled?: boolean
}

export function GlobalControlsSection({
  holdPressTimeSeconds,
  holdPressTimeIsCustom,
  holdPressTimeDefault,
  onHoldPressTimeChange,
  doublePressWindowSeconds,
  doublePressWindowIsCustom,
  onDoublePressWindowChange,
  simPressWindowSeconds,
  simPressWindowIsCustom,
  onSimPressWindowChange,
  lightBarColor,
  onLightBarChange,
  hasPendingChanges,
  statusMessage,
  onApply,
  onCancel,
  applyDisabled,
}: GlobalControlsSectionProps) {
  const renderRow = (
    title: string,
    caption: string,
    value: number,
    onChange: (value: string) => void
  ) => (
    <div className={keymapStyles.globalControlRow} data-capture-ignore="true">
      <div className={keymapStyles.globalControlText}>
        <span className={keymapStyles.globalControlTitle}>{title}</span>
        <span className={keymapStyles.globalControlCaption}>{caption}</span>
      </div>
      <div className={keymapStyles.globalControlInputGroup}>
        <NumberField min="0" max="1" step="0.01" value={value} onChange={(value) => onChange(value)} />
        <span className={keymapStyles.globalControlUnit}>{t('seconds')}</span>
      </div>
    </div>
  )

  return (
    <>
      <KeymapSection
        title={t('Global controls')}
        description={t('Timing windows that apply whenever those binding types are in use.')}
      >
        <div className={keymapStyles.globalControls}>
          {renderRow(
            t('Tap vs hold press threshold'),
            holdPressTimeIsCustom
              ? t('Custom HOLD_PRESS_TIME saved')
              : t('Using default ({ms} ms)', { ms: Math.round(holdPressTimeDefault * 1000) }),
            holdPressTimeSeconds,
            onHoldPressTimeChange
          )}
          {renderRow(
            t('Double press window'),
            doublePressWindowIsCustom
              ? t('Custom DBL_PRESS_WINDOW saved')
              : t('Using default ({ms} ms)', { ms: Math.round(holdPressTimeDefault * 1000) }),
            doublePressWindowSeconds,
            onDoublePressWindowChange
          )}
          {renderRow(
            t('Simultaneous press window'),
            simPressWindowIsCustom
              ? t('Custom SIM_PRESS_WINDOW saved')
              : t('Using default ({ms} ms)', { ms: Math.round(holdPressTimeDefault * 1000) }),
            simPressWindowSeconds,
            onSimPressWindowChange
          )}
          <div className={keymapStyles.globalControlRow} data-capture-ignore="true">
            <div className={keymapStyles.globalControlText}>
              <span className={keymapStyles.globalControlTitle}>{t('Light bar color')}</span>
              <span className={keymapStyles.globalControlCaption}>
                {lightBarColor ? `LIGHT_BAR = x${lightBarColor.slice(1).toLowerCase()}` : t('Not set (using default)')}
              </span>
            </div>
            <div className={keymapStyles.globalControlInputGroup}>
              <input
                type="color"
                value={lightBarColor ?? '#ffffff'}
                onChange={(e) => onLightBarChange(e.target.value)}
                className={keymapStyles.lightBarColorPicker}
              />
              {lightBarColor && (
                <button
                  type="button"
                  className={keymapStyles.lightBarClearBtn}
                  onClick={() => onLightBarChange(null)}
                >
                  {t('Clear')}
                </button>
              )}
            </div>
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
