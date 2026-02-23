import { useState, useEffect } from 'react'
import cronstrue from 'cronstrue'
import { parseExpression } from 'cron-parser'
import CopyButton from '../../components/shared/CopyButton'

const PRESETS = [
  { label: 'Every Minute', value: '* * * * *' },
  { label: 'Every 5 Minutes', value: '*/5 * * * *' },
  { label: 'Every 15 Minutes', value: '*/15 * * * *' },
  { label: 'Hourly', value: '0 * * * *' },
  { label: 'Daily (midnight)', value: '0 0 * * *' },
  { label: 'Daily (9 AM)', value: '0 9 * * *' },
  { label: 'Weekly (Mon)', value: '0 0 * * 1' },
  { label: 'Monthly', value: '0 0 1 * *' },
  { label: 'Yearly', value: '0 0 1 1 *' },
]

const FIELD_DOCS = [
  { name: 'Minute', range: '0-59' },
  { name: 'Hour', range: '0-23' },
  { name: 'Day of Month', range: '1-31' },
  { name: 'Month', range: '1-12' },
  { name: 'Day of Week', range: '0-7' },
]

export default function CronParserTool() {
  const [input, setInput] = useState('')
  const [description, setDescription] = useState('')
  const [nextExecutions, setNextExecutions] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!input.trim()) {
      setDescription('')
      setNextExecutions([])
      setError('')
      return
    }

    try {
      const humanReadable = cronstrue.toString(input.trim(), {
        throwExceptionOnParseError: true,
        use24HourTimeFormat: false,
      })
      setDescription(humanReadable)
    } catch {
      setDescription('')
    }

    try {
      const interval = parseExpression(input.trim())
      const executions = []
      for (let i = 0; i < 10; i++) {
        const next = interval.next()
        executions.push(next.toDate())
      }
      setNextExecutions(executions)
      setError('')
    } catch (e) {
      setNextExecutions([])
      setError(e.message || 'Invalid cron expression')
      setDescription('')
    }
  }, [input])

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

  const fields = input.trim().split(/\s+/)

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Cron Expression
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="* * * * *"
            className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
          <CopyButton text={input} />
        </div>
      </div>

      {/* Field reference */}
      <div className="flex items-center gap-1 justify-center">
        {FIELD_DOCS.map((field, i) => (
          <div key={field.name} className="flex items-center gap-1">
            <div className="text-center">
              <div
                className={`px-2 py-0.5 rounded text-[13px] font-mono ${
                  fields.length === 5 && fields[i]
                    ? 'bg-accent/15 text-accent'
                    : 'bg-elevated text-text-tertiary'
                }`}
              >
                {fields.length === 5 && fields[i] ? fields[i] : '*'}
              </div>
              <div className="text-[10px] text-text-tertiary mt-0.5">{field.name}</div>
              <div className="text-[10px] text-text-tertiary">({field.range})</div>
            </div>
            {i < FIELD_DOCS.length - 1 && (
              <span className="text-text-tertiary text-[13px] mb-5">&nbsp;</span>
            )}
          </div>
        ))}
      </div>

      {/* Preset buttons */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Presets
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => setInput(preset.value)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors duration-150 border ${
                input.trim() === preset.value
                  ? 'bg-accent text-white border-accent'
                  : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
          <p className="text-[13px] text-error">{error}</p>
        </div>
      )}

      {/* Human-readable description */}
      {description && (
        <div className="bg-elevated border border-border-subtle rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
              Description
            </span>
            <CopyButton text={description} />
          </div>
          <p className="text-[15px] text-text-primary">{description}</p>
        </div>
      )}

      {/* Next executions */}
      {nextExecutions.length > 0 && (
        <div className="bg-elevated border border-border-subtle rounded-lg p-4">
          <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
            Next 10 Executions
          </span>
          <div className="mt-3 space-y-1.5">
            {nextExecutions.map((date, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-[13px]"
              >
                <span className="text-text-tertiary w-5 text-right font-mono">
                  {i + 1}.
                </span>
                <span className="text-text-primary font-mono">
                  {formatDate(date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!input.trim() && !error && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Enter a cron expression or select a preset to see the schedule
        </div>
      )}
    </div>
  )
}
