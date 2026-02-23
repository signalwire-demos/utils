import { useState, useEffect, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'

const inputStyle = 'w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150'

export default function WhitespaceVisualizerTool() {
  const [input, setInput] = useState('')
  const [trimTrailing, setTrimTrailing] = useState(true)
  const [tabsToSpaces, setTabsToSpaces] = useState(false)
  const [tabSize, setTabSize] = useState(4)
  const [removeBlankLines, setRemoveBlankLines] = useState(false)
  const [normalizeLineEndings, setNormalizeLineEndings] = useState(false)

  const visualized = useMemo(() => {
    if (!input) return []
    const lines = input.split('\n')
    return lines.map((line, i) => {
      const isLast = i === lines.length - 1
      const trailing = line.match(/\s+$/)
      const trailingStart = trailing ? line.length - trailing[0].length : line.length

      const segments = []
      for (let j = 0; j < line.length; j++) {
        const ch = line[j]
        const isTrailing = j >= trailingStart
        let display
        if (ch === ' ') {
          display = '\u00B7'
        } else if (ch === '\t') {
          display = '\u2192\u00A0\u00A0\u00A0'
        } else if (ch === '\r') {
          display = '\\r'
        } else {
          display = ch
        }
        segments.push({ display, isTrailing, isWhitespace: ch === ' ' || ch === '\t' || ch === '\r' })
      }

      if (!isLast) {
        segments.push({ display: '\u00B6', isTrailing: false, isWhitespace: false, isNewline: true })
      }

      return segments
    })
  }, [input])

  const cleaned = useMemo(() => {
    if (!input) return ''
    let result = input

    if (normalizeLineEndings) {
      result = result.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    }

    if (trimTrailing) {
      result = result.split('\n').map(line => line.replace(/\s+$/, '')).join('\n')
    }

    if (tabsToSpaces) {
      result = result.replace(/\t/g, ' '.repeat(tabSize))
    }

    if (removeBlankLines) {
      result = result.replace(/\n{3,}/g, '\n\n')
    }

    return result
  }, [input, trimTrailing, tabsToSpaces, tabSize, removeBlankLines, normalizeLineEndings])

  return (
    <div className="space-y-4">
      <div>
        <label className="text-[13px] font-medium text-text-secondary mb-2 block">Input</label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Paste text to visualize whitespace..."
          height="calc(50vh - 100px)"
        />
      </div>

      <div>
        <label className="text-[13px] font-medium text-text-secondary mb-2 block">
          Whitespace Visualization
        </label>
        <div className="rounded-lg border border-border-subtle bg-surface overflow-auto" style={{ maxHeight: '300px' }}>
          <pre className="p-4 text-[13px] font-mono leading-relaxed text-text-primary">
            {visualized.length === 0 && (
              <span className="text-text-tertiary">Visualization will appear here...</span>
            )}
            {visualized.map((segments, lineIdx) => (
              <div key={lineIdx} className="min-h-[1.5em]">
                <span className="inline-block w-8 text-right mr-3 text-text-tertiary select-none">
                  {lineIdx + 1}
                </span>
                {segments.map((seg, segIdx) => {
                  if (seg.isNewline) {
                    return (
                      <span key={segIdx} className="text-text-tertiary">
                        {seg.display}
                      </span>
                    )
                  }
                  if (seg.isTrailing && seg.isWhitespace) {
                    return (
                      <span key={segIdx} className="bg-error/25 text-error">
                        {seg.display}
                      </span>
                    )
                  }
                  if (seg.isWhitespace) {
                    return (
                      <span key={segIdx} className="text-text-tertiary">
                        {seg.display}
                      </span>
                    )
                  }
                  return <span key={segIdx}>{seg.display}</span>
                })}
              </div>
            ))}
          </pre>
        </div>
      </div>

      <div>
        <label className="text-[13px] font-medium text-text-secondary mb-2 block">
          Cleaning Options
        </label>
        <div className="flex items-center gap-4 flex-wrap p-3 rounded-lg bg-elevated border border-border-subtle">
          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={trimTrailing}
              onChange={(e) => setTrimTrailing(e.target.checked)}
              className="accent-accent"
            />
            Trim trailing whitespace
          </label>

          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={tabsToSpaces}
              onChange={(e) => setTabsToSpaces(e.target.checked)}
              className="accent-accent"
            />
            Tabs to spaces
          </label>

          {tabsToSpaces && (
            <select
              value={tabSize}
              onChange={(e) => setTabSize(Number(e.target.value))}
              className="bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          )}

          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={removeBlankLines}
              onChange={(e) => setRemoveBlankLines(e.target.checked)}
              className="accent-accent"
            />
            Remove multiple blank lines
          </label>

          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={normalizeLineEndings}
              onChange={(e) => setNormalizeLineEndings(e.target.checked)}
              className="accent-accent"
            />
            Normalize line endings (LF)
          </label>
        </div>
      </div>

      <div>
        <label className="text-[13px] font-medium text-text-secondary mb-2 block">
          Cleaned Output
        </label>
        <CodeEditor
          value={cleaned}
          readOnly
          placeholder="Cleaned output will appear here..."
          height="calc(50vh - 100px)"
        />
      </div>
    </div>
  )
}
