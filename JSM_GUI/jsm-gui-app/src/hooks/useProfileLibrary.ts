import { useCallback, useEffect, useState } from 'react'
import { ensureHeaderLines, sanitizeImportedConfig } from '../utils/config'
import { parseConfigText, serializeConfig } from '../utils/configSerializer'
import {
  formatAppliedProfileMessage,
  formatCopiedProfileMessage,
  formatDeletedProfileMessage,
  formatImportedProfileMessage,
  getApplyKeymapFailedMessage,
  getCopyProfileFailedMessage,
  getCreateProfileFailedMessage,
  getDeleteProfileFailedMessage,
  getEmptyProfileNameMessage,
  getImportProfileFailedMessage,
  getLoadProfileFailedMessage,
  getRenameProfileFailedMessage,
} from '../constants/messages'
import { t } from '../i18n'
import { showToast } from '../utils/toast'

type ApplyConfigOptions = {
  profileNameOverride?: string
  textOverride?: string
  profilePathOverride?: string
  normalize?: boolean
}

type UseProfileLibraryParams = {
  configText: string
  setConfigText: (value: string) => void
  setAppliedConfig: (value: string) => void
  setStatusMessage: (value: string | null) => void
  resetPendingSensitivityChanges: () => void
}

export function useProfileLibrary({
  configText,
  setConfigText,
  setAppliedConfig,
  setStatusMessage,
  resetPendingSensitivityChanges,
}: UseProfileLibraryParams) {
  const [libraryProfiles, setLibraryProfiles] = useState<string[]>([])
  const [isLibraryLoading, setIsLibraryLoading] = useState(false)
  const [editedLibraryNames, setEditedLibraryNames] = useState<Record<string, string>>({})
  const [currentLibraryProfile, setCurrentLibraryProfile] = useState<string | null>(null)
  const [activeProfilePath, setActiveProfilePath] = useState<string>('')
  const refreshActiveProfile = useCallback(async () => {
    if (!window.electronAPI?.getActiveProfile) return
    try {
      const result = await window.electronAPI.getActiveProfile()
      if (result) {
        resetPendingSensitivityChanges()
        setConfigText(result.content ?? '')
        setAppliedConfig(result.content ?? '')
        setCurrentLibraryProfile(result.name ?? null)
        setActiveProfilePath(result.path ?? '')
      }
    } catch (err) {
      console.error('Failed to load active profile', err)
    }
  }, [resetPendingSensitivityChanges, setAppliedConfig, setConfigText])

  const refreshLibraryProfiles = useCallback(async (): Promise<string[]> => {
    if (!window.electronAPI?.listLibraryProfiles) {
      setLibraryProfiles([])
      setEditedLibraryNames({})
      return []
    }
    setIsLibraryLoading(true)
    try {
      const entries = await window.electronAPI.listLibraryProfiles()
      const sorted = entries ?? []
      setLibraryProfiles(sorted)
      setEditedLibraryNames(prev => {
        const next: Record<string, string> = {}
        sorted.forEach(name => {
          next[name] = prev[name] ?? name
        })
        return next
      })
      return sorted
    } catch (err) {
      console.error('Failed to load profile library', err)
      setLibraryProfiles([])
      setEditedLibraryNames({})
      return []
    } finally {
      setIsLibraryLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshLibraryProfiles()
  }, [refreshLibraryProfiles])

  useEffect(() => {
    refreshActiveProfile()
  }, [refreshActiveProfile])

  const applyConfig = useCallback(
    async (options?: ApplyConfigOptions) => {
      const sourceText = options?.textOverride ?? configText
      const sanitizedConfig = ensureHeaderLines(sourceText)
      const shouldNormalize = options?.normalize !== false
      const normalizedConfig = shouldNormalize ? serializeConfig(parseConfigText(sanitizedConfig)) : sanitizedConfig
      if (options?.textOverride !== undefined) {
        setConfigText(normalizedConfig)
      } else if (normalizedConfig !== configText) {
        setConfigText(normalizedConfig)
      }
      try {
        const targetPath = options?.profilePathOverride ?? activeProfilePath
        const result = await window.electronAPI?.applyProfile?.(targetPath, normalizedConfig)
        if (result?.path) {
          setActiveProfilePath(result.path)
        }
        const profileName = options?.profileNameOverride ?? currentLibraryProfile ?? t('Unsaved profile')
        const appliedMessage = formatAppliedProfileMessage(profileName, Boolean(result?.restarted))
        setStatusMessage(appliedMessage)
        showToast(appliedMessage)
        setAppliedConfig(normalizedConfig)
        setTimeout(() => setStatusMessage(null), 3000)
      } catch (err) {
        console.error(err)
        setStatusMessage(getApplyKeymapFailedMessage())
        showToast(getApplyKeymapFailedMessage(), 'error')
      }
    },
    [activeProfilePath, configText, currentLibraryProfile, setAppliedConfig, setConfigText, setStatusMessage]
  )

  const handleLoadProfileFromLibrary = useCallback(
    async (name: string): Promise<string | null> => {
      if (!window.electronAPI?.activateLibraryProfile) return null
      try {
        const result = await window.electronAPI.activateLibraryProfile(name)
        if (result?.content !== undefined) {
          const profileContent = result.content ?? ''
          const profileName = result.name ?? name
          const profilePath = result.path ?? ''
          resetPendingSensitivityChanges()
          setConfigText(profileContent)
          setAppliedConfig(profileContent)
          setCurrentLibraryProfile(profileName)
          setActiveProfilePath(profilePath)
          await applyConfig({
            profileNameOverride: profileName,
            textOverride: profileContent,
            profilePathOverride: profilePath,
          })
          const appliedMessage = formatAppliedProfileMessage(profileName, false)
          setStatusMessage(appliedMessage)
          setTimeout(() => setStatusMessage(null), 3000)
          return result.content
        }
      } catch (err) {
        console.error('Failed to load profile from library', err)
        setStatusMessage(getLoadProfileFailedMessage())
        showToast(getLoadProfileFailedMessage(), 'error')
        setTimeout(() => setStatusMessage(null), 3000)
        refreshLibraryProfiles()
      }
      return null
    },
    [applyConfig, refreshLibraryProfiles, resetPendingSensitivityChanges, setAppliedConfig, setConfigText, setStatusMessage]
  )

  const handleLibraryProfileNameChange = useCallback((originalName: string, value: string) => {
    setEditedLibraryNames(prev => ({
      ...prev,
      [originalName]: value,
    }))
  }, [])

  const handleCreateProfile = useCallback(async () => {
    if (!window.electronAPI?.createLibraryProfile) return
    try {
      const result = await window.electronAPI.createLibraryProfile()
      if (result) {
        const profileContent = result.content ?? ''
        const profileName = result.name ?? null
        const profilePath = result.path ?? ''
        resetPendingSensitivityChanges()
        setConfigText(profileContent)
        setAppliedConfig(profileContent)
        setCurrentLibraryProfile(profileName)
        setActiveProfilePath(profilePath)
        setEditedLibraryNames(prev => ({
          ...prev,
          [profileName ?? '']: profileName ?? '',
        }))
        await applyConfig({
          profileNameOverride: profileName ?? t('Unsaved profile'),
          textOverride: profileContent,
          profilePathOverride: profilePath,
        })
        refreshLibraryProfiles()
      }
    } catch (err) {
      console.error('Failed to create profile', err)
      setStatusMessage(getCreateProfileFailedMessage())
      setTimeout(() => setStatusMessage(null), 3000)
    }
  }, [applyConfig, refreshLibraryProfiles, resetPendingSensitivityChanges, setAppliedConfig, setConfigText, setStatusMessage])

  const handleRenameProfile = useCallback(
    async (originalName: string) => {
      if (!window.electronAPI?.renameLibraryProfile) return
      const pendingName = (editedLibraryNames[originalName] ?? originalName).trim()
      if (!pendingName) {
        setStatusMessage(getEmptyProfileNameMessage())
        showToast(getEmptyProfileNameMessage(), 'error')
        setTimeout(() => setStatusMessage(null), 3000)
        return
      }
      try {
        const result = await window.electronAPI.renameLibraryProfile(originalName, pendingName)
          if (result) {
            if (currentLibraryProfile === originalName) {
              setCurrentLibraryProfile(result.name ?? originalName)
              setActiveProfilePath(result.path ?? activeProfilePath)
              if (result.content !== undefined) {
                resetPendingSensitivityChanges()
                setConfigText(result.content)
                setAppliedConfig(result.content)
              }
            }
            setEditedLibraryNames(prev => {
            const next = { ...prev }
            delete next[originalName]
            next[result.name ?? originalName] = result.name ?? originalName
            return next
          })
          refreshLibraryProfiles()
        }
      } catch (err) {
        console.error('Failed to rename profile', err)
        setStatusMessage(getRenameProfileFailedMessage())
        showToast(getRenameProfileFailedMessage(), 'error')
        setTimeout(() => setStatusMessage(null), 3000)
      }
    },
    [
      activeProfilePath,
      currentLibraryProfile,
      editedLibraryNames,
      refreshLibraryProfiles,
      resetPendingSensitivityChanges,
      setAppliedConfig,
      setConfigText,
      setStatusMessage,
    ]
  )

  const handleDeleteLibraryProfile = useCallback(
    async (name: string) => {
      if (!window.electronAPI?.deleteLibraryProfile) return
      try {
        const response = (await window.electronAPI.deleteLibraryProfile(name)) ?? { success: true }
        const entries = (await refreshLibraryProfiles()) ?? []
        setEditedLibraryNames(prev => {
          const next = { ...prev }
          delete next[name]
          if (response.fallback?.name) {
            next[response.fallback.name] = response.fallback.name
          }
          return next
        })
        if (currentLibraryProfile === name) {
          const fallback = response.fallback
          if (fallback) {
            resetPendingSensitivityChanges()
            setCurrentLibraryProfile(fallback.name ?? null)
            setConfigText(fallback.content ?? '')
            setAppliedConfig(fallback.content ?? '')
            setActiveProfilePath(fallback.path ?? '')
            await applyConfig({
              profileNameOverride: fallback.name ?? t('Unsaved profile'),
              textOverride: fallback.content ?? '',
              profilePathOverride: fallback.path ?? '',
            })
          } else if (entries.length > 0) {
            const fallbackName = entries[0]
            const content = await handleLoadProfileFromLibrary(fallbackName)
            if (content !== null) {
              const relativePath = `profiles-library/${fallbackName}.txt`
              resetPendingSensitivityChanges()
              setCurrentLibraryProfile(fallbackName)
              setActiveProfilePath(relativePath)
              await applyConfig({
                profileNameOverride: fallbackName,
                textOverride: content,
                profilePathOverride: relativePath,
              })
            }
          } else {
            resetPendingSensitivityChanges()
            setCurrentLibraryProfile(null)
            setConfigText('')
            setAppliedConfig('')
            setActiveProfilePath('')
            await applyConfig({ profileNameOverride: t('Unsaved profile'), textOverride: '', profilePathOverride: '' })
          }
        }
        setStatusMessage(formatDeletedProfileMessage(name))
        showToast(formatDeletedProfileMessage(name))
        setTimeout(() => setStatusMessage(null), 3000)
      } catch (err) {
        console.error('Failed to delete profile', err)
        setStatusMessage(getDeleteProfileFailedMessage())
        showToast(getDeleteProfileFailedMessage(), 'error')
        setTimeout(() => setStatusMessage(null), 3000)
      }
    },
    [
      applyConfig,
      currentLibraryProfile,
      handleLoadProfileFromLibrary,
      refreshLibraryProfiles,
      resetPendingSensitivityChanges,
      setAppliedConfig,
      setConfigText,
      setStatusMessage,
    ]
  )

  const handleImportProfile = useCallback(
    async (fileName: string, fileContent: string) => {
      if (!fileContent) return
      const baseName = fileName.replace(/\.[^/.]+$/, '') || fileName || 'Imported Profile'
      try {
        const sanitized = sanitizeImportedConfig(fileContent)
        const result = await window.electronAPI?.saveLibraryProfile?.(baseName, sanitized)
        const savedName = result?.name ?? baseName
        resetPendingSensitivityChanges()
        await handleLoadProfileFromLibrary(savedName)
        const importedMessage = formatImportedProfileMessage(savedName)
        setStatusMessage(importedMessage)
        showToast(importedMessage)
        setTimeout(() => setStatusMessage(null), 3000)
        refreshLibraryProfiles()
      } catch (err) {
        console.error('Failed to import profile', err)
        setStatusMessage(getImportProfileFailedMessage())
        showToast(getImportProfileFailedMessage(), 'error')
        setTimeout(() => setStatusMessage(null), 3000)
      }
    },
    [handleLoadProfileFromLibrary, refreshLibraryProfiles, resetPendingSensitivityChanges, setStatusMessage]
  )

  const handleCopyActiveProfile = useCallback(async () => {
    if (!window.electronAPI?.copyActiveProfile) return null
    try {
      const result = await window.electronAPI.copyActiveProfile()
      if (result) {
        const profileName = result.name ?? 'Copied profile'
        resetPendingSensitivityChanges()
        setConfigText(result.content ?? '')
        setAppliedConfig(result.content ?? '')
        setCurrentLibraryProfile(profileName)
        setActiveProfilePath(result.path ?? '')
        const message = formatCopiedProfileMessage(profileName)
        setStatusMessage(message)
        showToast(message)
        setTimeout(() => setStatusMessage(null), 3000)
        refreshLibraryProfiles()
        return result
      }
    } catch (err) {
      console.error('Failed to copy active profile', err)
      setStatusMessage(getCopyProfileFailedMessage())
      showToast(getCopyProfileFailedMessage(), 'error')
      setTimeout(() => setStatusMessage(null), 3000)
    }
    return null
  }, [refreshLibraryProfiles, resetPendingSensitivityChanges, setActiveProfilePath, setAppliedConfig, setConfigText, setStatusMessage])

  return {
    libraryProfiles,
    isLibraryLoading,
    editedLibraryNames,
    currentLibraryProfile,
    activeProfilePath,
    setCurrentLibraryProfile,
    setActiveProfilePath,
    refreshLibraryProfiles,
    applyConfig,
    handleLoadProfileFromLibrary,
    handleLibraryProfileNameChange,
    handleCreateProfile,
    handleRenameProfile,
    handleDeleteLibraryProfile,
    handleImportProfile,
    handleCopyActiveProfile,
    setEditedLibraryNames,
    refreshActiveProfile,
  }
}
