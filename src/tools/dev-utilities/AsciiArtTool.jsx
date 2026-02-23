import { useState, useEffect } from 'react'
import figlet from 'figlet'
import standard from 'figlet/importable-fonts/Standard.js'
import banner from 'figlet/importable-fonts/Banner.js'
import big from 'figlet/importable-fonts/Big.js'
import small from 'figlet/importable-fonts/Small.js'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

// Register fonts for browser use
figlet.parseFont('Standard', standard)
figlet.parseFont('Banner', banner)
figlet.parseFont('Big', big)
figlet.parseFont('Small', small)

const FONTS = [
  { value: 'Standard', label: 'Standard' },
  { value: 'Banner', label: 'Banner' },
  { value: 'Big', label: 'Big' },
  { value: 'Small', label: 'Small' },
]

export default function AsciiArtTool() {
  const [input, setInput] = useState('')
  const [font, setFont] = useState('Standard')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    try {
      const result = figlet.textSync(input, { font })
      setOutput(result)
      setError('')
    } catch (e) {
      setError(e.message || 'Failed to generate ASCII art')
      setOutput('')
    }
  }, [input, font])

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Text
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to convert to ASCII art..."
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Font Selection */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Font
        </label>
        <ToggleGroup
          options={FONTS}
          value={font}
          onChange={setFont}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
          <p className="text-[13px] text-error">{error}</p>
        </div>
      )}

      {/* Output */}
      {output && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              Output
            </label>
            <CopyButton text={output} />
          </div>
          <div className="bg-elevated border border-border-subtle rounded-lg p-4 overflow-x-auto">
            <pre className="text-[12px] leading-none text-text-primary font-mono whitespace-pre">
              <code>{output}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Font Previews */}
      {!input.trim() && (
        <div className="space-y-4">
          <div className="text-center py-6 text-text-tertiary text-[13px]">
            Enter text above to generate ASCII art. Here are font previews:
          </div>
          {FONTS.map((f) => {
            let preview = ''
            try {
              preview = figlet.textSync('Hello', { font: f.value })
            } catch {
              preview = '(preview unavailable)'
            }
            return (
              <div key={f.value}>
                <button
                  onClick={() => {
                    setFont(f.value)
                    setInput('Hello')
                  }}
                  className="w-full text-left"
                >
                  <div className="bg-elevated border border-border-subtle rounded-lg p-4 hover:border-border transition-colors duration-150">
                    <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
                      {f.label}
                    </span>
                    <pre className="mt-2 text-[10px] leading-none text-text-secondary font-mono whitespace-pre overflow-x-auto">
                      {preview}
                    </pre>
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
