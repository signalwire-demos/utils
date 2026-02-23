import { useState, useRef, useEffect, useCallback } from 'react'

export default function PlaceholderImageTool() {
  const [width, setWidth] = useState(400)
  const [height, setHeight] = useState(300)
  const [bgColor, setBgColor] = useState('#2A2A2E')
  const [textColor, setTextColor] = useState('#8B8B8D')
  const [customText, setCustomText] = useState('')
  const [fontSizeMode, setFontSizeMode] = useState('auto')
  const [customFontSize, setCustomFontSize] = useState(32)
  const canvasRef = useRef(null)

  const displayText = customText || `${width}\u00D7${height}`

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const clampedW = Math.max(1, Math.min(2000, width))
    const clampedH = Math.max(1, Math.min(2000, height))

    canvas.width = clampedW
    canvas.height = clampedH

    const ctx = canvas.getContext('2d')

    // Background
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, clampedW, clampedH)

    // Font size calculation
    let fontSize
    if (fontSizeMode === 'auto') {
      // Scale font to fit nicely within the image
      fontSize = Math.max(12, Math.min(clampedW, clampedH) / 8)
    } else {
      fontSize = Math.max(1, customFontSize)
    }

    // Text
    ctx.fillStyle = textColor
    ctx.font = `${Math.round(fontSize)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Word wrap if text is too wide
    const maxWidth = clampedW * 0.85
    const measured = ctx.measureText(displayText)

    if (measured.width > maxWidth && displayText.includes(' ')) {
      // Simple word wrap
      const words = displayText.split(' ')
      const lines = []
      let currentLine = words[0]

      for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i]
        if (ctx.measureText(testLine).width > maxWidth) {
          lines.push(currentLine)
          currentLine = words[i]
        } else {
          currentLine = testLine
        }
      }
      lines.push(currentLine)

      const lineHeight = fontSize * 1.3
      const startY = clampedH / 2 - ((lines.length - 1) * lineHeight) / 2

      lines.forEach((line, i) => {
        ctx.fillText(line, clampedW / 2, startY + i * lineHeight, maxWidth)
      })
    } else {
      ctx.fillText(displayText, clampedW / 2, clampedH / 2, maxWidth)
    }
  }, [width, height, bgColor, textColor, displayText, fontSizeMode, customFontSize])

  useEffect(() => {
    renderCanvas()
  }, [renderCanvas])

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `placeholder-${width}x${height}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [width, height])

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-4">
        {/* Dimensions */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Width (px)
            </label>
            <input
              type="number"
              min={1}
              max={2000}
              value={width}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10)
                if (!isNaN(v)) setWidth(Math.max(1, Math.min(2000, v)))
              }}
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Height (px)
            </label>
            <input
              type="number"
              min={1}
              max={2000}
              value={height}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10)
                if (!isNaN(v)) setHeight(Math.max(1, Math.min(2000, v)))
              }}
              className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Background color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-10 h-9 rounded border border-border-subtle cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Text color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-10 h-9 rounded border border-border-subtle cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="flex-1 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Text
          </label>
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={`${width}\u00D7${height}`}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Font size */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Font size
          </label>
          <div className="flex items-center gap-3">
            <select
              value={fontSizeMode}
              onChange={(e) => setFontSizeMode(e.target.value)}
              className="bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
            >
              <option value="auto">Auto</option>
              <option value="custom">Custom</option>
            </select>
            {fontSizeMode === 'custom' && (
              <input
                type="number"
                min={1}
                max={500}
                value={customFontSize}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10)
                  if (!isNaN(v)) setCustomFontSize(Math.max(1, Math.min(500, v)))
                }}
                className="w-24 bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
              />
            )}
          </div>
        </div>
      </div>

      {/* Download button */}
      <button
        onClick={handleDownload}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
      >
        Download PNG
      </button>

      {/* Canvas preview */}
      <div className="space-y-2">
        <label className="text-[13px] font-medium text-text-secondary">
          Preview
        </label>
        <div className="bg-surface border border-border-subtle rounded-lg p-4 overflow-auto">
          <canvas
            ref={canvasRef}
            style={{
              maxWidth: '100%',
              height: 'auto',
            }}
          />
        </div>
        <div className="text-[12px] text-text-tertiary">
          {width} &times; {height}px
        </div>
      </div>
    </div>
  )
}
