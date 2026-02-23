import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToUtf8(str) {
  const binary = atob(str)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export default function Base64Tool() {
  const [mode, setMode] = useState('encode')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'encode') {
        return utf8ToBase64(text)
      }
      return base64ToUtf8(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'}
      outputPlaceholder={mode === 'encode' ? 'Base64 output will appear here...' : 'Decoded text will appear here...'}
      inputLabel={mode === 'encode' ? 'Text' : 'Base64'}
      outputLabel={mode === 'encode' ? 'Base64' : 'Text'}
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
