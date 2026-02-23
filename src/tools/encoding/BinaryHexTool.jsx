import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'text-to-bin', label: 'Text → Binary' },
  { value: 'text-to-hex', label: 'Text → Hex' },
  { value: 'bin-to-text', label: 'Binary → Text' },
  { value: 'hex-to-text', label: 'Hex → Text' },
]

function textToBinary(str) {
  return [...str]
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(' ')
}

function textToHex(str) {
  return [...str]
    .map((char) => char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))
    .join(' ')
}

function binaryToText(str) {
  const bytes = str.trim().split(/\s+/)
  return bytes
    .map((byte) => {
      if (!/^[01]+$/.test(byte)) {
        throw new Error(`Invalid binary value: "${byte}"`)
      }
      return String.fromCharCode(parseInt(byte, 2))
    })
    .join('')
}

function hexToText(str) {
  const bytes = str.trim().split(/\s+/)
  return bytes
    .map((byte) => {
      if (!/^[0-9a-fA-F]+$/.test(byte)) {
        throw new Error(`Invalid hex value: "${byte}"`)
      }
      return String.fromCharCode(parseInt(byte, 16))
    })
    .join('')
}

const labelMap = {
  'text-to-bin': { inputLabel: 'Text', outputLabel: 'Binary', inputPlaceholder: 'Enter text to convert...', outputPlaceholder: 'Binary output will appear here...' },
  'text-to-hex': { inputLabel: 'Text', outputLabel: 'Hex', inputPlaceholder: 'Enter text to convert...', outputPlaceholder: 'Hex output will appear here...' },
  'bin-to-text': { inputLabel: 'Binary', outputLabel: 'Text', inputPlaceholder: 'Enter binary (space-separated bytes)...', outputPlaceholder: 'Decoded text will appear here...' },
  'hex-to-text': { inputLabel: 'Hex', outputLabel: 'Text', inputPlaceholder: 'Enter hex (space-separated bytes)...', outputPlaceholder: 'Decoded text will appear here...' },
}

const processors = {
  'text-to-bin': textToBinary,
  'text-to-hex': textToHex,
  'bin-to-text': binaryToText,
  'hex-to-text': hexToText,
}

export default function BinaryHexTool() {
  const [mode, setMode] = useState('text-to-bin')
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput(processors[mode])
  }, [input, mode, processInput])

  const labels = labelMap[mode]

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={labels.inputPlaceholder}
      outputPlaceholder={labels.outputPlaceholder}
      inputLabel={labels.inputLabel}
      outputLabel={labels.outputLabel}
      error={error}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
