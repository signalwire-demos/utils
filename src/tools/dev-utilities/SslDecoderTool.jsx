import { useState, useMemo } from 'react'
import * as x509 from '@peculiar/x509'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

const SAMPLE_PLACEHOLDER = `-----BEGIN CERTIFICATE-----
Paste your PEM-encoded certificate here...
-----END CERTIFICATE-----`

function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  }).format(date)
}

function formatDistinguishedName(name) {
  try {
    // x509.Name provides a toString that gives readable output
    const str = name.toString()
    return str
  } catch {
    return String(name)
  }
}

function getAlgorithmName(algorithm) {
  if (!algorithm) return 'Unknown'
  const name = algorithm.name || ''
  const hash = algorithm.hash?.name || ''
  if (hash) return `${name} with ${hash}`
  return name || 'Unknown'
}

function hexSerialNumber(serialNumber) {
  // serialNumber is an ArrayBuffer
  const bytes = new Uint8Array(serialNumber)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':')
}

export default function SslDecoderTool() {
  const [pem, setPem] = useState('')

  const result = useMemo(() => {
    const trimmed = pem.trim()
    if (!trimmed) return null

    try {
      const cert = new x509.X509Certificate(trimmed)

      const now = new Date()
      const notBefore = cert.notBefore
      const notAfter = cert.notAfter
      const isExpired = now > notAfter
      const isNotYetValid = now < notBefore

      // Extract extensions
      const extensions = []
      if (cert.extensions) {
        for (const ext of cert.extensions) {
          extensions.push({
            name: ext.type || 'Unknown',
            critical: ext.critical,
            value: ext.toString ? ext.toString() : JSON.stringify(ext),
          })
        }
      }

      // Public key info
      let publicKeyInfo = 'Unknown'
      try {
        const pubKey = cert.publicKey
        const algo = pubKey.algorithm
        const name = algo.name || 'Unknown'
        if (algo.namedCurve) {
          publicKeyInfo = `${name} (${algo.namedCurve})`
        } else if (algo.modulusLength) {
          publicKeyInfo = `${name} (${algo.modulusLength} bits)`
        } else {
          publicKeyInfo = name
        }
      } catch {
        // Ignore public key parsing errors
      }

      return {
        subject: formatDistinguishedName(cert.subject),
        issuer: formatDistinguishedName(cert.issuer),
        serialNumber: hexSerialNumber(cert.serialNumber),
        notBefore: formatDate(notBefore),
        notAfter: formatDate(notAfter),
        isExpired,
        isNotYetValid,
        signatureAlgorithm: getAlgorithmName(cert.signatureAlgorithm),
        publicKeyInfo,
        extensions,
        isSelfSigned: cert.subject === cert.issuer,
      }
    } catch (err) {
      return { error: `Failed to parse certificate: ${err.message}` }
    }
  }, [pem])

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-1.5">
          PEM Certificate
        </label>
        <CodeEditor
          value={pem}
          onChange={setPem}
          placeholder={SAMPLE_PLACEHOLDER}
          height="200px"
        />
      </div>

      {/* Error */}
      {result && result.error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
          <p className="text-[13px] text-error">{result.error}</p>
        </div>
      )}

      {/* Results */}
      {result && !result.error && (
        <div className="space-y-4">
          {/* Validity status banner */}
          <div
            className={`rounded-lg px-4 py-3 border ${
              result.isExpired
                ? 'bg-error/10 border-error/20'
                : result.isNotYetValid
                ? 'bg-yellow-500/10 border-yellow-500/20'
                : 'bg-success/10 border-success/20'
            }`}
          >
            <p
              className={`text-[13px] font-medium ${
                result.isExpired
                  ? 'text-error'
                  : result.isNotYetValid
                  ? 'text-yellow-400'
                  : 'text-success'
              }`}
            >
              {result.isExpired
                ? 'This certificate has expired'
                : result.isNotYetValid
                ? 'This certificate is not yet valid'
                : 'This certificate is currently valid'}
            </p>
          </div>

          {/* Certificate details */}
          <div className="grid grid-cols-1 gap-4">
            <CertField label="Subject" value={result.subject} />
            <CertField label="Issuer" value={result.issuer} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CertField label="Serial Number" value={result.serialNumber} mono />
              <CertField
                label="Signature Algorithm"
                value={result.signatureAlgorithm}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CertField label="Not Before" value={result.notBefore} />
              <CertField
                label="Not After"
                value={result.notAfter}
                badge={result.isExpired ? 'expired' : null}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CertField label="Public Key" value={result.publicKeyInfo} />
              <CertField
                label="Self-Signed"
                value={result.isSelfSigned ? 'Yes' : 'No'}
              />
            </div>
          </div>

          {/* Extensions */}
          {result.extensions.length > 0 && (
            <div>
              <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Extensions ({result.extensions.length})
              </h3>
              <div className="rounded-lg border border-border-subtle overflow-hidden">
                {result.extensions.map((ext, idx) => (
                  <div
                    key={idx}
                    className={`px-4 py-3 border-b border-border-subtle last:border-b-0 hover:bg-elevated transition-colors duration-100 ${
                      idx % 2 === 0 ? 'bg-surface' : 'bg-surface'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[13px] font-medium text-text-primary">
                        {ext.name}
                      </span>
                      {ext.critical && (
                        <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-red-500/15 text-red-400">
                          Critical
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-text-secondary font-mono break-all">
                      {ext.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!result && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Paste a PEM-encoded certificate above to decode it
        </div>
      )}
    </div>
  )
}

function CertField({ label, value, mono = false, badge = null }) {
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg p-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          {label}
        </span>
        <CopyButton text={value} />
      </div>
      <div className="flex items-center gap-2">
        <p
          className={`text-[14px] text-text-primary break-all leading-relaxed ${
            mono ? 'font-mono text-[13px]' : ''
          }`}
        >
          {value}
        </p>
        {badge === 'expired' && (
          <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-red-500/15 text-red-400 shrink-0">
            Expired
          </span>
        )}
      </div>
    </div>
  )
}
