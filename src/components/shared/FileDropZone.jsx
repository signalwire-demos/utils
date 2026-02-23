import { useState, useCallback, useRef } from 'react'
import { Upload } from 'lucide-react'

export default function FileDropZone({ onFile, accept, className = '' }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer?.files?.[0]
    if (file) onFile(file)
  }, [onFile])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDragging(false)
  }, [])

  const handleChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (file) onFile(file)
  }, [onFile])

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-150 ${
        dragging
          ? 'border-accent bg-accent-muted'
          : 'border-border hover:border-accent/50 hover:bg-elevated'
      } ${className}`}
    >
      <Upload size={20} className="text-text-tertiary mb-2" />
      <p className="text-[13px] text-text-secondary">
        Drop a file here or <span className="text-accent">browse</span>
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
    </div>
  )
}
