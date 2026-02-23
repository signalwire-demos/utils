import { useState, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

const sampleSchema = `{
  "type": "object",
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "age": { "type": "integer", "minimum": 0 },
    "email": { "type": "string", "pattern": "^[^@]+@[^@]+$" }
  },
  "required": ["name", "email"]
}`

const sampleDocument = `{
  "name": "John Doe",
  "age": 30,
  "email": "john@example.com"
}`

// --- Lightweight JSON Schema Validator ---

function resolveRef(ref, rootSchema) {
  if (!ref.startsWith('#/')) {
    throw new Error(`Unsupported $ref: ${ref}`)
  }
  const path = ref.substring(2).split('/')
  let current = rootSchema
  for (const segment of path) {
    const decoded = segment.replace(/~1/g, '/').replace(/~0/g, '~')
    if (current && typeof current === 'object' && decoded in current) {
      current = current[decoded]
    } else {
      throw new Error(`Cannot resolve $ref: ${ref}`)
    }
  }
  return current
}

function getType(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'integer' : 'number'
  }
  return typeof value
}

function typeMatches(value, expectedType) {
  const actual = getType(value)
  if (expectedType === 'number') {
    return actual === 'number' || actual === 'integer'
  }
  return actual === expectedType
}

function validate(schema, data, path, rootSchema, errors) {
  if (!schema || typeof schema !== 'object') return

  // Handle $ref
  if (schema.$ref) {
    const resolved = resolveRef(schema.$ref, rootSchema)
    validate(resolved, data, path, rootSchema, errors)
    return
  }

  // Handle allOf
  if (schema.allOf) {
    for (const subSchema of schema.allOf) {
      validate(subSchema, data, path, rootSchema, errors)
    }
  }

  // Handle anyOf
  if (schema.anyOf) {
    const subErrors = []
    let matched = false
    for (const subSchema of schema.anyOf) {
      const tempErrors = []
      validate(subSchema, data, path, rootSchema, tempErrors)
      if (tempErrors.length === 0) {
        matched = true
        break
      }
      subErrors.push(...tempErrors)
    }
    if (!matched) {
      errors.push({
        path,
        message: `does not match any of the "anyOf" schemas`,
      })
    }
  }

  // Handle oneOf
  if (schema.oneOf) {
    let matchCount = 0
    for (const subSchema of schema.oneOf) {
      const tempErrors = []
      validate(subSchema, data, path, rootSchema, tempErrors)
      if (tempErrors.length === 0) {
        matchCount++
      }
    }
    if (matchCount !== 1) {
      errors.push({
        path,
        message:
          matchCount === 0
            ? `does not match any of the "oneOf" schemas`
            : `matches ${matchCount} schemas but should match exactly one in "oneOf"`,
      })
    }
  }

  // Handle enum
  if (schema.enum !== undefined) {
    const found = schema.enum.some(
      (v) => JSON.stringify(v) === JSON.stringify(data)
    )
    if (!found) {
      errors.push({
        path,
        message: `must be one of: ${schema.enum.map((v) => JSON.stringify(v)).join(', ')}`,
      })
    }
  }

  // Handle const
  if (schema.const !== undefined) {
    if (JSON.stringify(data) !== JSON.stringify(schema.const)) {
      errors.push({
        path,
        message: `must be equal to ${JSON.stringify(schema.const)}`,
      })
    }
  }

  // Handle type
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type]
    const matched = types.some((t) => typeMatches(data, t))
    if (!matched) {
      errors.push({
        path,
        message: `expected type "${schema.type}" but got "${getType(data)}"`,
      })
      return // Don't validate further if type doesn't match
    }
  }

  // String validations
  if (typeof data === 'string') {
    if (schema.minLength !== undefined && data.length < schema.minLength) {
      errors.push({
        path,
        message: `string length ${data.length} is less than minLength ${schema.minLength}`,
      })
    }
    if (schema.maxLength !== undefined && data.length > schema.maxLength) {
      errors.push({
        path,
        message: `string length ${data.length} exceeds maxLength ${schema.maxLength}`,
      })
    }
    if (schema.pattern !== undefined) {
      const regex = new RegExp(schema.pattern)
      if (!regex.test(data)) {
        errors.push({
          path,
          message: `does not match pattern "${schema.pattern}"`,
        })
      }
    }
  }

  // Number validations
  if (typeof data === 'number') {
    if (schema.minimum !== undefined && data < schema.minimum) {
      errors.push({
        path,
        message: `value ${data} is less than minimum ${schema.minimum}`,
      })
    }
    if (schema.maximum !== undefined && data > schema.maximum) {
      errors.push({
        path,
        message: `value ${data} exceeds maximum ${schema.maximum}`,
      })
    }
    if (schema.exclusiveMinimum !== undefined && data <= schema.exclusiveMinimum) {
      errors.push({
        path,
        message: `value ${data} must be greater than ${schema.exclusiveMinimum}`,
      })
    }
    if (schema.exclusiveMaximum !== undefined && data >= schema.exclusiveMaximum) {
      errors.push({
        path,
        message: `value ${data} must be less than ${schema.exclusiveMaximum}`,
      })
    }
    if (schema.multipleOf !== undefined && data % schema.multipleOf !== 0) {
      errors.push({
        path,
        message: `value ${data} is not a multiple of ${schema.multipleOf}`,
      })
    }
  }

  // Object validations
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    // Required properties
    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in data)) {
          errors.push({
            path: path ? `${path}.${key}` : key,
            message: `required property is missing`,
          })
        }
      }
    }

    // Properties
    if (schema.properties) {
      for (const key of Object.keys(schema.properties)) {
        if (key in data) {
          const propPath = path ? `${path}.${key}` : key
          validate(schema.properties[key], data[key], propPath, rootSchema, errors)
        }
      }
    }

    // Additional properties
    if (schema.additionalProperties !== undefined) {
      const knownKeys = new Set(
        schema.properties ? Object.keys(schema.properties) : []
      )
      // Also account for patternProperties keys (not implemented, but don't flag them)
      for (const key of Object.keys(data)) {
        if (!knownKeys.has(key)) {
          const propPath = path ? `${path}.${key}` : key
          if (schema.additionalProperties === false) {
            errors.push({
              path: propPath,
              message: `additional property is not allowed`,
            })
          } else if (
            typeof schema.additionalProperties === 'object' &&
            schema.additionalProperties !== null
          ) {
            validate(
              schema.additionalProperties,
              data[key],
              propPath,
              rootSchema,
              errors
            )
          }
        }
      }
    }

    // Min/max properties
    const propCount = Object.keys(data).length
    if (schema.minProperties !== undefined && propCount < schema.minProperties) {
      errors.push({
        path,
        message: `object has ${propCount} properties, fewer than minProperties ${schema.minProperties}`,
      })
    }
    if (schema.maxProperties !== undefined && propCount > schema.maxProperties) {
      errors.push({
        path,
        message: `object has ${propCount} properties, more than maxProperties ${schema.maxProperties}`,
      })
    }
  }

  // Array validations
  if (Array.isArray(data)) {
    if (schema.items) {
      if (Array.isArray(schema.items)) {
        // Tuple validation
        for (let i = 0; i < schema.items.length && i < data.length; i++) {
          validate(schema.items[i], data[i], `${path}[${i}]`, rootSchema, errors)
        }
      } else {
        // All items must match
        for (let i = 0; i < data.length; i++) {
          validate(schema.items, data[i], `${path}[${i}]`, rootSchema, errors)
        }
      }
    }
    if (schema.minItems !== undefined && data.length < schema.minItems) {
      errors.push({
        path,
        message: `array has ${data.length} items, fewer than minItems ${schema.minItems}`,
      })
    }
    if (schema.maxItems !== undefined && data.length > schema.maxItems) {
      errors.push({
        path,
        message: `array has ${data.length} items, more than maxItems ${schema.maxItems}`,
      })
    }
    if (schema.uniqueItems) {
      const seen = new Set()
      for (let i = 0; i < data.length; i++) {
        const serialized = JSON.stringify(data[i])
        if (seen.has(serialized)) {
          errors.push({
            path: `${path}[${i}]`,
            message: `duplicate item found, but uniqueItems is required`,
          })
        }
        seen.add(serialized)
      }
    }
  }
}

function validateSchema(schemaStr, documentStr) {
  const schema = JSON.parse(schemaStr)
  const document = JSON.parse(documentStr)
  const errors = []
  validate(schema, document, '', schema, errors)
  return errors
}

export default function JsonSchemaValidatorTool() {
  const [schema, setSchema] = useState(sampleSchema)
  const [document, setDocument] = useState(sampleDocument)
  const [results, setResults] = useState(null)
  const [parseError, setParseError] = useState('')

  useEffect(() => {
    setParseError('')
    setResults(null)

    if (!schema.trim() || !document.trim()) {
      return
    }

    try {
      const errors = validateSchema(schema, document)
      setResults(errors)
    } catch (e) {
      setParseError(e.message || 'Failed to validate')
    }
  }, [schema, document])

  return (
    <div className="space-y-4">
      {/* Side-by-side editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Schema */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              JSON Schema
            </label>
            <CopyButton text={schema} />
          </div>
          <CodeEditor
            value={schema}
            onChange={setSchema}
            language="json"
            placeholder={sampleSchema}
            height="calc(100vh - 280px)"
          />
        </div>

        {/* Document */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[13px] font-medium text-text-secondary">
              JSON Document
            </label>
            <CopyButton text={document} />
          </div>
          <CodeEditor
            value={document}
            onChange={setDocument}
            language="json"
            placeholder='{"name": "John", "email": "john@example.com"}'
            height="calc(100vh - 280px)"
          />
        </div>
      </div>

      {/* Validation Results */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-2">
          Validation Results
        </label>
        <div className="rounded-lg border border-border-subtle bg-surface px-4 py-3 min-h-[60px]">
          {parseError && (
            <div className="flex items-start gap-2">
              <span className="text-error text-[13px] font-medium">Parse Error:</span>
              <span className="text-[13px] text-error">{parseError}</span>
            </div>
          )}

          {results !== null && results.length === 0 && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-[13px] font-medium text-success">
                Valid - Document matches the schema
              </span>
            </div>
          )}

          {results !== null && results.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-error" />
                <span className="text-[13px] font-medium text-error">
                  Invalid - {results.length} error{results.length !== 1 ? 's' : ''} found
                </span>
              </div>
              <div className="space-y-1.5">
                {results.map((err, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-[13px]"
                  >
                    <span className="text-error font-mono shrink-0">
                      {err.path || '(root)'}:
                    </span>
                    <span className="text-text-primary">{err.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!parseError && results === null && (
            <span className="text-[13px] text-text-tertiary">
              Enter a schema and document to validate...
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
