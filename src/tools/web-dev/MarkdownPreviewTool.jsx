import { useState, useMemo, useCallback } from 'react'
import { marked } from 'marked'
import { Download } from 'lucide-react'
import CodeEditor from '../../components/shared/CodeEditor'

const defaultMarkdown = `# Markdown Preview

Type your markdown here to see a **live preview**.

## Features

- **Bold**, *italic*, ~~strikethrough~~
- [Links](https://example.com)
- Lists, blockquotes, and more

### Code Block

\`\`\`javascript
function hello() {
  console.log("Hello, world!");
}
\`\`\`

> This is a blockquote.

| Column 1 | Column 2 |
|-----------|----------|
| Cell 1    | Cell 2   |
`

export default function MarkdownPreviewTool() {
  const [input, setInput] = useState(defaultMarkdown)

  const cssStyles = `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 2rem; }
    h1 { font-size: 1.875rem; font-weight: 700; margin-top: 0; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid #e5e5e5; }
    h2 { font-size: 1.5rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.75rem; padding-bottom: 0.375rem; border-bottom: 1px solid #e5e5e5; }
    h3 { font-size: 1.25rem; font-weight: 600; margin-top: 1.25rem; margin-bottom: 0.5rem; }
    p { margin-bottom: 0.75rem; }
    a { color: #5B5BD6; }
    code { background: #f4f4f5; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.875em; }
    pre { background: #f4f4f5; border: 1px solid #e5e5e5; border-radius: 8px; padding: 1rem; overflow-x: auto; margin-bottom: 0.75rem; }
    pre code { background: transparent; padding: 0; }
    blockquote { border-left: 3px solid #5B5BD6; padding-left: 1rem; margin-left: 0; color: #6b7280; font-style: italic; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 0.75rem; }
    th, td { border: 1px solid #e5e5e5; padding: 0.5rem 0.75rem; text-align: left; }
    th { background: #f4f4f5; font-weight: 600; }
    ul { list-style-type: disc; padding-left: 1.5rem; }
    ol { list-style-type: decimal; padding-left: 1.5rem; }
    hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.5rem 0; }
    img { max-width: 100%; }
  `

  const htmlOutput = useMemo(() => {
    if (!input.trim()) return ''
    try {
      const raw = marked(input, { breaks: true, gfm: true })
      // Strip script/style/iframe tags to prevent XSS in the preview
      return raw
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<iframe\b[^>]*>.*?<\/iframe>/gi, '')
        .replace(/\bon\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '')
    } catch {
      return '<p style="color: #E5484D;">Failed to parse markdown</p>'
    }
  }, [input])

  const buildFullHtml = useCallback((html) => {
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Markdown Export</title>\n<style>${cssStyles}</style>\n</head>\n<body>\n${html}\n</body>\n</html>`
  }, [cssStyles])

  const downloadHtml = useCallback(() => {
    if (!htmlOutput) return
    const fullHtml = buildFullHtml(htmlOutput)
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'markdown-export.html'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [htmlOutput, buildFullHtml])

  const downloadPdf = useCallback(() => {
    if (!htmlOutput) return
    const fullHtml = buildFullHtml(htmlOutput)
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    printWindow.document.write(fullHtml)
    printWindow.document.close()
    printWindow.addEventListener('load', () => {
      printWindow.print()
    })
  }, [htmlOutput, buildFullHtml])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Editor panel */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[13px] font-medium text-text-secondary">Markdown</label>
        </div>
        <CodeEditor
          value={input}
          onChange={setInput}
          language="markdown"
          placeholder="Type your markdown here..."
          height="calc(100vh - 200px)"
        />
      </div>

      {/* Preview panel */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[13px] font-medium text-text-secondary">Preview</label>
          <div className="flex items-center gap-1">
            <button
              onClick={downloadHtml}
              disabled={!htmlOutput}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium text-text-secondary hover:text-text-primary hover:bg-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
            >
              <Download size={12} />
              HTML
            </button>
            <button
              onClick={downloadPdf}
              disabled={!htmlOutput}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium text-text-secondary hover:text-text-primary hover:bg-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
            >
              <Download size={12} />
              PDF
            </button>
          </div>
        </div>
        <div
          className="markdown-preview rounded-lg border border-border-subtle bg-elevated p-6 overflow-auto"
          style={{ height: 'calc(100vh - 200px)' }}
          dangerouslySetInnerHTML={{ __html: htmlOutput }}
        />
        <style>{`
          .markdown-preview {
            color: #EDEDEF;
            font-size: 14px;
            line-height: 1.7;
          }
          .markdown-preview h1 {
            font-size: 1.875rem;
            font-weight: 700;
            margin-top: 0;
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid #2A2A2E;
            color: #EDEDEF;
          }
          .markdown-preview h2 {
            font-size: 1.5rem;
            font-weight: 600;
            margin-top: 1.5rem;
            margin-bottom: 0.75rem;
            padding-bottom: 0.375rem;
            border-bottom: 1px solid #2A2A2E;
            color: #EDEDEF;
          }
          .markdown-preview h3 {
            font-size: 1.25rem;
            font-weight: 600;
            margin-top: 1.25rem;
            margin-bottom: 0.5rem;
            color: #EDEDEF;
          }
          .markdown-preview h4 {
            font-size: 1.1rem;
            font-weight: 600;
            margin-top: 1rem;
            margin-bottom: 0.5rem;
            color: #EDEDEF;
          }
          .markdown-preview p {
            margin-bottom: 0.75rem;
          }
          .markdown-preview a {
            color: #5B5BD6;
            text-decoration: underline;
            text-underline-offset: 2px;
          }
          .markdown-preview a:hover {
            color: #7B7BF0;
          }
          .markdown-preview strong {
            font-weight: 600;
            color: #EDEDEF;
          }
          .markdown-preview em {
            font-style: italic;
          }
          .markdown-preview del {
            text-decoration: line-through;
            color: #8B8B8D;
          }
          .markdown-preview ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin-bottom: 0.75rem;
          }
          .markdown-preview ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin-bottom: 0.75rem;
          }
          .markdown-preview li {
            margin-bottom: 0.25rem;
          }
          .markdown-preview li > ul,
          .markdown-preview li > ol {
            margin-top: 0.25rem;
            margin-bottom: 0;
          }
          .markdown-preview blockquote {
            border-left: 3px solid #5B5BD6;
            padding-left: 1rem;
            margin-left: 0;
            margin-bottom: 0.75rem;
            color: #8B8B8D;
            font-style: italic;
          }
          .markdown-preview code {
            background-color: #1F1F23;
            color: #EDEDEF;
            padding: 0.15rem 0.4rem;
            border-radius: 4px;
            font-size: 0.875em;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }
          .markdown-preview pre {
            background-color: #111113;
            border: 1px solid #2A2A2E;
            border-radius: 8px;
            padding: 1rem;
            overflow-x: auto;
            margin-bottom: 0.75rem;
          }
          .markdown-preview pre code {
            background-color: transparent;
            padding: 0;
            border-radius: 0;
            font-size: 13px;
            line-height: 1.5;
          }
          .markdown-preview hr {
            border: none;
            border-top: 1px solid #2A2A2E;
            margin: 1.5rem 0;
          }
          .markdown-preview table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 0.75rem;
          }
          .markdown-preview th {
            border: 1px solid #2A2A2E;
            padding: 0.5rem 0.75rem;
            text-align: left;
            font-weight: 600;
            background-color: #1A1A1E;
            color: #EDEDEF;
          }
          .markdown-preview td {
            border: 1px solid #2A2A2E;
            padding: 0.5rem 0.75rem;
            color: #EDEDEF;
          }
          .markdown-preview img {
            max-width: 100%;
            border-radius: 8px;
          }
        `}</style>
      </div>
    </div>
  )
}
