import { useState, useMemo } from 'react'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const BRANCH_TYPES = [
  { value: 'feature', label: 'Feature' },
  { value: 'bugfix', label: 'Bugfix' },
  { value: 'hotfix', label: 'Hotfix' },
  { value: 'release', label: 'Release' },
  { value: 'chore', label: 'Chore' },
]

const SEPARATOR_OPTIONS = [
  { value: '/', label: 'Slash (/)' },
  { value: '-', label: 'Hyphen (-)' },
]

function slugify(text, lowercase) {
  let result = text
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  if (lowercase) {
    result = result.toLowerCase()
  }

  return result
}

export default function GitBranchNameTool() {
  const [branchType, setBranchType] = useState('feature')
  const [ticket, setTicket] = useState('')
  const [description, setDescription] = useState('')
  const [separator, setSeparator] = useState('/')
  const [lowercase, setLowercase] = useState(true)
  const [maxLength, setMaxLength] = useState(80)

  const branchName = useMemo(() => {
    if (!description.trim() && !ticket.trim()) return ''

    const parts = []

    // Type prefix
    parts.push(branchType)

    // Build the rest after separator
    const suffixParts = []

    if (ticket.trim()) {
      const ticketSlug = lowercase ? ticket.trim().toLowerCase() : ticket.trim()
      suffixParts.push(ticketSlug.replace(/\s+/g, '-'))
    }

    if (description.trim()) {
      suffixParts.push(slugify(description.trim(), lowercase))
    }

    const suffix = suffixParts.join('-')
    const fullName = `${parts.join('')}${separator}${suffix}`

    if (maxLength > 0 && fullName.length > maxLength) {
      return fullName.substring(0, maxLength)
    }

    return fullName
  }, [branchType, ticket, description, separator, lowercase, maxLength])

  const gitCommand = branchName ? `git checkout -b ${branchName}` : ''

  return (
    <div className="space-y-6">
      {/* Branch Type */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Branch Type
        </label>
        <ToggleGroup
          options={BRANCH_TYPES}
          value={branchType}
          onChange={setBranchType}
        />
      </div>

      {/* Ticket / Issue Number */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Ticket / Issue Number
          <span className="text-text-tertiary font-normal ml-1">(optional)</span>
        </label>
        <input
          type="text"
          value={ticket}
          onChange={(e) => setTicket(e.target.value)}
          placeholder="e.g. PROJ-123, #456"
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Description
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. add user authentication"
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Options Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Separator */}
        <div>
          <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
            Separator
          </label>
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
          >
            {SEPARATOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Lowercase Toggle */}
        <div>
          <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
            Lowercase
          </label>
          <button
            onClick={() => setLowercase(!lowercase)}
            className={`px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
              lowercase
                ? 'bg-accent text-white border-accent'
                : 'bg-elevated text-text-secondary border-border-subtle hover:border-border'
            }`}
          >
            {lowercase ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        {/* Max Length */}
        <div>
          <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
            Max Length: {maxLength === 0 ? 'None' : maxLength}
          </label>
          <input
            type="range"
            min={0}
            max={120}
            step={5}
            value={maxLength}
            onChange={(e) => setMaxLength(Number(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="flex justify-between text-[11px] text-text-tertiary mt-0.5">
            <span>None</span>
            <span>120</span>
          </div>
        </div>
      </div>

      {/* Branch Name Preview */}
      {branchName ? (
        <div className="space-y-4">
          {/* Branch name result */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
                Branch Name
              </span>
              <CopyButton text={branchName} />
            </div>
            <p className="text-[15px] font-mono text-text-primary break-all">
              {branchName}
            </p>
            <p className="text-[11px] text-text-tertiary mt-1.5">
              {branchName.length} characters
            </p>
          </div>

          {/* Git command */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
                Git Command
              </span>
              <CopyButton text={gitCommand} />
            </div>
            <p className="text-[13px] font-mono text-text-primary break-all">
              <span className="text-text-tertiary">$</span> {gitCommand}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Enter a description to generate a branch name
        </div>
      )}
    </div>
  )
}
