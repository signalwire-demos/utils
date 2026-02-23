import { useState, useMemo } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const PATTERNS = [
  // Email
  { category: 'Email', name: 'Email Address', pattern: '^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$', description: 'Matches standard email addresses', example: 'user@example.com' },
  { category: 'Email', name: 'Email (strict)', pattern: '^[a-zA-Z0-9.!#$%&\'*+/=?^_`{|}~\\-]+@[a-zA-Z0-9](?:[a-zA-Z0-9\\-]{0,61}[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9](?:[a-zA-Z0-9\\-]{0,61}[a-zA-Z0-9])?)*$', description: 'RFC 5322 compliant email validation', example: 'name+tag@sub.domain.co' },

  // URL
  { category: 'URL', name: 'URL (http/https)', pattern: 'https?://(?:www\\.)?[a-zA-Z0-9\\-]+(?:\\.[a-zA-Z]{2,})+(?:/[^\\s]*)?', description: 'Matches HTTP and HTTPS URLs', example: 'https://www.example.com/path' },
  { category: 'URL', name: 'URL with optional protocol', pattern: '(?:https?://)?(?:www\\.)?[a-zA-Z0-9\\-]+(?:\\.[a-zA-Z]{2,})+(?:/[^\\s]*)?', description: 'Matches URLs with or without protocol', example: 'www.example.com' },
  { category: 'URL', name: 'Slug', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', description: 'Matches URL-friendly slugs', example: 'my-blog-post-title' },

  // IP
  { category: 'IP', name: 'IPv4 Address', pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b', description: 'Matches valid IPv4 addresses (0.0.0.0 - 255.255.255.255)', example: '192.168.1.1' },
  { category: 'IP', name: 'IPv6 Address', pattern: '(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}', description: 'Matches standard IPv6 addresses', example: '2001:0db8:85a3:0000:0000:8a2e:0370:7334' },
  { category: 'IP', name: 'IPv4 with CIDR', pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)/(?:3[0-2]|[12]?\\d)\\b', description: 'Matches IPv4 addresses with subnet mask', example: '10.0.0.0/24' },

  // Phone
  { category: 'Phone', name: 'US Phone Number', pattern: '(?:\\+?1[\\s.-]?)?\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}', description: 'Matches US phone numbers in various formats', example: '(555) 123-4567' },
  { category: 'Phone', name: 'International Phone', pattern: '\\+?\\d{1,4}[\\s.-]?\\(?\\d{1,4}\\)?[\\s.-]?\\d{1,4}[\\s.-]?\\d{1,9}', description: 'Matches international phone numbers', example: '+44 20 7946 0958' },

  // Date
  { category: 'Date', name: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])', description: 'Matches ISO 8601 date format', example: '2024-01-15' },
  { category: 'Date', name: 'Date (MM/DD/YYYY)', pattern: '(?:0[1-9]|1[0-2])/(?:0[1-9]|[12]\\d|3[01])/\\d{4}', description: 'Matches US date format', example: '01/15/2024' },
  { category: 'Date', name: 'Date (DD/MM/YYYY)', pattern: '(?:0[1-9]|[12]\\d|3[01])/(?:0[1-9]|1[0-2])/\\d{4}', description: 'Matches European date format', example: '15/01/2024' },
  { category: 'Date', name: 'Time (24h)', pattern: '(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d)?', description: 'Matches 24-hour time format', example: '14:30:00' },
  { category: 'Date', name: 'ISO 8601 Datetime', pattern: '\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])T(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)', description: 'Matches full ISO 8601 datetime', example: '2024-01-15T14:30:00Z' },

  // Numbers
  { category: 'Numbers', name: 'Integer', pattern: '^-?\\d+$', description: 'Matches positive and negative integers', example: '-42' },
  { category: 'Numbers', name: 'Decimal Number', pattern: '^-?\\d+\\.\\d+$', description: 'Matches decimal numbers', example: '3.14' },
  { category: 'Numbers', name: 'Hex Color', pattern: '^#(?:[0-9a-fA-F]{3}){1,2}$', description: 'Matches hex color codes (3 or 6 digit)', example: '#FF5733' },
  { category: 'Numbers', name: 'Hex Number', pattern: '^(?:0x)?[0-9a-fA-F]+$', description: 'Matches hexadecimal numbers', example: '0x1A3F' },

  // Validation
  { category: 'Validation', name: 'Username', pattern: '^[a-zA-Z0-9_\\-]{3,16}$', description: 'Matches usernames (3-16 chars, alphanumeric, _ and -)', example: 'john_doe-99' },
  { category: 'Validation', name: 'Strong Password', pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$', description: 'At least 8 chars, upper, lower, digit, and special char', example: 'MyP@ss1word' },
  { category: 'Validation', name: 'UUID v4', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$', description: 'Matches UUID version 4 format', example: '550e8400-e29b-41d4-a716-446655440000' },
  { category: 'Validation', name: 'MAC Address', pattern: '^(?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$', description: 'Matches MAC addresses with colon separators', example: '00:1B:44:11:3A:B7' },
  { category: 'Validation', name: 'Credit Card', pattern: '^(?:4\\d{12}(?:\\d{3})?|5[1-5]\\d{14}|3[47]\\d{13}|3(?:0[0-5]|[68]\\d)\\d{11}|6(?:011|5\\d{2})\\d{12})$', description: 'Matches Visa, Mastercard, Amex, Discover card numbers', example: '4111111111111111' },

  // Markup & Code
  { category: 'Markup', name: 'HTML Tag', pattern: '<([a-zA-Z][a-zA-Z0-9]*)\\b[^>]*>.*?</\\1>', description: 'Matches opening and closing HTML tags', example: '<div class="foo">content</div>' },
  { category: 'Markup', name: 'HTML Comment', pattern: '<!--[\\s\\S]*?-->', description: 'Matches HTML comments', example: '<!-- This is a comment -->' },
  { category: 'Markup', name: 'CSS Property', pattern: '[a-zA-Z\\-]+\\s*:\\s*[^;]+;', description: 'Matches CSS property-value pairs', example: 'color: #333;' },
  { category: 'Markup', name: 'JSON String Key', pattern: '"([^"\\\\]|\\\\.)*"\\s*:', description: 'Matches JSON object keys', example: '"name":' },

  // File & Path
  { category: 'File', name: 'File Extension', pattern: '\\.[a-zA-Z0-9]{1,10}$', description: 'Matches file extensions', example: 'document.pdf' },
  { category: 'File', name: 'File Path (Unix)', pattern: '(?:/[a-zA-Z0-9._\\-]+)+/?', description: 'Matches Unix-style file paths', example: '/usr/local/bin/node' },
]

const CATEGORIES = [...new Set(PATTERNS.map(p => p.category))]

export default function RegexLibraryTool() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [expandedPattern, setExpandedPattern] = useState(null)

  const filtered = useMemo(() => {
    return PATTERNS.filter(p => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory
      const matchesSearch = !search || (
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.pattern.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
      )
      return matchesCategory && matchesSearch
    })
  }, [search, selectedCategory])

  const testPattern = (pattern, example) => {
    try {
      const re = new RegExp(pattern)
      return re.test(example)
    } catch {
      return false
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Search Patterns</label>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, pattern, or description..."
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
            selectedCategory === 'All'
              ? 'bg-accent text-white border-accent'
              : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
          }`}
        >
          All ({PATTERNS.length})
        </button>
        {CATEGORIES.map(cat => {
          const count = PATTERNS.filter(p => p.category === cat).length
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
                selectedCategory === cat
                  ? 'bg-accent text-white border-accent'
                  : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
              }`}
            >
              {cat} ({count})
            </button>
          )
        })}
      </div>

      {/* Results count */}
      <div className="text-[12px] text-text-tertiary">
        {filtered.length} pattern{filtered.length !== 1 ? 's' : ''} found
      </div>

      {/* Pattern list */}
      <div className="space-y-2">
        {filtered.map((p, i) => {
          const isExpanded = expandedPattern === i
          return (
            <div
              key={i}
              className="bg-elevated border border-border-subtle rounded-lg overflow-hidden"
            >
              <div
                className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-border-subtle/30 transition-colors duration-150"
                onClick={() => setExpandedPattern(isExpanded ? null : i)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-text-primary">{p.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-border-subtle text-text-tertiary">
                      {p.category}
                    </span>
                  </div>
                  <p className="text-[12px] text-text-tertiary mt-0.5">{p.description}</p>
                </div>
                <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                  <CopyButton text={p.pattern} />
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-3 space-y-3 border-t border-border-subtle pt-3">
                  {/* Pattern display */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-text-tertiary">Pattern</label>
                    <div className="bg-surface border border-border-subtle rounded-lg px-3 py-2">
                      <code className="text-[13px] text-accent font-mono break-all">{p.pattern}</code>
                    </div>
                  </div>

                  {/* Example */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-text-tertiary">Example</label>
                    <div className="flex items-center gap-3">
                      <div className="bg-surface border border-border-subtle rounded-lg px-3 py-2 flex-1">
                        <code className="text-[13px] text-text-primary font-mono">{p.example}</code>
                      </div>
                      {testPattern(p.pattern, p.example) ? (
                        <span className="text-[12px] font-medium text-success px-2 py-1 bg-success/10 rounded-md flex-shrink-0">
                          Match
                        </span>
                      ) : (
                        <span className="text-[12px] font-medium text-error px-2 py-1 bg-error/10 rounded-md flex-shrink-0">
                          No match
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Usage snippet */}
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-text-tertiary">JavaScript Usage</label>
                    <div className="bg-surface border border-border-subtle rounded-lg px-3 py-2 flex items-start justify-between gap-2">
                      <code className="text-[12px] text-text-secondary font-mono break-all">
                        {`const re = new RegExp(${JSON.stringify(p.pattern)});`}
                      </code>
                      <CopyButton text={`const re = new RegExp(${JSON.stringify(p.pattern)});`} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-text-tertiary text-[13px]">
          No patterns match your search. Try a different query.
        </div>
      )}
    </div>
  )
}
