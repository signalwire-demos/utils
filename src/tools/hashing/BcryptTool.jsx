import { useState } from 'react'
import bcryptjs from 'bcryptjs'
import { argon2id, scrypt } from 'hash-wasm'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'hash', label: 'Hash' },
  { value: 'verify', label: 'Verify' },
]

const algorithms = [
  { value: 'bcrypt', label: 'bcrypt' },
  { value: 'argon2id', label: 'Argon2id' },
  { value: 'scrypt', label: 'scrypt' },
  { value: 'pbkdf2', label: 'PBKDF2' },
]

function randomBytes(n) {
  const buf = new Uint8Array(n)
  crypto.getRandomValues(buf)
  return buf
}

function bytesToHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16)
  }
  return bytes
}

async function hashBcrypt(password, rounds) {
  const salt = await bcryptjs.genSalt(rounds)
  return bcryptjs.hash(password, salt)
}

async function verifyBcrypt(password, hash) {
  return bcryptjs.compare(password, hash)
}

async function hashArgon2id(password, { memory, iterations, parallelism }) {
  const salt = randomBytes(16)
  return argon2id({
    password,
    salt,
    parallelism,
    iterations,
    memorySize: memory,
    hashLength: 32,
    outputType: 'encoded',
  })
}

async function verifyArgon2id(password, encoded) {
  // Parse encoded: $argon2id$v=19$m=65536,t=3,p=1$<salt>$<hash>
  const parts = encoded.split('$')
  if (parts.length !== 6 || parts[1] !== 'argon2id') {
    throw new Error('Invalid Argon2id hash format')
  }
  const params = Object.fromEntries(parts[3].split(',').map(p => p.split('=')))
  const salt = Uint8Array.from(atob(parts[4].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  const result = await argon2id({
    password,
    salt,
    parallelism: Number(params.p),
    iterations: Number(params.t),
    memorySize: Number(params.m),
    hashLength: 32,
    outputType: 'encoded',
  })
  return result === encoded
}

async function hashScrypt(password, { costFactor, blockSize, parallelism }) {
  const salt = randomBytes(16)
  const hash = await scrypt({
    password,
    salt,
    costFactor,
    blockSize,
    parallelism,
    hashLength: 32,
  })
  // Format: $scrypt$N=cost,r=blockSize,p=parallelism$salt$hash
  const saltB64 = btoa(String.fromCharCode(...salt))
  return `$scrypt$N=${costFactor},r=${blockSize},p=${parallelism}$${saltB64}$${hash}`
}

async function verifyScrypt(password, encoded) {
  const parts = encoded.split('$')
  if (parts.length !== 5 || parts[1] !== 'scrypt') {
    throw new Error('Invalid scrypt hash format')
  }
  const params = Object.fromEntries(parts[2].split(',').map(p => p.split('=')))
  const salt = Uint8Array.from(atob(parts[3]), c => c.charCodeAt(0))
  const expectedHash = parts[4]
  const hash = await scrypt({
    password,
    salt,
    costFactor: Number(params.N),
    blockSize: Number(params.r),
    parallelism: Number(params.p),
    hashLength: 32,
  })
  return hash === expectedHash
}

async function hashPbkdf2(password, { iterations, hashAlgo }) {
  const enc = new TextEncoder()
  const salt = randomBytes(16)
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: hashAlgo },
    key,
    256
  )
  const hashHex = bytesToHex(new Uint8Array(bits))
  const saltHex = bytesToHex(salt)
  return `$pbkdf2-${hashAlgo.toLowerCase()}$i=${iterations}$${saltHex}$${hashHex}`
}

async function verifyPbkdf2(password, encoded) {
  const parts = encoded.split('$')
  if (parts.length !== 5 || !parts[1].startsWith('pbkdf2-')) {
    throw new Error('Invalid PBKDF2 hash format')
  }
  const hashAlgo = parts[1].replace('pbkdf2-', '')
  const iterations = Number(parts[2].split('=')[1])
  const salt = hexToBytes(parts[3])
  const expectedHash = parts[4]
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: hashAlgo },
    key,
    256
  )
  return bytesToHex(new Uint8Array(bits)) === expectedHash
}

const ALGO_DEFAULTS = {
  bcrypt: { rounds: 10 },
  argon2id: { memory: 65536, iterations: 3, parallelism: 1 },
  scrypt: { costFactor: 16384, blockSize: 8, parallelism: 1 },
  pbkdf2: { iterations: 600000, hashAlgo: 'SHA-256' },
}

export default function BcryptTool() {
  const [mode, setMode] = useState('hash')
  const [algo, setAlgo] = useState('bcrypt')
  const [password, setPassword] = useState('')
  const [params, setParams] = useState(ALGO_DEFAULTS)
  const [hashOutput, setHashOutput] = useState('')
  const [hashInput, setHashInput] = useState('')
  const [verifyResult, setVerifyResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function updateParam(algo, key, value) {
    setParams(prev => ({ ...prev, [algo]: { ...prev[algo], [key]: value } }))
  }

  async function handleHash() {
    if (!password) return
    setLoading(true)
    setError('')
    setHashOutput('')
    try {
      let result
      if (algo === 'bcrypt') result = await hashBcrypt(password, params.bcrypt.rounds)
      else if (algo === 'argon2id') result = await hashArgon2id(password, params.argon2id)
      else if (algo === 'scrypt') result = await hashScrypt(password, params.scrypt)
      else if (algo === 'pbkdf2') result = await hashPbkdf2(password, params.pbkdf2)
      setHashOutput(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify() {
    if (!password || !hashInput) return
    setLoading(true)
    setError('')
    setVerifyResult(null)
    try {
      let match
      // Auto-detect algorithm from hash format
      if (hashInput.startsWith('$2')) match = await verifyBcrypt(password, hashInput)
      else if (hashInput.startsWith('$argon2id')) match = await verifyArgon2id(password, hashInput)
      else if (hashInput.startsWith('$scrypt')) match = await verifyScrypt(password, hashInput)
      else if (hashInput.startsWith('$pbkdf2')) match = await verifyPbkdf2(password, hashInput)
      else throw new Error('Unrecognized hash format. Supported prefixes: $2 (bcrypt), $argon2id, $scrypt, $pbkdf2')
      setVerifyResult(match)
    } catch (err) {
      setError(err.message)
      setVerifyResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-[13px] font-medium text-text-secondary">Mode</label>
          <ToggleGroup
            options={modeOptions}
            value={mode}
            onChange={(val) => {
              setMode(val)
              setError('')
              setVerifyResult(null)
              setHashOutput('')
            }}
          />
        </div>
        {mode === 'hash' && (
          <div className="flex items-center gap-2">
            <label className="text-[13px] font-medium text-text-secondary">Algorithm</label>
            <ToggleGroup options={algorithms} value={algo} onChange={setAlgo} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Password</label>
        <CodeEditor
          value={password}
          onChange={setPassword}
          placeholder="Enter password..."
          height="80px"
        />
      </div>

      {mode === 'hash' ? (
        <>
          <AlgoParams algo={algo} params={params} updateParam={updateParam} />

          <button
            onClick={handleHash}
            disabled={loading || !password}
            className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed self-start"
          >
            {loading ? 'Hashing...' : 'Hash Password'}
          </button>

          {error && (
            <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
              {error}
            </div>
          )}

          {hashOutput && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[13px] font-medium text-text-secondary">Hash Output</label>
                <CopyButton text={hashOutput} />
              </div>
              <div className="bg-elevated border border-border-subtle rounded-lg px-4 py-3">
                <code className="text-[13px] text-text-primary break-all font-mono">
                  {hashOutput}
                </code>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Hash <span className="text-text-tertiary font-normal">(algorithm auto-detected from format)</span>
            </label>
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="Paste hash to verify against..."
              className="bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent font-mono"
            />
          </div>

          <button
            onClick={handleVerify}
            disabled={loading || !password || !hashInput}
            className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed self-start"
          >
            {loading ? 'Verifying...' : 'Verify Password'}
          </button>

          {error && (
            <div className="bg-error/10 border border-error/20 rounded-lg px-4 py-3 text-[13px] text-error">
              {error}
            </div>
          )}

          {verifyResult !== null && (
            <div
              className={`flex items-center gap-2 rounded-lg px-4 py-3 text-[13px] font-medium ${
                verifyResult
                  ? 'bg-success/10 border border-success/20 text-success'
                  : 'bg-error/10 border border-error/20 text-error'
              }`}
            >
              <span className="text-base">{verifyResult ? '\u2713' : '\u2717'}</span>
              {verifyResult ? 'Password matches the hash' : 'Password does not match the hash'}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function AlgoParams({ algo, params, updateParam }) {
  if (algo === 'bcrypt') {
    return (
      <ParamSlider
        label="Cost Rounds"
        value={params.bcrypt.rounds}
        min={4} max={16}
        onChange={(v) => updateParam('bcrypt', 'rounds', v)}
      />
    )
  }

  if (algo === 'argon2id') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <ParamSlider
          label="Memory (KB)"
          value={params.argon2id.memory}
          min={1024} max={262144} step={1024}
          display={(v) => v >= 1024 ? `${v / 1024} MB` : `${v} KB`}
          onChange={(v) => updateParam('argon2id', 'memory', v)}
        />
        <ParamSlider
          label="Iterations"
          value={params.argon2id.iterations}
          min={1} max={16}
          onChange={(v) => updateParam('argon2id', 'iterations', v)}
        />
        <ParamSlider
          label="Parallelism"
          value={params.argon2id.parallelism}
          min={1} max={4}
          onChange={(v) => updateParam('argon2id', 'parallelism', v)}
        />
      </div>
    )
  }

  if (algo === 'scrypt') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Cost Factor (N)</label>
          <select
            value={params.scrypt.costFactor}
            onChange={(e) => updateParam('scrypt', 'costFactor', Number(e.target.value))}
            className="bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          >
            {[1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072].map(n => (
              <option key={n} value={n}>{n.toLocaleString()} (2^{Math.log2(n)})</option>
            ))}
          </select>
        </div>
        <ParamSlider
          label="Block Size (r)"
          value={params.scrypt.blockSize}
          min={1} max={16}
          onChange={(v) => updateParam('scrypt', 'blockSize', v)}
        />
        <ParamSlider
          label="Parallelism (p)"
          value={params.scrypt.parallelism}
          min={1} max={4}
          onChange={(v) => updateParam('scrypt', 'parallelism', v)}
        />
      </div>
    )
  }

  if (algo === 'pbkdf2') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Iterations ({params.pbkdf2.iterations.toLocaleString()})
          </label>
          <input
            type="range"
            min={10000} max={1000000} step={10000}
            value={params.pbkdf2.iterations}
            onChange={(e) => updateParam('pbkdf2', 'iterations', Number(e.target.value))}
            className="accent-accent"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">Hash Function</label>
          <select
            value={params.pbkdf2.hashAlgo}
            onChange={(e) => updateParam('pbkdf2', 'hashAlgo', e.target.value)}
            className="bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          >
            {['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  return null
}

function ParamSlider({ label, value, min, max, step = 1, display, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-text-secondary">
        {label} ({display ? display(value) : value})
      </label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min} max={max} step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-accent"
        />
      </div>
    </div>
  )
}
