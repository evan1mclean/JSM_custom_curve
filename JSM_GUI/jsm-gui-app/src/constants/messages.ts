import { t } from '../i18n'

/**
 * Display text only — never feed these strings to JoyShockMapper. JSM commands
 * and values are protocol strings and must stay in English (see the senders in
 * hooks/ and utils/configSerializer.ts).
 *
 * These are getters rather than constants so the language can change at runtime
 * without reloading the window.
 */

export const getLockMessage = () => t('Calibrating — place controller on a flat surface')
export const getPendingMessage = () =>
  t('Pending changes — click Apply to send to JoyShockMapper.')

export const getApplyKeymapFailedMessage = () => t('Failed to apply keymap.')
export const getLoadProfileFailedMessage = () => t('Failed to load profile from library.')
export const getCreateProfileFailedMessage = () => t('Failed to create profile.')
export const getRenameProfileFailedMessage = () => t('Failed to rename profile.')
export const getDeleteProfileFailedMessage = () => t('Failed to delete profile.')
export const getImportProfileFailedMessage = () => t('Failed to import profile.')
export const getCopyProfileFailedMessage = () => t('Failed to copy active profile.')
export const getEmptyProfileNameMessage = () => t('Profile name cannot be empty.')

// `.txt` profile files (and the text editor) stay in English, only the
// surrounding UI is translated.
export const formatAppliedProfileMessage = (profileName: string, restarted: boolean) =>
  restarted
    ? t('Applied {name} to JoyShockMapper (restarted).', { name: profileName })
    : t('Applied {name} to JoyShockMapper.', { name: profileName })

export const formatLoadedProfileMessage = (profileName: string) =>
  t('Loaded "{name}" from library and applied it to JoyShockMapper.', { name: profileName })

export const formatDeletedProfileMessage = (profileName: string) =>
  t('Deleted "{name}" from library.', { name: profileName })

export const formatImportedProfileMessage = (profileName: string) =>
  t('Imported "{name}" into the editor. Click Apply to use it.', { name: profileName })

export const formatCopiedProfileMessage = (profileName: string) =>
  t('Copied active profile to "{name}".', { name: profileName })

// Calibration
export const getCalibrationPresetLoadedMessage = () => t('Calibration preset loaded.')
export const getCalibrationPresetFailedMessage = () => t('Failed to load calibration preset.')
export const getCalibrationNoResponseMessage = () => t('No response captured.')
export const formatCalibrationRunFailed = (err: unknown) =>
  t('Failed to run calculation: {error}', { error: String(err) })
