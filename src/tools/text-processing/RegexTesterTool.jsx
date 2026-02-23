import { useState, useEffect, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false })
  const [testString, setTestString] = useState('')
  const [error, setError] = useState(null)

  const flagString = useMemo(() => {
    return Object.entries(flags)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join('')
  }, [flags])

  const { matches, regex } = useMemo(() => {
    if (!pattern || !testString) {
      return { matches: [], regex: null }
    }

    try {
      setError(null)
      const re = new RegExp(pattern, flagString)
      const results = []

      if (flagString.includes('g')) {
        let match
        // Safety: limit iterations to prevent catastrophic backtracking freezing UI
        let safety = 0
        while ((match = re.exec(testString)) !== null && safety < 10000) {
          safety++
          results.push({
            index: match.index,
            match: match[0],
            groups: match.slice(1),
            namedGroups: match.groups || null,
          })
          // Avoid infinite loop on zero-length matches
          if (match[0].length === 0) {
            re.lastIndex++
          }
        }
      } else {
        const match = re.exec(testString)
        if (match) {
          results.push({
            index: match.index,
            match: match[0],
            groups: match.slice(1),
            namedGroups: match.groups || null,
          })
        }
      }

      return { matches: results, regex: re }
    } catch (err) {
      setError(err.message)
      return { matches: [], regex: null }
    }
  }, [pattern, testString, flagString])

  const toggleFlag = (flag) => {
    setFlags(prev => ({ ...prev, [flag]: !prev[flag] }))
  }

  // Build highlighted string with matches
  const highlightedParts = useMemo(() => {
    if (!matches.length || !testString) return null

    const parts = []
    let lastIndex = 0

    // Sort matches by index for proper rendering
    const sorted = [...matches].sort((a, b) => a.index - b.index)

    for (const m of sorted) {
      // Skip overlapping matches
      if (m.index < lastIndex) continue

      if (m.index > lastIndex) {
        parts.push({ type: 'text', value: testString.slice(lastIndex, m.index) })
      }
      parts.push({ type: 'match', value: m.match })
      lastIndex = m.index + m.match.length
    }

    if (lastIndex < testString.length) {
      parts.push({ type: 'text', value: testString.slice(lastIndex) })
    }

    return parts
  }, [matches, testString])

  return (
    <div className="flex flex-col gap-4">
      {/* Pattern input */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Regex Pattern</label>
        <div className="flex gap-3 items-start">
          <div className="flex-1">
            <input
              type="text"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Enter regex pattern (without / delimiters)..."
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono"
              spellCheck={false}
            />
          </div>
        </div>
      </div>

      {/* Flags */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Flags</label>
        <div className="flex items-center gap-4">
          {[
            { key: 'g', label: 'Global (g)' },
            { key: 'i', label: 'Case insensitive (i)' },
            { key: 'm', label: 'Multiline (m)' },
            { key: 's', label: 'Dotall (s)' },
          ].map(f => (
            <label key={f.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={flags[f.key]}
                onChange={() => toggleFlag(f.key)}
                className="accent-accent"
              />
              <span className="text-[13px] text-text-secondary">{f.label}</span>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      )}

      {/* Test string */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Test String</label>
        <CodeEditor
          value={testString}
          onChange={setTestString}
          placeholder="Enter test string..."
          height="180px"
        />
      </div>

      {/* Highlighted output */}
      {testString && pattern && !error && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Highlighted Matches
            </label>
            <span className="text-[12px] text-text-tertiary">
              {matches.length} match{matches.length !== 1 ? 'es' : ''} found
            </span>
          </div>
          <div className="bg-elevated border border-border-subtle rounded-lg p-4 overflow-auto max-h-[300px]">
            <pre className="text-[13px] font-mono text-text-primary whitespace-pre-wrap break-all">
              {highlightedParts ? (
                highlightedParts.map((part, i) =>
                  part.type === 'match' ? (
                    <mark
                      key={i}
                      className="bg-accent/30 text-text-primary rounded px-0.5"
                    >
                      {part.value}
                    </mark>
                  ) : (
                    <span key={i}>{part.value}</span>
                  )
                )
              ) : (
                <span className="text-text-tertiary">No matches</span>
              )}
            </pre>
          </div>
        </div>
      )}

      {/* Matches list */}
      {matches.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Matches ({matches.length})
            </label>
            <CopyButton text={matches.map(m => m.match).join('\n')} />
          </div>
          <div className="bg-elevated border border-border-subtle rounded-lg divide-y divide-border-subtle overflow-auto max-h-[400px]">
            {matches.map((m, i) => (
              <div key={i} className="px-4 py-3 space-y-1">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-text-tertiary font-mono">
                    Match {i + 1}
                  </span>
                  <span className="text-[12px] text-text-tertiary">
                    index {m.index}
                  </span>
                </div>
                <div className="font-mono text-[13px] text-text-primary break-all">
                  {m.match || <span className="text-text-tertiary italic">empty string</span>}
                </div>
                {m.groups.length > 0 && (
                  <div className="space-y-0.5 pt-1">
                    {m.groups.map((g, gi) => (
                      <div key={gi} className="text-[12px]">
                        <span className="text-text-tertiary font-mono">Group {gi + 1}: </span>
                        <span className="text-text-secondary font-mono">
                          {g !== undefined ? g : <span className="italic">undefined</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {m.namedGroups && Object.keys(m.namedGroups).length > 0 && (
                  <div className="space-y-0.5 pt-1">
                    {Object.entries(m.namedGroups).map(([name, val]) => (
                      <div key={name} className="text-[12px]">
                        <span className="text-text-tertiary font-mono">{name}: </span>
                        <span className="text-text-secondary font-mono">
                          {val !== undefined ? val : <span className="italic">undefined</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
