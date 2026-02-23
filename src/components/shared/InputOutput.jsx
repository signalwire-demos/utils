import { ArrowRightLeft } from 'lucide-react'
import CodeEditor from './CodeEditor'
import CopyButton from './CopyButton'

export default function InputOutput({
  input,
  onInputChange,
  output,
  inputLanguage,
  outputLanguage,
  inputPlaceholder = 'Paste your input here...',
  outputPlaceholder = 'Output will appear here...',
  inputLabel = 'Input',
  outputLabel = 'Output',
  error,
  onSwap,
  height = 'calc(100vh - 240px)',
  children,
}) {
  return (
    <div className="space-y-4">
      {children && (
        <div className="flex items-center gap-3 flex-wrap">
          {children}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">{inputLabel}</label>
          </div>
          <CodeEditor
            value={input}
            onChange={onInputChange}
            language={inputLanguage}
            placeholder={inputPlaceholder}
            height={height}
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">{outputLabel}</label>
            <div className="flex items-center gap-2">
              {onSwap && (
                <button
                  onClick={onSwap}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[12px] text-text-tertiary hover:text-text-secondary hover:bg-elevated transition-colors duration-150"
                  title="Swap input/output"
                >
                  <ArrowRightLeft size={13} />
                </button>
              )}
              <CopyButton text={output} />
            </div>
          </div>
          <CodeEditor
            value={output}
            readOnly
            language={outputLanguage}
            placeholder={outputPlaceholder}
            height={height}
          />
          {error && (
            <p className="mt-2 text-[13px] text-error">{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
