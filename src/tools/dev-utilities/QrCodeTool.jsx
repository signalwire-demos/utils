import { useState, useCallback, useRef, useMemo } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import CopyButton from '../../components/shared/CopyButton'
import ToggleGroup from '../../components/shared/ToggleGroup'

const ERROR_LEVELS = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
]

const QR_TYPES = [
  { value: 'text', label: 'Text / URL' },
  { value: 'wifi', label: 'WiFi' },
  { value: 'vcard', label: 'vCard' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'sms', label: 'SMS' },
  { value: 'event', label: 'Event' },
]

const WIFI_ENCRYPTIONS = [
  { value: 'WPA', label: 'WPA/WPA2' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'None' },
]

function escapeWifi(str) {
  return str.replace(/([\\;,":.])/g, '\\$1')
}

function formatDateForVEvent(dateStr, timeStr) {
  if (!dateStr) return ''
  const d = dateStr.replace(/-/g, '')
  if (timeStr) {
    const t = timeStr.replace(/:/g, '')
    return `${d}T${t}00`
  }
  return d
}

function buildQrData(type, fields) {
  switch (type) {
    case 'text':
      return fields.text || ''

    case 'wifi': {
      const parts = [`WIFI:T:${fields.wifiEncryption}`]
      parts.push(`S:${escapeWifi(fields.wifiSsid || '')}`)
      if (fields.wifiEncryption !== 'nopass') {
        parts.push(`P:${escapeWifi(fields.wifiPassword || '')}`)
      }
      if (fields.wifiHidden) {
        parts.push('H:true')
      }
      return parts.join(';') + ';;'
    }

    case 'vcard': {
      const lines = ['BEGIN:VCARD', 'VERSION:3.0']
      if (fields.vcardFirst || fields.vcardLast) {
        lines.push(`N:${fields.vcardLast || ''};${fields.vcardFirst || ''};;;`)
        lines.push(`FN:${[fields.vcardFirst, fields.vcardLast].filter(Boolean).join(' ')}`)
      }
      if (fields.vcardOrg) lines.push(`ORG:${fields.vcardOrg}`)
      if (fields.vcardTitle) lines.push(`TITLE:${fields.vcardTitle}`)
      if (fields.vcardPhone) lines.push(`TEL;TYPE=CELL:${fields.vcardPhone}`)
      if (fields.vcardWork) lines.push(`TEL;TYPE=WORK:${fields.vcardWork}`)
      if (fields.vcardEmail) lines.push(`EMAIL:${fields.vcardEmail}`)
      if (fields.vcardUrl) lines.push(`URL:${fields.vcardUrl}`)
      if (fields.vcardAddress) lines.push(`ADR:;;${fields.vcardAddress};;;;`)
      if (fields.vcardNote) lines.push(`NOTE:${fields.vcardNote}`)
      lines.push('END:VCARD')
      return lines.join('\n')
    }

    case 'email': {
      let str = `mailto:${fields.emailTo || ''}`
      const params = []
      if (fields.emailSubject) params.push(`subject=${encodeURIComponent(fields.emailSubject)}`)
      if (fields.emailBody) params.push(`body=${encodeURIComponent(fields.emailBody)}`)
      if (fields.emailCc) params.push(`cc=${encodeURIComponent(fields.emailCc)}`)
      if (fields.emailBcc) params.push(`bcc=${encodeURIComponent(fields.emailBcc)}`)
      if (params.length) str += '?' + params.join('&')
      return str
    }

    case 'phone':
      return `tel:${fields.phone || ''}`

    case 'sms': {
      let str = `smsto:${fields.smsTo || ''}`
      if (fields.smsBody) str += `:${fields.smsBody}`
      return str
    }

    case 'event': {
      const lines = ['BEGIN:VEVENT']
      if (fields.eventTitle) lines.push(`SUMMARY:${fields.eventTitle}`)
      if (fields.eventLocation) lines.push(`LOCATION:${fields.eventLocation}`)
      if (fields.eventDescription) lines.push(`DESCRIPTION:${fields.eventDescription}`)
      const dtStart = formatDateForVEvent(fields.eventStartDate, fields.eventStartTime)
      const dtEnd = formatDateForVEvent(fields.eventEndDate, fields.eventEndTime)
      if (dtStart) lines.push(`DTSTART:${dtStart}`)
      if (dtEnd) lines.push(`DTEND:${dtEnd}`)
      lines.push('END:VEVENT')
      return lines.join('\n')
    }

    default:
      return ''
  }
}

const inputClass = 'w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150'
const labelClass = 'block text-[13px] font-medium text-text-secondary mb-1.5'

function TextFields({ fields, update }) {
  return (
    <div>
      <label className={labelClass}>Text or URL</label>
      <input
        type="text"
        value={fields.text || ''}
        onChange={(e) => update('text', e.target.value)}
        placeholder="Enter text or URL to encode..."
        className={inputClass}
      />
    </div>
  )
}

function WifiFields({ fields, update }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className={labelClass}>Network Name (SSID)</label>
        <input
          type="text"
          value={fields.wifiSsid || ''}
          onChange={(e) => update('wifiSsid', e.target.value)}
          placeholder="MyNetwork"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Encryption</label>
        <ToggleGroup
          options={WIFI_ENCRYPTIONS}
          value={fields.wifiEncryption || 'WPA'}
          onChange={(v) => update('wifiEncryption', v)}
        />
      </div>
      <div>
        <label className={labelClass}>Password</label>
        <input
          type="text"
          value={fields.wifiPassword || ''}
          onChange={(e) => update('wifiPassword', e.target.value)}
          placeholder="Password"
          className={inputClass}
          disabled={fields.wifiEncryption === 'nopass'}
        />
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={fields.wifiHidden || false}
            onChange={(e) => update('wifiHidden', e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-secondary">Hidden network</span>
        </label>
      </div>
    </div>
  )
}

function VcardFields({ fields, update }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className={labelClass}>First Name</label>
        <input type="text" value={fields.vcardFirst || ''} onChange={(e) => update('vcardFirst', e.target.value)} placeholder="John" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Last Name</label>
        <input type="text" value={fields.vcardLast || ''} onChange={(e) => update('vcardLast', e.target.value)} placeholder="Doe" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Organization</label>
        <input type="text" value={fields.vcardOrg || ''} onChange={(e) => update('vcardOrg', e.target.value)} placeholder="Acme Inc." className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Job Title</label>
        <input type="text" value={fields.vcardTitle || ''} onChange={(e) => update('vcardTitle', e.target.value)} placeholder="Software Engineer" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Mobile Phone</label>
        <input type="tel" value={fields.vcardPhone || ''} onChange={(e) => update('vcardPhone', e.target.value)} placeholder="+1 555-123-4567" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Work Phone</label>
        <input type="tel" value={fields.vcardWork || ''} onChange={(e) => update('vcardWork', e.target.value)} placeholder="+1 555-987-6543" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Email</label>
        <input type="email" value={fields.vcardEmail || ''} onChange={(e) => update('vcardEmail', e.target.value)} placeholder="john@example.com" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Website</label>
        <input type="url" value={fields.vcardUrl || ''} onChange={(e) => update('vcardUrl', e.target.value)} placeholder="https://example.com" className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Address</label>
        <input type="text" value={fields.vcardAddress || ''} onChange={(e) => update('vcardAddress', e.target.value)} placeholder="123 Main St, City, State 12345" className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Note</label>
        <input type="text" value={fields.vcardNote || ''} onChange={(e) => update('vcardNote', e.target.value)} placeholder="Optional note..." className={inputClass} />
      </div>
    </div>
  )
}

function EmailFields({ fields, update }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className={labelClass}>To</label>
        <input type="email" value={fields.emailTo || ''} onChange={(e) => update('emailTo', e.target.value)} placeholder="recipient@example.com" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Subject</label>
        <input type="text" value={fields.emailSubject || ''} onChange={(e) => update('emailSubject', e.target.value)} placeholder="Email subject..." className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>CC</label>
        <input type="email" value={fields.emailCc || ''} onChange={(e) => update('emailCc', e.target.value)} placeholder="cc@example.com" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>BCC</label>
        <input type="email" value={fields.emailBcc || ''} onChange={(e) => update('emailBcc', e.target.value)} placeholder="bcc@example.com" className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Body</label>
        <textarea
          value={fields.emailBody || ''}
          onChange={(e) => update('emailBody', e.target.value)}
          placeholder="Email body..."
          rows={3}
          className={inputClass + ' resize-y'}
        />
      </div>
    </div>
  )
}

function PhoneFields({ fields, update }) {
  return (
    <div>
      <label className={labelClass}>Phone Number</label>
      <input type="tel" value={fields.phone || ''} onChange={(e) => update('phone', e.target.value)} placeholder="+1 555-123-4567" className={inputClass} />
    </div>
  )
}

function SmsFields({ fields, update }) {
  return (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Phone Number</label>
        <input type="tel" value={fields.smsTo || ''} onChange={(e) => update('smsTo', e.target.value)} placeholder="+1 555-123-4567" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Message</label>
        <textarea
          value={fields.smsBody || ''}
          onChange={(e) => update('smsBody', e.target.value)}
          placeholder="Pre-filled message..."
          rows={3}
          className={inputClass + ' resize-y'}
        />
      </div>
    </div>
  )
}

function EventFields({ fields, update }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className={labelClass}>Event Title</label>
        <input type="text" value={fields.eventTitle || ''} onChange={(e) => update('eventTitle', e.target.value)} placeholder="Team Meeting" className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Start Date</label>
        <input type="date" value={fields.eventStartDate || ''} onChange={(e) => update('eventStartDate', e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Start Time</label>
        <input type="time" value={fields.eventStartTime || ''} onChange={(e) => update('eventStartTime', e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>End Date</label>
        <input type="date" value={fields.eventEndDate || ''} onChange={(e) => update('eventEndDate', e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>End Time</label>
        <input type="time" value={fields.eventEndTime || ''} onChange={(e) => update('eventEndTime', e.target.value)} className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Location</label>
        <input type="text" value={fields.eventLocation || ''} onChange={(e) => update('eventLocation', e.target.value)} placeholder="123 Conference Rd" className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelClass}>Description</label>
        <textarea
          value={fields.eventDescription || ''}
          onChange={(e) => update('eventDescription', e.target.value)}
          placeholder="Event details..."
          rows={2}
          className={inputClass + ' resize-y'}
        />
      </div>
    </div>
  )
}

const TYPE_FIELDS = {
  text: TextFields,
  wifi: WifiFields,
  vcard: VcardFields,
  email: EmailFields,
  phone: PhoneFields,
  sms: SmsFields,
  event: EventFields,
}

export default function QrCodeTool() {
  const [qrType, setQrType] = useState('text')
  const [fields, setFields] = useState({ wifiEncryption: 'WPA' })
  const [size, setSize] = useState(256)
  const [errorLevel, setErrorLevel] = useState('M')
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#FFFFFF')
  const qrRef = useRef(null)

  const update = useCallback((key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }, [])

  const qrData = useMemo(() => buildQrData(qrType, fields), [qrType, fields])

  const handleDownload = useCallback(() => {
    if (!qrRef.current) return
    const svgElement = qrRef.current.querySelector('svg')
    if (!svgElement) return

    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(svgElement)
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'qrcode.svg'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [])

  const handleDownloadPng = useCallback(() => {
    if (!qrRef.current) return
    const svgElement = qrRef.current.querySelector('svg')
    if (!svgElement) return

    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(svgElement)
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)

      canvas.toBlob((blob) => {
        const pngUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = pngUrl
        link.download = 'qrcode.png'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(pngUrl)
      })
    }
    img.src = url
  }, [size])

  const FieldComponent = TYPE_FIELDS[qrType]

  return (
    <div className="space-y-6">
      {/* Type Selector */}
      <div className="flex flex-wrap gap-1.5">
        {QR_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setQrType(t.value)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors duration-150 border ${
              qrType === t.value
                ? 'bg-accent text-white border-accent'
                : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Dynamic Fields */}
      <FieldComponent fields={fields} update={update} />

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className={labelClass}>Size: {size}px</label>
          <input
            type="range"
            min={128}
            max={512}
            step={8}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="flex justify-between text-[11px] text-text-tertiary mt-0.5">
            <span>128</span>
            <span>512</span>
          </div>
        </div>

        <div>
          <label className={labelClass}>Error Correction</label>
          <select
            value={errorLevel}
            onChange={(e) => setErrorLevel(e.target.value)}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
          >
            {ERROR_LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Foreground</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-8 h-8 rounded border border-border-subtle cursor-pointer bg-transparent p-0.5"
            />
            <input
              type="text"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary font-mono focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Background</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-8 h-8 rounded border border-border-subtle cursor-pointer bg-transparent p-0.5"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary font-mono focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        </div>
      </div>

      {/* Encoded Data Preview */}
      {qrData && qrType !== 'text' && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className={labelClass + ' mb-0'}>Encoded Data</label>
            <CopyButton text={qrData} />
          </div>
          <pre className="bg-elevated border border-border-subtle rounded-lg px-4 py-3 text-[12px] font-mono text-text-secondary whitespace-pre-wrap break-all max-h-[120px] overflow-auto">
            {qrData}
          </pre>
        </div>
      )}

      {/* QR Code Preview */}
      {qrData ? (
        <div className="flex flex-col items-center gap-4">
          <div
            ref={qrRef}
            className="bg-white rounded-xl p-6 border border-border-subtle inline-flex"
          >
            <QRCodeSVG
              value={qrData}
              size={size}
              level={errorLevel}
              fgColor={fgColor}
              bgColor={bgColor}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
            >
              Download SVG
            </button>
            <button
              onClick={handleDownloadPng}
              className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
            >
              Download PNG
            </button>
            <CopyButton text={qrData} />
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Fill in the fields above to generate a QR code
        </div>
      )}
    </div>
  )
}
