import { useState, useEffect } from 'react'
import { XMLParser, XMLBuilder } from 'fast-xml-parser'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'format', label: 'Format' },
  { value: 'minify', label: 'Minify' },
  { value: 'validate', label: 'Validate' },
]

const indentOptions = [
  { value: '2', label: '2 Spaces' },
  { value: '4', label: '4 Spaces' },
  { value: 'tab', label: 'Tab' },
]

const parserOptions = {
  ignoreAttributes: false,
  preserveOrder: true,
  commentPropName: '#comment',
  cdataPropName: '#cdata',
  trimValues: false,
}

export default function XmlFormatterTool() {
  const [mode, setMode] = useState('format')
  const [indent, setIndent] = useState('2')
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => {
      const parser = new XMLParser({
        ...parserOptions,
        allowBooleanAttributes: true,
      })

      // Parse to validate and get the object representation
      const parsed = parser.parse(text)

      if (mode === 'validate') {
        return 'Valid XML'
      }

      if (mode === 'format') {
        const indentValue = indent === 'tab' ? '\t' : ' '.repeat(parseInt(indent, 10))
        const builder = new XMLBuilder({
          ...parserOptions,
          format: true,
          indentBy: indentValue,
          suppressEmptyNode: false,
        })
        return builder.build(parsed)
      }

      // minify mode
      const builder = new XMLBuilder({
        ...parserOptions,
        format: false,
        suppressEmptyNode: false,
      })
      return builder.build(parsed)
    })
  }, [input, mode, indent, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="xml"
      outputLanguage={mode === 'validate' ? undefined : 'xml'}
      inputPlaceholder="Paste XML here..."
      outputPlaceholder={
        mode === 'format'
          ? 'Formatted XML will appear here...'
          : mode === 'minify'
            ? 'Minified XML will appear here...'
            : 'Validation result will appear here...'
      }
      inputLabel="XML Input"
      outputLabel={
        mode === 'format'
          ? 'Formatted'
          : mode === 'minify'
            ? 'Minified'
            : 'Validation Result'
      }
      error={error}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
      {mode === 'format' && (
        <ToggleGroup options={indentOptions} value={indent} onChange={setIndent} />
      )}
    </InputOutput>
  )
}
