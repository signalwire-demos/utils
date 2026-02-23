import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'escape', label: 'Escape' },
  { value: 'unescape', label: 'Unescape' },
]

function escapeUnicode(str) {
  return [...str]
    .map((char) => {
      const code = char.codePointAt(0)
      if (code > 0xffff) {
        return `\\u{${code.toString(16).toUpperCase()}}`
      }
      return `\\u${code.toString(16).toUpperCase().padStart(4, '0')}`
    })
    .join('')
}

function unescapeUnicode(str) {
  return str.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, (_, extended, basic) => {
    const codePoint = parseInt(extended || basic, 16)
    return String.fromCodePoint(codePoint)
  })
}

export default function UnicodeEscapeTool() {
  const [mode, setMode] = useState('escape')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'escape') {
        return escapeUnicode(text)
      }
      return unescapeUnicode(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'escape' ? 'Enter text to escape...' : 'Enter \\uXXXX sequences to unescape...'}
      outputPlaceholder={mode === 'escape' ? 'Escaped output will appear here...' : 'Unescaped text will appear here...'}
      inputLabel={mode === 'escape' ? 'Text' : 'Unicode Escaped'}
      outputLabel={mode === 'escape' ? 'Unicode Escaped' : 'Text'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'escape' ? 'unescape' : 'escape')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
