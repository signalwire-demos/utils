import { useState, useEffect } from 'react'
import TOML from '@iarna/toml'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'toml-to-json', label: 'TOML → JSON' },
  { value: 'json-to-toml', label: 'JSON → TOML' },
]

export default function TomlParserTool() {
  const [mode, setMode] = useState('toml-to-json')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'toml-to-json') {
        const parsed = TOML.parse(text)
        return JSON.stringify(parsed, null, 2)
      }
      const obj = JSON.parse(text)
      if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
        throw new Error('JSON input must be an object (not an array or primitive)')
      }
      return TOML.stringify(obj)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={mode === 'toml-to-json' ? undefined : 'json'}
      outputLanguage="json"
      inputPlaceholder={mode === 'toml-to-json' ? 'Paste TOML here...' : 'Paste JSON here...'}
      outputPlaceholder={mode === 'toml-to-json' ? 'JSON output will appear here...' : 'TOML output will appear here...'}
      inputLabel={mode === 'toml-to-json' ? 'TOML' : 'JSON'}
      outputLabel={mode === 'toml-to-json' ? 'JSON' : 'TOML'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'toml-to-json' ? 'json-to-toml' : 'toml-to-json')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
