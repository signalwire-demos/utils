import { useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

// --- JSON to TypeScript Interface Generator ---

function toPascalCase(str) {
  return str
    .replace(/([^a-zA-Z0-9])+(.)?/g, (_, __, chr) =>
      chr ? chr.toUpperCase() : ''
    )
    .replace(/^[a-z]/, (c) => c.toUpperCase())
}

function inferType(value, propName, interfaces, parentName) {
  if (value === null) return 'null'
  if (typeof value === 'string') return 'string'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'number' : 'number'
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return 'unknown[]'

    // Collect types for all items
    const itemTypes = value.map((item) =>
      inferType(item, propName, interfaces, parentName)
    )

    // Deduplicate
    const uniqueTypes = [...new Set(itemTypes)]

    if (uniqueTypes.length === 1) {
      return `${uniqueTypes[0]}[]`
    }

    // Check if we have a mix of null and one type
    const nonNullTypes = uniqueTypes.filter((t) => t !== 'null')
    if (nonNullTypes.length === 1 && uniqueTypes.includes('null')) {
      return `(${nonNullTypes[0]} | null)[]`
    }

    // Mixed types - create union
    return `(${uniqueTypes.join(' | ')})[]`
  }

  if (typeof value === 'object') {
    // Generate a named interface for this nested object
    const interfaceName = toPascalCase(propName)
    generateInterface(value, interfaceName, interfaces)
    return interfaceName
  }

  return 'unknown'
}

function generateInterface(obj, name, interfaces) {
  // Avoid duplicates (use name as key)
  if (interfaces.has(name)) {
    // Check if it's the exact same shape - if not, append a number
    // For simplicity, if name exists, we don't regenerate
    return
  }

  const fields = []

  for (const [key, value] of Object.entries(obj)) {
    const typeName = inferType(value, key, interfaces, name)

    // Check if the value is nullable
    let fieldType = typeName
    if (value === null) {
      fieldType = 'unknown | null'
    }

    // Use the original key; quote if it contains special characters
    const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`
    fields.push({ key: safeKey, type: fieldType })
  }

  interfaces.set(name, fields)
}

function jsonToTypeScript(jsonStr) {
  const parsed = JSON.parse(jsonStr)
  const interfaces = new Map()

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return 'type Root = unknown[];\n'
    }
    // Use the first element to generate the interface
    const firstItem = parsed[0]
    if (typeof firstItem === 'object' && firstItem !== null && !Array.isArray(firstItem)) {
      generateInterface(firstItem, 'RootItem', interfaces)
      const lines = []
      // Output all interfaces in reverse order (dependencies first)
      const entries = [...interfaces.entries()].reverse()
      for (const [intfName, fields] of entries) {
        lines.push(`interface ${intfName} {`)
        for (const field of fields) {
          lines.push(`  ${field.key}: ${field.type};`)
        }
        lines.push('}')
        lines.push('')
      }
      lines.push('type Root = RootItem[];')
      lines.push('')
      return lines.join('\n')
    } else {
      const itemType = inferType(firstItem, 'item', interfaces, 'Root')
      return `type Root = ${itemType}[];\n`
    }
  }

  if (typeof parsed === 'object' && parsed !== null) {
    generateInterface(parsed, 'Root', interfaces)
    const lines = []
    // Output all interfaces in reverse order so dependencies come first
    const entries = [...interfaces.entries()].reverse()
    for (const [intfName, fields] of entries) {
      lines.push(`interface ${intfName} {`)
      for (const field of fields) {
        lines.push(`  ${field.key}: ${field.type};`)
      }
      lines.push('}')
      lines.push('')
    }
    return lines.join('\n')
  }

  // Primitive at root
  const rootType = inferType(parsed, 'root', interfaces, '')
  return `type Root = ${rootType};\n`
}

export default function JsonToTypescriptTool() {
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => jsonToTypeScript(text))
  }, [input, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="json"
      outputLanguage="javascript"
      inputPlaceholder='Paste JSON here, e.g. {"name": "John", "age": 30}...'
      outputPlaceholder="TypeScript interfaces will appear here..."
      inputLabel="JSON"
      outputLabel="TypeScript"
      error={error}
    />
  )
}
