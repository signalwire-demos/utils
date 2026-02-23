import { useState, useEffect, useMemo } from 'react'
import { diffLines, diffWords, diffChars } from 'diff'
import CodeEditor from '../../components/shared/CodeEditor'
import ToggleGroup from '../../components/shared/ToggleGroup'

const DIFF_MODES = [
  { value: 'lines', label: 'Lines' },
  { value: 'words', label: 'Words' },
  { value: 'chars', label: 'Characters' },
]

const diffFunctions = {
  lines: diffLines,
  words: diffWords,
  chars: diffChars,
}

export default function StringDiffTool() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [mode, setMode] = useState('lines')

  const { changes, stats } = useMemo(() => {
    if (!left && !right) {
      return { changes: [], stats: { added: 0, removed: 0, unchanged: 0 } }
    }

    try {
      const fn = diffFunctions[mode]
      const result = fn(left, right)

      let added = 0
      let removed = 0
      let unchanged = 0

      result.forEach(part => {
        if (part.added) {
          added += part.count || part.value.length
        } else if (part.removed) {
          removed += part.count || part.value.length
        } else {
          unchanged += part.count || part.value.length
        }
      })

      return { changes: result, stats: { added, removed, unchanged } }
    } catch {
      return { changes: [], stats: { added: 0, removed: 0, unchanged: 0 } }
    }
  }, [left, right, mode])

  const hasContent = left || right

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex items-center gap-3">
        <label className="text-[13px] font-medium text-text-secondary">Diff Mode</label>
        <ToggleGroup options={DIFF_MODES} value={mode} onChange={setMode} />
      </div>

      {/* Editors side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Original</label>
          <CodeEditor
            value={left}
            onChange={setLeft}
            placeholder="Paste original text..."
            height="calc(50vh - 100px)"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Modified</label>
          <CodeEditor
            value={right}
            onChange={setRight}
            placeholder="Paste modified text..."
            height="calc(50vh - 100px)"
          />
        </div>
      </div>

      {/* Stats */}
      {hasContent && (
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-text-secondary">Changes:</span>
          <span className="text-[13px] text-success font-medium">
            +{stats.added} added
          </span>
          <span className="text-[13px] text-error font-medium">
            -{stats.removed} removed
          </span>
          <span className="text-[13px] text-text-tertiary">
            {stats.unchanged} unchanged
          </span>
        </div>
      )}

      {/* Diff output */}
      {hasContent && changes.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Diff Output</label>
          <div className="bg-surface border border-border-subtle rounded-lg overflow-auto max-h-[500px]">
            {mode === 'lines' ? (
              <div className="font-mono text-[13px]">
                {changes.map((part, i) => {
                  const lines = part.value.split('\n')
                  // Remove trailing empty string from split if the value ends with newline
                  if (lines[lines.length - 1] === '') lines.pop()

                  return lines.map((line, j) => (
                    <div
                      key={`${i}-${j}`}
                      className={`px-4 py-0.5 ${
                        part.added
                          ? 'bg-success/15 text-success'
                          : part.removed
                          ? 'bg-error/15 text-error'
                          : 'text-text-primary'
                      }`}
                    >
                      <span className="inline-block w-5 text-text-tertiary select-none">
                        {part.added ? '+' : part.removed ? '-' : ' '}
                      </span>
                      {line || '\u00A0'}
                    </div>
                  ))
                })}
              </div>
            ) : (
              <div className="p-4">
                <pre className="font-mono text-[13px] whitespace-pre-wrap break-all">
                  {changes.map((part, i) => (
                    <span
                      key={i}
                      className={
                        part.added
                          ? 'bg-success/20 text-success'
                          : part.removed
                          ? 'bg-error/20 text-error line-through'
                          : 'text-text-primary'
                      }
                    >
                      {part.value}
                    </span>
                  ))}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {hasContent && changes.length === 0 && (
        <div className="text-center py-8 text-text-tertiary text-[13px]">
          No differences found.
        </div>
      )}

      {!hasContent && (
        <div className="text-center py-8 text-text-tertiary text-[13px]">
          Enter text in both panels to see the diff.
        </div>
      )}
    </div>
  )
}
