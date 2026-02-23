import { useState, useEffect, useCallback } from 'react'
import { JSONPath } from 'jsonpath-plus'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

export default function JsonPathTool() {
  const [jsonInput, setJsonInput] = useState('')
  const [pathExpression, setPathExpression] = useState('$')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const processQuery = useCallback(() => {
    setError('')

    if (!jsonInput.trim()) {
      setOutput('')
      return
    }

    if (!pathExpression.trim()) {
      setOutput('')
      return
    }

    try {
      const parsed = JSON.parse(jsonInput)

      try {
        const result = JSONPath({ path: pathExpression, json: parsed })
        setOutput(JSON.stringify(result, null, 2))
      } catch (e) {
        setError(`Invalid JSONPath expression: ${e.message || 'Unknown error'}`)
        setOutput('')
      }
    } catch (e) {
      setError(`Invalid JSON: ${e.message || 'Unable to parse'}`)
      setOutput('')
    }
  }, [jsonInput, pathExpression])

  useEffect(() => {
    processQuery()
  }, [processQuery])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">JSON Data</label>
          </div>
          <CodeEditor
            value={jsonInput}
            onChange={setJsonInput}
            language="json"
            placeholder="Paste JSON data here..."
            height="calc(100vh - 300px)"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">Result</label>
            <CopyButton text={output} />
          </div>
          <CodeEditor
            value={output}
            readOnly
            language="json"
            placeholder="Query results will appear here..."
            height="calc(100vh - 300px)"
          />
          {error && (
            <p className="mt-2 text-[13px] text-error">{error}</p>
          )}
        </div>
      </div>
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          JSONPath Expression
        </label>
        <input
          type="text"
          value={pathExpression}
          onChange={(e) => setPathExpression(e.target.value)}
          placeholder="e.g. $.store.book[*].author"
          className="w-full px-3 py-2 rounded-lg bg-elevated border border-border-subtle text-text-primary text-[13px] placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>
    </div>
  )
}
