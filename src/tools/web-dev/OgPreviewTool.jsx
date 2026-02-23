import { useState, useEffect } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

function generateMetaTags(fields) {
  const lines = []

  if (fields.ogTitle) {
    lines.push(`<meta property="og:title" content="${escapeAttr(fields.ogTitle)}" />`)
  }
  if (fields.ogDescription) {
    lines.push(`<meta property="og:description" content="${escapeAttr(fields.ogDescription)}" />`)
  }
  if (fields.ogImage) {
    lines.push(`<meta property="og:image" content="${escapeAttr(fields.ogImage)}" />`)
  }
  if (fields.ogSiteName) {
    lines.push(`<meta property="og:site_name" content="${escapeAttr(fields.ogSiteName)}" />`)
  }
  if (fields.ogType) {
    lines.push(`<meta property="og:type" content="${escapeAttr(fields.ogType)}" />`)
  }
  if (fields.ogUrl) {
    lines.push(`<meta property="og:url" content="${escapeAttr(fields.ogUrl)}" />`)
  }

  // Twitter card
  lines.push(`<meta name="twitter:card" content="${escapeAttr(fields.twitterCard)}" />`)
  if (fields.ogTitle) {
    lines.push(`<meta name="twitter:title" content="${escapeAttr(fields.ogTitle)}" />`)
  }
  if (fields.ogDescription) {
    lines.push(`<meta name="twitter:description" content="${escapeAttr(fields.ogDescription)}" />`)
  }
  if (fields.ogImage) {
    lines.push(`<meta name="twitter:image" content="${escapeAttr(fields.ogImage)}" />`)
  }

  return lines.join('\n')
}

function escapeAttr(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function truncate(str, max) {
  if (!str) return ''
  return str.length > max ? str.slice(0, max) + '...' : str
}

function extractDomain(url) {
  if (!url) return 'example.com'
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`)
    return u.hostname
  } catch {
    return url.split('/')[0] || 'example.com'
  }
}

function FacebookPreview({ fields }) {
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg overflow-hidden">
      <h4 className="px-3 py-2 text-[12px] font-medium text-text-tertiary uppercase tracking-wider border-b border-border-subtle">
        Facebook / LinkedIn
      </h4>
      <div className="bg-[#242526] rounded-b-lg overflow-hidden">
        {/* Image area */}
        {fields.ogImage ? (
          <div className="w-full aspect-[1.91/1] bg-[#3a3b3c] overflow-hidden">
            <img
              src={fields.ogImage}
              alt="OG Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          </div>
        ) : (
          <div className="w-full aspect-[1.91/1] bg-[#3a3b3c] flex items-center justify-center">
            <span className="text-[#8a8d91] text-[13px]">No image provided</span>
          </div>
        )}
        {/* Text content */}
        <div className="px-3 py-2.5 border-t border-[#3a3b3c]">
          <p className="text-[12px] text-[#8a8d91] uppercase tracking-wide">
            {fields.ogSiteName || extractDomain(fields.ogUrl)}
          </p>
          <h3 className="text-[16px] font-semibold text-[#e4e6eb] leading-tight mt-0.5">
            {truncate(fields.ogTitle || 'Page Title', 65)}
          </h3>
          {fields.ogDescription && (
            <p className="text-[14px] text-[#8a8d91] mt-0.5 leading-snug">
              {truncate(fields.ogDescription, 155)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function TwitterPreview({ fields }) {
  const isLargeImage = fields.twitterCard === 'summary_large_image'

  if (isLargeImage) {
    return (
      <div className="bg-elevated border border-border-subtle rounded-lg overflow-hidden">
        <h4 className="px-3 py-2 text-[12px] font-medium text-text-tertiary uppercase tracking-wider border-b border-border-subtle">
          Twitter / X
        </h4>
        <div className="bg-[#15202b] rounded-b-lg overflow-hidden">
          {/* Large image */}
          {fields.ogImage ? (
            <div className="w-full aspect-[2/1] bg-[#1d2d3d] overflow-hidden">
              <img
                src={fields.ogImage}
                alt="Twitter Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none'
                }}
              />
            </div>
          ) : (
            <div className="w-full aspect-[2/1] bg-[#1d2d3d] flex items-center justify-center">
              <span className="text-[#8899a6] text-[13px]">No image provided</span>
            </div>
          )}
          <div className="px-3 py-2.5 border-t border-[#38444d]">
            <p className="text-[13px] text-[#8899a6]">
              {extractDomain(fields.ogUrl)}
            </p>
            <h3 className="text-[15px] font-bold text-[#d9d9d9] leading-tight mt-0.5">
              {truncate(fields.ogTitle || 'Page Title', 70)}
            </h3>
            {fields.ogDescription && (
              <p className="text-[14px] text-[#8899a6] mt-0.5 leading-snug">
                {truncate(fields.ogDescription, 125)}
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Summary card (small image on left)
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg overflow-hidden">
      <h4 className="px-3 py-2 text-[12px] font-medium text-text-tertiary uppercase tracking-wider border-b border-border-subtle">
        Twitter / X
      </h4>
      <div className="bg-[#15202b] rounded-b-lg overflow-hidden">
        <div className="flex border border-[#38444d] rounded-xl m-3 overflow-hidden">
          {/* Small square image */}
          {fields.ogImage ? (
            <div className="w-[130px] min-h-[130px] bg-[#1d2d3d] flex-shrink-0 overflow-hidden">
              <img
                src={fields.ogImage}
                alt="Twitter Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none'
                }}
              />
            </div>
          ) : (
            <div className="w-[130px] min-h-[130px] bg-[#1d2d3d] flex-shrink-0 flex items-center justify-center">
              <span className="text-[#8899a6] text-[11px]">No image</span>
            </div>
          )}
          <div className="px-3 py-2.5 flex flex-col justify-center min-w-0">
            <p className="text-[13px] text-[#8899a6] truncate">
              {extractDomain(fields.ogUrl)}
            </p>
            <h3 className="text-[15px] font-bold text-[#d9d9d9] leading-tight mt-0.5 line-clamp-2">
              {truncate(fields.ogTitle || 'Page Title', 70)}
            </h3>
            {fields.ogDescription && (
              <p className="text-[14px] text-[#8899a6] mt-0.5 leading-snug line-clamp-2">
                {truncate(fields.ogDescription, 100)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function GooglePreview({ fields }) {
  const displayUrl = fields.ogUrl || 'https://example.com'
  const displayDomain = extractDomain(fields.ogUrl)

  return (
    <div className="bg-elevated border border-border-subtle rounded-lg overflow-hidden">
      <h4 className="px-3 py-2 text-[12px] font-medium text-text-tertiary uppercase tracking-wider border-b border-border-subtle">
        Google Search
      </h4>
      <div className="bg-[#202124] rounded-b-lg p-4">
        <div className="max-w-[600px]">
          {/* Favicon + URL breadcrumb */}
          <div className="flex items-center gap-2 mb-1">
            <div className="w-[26px] h-[26px] rounded-full bg-[#303134] flex items-center justify-center text-[12px] text-[#dadce0]">
              {displayDomain.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-[14px] text-[#dadce0]">{displayDomain}</p>
              <p className="text-[12px] text-[#969ba1]">{truncate(displayUrl, 60)}</p>
            </div>
          </div>
          {/* Title */}
          <h3 className="text-[20px] text-[#8ab4f8] leading-tight hover:underline cursor-pointer">
            {truncate(fields.ogTitle || 'Page Title', 60)}
          </h3>
          {/* Description */}
          {fields.ogDescription && (
            <p className="text-[14px] text-[#bdc1c6] mt-1 leading-snug">
              {truncate(fields.ogDescription, 160)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function OgPreviewTool() {
  const [fields, setFields] = useState({
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    ogSiteName: '',
    ogType: 'website',
    ogUrl: '',
    twitterCard: 'summary_large_image',
  })
  const [metaTags, setMetaTags] = useState('')

  const updateField = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    setMetaTags(generateMetaTags(fields))
  }, [fields])

  const twitterCardOptions = [
    { value: 'summary', label: 'Summary' },
    { value: 'summary_large_image', label: 'Summary Large Image' },
  ]

  const ogTypeOptions = ['website', 'article', 'profile', 'video.other', 'music.song', 'book']

  return (
    <div className="space-y-6">
      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">og:title</label>
          <input
            type="text"
            value={fields.ogTitle}
            onChange={(e) => updateField('ogTitle', e.target.value)}
            placeholder="Your Page Title"
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">og:site_name</label>
          <input
            type="text"
            value={fields.ogSiteName}
            onChange={(e) => updateField('ogSiteName', e.target.value)}
            placeholder="Your Site Name"
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-[13px] font-medium text-text-secondary">og:description</label>
          <textarea
            value={fields.ogDescription}
            onChange={(e) => updateField('ogDescription', e.target.value)}
            placeholder="A brief description of your page content..."
            rows={2}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">og:image URL</label>
          <input
            type="text"
            value={fields.ogImage}
            onChange={(e) => updateField('ogImage', e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">og:url</label>
          <input
            type="text"
            value={fields.ogUrl}
            onChange={(e) => updateField('ogUrl', e.target.value)}
            placeholder="https://example.com/page"
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">og:type</label>
          <select
            value={fields.ogType}
            onChange={(e) => updateField('ogType', e.target.value)}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          >
            {ogTypeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">twitter:card</label>
          <select
            value={fields.twitterCard}
            onChange={(e) => updateField('twitterCard', e.target.value)}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-accent"
          >
            {twitterCardOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Preview Cards */}
      <div>
        <h3 className="text-[13px] font-medium text-text-secondary mb-3">Preview</h3>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <FacebookPreview fields={fields} />
          <TwitterPreview fields={fields} />
          <GooglePreview fields={fields} />
        </div>
      </div>

      {/* Generated Meta Tags */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[13px] font-medium text-text-secondary">
            Generated Meta Tags
          </label>
          <CopyButton text={metaTags} />
        </div>
        <CodeEditor
          value={metaTags}
          readOnly
          language="html"
          height="200px"
          placeholder="Fill in the fields above to generate meta tags..."
        />
      </div>
    </div>
  )
}
