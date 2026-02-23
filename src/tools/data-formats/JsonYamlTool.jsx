import { useState, useEffect } from 'react'
import yaml from 'js-yaml'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'json-to-yaml', label: 'JSON → YAML' },
  { value: 'yaml-to-json', label: 'YAML → JSON' },
]

export default function JsonYamlTool() {
  const [mode, setMode] = useState('json-to-yaml')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'json-to-yaml') {
        const parsed = JSON.parse(text)
        return yaml.dump(parsed, {
          indent: 2,
          lineWidth: -1,
          noRefs: true,
          sortKeys: false,
        })
      }

      // yaml-to-json
      const parsed = yaml.load(text)
      return JSON.stringify(parsed, null, 2)
    })
  }, [input, mode, processInput])

  const isJsonToYaml = mode === 'json-to-yaml'

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage={isJsonToYaml ? 'json' : undefined}
      outputLanguage={isJsonToYaml ? undefined : 'json'}
      inputPlaceholder={
        isJsonToYaml
          ? 'Paste JSON here...'
          : 'Paste YAML here...'
      }
      outputPlaceholder={
        isJsonToYaml
          ? 'YAML output will appear here...'
          : 'JSON output will appear here...'
      }
      inputLabel={isJsonToYaml ? 'JSON' : 'YAML'}
      outputLabel={isJsonToYaml ? 'YAML' : 'JSON'}
      error={error}
      onSwap={() => {
        swap()
        setMode(isJsonToYaml ? 'yaml-to-json' : 'json-to-yaml')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
