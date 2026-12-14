import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

type NumberFieldProps = {
  value: number | string | null | undefined
  onChange?: (value: string) => void
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  className?: string
  ariaLabel?: string
  title?: string
  inputMode?: 'decimal' | 'numeric'
  selectOnFocus?: boolean
}

const toDraft = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  return Number.isFinite(value) ? String(value) : ''
}

const isCompleteNumber = (raw: string): boolean => {
  const text = raw.trim()
  if (text === '' || text === '-' || text === '.' || text === '-.') return false
  return /^-?\d+(?:\.\d+)?$/.test(text)
}

const parseBound = (bound: number | string | undefined): number | undefined => {
  if (bound === undefined) return undefined
  const parsed = typeof bound === 'number' ? bound : Number(bound)
  return Number.isFinite(parsed) ? parsed : undefined
}

const clamp = (value: number, min?: number, max?: number): number => {
  let next = value
  if (min !== undefined) next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  return next
}

/**
 * Numeric text field that keeps the user's raw draft while typing.
 *
 * A plain `<input type="number" value={number}>` cannot represent intermediate
 * states such as "0.", "0.0" or "-", so it eats the dot / trailing zeroes while
 * you type "0.07". This wrapper keeps a string draft and only normalises
 * (trim + clamp) on blur. The parsed value is pushed up on every keystroke so
 * live previews (curve graphs, telemetry) keep updating.
 */
export function NumberField({
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
  disabled,
  readOnly,
  className,
  ariaLabel,
  title,
  inputMode = 'decimal',
  selectOnFocus = true,
}: NumberFieldProps) {
  const [draft, setDraft] = useState(() => toDraft(value))
  const focusedRef = useRef(false)

  useEffect(() => {
    if (!focusedRef.current) setDraft(toDraft(value))
  }, [value])

  const numericMin = parseBound(min)
  const numericMax = parseBound(max)
  const numericStep = (() => {
    const parsed = parseBound(step)
    return parsed !== undefined && parsed > 0 ? parsed : 1
  })()

  const handleChange = (raw: string) => {
    setDraft(raw)
    if (raw.trim() === '') {
      onChange?.('')
      return
    }
    if (isCompleteNumber(raw)) onChange?.(raw.trim())
  }

  const commit = () => {
    focusedRef.current = false
    const text = draft.trim()
    if (text === '') {
      setDraft('')
      onChange?.('')
      return
    }
    const parsed = Number(text)
    if (!Number.isFinite(parsed)) {
      setDraft(toDraft(value))
      return
    }
    const normalised = String(clamp(parsed, numericMin, numericMax))
    setDraft(normalised)
    onChange?.(normalised)
  }

  const nudge = (direction: 1 | -1) => {
    const base = Number.isFinite(Number(draft.trim())) ? Number(draft.trim()) : 0
    const next = String(clamp(base + numericStep * direction, numericMin, numericMax))
    setDraft(next)
    onChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.currentTarget.blur()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      nudge(1)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      nudge(-1)
    }
  }

  return (
    <input
      type="text"
      data-number-field=""
      inputMode={inputMode}
      autoComplete="off"
      spellCheck={false}
      className={className}
      value={draft}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={ariaLabel}
      title={title}
      onFocus={(event) => {
        focusedRef.current = true
        if (selectOnFocus) event.currentTarget.select()
      }}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={commit}
      onKeyDown={handleKeyDown}
    />
  )
}
