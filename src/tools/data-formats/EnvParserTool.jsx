import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'env-to-json', label: 'ENV \u2192 JSON' },
  { value: 'json-to-env', label: 'JSON \u2192 ENV' },
]

function parseEnvToJson(text) {
  const result = {}
  const lines = text.split('\n')
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()

    // Skip empty lines and comments
    if (!line || line.startsWith('#')) {
      i++
      continue
    }

    // Match KEY=VALUE pattern
    const eqIndex = line.indexOf('=')
    if (eqIndex === -1) {
      i++
      continue
    }

    const key = line.slice(0, eqIndex).trim()
    let value = line.slice(eqIndex + 1)

    // Check if value starts with a quote
    const trimmedValue = value.trimStart()

    if (trimmedValue.startsWith('"')) {
      // Double-quoted value - may be multiline
      const afterQuote = trimmedValue.slice(1)
      const closingIndex = findClosingQuote(afterQuote, '"')

      if (closingIndex !== -1) {
        // Single-line quoted value
        value = afterQuote.slice(0, closingIndex)
        value = value.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      } else {
        // Multiline: accumulate lines until closing quote
        let accumulated = afterQuote
        i++
        while (i < lines.length) {
          const nextLine = lines[i]
          const closeIdx = findClosingQuote(nextLine, '"')
          if (closeIdx !== -1) {
            accumulated += '\n' + nextLine.slice(0, closeIdx)
            break
          }
          accumulated += '\n' + nextLine
          i++
        }
        value = accumulated.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      }
    } else if (trimmedValue.startsWith("'")) {
      // Single-quoted value - may be multiline
      const afterQuote = trimmedValue.slice(1)
      const closingIndex = findClosingQuote(afterQuote, "'")

      if (closingIndex !== -1) {
        // Single-line quoted value (no escape processing for single quotes)
        value = afterQuote.slice(0, closingIndex)
      } else {
        // Multiline
        let accumulated = afterQuote
        i++
        while (i < lines.length) {
          const nextLine = lines[i]
          const closeIdx = findClosingQuote(nextLine, "'")
          if (closeIdx !== -1) {
            accumulated += '\n' + nextLine.slice(0, closeIdx)
            break
          }
          accumulated += '\n' + nextLine
          i++
        }
        value = accumulated
      }
    } else {
      // Unquoted value - trim whitespace and strip inline comments
      value = value.trim()
      // Remove inline comments (space followed by #)
      const commentIndex = value.indexOf(' #')
      if (commentIndex !== -1) {
        value = value.slice(0, commentIndex).trimEnd()
      }
    }

    if (key) {
      result[key] = value
    }

    i++
  }

  return JSON.stringify(result, null, 2)
}

function findClosingQuote(str, quote) {
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '\\' && quote === '"') {
      i++ // skip escaped character
      continue
    }
    if (str[i] === quote) {
      return i
    }
  }
  return -1
}

function needsQuoting(value) {
  if (value === '') return true
  if (value !== value.trim()) return true
  if (/[\s"'\\`$!#&|;(){}[\]<>*?~]/.test(value)) return true
  return false
}

function jsonToEnv(text) {
  const obj = JSON.parse(text)

  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    throw new Error('JSON input must be a flat object (not an array or primitive)')
  }

  const lines = []

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'object' && value !== null) {
      throw new Error(`Value for "${key}" is not a primitive. Only flat objects are supported.`)
    }

    const strValue = String(value ?? '')

    if (strValue.includes('\n')) {
      // Multiline values use double quotes
      const escaped = strValue.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      lines.push(`${key}="${escaped}"`)
    } else if (needsQuoting(strValue)) {
      const escaped = strValue.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      lines.push(`${key}="${escaped}"`)
    } else {
      lines.push(`${key}=${strValue}`)
    }
  }

  return lines.join('\n')
}

export default function EnvParserTool() {
  const [mode, setMode] = useState('env-to-json')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'env-to-json') {
        return parseEnvToJson(text)
      }
      return jsonToEnv(text)
    })
  }, [input, mode, processInput])

  const isEnvToJson = mode === 'env-to-json'

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={isEnvToJson ? undefined : 'json'}
      outputLanguage={isEnvToJson ? 'json' : undefined}
      inputPlaceholder={
        isEnvToJson
          ? 'Paste .env file contents here...'
          : 'Paste JSON object here...'
      }
      outputPlaceholder={
        isEnvToJson
          ? 'JSON output will appear here...'
          : 'ENV output will appear here...'
      }
      inputLabel={isEnvToJson ? 'ENV' : 'JSON'}
      outputLabel={isEnvToJson ? 'JSON' : 'ENV'}
      error={error}
      onSwap={() => {
        swap()
        setMode(isEnvToJson ? 'json-to-env' : 'env-to-json')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
