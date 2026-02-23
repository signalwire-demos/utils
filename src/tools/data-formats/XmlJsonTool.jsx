import { useState, useEffect } from 'react'
import { XMLParser, XMLBuilder } from 'fast-xml-parser'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'xml-to-json', label: 'XML → JSON' },
  { value: 'json-to-xml', label: 'JSON → XML' },
]

const parserOptions = {
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  allowBooleanAttributes: true,
  parseTagValue: true,
  trimValues: true,
}

const builderOptions = {
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  format: true,
  indentBy: '  ',
  suppressEmptyNode: false,
}

export default function XmlJsonTool() {
  const [mode, setMode] = useState('xml-to-json')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'xml-to-json') {
        const parser = new XMLParser(parserOptions)
        const parsed = parser.parse(text)
        return JSON.stringify(parsed, null, 2)
      }
      const obj = JSON.parse(text)
      const builder = new XMLBuilder(builderOptions)
      return builder.build(obj)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={mode === 'xml-to-json' ? 'xml' : 'json'}
      outputLanguage={mode === 'xml-to-json' ? 'json' : 'xml'}
      inputPlaceholder={mode === 'xml-to-json' ? 'Paste XML here...' : 'Paste JSON here...'}
      outputPlaceholder={mode === 'xml-to-json' ? 'JSON output will appear here...' : 'XML output will appear here...'}
      inputLabel={mode === 'xml-to-json' ? 'XML' : 'JSON'}
      outputLabel={mode === 'xml-to-json' ? 'JSON' : 'XML'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'xml-to-json' ? 'json-to-xml' : 'xml-to-json')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
