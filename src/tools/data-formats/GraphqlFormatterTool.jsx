import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

/**
 * Lightweight GraphQL query formatter.
 * Handles indentation based on braces/parens, proper spacing around colons
 * and arguments, and normalizes whitespace.
 */
function formatGraphql(source) {
  const tokens = tokenize(source)
  return printTokens(tokens)
}

/**
 * Tokenize a GraphQL source string into meaningful tokens.
 */
function tokenize(source) {
  const tokens = []
  let i = 0
  const len = source.length

  while (i < len) {
    const ch = source[i]

    // Skip whitespace, but note its presence
    if (/\s/.test(ch)) {
      i++
      continue
    }

    // Comments: # until end of line
    if (ch === '#') {
      let comment = ''
      while (i < len && source[i] !== '\n') {
        comment += source[i]
        i++
      }
      tokens.push({ type: 'comment', value: comment })
      continue
    }

    // String literals (block strings and regular strings)
    if (ch === '"') {
      if (source[i + 1] === '"' && source[i + 2] === '"') {
        // Block string
        let str = '"""'
        i += 3
        while (i < len) {
          if (source[i] === '"' && source[i + 1] === '"' && source[i + 2] === '"') {
            str += '"""'
            i += 3
            break
          }
          str += source[i]
          i++
        }
        tokens.push({ type: 'string', value: str })
        continue
      }
      // Regular string
      let str = '"'
      i++
      while (i < len && source[i] !== '"') {
        if (source[i] === '\\') {
          str += source[i]
          i++
        }
        if (i < len) {
          str += source[i]
          i++
        }
      }
      if (i < len) {
        str += '"'
        i++
      }
      tokens.push({ type: 'string', value: str })
      continue
    }

    // Punctuation
    if ('{}'.includes(ch)) {
      tokens.push({ type: 'brace', value: ch })
      i++
      continue
    }

    if ('()'.includes(ch)) {
      tokens.push({ type: 'paren', value: ch })
      i++
      continue
    }

    if ('[]'.includes(ch)) {
      tokens.push({ type: 'bracket', value: ch })
      i++
      continue
    }

    if (ch === ':') {
      tokens.push({ type: 'colon', value: ':' })
      i++
      continue
    }

    if (ch === '!') {
      tokens.push({ type: 'bang', value: '!' })
      i++
      continue
    }

    if (ch === '=') {
      tokens.push({ type: 'equals', value: '=' })
      i++
      continue
    }

    if (ch === '@') {
      tokens.push({ type: 'at', value: '@' })
      i++
      continue
    }

    if (ch === '$') {
      tokens.push({ type: 'dollar', value: '$' })
      i++
      continue
    }

    if (ch === ',') {
      tokens.push({ type: 'comma', value: ',' })
      i++
      continue
    }

    // Spread operator
    if (ch === '.' && source[i + 1] === '.' && source[i + 2] === '.') {
      tokens.push({ type: 'spread', value: '...' })
      i += 3
      continue
    }

    // Names / keywords / numbers
    if (/[a-zA-Z_0-9]/.test(ch) || ch === '-') {
      let word = ''
      while (i < len && /[a-zA-Z_0-9.\-]/.test(source[i])) {
        word += source[i]
        i++
      }
      tokens.push({ type: 'name', value: word })
      continue
    }

    // Pipe for union types
    if (ch === '|') {
      tokens.push({ type: 'pipe', value: '|' })
      i++
      continue
    }

    // Anything else, take it as-is
    tokens.push({ type: 'unknown', value: ch })
    i++
  }

  return tokens
}

/**
 * Print tokens back to a formatted string with proper indentation.
 */
function printTokens(tokens) {
  const lines = []
  let currentLine = ''
  let indentLevel = 0
  const indentStr = '  '

  function pushLine() {
    if (currentLine.trim()) {
      lines.push(indentStr.repeat(indentLevel) + currentLine.trim())
    }
    currentLine = ''
  }

  function addToLine(str) {
    if (currentLine) {
      currentLine += str
    } else {
      currentLine = str
    }
  }

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const next = tokens[i + 1]
    const prev = tokens[i - 1]

    switch (token.type) {
      case 'brace':
        if (token.value === '{') {
          // Add space before opening brace, then newline after
          if (currentLine.trim()) {
            currentLine += ' {'
          } else {
            currentLine = '{'
          }
          pushLine()
          indentLevel++
        } else {
          // Closing brace on its own line
          pushLine()
          indentLevel = Math.max(0, indentLevel - 1)
          currentLine = '}'
          pushLine()
        }
        break

      case 'paren':
        if (token.value === '(') {
          currentLine += '('
        } else {
          currentLine += ')'
        }
        break

      case 'bracket':
        currentLine += token.value
        break

      case 'colon':
        currentLine += ': '
        break

      case 'bang':
        currentLine += '!'
        break

      case 'equals':
        currentLine += ' = '
        break

      case 'at':
        // If we already have content, add a space before @
        if (currentLine.trim() && !currentLine.endsWith(' ') && !currentLine.endsWith('(')) {
          currentLine += ' '
        }
        currentLine += '@'
        break

      case 'dollar':
        if (!currentLine.endsWith('(') && currentLine.trim() && !currentLine.endsWith(' ') && !currentLine.endsWith(',')) {
          currentLine += ' '
        }
        currentLine += '$'
        break

      case 'comma':
        currentLine += ','
        // Add space after comma within parens, otherwise could start new line
        if (next && (next.type === 'dollar' || next.type === 'name' || next.type === 'string')) {
          currentLine += ' '
        }
        break

      case 'spread':
        addToLine('...')
        break

      case 'pipe':
        currentLine += ' | '
        break

      case 'name':
        if (currentLine && !currentLine.endsWith(' ') && !currentLine.endsWith('(') && !currentLine.endsWith('@') && !currentLine.endsWith('$') && !currentLine.endsWith('...') && !currentLine.endsWith('[')) {
          // Check if this is right after a closing paren, which could be a directive or field
          if (prev && prev.type === 'paren' && prev.value === ')') {
            // No space needed if next token is colon (argument return type)
          } else {
            currentLine += ' '
          }
        }
        addToLine(token.value)
        // If next is an opening brace or this is a field name before a sub-selection,
        // the brace handler will add the space
        // If next is a name and we are at the top level of a selection set,
        // each field goes on its own line
        if (next && next.type === 'name' && indentLevel > 0) {
          pushLine()
        }
        if (next && next.type === 'spread') {
          pushLine()
        }
        break

      case 'comment':
        pushLine()
        addToLine(token.value)
        pushLine()
        break

      case 'string':
        addToLine(token.value)
        break

      default:
        addToLine(token.value)
        break
    }
  }

  // Push any remaining content
  pushLine()

  return lines.join('\n') + '\n'
}

export default function GraphqlFormatterTool() {
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => {
      return formatGraphql(text)
    })
  }, [input, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder="Paste GraphQL query here..."
      outputPlaceholder="Formatted GraphQL will appear here..."
      inputLabel="GraphQL Input"
      outputLabel="Formatted GraphQL"
      error={error}
    />
  )
}
