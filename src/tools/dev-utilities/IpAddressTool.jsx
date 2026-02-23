import { useState, useMemo } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const PRIVATE_RANGES = [
  { range: '10.0.0.0/8', description: 'Class A private network', from: '10.0.0.0', to: '10.255.255.255' },
  { range: '172.16.0.0/12', description: 'Class B private network', from: '172.16.0.0', to: '172.31.255.255' },
  { range: '192.168.0.0/16', description: 'Class C private network', from: '192.168.0.0', to: '192.168.255.255' },
  { range: '127.0.0.0/8', description: 'Loopback', from: '127.0.0.0', to: '127.255.255.255' },
  { range: '169.254.0.0/16', description: 'Link-local', from: '169.254.0.0', to: '169.254.255.255' },
  { range: '0.0.0.0/8', description: 'Current network', from: '0.0.0.0', to: '0.255.255.255' },
  { range: '224.0.0.0/4', description: 'Multicast', from: '224.0.0.0', to: '239.255.255.255' },
  { range: '240.0.0.0/4', description: 'Reserved (future use)', from: '240.0.0.0', to: '255.255.255.254' },
  { range: '255.255.255.255/32', description: 'Broadcast', from: '255.255.255.255', to: '255.255.255.255' },
]

function isValidIPv4(ip) {
  const parts = ip.split('.')
  if (parts.length !== 4) return false
  return parts.every((p) => {
    const num = Number(p)
    return /^\d{1,3}$/.test(p) && num >= 0 && num <= 255
  })
}

function ipv4ToBinary(ip) {
  return ip
    .split('.')
    .map((octet) => Number(octet).toString(2).padStart(8, '0'))
    .join('.')
}

function ipv4ToNumber(ip) {
  const parts = ip.split('.').map(Number)
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function numberToIPv4(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.')
}

function getIPv4Class(ip) {
  const first = Number(ip.split('.')[0])
  if (first >= 0 && first <= 127) return 'A'
  if (first >= 128 && first <= 191) return 'B'
  if (first >= 192 && first <= 223) return 'C'
  if (first >= 224 && first <= 239) return 'D'
  return 'E'
}

function isPrivateIPv4(ip) {
  const parts = ip.split('.').map(Number)
  if (parts[0] === 10) return true
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true
  if (parts[0] === 192 && parts[1] === 168) return true
  if (parts[0] === 127) return true
  if (parts[0] === 169 && parts[1] === 254) return true
  return false
}

function computeSubnet(ip, cidr) {
  const prefix = parseInt(cidr, 10)
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return null

  const ipNum = ipv4ToNumber(ip)
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const network = (ipNum & mask) >>> 0
  const broadcast = (network | ~mask) >>> 0
  const hostMin = prefix >= 31 ? network : (network + 1) >>> 0
  const hostMax = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0
  const totalHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2

  return {
    networkAddress: numberToIPv4(network),
    broadcastAddress: numberToIPv4(broadcast),
    subnetMask: numberToIPv4(mask),
    hostMin: numberToIPv4(hostMin),
    hostMax: numberToIPv4(hostMax),
    totalHosts,
    prefix,
  }
}

function isValidIPv6(ip) {
  // Basic IPv6 validation
  const expanded = expandIPv6(ip)
  if (!expanded) return false
  const groups = expanded.split(':')
  if (groups.length !== 8) return false
  return groups.every((g) => /^[0-9a-fA-F]{1,4}$/.test(g))
}

function expandIPv6(ip) {
  let addr = ip.trim()

  // Handle :: expansion
  if (addr.includes('::')) {
    const parts = addr.split('::')
    if (parts.length > 2) return null // only one :: allowed

    const left = parts[0] ? parts[0].split(':') : []
    const right = parts[1] ? parts[1].split(':') : []
    const missing = 8 - left.length - right.length

    if (missing < 0) return null

    const middle = Array(missing).fill('0000')
    const all = [...left, ...middle, ...right]
    return all.map((g) => g.padStart(4, '0')).join(':')
  }

  const groups = addr.split(':')
  if (groups.length !== 8) return null

  return groups.map((g) => g.padStart(4, '0')).join(':')
}

export default function IpAddressTool() {
  const [input, setInput] = useState('')
  const [cidr, setCidr] = useState('')

  const analysis = useMemo(() => {
    const trimmed = input.trim()
    if (!trimmed) return null

    // Check for CIDR in the input itself
    let ip = trimmed
    let cidrFromInput = cidr
    if (trimmed.includes('/')) {
      const [ipPart, cidrPart] = trimmed.split('/')
      ip = ipPart
      if (!cidr) cidrFromInput = cidrPart
    }

    // Try IPv4
    if (isValidIPv4(ip)) {
      const binary = ipv4ToBinary(ip)
      const ipClass = getIPv4Class(ip)
      const isPrivate = isPrivateIPv4(ip)
      const subnet = cidrFromInput ? computeSubnet(ip, cidrFromInput) : null

      return {
        version: 4,
        ip,
        binary,
        class: ipClass,
        isPrivate,
        subnet,
      }
    }

    // Try IPv6
    if (isValidIPv6(ip)) {
      const expanded = expandIPv6(ip)
      return {
        version: 6,
        ip,
        fullForm: expanded,
      }
    }

    return { error: 'Invalid IP address format. Enter a valid IPv4 or IPv6 address.' }
  }, [input, cidr])

  return (
    <div className="space-y-6">
      {/* Input section */}
      <div className="space-y-3">
        <div>
          <label className="block text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-1.5">
            IP Address
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter IPv4 (e.g., 192.168.1.1) or IPv6 (e.g., 2001:db8::1)..."
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono"
          />
        </div>

        {analysis && analysis.version === 4 && (
          <div>
            <label className="block text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-1.5">
              CIDR Prefix (optional)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-text-secondary text-[13px] font-mono">/</span>
              <input
                type="text"
                value={cidr}
                onChange={(e) => setCidr(e.target.value)}
                placeholder="24"
                className="w-20 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {analysis && analysis.error && (
        <p className="text-[13px] text-error">{analysis.error}</p>
      )}

      {/* IPv4 Results */}
      {analysis && analysis.version === 4 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoCard label="IP Address" value={analysis.ip} />
            <InfoCard label="Version" value="IPv4" />
            <InfoCard label="Binary" value={analysis.binary} mono />
            <InfoCard label="Class" value={`Class ${analysis.class}`} />
            <InfoCard
              label="Type"
              value={analysis.isPrivate ? 'Private' : 'Public'}
              badge={analysis.isPrivate ? 'private' : 'public'}
            />
            <InfoCard label="Integer" value={String(ipv4ToNumber(analysis.ip))} mono />
          </div>

          {/* Subnet info */}
          {analysis.subnet && (
            <div>
              <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-3">
                Subnet Information (/{analysis.subnet.prefix})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoCard label="Network Address" value={analysis.subnet.networkAddress} mono />
                <InfoCard label="Broadcast Address" value={analysis.subnet.broadcastAddress} mono />
                <InfoCard label="Subnet Mask" value={analysis.subnet.subnetMask} mono />
                <InfoCard label="Total Usable Hosts" value={analysis.subnet.totalHosts.toLocaleString()} />
                <InfoCard label="Host Range" value={`${analysis.subnet.hostMin} - ${analysis.subnet.hostMax}`} mono />
              </div>
            </div>
          )}
        </div>
      )}

      {/* IPv6 Results */}
      {analysis && analysis.version === 6 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <InfoCard label="IP Address" value={analysis.ip} mono />
            <InfoCard label="Version" value="IPv6" />
            <InfoCard label="Full Form" value={analysis.fullForm} mono />
          </div>
        </div>
      )}

      {/* Empty state */}
      {!analysis && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Enter an IP address above to see details
        </div>
      )}

      {/* Common Private Ranges Reference */}
      <div>
        <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-3">
          Common Private / Reserved Ranges
        </h3>
        <div className="rounded-lg border border-border-subtle overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-2 bg-elevated border-b border-border-subtle text-[11px] font-medium text-text-tertiary uppercase tracking-wider">
            <span className="w-40 shrink-0">Range</span>
            <span className="w-44 shrink-0">Address Space</span>
            <span className="flex-1">Description</span>
          </div>
          {PRIVATE_RANGES.map((range, idx) => (
            <div
              key={range.range}
              className={`flex items-center gap-3 px-4 py-2 border-b border-border-subtle last:border-b-0 hover:bg-elevated transition-colors duration-100 ${
                idx % 2 === 0 ? 'bg-surface' : 'bg-surface'
              }`}
            >
              <span className="font-mono text-[12px] text-text-primary w-40 shrink-0">
                {range.range}
              </span>
              <span className="font-mono text-[11px] text-text-secondary w-44 shrink-0">
                {range.from} - {range.to}
              </span>
              <span className="text-[12px] text-text-secondary flex-1">
                {range.description}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function InfoCard({ label, value, mono = false, badge = null }) {
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg p-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">
          {label}
        </span>
        <CopyButton text={value} />
      </div>
      <div className="flex items-center gap-2">
        <p
          className={`text-[14px] text-text-primary break-all ${mono ? 'font-mono' : ''}`}
        >
          {value}
        </p>
        {badge && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium shrink-0 ${
              badge === 'private'
                ? 'bg-yellow-500/15 text-yellow-400'
                : 'bg-green-500/15 text-green-400'
            }`}
          >
            {badge}
          </span>
        )}
      </div>
    </div>
  )
}
