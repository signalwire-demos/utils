import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

function uuencode(str, filename = 'file') {
  const bytes = new TextEncoder().encode(str)
  const lines = []
  lines.push(`begin 644 ${filename}`)

  for (let i = 0; i < bytes.length; i += 45) {
    const chunk = bytes.slice(i, i + 45)
    const len = chunk.length
    let line = String.fromCharCode(len + 32)

    for (let j = 0; j < chunk.length; j += 3) {
      const b0 = chunk[j] || 0
      const b1 = chunk[j + 1] || 0
      const b2 = chunk[j + 2] || 0

      line += String.fromCharCode(((b0 >> 2) & 0x3F) + 32)
      line += String.fromCharCode((((b0 << 4) | (b1 >> 4)) & 0x3F) + 32)
      line += String.fromCharCode((((b1 << 2) | (b2 >> 6)) & 0x3F) + 32)
      line += String.fromCharCode((b2 & 0x3F) + 32)
    }

    lines.push(line)
  }

  lines.push('`')
  lines.push('end')
  return lines.join('\n')
}

function uudecode(encoded) {
  const lines = encoded.split(/\r?\n/)
  let startIdx = 0

  // Find the begin line (optional — tolerate raw uuencoded data)
  for (let i = 0; i < lines.length; i++) {
    if (/^begin\s+\d{3}\s+/.test(lines[i])) {
      startIdx = i + 1
      break
    }
  }

  const bytes = []

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i]
    if (!line || line === '`' || line === 'end') break

    const len = line.charCodeAt(0) - 32
    if (len <= 0) break

    const chars = []
    for (let j = 1; j < line.length; j++) {
      chars.push((line.charCodeAt(j) - 32) & 0x3F)
    }

    let byteCount = 0
    for (let j = 0; j < chars.length - 3 && byteCount < len; j += 4) {
      const b0 = (chars[j] << 2) | (chars[j + 1] >> 4)
      const b1 = ((chars[j + 1] << 4) | (chars[j + 2] >> 2)) & 0xFF
      const b2 = ((chars[j + 2] << 6) | chars[j + 3]) & 0xFF

      if (byteCount < len) { bytes.push(b0); byteCount++ }
      if (byteCount < len) { bytes.push(b1); byteCount++ }
      if (byteCount < len) { bytes.push(b2); byteCount++ }
    }
  }

  return new TextDecoder().decode(new Uint8Array(bytes))
}

export default function UuencodeTool() {
  const [mode, setMode] = useState('encode')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'encode') {
        return uuencode(text)
      }
      return uudecode(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'encode' ? 'Enter text to UU encode...' : 'Paste UU encoded data to decode...'}
      outputPlaceholder={mode === 'encode' ? 'UU encoded output will appear here...' : 'Decoded text will appear here...'}
      inputLabel={mode === 'encode' ? 'Text' : 'UUencoded'}
      outputLabel={mode === 'encode' ? 'UUencoded' : 'Text'}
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
