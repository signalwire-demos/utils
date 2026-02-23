import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

export default function UrlEncodingTool() {
  const [mode, setMode] = useState('encode')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'encode') {
        return encodeURIComponent(text)
      }
      return decodeURIComponent(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter URL-encoded text to decode...'}
      outputPlaceholder={mode === 'encode' ? 'URL-encoded output will appear here...' : 'Decoded text will appear here...'}
      inputLabel={mode === 'encode' ? 'Text' : 'URL Encoded'}
      outputLabel={mode === 'encode' ? 'URL Encoded' : 'Text'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'encode' ? 'decode' : 'encode')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
