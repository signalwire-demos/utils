import { useState, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'
import FileDropZone from '../../components/shared/FileDropZone'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function parseDataUri(uri) {
  const match = uri.match(/^data:([^;,]+)?(;base64)?,(.*)$/)
  if (!match) return null
  return {
    mimeType: match[1] || 'text/plain',
    isBase64: !!match[2],
    data: match[3],
  }
}

function decodeDataUriContent(parsed) {
  if (!parsed) return ''
  if (parsed.isBase64) {
    try {
      return atob(parsed.data)
    } catch {
      return '[Unable to decode base64 data]'
    }
  }
  try {
    return decodeURIComponent(parsed.data)
  } catch {
    return parsed.data
  }
}

export default function DataUriTool() {
  const [mode, setMode] = useState('file-to-uri')
  const [dataUri, setDataUri] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileType, setFileType] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [inputUri, setInputUri] = useState('')
  const [error, setError] = useState('')

  const handleFile = useCallback((file) => {
    setError('')
    setFileName(file.name)
    setFileType(file.type || 'unknown')
    setFileSize(file.size)

    const reader = new FileReader()
    reader.onload = () => {
      setDataUri(reader.result)
    }
    reader.onerror = () => {
      setError('Failed to read file.')
      setDataUri('')
    }
    reader.readAsDataURL(file)
  }, [])

  const parsed = inputUri ? parseDataUri(inputUri.trim()) : null
  const isImage = parsed?.mimeType?.startsWith('image/')
  const isText = parsed?.mimeType?.startsWith('text/') ||
    parsed?.mimeType === 'application/json' ||
    parsed?.mimeType === 'application/xml' ||
    parsed?.mimeType === 'application/javascript'

  return (
    <div className="space-y-5">
      {/* Mode selector */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">
          Mode
        </label>
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value)
            setError('')
          }}
          className="bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
        >
          <option value="file-to-uri">File to Data URI</option>
          <option value="uri-to-preview">Data URI to Preview</option>
        </select>
      </div>

      {mode === 'file-to-uri' && (
        <>
          {/* File drop zone */}
          <FileDropZone onFile={handleFile} accept="*/*" />

          {error && (
            <div className="text-[13px] text-error">{error}</div>
          )}

          {/* File info */}
          {dataUri && (
            <div className="space-y-4">
              <div className="bg-elevated border border-border-subtle rounded-lg p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">File:</span>
                  <span className="text-[13px] text-text-primary">{fileName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">Type:</span>
                  <span className="text-[13px] text-text-primary font-mono">{fileType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">Size:</span>
                  <span className="text-[13px] text-text-primary">{formatBytes(fileSize)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">Data URI length:</span>
                  <span className="text-[13px] text-text-primary">{dataUri.length.toLocaleString()} chars</span>
                </div>
              </div>

              {/* Data URI output */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-text-secondary">
                    Data URI
                  </label>
                  <CopyButton text={dataUri} />
                </div>
                <div className="bg-surface border border-border-subtle rounded-lg p-4">
                  <div className="font-mono text-[12px] text-text-primary break-all select-all max-h-48 overflow-y-auto">
                    {dataUri}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {mode === 'uri-to-preview' && (
        <>
          {/* URI input */}
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Data URI
            </label>
            <textarea
              value={inputUri}
              onChange={(e) => setInputUri(e.target.value)}
              placeholder="Paste a data URI here (e.g. data:image/png;base64,...)"
              rows={4}
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono resize-y"
            />
          </div>

          {inputUri.trim() && !parsed && (
            <div className="text-[13px] text-error">
              Invalid data URI format. Expected: data:[mediatype][;base64],data
            </div>
          )}

          {parsed && (
            <div className="space-y-4">
              {/* URI info */}
              <div className="bg-elevated border border-border-subtle rounded-lg p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">MIME type:</span>
                  <span className="text-[13px] text-text-primary font-mono">{parsed.mimeType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">Encoding:</span>
                  <span className="text-[13px] text-text-primary">{parsed.isBase64 ? 'Base64' : 'URL-encoded'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-text-secondary">Data length:</span>
                  <span className="text-[13px] text-text-primary">{parsed.data.length.toLocaleString()} chars</span>
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-text-secondary">
                  Preview
                </label>
                {isImage && (
                  <div className="bg-surface border border-border-subtle rounded-lg p-4 flex items-center justify-center">
                    <img
                      src={inputUri.trim()}
                      alt="Data URI preview"
                      className="max-w-full max-h-96 object-contain"
                    />
                  </div>
                )}
                {isText && !isImage && (
                  <div className="bg-surface border border-border-subtle rounded-lg p-4">
                    <pre className="font-mono text-[12px] text-text-primary whitespace-pre-wrap break-all max-h-80 overflow-y-auto">
                      {decodeDataUriContent(parsed)}
                    </pre>
                  </div>
                )}
                {!isImage && !isText && (
                  <div className="bg-surface border border-border-subtle rounded-lg p-4">
                    <p className="text-[13px] text-text-tertiary">
                      Preview not available for MIME type: {parsed.mimeType}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
