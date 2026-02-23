import { useState, useEffect } from 'react'
import { minify } from 'terser'
import InputOutput from '../../components/shared/InputOutput'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export default function JsMinifierTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      setStats(null)
      return
    }

    let cancelled = false

    const doMinify = async () => {
      try {
        const result = await minify(input, {
          compress: true,
          mangle: true,
        })

        if (cancelled) return

        if (result.code !== undefined) {
          setOutput(result.code)
          const originalSize = new TextEncoder().encode(input).length
          const minifiedSize = new TextEncoder().encode(result.code).length
          const savings = originalSize > 0
            ? ((1 - minifiedSize / originalSize) * 100).toFixed(1)
            : 0
          setStats({ originalSize, minifiedSize, savings })
          setError('')
        } else {
          setOutput('')
          setError('Minification returned no output')
          setStats(null)
        }
      } catch (err) {
        if (cancelled) return
        setError(err.message || 'Failed to minify JavaScript')
        setOutput('')
        setStats(null)
      }
    }

    doMinify()

    return () => {
      cancelled = true
    }
  }, [input])

  const handleSwap = () => {
    setInput(output)
  }

  return (
    <div className="space-y-4">
      <InputOutput
        input={input}
        onInputChange={setInput}
        output={output}
        inputLanguage="javascript"
        outputLanguage="javascript"
        inputPlaceholder="Paste your JavaScript here..."
        outputPlaceholder="Minified JavaScript will appear here..."
        inputLabel="Input JavaScript"
        outputLabel="Minified"
        error={error}
        onSwap={handleSwap}
      />

      {stats && (
        <div className="flex items-center gap-6 px-4 py-3 bg-elevated border border-border-subtle rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Original</span>
            <span className="text-[13px] font-mono text-text-primary">{formatBytes(stats.originalSize)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Minified</span>
            <span className="text-[13px] font-mono text-text-primary">{formatBytes(stats.minifiedSize)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Saved</span>
            <span className="text-[13px] font-mono text-success">{stats.savings}%</span>
          </div>
        </div>
      )}
    </div>
  )
}
