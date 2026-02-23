import { useState, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const algorithmOptions = [
  { value: 'SHA-256', label: 'SHA-256' },
  { value: 'SHA-384', label: 'SHA-384' },
  { value: 'SHA-512', label: 'SHA-512' },
]

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function computeHmac(message, secret, algorithm) {
  if (!message || !secret) return ''

  const encoder = new TextEncoder()
  const keyData = encoder.encode(secret)
  const messageData = encoder.encode(message)

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: { name: algorithm } },
    false,
    ['sign']
  )

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData)
  return toHex(signature)
}

export default function HmacGeneratorTool() {
  const [message, setMessage] = useState('')
  const [secret, setSecret] = useState('')
  const [algorithm, setAlgorithm] = useState('SHA-256')
  const [output, setOutput] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function run() {
      try {
        setError(null)
        const hmac = await computeHmac(message, secret, algorithm)
        if (!cancelled) {
          setOutput(hmac)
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
  }, [message, secret, algorithm])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <label className="text-[13px] font-medium text-text-secondary">Algorithm</label>
        <ToggleGroup options={algorithmOptions} value={algorithm} onChange={setAlgorithm} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Message</label>
        <CodeEditor
          value={message}
          onChange={setMessage}
          placeholder="Enter message to authenticate..."
          height="160px"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Secret Key</label>
        <CodeEditor
          value={secret}
          onChange={setSecret}
          placeholder="Enter secret key..."
          height="80px"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-medium text-text-secondary">
            HMAC-{algorithm}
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
              {output || <span className="text-text-tertiary">HMAC output will appear here...</span>}
            </code>
          </div>
        )}
      </div>
    </div>
  )
}
