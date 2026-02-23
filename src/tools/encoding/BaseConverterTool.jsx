import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

const formatOptions = [
  { value: 'base32', label: 'Base32' },
  { value: 'base58', label: 'Base58' },
  { value: 'base85', label: 'Base85' },
]

// --- Base32 (RFC 4648) ---

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(input) {
  const bytes = new TextEncoder().encode(input)
  let bits = ''
  for (let i = 0; i < bytes.length; i++) {
    bits += bytes[i].toString(2).padStart(8, '0')
  }
  // Pad bits to multiple of 5
  while (bits.length % 5 !== 0) {
    bits += '0'
  }
  let result = ''
  for (let i = 0; i < bits.length; i += 5) {
    const index = parseInt(bits.substring(i, i + 5), 2)
    result += BASE32_ALPHABET[index]
  }
  // Add padding to make length a multiple of 8
  while (result.length % 8 !== 0) {
    result += '='
  }
  return result
}

function base32Decode(input) {
  const cleaned = input.replace(/=+$/, '').toUpperCase()
  let bits = ''
  for (let i = 0; i < cleaned.length; i++) {
    const index = BASE32_ALPHABET.indexOf(cleaned[i])
    if (index === -1) {
      throw new Error(`Invalid Base32 character: '${cleaned[i]}' at position ${i}`)
    }
    bits += index.toString(2).padStart(5, '0')
  }
  // Trim trailing bits that don't form a full byte
  const byteCount = Math.floor(bits.length / 8)
  const bytes = new Uint8Array(byteCount)
  for (let i = 0; i < byteCount; i++) {
    bytes[i] = parseInt(bits.substring(i * 8, i * 8 + 8), 2)
  }
  return new TextDecoder().decode(bytes)
}

// --- Base58 (Bitcoin alphabet) ---

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

function base58Encode(input) {
  const bytes = new TextEncoder().encode(input)
  if (bytes.length === 0) return ''

  // Count leading zeros
  let leadingZeros = 0
  for (let i = 0; i < bytes.length && bytes[i] === 0; i++) {
    leadingZeros++
  }

  // Convert byte array to a big integer using an array of digits (base 58)
  let digits = [0]
  for (let i = 0; i < bytes.length; i++) {
    let carry = bytes[i]
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] * 256
      digits[j] = carry % 58
      carry = Math.floor(carry / 58)
    }
    while (carry > 0) {
      digits.push(carry % 58)
      carry = Math.floor(carry / 58)
    }
  }

  // Leading zeros map to '1' in Base58
  let result = BASE58_ALPHABET[0].repeat(leadingZeros)
  // Convert digits (in reverse order) to Base58 characters
  for (let i = digits.length - 1; i >= 0; i--) {
    result += BASE58_ALPHABET[digits[i]]
  }
  return result
}

function base58Decode(input) {
  if (input.length === 0) return ''

  // Count leading '1's (they map to zero bytes)
  let leadingOnes = 0
  for (let i = 0; i < input.length && input[i] === '1'; i++) {
    leadingOnes++
  }

  // Convert Base58 string to a big integer using an array of digits (base 256)
  let bytes = [0]
  for (let i = 0; i < input.length; i++) {
    const charIndex = BASE58_ALPHABET.indexOf(input[i])
    if (charIndex === -1) {
      throw new Error(`Invalid Base58 character: '${input[i]}' at position ${i}`)
    }
    let carry = charIndex
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58
      bytes[j] = carry % 256
      carry = Math.floor(carry / 256)
    }
    while (carry > 0) {
      bytes.push(carry % 256)
      carry = Math.floor(carry / 256)
    }
  }

  // Remove trailing zeros (which are leading zeros in reversed array)
  while (bytes.length > 1 && bytes[bytes.length - 1] === 0) {
    bytes.pop()
  }

  bytes.reverse()

  // Add leading zero bytes
  const result = new Uint8Array(leadingOnes + bytes.length)
  for (let i = leadingOnes; i < result.length; i++) {
    result[i] = bytes[i - leadingOnes]
  }
  return new TextDecoder().decode(result)
}

// --- Base85 (Ascii85 / btoa format) ---

function base85Encode(input) {
  const bytes = new TextEncoder().encode(input)
  if (bytes.length === 0) return ''

  let result = '<~'
  const padding = (4 - (bytes.length % 4)) % 4
  const padded = new Uint8Array(bytes.length + padding)
  padded.set(bytes)

  for (let i = 0; i < padded.length; i += 4) {
    let value =
      (padded[i] << 24) +
      (padded[i + 1] << 16) +
      (padded[i + 2] << 8) +
      padded[i + 3]
    // Convert to unsigned 32-bit
    value = value >>> 0

    if (value === 0 && i + 4 <= bytes.length) {
      result += 'z'
    } else {
      const chars = []
      for (let j = 4; j >= 0; j--) {
        chars[j] = String.fromCharCode((value % 85) + 33)
        value = Math.floor(value / 85)
      }
      // If this is the last block and there was padding, only output the needed chars
      if (i + 4 > bytes.length) {
        const needed = bytes.length - i + 1
        result += chars.slice(0, needed).join('')
      } else {
        result += chars.join('')
      }
    }
  }

  result += '~>'
  return result
}

function base85Decode(input) {
  let str = input.trim()
  // Remove <~ and ~> wrappers if present
  if (str.startsWith('<~')) str = str.substring(2)
  if (str.endsWith('~>')) str = str.substring(0, str.length - 2)

  // Remove whitespace
  str = str.replace(/\s/g, '')

  if (str.length === 0) return ''

  const bytes = []

  let i = 0
  while (i < str.length) {
    if (str[i] === 'z') {
      // 'z' is a shortcut for four zero bytes
      bytes.push(0, 0, 0, 0)
      i++
      continue
    }

    // Read up to 5 characters
    const block = []
    for (let j = 0; j < 5 && i < str.length; j++, i++) {
      const code = str.charCodeAt(i) - 33
      if (code < 0 || code > 84) {
        throw new Error(
          `Invalid Ascii85 character: '${str[i - 1]}' at position ${i - 1}`
        )
      }
      block.push(code)
    }

    // Pad incomplete blocks with 'u' (84)
    const originalLen = block.length
    while (block.length < 5) {
      block.push(84)
    }

    let value = 0
    for (let j = 0; j < 5; j++) {
      value = value * 85 + block[j]
    }

    // value can exceed 32 bits in intermediate math, clamp to uint32
    bytes.push((value >>> 24) & 0xff)
    bytes.push((value >>> 16) & 0xff)
    bytes.push((value >>> 8) & 0xff)
    bytes.push(value & 0xff)

    // If block was short, remove the extra padding bytes
    if (originalLen < 5) {
      const extraBytes = 5 - originalLen
      bytes.splice(bytes.length - extraBytes, extraBytes)
    }
  }

  return new TextDecoder().decode(new Uint8Array(bytes))
}

// --- Processing ---

function process(text, mode, format) {
  if (mode === 'encode') {
    switch (format) {
      case 'base32':
        return base32Encode(text)
      case 'base58':
        return base58Encode(text)
      case 'base85':
        return base85Encode(text)
      default:
        throw new Error(`Unknown format: ${format}`)
    }
  } else {
    switch (format) {
      case 'base32':
        return base32Decode(text)
      case 'base58':
        return base58Decode(text)
      case 'base85':
        return base85Decode(text)
      default:
        throw new Error(`Unknown format: ${format}`)
    }
  }
}

export default function BaseConverterTool() {
  const [mode, setMode] = useState('encode')
  const [format, setFormat] = useState('base32')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => process(text, mode, format))
  }, [input, mode, format, processInput])

  const formatLabel = format === 'base32' ? 'Base32' : format === 'base58' ? 'Base58' : 'Base85'

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={
        mode === 'encode'
          ? 'Enter text to encode...'
          : `Enter ${formatLabel} to decode...`
      }
      outputPlaceholder={
        mode === 'encode'
          ? `${formatLabel} output will appear here...`
          : 'Decoded text will appear here...'
      }
      inputLabel={mode === 'encode' ? 'Text' : formatLabel}
      outputLabel={mode === 'encode' ? formatLabel : 'Text'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'encode' ? 'decode' : 'encode')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
      <ToggleGroup options={formatOptions} value={format} onChange={setFormat} />
    </InputOutput>
  )
}
