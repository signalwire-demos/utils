import { useState, useEffect } from 'react'
import InputOutput from '../../components/shared/InputOutput'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(2)} KB`
}

function optimizeSvg(svgInput, options) {
  let result = svgInput

  // Remove XML declaration <?xml ...?>
  result = result.replace(/<\?xml[^?]*\?>\s*/gi, '')

  // Remove comments
  if (options.removeComments) {
    result = result.replace(/<!--[\s\S]*?-->/g, '')
  }

  // Remove metadata elements
  if (options.removeMetadata) {
    result = result.replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
  }

  // Remove title and desc elements
  if (options.removeTitleDesc) {
    result = result.replace(/<title[\s\S]*?<\/title>/gi, '')
    result = result.replace(/<desc[\s\S]*?<\/desc>/gi, '')
  }

  // Remove editor-specific attributes (inkscape:*, sodipodi:*, sketch:*, etc.)
  if (options.removeEditorData) {
    // Remove editor namespace declarations
    result = result.replace(
      /\s+xmlns:(inkscape|sodipodi|sketch|illustrator|dc|cc|rdf)="[^"]*"/gi,
      ''
    )
    // Remove editor-namespaced attributes
    result = result.replace(
      /\s+(inkscape|sodipodi|sketch|illustrator|dc|cc|rdf):[a-zA-Z-]+="[^"]*"/gi,
      ''
    )
    // Remove sodipodi:namedview and similar editor elements
    result = result.replace(/<sodipodi:[a-zA-Z]+[\s\S]*?(?:\/>|<\/sodipodi:[a-zA-Z]+>)/gi, '')
    result = result.replace(/<inkscape:[a-zA-Z]+[\s\S]*?(?:\/>|<\/inkscape:[a-zA-Z]+>)/gi, '')
    // Remove <defs> that are now empty after removing editor data
    result = result.replace(/<defs>\s*<\/defs>/gi, '')
  }

  // Remove empty <g> elements (iteratively in case of nesting)
  let prev = ''
  while (prev !== result) {
    prev = result
    result = result.replace(/<g(\s[^>]*)?\s*>\s*<\/g>/gi, '')
  }

  // Collapse unnecessary whitespace
  if (options.collapseWhitespace) {
    // Collapse multiple whitespace between tags to single space
    result = result.replace(/>\s+</g, '> <')
    // Collapse multiple whitespace in attribute values
    result = result.replace(/\s{2,}/g, ' ')
    // Remove leading/trailing whitespace on lines
    result = result
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join('\n')
  }

  return result.trim()
}

export default function SvgOptimizerTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)
  const [options, setOptions] = useState({
    removeComments: true,
    removeMetadata: true,
    removeEditorData: true,
    removeTitleDesc: true,
    collapseWhitespace: true,
  })

  const toggleOption = (key) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      setStats(null)
      return
    }

    try {
      const result = optimizeSvg(input, options)
      setOutput(result)
      setError('')

      const originalSize = new Blob([input]).size
      const optimizedSize = new Blob([result]).size
      const saved = originalSize - optimizedSize
      const percentage =
        originalSize > 0 ? ((saved / originalSize) * 100).toFixed(1) : 0

      setStats({
        originalSize,
        optimizedSize,
        saved,
        percentage,
      })
    } catch (err) {
      setError(err.message || 'Failed to optimize SVG')
      setOutput('')
      setStats(null)
    }
  }, [input, options])

  return (
    <div className="space-y-4">
      {stats && (
        <div className="flex items-center gap-4 bg-elevated border border-border-subtle rounded-lg px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Original</span>
            <span className="text-[13px] font-mono text-text-primary">{formatBytes(stats.originalSize)}</span>
          </div>
          <div className="text-text-tertiary text-[13px]">&rarr;</div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Optimized</span>
            <span className="text-[13px] font-mono text-text-primary">{formatBytes(stats.optimizedSize)}</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-[12px] text-text-tertiary uppercase tracking-wider">Saved</span>
            <span className={`text-[13px] font-mono font-medium ${stats.saved > 0 ? 'text-success' : 'text-text-secondary'}`}>
              {formatBytes(stats.saved)} ({stats.percentage}%)
            </span>
          </div>
        </div>
      )}

      <InputOutput
        input={input}
        onInputChange={setInput}
        output={output}
        inputLanguage="xml"
        outputLanguage="xml"
        inputPlaceholder="Paste your SVG here..."
        outputPlaceholder="Optimized SVG will appear here..."
        inputLabel="Input SVG"
        outputLabel="Optimized SVG"
        error={error}
      >
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.removeComments}
            onChange={() => toggleOption('removeComments')}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove comments</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.removeMetadata}
            onChange={() => toggleOption('removeMetadata')}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove metadata</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.removeEditorData}
            onChange={() => toggleOption('removeEditorData')}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove editor data</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.removeTitleDesc}
            onChange={() => toggleOption('removeTitleDesc')}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove title/desc</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.collapseWhitespace}
            onChange={() => toggleOption('collapseWhitespace')}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Collapse whitespace</span>
        </label>
      </InputOutput>
    </div>
  )
}
