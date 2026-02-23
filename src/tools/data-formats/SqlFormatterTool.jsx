import { useState, useEffect } from 'react'
import { format } from 'sql-formatter'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

const dialects = [
  { value: 'sql', label: 'Standard SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'tsql', label: 'T-SQL' },
  { value: 'plsql', label: 'PL/SQL' },
  { value: 'bigquery', label: 'BigQuery' },
]

const indentOptions = [
  { value: '2', label: '2 spaces' },
  { value: '4', label: '4 spaces' },
]

const selectClass =
  'bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150'

export default function SqlFormatterTool() {
  const [dialect, setDialect] = useState('sql')
  const [indent, setIndent] = useState('2')
  const [uppercase, setUppercase] = useState(true)
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => {
      return format(text, {
        language: dialect,
        tabWidth: Number(indent),
        keywordCase: uppercase ? 'upper' : 'preserve',
      })
    })
  }, [input, dialect, indent, uppercase, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="sql"
      outputLanguage="sql"
      inputPlaceholder="Paste SQL here..."
      outputPlaceholder="Formatted SQL will appear here..."
      inputLabel="SQL Input"
      outputLabel="Formatted SQL"
      error={error}
    >
      <div className="flex items-center gap-2">
        <label className="text-[13px] font-medium text-text-secondary">Dialect</label>
        <select
          value={dialect}
          onChange={(e) => setDialect(e.target.value)}
          className={selectClass}
        >
          {dialects.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-[13px] font-medium text-text-secondary">Indent</label>
        <select
          value={indent}
          onChange={(e) => setIndent(e.target.value)}
          className={selectClass}
        >
          {indentOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-[13px] font-medium text-text-secondary">Uppercase Keywords</label>
        <button
          onClick={() => setUppercase(!uppercase)}
          className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors duration-150 ${
            uppercase ? 'bg-accent' : 'bg-border'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-150 ${
              uppercase ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </InputOutput>
  )
}
