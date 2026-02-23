import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'format', label: 'Format' },
  { value: 'minify', label: 'Minify' },
  { value: 'unescape', label: 'Unescape' },
  { value: 'validate', label: 'Validate' },
]

const indentOptions = [
  { value: '2', label: '2 Spaces' },
  { value: '4', label: '4 Spaces' },
  { value: 'tab', label: 'Tab' },
]

function getLineAndColumn(jsonString, charIndex) {
  const lines = jsonString.substring(0, charIndex).split('\n')
  return { line: lines.length, column: lines[lines.length - 1].length + 1 }
}

function parseJsonError(e, input) {
  const message = e.message || 'Invalid JSON'
  const posMatch = message.match(/position\s+(\d+)/i)
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10)
    const { line, column } = getLineAndColumn(input, pos)
    return `${message} (line ${line}, column ${column})`
  }
  return message
}

export default function JsonFormatterTool() {
  const [mode, setMode] = useState('format')
  const [indent, setIndent] = useState('2')
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => {
      const parsed = JSON.parse(text)

      if (mode === 'format') {
        const indentValue = indent === 'tab' ? '\t' : parseInt(indent, 10)
        return JSON.stringify(parsed, null, indentValue)
      }

      if (mode === 'minify') {
        return JSON.stringify(parsed)
      }

      if (mode === 'unescape') {
        // Handle doubly-escaped JSON strings (e.g. from API logs, copy-pasted escaped payloads)
        let str = text.trim()
        // If it's a quoted string, parse it to unescape
        if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
          str = JSON.parse(str)
        }
        // Try parsing the result as JSON and format with selected indent
        const unescaped = JSON.parse(str)
        const indentValue = indent === 'tab' ? '\t' : parseInt(indent, 10)
        return JSON.stringify(unescaped, null, indentValue)
      }

      // validate mode
      return 'Valid JSON'
    })
  }, [input, mode, indent, processInput])

  // Override error message to include line/column info for validate mode
  const displayError = error ? parseJsonError(new Error(error), input) : ''

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={mode === 'unescape' ? undefined : 'json'}
      outputLanguage={mode === 'validate' ? undefined : 'json'}
      inputPlaceholder="Paste JSON here..."
      outputPlaceholder={
        mode === 'format'
          ? 'Formatted JSON will appear here...'
          : mode === 'minify'
            ? 'Minified JSON will appear here...'
            : mode === 'unescape'
              ? 'Unescaped JSON will appear here...'
              : 'Validation result will appear here...'
      }
      inputLabel={mode === 'unescape' ? 'Escaped JSON String' : 'JSON Input'}
      outputLabel={
        mode === 'format'
          ? 'Formatted'
          : mode === 'minify'
            ? 'Minified'
            : mode === 'unescape'
              ? 'Unescaped'
              : 'Validation Result'
      }
      error={displayError}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
      {(mode === 'format' || mode === 'unescape') && (
        <ToggleGroup options={indentOptions} value={indent} onChange={setIndent} />
      )}
    </InputOutput>
  )
}
