import { useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

function rot13(str) {
  return str.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base)
  })
}

export default function Rot13Tool() {
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput(rot13)
  }, [input, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder="Enter text to apply ROT13..."
      outputPlaceholder="ROT13 output will appear here..."
      inputLabel="Text"
      outputLabel="ROT13"
      error={error}
    />
  )
}
