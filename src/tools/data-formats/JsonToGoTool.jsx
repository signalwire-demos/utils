import { useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

// --- JSON to Go Struct Generator ---

function toPascalCase(str) {
  // Handle common acronyms
  const acronyms = new Set([
    'id', 'url', 'api', 'http', 'https', 'json', 'xml', 'html', 'css',
    'sql', 'ip', 'tcp', 'udp', 'dns', 'ssh', 'ssl', 'tls', 'cpu', 'gpu',
    'ram', 'os', 'ui', 'ux', 'io',
  ])

  return str
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word) => {
      if (acronyms.has(word.toLowerCase())) {
        return word.toUpperCase()
      }
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join('')
}

function _toSnakeCase(str) {
  return str
    .replace(/([A-Z])/g, '_$1')
    .replace(/^_/, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .toLowerCase()
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
}

function inferGoType(value, propName, structs, parentName) {
  if (value === null) return 'interface{}'
  if (typeof value === 'string') return 'string'
  if (typeof value === 'boolean') return 'bool'
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'int' : 'float64'
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]interface{}'

    // Check if all items have the same type
    const firstType = inferGoType(value[0], propName, structs, parentName)

    // Check if all items produce the same type
    let allSame = true
    for (let i = 1; i < value.length; i++) {
      const itemType = inferGoType(value[i], propName, structs, parentName)
      if (itemType !== firstType) {
        allSame = false
        break
      }
    }

    if (allSame) {
      return `[]${firstType}`
    }
    return '[]interface{}'
  }

  if (typeof value === 'object') {
    const structName = toPascalCase(propName)
    generateStruct(value, structName, structs)
    return structName
  }

  return 'interface{}'
}

function generateStruct(obj, name, structs) {
  // Avoid duplicates
  if (structs.has(name)) return

  const fields = []

  for (const [key, value] of Object.entries(obj)) {
    const goType = inferGoType(value, key, structs, name)
    const fieldName = toPascalCase(key)

    // Determine the json tag. Use the original key for the tag.
    const jsonTag = key

    fields.push({
      name: fieldName,
      type: goType,
      jsonTag,
    })
  }

  structs.set(name, fields)
}

function formatStructs(structs) {
  const lines = []
  const entries = [...structs.entries()].reverse()

  for (const [structName, fields] of entries) {
    // Calculate padding for alignment
    let maxNameLen = 0
    let maxTypeLen = 0
    for (const field of fields) {
      if (field.name.length > maxNameLen) maxNameLen = field.name.length
      if (field.type.length > maxTypeLen) maxTypeLen = field.type.length
    }

    lines.push(`type ${structName} struct {`)
    for (const field of fields) {
      const paddedName = field.name.padEnd(maxNameLen)
      const paddedType = field.type.padEnd(maxTypeLen)
      lines.push(`\t${paddedName} ${paddedType} \`json:"${field.jsonTag}"\``)
    }
    lines.push('}')
    lines.push('')
  }

  return lines.join('\n')
}

function jsonToGo(jsonStr) {
  const parsed = JSON.parse(jsonStr)
  const structs = new Map()

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return '// Empty array - cannot infer struct type\ntype Root []interface{}\n'
    }
    const firstItem = parsed[0]
    if (typeof firstItem === 'object' && firstItem !== null && !Array.isArray(firstItem)) {
      generateStruct(firstItem, 'RootItem', structs)
      const structOutput = formatStructs(structs)
      return `${structOutput}type Root []RootItem\n`
    }
    const goType = inferGoType(firstItem, 'item', structs, 'Root')
    const structOutput = formatStructs(structs)
    return `${structOutput}type Root []${goType}\n`
  }

  if (typeof parsed === 'object' && parsed !== null) {
    generateStruct(parsed, 'Root', structs)
    return formatStructs(structs)
  }

  // Primitive at root
  const goType = inferGoType(parsed, 'root', structs, '')
  return `type Root ${goType}\n`
}

export default function JsonToGoTool() {
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) => jsonToGo(text))
  }, [input, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="json"
      outputLanguage="javascript"
      inputPlaceholder='Paste JSON here, e.g. {"name": "John", "age": 30}...'
      outputPlaceholder="Go structs will appear here..."
      inputLabel="JSON"
      outputLabel="Go Struct"
      error={error}
    />
  )
}
