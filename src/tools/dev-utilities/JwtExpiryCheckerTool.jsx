import { useState, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'

function decodeBase64Url(str) {
  // Replace URL-safe chars and add padding
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const padding = base64.length % 4
  if (padding === 2) base64 += '=='
  else if (padding === 3) base64 += '='

  try {
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

function decodeJwt(token) {
  const parts = token.trim().split('.')
  if (parts.length !== 3) {
    return { error: 'Invalid JWT format (expected 3 parts)' }
  }

  const header = decodeBase64Url(parts[0])
  const payload = decodeBase64Url(parts[1])

  if (!header) return { error: 'Failed to decode JWT header' }
  if (!payload) return { error: 'Failed to decode JWT payload' }

  return { header, payload }
}

function getTokenStatus(payload) {
  const now = Math.floor(Date.now() / 1000)

  if (payload.nbf && now < payload.nbf) {
    return 'not-yet-valid'
  }

  if (payload.exp && now > payload.exp) {
    return 'expired'
  }

  if (payload.exp) {
    return 'valid'
  }

  return 'no-expiry'
}

function formatTimestamp(epoch) {
  if (!epoch) return 'N/A'
  const date = new Date(epoch * 1000)
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function formatTimeRemaining(epoch) {
  if (!epoch) return 'N/A'

  const now = Math.floor(Date.now() / 1000)
  const diff = epoch - now
  const absDiff = Math.abs(diff)

  const days = Math.floor(absDiff / 86400)
  const hours = Math.floor((absDiff % 86400) / 3600)
  const minutes = Math.floor((absDiff % 3600) / 60)

  let parts = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)
  if (parts.length === 0) parts.push('< 1m')

  const timeStr = parts.join(' ')

  if (diff < 0) {
    return `${timeStr} ago`
  }
  return `in ${timeStr}`
}

const STATUS_CONFIG = {
  valid: {
    label: 'Valid',
    bgClass: 'bg-success/15 text-success',
  },
  expired: {
    label: 'Expired',
    bgClass: 'bg-error/15 text-error',
  },
  'not-yet-valid': {
    label: 'Not Yet Valid',
    bgClass: 'bg-yellow-500/15 text-yellow-400',
  },
  'no-expiry': {
    label: 'No Expiry',
    bgClass: 'bg-elevated text-text-secondary',
  },
}

export default function JwtExpiryCheckerTool() {
  const [input, setInput] = useState('')

  const results = useMemo(() => {
    if (!input.trim()) return []

    const lines = input
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    const tokens = lines.map((line) => {
      const decoded = decodeJwt(line)

      if (decoded.error) {
        return {
          raw: line,
          preview: line.slice(0, 20) + (line.length > 20 ? '...' : ''),
          error: decoded.error,
          status: null,
        }
      }

      const status = getTokenStatus(decoded.payload)

      return {
        raw: line,
        preview: line.slice(0, 20) + (line.length > 20 ? '...' : ''),
        header: decoded.header,
        payload: decoded.payload,
        status,
        exp: decoded.payload.exp,
        iat: decoded.payload.iat,
        nbf: decoded.payload.nbf,
        sub: decoded.payload.sub,
        iss: decoded.payload.iss,
      }
    })

    // Sort: expired first, then not-yet-valid, then valid, then no-expiry, errors last
    const statusOrder = { expired: 0, 'not-yet-valid': 1, valid: 2, 'no-expiry': 3 }
    tokens.sort((a, b) => {
      if (a.error && !b.error) return 1
      if (!a.error && b.error) return -1
      if (a.error && b.error) return 0
      return (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99)
    })

    return tokens
  }, [input])

  const summary = useMemo(() => {
    if (results.length === 0) return null
    const valid = results.filter((r) => r.status === 'valid').length
    const expired = results.filter((r) => r.status === 'expired').length
    const notYetValid = results.filter((r) => r.status === 'not-yet-valid').length
    const errors = results.filter((r) => r.error).length
    return { valid, expired, notYetValid, errors, total: results.length }
  }, [results])

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          JWT Tokens (one per line)
        </label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZXhwIjoxNjk5OTk5OTk5fQ.signature"
          height="160px"
        />
      </div>

      {/* Summary */}
      {summary && (
        <div className="flex flex-wrap gap-3">
          <span className="text-[13px] text-text-secondary">
            {summary.total} token{summary.total !== 1 ? 's' : ''} analyzed:
          </span>
          {summary.valid > 0 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-success/15 text-success">
              {summary.valid} valid
            </span>
          )}
          {summary.expired > 0 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-error/15 text-error">
              {summary.expired} expired
            </span>
          )}
          {summary.notYetValid > 0 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-yellow-500/15 text-yellow-400">
              {summary.notYetValid} not yet valid
            </span>
          )}
          {summary.errors > 0 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-elevated text-text-tertiary border border-border-subtle">
              {summary.errors} error{summary.errors !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((token, idx) => (
            <div
              key={idx}
              className="bg-elevated border border-border-subtle rounded-lg p-4"
            >
              {token.error ? (
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-mono text-text-tertiary truncate flex-1">
                    {token.preview}
                  </span>
                  <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-error/15 text-error shrink-0">
                    Error
                  </span>
                  <span className="text-[12px] text-error">{token.error}</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Header row */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[13px] font-mono text-text-tertiary">
                      {token.preview}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CONFIG[token.status].bgClass}`}
                    >
                      {STATUS_CONFIG[token.status].label}
                    </span>
                    {token.header?.alg && (
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-accent/15 text-accent">
                        {token.header.alg}
                      </span>
                    )}
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                    {token.exp != null && (
                      <div>
                        <span className="text-[11px] text-text-tertiary uppercase tracking-wider">
                          Expires
                        </span>
                        <div className="text-[13px] text-text-primary">
                          {formatTimestamp(token.exp)}
                        </div>
                        <div
                          className={`text-[12px] ${
                            token.status === 'expired' ? 'text-error' : 'text-success'
                          }`}
                        >
                          {formatTimeRemaining(token.exp)}
                        </div>
                      </div>
                    )}
                    {token.iat != null && (
                      <div>
                        <span className="text-[11px] text-text-tertiary uppercase tracking-wider">
                          Issued At
                        </span>
                        <div className="text-[13px] text-text-primary">
                          {formatTimestamp(token.iat)}
                        </div>
                      </div>
                    )}
                    {token.nbf != null && (
                      <div>
                        <span className="text-[11px] text-text-tertiary uppercase tracking-wider">
                          Not Before
                        </span>
                        <div className="text-[13px] text-text-primary">
                          {formatTimestamp(token.nbf)}
                        </div>
                      </div>
                    )}
                    {token.sub && (
                      <div>
                        <span className="text-[11px] text-text-tertiary uppercase tracking-wider">
                          Subject
                        </span>
                        <div className="text-[13px] text-text-primary font-mono truncate">
                          {token.sub}
                        </div>
                      </div>
                    )}
                    {token.iss && (
                      <div>
                        <span className="text-[11px] text-text-tertiary uppercase tracking-wider">
                          Issuer
                        </span>
                        <div className="text-[13px] text-text-primary font-mono truncate">
                          {token.iss}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!input.trim() && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Paste one or more JWT tokens above (one per line) to check their expiry status
        </div>
      )}
    </div>
  )
}
