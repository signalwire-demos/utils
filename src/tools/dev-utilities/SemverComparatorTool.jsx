import { useState, useMemo } from 'react'
import semver from 'semver'
import CopyButton from '../../components/shared/CopyButton'

function VersionCard({ label, version }) {
  const parsed = semver.parse(version)

  if (!version.trim()) {
    return (
      <div className="bg-elevated border border-border-subtle rounded-lg p-4">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          {label}
        </span>
        <p className="text-[13px] text-text-tertiary mt-2">Enter a version</p>
      </div>
    )
  }

  if (!parsed) {
    return (
      <div className="bg-elevated border border-error/30 rounded-lg p-4">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          {label}
        </span>
        <p className="text-[13px] text-error mt-2">Invalid version: {version}</p>
      </div>
    )
  }

  return (
    <div className="bg-elevated border border-border-subtle rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          {label}
        </span>
        <CopyButton text={parsed.version} />
      </div>
      <p className="text-[17px] font-mono text-text-primary mb-3">{parsed.version}</p>
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center bg-surface rounded-md px-2 py-1.5 border border-border-subtle">
          <div className="text-[10px] text-text-tertiary uppercase">Major</div>
          <div className="text-[15px] font-mono text-text-primary">{parsed.major}</div>
        </div>
        <div className="text-center bg-surface rounded-md px-2 py-1.5 border border-border-subtle">
          <div className="text-[10px] text-text-tertiary uppercase">Minor</div>
          <div className="text-[15px] font-mono text-text-primary">{parsed.minor}</div>
        </div>
        <div className="text-center bg-surface rounded-md px-2 py-1.5 border border-border-subtle">
          <div className="text-[10px] text-text-tertiary uppercase">Patch</div>
          <div className="text-[15px] font-mono text-text-primary">{parsed.patch}</div>
        </div>
      </div>
      {parsed.prerelease.length > 0 && (
        <div className="mt-2 text-[12px] text-text-secondary font-mono">
          Prerelease: {parsed.prerelease.join('.')}
        </div>
      )}
      {parsed.build.length > 0 && (
        <div className="mt-1 text-[12px] text-text-secondary font-mono">
          Build: {parsed.build.join('.')}
        </div>
      )}
    </div>
  )
}

export default function SemverComparatorTool() {
  const [version1, setVersion1] = useState('')
  const [version2, setVersion2] = useState('')
  const [rangeVersion, setRangeVersion] = useState('')
  const [rangeInput, setRangeInput] = useState('')

  const comparison = useMemo(() => {
    const v1 = version1.trim()
    const v2 = version2.trim()

    if (!v1 || !v2) return null

    const valid1 = semver.valid(v1)
    const valid2 = semver.valid(v2)

    if (!valid1 || !valid2) return null

    const cmp = semver.compare(valid1, valid2)
    const diff = semver.diff(valid1, valid2)

    let symbol, text, color
    if (cmp > 0) {
      symbol = '>'
      text = `${valid1} is greater than ${valid2}`
      color = 'text-accent'
    } else if (cmp < 0) {
      symbol = '<'
      text = `${valid1} is less than ${valid2}`
      color = 'text-error'
    } else {
      symbol = '='
      text = `${valid1} is equal to ${valid2}`
      color = 'text-success'
    }

    return { symbol, text, color, diff }
  }, [version1, version2])

  const rangeResult = useMemo(() => {
    const ver = rangeVersion.trim()
    const rng = rangeInput.trim()

    if (!ver || !rng) return null

    const validVer = semver.valid(ver)
    if (!validVer) return { error: `Invalid version: ${ver}` }

    const validRange = semver.validRange(rng)
    if (!validRange) return { error: `Invalid range: ${rng}` }

    const satisfies = semver.satisfies(validVer, rng)
    return {
      satisfies,
      version: validVer,
      range: rng,
      resolvedRange: validRange,
    }
  }, [rangeVersion, rangeInput])

  return (
    <div className="space-y-8">
      {/* Version Comparison Section */}
      <div>
        <h3 className="text-[14px] font-semibold text-text-primary mb-4">
          Version Comparison
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
              Version A
            </label>
            <input
              type="text"
              value={version1}
              onChange={(e) => setVersion1(e.target.value)}
              placeholder="e.g. 1.2.3"
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
              Version B
            </label>
            <input
              type="text"
              value={version2}
              onChange={(e) => setVersion2(e.target.value)}
              placeholder="e.g. 2.0.0"
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        </div>

        {/* Parsed version cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <VersionCard label="Version A" version={version1} />
          <VersionCard label="Version B" version={version2} />
        </div>

        {/* Comparison Result */}
        {comparison && (
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-center gap-4 mb-3">
              <span className="text-[20px] font-mono text-text-primary">
                {semver.valid(version1.trim())}
              </span>
              <span className={`text-[28px] font-bold ${comparison.color}`}>
                {comparison.symbol}
              </span>
              <span className="text-[20px] font-mono text-text-primary">
                {semver.valid(version2.trim())}
              </span>
            </div>
            <p className="text-center text-[13px] text-text-secondary">
              {comparison.text}
            </p>
            {comparison.diff && (
              <p className="text-center text-[13px] text-text-tertiary mt-1">
                Difference type:{' '}
                <span className="text-accent font-medium">{comparison.diff}</span>
              </p>
            )}
          </div>
        )}

        {!comparison && version1.trim() && version2.trim() && (
          <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
            <p className="text-[13px] text-error text-center">
              One or both versions are invalid. Use semantic versioning format (e.g. 1.2.3).
            </p>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-border-subtle" />

      {/* Range Satisfaction Section */}
      <div>
        <h3 className="text-[14px] font-semibold text-text-primary mb-4">
          Range Satisfaction Check
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
              Version
            </label>
            <input
              type="text"
              value={rangeVersion}
              onChange={(e) => setRangeVersion(e.target.value)}
              placeholder="e.g. 1.2.3"
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
              Range
            </label>
            <input
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="e.g. ^1.2.0, ~1.2.0, >=1.0.0"
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        </div>

        {/* Quick range presets */}
        <div className="flex flex-wrap gap-2 mb-4">
          {['^1.0.0', '~1.2.0', '>=1.0.0 <2.0.0', '1.x', '*', '>=2.0.0'].map((preset) => (
            <button
              key={preset}
              onClick={() => setRangeInput(preset)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium font-mono transition-colors duration-150 border ${
                rangeInput.trim() === preset
                  ? 'bg-accent text-white border-accent'
                  : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Range Result */}
        {rangeResult && !rangeResult.error && (
          <div
            className={`rounded-lg p-4 border ${
              rangeResult.satisfies
                ? 'bg-success/10 border-success/30'
                : 'bg-error/10 border-error/30'
            }`}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <span
                className={`text-[20px] font-bold ${
                  rangeResult.satisfies ? 'text-success' : 'text-error'
                }`}
              >
                {rangeResult.satisfies ? 'Satisfies' : 'Does Not Satisfy'}
              </span>
            </div>
            <p className="text-center text-[13px] text-text-secondary">
              <span className="font-mono">{rangeResult.version}</span>
              {rangeResult.satisfies ? ' matches ' : ' does not match '}
              range <span className="font-mono">{rangeResult.range}</span>
            </p>
            {rangeResult.resolvedRange !== rangeResult.range && (
              <p className="text-center text-[12px] text-text-tertiary mt-1">
                Resolved range: <span className="font-mono">{rangeResult.resolvedRange}</span>
              </p>
            )}
          </div>
        )}

        {rangeResult && rangeResult.error && (
          <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
            <p className="text-[13px] text-error text-center">{rangeResult.error}</p>
          </div>
        )}

        {!rangeVersion.trim() && !rangeInput.trim() && (
          <div className="text-center py-8 text-text-tertiary text-[13px]">
            Enter a version and range to check compatibility
          </div>
        )}
      </div>
    </div>
  )
}
