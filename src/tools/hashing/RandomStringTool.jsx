import { useState, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  special: '!@#$%^&*()_+-=[]{}|;:,.<>?/',
}

function generateSecureRandom(length, alphabet) {
  if (!alphabet || alphabet.length === 0) return ''
  const array = new Uint32Array(length)
  crypto.getRandomValues(array)
  let result = ''
  for (let i = 0; i < length; i++) {
    result += alphabet[array[i] % alphabet.length]
  }
  return result
}

function calculateEntropy(length, alphabetSize) {
  if (alphabetSize <= 1 || length <= 0) return 0
  return Math.round(length * Math.log2(alphabetSize) * 100) / 100
}

function getStrengthLabel(bits) {
  if (bits < 28) return { label: 'Very weak', color: 'text-error' }
  if (bits < 36) return { label: 'Weak', color: 'text-error' }
  if (bits < 60) return { label: 'Reasonable', color: 'text-yellow-500' }
  if (bits < 128) return { label: 'Strong', color: 'text-success' }
  return { label: 'Very strong', color: 'text-success' }
}

export default function RandomStringTool() {
  const [length, setLength] = useState(32)
  const [charsets, setCharsets] = useState({
    uppercase: true,
    lowercase: true,
    digits: true,
    special: false,
  })
  const [customCharset, setCustomCharset] = useState('')
  const [result, setResult] = useState('')

  const buildAlphabet = useCallback(() => {
    let alphabet = ''
    if (charsets.uppercase) alphabet += CHARSETS.uppercase
    if (charsets.lowercase) alphabet += CHARSETS.lowercase
    if (charsets.digits) alphabet += CHARSETS.digits
    if (charsets.special) alphabet += CHARSETS.special
    if (customCharset) alphabet += customCharset
    // Deduplicate
    return [...new Set(alphabet.split(''))].join('')
  }, [charsets, customCharset])

  const generate = useCallback(() => {
    const alphabet = buildAlphabet()
    if (alphabet.length === 0) return
    const clampedLength = Math.max(1, Math.min(256, length))
    setResult(generateSecureRandom(clampedLength, alphabet))
  }, [length, buildAlphabet])

  const toggleCharset = (key) => {
    setCharsets((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const alphabet = buildAlphabet()
  const entropy = calculateEntropy(Math.max(1, Math.min(256, length)), alphabet.length)
  const strength = getStrengthLabel(entropy)

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-4">
        {/* Length */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Length
          </label>
          <input
            type="number"
            min={1}
            max={256}
            value={length}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10)
              if (!isNaN(v)) setLength(Math.max(1, Math.min(256, v)))
            }}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Character sets */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Character sets
          </label>
          <div className="space-y-2">
            {Object.entries(CHARSETS).map(([key, chars]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={charsets[key]}
                  onChange={() => toggleCharset(key)}
                  className="accent-accent"
                />
                <span className="text-[13px] text-text-primary capitalize">
                  {key}
                </span>
                <span className="text-[12px] text-text-tertiary font-mono truncate">
                  {chars}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Custom charset */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Custom characters (optional)
          </label>
          <input
            type="text"
            value={customCharset}
            onChange={(e) => setCustomCharset(e.target.value)}
            placeholder="Add extra characters..."
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Entropy estimate */}
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-text-secondary">
            Entropy:
          </span>
          <span className="text-[13px] font-mono text-text-primary">
            {alphabet.length > 0 ? `${entropy} bits` : 'N/A'}
          </span>
          {alphabet.length > 0 && (
            <span className={`text-[12px] font-medium ${strength.color}`}>
              {strength.label}
            </span>
          )}
        </div>

        <div className="text-[12px] text-text-tertiary">
          Alphabet size: {alphabet.length} characters
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={generate}
        disabled={alphabet.length === 0}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Generate
      </button>

      {/* Output */}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated string
            </label>
            <CopyButton text={result} />
          </div>
          <div className="bg-surface border border-border-subtle rounded-lg p-4">
            <div className="font-mono text-[13px] text-text-primary break-all select-all">
              {result}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
