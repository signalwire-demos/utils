import { useState, useCallback } from 'react'

export default function useToolState(initialInput = '') {
  const [input, setInput] = useState(initialInput)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const processInput = useCallback((processor) => {
    setError('')
    if (!input.trim()) {
      setOutput('')
      return
    }
    try {
      const result = processor(input)
      setOutput(result)
    } catch (e) {
      setError(e.message || 'An error occurred')
      setOutput('')
    }
  }, [input])

  const swap = useCallback(() => {
    setInput(output)
    setOutput(input)
    setError('')
  }, [input, output])

  const clear = useCallback(() => {
    setInput('')
    setOutput('')
    setError('')
  }, [])

  return { input, setInput, output, setOutput, error, setError, processInput, swap, clear }
}
