import { useState, useEffect, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const inputStyle = 'w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150'

function isMilliseconds(ts) {
  return ts > 9999999999
}

function toMs(ts) {
  return isMilliseconds(ts) ? ts : ts * 1000
}

function getRelativeTime(date) {
  const now = Date.now()
  const diffMs = now - date.getTime()
  const absDiff = Math.abs(diffMs)
  const isFuture = diffMs < 0

  const seconds = Math.floor(absDiff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  let str
  if (seconds < 60) str = `${seconds} second${seconds !== 1 ? 's' : ''}`
  else if (minutes < 60) str = `${minutes} minute${minutes !== 1 ? 's' : ''}`
  else if (hours < 24) str = `${hours} hour${hours !== 1 ? 's' : ''}`
  else if (days < 7) str = `${days} day${days !== 1 ? 's' : ''}`
  else if (weeks < 5) str = `${weeks} week${weeks !== 1 ? 's' : ''}`
  else if (months < 12) str = `${months} month${months !== 1 ? 's' : ''}`
  else str = `${years} year${years !== 1 ? 's' : ''}`

  return isFuture ? `in ${str}` : `${str} ago`
}

export default function TimestampConverterTool() {
  const [tsInput, setTsInput] = useState('')
  const [tsResult, setTsResult] = useState(null)
  const [tsError, setTsError] = useState('')

  const [dateInput, setDateInput] = useState('')
  const [timeInput, setTimeInput] = useState('')
  const [dateResult, setDateResult] = useState(null)

  const [currentTs, setCurrentTs] = useState(Math.floor(Date.now() / 1000))

  // Live current timestamp
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTs(Math.floor(Date.now() / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Timestamp -> Date conversion
  useEffect(() => {
    setTsError('')
    setTsResult(null)
    const trimmed = tsInput.trim()
    if (!trimmed) return

    const num = Number(trimmed)
    if (isNaN(num) || !isFinite(num)) {
      setTsError('Invalid timestamp')
      return
    }

    try {
      const ms = toMs(num)
      const date = new Date(ms)
      if (isNaN(date.getTime())) {
        setTsError('Invalid timestamp')
        return
      }

      setTsResult({
        iso: date.toISOString(),
        utc: date.toUTCString(),
        local: date.toLocaleString(),
        relative: getRelativeTime(date),
        detectedUnit: isMilliseconds(num) ? 'milliseconds' : 'seconds',
      })
    } catch (e) {
      setTsError(e.message || 'Conversion error')
    }
  }, [tsInput])

  // Date -> Timestamp conversion
  useEffect(() => {
    setDateResult(null)
    if (!dateInput) return

    try {
      const dateStr = timeInput ? `${dateInput}T${timeInput}` : dateInput
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) return

      setDateResult({
        seconds: Math.floor(date.getTime() / 1000),
        milliseconds: date.getTime(),
      })
    } catch {
      // silently ignore
    }
  }, [dateInput, timeInput])

  return (
    <div className="space-y-6">
      {/* Current Timestamp */}
      <div className="p-4 rounded-lg bg-elevated border border-border-subtle">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide mb-1">
              Current Unix Timestamp
            </div>
            <div className="text-[20px] font-mono text-accent tabular-nums">
              {currentTs}
            </div>
          </div>
          <CopyButton text={String(currentTs)} />
        </div>
      </div>

      {/* Timestamp -> Date */}
      <div className="space-y-3">
        <label className="text-[13px] font-medium text-text-secondary block">
          Timestamp to Date
        </label>
        <input
          type="text"
          value={tsInput}
          onChange={(e) => setTsInput(e.target.value)}
          placeholder="Enter Unix timestamp (seconds or milliseconds)..."
          className={inputStyle}
        />

        {tsError && (
          <p className="text-[13px] text-error">{tsError}</p>
        )}

        {tsResult && (
          <div className="space-y-2">
            <div className="text-[11px] text-text-tertiary">
              Detected: <span className="text-text-secondary">{tsResult.detectedUnit}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: 'ISO 8601', value: tsResult.iso },
                { label: 'UTC', value: tsResult.utc },
                { label: 'Local', value: tsResult.local },
                { label: 'Relative', value: tsResult.relative },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface border border-border-subtle"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide mb-0.5">
                      {label}
                    </div>
                    <div className="text-[13px] font-mono text-text-primary truncate">
                      {value}
                    </div>
                  </div>
                  <CopyButton text={value} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Date -> Timestamp */}
      <div className="space-y-3">
        <label className="text-[13px] font-medium text-text-secondary block">
          Date to Timestamp
        </label>
        <div className="flex items-center gap-3 flex-wrap">
          <input
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className={inputStyle + ' flex-1 min-w-[160px]'}
          />
          <input
            type="time"
            value={timeInput}
            onChange={(e) => setTimeInput(e.target.value)}
            step="1"
            className={inputStyle + ' flex-1 min-w-[140px]'}
          />
        </div>

        {dateResult && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface border border-border-subtle">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide mb-0.5">
                  Seconds
                </div>
                <div className="text-[13px] font-mono text-text-primary">
                  {dateResult.seconds}
                </div>
              </div>
              <CopyButton text={String(dateResult.seconds)} />
            </div>
            <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface border border-border-subtle">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide mb-0.5">
                  Milliseconds
                </div>
                <div className="text-[13px] font-mono text-text-primary">
                  {dateResult.milliseconds}
                </div>
              </div>
              <CopyButton text={String(dateResult.milliseconds)} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
