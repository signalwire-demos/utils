import { useState, useCallback } from 'react'
import md5 from 'js-md5'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const versions = [
  { value: 'v4', label: 'v4' },
  { value: 'v7', label: 'v7' },
  { value: 'v1', label: 'v1' },
  { value: 'v3', label: 'v3' },
  { value: 'v5', label: 'v5' },
  { value: 'nil', label: 'NIL' },
]

const namespaces = [
  { value: '6ba7b810-9dad-11d1-80b4-00c04fd430c8', label: 'DNS' },
  { value: '6ba7b811-9dad-11d1-80b4-00c04fd430c8', label: 'URL' },
  { value: '6ba7b812-9dad-11d1-80b4-00c04fd430c8', label: 'OID' },
  { value: '6ba7b814-9dad-11d1-80b4-00c04fd430c8', label: 'X.500' },
  { value: 'custom', label: 'Custom' },
]

function bytesToHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
  const clean = hex.replace(/-/g, '')
  const bytes = new Uint8Array(clean.length / 2)
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substr(i, 2), 16)
  }
  return bytes
}

function formatAsUuid(hex) {
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

function applyFormat(uuid, caseFormat, hyphenFormat) {
  let result = uuid
  if (hyphenFormat === 'no-hyphens') result = result.replace(/-/g, '')
  if (caseFormat === 'uppercase') result = result.toUpperCase()
  return result
}

// UUID v1: timestamp + clock_seq + node
function generateV1() {
  // UUID epoch: Oct 15, 1582. Offset from Unix epoch in 100ns intervals
  const UUID_EPOCH_OFFSET = 122192928000000000n
  const now = BigInt(Date.now()) * 10000n + UUID_EPOCH_OFFSET
  // Add random sub-millisecond component
  const rand = BigInt(Math.floor(Math.random() * 10000))
  const timestamp = now + rand

  const timeLow = (timestamp & 0xFFFFFFFFn).toString(16).padStart(8, '0')
  const timeMid = ((timestamp >> 32n) & 0xFFFFn).toString(16).padStart(4, '0')
  const timeHi = ((timestamp >> 48n) & 0x0FFFn).toString(16).padStart(4, '0')
  const timeHiVersion = '1' + timeHi.slice(1)

  const clockSeq = crypto.getRandomValues(new Uint8Array(2))
  clockSeq[0] = (clockSeq[0] & 0x3F) | 0x80 // variant bits
  const clockSeqHex = bytesToHex(clockSeq)

  // Random node (multicast bit set to indicate not a real MAC)
  const node = crypto.getRandomValues(new Uint8Array(6))
  node[0] |= 0x01 // multicast bit
  const nodeHex = bytesToHex(node)

  return `${timeLow}-${timeMid}-${timeHiVersion}-${clockSeqHex}-${nodeHex}`
}

// UUID v3: MD5 namespace hash
function generateV3(namespace, name) {
  const nsBytes = hexToBytes(namespace)
  const nameBytes = new TextEncoder().encode(name)
  const input = new Uint8Array(nsBytes.length + nameBytes.length)
  input.set(nsBytes)
  input.set(nameBytes, nsBytes.length)

  const hash = md5.arrayBuffer(input)
  const bytes = new Uint8Array(hash)
  bytes[6] = (bytes[6] & 0x0F) | 0x30 // version 3
  bytes[8] = (bytes[8] & 0x3F) | 0x80 // variant
  return formatAsUuid(bytesToHex(bytes))
}

// UUID v4: random
function generateV4() {
  return crypto.randomUUID()
}

// UUID v5: SHA-1 namespace hash
async function generateV5(namespace, name) {
  const nsBytes = hexToBytes(namespace)
  const nameBytes = new TextEncoder().encode(name)
  const input = new Uint8Array(nsBytes.length + nameBytes.length)
  input.set(nsBytes)
  input.set(nameBytes, nsBytes.length)

  const hashBuffer = await crypto.subtle.digest('SHA-1', input)
  const bytes = new Uint8Array(hashBuffer).slice(0, 16)
  bytes[6] = (bytes[6] & 0x0F) | 0x50 // version 5
  bytes[8] = (bytes[8] & 0x3F) | 0x80 // variant
  return formatAsUuid(bytesToHex(bytes))
}

// UUID v7: Unix timestamp ms + random
function generateV7() {
  const now = Date.now()
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)

  // First 48 bits: Unix timestamp in ms (big-endian)
  bytes[0] = (now / 2 ** 40) & 0xFF
  bytes[1] = (now / 2 ** 32) & 0xFF
  bytes[2] = (now / 2 ** 24) & 0xFF
  bytes[3] = (now / 2 ** 16) & 0xFF
  bytes[4] = (now / 2 ** 8) & 0xFF
  bytes[5] = now & 0xFF

  bytes[6] = (bytes[6] & 0x0F) | 0x70 // version 7
  bytes[8] = (bytes[8] & 0x3F) | 0x80 // variant

  return formatAsUuid(bytesToHex(bytes))
}

const NIL_UUID = '00000000-0000-0000-0000-000000000000'

const VERSION_INFO = {
  v1: 'Timestamp + node based. Sortable by creation time.',
  v3: 'Deterministic — MD5 hash of namespace + name. Same input always produces same UUID.',
  v4: 'Random. Most widely used version.',
  v5: 'Deterministic — SHA-1 hash of namespace + name. Same input always produces same UUID.',
  v7: 'Unix timestamp + random. Sortable, modern alternative to v1. Great for database keys.',
  nil: 'All zeros. Used as a placeholder or sentinel value.',
}

export default function UuidGeneratorTool() {
  const [version, setVersion] = useState('v4')
  const [count, setCount] = useState(1)
  const [caseFormat, setCaseFormat] = useState('lowercase')
  const [hyphenFormat, setHyphenFormat] = useState('hyphens')
  const [uuids, setUuids] = useState([])
  const [namespace, setNamespace] = useState(namespaces[0].value)
  const [customNamespace, setCustomNamespace] = useState('')
  const [name, setName] = useState('')

  const needsNamespace = version === 'v3' || version === 'v5'

  const generate = useCallback(async () => {
    if (version === 'nil') {
      setUuids([applyFormat(NIL_UUID, caseFormat, hyphenFormat)])
      return
    }

    const clampedCount = Math.max(1, Math.min(100, count))
    const results = []
    const ns = namespace === 'custom' ? customNamespace : namespace

    if (needsNamespace && !name.trim()) return

    for (let i = 0; i < clampedCount; i++) {
      let uuid
      if (version === 'v1') uuid = generateV1()
      else if (version === 'v3') uuid = generateV3(ns, name)
      else if (version === 'v4') uuid = generateV4()
      else if (version === 'v5') uuid = await generateV5(ns, name)
      else if (version === 'v7') uuid = generateV7()
      results.push(applyFormat(uuid, caseFormat, hyphenFormat))
    }
    setUuids(results)
  }, [version, count, caseFormat, hyphenFormat, namespace, customNamespace, name, needsNamespace])

  const allText = uuids.join('\n')

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        {/* Version */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Version</label>
          <ToggleGroup options={versions} value={version} onChange={setVersion} />
          <p className="text-[12px] text-text-tertiary">{VERSION_INFO[version]}</p>
        </div>

        {/* Namespace fields for v3/v5 */}
        {needsNamespace && (
          <>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-text-secondary">Namespace</label>
              <div className="flex gap-2 flex-wrap">
                {namespaces.map((ns) => (
                  <button
                    key={ns.value}
                    onClick={() => setNamespace(ns.value)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
                      namespace === ns.value
                        ? 'bg-accent text-white border-accent'
                        : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
                    }`}
                  >
                    {ns.label}
                  </button>
                ))}
              </div>
              {namespace === 'custom' && (
                <input
                  type="text"
                  value={customNamespace}
                  onChange={(e) => setCustomNamespace(e.target.value)}
                  placeholder="Enter custom namespace UUID..."
                  className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent font-mono mt-1.5"
                />
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-text-secondary">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={namespace === namespaces[0].value ? 'e.g. example.com' : 'Enter name to hash...'}
                className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent"
              />
            </div>
          </>
        )}

        {/* Count (not for nil or deterministic with single name) */}
        {version !== 'nil' && !needsNamespace && (
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">Count</label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10)
                if (!isNaN(v)) setCount(Math.max(1, Math.min(100, v)))
              }}
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        )}

        {/* Format options */}
        {version !== 'nil' && (
          <div className="flex gap-6">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-text-secondary">Case</label>
              <div className="flex gap-2">
                {[{ value: 'lowercase', label: 'lowercase' }, { value: 'uppercase', label: 'UPPERCASE' }].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setCaseFormat(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
                      caseFormat === opt.value
                        ? 'bg-accent text-white border-accent'
                        : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-text-secondary">Hyphens</label>
              <div className="flex gap-2">
                {[{ value: 'hyphens', label: 'With' }, { value: 'no-hyphens', label: 'Without' }].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setHyphenFormat(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border ${
                      hyphenFormat === opt.value
                        ? 'bg-accent text-white border-accent'
                        : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Generate */}
      <button
        onClick={generate}
        disabled={needsNamespace && !name.trim()}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Generate
      </button>

      {/* Output */}
      {uuids.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated UUID{uuids.length > 1 ? 's' : ''} ({uuids.length})
            </label>
            <CopyButton text={allText} />
          </div>
          <div className="bg-surface border border-border-subtle rounded-lg p-4 max-h-80 overflow-y-auto">
            <div className="font-mono text-[13px] text-text-primary space-y-1">
              {uuids.map((uuid, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <span className="select-all">{uuid}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <CopyButton text={uuid} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
