import { useState, useCallback } from 'react'
import { nanoid, customAlphabet } from 'nanoid'
import CopyButton from '../../components/shared/CopyButton'

export default function NanoidGeneratorTool() {
  const [length, setLength] = useState(21)
  const [customAlphabetInput, setCustomAlphabetInput] = useState('')
  const [count, setCount] = useState(1)
  const [ids, setIds] = useState([])

  const generate = useCallback(() => {
    const clampedLength = Math.max(1, Math.min(256, length))
    const clampedCount = Math.max(1, Math.min(100, count))
    const results = []

    if (customAlphabetInput.trim()) {
      const uniqueChars = [...new Set(customAlphabetInput.split(''))].join('')
      const generator = customAlphabet(uniqueChars, clampedLength)
      for (let i = 0; i < clampedCount; i++) {
        results.push(generator())
      }
    } else {
      for (let i = 0; i < clampedCount; i++) {
        results.push(nanoid(clampedLength))
      }
    }

    setIds(results)
  }, [length, count, customAlphabetInput])

  const allText = ids.join('\n')

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-4">
        {/* Length */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Length
          </label>
          <input
            type="number"
            min={1}
            max={256}
            value={length}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10)
              if (!isNaN(v)) setLength(Math.max(1, Math.min(256, v)))
            }}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Batch count */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Batch count
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10)
              if (!isNaN(v)) setCount(Math.max(1, Math.min(100, v)))
            }}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Custom alphabet */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Custom alphabet (optional)
          </label>
          <input
            type="text"
            value={customAlphabetInput}
            onChange={(e) => setCustomAlphabetInput(e.target.value)}
            placeholder="Leave empty for default (A-Za-z0-9_-)"
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
          {customAlphabetInput.trim() && (
            <div className="text-[12px] text-text-tertiary">
              Using {[...new Set(customAlphabetInput.split(''))].length} unique characters
            </div>
          )}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={generate}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
      >
        Generate
      </button>

      {/* Output */}
      {ids.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated Nano IDs ({ids.length})
            </label>
            <CopyButton text={allText} />
          </div>
          <div className="bg-surface border border-border-subtle rounded-lg p-4 max-h-80 overflow-y-auto">
            <div className="font-mono text-[13px] text-text-primary space-y-1">
              {ids.map((id, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <span className="select-all">{id}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <CopyButton text={id} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
