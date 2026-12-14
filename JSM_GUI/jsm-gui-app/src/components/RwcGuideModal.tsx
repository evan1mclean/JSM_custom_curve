import { useState } from 'react'
import { SectionActions } from './SectionActions'
import { t } from '../i18n'
import rwcGuideImage from '../assets/docs/mouse-sensitivity_guide.png'
import { NumberField } from './NumberField'

const MOUSE_SENSITIVITY_URL = 'https://www.mouse-sensitivity.com'

type RwcGuideModalProps = {
  isOpen: boolean
  inGameSens: string
  onClose: () => void
  onApplyRwc: (rwc: string) => void
}

export function RwcGuideModal({ isOpen, inGameSens, onClose, onApplyRwc }: RwcGuideModalProps) {
  const [counts, setCounts] = useState('')
  const [sens, setSens] = useState('')

  if (!isOpen) return null

  const effectiveSens = sens !== '' ? sens : inGameSens
  const countsNum = parseFloat(counts)
  const sensNum = parseFloat(effectiveSens)
  const computed =
    !isNaN(countsNum) && !isNaN(sensNum) && countsNum > 0 && sensNum > 0
      ? sensNum / (360 / countsNum)
      : null

  function handleApply() {
    if (computed !== null) {
      onApplyRwc(computed.toFixed(4))
      setCounts('')
      setSens('')
      onClose()
    }
  }

  function handleCancel() {
    setCounts('')
    setSens('')
    onClose()
  }

  function handleLinkClick(e: React.MouseEvent) {
    e.preventDefault()
    window.electronAPI?.openExternal?.(MOUSE_SENSITIVITY_URL)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{t('Easy real world calibration method')}</h3>
          <button className="secondary-btn" onClick={handleCancel}>{t('Close')}</button>
        </div>
        <p className="modal-description">
          {t('The easiest way to get your Real World Calibration value is via')}{' '}
          <a href={MOUSE_SENSITIVITY_URL} onClick={handleLinkClick}>
            mouse-sensitivity.com
          </a>
          . {t('Follow these steps:')}
        </p>
        <ol className="modal-description">
          <li>
            {t('Open the site and set the')} <strong>{t('Units')}</strong> {t('dropdown to')}{' '}
            <strong>{t('Counts')}</strong>.
          </li>
          <li>{t('Select your game from the game list.')}</li>
          <li>
            {t('Enter values for Sensitivity and DPI — any values work, but remember what you entered.')}
          </li>
          <li>
            {t('Take note of the')} <strong>{t('Counts')}</strong> {t('value the site displays.')}
          </li>
          <li>
            {t(
              'Enter that sensitivity and counts value in the fields below — your RWC will be computed automatically using:'
            )}
            <br />
            <code>RWC = sensitivity / (360 / counts)</code>
          </li>
        </ol>
        <img
          src={rwcGuideImage}
          alt={t('mouse-sensitivity.com guide screenshot')}
          style={{ width: '100%', borderRadius: 6, marginTop: 8, marginBottom: 8 }}
        />
        <div className="flex-inputs">
          <label>
            {t('In-Game Sensitivity')}
            <NumberField
              step="0.1"
              min="0"
              placeholder={inGameSens || t('e.g. 1')}
              value={sens}
              onChange={(value) => setSens(value)}
            />
          </label>
          <label>
            {t('Counts (from mouse-sensitivity.com)')}
            <NumberField
              step="1"
              min="1"
              placeholder={t('e.g. 14400')}
              value={counts}
              onChange={(value) => setCounts(value)}
            />
          </label>
        </div>
        {computed !== null && (
          <div className="flex-inputs">
            <label>
              {t('Computed RWC')}
              <NumberField readOnly value={computed.toFixed(4)} />
            </label>
          </div>
        )}
        <SectionActions
          hasPendingChanges={counts !== '' || sens !== ''}
          statusMessage={null}
          applyDisabled={computed === null}
          onApply={handleApply}
          onCancel={handleCancel}
        />
      </div>
    </div>
  )
}
