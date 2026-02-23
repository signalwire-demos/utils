import { useState, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const LANGUAGES = [
  { value: 'js-fetch', label: 'JavaScript (fetch)' },
  { value: 'js-axios', label: 'JavaScript (axios)' },
  { value: 'python', label: 'Python (requests)' },
  { value: 'php', label: 'PHP (curl)' },
  { value: 'go', label: 'Go (net/http)' },
]

function parseCurl(raw) {
  if (!raw.trim()) return null

  // Normalize: join backslash-continued lines
  let input = raw.replace(/\\\s*\n/g, ' ').trim()

  // Must start with "curl"
  if (!/^curl\s/i.test(input)) {
    return { error: 'Input must start with "curl"' }
  }

  // Remove leading "curl"
  input = input.replace(/^curl\s+/i, '')

  const result = {
    url: '',
    method: 'GET',
    headers: {},
    data: null,
    formData: [],
    auth: null,
    cookies: null,
    followRedirects: false,
    insecure: false,
  }

  const tokens = tokenize(input)
  let explicitMethod = null

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]

    if (token === '-X' || token === '--request') {
      explicitMethod = tokens[++i]?.toUpperCase() || 'GET'
    } else if (token === '-H' || token === '--header') {
      const header = tokens[++i] || ''
      const colonIdx = header.indexOf(':')
      if (colonIdx > 0) {
        const key = header.slice(0, colonIdx).trim()
        const value = header.slice(colonIdx + 1).trim()
        result.headers[key] = value
      }
    } else if (token === '-d' || token === '--data' || token === '--data-raw' || token === '--data-binary') {
      result.data = tokens[++i] || ''
      if (!explicitMethod) result.method = 'POST'
    } else if (token === '-F' || token === '--form') {
      const formPart = tokens[++i] || ''
      result.formData.push(formPart)
      if (!explicitMethod) result.method = 'POST'
    } else if (token === '-u' || token === '--user') {
      result.auth = tokens[++i] || ''
    } else if (token === '-b' || token === '--cookie') {
      result.cookies = tokens[++i] || ''
    } else if (token === '-L' || token === '--location') {
      result.followRedirects = true
    } else if (token === '-k' || token === '--insecure') {
      result.insecure = true
    } else if (token === '-o' || token === '--output' || token === '-O' || token === '--remote-name') {
      // skip -o argument
      if (token === '-o' || token === '--output') i++
    } else if (token === '-s' || token === '--silent' || token === '-S' || token === '--show-error' || token === '-v' || token === '--verbose' || token === '--compressed') {
      // skip flags without arguments
    } else if (!token.startsWith('-')) {
      result.url = token
    }
  }

  if (explicitMethod) result.method = explicitMethod

  if (!result.url) {
    return { error: 'No URL found in the cURL command' }
  }

  return result
}

function tokenize(input) {
  const tokens = []
  let i = 0

  while (i < input.length) {
    // Skip whitespace
    if (/\s/.test(input[i])) {
      i++
      continue
    }

    // Single quoted string
    if (input[i] === "'") {
      i++
      let str = ''
      while (i < input.length && input[i] !== "'") {
        str += input[i]
        i++
      }
      i++ // skip closing quote
      tokens.push(str)
      continue
    }

    // Double quoted string
    if (input[i] === '"') {
      i++
      let str = ''
      while (i < input.length && input[i] !== '"') {
        if (input[i] === '\\' && i + 1 < input.length) {
          const next = input[i + 1]
          if (next === '"' || next === '\\' || next === '$' || next === '`') {
            str += next
            i += 2
            continue
          }
        }
        str += input[i]
        i++
      }
      i++ // skip closing quote
      tokens.push(str)
      continue
    }

    // Unquoted token
    let str = ''
    while (i < input.length && !/\s/.test(input[i]) && input[i] !== "'" && input[i] !== '"') {
      if (input[i] === '\\' && i + 1 < input.length) {
        str += input[i + 1]
        i += 2
        continue
      }
      str += input[i]
      i++
    }
    if (str) tokens.push(str)
  }

  return tokens
}

function generateJsFetch(parsed) {
  const lines = []
  const opts = {}

  if (parsed.method !== 'GET') opts.method = `'${parsed.method}'`

  const headerEntries = Object.entries(parsed.headers)
  if (parsed.auth) {
    const encoded = btoa(parsed.auth)
    headerEntries.push(['Authorization', `Basic ${encoded}`])
  }
  if (parsed.cookies) {
    headerEntries.push(['Cookie', parsed.cookies])
  }

  if (headerEntries.length > 0) {
    opts.headers = headerEntries
  }

  if (parsed.data) {
    opts.body = parsed.data
  }

  if (parsed.formData.length > 0) {
    lines.push('const formData = new FormData();')
    for (const part of parsed.formData) {
      const eqIdx = part.indexOf('=')
      if (eqIdx > 0) {
        const key = part.slice(0, eqIdx)
        const val = part.slice(eqIdx + 1)
        lines.push(`formData.append('${key}', '${val}');`)
      }
    }
    lines.push('')
    opts.formBody = true
  }

  if (parsed.followRedirects) {
    opts.redirect = "'follow'"
  }

  lines.push(`const response = await fetch('${parsed.url}', {`)
  if (opts.method) lines.push(`  method: ${opts.method},`)
  if (opts.headers) {
    lines.push('  headers: {')
    for (const [k, v] of opts.headers) {
      lines.push(`    '${k}': '${v}',`)
    }
    lines.push('  },')
  }
  if (opts.body) {
    // Check if JSON
    try {
      JSON.parse(opts.body)
      lines.push(`  body: JSON.stringify(${opts.body}),`)
    } catch {
      lines.push(`  body: '${opts.body.replace(/'/g, "\\'")}',`)
    }
  }
  if (opts.formBody) {
    lines.push('  body: formData,')
  }
  if (opts.redirect) {
    lines.push(`  redirect: ${opts.redirect},`)
  }
  lines.push('});')
  lines.push('')
  lines.push('const data = await response.json();')
  lines.push('console.log(data);')

  return lines.join('\n')
}

function generateJsAxios(parsed) {
  const lines = []

  const headerEntries = Object.entries(parsed.headers)
  if (parsed.cookies) {
    headerEntries.push(['Cookie', parsed.cookies])
  }

  const config = []

  if (headerEntries.length > 0) {
    config.push('  headers: {')
    for (const [k, v] of headerEntries) {
      config.push(`    '${k}': '${v}',`)
    }
    config.push('  },')
  }

  if (parsed.auth) {
    const [user, pass] = parsed.auth.split(':')
    config.push('  auth: {')
    config.push(`    username: '${user || ''}',`)
    config.push(`    password: '${pass || ''}',`)
    config.push('  },')
  }

  if (parsed.followRedirects) {
    config.push('  maxRedirects: 5,')
  }

  if (parsed.insecure) {
    config.push('  httpsAgent: new (require("https").Agent)({ rejectUnauthorized: false }),')
  }

  const method = parsed.method.toLowerCase()

  if (parsed.formData.length > 0) {
    lines.push('const FormData = require("form-data");')
    lines.push('const formData = new FormData();')
    for (const part of parsed.formData) {
      const eqIdx = part.indexOf('=')
      if (eqIdx > 0) {
        const key = part.slice(0, eqIdx)
        const val = part.slice(eqIdx + 1)
        lines.push(`formData.append('${key}', '${val}');`)
      }
    }
    lines.push('')
  }

  const hasData = parsed.data || parsed.formData.length > 0
  const dataArg = parsed.data
    ? (() => {
        try {
          JSON.parse(parsed.data)
          return parsed.data
        } catch {
          return `'${parsed.data.replace(/'/g, "\\'")}'`
        }
      })()
    : parsed.formData.length > 0
    ? 'formData'
    : null

  if (config.length > 0) {
    if (hasData) {
      lines.push(`const response = await axios.${method}('${parsed.url}', ${dataArg}, {`)
    } else {
      lines.push(`const response = await axios.${method}('${parsed.url}', {`)
    }
    lines.push(...config)
    lines.push('});')
  } else {
    if (hasData) {
      lines.push(`const response = await axios.${method}('${parsed.url}', ${dataArg});`)
    } else {
      lines.push(`const response = await axios.${method}('${parsed.url}');`)
    }
  }

  lines.push('')
  lines.push('console.log(response.data);')

  return lines.join('\n')
}

function generatePython(parsed) {
  const lines = ['import requests', '']

  const kwargs = []

  const headerEntries = Object.entries(parsed.headers)
  if (headerEntries.length > 0) {
    kwargs.push('    headers={')
    for (const [k, v] of headerEntries) {
      kwargs.push(`        "${k}": "${v}",`)
    }
    kwargs.push('    },')
  }

  if (parsed.data) {
    try {
      JSON.parse(parsed.data)
      kwargs.push(`    json=${parsed.data},`)
    } catch {
      kwargs.push(`    data="${parsed.data.replace(/"/g, '\\"')}",`)
    }
  }

  if (parsed.formData.length > 0) {
    kwargs.push('    files={')
    for (const part of parsed.formData) {
      const eqIdx = part.indexOf('=')
      if (eqIdx > 0) {
        const key = part.slice(0, eqIdx)
        const val = part.slice(eqIdx + 1)
        if (val.startsWith('@')) {
          kwargs.push(`        "${key}": open("${val.slice(1)}", "rb"),`)
        } else {
          kwargs.push(`        "${key}": (None, "${val}"),`)
        }
      }
    }
    kwargs.push('    },')
  }

  if (parsed.auth) {
    const [user, pass] = parsed.auth.split(':')
    kwargs.push(`    auth=("${user || ''}", "${pass || ''}"),`)
  }

  if (parsed.cookies) {
    const cookiePairs = parsed.cookies.split(';').map((c) => c.trim())
    kwargs.push('    cookies={')
    for (const pair of cookiePairs) {
      const eqIdx = pair.indexOf('=')
      if (eqIdx > 0) {
        kwargs.push(`        "${pair.slice(0, eqIdx).trim()}": "${pair.slice(eqIdx + 1).trim()}",`)
      }
    }
    kwargs.push('    },')
  }

  if (parsed.insecure) {
    kwargs.push('    verify=False,')
  }

  if (parsed.followRedirects === false) {
    kwargs.push('    allow_redirects=False,')
  }

  const method = parsed.method.toLowerCase()
  if (kwargs.length > 0) {
    lines.push(`response = requests.${method}(`)
    lines.push(`    "${parsed.url}",`)
    lines.push(...kwargs)
    lines.push(')')
  } else {
    lines.push(`response = requests.${method}("${parsed.url}")`)
  }

  lines.push('')
  lines.push('print(response.status_code)')
  lines.push('print(response.json())')

  return lines.join('\n')
}

function generatePhp(parsed) {
  const lines = ['<?php', '', '$ch = curl_init();', '']

  lines.push(`curl_setopt($ch, CURLOPT_URL, "${parsed.url}");`)
  lines.push('curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);')

  if (parsed.method !== 'GET') {
    if (parsed.method === 'POST') {
      lines.push('curl_setopt($ch, CURLOPT_POST, true);')
    } else {
      lines.push(`curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "${parsed.method}");`)
    }
  }

  const headerEntries = Object.entries(parsed.headers)
  if (headerEntries.length > 0) {
    lines.push('curl_setopt($ch, CURLOPT_HTTPHEADER, [')
    for (const [k, v] of headerEntries) {
      lines.push(`    "${k}: ${v}",`)
    }
    lines.push(']);')
  }

  if (parsed.data) {
    lines.push(`curl_setopt($ch, CURLOPT_POSTFIELDS, '${parsed.data.replace(/'/g, "\\'")}');`)
  }

  if (parsed.formData.length > 0) {
    lines.push('curl_setopt($ch, CURLOPT_POSTFIELDS, [')
    for (const part of parsed.formData) {
      const eqIdx = part.indexOf('=')
      if (eqIdx > 0) {
        const key = part.slice(0, eqIdx)
        const val = part.slice(eqIdx + 1)
        if (val.startsWith('@')) {
          lines.push(`    "${key}" => new CURLFile("${val.slice(1)}"),`)
        } else {
          lines.push(`    "${key}" => "${val}",`)
        }
      }
    }
    lines.push(']);')
  }

  if (parsed.auth) {
    lines.push(`curl_setopt($ch, CURLOPT_USERPWD, "${parsed.auth}");`)
  }

  if (parsed.cookies) {
    lines.push(`curl_setopt($ch, CURLOPT_COOKIE, "${parsed.cookies}");`)
  }

  if (parsed.followRedirects) {
    lines.push('curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);')
  }

  if (parsed.insecure) {
    lines.push('curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);')
    lines.push('curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);')
  }

  lines.push('')
  lines.push('$response = curl_exec($ch);')
  lines.push('$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);')
  lines.push('curl_close($ch);')
  lines.push('')
  lines.push('echo $response;')

  return lines.join('\n')
}

function generateGo(parsed) {
  const lines = ['package main', '', 'import (', '    "fmt"', '    "io"', '    "net/http"']

  if (parsed.data || parsed.formData.length > 0) {
    lines.splice(lines.indexOf('    "io"'), 0, '    "bytes"')
  }
  if (parsed.insecure) {
    lines.push('    "crypto/tls"')
  }
  if (parsed.data) {
    lines.push('    "strings"')
  }

  lines.push(')', '', 'func main() {')

  if (parsed.data) {
    lines.push(`    body := strings.NewReader(\`${parsed.data}\`)`)
    lines.push(`    req, err := http.NewRequest("${parsed.method}", "${parsed.url}", body)`)
  } else if (parsed.formData.length > 0) {
    lines.push('    var buf bytes.Buffer')
    for (const part of parsed.formData) {
      const eqIdx = part.indexOf('=')
      if (eqIdx > 0) {
        const val = part.slice(eqIdx + 1)
        lines.push(`    buf.WriteString("${val}")`)
      }
    }
    lines.push(`    req, err := http.NewRequest("${parsed.method}", "${parsed.url}", &buf)`)
  } else {
    lines.push(`    req, err := http.NewRequest("${parsed.method}", "${parsed.url}", nil)`)
  }
  lines.push('    if err != nil {')
  lines.push('        panic(err)')
  lines.push('    }')

  const headerEntries = Object.entries(parsed.headers)
  if (headerEntries.length > 0) {
    lines.push('')
    for (const [k, v] of headerEntries) {
      lines.push(`    req.Header.Set("${k}", "${v}")`)
    }
  }

  if (parsed.auth) {
    const [user, pass] = parsed.auth.split(':')
    lines.push('')
    lines.push(`    req.SetBasicAuth("${user || ''}", "${pass || ''}")`)
  }

  if (parsed.cookies) {
    lines.push('')
    lines.push(`    req.Header.Set("Cookie", "${parsed.cookies}")`)
  }

  lines.push('')

  if (parsed.insecure) {
    lines.push('    tr := &http.Transport{')
    lines.push('        TLSClientConfig: &tls.Config{InsecureSkipVerify: true},')
    lines.push('    }')
    lines.push('    client := &http.Client{Transport: tr}')
  } else if (!parsed.followRedirects) {
    lines.push('    client := &http.Client{}')
  } else {
    lines.push('    client := &http.Client{}')
  }

  lines.push('    resp, err := client.Do(req)')
  lines.push('    if err != nil {')
  lines.push('        panic(err)')
  lines.push('    }')
  lines.push('    defer resp.Body.Close()')
  lines.push('')
  lines.push('    respBody, err := io.ReadAll(resp.Body)')
  lines.push('    if err != nil {')
  lines.push('        panic(err)')
  lines.push('    }')
  lines.push('')
  lines.push('    fmt.Println(string(respBody))')
  lines.push('}')

  return lines.join('\n')
}

function generateCode(parsed, language) {
  if (!parsed || parsed.error) return ''

  switch (language) {
    case 'js-fetch':
      return generateJsFetch(parsed)
    case 'js-axios':
      return generateJsAxios(parsed)
    case 'python':
      return generatePython(parsed)
    case 'php':
      return generatePhp(parsed)
    case 'go':
      return generateGo(parsed)
    default:
      return ''
  }
}

const LANG_SYNTAX = {
  'js-fetch': 'javascript',
  'js-axios': 'javascript',
  python: null,
  php: null,
  go: null,
}

export default function CurlToCodeTool() {
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('js-fetch')

  const parsed = useMemo(() => parseCurl(input), [input])

  const output = useMemo(() => generateCode(parsed, language), [parsed, language])

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          cURL Command
        </label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder={`curl -X POST https://api.example.com/data \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer token123" \\
  -d '{"key": "value"}'`}
          height="calc(50vh - 140px)"
        />
      </div>

      {/* Language selector */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Output Language
        </label>
        <ToggleGroup options={LANGUAGES} value={language} onChange={setLanguage} />
      </div>

      {/* Error */}
      {parsed && parsed.error && (
        <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3">
          <p className="text-[13px] text-error">{parsed.error}</p>
        </div>
      )}

      {/* Parsed details */}
      {parsed && !parsed.error && (
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-accent/15 text-accent">
            {parsed.method}
          </span>
          <span className="text-[12px] text-text-secondary font-mono truncate max-w-md">
            {parsed.url}
          </span>
          {Object.keys(parsed.headers).length > 0 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-elevated text-text-secondary border border-border-subtle">
              {Object.keys(parsed.headers).length} header{Object.keys(parsed.headers).length !== 1 ? 's' : ''}
            </span>
          )}
          {parsed.auth && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-elevated text-text-secondary border border-border-subtle">
              Auth
            </span>
          )}
          {parsed.data && (
            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-elevated text-text-secondary border border-border-subtle">
              Body
            </span>
          )}
        </div>
      )}

      {/* Output */}
      {output && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated Code
            </label>
            <CopyButton text={output} />
          </div>
          <CodeEditor
            value={output}
            readOnly
            language={LANG_SYNTAX[language] || undefined}
            height="calc(50vh - 140px)"
          />
        </div>
      )}

      {/* Empty state */}
      {!input.trim() && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Paste a cURL command above to convert it to code
        </div>
      )}
    </div>
  )
}
