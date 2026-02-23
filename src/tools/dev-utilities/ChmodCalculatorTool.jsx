import { useState, useMemo, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const ENTITIES = ['Owner', 'Group', 'Other']
const PERMISSIONS = ['Read', 'Write', 'Execute']
const PERM_CHARS = ['r', 'w', 'x']
const PERM_VALUES = [4, 2, 1]

const PRESETS = [
  { octal: '644', label: 'File default', description: 'Owner read/write, group and others read only' },
  { octal: '755', label: 'Executable', description: 'Owner full, group and others read/execute' },
  { octal: '777', label: 'Full access', description: 'Everyone can read, write, and execute' },
  { octal: '600', label: 'Owner only', description: 'Owner read/write, no access for others' },
  { octal: '400', label: 'Read only', description: 'Owner read only, no access for others' },
  { octal: '700', label: 'Owner full', description: 'Owner full access, no access for others' },
  { octal: '666', label: 'Read/write all', description: 'Everyone can read and write' },
  { octal: '444', label: 'Read all', description: 'Everyone can read only' },
]

function octalToMatrix(octalStr) {
  const matrix = [
    [false, false, false],
    [false, false, false],
    [false, false, false],
  ]
  const digits = octalStr.padStart(3, '0').slice(-3)
  for (let i = 0; i < 3; i++) {
    const val = parseInt(digits[i], 10)
    if (isNaN(val) || val > 7) return matrix
    matrix[i][0] = !!(val & 4) // read
    matrix[i][1] = !!(val & 2) // write
    matrix[i][2] = !!(val & 1) // execute
  }
  return matrix
}

function matrixToOctal(matrix) {
  let result = ''
  for (let i = 0; i < 3; i++) {
    let val = 0
    if (matrix[i][0]) val += 4
    if (matrix[i][1]) val += 2
    if (matrix[i][2]) val += 1
    result += val
  }
  return result
}

function matrixToSymbolic(matrix) {
  let result = '-'
  for (let i = 0; i < 3; i++) {
    result += matrix[i][0] ? 'r' : '-'
    result += matrix[i][1] ? 'w' : '-'
    result += matrix[i][2] ? 'x' : '-'
  }
  return result
}

function buildDescription(matrix) {
  const parts = []
  for (let i = 0; i < 3; i++) {
    const perms = []
    if (matrix[i][0]) perms.push('read')
    if (matrix[i][1]) perms.push('write')
    if (matrix[i][2]) perms.push('execute')

    const entity = ENTITIES[i]
    if (perms.length === 0) {
      parts.push(`${entity}: no permissions`)
    } else if (perms.length === 3) {
      parts.push(`${entity}: full access (read, write, execute)`)
    } else {
      parts.push(`${entity}: ${perms.join(', ')}`)
    }
  }
  return parts
}

export default function ChmodCalculatorTool() {
  const [matrix, setMatrix] = useState(() => octalToMatrix('755'))
  const [octalInput, setOctalInput] = useState('755')

  const octal = useMemo(() => matrixToOctal(matrix), [matrix])
  const symbolic = useMemo(() => matrixToSymbolic(matrix), [matrix])
  const description = useMemo(() => buildDescription(matrix), [matrix])
  const chmodCommand = `chmod ${octal} filename`

  const togglePermission = useCallback((entity, perm) => {
    setMatrix((prev) => {
      const next = prev.map((row) => [...row])
      next[entity][perm] = !next[entity][perm]
      return next
    })
    setOctalInput('')
  }, [])

  const handleOctalChange = useCallback((value) => {
    setOctalInput(value)
    // Only update matrix if valid 3-digit octal
    if (/^[0-7]{3}$/.test(value)) {
      setMatrix(octalToMatrix(value))
    }
  }, [])

  const applyPreset = useCallback((presetOctal) => {
    setOctalInput(presetOctal)
    setMatrix(octalToMatrix(presetOctal))
  }, [])

  return (
    <div className="space-y-6">
      {/* Octal input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Octal Notation
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={octalInput || octal}
            onChange={(e) => handleOctalChange(e.target.value)}
            placeholder="755"
            maxLength={4}
            className="w-28 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[18px] font-mono text-text-primary text-center placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
          <CopyButton text={octal} />
        </div>
      </div>

      {/* Checkbox grid */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-3">
          Permissions
        </label>
        <div className="bg-elevated border border-border-subtle rounded-lg overflow-hidden">
          {/* Header row */}
          <div className="grid grid-cols-4 gap-0 border-b border-border-subtle">
            <div className="px-4 py-2.5" />
            {PERMISSIONS.map((perm, idx) => (
              <div
                key={perm}
                className="px-4 py-2.5 text-center text-[12px] font-medium text-text-tertiary uppercase tracking-wider"
              >
                {perm} ({PERM_CHARS[idx]})
              </div>
            ))}
          </div>

          {/* Entity rows */}
          {ENTITIES.map((entity, entityIdx) => (
            <div
              key={entity}
              className={`grid grid-cols-4 gap-0 ${
                entityIdx < ENTITIES.length - 1 ? 'border-b border-border-subtle' : ''
              }`}
            >
              <div className="px-4 py-3 flex items-center">
                <span className="text-[13px] font-medium text-text-primary">{entity}</span>
                <span className="text-[12px] font-mono text-accent ml-2">
                  {parseInt(matrixToOctal(matrix)[entityIdx], 10)}
                </span>
              </div>
              {PERMISSIONS.map((perm, permIdx) => (
                <div key={perm} className="px-4 py-3 flex items-center justify-center">
                  <button
                    onClick={() => togglePermission(entityIdx, permIdx)}
                    className={`w-8 h-8 rounded-md text-[13px] font-mono font-medium transition-colors duration-150 border ${
                      matrix[entityIdx][permIdx]
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface text-text-tertiary border-border-subtle hover:border-border hover:text-text-secondary'
                    }`}
                  >
                    {matrix[entityIdx][permIdx] ? PERM_CHARS[permIdx] : '-'}
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Symbolic notation */}
        <div className="bg-elevated border border-border-subtle rounded-lg p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
              Symbolic Notation
            </span>
            <CopyButton text={symbolic} />
          </div>
          <p className="text-[18px] font-mono text-text-primary">{symbolic}</p>
        </div>

        {/* chmod command */}
        <div className="bg-elevated border border-border-subtle rounded-lg p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
              Command
            </span>
            <CopyButton text={chmodCommand} />
          </div>
          <p className="text-[18px] font-mono text-text-primary">{chmodCommand}</p>
        </div>
      </div>

      {/* Description */}
      <div className="bg-elevated border border-border-subtle rounded-lg p-4">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          Description
        </span>
        <div className="mt-2 space-y-1.5">
          {description.map((line, idx) => (
            <div key={idx} className="flex items-center gap-2 text-[13px]">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  matrix[idx][0] || matrix[idx][1] || matrix[idx][2]
                    ? 'bg-accent'
                    : 'bg-border'
                }`}
              />
              <span className="text-text-primary">{line}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Presets */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Common Presets
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.octal}
              onClick={() => applyPreset(preset.octal)}
              className={`text-left px-4 py-3 rounded-lg transition-colors duration-150 border ${
                octal === preset.octal
                  ? 'bg-accent/10 border-accent/30'
                  : 'bg-elevated border-border-subtle hover:border-border'
              }`}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <span
                  className={`text-[14px] font-mono font-medium ${
                    octal === preset.octal ? 'text-accent' : 'text-text-primary'
                  }`}
                >
                  {preset.octal}
                </span>
                <span
                  className={`text-[13px] font-medium ${
                    octal === preset.octal ? 'text-accent' : 'text-text-secondary'
                  }`}
                >
                  {preset.label}
                </span>
              </div>
              <span className="text-[12px] text-text-tertiary">{preset.description}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
