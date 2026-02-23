import { useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

const ATTR_MAP = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  crossorigin: 'crossOrigin',
  enctype: 'encType',
  formaction: 'formAction',
  novalidate: 'noValidate',
}

const EVENT_ATTR_MAP = {
  onclick: 'onClick',
  onchange: 'onChange',
  onsubmit: 'onSubmit',
  onfocus: 'onFocus',
  onblur: 'onBlur',
  oninput: 'onInput',
  onkeydown: 'onKeyDown',
  onkeyup: 'onKeyUp',
  onkeypress: 'onKeyPress',
  onmousedown: 'onMouseDown',
  onmouseup: 'onMouseUp',
  onmouseover: 'onMouseOver',
  onmouseout: 'onMouseOut',
  onmouseenter: 'onMouseEnter',
  onmouseleave: 'onMouseLeave',
  ondblclick: 'onDoubleClick',
  oncontextmenu: 'onContextMenu',
  ondrag: 'onDrag',
  ondragstart: 'onDragStart',
  ondragend: 'onDragEnd',
  ondragover: 'onDragOver',
  ondrop: 'onDrop',
  onscroll: 'onScroll',
  onresize: 'onResize',
  onload: 'onLoad',
  onerror: 'onError',
  ontouchstart: 'onTouchStart',
  ontouchmove: 'onTouchMove',
  ontouchend: 'onTouchEnd',
}

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

function cssPropToCamel(prop) {
  // Handle vendor prefixes like -webkit-, -moz-
  const cleaned = prop.trim()
  if (cleaned.startsWith('-')) {
    // -webkit-transform -> WebkitTransform, -moz-transform -> MozTransform
    const withoutLeadingDash = cleaned.slice(1)
    return withoutLeadingDash.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
  }
  return cleaned.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
}

function parseInlineStyle(styleStr) {
  const declarations = styleStr.split(';').filter((s) => s.trim())
  const parts = []

  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':')
    if (colonIdx === -1) continue
    const prop = decl.slice(0, colonIdx).trim()
    const value = decl.slice(colonIdx + 1).trim()
    if (!prop || !value) continue

    const camelProp = cssPropToCamel(prop)

    // Check if value is purely numeric (with optional units like px, em, rem etc.)
    // Pure numbers can stay as numbers, everything else is a string
    const numericMatch = value.match(/^(-?\d+(\.\d+)?)$/)
    if (numericMatch) {
      parts.push(`${camelProp}: ${numericMatch[1]}`)
    } else {
      parts.push(`${camelProp}: '${value.replace(/'/g, "\\'")}'`)
    }
  }

  return `{{${parts.join(', ')}}}`
}

function convertHtmlToJsx(html) {
  let result = html

  // Convert HTML comments to JSX comments
  result = result.replace(/<!--([\s\S]*?)-->/g, (_, content) => {
    return `{/*${content}*/}`
  })

  // Convert style attributes to JSX style objects
  result = result.replace(
    /\bstyle\s*=\s*"([^"]*)"/gi,
    (_, styleContent) => `style=${parseInlineStyle(styleContent)}`
  )
  result = result.replace(
    /\bstyle\s*=\s*'([^']*)'/gi,
    (_, styleContent) => `style=${parseInlineStyle(styleContent)}`
  )

  // Convert HTML attributes to JSX attributes
  for (const [htmlAttr, jsxAttr] of Object.entries(ATTR_MAP)) {
    // Match attribute as a word boundary in tag context
    const regex = new RegExp(`\\b${htmlAttr}(\\s*=)`, 'gi')
    result = result.replace(regex, `${jsxAttr}$1`)
    // Handle boolean attribute (standalone, no value) like: <input readonly>
    const booleanRegex = new RegExp(
      `(<[a-zA-Z][^>]*\\s)${htmlAttr}(\\s|>|\\/>)`,
      'gi'
    )
    result = result.replace(booleanRegex, `$1${jsxAttr}$2`)
  }

  // Convert event handler attributes
  for (const [htmlEvent, jsxEvent] of Object.entries(EVENT_ATTR_MAP)) {
    const regex = new RegExp(`\\b${htmlEvent}(\\s*=)`, 'gi')
    result = result.replace(regex, `${jsxEvent}$1`)
  }

  // Self-close void elements that aren't already self-closed
  for (const tag of VOID_ELEMENTS) {
    // Match <tag ...> that is NOT already self-closing (not ending with />)
    const regex = new RegExp(
      `<(${tag})(\\s[^>]*?)?\\/?>`,
      'gi'
    )
    result = result.replace(regex, (match, tagName, attrs) => {
      // If already self-closing, leave as-is but ensure space before />
      if (match.trimEnd().endsWith('/>')) {
        const trimmed = match.replace(/\s*\/\s*>$/, ' />')
        return trimmed
      }
      const attrStr = attrs ? attrs.replace(/\s+$/, '') : ''
      return `<${tagName}${attrStr} />`
    })
  }

  return result
}

export default function HtmlToJsxTool() {
  const { input, setInput, output, setOutput, error, setError, swap } =
    useToolState()

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    try {
      const result = convertHtmlToJsx(input)
      setOutput(result)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to convert HTML to JSX')
      setOutput('')
    }
  }, [input, setOutput, setError])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="html"
      outputLanguage="javascript"
      inputPlaceholder="Paste your HTML here..."
      outputPlaceholder="JSX will appear here..."
      inputLabel="HTML"
      outputLabel="JSX"
      error={error}
      onSwap={swap}
    />
  )
}
