import { useState, useMemo, useCallback } from 'react'
import cronstrue from 'cronstrue'
import { parseExpression } from 'cron-parser'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const FIELD_MODES = [
  { value: 'every', label: 'Every' },
  { value: 'specific', label: 'Specific' },
  { value: 'range', label: 'Range' },
  { value: 'interval', label: 'Interval' },
]

const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const FIELD_CONFIGS = [
  { key: 'minute', label: 'Minute', min: 0, max: 59, names: null },
  { key: 'hour', label: 'Hour', min: 0, max: 23, names: null },
  { key: 'dayOfMonth', label: 'Day of Month', min: 1, max: 31, names: null },
  { key: 'month', label: 'Month', min: 1, max: 12, names: MONTH_NAMES },
  { key: 'dayOfWeek', label: 'Day of Week', min: 0, max: 6, names: WEEKDAY_NAMES },
]

function buildFieldExpression(field) {
  const { mode, specific, rangeFrom, rangeTo, intervalEvery, intervalStart } = field

  switch (mode) {
    case 'every':
      return '*'
    case 'specific':
      if (specific.length === 0) return '*'
      return [...specific].sort((a, b) => a - b).join(',')
    case 'range':
      return `${rangeFrom}-${rangeTo}`
    case 'interval':
      return `${intervalStart}/${intervalEvery}`
    default:
      return '*'
  }
}

function createDefaultField(config) {
  return {
    mode: 'every',
    specific: [],
    rangeFrom: config.min,
    rangeTo: config.max,
    intervalEvery: 1,
    intervalStart: config.min,
  }
}

export default function CronBuilderTool() {
  const [fields, setFields] = useState(() =>
    FIELD_CONFIGS.reduce((acc, config) => {
      acc[config.key] = createDefaultField(config)
      return acc
    }, {})
  )

  const updateField = useCallback((fieldKey, updates) => {
    setFields((prev) => ({
      ...prev,
      [fieldKey]: { ...prev[fieldKey], ...updates },
    }))
  }, [])

  const toggleSpecific = useCallback((fieldKey, value) => {
    setFields((prev) => {
      const field = prev[fieldKey]
      const specific = field.specific.includes(value)
        ? field.specific.filter((v) => v !== value)
        : [...field.specific, value]
      return {
        ...prev,
        [fieldKey]: { ...field, specific },
      }
    })
  }, [])

  const cronExpression = useMemo(() => {
    return FIELD_CONFIGS.map((config) => buildFieldExpression(fields[config.key])).join(' ')
  }, [fields])

  const description = useMemo(() => {
    try {
      return cronstrue.toString(cronExpression, {
        throwExceptionOnParseError: true,
        use24HourTimeFormat: false,
      })
    } catch {
      return ''
    }
  }, [cronExpression])

  const nextExecutions = useMemo(() => {
    try {
      const interval = parseExpression(cronExpression)
      const executions = []
      for (let i = 0; i < 5; i++) {
        executions.push(interval.next().toDate())
      }
      return executions
    } catch {
      return []
    }
  }, [cronExpression])

  const formatDate = (date) => {
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  }

  return (
    <div className="space-y-6">
      {/* Generated cron expression display */}
      <div className="bg-elevated border border-border-subtle rounded-lg p-6 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="text-[32px] font-mono font-bold text-text-primary tracking-wider">
            {cronExpression}
          </span>
          <CopyButton text={cronExpression} />
        </div>
        {description && (
          <p className="text-[14px] text-text-secondary">{description}</p>
        )}
      </div>

      {/* Field builders */}
      <div className="space-y-5">
        {FIELD_CONFIGS.map((config) => {
          const field = fields[config.key]
          const values = []
          for (let i = config.min; i <= config.max; i++) {
            values.push(i)
          }

          return (
            <div
              key={config.key}
              className="bg-elevated border border-border-subtle rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <label className="text-[13px] font-medium text-text-primary">
                  {config.label}
                  <span className="text-text-tertiary ml-2 font-normal">
                    ({config.min}-{config.max})
                  </span>
                </label>
                <span className="text-[13px] font-mono text-accent">
                  {buildFieldExpression(field)}
                </span>
              </div>

              <ToggleGroup
                options={FIELD_MODES}
                value={field.mode}
                onChange={(mode) => updateField(config.key, { mode })}
                className="mb-3"
              />

              {/* Specific values */}
              {field.mode === 'specific' && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {values.map((val) => {
                    const isSelected = field.specific.includes(val)
                    const displayLabel = config.names
                      ? config.names[val] || val
                      : val
                    return (
                      <button
                        key={val}
                        onClick={() => toggleSpecific(config.key, val)}
                        className={`min-w-[36px] px-2 py-1 rounded-md text-[12px] font-medium transition-colors duration-150 border ${
                          isSelected
                            ? 'bg-accent text-white border-accent'
                            : 'bg-surface text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
                        }`}
                      >
                        {displayLabel}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Range */}
              {field.mode === 'range' && (
                <div className="flex items-center gap-3 mt-3">
                  <label className="text-[13px] text-text-secondary">From</label>
                  <input
                    type="number"
                    min={config.min}
                    max={config.max}
                    value={field.rangeFrom}
                    onChange={(e) =>
                      updateField(config.key, {
                        rangeFrom: Math.max(config.min, Math.min(config.max, parseInt(e.target.value) || config.min)),
                      })
                    }
                    className="w-20 bg-surface border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
                  />
                  <label className="text-[13px] text-text-secondary">to</label>
                  <input
                    type="number"
                    min={config.min}
                    max={config.max}
                    value={field.rangeTo}
                    onChange={(e) =>
                      updateField(config.key, {
                        rangeTo: Math.max(config.min, Math.min(config.max, parseInt(e.target.value) || config.max)),
                      })
                    }
                    className="w-20 bg-surface border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
                  />
                </div>
              )}

              {/* Interval */}
              {field.mode === 'interval' && (
                <div className="flex items-center gap-3 mt-3">
                  <label className="text-[13px] text-text-secondary">Every</label>
                  <input
                    type="number"
                    min={1}
                    max={config.max - config.min + 1}
                    value={field.intervalEvery}
                    onChange={(e) =>
                      updateField(config.key, {
                        intervalEvery: Math.max(1, parseInt(e.target.value) || 1),
                      })
                    }
                    className="w-20 bg-surface border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
                  />
                  <label className="text-[13px] text-text-secondary">starting at</label>
                  <input
                    type="number"
                    min={config.min}
                    max={config.max}
                    value={field.intervalStart}
                    onChange={(e) =>
                      updateField(config.key, {
                        intervalStart: Math.max(config.min, Math.min(config.max, parseInt(e.target.value) || config.min)),
                      })
                    }
                    className="w-20 bg-surface border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Next executions */}
      {nextExecutions.length > 0 && (
        <div className="bg-elevated border border-border-subtle rounded-lg p-4">
          <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
            Next 5 Executions
          </span>
          <div className="mt-3 space-y-1.5">
            {nextExecutions.map((date, i) => (
              <div key={i} className="flex items-center gap-3 text-[13px]">
                <span className="text-text-tertiary w-5 text-right font-mono">
                  {i + 1}.
                </span>
                <span className="text-text-primary font-mono">{formatDate(date)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
