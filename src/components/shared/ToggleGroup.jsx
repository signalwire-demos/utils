export default function ToggleGroup({ options, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex bg-elevated rounded-lg border border-border-subtle p-0.5 ${className}`}>
      {options.map(option => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors duration-150 ${
            value === option.value
              ? 'bg-accent text-white'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
