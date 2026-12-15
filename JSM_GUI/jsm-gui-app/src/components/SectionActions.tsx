import { getPendingMessage } from '../constants/messages'
import { t } from '../i18n'

type SectionActionsProps = {
  className?: string
  hasPendingChanges: boolean
  statusMessage?: string | null
  onApply: () => void
  onCancel?: () => void
  applyDisabled?: boolean
  applyLabel?: string
  cancelLabel?: string
  pendingMessage?: string
}

/**
 * Shared "Apply / Cancel / status" footer. Labels are translated at render time
 * so switching language updates them without a reload.
 */
export function SectionActions({
  className = 'control-actions',
  hasPendingChanges,
  statusMessage,
  onApply,
  onCancel,
  applyDisabled = false,
  applyLabel,
  cancelLabel,
  pendingMessage,
}: SectionActionsProps) {
  return (
    <div className={className}>
      <button className="secondary-btn" onClick={onApply} disabled={applyDisabled}>
        {applyLabel ?? t('Apply Changes')}
      </button>
      {hasPendingChanges ? (
        <>
          {onCancel && (
            <button className="secondary-btn" onClick={onCancel}>
              {cancelLabel ?? t('Cancel')}
            </button>
          )}
          <span className="pill pill--warning">{pendingMessage ?? getPendingMessage()}</span>
        </>
      ) : statusMessage ? (
        <span className="pill pill--success">{statusMessage}</span>
      ) : null}
    </div>
  )
}
