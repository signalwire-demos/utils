import { useState, useCallback } from 'react'
import md5 from 'js-md5'
import FileDropZone from '../../components/shared/FileDropZone'
import CopyButton from '../../components/shared/CopyButton'

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function computeAllChecksums(arrayBuffer) {
  const [sha1, sha256, sha512] = await Promise.all([
    crypto.subtle.digest('SHA-1', arrayBuffer),
    crypto.subtle.digest('SHA-256', arrayBuffer),
    crypto.subtle.digest('SHA-512', arrayBuffer),
  ])

  return {
    md5: md5(new Uint8Array(arrayBuffer)),
    'sha-1': toHex(sha1),
    'sha-256': toHex(sha256),
    'sha-512': toHex(sha512),
  }
}

function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

const hashLabels = {
  md5: 'MD5',
  'sha-1': 'SHA-1',
  'sha-256': 'SHA-256',
  'sha-512': 'SHA-512',
}

export default function FileChecksumTool() {
  const [fileName, setFileName] = useState(null)
  const [fileSize, setFileSize] = useState(null)
  const [checksums, setChecksums] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expectedHash, setExpectedHash] = useState('')

  const handleFile = useCallback(async (file) => {
    setFileName(file.name)
    setFileSize(file.size)
    setLoading(true)
    setError(null)
    setChecksums(null)

    try {
      const buffer = await readFileAsArrayBuffer(file)
      const hashes = await computeAllChecksums(buffer)
      setChecksums(hashes)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
  }

  const normalizedExpected = expectedHash.trim().toLowerCase()
  const matchingAlgorithm = checksums && normalizedExpected
    ? Object.entries(checksums).find(([, hash]) => hash === normalizedExpected)?.[0]
    : null
  const hasExpectedInput = normalizedExpected.length > 0
  const isMatch = matchingAlgorithm !== null && matchingAlgorithm !== undefined

  return (
    <div className="flex flex-col gap-4">
      <FileDropZone onFile={handleFile} accept="*" />

      {fileName && (
        <div className="flex items-center gap-2 text-[13px] text-text-secondary">
          <span className="font-medium text-text-primary">{fileName}</span>
          <span>({formatFileSize(fileSize)})</span>
        </div>
      )}

      {loading && (
        <div className="bg-elevated border border-border-subtle rounded-lg px-4 py-3 text-[13px] text-text-secondary">
          Computing checksums...
        </div>
      )}

      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      )}

      {checksums && (
        <>
          <div className="flex flex-col gap-3">
            {Object.entries(checksums).map(([algo, hash]) => (
              <div key={algo} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-text-secondary">
                    {hashLabels[algo]}
                    {hasExpectedInput && isMatch && matchingAlgorithm === algo && (
                      <span className="ml-2 text-success">\u2713 Match</span>
                    )}
                  </label>
                  <CopyButton text={hash} />
                </div>
                <div
                  className={`bg-elevated border rounded-lg px-4 py-3 ${
                    hasExpectedInput && isMatch && matchingAlgorithm === algo
                      ? 'border-success/40'
                      : 'border-border-subtle'
                  }`}
                >
                  <code className="text-[13px] text-text-primary break-all font-mono">
                    {hash}
                  </code>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Verify Against Expected Hash
            </label>
            <input
              type="text"
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              placeholder="Paste expected hash to compare..."
              className="bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent font-mono"
            />
            {hasExpectedInput && (
              <div
                className={`flex items-center gap-2 rounded-lg px-4 py-3 text-[13px] font-medium ${
                  isMatch
                    ? 'bg-success/10 border border-success/20 text-success'
                    : 'bg-error/10 border border-error/20 text-error'
                }`}
              >
                <span className="text-base">{isMatch ? '\u2713' : '\u2717'}</span>
                {isMatch
                  ? `Hash matches ${hashLabels[matchingAlgorithm]} checksum`
                  : 'Hash does not match any computed checksum'}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
