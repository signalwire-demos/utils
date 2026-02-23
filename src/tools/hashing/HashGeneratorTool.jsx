import { useState, useEffect } from 'react'
import md5 from 'js-md5'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const algorithmOptions = [
  { value: 'MD5', label: 'MD5' },
  { value: 'SHA-1', label: 'SHA-1' },
  { value: 'SHA-256', label: 'SHA-256' },
  { value: 'SHA-384', label: 'SHA-384' },
  { value: 'SHA-512', label: 'SHA-512' },
]

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function computeHash(text, algorithm) {
  if (!text) return ''

  if (algorithm === 'MD5') {
    return md5(text)
  }

  const encoded = new TextEncoder().encode(text)
  const hashBuffer = await crypto.subtle.digest(algorithm, encoded)
  return toHex(hashBuffer)
}

export default function HashGeneratorTool() {
  const [input, setInput] = useState('')
  const [algorithm, setAlgorithm] = useState('SHA-256')
  const [output, setOutput] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function run() {
      try {
        setError(null)
        const hash = await computeHash(input, algorithm)
        if (!cancelled) {
          setOutput(hash)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
          setOutput('')
        }
      }
    }

    run()
    return () => { cancelled = true }
  }, [input, algorithm])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <label className="text-[13px] font-medium text-text-secondary">Algorithm</label>
        <ToggleGroup options={algorithmOptions} value={algorithm} onChange={setAlgorithm} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Input</label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Enter text to hash..."
          height="200px"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-medium text-text-secondary">
            {algorithm} Hash
          </label>
          <CopyButton text={output} />
        </div>
        {error ? (
          <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
            {error}
          </div>
        ) : (
          <div className="bg-elevated border border-border-subtle rounded-lg px-4 py-3 min-h-[48px] flex items-center">
            <code className="text-[13px] text-text-primary break-all font-mono">
              {output || <span className="text-text-tertiary">Hash output will appear here...</span>}
            </code>
          </div>
        )}
      </div>
    </div>
  )
}
