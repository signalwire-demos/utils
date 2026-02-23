import { useState, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

export default function RegexReplaceTool() {
  const [testString, setTestString] = useState('')
  const [pattern, setPattern] = useState('')
  const [replacement, setReplacement] = useState('')
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false })

  const flagString = useMemo(() => {
    return Object.entries(flags)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join('')
  }, [flags])

  const toggleFlag = (flag) => {
    setFlags(prev => ({ ...prev, [flag]: !prev[flag] }))
  }

  const { result, matches, error, highlightedParts } = useMemo(() => {
    if (!pattern || !testString) {
      return { result: '', matches: [], error: null, highlightedParts: null }
    }

    try {
      const re = new RegExp(pattern, flagString)

      // Collect matches before replacement
      const matchList = []
      if (flagString.includes('g')) {
        let match
        let safety = 0
        const reClone = new RegExp(pattern, flagString)
        while ((match = reClone.exec(testString)) !== null && safety < 10000) {
          safety++
          matchList.push({
            index: match.index,
            length: match[0].length,
            match: match[0],
          })
          if (match[0].length === 0) {
            reClone.lastIndex++
          }
        }
      } else {
        const match = re.exec(testString)
        if (match) {
          matchList.push({
            index: match.index,
            length: match[0].length,
            match: match[0],
          })
        }
      }

      // Perform replacement
      const replaced = testString.replace(re, replacement)

      // Build preview parts: show original text with matches highlighted and
      // their replacements shown inline
      const parts = []
      let lastIndex = 0
      const sorted = [...matchList].sort((a, b) => a.index - b.index)

      // We need to figure out what each match is replaced with individually.
      // Use a separate regex to get individual replacement strings.
      const replacementTexts = []
      const reForReplacements = new RegExp(pattern, flagString)
      if (flagString.includes('g')) {
        let m
        let safety = 0
        while ((m = reForReplacements.exec(testString)) !== null && safety < 10000) {
          safety++
          // Get the replacement for this specific match by using a single replace
          const singleRe = new RegExp(pattern, flagString.replace('g', ''))
          const singleReplaced = m[0].replace(singleRe, replacement)
          replacementTexts.push(singleReplaced)
          if (m[0].length === 0) {
            reForReplacements.lastIndex++
          }
        }
      } else if (sorted.length > 0) {
        const singleRe = new RegExp(pattern, flagString)
        const singleReplaced = sorted[0].match.replace(singleRe, replacement)
        replacementTexts.push(singleReplaced)
      }

      for (let idx = 0; idx < sorted.length; idx++) {
        const m = sorted[idx]
        // Skip overlapping matches
        if (m.index < lastIndex) continue

        if (m.index > lastIndex) {
          parts.push({ type: 'text', value: testString.slice(lastIndex, m.index) })
        }
        parts.push({ type: 'match', value: m.match })
        parts.push({ type: 'replacement', value: replacementTexts[idx] ?? '' })
        lastIndex = m.index + m.length
      }

      if (lastIndex < testString.length) {
        parts.push({ type: 'text', value: testString.slice(lastIndex) })
      }

      return {
        result: replaced,
        matches: matchList,
        error: null,
        highlightedParts: parts.length > 0 ? parts : null,
      }
    } catch (err) {
      return { result: '', matches: [], error: err.message, highlightedParts: null }
    }
  }, [pattern, testString, replacement, flagString])

  return (
    <div className="flex flex-col gap-4">
      {/* Test string */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Test String</label>
        <CodeEditor
          value={testString}
          onChange={setTestString}
          placeholder="Enter test string..."
          height="calc(50vh - 140px)"
        />
      </div>

      {/* Pattern input */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Regex Pattern</label>
        <input
          type="text"
          value={pattern}
          onChange={e => setPattern(e.target.value)}
          placeholder="Enter regex pattern (without / delimiters)..."
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          spellCheck={false}
        />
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

      {/* Replacement input */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Replacement</label>
        <input
          type="text"
          value={replacement}
          onChange={e => setReplacement(e.target.value)}
          placeholder="Enter replacement string..."
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          spellCheck={false}
        />
        <p className="text-[12px] text-text-tertiary">
          Capture group references: <code className="font-mono text-text-secondary">$1</code>, <code className="font-mono text-text-secondary">$2</code>, ... for numbered groups, <code className="font-mono text-text-secondary">$&</code> for entire match, <code className="font-mono text-text-secondary">$`</code> before match, <code className="font-mono text-text-secondary">$'</code> after match
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
          {error}
        </div>
      )}

      {/* Match count */}
      {testString && pattern && !error && (
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-text-secondary">
            {matches.length} match{matches.length !== 1 ? 'es' : ''} found
          </span>
        </div>
      )}

      {/* Result */}
      {testString && pattern && !error && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">Result</label>
            <CopyButton text={result} />
          </div>
          <CodeEditor
            value={result}
            readOnly
            placeholder="Result will appear here..."
            height="calc(50vh - 140px)"
          />
        </div>
      )}

      {/* Preview with highlighted matches and replacements */}
      {highlightedParts && testString && pattern && !error && (
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Preview
          </label>
          <div className="bg-elevated border border-border-subtle rounded-lg p-4 overflow-auto max-h-[300px]">
            <pre className="text-[13px] font-mono text-text-primary whitespace-pre-wrap break-all">
              {highlightedParts.map((part, i) => {
                if (part.type === 'match') {
                  return (
                    <mark
                      key={i}
                      className="bg-accent/30 text-text-primary rounded px-0.5 line-through decoration-text-tertiary"
                    >
                      {part.value}
                    </mark>
                  )
                }
                if (part.type === 'replacement') {
                  return (
                    <mark
                      key={i}
                      className="bg-success/25 text-success rounded px-0.5"
                    >
                      {part.value}
                    </mark>
                  )
                }
                return <span key={i}>{part.value}</span>
              })}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
