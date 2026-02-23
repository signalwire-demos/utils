import { useState, useEffect, useCallback } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const algorithmOptions = [
  { value: 'HS256', label: 'HS256' },
  { value: 'HS384', label: 'HS384' },
  { value: 'HS512', label: 'HS512' },
]

const algorithmToHash = {
  HS256: 'SHA-256',
  HS384: 'SHA-384',
  HS512: 'SHA-512',
}

const defaultHeader = JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2)
const defaultPayload = JSON.stringify(
  { sub: '1234567890', name: 'John Doe', iat: 1516239022 },
  null,
  2
)

function base64UrlEncode(data) {
  let str
  if (typeof data === 'string') {
    str = btoa(
      new TextEncoder()
        .encode(data)
        .reduce((acc, byte) => acc + String.fromCharCode(byte), '')
    )
  } else if (data instanceof ArrayBuffer || data instanceof Uint8Array) {
    const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : data
    str = btoa(
      bytes.reduce((acc, byte) => acc + String.fromCharCode(byte), '')
    )
  } else {
    str = btoa(data)
  }
  return str.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function buildJwt(headerJson, payloadJson, secret, algorithm) {
  const headerB64 = base64UrlEncode(headerJson)
  const payloadB64 = base64UrlEncode(payloadJson)
  const signingInput = `${headerB64}.${payloadB64}`

  const hashAlg = algorithmToHash[algorithm]
  if (!hashAlg) {
    throw new Error(`Unsupported algorithm: ${algorithm}`)
  }

  const encoder = new TextEncoder()
  const keyData = encoder.encode(secret)
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: { name: hashAlg } },
    false,
    ['sign']
  )

  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(signingInput)
  )

  const signatureB64 = base64UrlEncode(signatureBuffer)
  return `${signingInput}.${signatureB64}`
}

export default function JwtBuilderTool() {
  const [header, setHeader] = useState(defaultHeader)
  const [payload, setPayload] = useState(defaultPayload)
  const [secret, setSecret] = useState('your-256-bit-secret')
  const [algorithm, setAlgorithm] = useState('HS256')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const handleAlgorithmChange = useCallback(
    (newAlg) => {
      setAlgorithm(newAlg)
      try {
        const parsed = JSON.parse(header)
        parsed.alg = newAlg
        setHeader(JSON.stringify(parsed, null, 2))
      } catch {
        // If header isn't valid JSON, just set a fresh one
        setHeader(JSON.stringify({ alg: newAlg, typ: 'JWT' }, null, 2))
      }
    },
    [header]
  )

  useEffect(() => {
    let cancelled = false

    async function build() {
      setError('')
      if (!header.trim() || !payload.trim()) {
        setOutput('')
        return
      }

      try {
        // Validate JSON
        const headerStr = JSON.stringify(JSON.parse(header))
        const payloadStr = JSON.stringify(JSON.parse(payload))
        const jwt = await buildJwt(headerStr, payloadStr, secret, algorithm)
        if (!cancelled) {
          setOutput(jwt)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Failed to build JWT')
          setOutput('')
        }
      }
    }

    build()
    return () => {
      cancelled = true
    }
  }, [header, payload, secret, algorithm])

  return (
    <div className="space-y-4">
      {/* Algorithm Selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <label className="text-[13px] font-medium text-text-secondary">
          Algorithm
        </label>
        <ToggleGroup
          options={algorithmOptions}
          value={algorithm}
          onChange={handleAlgorithmChange}
        />
      </div>

      {/* Header and Payload side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              Header
            </label>
            <CopyButton text={header} />
          </div>
          <CodeEditor
            value={header}
            onChange={setHeader}
            language="json"
            placeholder='{"alg":"HS256","typ":"JWT"}'
            height="100px"
          />
        </div>

        {/* Payload */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              Payload
            </label>
            <CopyButton text={payload} />
          </div>
          <CodeEditor
            value={payload}
            onChange={setPayload}
            language="json"
            placeholder='{"sub":"1234567890","name":"John Doe","iat":1516239022}'
            height="200px"
          />
        </div>
      </div>

      {/* Secret */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Secret
        </label>
        <input
          type="text"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Enter signing secret..."
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Output */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[13px] font-medium text-text-secondary">
            Encoded JWT
          </label>
          <CopyButton text={output} />
        </div>
        <CodeEditor
          value={output}
          readOnly
          placeholder="Encoded JWT will appear here..."
          height="120px"
        />
        {error && <p className="mt-2 text-[13px] text-error">{error}</p>}
      </div>
    </div>
  )
}
