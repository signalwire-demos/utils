import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'escape', label: 'Escape' },
  { value: 'unescape', label: 'Unescape' },
]

const formatOptions = [
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'url', label: 'URL' },
  { value: 'xml', label: 'XML' },
  { value: 'cstyle', label: 'C-style' },
]

const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const htmlEntityReverse = Object.fromEntries(
  Object.entries(htmlEntities).map(([k, v]) => [v, k])
)

const xmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

const xmlEntityReverse = Object.fromEntries(
  Object.entries(xmlEntities).map(([k, v]) => [v, k])
)

const cEscapeMap = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\t': '\\t',
  '\r': '\\r',
  '\0': '\\0',
  '\b': '\\b',
  '\f': '\\f',
}

const cUnescapeMap = Object.fromEntries(
  Object.entries(cEscapeMap).map(([k, v]) => [v, k])
)

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, ch => htmlEntities[ch])
}

function unescapeHtml(str) {
  return str
    .replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&#x27;/g, entity => {
      if (entity === '&#x27;') return "'"
      return htmlEntityReverse[entity] || entity
    })
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
}

function escapeXml(str) {
  return str.replace(/[&<>"']/g, ch => xmlEntities[ch])
}

function unescapeXml(str) {
  return str
    .replace(/&amp;|&lt;|&gt;|&quot;|&apos;/g, entity => xmlEntityReverse[entity] || entity)
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
}

function escapeCStyle(str) {
  return str.replace(/[\\\"\n\t\r\0\b\f]/g, ch => cEscapeMap[ch] || ch)
}

function unescapeCStyle(str) {
  return str.replace(/\\(\\|"|n|t|r|0|b|f)/g, match => cUnescapeMap[match] || match)
}

function process(text, mode, format) {
  if (mode === 'escape') {
    switch (format) {
      case 'json': {
        const escaped = JSON.stringify(text)
        return escaped.slice(1, -1)
      }
      case 'html':
        return escapeHtml(text)
      case 'url':
        return encodeURIComponent(text)
      case 'xml':
        return escapeXml(text)
      case 'cstyle':
        return escapeCStyle(text)
      default:
        return text
    }
  } else {
    switch (format) {
      case 'json':
        return JSON.parse(`"${text}"`)
      case 'html':
        return unescapeHtml(text)
      case 'url':
        return decodeURIComponent(text)
      case 'xml':
        return unescapeXml(text)
      case 'cstyle':
        return unescapeCStyle(text)
      default:
        return text
    }
  }
}

export default function StringEscapeTool() {
  const [mode, setMode] = useState('escape')
  const [format, setFormat] = useState('json')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => process(text, mode, format))
  }, [input, mode, format, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'escape' ? 'Enter text to escape...' : 'Enter escaped text to unescape...'}
      outputPlaceholder={mode === 'escape' ? 'Escaped output will appear here...' : 'Unescaped output will appear here...'}
      inputLabel={mode === 'escape' ? 'Raw Text' : 'Escaped Text'}
      outputLabel={mode === 'escape' ? 'Escaped Text' : 'Raw Text'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'escape' ? 'unescape' : 'escape')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
      <ToggleGroup options={formatOptions} value={format} onChange={setFormat} />
    </InputOutput>
  )
}
