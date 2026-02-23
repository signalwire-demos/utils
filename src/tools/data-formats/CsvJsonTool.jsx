import { useState, useEffect } from 'react'
import Papa from 'papaparse'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'csv-to-json', label: 'CSV → JSON' },
  { value: 'json-to-csv', label: 'JSON → CSV' },
]

export default function CsvJsonTool() {
  const [mode, setMode] = useState('csv-to-json')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'csv-to-json') {
        const result = Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
        })
        if (result.errors.length > 0) {
          const errorMessages = result.errors
            .map((e) => `Row ${e.row ?? '?'}: ${e.message}`)
            .join('\n')
          throw new Error(errorMessages)
        }
        return JSON.stringify(result.data, null, 2)
      }
      const data = JSON.parse(text)
      if (!Array.isArray(data)) {
        throw new Error('JSON input must be an array of objects')
      }
      return Papa.unparse(data)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={mode === 'csv-to-json' ? undefined : 'json'}
      outputLanguage={mode === 'csv-to-json' ? 'json' : undefined}
      inputPlaceholder={mode === 'csv-to-json' ? 'Paste CSV here...' : 'Paste JSON array here...'}
      outputPlaceholder={mode === 'csv-to-json' ? 'JSON output will appear here...' : 'CSV output will appear here...'}
      inputLabel={mode === 'csv-to-json' ? 'CSV' : 'JSON'}
      outputLabel={mode === 'csv-to-json' ? 'JSON' : 'CSV'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'csv-to-json' ? 'json-to-csv' : 'csv-to-json')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
