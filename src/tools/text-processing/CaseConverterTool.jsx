import { useState, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

const CASES = [
  { value: 'camel', label: 'camelCase' },
  { value: 'pascal', label: 'PascalCase' },
  { value: 'snake', label: 'snake_case' },
  { value: 'screamingSnake', label: 'SCREAMING_SNAKE' },
  { value: 'kebab', label: 'kebab-case' },
  { value: 'screamingKebab', label: 'SCREAMING-KEBAB' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
  { value: 'lower', label: 'lowercase' },
  { value: 'upper', label: 'UPPERCASE' },
  { value: 'dot', label: 'dot.case' },
  { value: 'path', label: 'path/case' },
]

function tokenize(str) {
  if (!str) return []
  // Split on common boundaries: spaces, underscores, hyphens, dots, slashes,
  // and camelCase/PascalCase boundaries
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[\s_\-./\\]+/)
    .filter(Boolean)
    .map(w => w.toLowerCase())
}

function convertCase(input, caseType) {
  if (!input) return ''

  // Process each line independently to preserve line structure
  return input.split('\n').map(line => {
    const words = tokenize(line)
    if (words.length === 0) return ''

    switch (caseType) {
      case 'camel':
        return words[0] + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
      case 'pascal':
        return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
      case 'snake':
        return words.join('_')
      case 'screamingSnake':
        return words.map(w => w.toUpperCase()).join('_')
      case 'kebab':
        return words.join('-')
      case 'screamingKebab':
        return words.map(w => w.toUpperCase()).join('-')
      case 'title':
        return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      case 'sentence': {
        const joined = words.join(' ')
        return joined.charAt(0).toUpperCase() + joined.slice(1)
      }
      case 'lower':
        return words.join(' ')
      case 'upper':
        return words.map(w => w.toUpperCase()).join(' ')
      case 'dot':
        return words.join('.')
      case 'path':
        return words.join('/')
      default:
        return line
    }
  }).join('\n')
}

export default function CaseConverterTool() {
  const [input, setInput] = useState('')
  const [selectedCase, setSelectedCase] = useState('camel')
  const [output, setOutput] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    try {
      setError(null)
      setOutput(convertCase(input, selectedCase))
    } catch (err) {
      setError(err.message)
      setOutput('')
    }
  }, [input, selectedCase])

  return (
    <div className="flex flex-col gap-4">
      {/* Case selection */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Convert to</label>
        <div className="flex flex-wrap gap-2">
          {CASES.map(c => (
            <button
              key={c.value}
              onClick={() => setSelectedCase(c.value)}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
                selectedCase === c.value
                  ? 'bg-accent text-white border-accent'
                  : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Input</label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Enter text to convert case..."
          height="calc(50vh - 120px)"
        />
      </div>

      {/* Output */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-medium text-text-secondary">
            {CASES.find(c => c.value === selectedCase)?.label || 'Output'}
          </label>
          <CopyButton text={output} />
        </div>
        <CodeEditor
          value={output}
          readOnly
          placeholder="Converted text will appear here..."
          height="calc(50vh - 120px)"
        />
        {error && (
          <p className="text-[13px] text-error">{error}</p>
        )}
      </div>
    </div>
  )
}
