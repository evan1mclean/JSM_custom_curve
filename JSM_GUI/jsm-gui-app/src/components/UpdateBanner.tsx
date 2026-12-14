import { useEffect, useState } from 'react'
import styles from './Misc.module.css'
import { t } from '../i18n'

type UpdateState =
  | { phase: 'idle' }
  | { phase: 'available'; version: string }
  | { phase: 'downloading' }
  | { phase: 'ready' }

export function UpdateBanner() {
  const [update, setUpdate] = useState<UpdateState>({ phase: 'idle' })
  const [dismissed, setDismissed] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const removeAvailable = window.electronAPI?.onUpdateAvailable?.((version) => {
      setUpdate({ phase: 'available', version })
      setDismissed(false)
    })
    const removeProgress = window.electronAPI?.onUpdateDownloadProgress?.((percent) => {
      setProgress(percent)
    })
    const removeDownloaded = window.electronAPI?.onUpdateDownloaded?.(() => {
      setUpdate({ phase: 'ready' })
    })
    return () => {
      removeAvailable?.()
      removeProgress?.()
      removeDownloaded?.()
    }
  }, [])

  if (update.phase === 'idle' || dismissed) return null

  return (
    <div className={styles.updateBanner}>
      {update.phase === 'available' && (
        <>
          <span>{t('Update v{version} available.', { version: update.version })}</span>
          <div className={styles.updateBannerActions}>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setUpdate({ phase: 'downloading' })
                window.electronAPI?.downloadUpdate?.()
              }}
            >
              {t('Download Now')}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setDismissed(true)}
            >
              {t('Later')}
            </button>
          </div>
        </>
      )}
      {update.phase === 'downloading' && (
        <span>{t('Downloading update… {progress}%', { progress })}</span>
      )}
      {update.phase === 'ready' && (
        <>
          <span>{t('Update ready to install.')}</span>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => window.electronAPI?.installUpdate?.()}
          >
            {t('Restart Now')}
          </button>
        </>
      )}
    </div>
  )
}
