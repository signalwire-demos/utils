import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'

const MIME_TYPES = [
  // Application
  { type: 'application/json', extensions: ['.json'], category: 'Application' },
  { type: 'application/xml', extensions: ['.xml'], category: 'Application' },
  { type: 'application/javascript', extensions: ['.js', '.mjs'], category: 'Application' },
  { type: 'application/typescript', extensions: ['.ts'], category: 'Application' },
  { type: 'application/pdf', extensions: ['.pdf'], category: 'Application' },
  { type: 'application/zip', extensions: ['.zip'], category: 'Application' },
  { type: 'application/gzip', extensions: ['.gz'], category: 'Application' },
  { type: 'application/x-tar', extensions: ['.tar'], category: 'Application' },
  { type: 'application/x-bzip2', extensions: ['.bz2'], category: 'Application' },
  { type: 'application/x-7z-compressed', extensions: ['.7z'], category: 'Application' },
  { type: 'application/x-rar-compressed', extensions: ['.rar'], category: 'Application' },
  { type: 'application/octet-stream', extensions: ['.bin', '.exe', '.dll'], category: 'Application' },
  { type: 'application/x-httpd-php', extensions: ['.php'], category: 'Application' },
  { type: 'application/java-archive', extensions: ['.jar'], category: 'Application' },
  { type: 'application/x-shockwave-flash', extensions: ['.swf'], category: 'Application' },
  { type: 'application/rtf', extensions: ['.rtf'], category: 'Application' },
  { type: 'application/graphql', extensions: ['.graphql'], category: 'Application' },
  { type: 'application/ld+json', extensions: ['.jsonld'], category: 'Application' },
  { type: 'application/x-yaml', extensions: ['.yaml', '.yml'], category: 'Application' },
  { type: 'application/sql', extensions: ['.sql'], category: 'Application' },
  { type: 'application/wasm', extensions: ['.wasm'], category: 'Application' },
  { type: 'application/manifest+json', extensions: ['.webmanifest'], category: 'Application' },
  { type: 'application/x-www-form-urlencoded', extensions: [], category: 'Application' },
  { type: 'application/soap+xml', extensions: [], category: 'Application' },
  { type: 'application/xhtml+xml', extensions: ['.xhtml'], category: 'Application' },
  { type: 'application/vnd.api+json', extensions: [], category: 'Application' },
  { type: 'application/msgpack', extensions: ['.msgpack'], category: 'Application' },
  { type: 'application/x-protobuf', extensions: ['.proto'], category: 'Application' },
  { type: 'application/vnd.ms-excel', extensions: ['.xls'], category: 'Application' },
  { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', extensions: ['.xlsx'], category: 'Application' },
  { type: 'application/msword', extensions: ['.doc'], category: 'Application' },
  { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extensions: ['.docx'], category: 'Application' },
  { type: 'application/vnd.ms-powerpoint', extensions: ['.ppt'], category: 'Application' },
  { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', extensions: ['.pptx'], category: 'Application' },
  { type: 'application/vnd.oasis.opendocument.text', extensions: ['.odt'], category: 'Application' },
  { type: 'application/vnd.oasis.opendocument.spreadsheet', extensions: ['.ods'], category: 'Application' },
  { type: 'application/epub+zip', extensions: ['.epub'], category: 'Application' },
  { type: 'application/x-apple-diskimage', extensions: ['.dmg'], category: 'Application' },
  { type: 'application/x-debian-package', extensions: ['.deb'], category: 'Application' },
  { type: 'application/x-rpm', extensions: ['.rpm'], category: 'Application' },
  { type: 'application/atom+xml', extensions: ['.atom'], category: 'Application' },
  { type: 'application/rss+xml', extensions: ['.rss'], category: 'Application' },

  // Audio
  { type: 'audio/mpeg', extensions: ['.mp3'], category: 'Audio' },
  { type: 'audio/ogg', extensions: ['.ogg', '.oga'], category: 'Audio' },
  { type: 'audio/wav', extensions: ['.wav'], category: 'Audio' },
  { type: 'audio/webm', extensions: ['.weba'], category: 'Audio' },
  { type: 'audio/aac', extensions: ['.aac'], category: 'Audio' },
  { type: 'audio/flac', extensions: ['.flac'], category: 'Audio' },
  { type: 'audio/midi', extensions: ['.mid', '.midi'], category: 'Audio' },
  { type: 'audio/mp4', extensions: ['.m4a'], category: 'Audio' },
  { type: 'audio/x-aiff', extensions: ['.aif', '.aiff'], category: 'Audio' },
  { type: 'audio/x-ms-wma', extensions: ['.wma'], category: 'Audio' },
  { type: 'audio/opus', extensions: ['.opus'], category: 'Audio' },

  // Font
  { type: 'font/woff', extensions: ['.woff'], category: 'Font' },
  { type: 'font/woff2', extensions: ['.woff2'], category: 'Font' },
  { type: 'font/ttf', extensions: ['.ttf'], category: 'Font' },
  { type: 'font/otf', extensions: ['.otf'], category: 'Font' },
  { type: 'font/collection', extensions: ['.ttc'], category: 'Font' },
  { type: 'application/vnd.ms-fontobject', extensions: ['.eot'], category: 'Font' },

  // Image
  { type: 'image/png', extensions: ['.png'], category: 'Image' },
  { type: 'image/jpeg', extensions: ['.jpg', '.jpeg'], category: 'Image' },
  { type: 'image/gif', extensions: ['.gif'], category: 'Image' },
  { type: 'image/svg+xml', extensions: ['.svg'], category: 'Image' },
  { type: 'image/webp', extensions: ['.webp'], category: 'Image' },
  { type: 'image/avif', extensions: ['.avif'], category: 'Image' },
  { type: 'image/bmp', extensions: ['.bmp'], category: 'Image' },
  { type: 'image/tiff', extensions: ['.tif', '.tiff'], category: 'Image' },
  { type: 'image/x-icon', extensions: ['.ico'], category: 'Image' },
  { type: 'image/heic', extensions: ['.heic'], category: 'Image' },
  { type: 'image/heif', extensions: ['.heif'], category: 'Image' },
  { type: 'image/apng', extensions: ['.apng'], category: 'Image' },
  { type: 'image/jxl', extensions: ['.jxl'], category: 'Image' },

  // Text
  { type: 'text/plain', extensions: ['.txt'], category: 'Text' },
  { type: 'text/html', extensions: ['.html', '.htm'], category: 'Text' },
  { type: 'text/css', extensions: ['.css'], category: 'Text' },
  { type: 'text/csv', extensions: ['.csv'], category: 'Text' },
  { type: 'text/xml', extensions: ['.xml'], category: 'Text' },
  { type: 'text/markdown', extensions: ['.md', '.markdown'], category: 'Text' },
  { type: 'text/calendar', extensions: ['.ics'], category: 'Text' },
  { type: 'text/tab-separated-values', extensions: ['.tsv'], category: 'Text' },
  { type: 'text/x-python', extensions: ['.py'], category: 'Text' },
  { type: 'text/x-java-source', extensions: ['.java'], category: 'Text' },
  { type: 'text/x-c', extensions: ['.c', '.h'], category: 'Text' },
  { type: 'text/x-c++', extensions: ['.cpp', '.hpp'], category: 'Text' },
  { type: 'text/x-shellscript', extensions: ['.sh', '.bash'], category: 'Text' },
  { type: 'text/x-ruby', extensions: ['.rb'], category: 'Text' },
  { type: 'text/x-go', extensions: ['.go'], category: 'Text' },
  { type: 'text/x-rust', extensions: ['.rs'], category: 'Text' },
  { type: 'text/x-swift', extensions: ['.swift'], category: 'Text' },
  { type: 'text/x-kotlin', extensions: ['.kt'], category: 'Text' },
  { type: 'text/vcard', extensions: ['.vcf'], category: 'Text' },

  // Video
  { type: 'video/mp4', extensions: ['.mp4'], category: 'Video' },
  { type: 'video/webm', extensions: ['.webm'], category: 'Video' },
  { type: 'video/ogg', extensions: ['.ogv'], category: 'Video' },
  { type: 'video/mpeg', extensions: ['.mpeg', '.mpg'], category: 'Video' },
  { type: 'video/quicktime', extensions: ['.mov'], category: 'Video' },
  { type: 'video/x-msvideo', extensions: ['.avi'], category: 'Video' },
  { type: 'video/x-matroska', extensions: ['.mkv'], category: 'Video' },
  { type: 'video/x-flv', extensions: ['.flv'], category: 'Video' },
  { type: 'video/x-ms-wmv', extensions: ['.wmv'], category: 'Video' },
  { type: 'video/3gpp', extensions: ['.3gp'], category: 'Video' },
  { type: 'video/mp2t', extensions: ['.ts'], category: 'Video' },
]

const CATEGORIES = ['All', 'Application', 'Audio', 'Font', 'Image', 'Text', 'Video']

const CATEGORY_BADGE_COLORS = {
  Application: 'bg-purple-500/15 text-purple-400',
  Audio: 'bg-pink-500/15 text-pink-400',
  Font: 'bg-cyan-500/15 text-cyan-400',
  Image: 'bg-green-500/15 text-green-400',
  Text: 'bg-blue-500/15 text-blue-400',
  Video: 'bg-orange-500/15 text-orange-400',
}

export default function MimeTypesTool() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const filtered = useMemo(() => {
    let results = MIME_TYPES

    if (activeCategory !== 'All') {
      results = results.filter((m) => m.category === activeCategory)
    }

    const q = search.toLowerCase().trim()
    if (q) {
      results = results.filter(
        (m) =>
          m.type.toLowerCase().includes(q) ||
          m.extensions.some((ext) => ext.toLowerCase().includes(q)) ||
          m.category.toLowerCase().includes(q)
      )
    }

    return results
  }, [search, activeCategory])

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by MIME type or file extension..."
          className="w-full bg-elevated border border-border-subtle rounded-lg pl-9 pr-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors duration-150 ${
              activeCategory === cat
                ? 'bg-accent text-white'
                : 'bg-elevated text-text-secondary hover:text-text-primary hover:bg-border-subtle'
            }`}
          >
            {cat}
            <span className="ml-1.5 text-[11px] opacity-70">
              {cat === 'All'
                ? MIME_TYPES.length
                : MIME_TYPES.filter((m) => m.category === cat).length}
            </span>
          </button>
        ))}
      </div>

      {/* Results count */}
      <div className="text-[12px] text-text-tertiary">
        {filtered.length} {filtered.length === 1 ? 'type' : 'types'} found
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          No MIME types match your search
        </div>
      ) : (
        <div className="rounded-lg border border-border-subtle overflow-hidden">
          {filtered.map((mime, idx) => (
            <div
              key={mime.type}
              className={`flex items-center gap-3 px-4 py-2.5 border-b border-border-subtle last:border-b-0 hover:bg-elevated transition-colors duration-100 ${
                idx % 2 === 0 ? 'bg-surface' : 'bg-surface'
              }`}
            >
              <div className="flex-1 min-w-0">
                <span className="font-mono text-[13px] text-text-primary">
                  {mime.type}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {mime.extensions.length > 0 && (
                  <span className="text-[12px] font-mono text-text-secondary">
                    {mime.extensions.join(', ')}
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE_COLORS[mime.category]}`}
                >
                  {mime.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
