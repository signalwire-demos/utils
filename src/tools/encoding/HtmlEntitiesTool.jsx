import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

const charToEntity = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
  '`': '&#96;',
  '=': '&#x3D;',
}

const entityToChar = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&#x2F;': '/',
  '&#47;': '/',
  '&#96;': '`',
  '&#x3D;': '=',
  '&#61;': '=',
  '&nbsp;': '\u00A0',
  '&copy;': '\u00A9',
  '&reg;': '\u00AE',
  '&trade;': '\u2122',
  '&hellip;': '\u2026',
  '&mdash;': '\u2014',
  '&ndash;': '\u2013',
  '&laquo;': '\u00AB',
  '&raquo;': '\u00BB',
  '&bull;': '\u2022',
  '&middot;': '\u00B7',
}

function encodeHtmlEntities(str) {
  const pattern = new RegExp(`[${Object.keys(charToEntity).map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('')}]`, 'g')
  return str.replace(pattern, (char) => charToEntity[char] || char)
}

function decodeHtmlEntities(str) {
  // First, replace named and known entities
  let result = str
  for (const [entity, char] of Object.entries(entityToChar)) {
    result = result.replaceAll(entity, char)
  }

  // Decode decimal numeric entities: &#123;
  result = result.replace(/&#(\d+);/g, (_, num) => {
    const code = parseInt(num, 10)
    return code > 0 ? String.fromCodePoint(code) : _
  })

  // Decode hex numeric entities: &#x1F4A9;
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
    const code = parseInt(hex, 16)
    return code > 0 ? String.fromCodePoint(code) : _
  })

  return result
}

export default function HtmlEntitiesTool() {
  const [mode, setMode] = useState('encode')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'encode') {
        return encodeHtmlEntities(text)
      }
      return decodeHtmlEntities(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="html"
      outputLanguage="html"
      inputPlaceholder={mode === 'encode' ? 'Enter HTML to encode entities...' : 'Enter text with HTML entities to decode...'}
      outputPlaceholder={mode === 'encode' ? 'Encoded HTML entities will appear here...' : 'Decoded text will appear here...'}
      inputLabel={mode === 'encode' ? 'HTML' : 'Encoded'}
      outputLabel={mode === 'encode' ? 'Encoded' : 'HTML'}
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
