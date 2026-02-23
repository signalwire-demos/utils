import { useState, useEffect } from 'react'
import CopyButton from '../../components/shared/CopyButton'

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
  const toHex = (n) =>
    Math.min(255, Math.max(0, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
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

  return { h: h * 360, s: s * 100, l: l * 100 }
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

function hslToHex(h, s, l) {
  // Normalize hue to 0-360
  h = ((h % 360) + 360) % 360
  const { r, g, b } = hslToRgb(h, s, l)
  return rgbToHex(r, g, b)
}

function getTextColor(hex) {
  const rgb = hexToRgb(hex)
  if (!rgb) return '#EDEDEF'
  // Relative luminance
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  return luminance > 0.5 ? '#111113' : '#EDEDEF'
}

function generatePalettes(baseHex) {
  const rgb = hexToRgb(baseHex)
  if (!rgb) return null

  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b)

  // Complementary: opposite on color wheel (180 degrees)
  const complementary = [
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h + 180, s, l), label: 'Complement' },
  ]

  // Analogous: adjacent +/-30 degrees
  const analogous = [
    { hex: hslToHex(h - 30, s, l), label: '-30\u00B0' },
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h + 30, s, l), label: '+30\u00B0' },
  ]

  // Triadic: 120 degrees apart
  const triadic = [
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h + 120, s, l), label: '+120\u00B0' },
    { hex: hslToHex(h + 240, s, l), label: '+240\u00B0' },
  ]

  // Split-complementary: 150 and 210 degrees
  const splitComplementary = [
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h + 150, s, l), label: '+150\u00B0' },
    { hex: hslToHex(h + 210, s, l), label: '+210\u00B0' },
  ]

  // Tetradic/Square: 90 degrees apart
  const tetradic = [
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h + 90, s, l), label: '+90\u00B0' },
    { hex: hslToHex(h + 180, s, l), label: '+180\u00B0' },
    { hex: hslToHex(h + 270, s, l), label: '+270\u00B0' },
  ]

  // Monochromatic: same hue, vary saturation and lightness (5 shades)
  const monochromatic = [
    { hex: hslToHex(h, Math.min(s, 100), Math.min(l + 30, 95)), label: 'Lightest' },
    { hex: hslToHex(h, Math.min(s, 100), Math.min(l + 15, 85)), label: 'Light' },
    { hex: baseHex, label: 'Base' },
    { hex: hslToHex(h, Math.min(s + 10, 100), Math.max(l - 15, 15)), label: 'Dark' },
    { hex: hslToHex(h, Math.min(s + 15, 100), Math.max(l - 30, 5)), label: 'Darkest' },
  ]

  return {
    complementary,
    analogous,
    triadic,
    splitComplementary,
    tetradic,
    monochromatic,
  }
}

function ColorSwatch({ hex, label }) {
  const textColor = getTextColor(hex)
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="w-full aspect-square rounded-lg border border-border-subtle relative group"
        style={{ backgroundColor: hex }}
      >
        <span
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: textColor }}
        >
          {label}
        </span>
      </div>
      <span className="text-[11px] font-mono text-text-secondary">{hex}</span>
      <CopyButton text={hex} />
    </div>
  )
}

function PaletteRow({ title, colors }) {
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg p-4">
      <h3 className="text-[13px] font-medium text-text-secondary mb-3">{title}</h3>
      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))`,
        }}
      >
        {colors.map((color, i) => (
          <ColorSwatch key={i} hex={color.hex} label={color.label} />
        ))}
      </div>
    </div>
  )
}

export default function ColorPaletteTool() {
  const [colorInput, setColorInput] = useState('#5B5BD6')
  const [palettes, setPalettes] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const trimmed = colorInput.trim()
    if (!trimmed) {
      setPalettes(null)
      setError('')
      return
    }

    // Normalize: add # if missing
    const normalized = trimmed.startsWith('#') ? trimmed : `#${trimmed}`

    const result = generatePalettes(normalized)
    if (result) {
      setPalettes(result)
      setError('')
    } else {
      setError('Invalid hex color. Enter a value like #FF5733 or FF5733.')
      setPalettes(null)
    }
  }, [colorInput])

  const handleColorPicker = (e) => {
    setColorInput(e.target.value)
  }

  const baseHex = colorInput.trim().startsWith('#')
    ? colorInput.trim()
    : `#${colorInput.trim()}`
  const validBase = hexToRgb(baseHex)

  return (
    <div className="space-y-6">
      {/* Input section */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={colorInput}
          onChange={(e) => setColorInput(e.target.value)}
          placeholder="Enter hex color: #5B5BD6"
          className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono focus:outline-none focus:border-accent"
        />
        <input
          type="color"
          value={validBase ? baseHex : '#000000'}
          onChange={handleColorPicker}
          className="w-10 h-10 rounded-lg border border-border-subtle cursor-pointer bg-transparent p-0.5"
          title="Pick a color"
        />
      </div>

      {error && <p className="text-[13px] text-error">{error}</p>}

      {/* Large base color preview */}
      {validBase && (
        <div className="relative">
          <div
            className="w-full h-28 rounded-xl border border-border-subtle"
            style={{ backgroundColor: baseHex }}
          />
          <div
            className="absolute bottom-3 left-4 text-[15px] font-mono font-medium"
            style={{ color: getTextColor(baseHex) }}
          >
            {baseHex.toUpperCase()}
          </div>
        </div>
      )}

      {/* Palette rows */}
      {palettes && (
        <div className="space-y-4">
          <PaletteRow title="Complementary" colors={palettes.complementary} />
          <PaletteRow title="Analogous" colors={palettes.analogous} />
          <PaletteRow title="Triadic" colors={palettes.triadic} />
          <PaletteRow title="Split-Complementary" colors={palettes.splitComplementary} />
          <PaletteRow title="Tetradic / Square" colors={palettes.tetradic} />
          <PaletteRow title="Monochromatic" colors={palettes.monochromatic} />
        </div>
      )}

      {!palettes && !error && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Enter a hex color above to generate palettes
        </div>
      )}
    </div>
  )
}
