import { useState, useEffect } from 'react'
import yaml from 'js-yaml'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'format', label: 'Format' },
  { value: 'validate', label: 'Validate' },
]

const indentOptions = [
  { value: '2', label: '2 Spaces' },
  { value: '4', label: '4 Spaces' },
]

const lineWidthOptions = [
  { value: '80', label: '80 cols' },
  { value: '120', label: '120 cols' },
  { value: '-1', label: 'No wrap' },
]

export default function YamlFormatterTool() {
  const [mode, setMode] = useState('format')
  const [indent, setIndent] = useState('2')
  const [lineWidth, setLineWidth] = useState('80')
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => {
      const parsed = yaml.load(text)

      if (mode === 'validate') {
        return 'Valid YAML'
      }

      // format mode
      return yaml.dump(parsed, {
        indent: parseInt(indent, 10),
        lineWidth: parseInt(lineWidth, 10),
        noRefs: true,
        sortKeys: false,
        quotingType: '"',
        forceQuotes: false,
      })
    })
  }, [input, mode, indent, lineWidth, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder="Paste YAML here..."
      outputPlaceholder={
        mode === 'format'
          ? 'Formatted YAML will appear here...'
          : 'Validation result will appear here...'
      }
      inputLabel="YAML Input"
      outputLabel={mode === 'format' ? 'Formatted' : 'Validation Result'}
      error={error}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
      {mode === 'format' && (
        <>
          <ToggleGroup options={indentOptions} value={indent} onChange={setIndent} />
          <ToggleGroup options={lineWidthOptions} value={lineWidth} onChange={setLineWidth} />
        </>
      )}
    </InputOutput>
  )
}
