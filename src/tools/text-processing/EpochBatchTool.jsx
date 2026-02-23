import { useState, useEffect } from 'react'
import CopyButton from '../../components/shared/CopyButton'
import CodeEditor from '../../components/shared/CodeEditor'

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
  if (seconds < 60) str = `${seconds}s`
  else if (minutes < 60) str = `${minutes}m`
  else if (hours < 24) str = `${hours}h`
  else if (days < 7) str = `${days}d`
  else if (weeks < 5) str = `${weeks}w`
  else if (months < 12) str = `${months}mo`
  else str = `${years}y`

  return isFuture ? `in ${str}` : `${str} ago`
}

export default function EpochBatchTool() {
  const [input, setInput] = useState('')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
    setResults([])

    const trimmed = input.trim()
    if (!trimmed) return

    const lines = trimmed.split('\n').filter(line => line.trim())
    const converted = []
    const errors = []

    lines.forEach((line, idx) => {
      const val = line.trim()
      const num = Number(val)

      if (isNaN(num) || !isFinite(num) || val === '') {
        errors.push(`Line ${idx + 1}: "${val}" is not a valid number`)
        return
      }

      try {
        const ms = toMs(num)
        const date = new Date(ms)
        if (isNaN(date.getTime())) {
          errors.push(`Line ${idx + 1}: invalid timestamp "${val}"`)
          return
        }

        converted.push({
          original: val,
          iso: date.toISOString(),
          local: date.toLocaleString(),
          relative: getRelativeTime(date),
          unit: isMilliseconds(num) ? 'ms' : 's',
        })
      } catch {
        errors.push(`Line ${idx + 1}: could not parse "${val}"`)
      }
    })

    setResults(converted)
    if (errors.length > 0) {
      setError(errors.join('; '))
    }
  }, [input])

  const allIso = results.map(r => `${r.original}\t${r.iso}`).join('\n')

  return (
    <div className="space-y-4">
      <div>
        <label className="text-[13px] font-medium text-text-secondary mb-2 block">
          Timestamps (one per line)
        </label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Paste timestamps here, one per line..."
          height="160px"
        />
      </div>

      {error && (
        <p className="text-[13px] text-error">{error}</p>
      )}

      {results.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              Results ({results.length} timestamp{results.length !== 1 ? 's' : ''})
            </label>
            <CopyButton text={allIso} />
          </div>
          <div className="rounded-lg border border-border-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-elevated border-b border-border-subtle">
                    <th className="text-left px-3 py-2 font-medium text-text-tertiary">Timestamp</th>
                    <th className="text-left px-3 py-2 font-medium text-text-tertiary">Unit</th>
                    <th className="text-left px-3 py-2 font-medium text-text-tertiary">ISO 8601</th>
                    <th className="text-left px-3 py-2 font-medium text-text-tertiary">Local</th>
                    <th className="text-left px-3 py-2 font-medium text-text-tertiary">Relative</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-border-subtle last:border-b-0 hover:bg-elevated/50 transition-colors duration-100"
                    >
                      <td className="px-3 py-2 font-mono text-text-primary whitespace-nowrap">
                        {row.original}
                      </td>
                      <td className="px-3 py-2 text-text-tertiary whitespace-nowrap">
                        {row.unit}
                      </td>
                      <td className="px-3 py-2 font-mono text-text-primary whitespace-nowrap">
                        {row.iso}
                      </td>
                      <td className="px-3 py-2 text-text-primary whitespace-nowrap">
                        {row.local}
                      </td>
                      <td className="px-3 py-2 text-text-secondary whitespace-nowrap">
                        {row.relative}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
