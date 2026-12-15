import { useMemo, useState } from 'react'
import { getKeymapValue, updateKeymapEntry } from '../utils/keymap'
import { keyName } from '../constants/configKeys'
import { useSensitivityConfig } from './useSensitivityConfig'
import { useTouchpadConfig } from './useTouchpadConfig'
import { useStickConfig } from './useStickConfig'
import { useBindingsConfig } from './useBindingsConfig'

export function useKeymapConfig() {
  const [configText, setConfigText] = useState('')
  const [appliedConfig, setAppliedConfig] = useState('')

  const sensitivityConfig = useSensitivityConfig({ configText, setConfigText })
  const touchpadConfig = useTouchpadConfig({ configText, setConfigText })
  const stickConfig = useStickConfig({ configText, setConfigText })
  const bindingsConfig = useBindingsConfig({ configText, setConfigText })

  const ignoredGyroDevices = useMemo(() => {
    const raw = getKeymapValue(configText, keyName.IGNORE_GYRO_DEVICES) ?? ''
    return raw
      .split(/\s+/)
      .map(token => token.trim())
      .filter(Boolean)
      .map(token => token.toLowerCase())
  }, [configText])

  // JSM hotplugs new controllers by default; `AUTOCONNECT=OFF` disables it.
  const autoConnect = useMemo(() => {
    const raw = getKeymapValue(configText, 'AUTOCONNECT')
    return !raw || raw.trim().toUpperCase() !== 'OFF'
  }, [configText])

  const handleAutoConnectChange = (enabled: boolean) => {
    setConfigText(prev => updateKeymapEntry(prev, 'AUTOCONNECT', [enabled ? 'ON' : 'OFF']))
  }

  const hasPendingChanges = configText !== appliedConfig || sensitivityConfig.hasPendingSensitivityChanges

  const handleCancel = () => {
    sensitivityConfig.resetPendingSensitivityChanges()
    setConfigText(appliedConfig)
  }

  return {
    configText,
    setConfigText,
    appliedConfig,
    setAppliedConfig,
    hasPendingChanges,
    handleCancel,
    ignoredGyroDevices,
    finalizePendingValues: sensitivityConfig.finalizePendingValues,
    // Sensitivity slice
    sensitivityView: sensitivityConfig.sensitivityView,
    setSensitivityView: sensitivityConfig.setSensitivityView,
    sensitivityModeshiftButton: sensitivityConfig.sensitivityModeshiftButton,
    sensitivity: sensitivityConfig.sensitivity,
    modeshiftSensitivity: sensitivityConfig.modeshiftSensitivity,
    activeSensitivityPrefix: sensitivityConfig.activeSensitivityPrefix,
    baseMode: sensitivityConfig.baseMode,
    modeshiftMode: sensitivityConfig.modeshiftMode,
    selectedBaseMode: sensitivityConfig.selectedBaseMode,
    selectedModeshiftMode: sensitivityConfig.selectedModeshiftMode,
    holdPressTimeSeconds: sensitivityConfig.holdPressTimeSeconds,
    holdPressTimeIsCustom: sensitivityConfig.holdPressTimeIsCustom,
    doublePressWindowSeconds: sensitivityConfig.doublePressWindowSeconds,
    doublePressWindowIsCustom: sensitivityConfig.doublePressWindowIsCustom,
    simPressWindowSeconds: sensitivityConfig.simPressWindowSeconds,
    simPressWindowIsCustom: sensitivityConfig.simPressWindowIsCustom,
    lightBarColor: sensitivityConfig.lightBarColor,
    handleLightBarChange: sensitivityConfig.handleLightBarChange,
    triggerThresholdValue: sensitivityConfig.triggerThresholdValue,
    handleSensitivityModeshiftButtonChange: sensitivityConfig.handleSensitivityModeshiftButtonChange,
    handleThresholdChange: sensitivityConfig.handleThresholdChange,
    handleCutoffSpeedChange: sensitivityConfig.handleCutoffSpeedChange,
    handleCutoffRecoveryChange: sensitivityConfig.handleCutoffRecoveryChange,
    handleSmoothTimeChange: sensitivityConfig.handleSmoothTimeChange,
    handleSmoothThresholdChange: sensitivityConfig.handleSmoothThresholdChange,
    handleSmoothingDecayChange: sensitivityConfig.handleSmoothingDecayChange,
    handleOneEuroFilterChange: sensitivityConfig.handleOneEuroFilterChange,
    handleOneEuroMinCutoffChange: sensitivityConfig.handleOneEuroMinCutoffChange,
    handleOneEuroSpeedCoeffChange: sensitivityConfig.handleOneEuroSpeedCoeffChange,
    handleAngleSnapChange: sensitivityConfig.handleAngleSnapChange,
    handleAngleSnapSmoothChange: sensitivityConfig.handleAngleSnapSmoothChange,
    handleDecelBrakeStrengthChange: sensitivityConfig.handleDecelBrakeStrengthChange,
    handleDecelBrakeThresholdChange: sensitivityConfig.handleDecelBrakeThresholdChange,
    handleTickTimeChange: sensitivityConfig.handleTickTimeChange,
    handleHoldPressTimeChange: sensitivityConfig.handleHoldPressTimeChange,
    handleDoublePressWindowChange: sensitivityConfig.handleDoublePressWindowChange,
    handleSimPressWindowChange: sensitivityConfig.handleSimPressWindowChange,
    handleTriggerThresholdChange: sensitivityConfig.handleTriggerThresholdChange,
    handleGyroSpaceChange: sensitivityConfig.handleGyroSpaceChange,
    handleGyroAxisXChange: sensitivityConfig.handleGyroAxisXChange,
    handleGyroAxisYChange: sensitivityConfig.handleGyroAxisYChange,
    handleDualSensChange: sensitivityConfig.handleDualSensChange,
    handleStaticSensChange: sensitivityConfig.handleStaticSensChange,
    handleRollContributionChange: sensitivityConfig.handleRollContributionChange,
    handleModeSelection: sensitivityConfig.handleModeSelection,
    handleInGameSensChange: sensitivityConfig.handleInGameSensChange,
    handleRealWorldCalibrationChange: sensitivityConfig.handleRealWorldCalibrationChange,
    switchToStaticMode: sensitivityConfig.switchToStaticMode,
    handleAccelCurveChange: sensitivityConfig.handleAccelCurveChange,
    handleNaturalVHalfChange: sensitivityConfig.handleNaturalVHalfChange,
    handlePowerVRefChange: sensitivityConfig.handlePowerVRefChange,
    handlePowerExponentChange: sensitivityConfig.handlePowerExponentChange,
    handleJumpTauChange: sensitivityConfig.handleJumpTauChange,
    handleSigmoidMidChange: sensitivityConfig.handleSigmoidMidChange,
    handleSigmoidWidthChange: sensitivityConfig.handleSigmoidWidthChange,
    switchToAccelMode: sensitivityConfig.switchToAccelMode,
    // Touchpad slice
    touchpadModeValue: touchpadConfig.touchpadModeValue,
    gridSizeValue: touchpadConfig.gridSizeValue,
    touchpadSensitivityValue: touchpadConfig.touchpadSensitivityValue,
    handleTouchpadModeChange: touchpadConfig.handleTouchpadModeChange,
    handleGridSizeChange: touchpadConfig.handleGridSizeChange,
    handleTouchpadSensitivityChange: touchpadConfig.handleTouchpadSensitivityChange,
    // Stick slice
    handleStickDeadzoneChange: stickConfig.handleStickDeadzoneChange,
    handleStickModeChange: stickConfig.handleStickModeChange,
    handleRingModeChange: stickConfig.handleRingModeChange,
    handleStickModeShiftChange: stickConfig.handleStickModeShiftChange,
    handleAdaptiveTriggerChange: stickConfig.handleAdaptiveTriggerChange,
    stickAimHandlers: stickConfig.stickAimHandlers,
    stickFlickSettings: stickConfig.stickFlickSettings,
    stickFlickHandlers: stickConfig.stickFlickHandlers,
    mouseRingRadiusValue: stickConfig.mouseRingRadiusValue,
    handleMouseRingRadiusChange: stickConfig.handleMouseRingRadiusChange,
    counterOsMouseSpeedEnabled: stickConfig.counterOsMouseSpeedEnabled,
    handleCounterOsMouseSpeedChange: stickConfig.handleCounterOsMouseSpeedChange,
    stickDeadzoneDefaults: stickConfig.stickDeadzoneDefaults,
    leftStickDeadzone: stickConfig.leftStickDeadzone,
    rightStickDeadzone: stickConfig.rightStickDeadzone,
    stickModes: stickConfig.stickModes,
    stickModeShiftAssignments: stickConfig.stickModeShiftAssignments,
    stickAimSettings: stickConfig.stickAimSettings,
    adaptiveTriggerValue: stickConfig.adaptiveTriggerValue,
    zlModeValue: stickConfig.zlModeValue,
    zrModeValue: stickConfig.zrModeValue,
    handleZlModeChange: stickConfig.handleZlModeChange,
    handleZrModeChange: stickConfig.handleZrModeChange,
    handleStickSensChange: stickConfig.handleStickSensChange,
    handleStickPowerChange: stickConfig.handleStickPowerChange,
    handleStickAccelerationRateChange: stickConfig.handleStickAccelerationRateChange,
    handleStickAccelerationCapChange: stickConfig.handleStickAccelerationCapChange,
    handleToggleIgnoreGyroDevice: stickConfig.handleToggleIgnoreGyroDevice,
    autoConnect,
    handleAutoConnectChange,
    scrollSensValue: stickConfig.scrollSensValue,
    handleScrollSensChange: stickConfig.handleScrollSensChange,
    // Bindings slice
    handleFaceButtonBindingChange: bindingsConfig.handleFaceButtonBindingChange,
    handleModifierChange: bindingsConfig.handleModifierChange,
    handleSpecialActionAssignment: bindingsConfig.handleSpecialActionAssignment,
    handleClearSpecialAction: bindingsConfig.handleClearSpecialAction,
    trackballDecayValue: bindingsConfig.trackballDecayValue,
    handleTrackballDecayChange: bindingsConfig.handleTrackballDecayChange,
    resetPendingSensitivityChanges: sensitivityConfig.resetPendingSensitivityChanges,
  }
}
