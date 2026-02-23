import { useState, useEffect } from 'react'
import { minify } from 'csso'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

function beautifyCss(css) {
  let result = ''
  let indent = 0
  let inString = false
  let stringChar = ''
  let i = 0

  // Remove existing extra whitespace for a clean start
  const cleaned = css.replace(/\s+/g, ' ').trim()

  while (i < cleaned.length) {
    const char = cleaned[i]

    // Handle strings
    if (inString) {
      result += char
      if (char === stringChar && cleaned[i - 1] !== '\\') {
        inString = false
      }
      i++
      continue
    }

    if (char === '"' || char === "'") {
      inString = true
      stringChar = char
      result += char
      i++
      continue
    }

    if (char === '{') {
      result = result.trimEnd()
      result += ' {\n'
      indent++
      result += '  '.repeat(indent)
      i++
      // Skip whitespace after {
      while (i < cleaned.length && cleaned[i] === ' ') i++
      continue
    }

    if (char === '}') {
      result = result.trimEnd()
      result += '\n'
      indent = Math.max(0, indent - 1)
      result += '  '.repeat(indent) + '}'
      i++
      // Add newline after } unless next char is also }
      if (i < cleaned.length) {
        result += '\n'
        // Skip whitespace
        while (i < cleaned.length && cleaned[i] === ' ') i++
        if (i < cleaned.length && cleaned[i] !== '}') {
          result += '  '.repeat(indent)
        }
      }
      continue
    }

    if (char === ';') {
      result += ';\n'
      i++
      // Skip whitespace after ;
      while (i < cleaned.length && cleaned[i] === ' ') i++
      // Add indent if not closing brace next
      if (i < cleaned.length && cleaned[i] !== '}') {
        result += '  '.repeat(indent)
      }
      continue
    }

    result += char
    i++
  }

  return result.trim()
}

const modeOptions = [
  { value: 'minify', label: 'Minify' },
  { value: 'beautify', label: 'Beautify' },
]

export default function CssMinifierTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState('minify')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    try {
      if (mode === 'minify') {
        const result = minify(input)
        setOutput(result.css)
      } else {
        setOutput(beautifyCss(input))
      }
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to process CSS')
      setOutput('')
    }
  }, [input, mode])

  const handleSwap = () => {
    setInput(output)
  }

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="css"
      outputLanguage="css"
      inputPlaceholder="Paste your CSS here..."
      outputPlaceholder={mode === 'minify' ? 'Minified CSS will appear here...' : 'Beautified CSS will appear here...'}
      inputLabel="Input CSS"
      outputLabel={mode === 'minify' ? 'Minified' : 'Beautified'}
      error={error}
      onSwap={handleSwap}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
