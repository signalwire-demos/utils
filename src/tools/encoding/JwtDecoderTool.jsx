import { useState, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

function base64UrlDecode(str) {
  // Replace base64url characters with standard base64
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  // Pad with '=' to make length a multiple of 4
  const pad = base64.length % 4
  if (pad) {
    base64 += '='.repeat(4 - pad)
  }
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

function decodeJwt(token) {
  const parts = token.trim().split('.')
  if (parts.length !== 3) {
    throw new Error('Invalid JWT: expected 3 parts separated by dots, got ' + parts.length)
  }

  const header = JSON.parse(base64UrlDecode(parts[0]))
  const payload = JSON.parse(base64UrlDecode(parts[1]))
  const signature = parts[2]

  return {
    header: JSON.stringify(header, null, 2),
    payload: JSON.stringify(payload, null, 2),
    signature,
  }
}

export default function JwtDecoderTool() {
  const [input, setInput] = useState('')
  const [header, setHeader] = useState('')
  const [payload, setPayload] = useState('')
  const [signature, setSignature] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
    if (!input.trim()) {
      setHeader('')
      setPayload('')
      setSignature('')
      return
    }
    try {
      const result = decodeJwt(input)
      setHeader(result.header)
      setPayload(result.payload)
      setSignature(result.signature)
    } catch (e) {
      setError(e.message || 'Failed to decode JWT')
      setHeader('')
      setPayload('')
      setSignature('')
    }
  }, [input])

  return (
    <div className="space-y-4">
      {/* JWT Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          JWT Token
        </label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Paste your JWT token here (e.g. eyJhbGciOiJIUzI1NiIs...)..."
          height="120px"
        />
        {error && (
          <p className="mt-2 text-[13px] text-error">{error}</p>
        )}
      </div>

      {/* Decoded Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">Header</label>
            <CopyButton text={header} />
          </div>
          <CodeEditor
            value={header}
            readOnly
            language="json"
            placeholder="Decoded header will appear here..."
            height="180px"
          />
        </div>

        {/* Payload */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">Payload</label>
            <CopyButton text={payload} />
          </div>
          <CodeEditor
            value={payload}
            readOnly
            language="json"
            placeholder="Decoded payload will appear here..."
            height="180px"
          />
        </div>
      </div>

      {/* Signature */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[13px] font-medium text-text-secondary">Signature</label>
          <CopyButton text={signature} />
        </div>
        <div className="rounded-lg border border-border-subtle bg-surface px-4 py-3">
          <code className="text-[13px] text-text-primary break-all">
            {signature || <span className="text-text-tertiary">Signature will appear here...</span>}
          </code>
        </div>
      </div>
    </div>
  )
}
