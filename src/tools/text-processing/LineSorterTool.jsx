import { useState, useEffect, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const SORT_OPTIONS = [
  { value: 'asc', label: 'A-Z' },
  { value: 'desc', label: 'Z-A' },
  { value: 'none', label: 'No Sort' },
]

function processLines(input, options) {
  if (!input) return { output: '', stats: { inputLines: 0, outputLines: 0, duplicatesRemoved: 0, emptyRemoved: 0 } }

  let lines = input.split('\n')
  const inputLines = lines.length

  let emptyRemoved = 0
  let duplicatesRemoved = 0

  // Trim whitespace
  if (options.trimWhitespace) {
    lines = lines.map(line => line.trim())
  }

  // Remove empty lines
  if (options.removeEmpty) {
    const before = lines.length
    lines = lines.filter(line => line.length > 0)
    emptyRemoved = before - lines.length
  }

  // Remove duplicates
  if (options.removeDuplicates) {
    const before = lines.length
    if (options.caseSensitive) {
      lines = [...new Set(lines)]
    } else {
      const seen = new Set()
      lines = lines.filter(line => {
        const key = line.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }
    duplicatesRemoved = before - lines.length
  }

  // Sort
  if (options.sortDirection !== 'none') {
    lines.sort((a, b) => {
      const aVal = options.caseSensitive ? a : a.toLowerCase()
      const bVal = options.caseSensitive ? b : b.toLowerCase()
      if (aVal < bVal) return options.sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return options.sortDirection === 'asc' ? 1 : -1
      return 0
    })
  }

  return {
    output: lines.join('\n'),
    stats: {
      inputLines,
      outputLines: lines.length,
      duplicatesRemoved,
      emptyRemoved,
    },
  }
}

export default function LineSorterTool() {
  const [input, setInput] = useState('')
  const [sortDirection, setSortDirection] = useState('asc')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [trimWhitespace, setTrimWhitespace] = useState(true)
  const [removeEmpty, setRemoveEmpty] = useState(false)
  const [removeDuplicates, setRemoveDuplicates] = useState(false)

  const { output, stats } = useMemo(() => {
    return processLines(input, {
      sortDirection,
      caseSensitive,
      trimWhitespace,
      removeEmpty,
      removeDuplicates,
    })
  }, [input, sortDirection, caseSensitive, trimWhitespace, removeEmpty, removeDuplicates])

  return (
    <div className="flex flex-col gap-4">
      {/* Controls row */}
      <div className="flex items-center gap-3 flex-wrap">
        <label className="text-[13px] font-medium text-text-secondary">Sort</label>
        <ToggleGroup options={SORT_OPTIONS} value={sortDirection} onChange={setSortDirection} />
      </div>

      {/* Checkbox options */}
      <div className="flex items-center gap-5 flex-wrap">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={e => setCaseSensitive(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Case sensitive</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimWhitespace}
            onChange={e => setTrimWhitespace(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Trim whitespace</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeEmpty}
            onChange={e => setRemoveEmpty(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove empty lines</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeDuplicates}
            onChange={e => setRemoveDuplicates(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Remove duplicates</span>
        </label>
      </div>

      {/* Stats */}
      {input && (
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary">Input lines:</span>
            <span className="text-[12px] font-mono text-text-secondary">{stats.inputLines}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-tertiary">Output lines:</span>
            <span className="text-[12px] font-mono text-text-secondary">{stats.outputLines}</span>
          </div>
          {stats.duplicatesRemoved > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-text-tertiary">Duplicates removed:</span>
              <span className="text-[12px] font-mono text-success">{stats.duplicatesRemoved}</span>
            </div>
          )}
          {stats.emptyRemoved > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-text-tertiary">Empty lines removed:</span>
              <span className="text-[12px] font-mono text-success">{stats.emptyRemoved}</span>
            </div>
          )}
        </div>
      )}

      {/* Input / Output editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Input</label>
          <CodeEditor
            value={input}
            onChange={setInput}
            placeholder="Paste lines of text here..."
            height="calc(100vh - 280px)"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">Output</label>
            <CopyButton text={output} />
          </div>
          <CodeEditor
            value={output}
            readOnly
            placeholder="Sorted output will appear here..."
            height="calc(100vh - 280px)"
          />
        </div>
      </div>
    </div>
  )
}
