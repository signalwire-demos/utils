import { useState, useEffect, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

function hexToRgb(hex) {
  let h = hex.replace(/^#/, '')
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  }
  if (h.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(h)) return null
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  }
}

function rgbToHex(r, g, b) {
  const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

function hslToRgb(h, s, l) {
  h /= 360
  s /= 100
  l /= 100

  if (s === 0) {
    const val = Math.round(l * 255)
    return { r: val, g: val, b: val }
  }

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  }
}

function rgbToHsb(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  const s = max === 0 ? 0 : d / max
  const br = max

  if (max !== min) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    b: Math.round(br * 100),
  }
}

function _hsbToRgb(h, s, b) {
  h /= 360
  s /= 100
  b /= 100

  const i = Math.floor(h * 6)
  const f = h * 6 - i
  const p = b * (1 - s)
  const q = b * (1 - f * s)
  const t = b * (1 - (1 - f) * s)

  let r, g, bl
  switch (i % 6) {
    case 0: r = b; g = t; bl = p; break
    case 1: r = q; g = b; bl = p; break
    case 2: r = p; g = b; bl = t; break
    case 3: r = p; g = q; bl = b; break
    case 4: r = t; g = p; bl = b; break
    case 5: r = b; g = p; bl = q; break
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(bl * 255),
  }
}

function parseColorInput(input) {
  const trimmed = input.trim()
  if (!trimmed) return null

  // Try HEX (#RGB or #RRGGBB)
  const hexMatch = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)
  if (hexMatch) {
    const rgb = hexToRgb(hexMatch[1])
    if (rgb) return rgb
  }

  // Try rgb(r, g, b)
  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i)
  if (rgbMatch) {
    return {
      r: clamp(parseInt(rgbMatch[1], 10), 0, 255),
      g: clamp(parseInt(rgbMatch[2], 10), 0, 255),
      b: clamp(parseInt(rgbMatch[3], 10), 0, 255),
    }
  }

  // Try hsl(h, s%, l%)
  const hslMatch = trimmed.match(/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*(?:,\s*[\d.]+\s*)?\)$/i)
  if (hslMatch) {
    const h = clamp(parseInt(hslMatch[1], 10), 0, 360)
    const s = clamp(parseInt(hslMatch[2], 10), 0, 100)
    const l = clamp(parseInt(hslMatch[3], 10), 0, 100)
    return hslToRgb(h, s, l)
  }

  return null
}

export default function ColorConverterTool() {
  const [input, setInput] = useState('')
  const [rgb, setRgb] = useState(null)
  const [error, setError] = useState('')

  const updateFromRgb = useCallback((rgbVal) => {
    setRgb(rgbVal)
    setError('')
  }, [])

  useEffect(() => {
    if (!input.trim()) {
      setRgb(null)
      setError('')
      return
    }

    const parsed = parseColorInput(input)
    if (parsed) {
      updateFromRgb(parsed)
    } else {
      setError('Invalid color format. Try #RRGGBB, rgb(r,g,b), or hsl(h,s%,l%)')
      setRgb(null)
    }
  }, [input, updateFromRgb])

  const handleColorPicker = (e) => {
    const hex = e.target.value
    setInput(hex)
  }

  const hex = rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : ''
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null
  const hsb = rgb ? rgbToHsb(rgb.r, rgb.g, rgb.b) : null

  const hexString = hex
  const rgbString = rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : ''
  const hslString = hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : ''
  const hsbString = hsb ? `hsb(${hsb.h}, ${hsb.s}%, ${hsb.b}%)` : ''

  const pickerValue = hex || '#000000'

  return (
    <div className="space-y-6">
      {/* Input section */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter color: #FF5733, rgb(255,87,51), hsl(11,100%,60%)..."
          className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
        />
        <input
          type="color"
          value={pickerValue}
          onChange={handleColorPicker}
          className="w-10 h-10 rounded-lg border border-border-subtle cursor-pointer bg-transparent p-0.5"
          title="Pick a color"
        />
      </div>

      {error && (
        <p className="text-[13px] text-error">{error}</p>
      )}

      {/* Color preview swatch */}
      {rgb && (
        <div
          className="w-full h-32 rounded-xl border border-border-subtle"
          style={{ backgroundColor: hexString }}
        />
      )}

      {/* Conversion cards */}
      {rgb && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* HEX Card */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">HEX</span>
              <CopyButton text={hexString} />
            </div>
            <p className="text-[15px] font-mono text-text-primary">{hexString}</p>
          </div>

          {/* RGB Card */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">RGB</span>
              <CopyButton text={rgbString} />
            </div>
            <p className="text-[15px] font-mono text-text-primary">{rgbString}</p>
            <div className="mt-2 flex gap-3 text-[12px] text-text-secondary font-mono">
              <span>R: {rgb.r}</span>
              <span>G: {rgb.g}</span>
              <span>B: {rgb.b}</span>
            </div>
          </div>

          {/* HSL Card */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">HSL</span>
              <CopyButton text={hslString} />
            </div>
            <p className="text-[15px] font-mono text-text-primary">{hslString}</p>
            <div className="mt-2 flex gap-3 text-[12px] text-text-secondary font-mono">
              <span>H: {hsl.h}°</span>
              <span>S: {hsl.s}%</span>
              <span>L: {hsl.l}%</span>
            </div>
          </div>

          {/* HSB Card */}
          <div className="bg-elevated border border-border-subtle rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider">HSB</span>
              <CopyButton text={hsbString} />
            </div>
            <p className="text-[15px] font-mono text-text-primary">{hsbString}</p>
            <div className="mt-2 flex gap-3 text-[12px] text-text-secondary font-mono">
              <span>H: {hsb.h}°</span>
              <span>S: {hsb.s}%</span>
              <span>B: {hsb.b}%</span>
            </div>
          </div>
        </div>
      )}

      {!rgb && !error && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Enter a color value above to see conversions
        </div>
      )}
    </div>
  )
}
