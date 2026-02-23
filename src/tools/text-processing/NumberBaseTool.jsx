import { useState, useEffect } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const inputStyle = 'w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150'
const selectStyle = 'bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150'

const commonBases = [2, 8, 10, 16]
const outputBases = [
  { base: 2, label: 'Binary', prefix: '0b' },
  { base: 8, label: 'Octal', prefix: '0o' },
  { base: 10, label: 'Decimal', prefix: '' },
  { base: 16, label: 'Hexadecimal', prefix: '0x' },
]

const VALID_DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'

function bigIntToBaseString(value, base) {
  if (value === 0n) return '0'
  const negative = value < 0n
  let v = negative ? -value : value
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let result = ''
  const b = BigInt(base)
  while (v > 0n) {
    result = chars[Number(v % b)] + result
    v /= b
  }
  return negative ? '-' + result : result
}

export default function NumberBaseTool() {
  const [numberInput, setNumberInput] = useState('')
  const [fromBase, setFromBase] = useState(10)
  const [customBase, setCustomBase] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
    setResults(null)

    const trimmed = numberInput.trim()
    if (!trimmed) return

    try {
      // Determine sign and strip it
      const isNegative = trimmed.startsWith('-')
      const unsigned = trimmed.replace(/^[-+]/, '').toLowerCase()

      if (!unsigned) {
        setError('Enter digits after the sign')
        return
      }

      // Validate every character BEFORE parsing
      const validChars = VALID_DIGITS.slice(0, fromBase)
      for (const ch of unsigned) {
        if (!validChars.includes(ch)) {
          setError(`Character '${ch}' is not valid in base ${fromBase}`)
          return
        }
      }

      // Parse with BigInt for arbitrary precision (no rounding)
      let value = 0n
      const base = BigInt(fromBase)
      for (const ch of unsigned) {
        value = value * base + BigInt(parseInt(ch, 36))
      }
      if (isNegative) value = -value

      const converted = outputBases.map(({ base: b, label, prefix }) => ({
        base: b,
        label,
        prefix,
        value: bigIntToBaseString(value, b),
      }))

      setResults(converted)
    } catch (e) {
      setError(e.message || 'Conversion error')
    }
  }, [numberInput, fromBase])

  const handleBaseSelection = (e) => {
    const val = e.target.value
    if (val === 'custom') {
      setCustomBase(true)
    } else {
      setCustomBase(false)
      setFromBase(Number(val))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="text-[13px] font-medium text-text-secondary mb-2 block">
            Number
          </label>
          <input
            type="text"
            value={numberInput}
            onChange={(e) => setNumberInput(e.target.value)}
            placeholder="Enter a number..."
            className={inputStyle}
          />
        </div>
        <div>
          <label className="text-[13px] font-medium text-text-secondary mb-2 block">
            From Base
          </label>
          <select
            value={customBase ? 'custom' : fromBase}
            onChange={handleBaseSelection}
            className={selectStyle}
          >
            {commonBases.map(b => (
              <option key={b} value={b}>
                Base {b} ({b === 2 ? 'Binary' : b === 8 ? 'Octal' : b === 10 ? 'Decimal' : 'Hex'})
              </option>
            ))}
            <option value="custom">Custom (2-36)</option>
          </select>
        </div>
        {customBase && (
          <div>
            <label className="text-[13px] font-medium text-text-secondary mb-2 block">
              Custom Base
            </label>
            <input
              type="number"
              min={2}
              max={36}
              value={fromBase}
              onChange={(e) => {
                const val = Math.min(36, Math.max(2, Number(e.target.value) || 2))
                setFromBase(val)
              }}
              className={`${inputStyle} w-20`}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="text-[13px] text-error">{error}</p>
      )}

      {results && (
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-text-secondary block">
            Conversions
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {results.map(({ base, label, prefix, value }) => (
              <div
                key={base}
                className="flex items-center justify-between gap-2 p-3 rounded-lg bg-elevated border border-border-subtle"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide mb-1">
                    {label} (base {base})
                  </div>
                  <div className="text-[14px] font-mono text-text-primary truncate">
                    {prefix && <span className="text-text-tertiary">{prefix}</span>}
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
  )
}
