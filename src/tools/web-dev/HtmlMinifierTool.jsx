import { useState, useEffect } from 'react'
import { minify } from 'html-minifier-terser'
import InputOutput from '../../components/shared/InputOutput'

export default function HtmlMinifierTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [options, setOptions] = useState({
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: true,
  })

  const toggleOption = (key) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    let cancelled = false

    const doMinify = async () => {
      try {
        const result = await minify(input, {
          collapseWhitespace: options.collapseWhitespace,
          removeComments: options.removeComments,
          minifyCSS: options.minifyCSS,
          minifyJS: options.minifyJS,
        })

        if (cancelled) return

        setOutput(result)
        setError('')
      } catch (err) {
        if (cancelled) return
        setError(err.message || 'Failed to minify HTML')
        setOutput('')
      }
    }

    doMinify()

    return () => {
      cancelled = true
    }
  }, [input, options])

  const handleSwap = () => {
    setInput(output)
  }

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="html"
      outputLanguage="html"
      inputPlaceholder="Paste your HTML here..."
      outputPlaceholder="Minified HTML will appear here..."
      inputLabel="Input HTML"
      outputLabel="Minified"
      error={error}
      onSwap={handleSwap}
    >
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={options.collapseWhitespace}
          onChange={() => toggleOption('collapseWhitespace')}
          className="accent-accent"
        />
        <span className="text-[13px] text-text-secondary">Collapse whitespace</span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={options.removeComments}
          onChange={() => toggleOption('removeComments')}
          className="accent-accent"
        />
        <span className="text-[13px] text-text-secondary">Remove comments</span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={options.minifyCSS}
          onChange={() => toggleOption('minifyCSS')}
          className="accent-accent"
        />
        <span className="text-[13px] text-text-secondary">Minify CSS</span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={options.minifyJS}
          onChange={() => toggleOption('minifyJS')}
          className="accent-accent"
        />
        <span className="text-[13px] text-text-secondary">Minify JS</span>
      </label>
    </InputOutput>
  )
}
