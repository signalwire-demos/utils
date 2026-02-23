import { useState, useCallback, useRef, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'

function computeBBox(pathD) {
  if (!pathD?.trim()) return null

  try {
    // Create an offscreen SVG to measure the path
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    svg.style.position = 'absolute'
    svg.style.visibility = 'hidden'
    document.body.appendChild(svg)

    const path = document.createElementNS(ns, 'path')
    path.setAttribute('d', pathD)
    svg.appendChild(path)

    const bbox = path.getBBox()
    document.body.removeChild(svg)

    if (bbox.width === 0 && bbox.height === 0 && bbox.x === 0 && bbox.y === 0) {
      return null
    }

    return {
      x: bbox.x,
      y: bbox.y,
      width: bbox.width,
      height: bbox.height,
    }
  } catch {
    return null
  }
}

function buildViewBox(bbox, padding = 20) {
  if (!bbox) return '0 0 200 200'
  const x = bbox.x - padding
  const y = bbox.y - padding
  const w = bbox.width + padding * 2
  const h = bbox.height + padding * 2
  return `${x} ${y} ${w} ${h}`
}

function GridPattern({ bbox }) {
  if (!bbox) {
    return (
      <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1F1F23" strokeWidth="0.5" />
      </pattern>
    )
  }

  const step = Math.max(1, Math.pow(10, Math.floor(Math.log10(Math.max(bbox.width, bbox.height, 1))) - 1))
  const majorStep = step * 10

  return (
    <>
      <pattern id="grid-minor" width={step} height={step} patternUnits="userSpaceOnUse">
        <path d={`M ${step} 0 L 0 0 0 ${step}`} fill="none" stroke="#1F1F23" strokeWidth="0.3" />
      </pattern>
      <pattern id="grid-major" width={majorStep} height={majorStep} patternUnits="userSpaceOnUse">
        <rect width={majorStep} height={majorStep} fill="url(#grid-minor)" />
        <path d={`M ${majorStep} 0 L 0 0 0 ${majorStep}`} fill="none" stroke="#2A2A2E" strokeWidth="0.6" />
      </pattern>
    </>
  )
}

export default function SvgPathVisualizerTool() {
  const [pathD, setPathD] = useState('M10 80 C 40 10, 65 10, 95 80 S 150 150, 180 80')
  const [zoom, setZoom] = useState(1)
  const [bbox, setBBox] = useState(null)
  const [pathError, setPathError] = useState('')
  const svgContainerRef = useRef(null)

  useEffect(() => {
    if (!pathD.trim()) {
      setBBox(null)
      setPathError('')
      return
    }

    // Debounce the computation slightly
    const timer = setTimeout(() => {
      const computed = computeBBox(pathD)
      if (computed) {
        setBBox(computed)
        setPathError('')
      } else if (pathD.trim()) {
        setPathError('Could not parse path. Check your SVG path syntax.')
        setBBox(null)
      }
    }, 150)

    return () => clearTimeout(timer)
  }, [pathD])

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(z * 1.5, 10))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(z / 1.5, 0.1))
  }, [])

  const handleZoomReset = useCallback(() => {
    setZoom(1)
  }, [])

  const viewBox = buildViewBox(bbox, 20)
  const gridFill = bbox ? 'url(#grid-major)' : 'url(#grid)'

  const svgSize = 500 * zoom

  return (
    <div className="space-y-5">
      {/* Path input */}
      <div className="space-y-1.5">
        <label className="text-[13px] font-medium text-text-secondary">
          SVG Path (d attribute)
        </label>
        <CodeEditor
          value={pathD}
          onChange={setPathD}
          language="xml"
          placeholder='Enter an SVG path d attribute, e.g. "M10 80 C 40 10, 65 10, 95 80"'
          height="80px"
        />
      </div>

      {pathError && (
        <div className="text-[13px] text-error">{pathError}</div>
      )}

      {/* Zoom controls */}
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-medium text-text-secondary mr-1">Zoom:</span>
        <button
          onClick={handleZoomOut}
          className="bg-elevated border border-border-subtle hover:border-accent text-text-primary w-8 h-8 rounded-lg text-[15px] font-medium transition-colors duration-150 flex items-center justify-center"
        >
          -
        </button>
        <button
          onClick={handleZoomReset}
          className="bg-elevated border border-border-subtle hover:border-accent text-text-secondary px-3 h-8 rounded-lg text-[12px] font-medium transition-colors duration-150"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={handleZoomIn}
          className="bg-elevated border border-border-subtle hover:border-accent text-text-primary w-8 h-8 rounded-lg text-[15px] font-medium transition-colors duration-150 flex items-center justify-center"
        >
          +
        </button>
      </div>

      {/* SVG display */}
      <div
        ref={svgContainerRef}
        className="bg-surface border border-border-subtle rounded-lg overflow-auto"
        style={{ maxHeight: '600px' }}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={viewBox}
          xmlns="http://www.w3.org/2000/svg"
          className="block"
        >
          <defs>
            <GridPattern bbox={bbox} />
          </defs>

          {/* Grid background */}
          <rect
            x={viewBox.split(' ')[0]}
            y={viewBox.split(' ')[1]}
            width={viewBox.split(' ')[2]}
            height={viewBox.split(' ')[3]}
            fill={gridFill}
          />

          {/* Origin crosshair */}
          <line
            x1={viewBox.split(' ')[0]}
            y1="0"
            x2={parseFloat(viewBox.split(' ')[0]) + parseFloat(viewBox.split(' ')[2])}
            y2="0"
            stroke="#5C5C5E"
            strokeWidth="0.5"
            strokeDasharray="4,4"
          />
          <line
            x1="0"
            y1={viewBox.split(' ')[1]}
            x2="0"
            y2={parseFloat(viewBox.split(' ')[1]) + parseFloat(viewBox.split(' ')[3])}
            stroke="#5C5C5E"
            strokeWidth="0.5"
            strokeDasharray="4,4"
          />

          {/* Rendered path */}
          {pathD.trim() && !pathError && (
            <path
              d={pathD}
              fill="none"
              stroke="#5B5BD6"
              strokeWidth={Math.max(1, (parseFloat(viewBox.split(' ')[2]) || 200) / 250)}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Bounding box outline */}
          {bbox && (
            <rect
              x={bbox.x}
              y={bbox.y}
              width={bbox.width}
              height={bbox.height}
              fill="none"
              stroke="#5B5BD6"
              strokeWidth={Math.max(0.5, (parseFloat(viewBox.split(' ')[2]) || 200) / 500)}
              strokeDasharray="4,2"
              opacity="0.35"
            />
          )}
        </svg>
      </div>

      {/* Bounding box info */}
      {bbox && (
        <div className="bg-elevated border border-border-subtle rounded-lg p-3 space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Bounding Box
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-[12px] text-text-tertiary">X</span>
              <p className="text-[13px] font-mono text-text-primary">{Math.round(bbox.x * 100) / 100}</p>
            </div>
            <div>
              <span className="text-[12px] text-text-tertiary">Y</span>
              <p className="text-[13px] font-mono text-text-primary">{Math.round(bbox.y * 100) / 100}</p>
            </div>
            <div>
              <span className="text-[12px] text-text-tertiary">Width</span>
              <p className="text-[13px] font-mono text-text-primary">{Math.round(bbox.width * 100) / 100}</p>
            </div>
            <div>
              <span className="text-[12px] text-text-tertiary">Height</span>
              <p className="text-[13px] font-mono text-text-primary">{Math.round(bbox.height * 100) / 100}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
