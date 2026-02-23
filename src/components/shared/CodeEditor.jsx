import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { xml } from '@codemirror/lang-xml'
import { javascript } from '@codemirror/lang-javascript'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { sql } from '@codemirror/lang-sql'
import { markdown } from '@codemirror/lang-markdown'
import { decoderTheme, decoderHighlighting } from '../../styles/codemirror-theme'

const languageMap = {
  json: () => json(),
  xml: () => xml(),
  javascript: () => javascript(),
  js: () => javascript(),
  css: () => css(),
  html: () => html(),
  sql: () => sql(),
  markdown: () => markdown(),
  md: () => markdown(),
}

export default function CodeEditor({
  value = '',
  onChange,
  language,
  readOnly = false,
  placeholder = '',
  height = '300px',
  minHeight,
  maxHeight,
  className = '',
}) {
  const extensions = [decoderHighlighting]
  if (language && languageMap[language]) {
    extensions.push(languageMap[language]())
  }

  return (
    <div className={`rounded-lg overflow-hidden border border-border-subtle ${className}`}>
      <CodeMirror
        value={value}
        onChange={onChange}
        theme={decoderTheme}
        extensions={extensions}
        readOnly={readOnly}
        placeholder={placeholder}
        height={height}
        minHeight={minHeight}
        maxHeight={maxHeight}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
        }}
      />
    </div>
  )
}
