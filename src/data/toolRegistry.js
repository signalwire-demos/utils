import { lazy } from 'react'
import {
  FileCode, Link, Code, KeyRound, Languages, Binary, Radio, RotateCw,
  Hash, ShieldCheck, Lock, FileCheck, Fingerprint, Shuffle, Atom,
  Braces, Search, ArrowLeftRight, FileJson, FileText, FileCode2, Table, Database, GitBranch as GraphQL, FileSpreadsheet,
  Palette, Minimize2, FileType, Eye, AlignLeft, Image, Spline, ImagePlus,
  CaseSensitive, Regex, BookOpen, GitCompare, ArrowUpDown, BarChart3, Quote, Space, Calculator, Clock, Timer, LinkIcon,
  QrCode, CalendarClock, GitBranch, GitMerge, Heading, Globe, File, Wifi, Monitor, ShieldAlert,
  KeySquare, FileJson2, Codepen, Terminal, Replace, CalendarPlus, ClockAlert,
  CodeXml, Scissors, FolderDot, ShieldOff, Paintbrush, PaintBucket, Columns3, FileBadge,
} from 'lucide-react'

const tools = [
  // === Encoding & Decoding ===
  { id: 'base64', slug: 'base64', name: 'Base64 Encode/Decode', category: 'encoding', icon: FileCode, keywords: ['base64', 'encode', 'decode', 'btoa', 'atob'], component: lazy(() => import('../tools/encoding/Base64Tool.jsx')) },
  { id: 'url-encoding', slug: 'url-encoding', name: 'URL Encode/Decode', category: 'encoding', icon: Link, keywords: ['url', 'percent', 'encode', 'decode', 'uri'], component: lazy(() => import('../tools/encoding/UrlEncodingTool.jsx')) },
  { id: 'html-entities', slug: 'html-entities', name: 'HTML Entity Encode/Decode', category: 'encoding', icon: Code, keywords: ['html', 'entity', 'encode', 'decode', 'escape'], component: lazy(() => import('../tools/encoding/HtmlEntitiesTool.jsx')) },
  { id: 'jwt-decoder', slug: 'jwt-decoder', name: 'JWT Decoder', category: 'encoding', icon: KeyRound, keywords: ['jwt', 'json', 'web', 'token', 'decode'], component: lazy(() => import('../tools/encoding/JwtDecoderTool.jsx')) },
  { id: 'unicode-escape', slug: 'unicode-escape', name: 'Unicode Escape/Unescape', category: 'encoding', icon: Languages, keywords: ['unicode', 'escape', 'unescape', 'utf', 'codepoint'], component: lazy(() => import('../tools/encoding/UnicodeEscapeTool.jsx')) },
  { id: 'binary-hex', slug: 'binary-hex', name: 'Binary / Hex Converter', category: 'encoding', icon: Binary, keywords: ['binary', 'hex', 'hexadecimal', 'convert'], component: lazy(() => import('../tools/encoding/BinaryHexTool.jsx')) },
  { id: 'morse-code', slug: 'morse-code', name: 'Morse Code Translator', category: 'encoding', icon: Radio, keywords: ['morse', 'code', 'translate', 'dot', 'dash'], component: lazy(() => import('../tools/encoding/MorseCodeTool.jsx')) },
  { id: 'rot13', slug: 'rot13', name: 'ROT13 Cipher', category: 'encoding', icon: RotateCw, keywords: ['rot13', 'cipher', 'caesar', 'rotate'], component: lazy(() => import('../tools/encoding/Rot13Tool.jsx')) },

  // === Hashing & Generation ===
  { id: 'hash-generator', slug: 'hash-generator', name: 'Hash Generator', category: 'hashing', icon: Hash, keywords: ['hash', 'md5', 'sha', 'sha256', 'sha512', 'digest'], component: lazy(() => import('../tools/hashing/HashGeneratorTool.jsx')) },
  { id: 'hmac-generator', slug: 'hmac-generator', name: 'HMAC Generator', category: 'hashing', icon: ShieldCheck, keywords: ['hmac', 'hash', 'mac', 'authentication'], component: lazy(() => import('../tools/hashing/HmacGeneratorTool.jsx')) },
  { id: 'bcrypt-hash', slug: 'bcrypt-hash', name: 'Password Hasher', category: 'hashing', icon: Lock, keywords: ['bcrypt', 'argon2', 'scrypt', 'pbkdf2', 'password', 'hash', 'salt', 'rounds'], component: lazy(() => import('../tools/hashing/BcryptTool.jsx')) },
  { id: 'file-checksum', slug: 'file-checksum', name: 'File Checksum', category: 'hashing', icon: FileCheck, keywords: ['file', 'checksum', 'hash', 'verify', 'integrity'], component: lazy(() => import('../tools/hashing/FileChecksumTool.jsx')) },
  { id: 'uuid-generator', slug: 'uuid-generator', name: 'UUID Generator', category: 'hashing', icon: Fingerprint, keywords: ['uuid', 'guid', 'unique', 'identifier', 'v1', 'v3', 'v4', 'v5', 'v7'], component: lazy(() => import('../tools/hashing/UuidGeneratorTool.jsx')) },
  { id: 'random-string', slug: 'random-string', name: 'Random String Generator', category: 'hashing', icon: Shuffle, keywords: ['random', 'string', 'password', 'generate', 'crypto'], component: lazy(() => import('../tools/hashing/RandomStringTool.jsx')) },
  { id: 'nanoid-generator', slug: 'nanoid-generator', name: 'Nano ID Generator', category: 'hashing', icon: Atom, keywords: ['nanoid', 'id', 'unique', 'short', 'generate'], component: lazy(() => import('../tools/hashing/NanoidGeneratorTool.jsx')) },

  // === Data Format Tools ===
  { id: 'json-formatter', slug: 'json-formatter', name: 'JSON Formatter', category: 'data-formats', icon: Braces, keywords: ['json', 'format', 'prettify', 'validate', 'minify'], component: lazy(() => import('../tools/data-formats/JsonFormatterTool.jsx')) },
  { id: 'jsonpath-query', slug: 'jsonpath-query', name: 'JSONPath Query', category: 'data-formats', icon: Search, keywords: ['jsonpath', 'query', 'json', 'filter', 'expression'], component: lazy(() => import('../tools/data-formats/JsonPathTool.jsx')) },
  { id: 'json-yaml', slug: 'json-yaml', name: 'JSON ↔ YAML', category: 'data-formats', icon: ArrowLeftRight, keywords: ['json', 'yaml', 'convert', 'transform'], component: lazy(() => import('../tools/data-formats/JsonYamlTool.jsx')) },
  { id: 'yaml-formatter', slug: 'yaml-formatter', name: 'YAML Formatter', category: 'data-formats', icon: FileJson, keywords: ['yaml', 'yml', 'format', 'validate'], component: lazy(() => import('../tools/data-formats/YamlFormatterTool.jsx')) },
  { id: 'xml-formatter', slug: 'xml-formatter', name: 'XML Formatter', category: 'data-formats', icon: FileText, keywords: ['xml', 'format', 'prettify', 'validate'], component: lazy(() => import('../tools/data-formats/XmlFormatterTool.jsx')) },
  { id: 'xml-json', slug: 'xml-json', name: 'XML ↔ JSON', category: 'data-formats', icon: FileCode2, keywords: ['xml', 'json', 'convert', 'transform'], component: lazy(() => import('../tools/data-formats/XmlJsonTool.jsx')) },
  { id: 'csv-json', slug: 'csv-json', name: 'CSV ↔ JSON', category: 'data-formats', icon: Table, keywords: ['csv', 'json', 'convert', 'table', 'spreadsheet'], component: lazy(() => import('../tools/data-formats/CsvJsonTool.jsx')) },
  { id: 'sql-formatter', slug: 'sql-formatter', name: 'SQL Formatter', category: 'data-formats', icon: Database, keywords: ['sql', 'format', 'prettify', 'query'], component: lazy(() => import('../tools/data-formats/SqlFormatterTool.jsx')) },
  { id: 'graphql-formatter', slug: 'graphql-formatter', name: 'GraphQL Formatter', category: 'data-formats', icon: GraphQL, keywords: ['graphql', 'gql', 'format', 'query'], component: lazy(() => import('../tools/data-formats/GraphqlFormatterTool.jsx')) },
  { id: 'toml-parser', slug: 'toml-parser', name: 'TOML Parser', category: 'data-formats', icon: FileSpreadsheet, keywords: ['toml', 'parse', 'config', 'cargo'], component: lazy(() => import('../tools/data-formats/TomlParserTool.jsx')) },

  // === Web Development ===
  { id: 'color-converter', slug: 'color-converter', name: 'Color Converter', category: 'web-dev', icon: Palette, keywords: ['color', 'hex', 'rgb', 'hsl', 'hsb', 'convert'], component: lazy(() => import('../tools/web-dev/ColorConverterTool.jsx')) },
  { id: 'css-minifier', slug: 'css-minifier', name: 'CSS Minifier/Beautifier', category: 'web-dev', icon: Minimize2, keywords: ['css', 'minify', 'beautify', 'compress'], component: lazy(() => import('../tools/web-dev/CssMinifierTool.jsx')) },
  { id: 'js-minifier', slug: 'js-minifier', name: 'JavaScript Minifier', category: 'web-dev', icon: FileCode2, keywords: ['javascript', 'js', 'minify', 'compress', 'uglify'], component: lazy(() => import('../tools/web-dev/JsMinifierTool.jsx')) },
  { id: 'html-minifier', slug: 'html-minifier', name: 'HTML Minifier', category: 'web-dev', icon: FileType, keywords: ['html', 'minify', 'compress'], component: lazy(() => import('../tools/web-dev/HtmlMinifierTool.jsx')) },
  { id: 'markdown-preview', slug: 'markdown-preview', name: 'Markdown Preview', category: 'web-dev', icon: Eye, keywords: ['markdown', 'md', 'preview', 'render'], component: lazy(() => import('../tools/web-dev/MarkdownPreviewTool.jsx')) },
  { id: 'lorem-ipsum', slug: 'lorem-ipsum', name: 'Lorem Ipsum Generator', category: 'web-dev', icon: AlignLeft, keywords: ['lorem', 'ipsum', 'placeholder', 'text', 'generate'], component: lazy(() => import('../tools/web-dev/LoremIpsumTool.jsx')) },
  { id: 'data-uri', slug: 'data-uri', name: 'Data URI Converter', category: 'web-dev', icon: Image, keywords: ['data', 'uri', 'base64', 'image', 'file'], component: lazy(() => import('../tools/web-dev/DataUriTool.jsx')) },
  { id: 'svg-path-visualizer', slug: 'svg-path-visualizer', name: 'SVG Path Visualizer', category: 'web-dev', icon: Spline, keywords: ['svg', 'path', 'd', 'visualize', 'bezier'], component: lazy(() => import('../tools/web-dev/SvgPathVisualizerTool.jsx')) },
  { id: 'placeholder-image', slug: 'placeholder-image', name: 'Placeholder Image', category: 'web-dev', icon: ImagePlus, keywords: ['placeholder', 'image', 'canvas', 'generate', 'dummy'], component: lazy(() => import('../tools/web-dev/PlaceholderImageTool.jsx')) },

  // === Text Processing ===
  { id: 'case-converter', slug: 'case-converter', name: 'String Case Converter', category: 'text-processing', icon: CaseSensitive, keywords: ['case', 'camel', 'snake', 'kebab', 'pascal', 'convert'], component: lazy(() => import('../tools/text-processing/CaseConverterTool.jsx')) },
  { id: 'regex-tester', slug: 'regex-tester', name: 'Regex Tester', category: 'text-processing', icon: Regex, keywords: ['regex', 'regexp', 'test', 'match', 'pattern'], component: lazy(() => import('../tools/text-processing/RegexTesterTool.jsx')) },
  { id: 'regex-library', slug: 'regex-library', name: 'Regex Pattern Library', category: 'text-processing', icon: BookOpen, keywords: ['regex', 'pattern', 'library', 'collection', 'reference'], component: lazy(() => import('../tools/text-processing/RegexLibraryTool.jsx')) },
  { id: 'string-diff', slug: 'string-diff', name: 'String Diff', category: 'text-processing', icon: GitCompare, keywords: ['diff', 'compare', 'difference', 'text'], component: lazy(() => import('../tools/text-processing/StringDiffTool.jsx')) },
  { id: 'line-sorter', slug: 'line-sorter', name: 'Line Sorter & Deduplicator', category: 'text-processing', icon: ArrowUpDown, keywords: ['sort', 'deduplicate', 'unique', 'lines', 'filter'], component: lazy(() => import('../tools/text-processing/LineSorterTool.jsx')) },
  { id: 'text-statistics', slug: 'text-statistics', name: 'Text Statistics', category: 'text-processing', icon: BarChart3, keywords: ['count', 'words', 'characters', 'lines', 'statistics'], component: lazy(() => import('../tools/text-processing/TextStatisticsTool.jsx')) },
  { id: 'string-escape', slug: 'string-escape', name: 'String Escape/Unescape', category: 'text-processing', icon: Quote, keywords: ['escape', 'unescape', 'json', 'html', 'url', 'string'], component: lazy(() => import('../tools/text-processing/StringEscapeTool.jsx')) },
  { id: 'whitespace-visualizer', slug: 'whitespace-visualizer', name: 'Whitespace Visualizer', category: 'text-processing', icon: Space, keywords: ['whitespace', 'space', 'tab', 'visualize', 'clean'], component: lazy(() => import('../tools/text-processing/WhitespaceVisualizerTool.jsx')) },
  { id: 'number-base', slug: 'number-base', name: 'Number Base Converter', category: 'text-processing', icon: Calculator, keywords: ['number', 'base', 'binary', 'octal', 'hex', 'decimal', 'convert'], component: lazy(() => import('../tools/text-processing/NumberBaseTool.jsx')) },
  { id: 'timestamp-converter', slug: 'timestamp-converter', name: 'Timestamp Converter', category: 'text-processing', icon: Clock, keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'convert'], component: lazy(() => import('../tools/text-processing/TimestampConverterTool.jsx')) },
  { id: 'epoch-batch', slug: 'epoch-batch', name: 'Epoch Batch Converter', category: 'text-processing', icon: Timer, keywords: ['epoch', 'batch', 'timestamp', 'convert', 'bulk'], component: lazy(() => import('../tools/text-processing/EpochBatchTool.jsx')) },
  { id: 'url-slug', slug: 'url-slug', name: 'URL Slug Generator', category: 'text-processing', icon: LinkIcon, keywords: ['url', 'slug', 'permalink', 'seo', 'generate'], component: lazy(() => import('../tools/text-processing/UrlSlugTool.jsx')) },

  // === Developer Utilities ===
  { id: 'qr-code', slug: 'qr-code', name: 'QR Code Generator', category: 'dev-utilities', icon: QrCode, keywords: ['qr', 'code', 'generate', 'barcode'], component: lazy(() => import('../tools/dev-utilities/QrCodeTool.jsx')) },
  { id: 'cron-parser', slug: 'cron-parser', name: 'Cron Expression Parser', category: 'dev-utilities', icon: CalendarClock, keywords: ['cron', 'crontab', 'schedule', 'expression', 'parse'], component: lazy(() => import('../tools/dev-utilities/CronParserTool.jsx')) },
  { id: 'git-branch-name', slug: 'git-branch-name', name: 'Git Branch Name Generator', category: 'dev-utilities', icon: GitBranch, keywords: ['git', 'branch', 'name', 'generate', 'convention'], component: lazy(() => import('../tools/dev-utilities/GitBranchNameTool.jsx')) },
  { id: 'semver-comparator', slug: 'semver-comparator', name: 'SemVer Comparator', category: 'dev-utilities', icon: GitMerge, keywords: ['semver', 'version', 'compare', 'semantic'], component: lazy(() => import('../tools/dev-utilities/SemverComparatorTool.jsx')) },
  { id: 'ascii-art', slug: 'ascii-art', name: 'ASCII Art Text', category: 'dev-utilities', icon: Heading, keywords: ['ascii', 'art', 'text', 'figlet', 'banner'], component: lazy(() => import('../tools/dev-utilities/AsciiArtTool.jsx')) },
  { id: 'http-status', slug: 'http-status', name: 'HTTP Status Codes', category: 'dev-utilities', icon: Globe, keywords: ['http', 'status', 'code', 'response', 'reference'], component: lazy(() => import('../tools/dev-utilities/HttpStatusTool.jsx')) },
  { id: 'mime-types', slug: 'mime-types', name: 'MIME Type Lookup', category: 'dev-utilities', icon: File, keywords: ['mime', 'type', 'content', 'media', 'lookup'], component: lazy(() => import('../tools/dev-utilities/MimeTypesTool.jsx')) },
  { id: 'common-ports', slug: 'common-ports', name: 'Common Ports Reference', category: 'dev-utilities', icon: Wifi, keywords: ['port', 'network', 'tcp', 'udp', 'reference'], component: lazy(() => import('../tools/dev-utilities/CommonPortsTool.jsx')) },
  { id: 'ip-address', slug: 'ip-address', name: 'IP Address Info', category: 'dev-utilities', icon: Monitor, keywords: ['ip', 'address', 'ipv4', 'ipv6', 'subnet', 'cidr'], component: lazy(() => import('../tools/dev-utilities/IpAddressTool.jsx')) },
  { id: 'ssl-decoder', slug: 'ssl-decoder', name: 'SSL Certificate Decoder', category: 'dev-utilities', icon: ShieldAlert, keywords: ['ssl', 'tls', 'certificate', 'pem', 'x509', 'decode'], component: lazy(() => import('../tools/dev-utilities/SslDecoderTool.jsx')) },

  // === New Tools ===

  // Encoding & Decoding
  { id: 'jwt-builder', slug: 'jwt-builder', name: 'JWT Builder', category: 'encoding', icon: KeySquare, keywords: ['jwt', 'json', 'web', 'token', 'encode', 'build', 'sign'], component: lazy(() => import('../tools/encoding/JwtBuilderTool.jsx')) },
  { id: 'base-converter', slug: 'base-converter', name: 'Base32/58/85 Encoder', category: 'encoding', icon: FileBadge, keywords: ['base32', 'base58', 'base85', 'encode', 'decode', 'bitcoin'], component: lazy(() => import('../tools/encoding/BaseConverterTool.jsx')) },
  { id: 'uuencode', slug: 'uuencode', name: 'UUencode', category: 'encoding', icon: FileCode2, keywords: ['uuencode', 'uudecode', 'uu', 'encode', 'decode', 'unix'], component: lazy(() => import('../tools/encoding/UuencodeTool.jsx')) },

  // Data Formats
  { id: 'json-schema-validator', slug: 'json-schema-validator', name: 'JSON Schema Validator', category: 'data-formats', icon: ShieldOff, keywords: ['json', 'schema', 'validate', 'draft', 'ajv'], component: lazy(() => import('../tools/data-formats/JsonSchemaValidatorTool.jsx')) },
  { id: 'json-to-typescript', slug: 'json-to-typescript', name: 'JSON to TypeScript', category: 'data-formats', icon: FileJson2, keywords: ['json', 'typescript', 'ts', 'interface', 'type', 'generate'], component: lazy(() => import('../tools/data-formats/JsonToTypescriptTool.jsx')) },
  { id: 'json-to-go', slug: 'json-to-go', name: 'JSON to Go Struct', category: 'data-formats', icon: Codepen, keywords: ['json', 'go', 'golang', 'struct', 'generate'], component: lazy(() => import('../tools/data-formats/JsonToGoTool.jsx')) },
  { id: 'env-parser', slug: 'env-parser', name: 'Env File Parser', category: 'data-formats', icon: FolderDot, keywords: ['env', 'dotenv', 'environment', 'parse', 'json', 'config'], component: lazy(() => import('../tools/data-formats/EnvParserTool.jsx')) },

  // Web Development
  { id: 'html-to-jsx', slug: 'html-to-jsx', name: 'HTML to JSX', category: 'web-dev', icon: CodeXml, keywords: ['html', 'jsx', 'react', 'convert', 'classname'], component: lazy(() => import('../tools/web-dev/HtmlToJsxTool.jsx')) },
  { id: 'svg-optimizer', slug: 'svg-optimizer', name: 'SVG Optimizer', category: 'web-dev', icon: Scissors, keywords: ['svg', 'optimize', 'minify', 'clean', 'svgo'], component: lazy(() => import('../tools/web-dev/SvgOptimizerTool.jsx')) },
  { id: 'color-palette', slug: 'color-palette', name: 'Color Palette Generator', category: 'web-dev', icon: PaintBucket, keywords: ['color', 'palette', 'complementary', 'analogous', 'triadic', 'generate'], component: lazy(() => import('../tools/web-dev/ColorPaletteTool.jsx')) },
  { id: 'tailwind-converter', slug: 'tailwind-converter', name: 'Tailwind ↔ CSS', category: 'web-dev', icon: Paintbrush, keywords: ['tailwind', 'css', 'convert', 'vanilla', 'utility'], component: lazy(() => import('../tools/web-dev/TailwindConverterTool.jsx')) },
  { id: 'og-preview', slug: 'og-preview', name: 'Open Graph Preview', category: 'web-dev', icon: Columns3, keywords: ['opengraph', 'og', 'social', 'card', 'preview', 'meta', 'twitter'], component: lazy(() => import('../tools/web-dev/OgPreviewTool.jsx')) },

  // Text Processing
  { id: 'regex-replace', slug: 'regex-replace', name: 'Regex Replace', category: 'text-processing', icon: Replace, keywords: ['regex', 'replace', 'find', 'substitute', 'capture', 'group'], component: lazy(() => import('../tools/text-processing/RegexReplaceTool.jsx')) },

  // Developer Utilities
  { id: 'curl-to-code', slug: 'curl-to-code', name: 'cURL to Code', category: 'dev-utilities', icon: Terminal, keywords: ['curl', 'code', 'fetch', 'axios', 'python', 'requests', 'convert'], component: lazy(() => import('../tools/dev-utilities/CurlToCodeTool.jsx')) },
  { id: 'cron-builder', slug: 'cron-builder', name: 'Cron Expression Builder', category: 'dev-utilities', icon: CalendarPlus, keywords: ['cron', 'crontab', 'schedule', 'build', 'generate', 'visual'], component: lazy(() => import('../tools/dev-utilities/CronBuilderTool.jsx')) },
  { id: 'jwt-expiry-checker', slug: 'jwt-expiry-checker', name: 'JWT Expiry Checker', category: 'dev-utilities', icon: ClockAlert, keywords: ['jwt', 'expiry', 'expired', 'token', 'batch', 'check'], component: lazy(() => import('../tools/dev-utilities/JwtExpiryCheckerTool.jsx')) },
  { id: 'docker-compose-validator', slug: 'docker-compose-validator', name: 'Docker Compose Validator', category: 'dev-utilities', icon: FileJson, keywords: ['docker', 'compose', 'validate', 'yaml', 'container'], component: lazy(() => import('../tools/dev-utilities/DockerComposeValidatorTool.jsx')) },
  { id: 'gitignore-builder', slug: 'gitignore-builder', name: '.gitignore Builder', category: 'dev-utilities', icon: FolderDot, keywords: ['gitignore', 'git', 'ignore', 'template', 'builder'], component: lazy(() => import('../tools/dev-utilities/GitignoreBuilderTool.jsx')) },
  { id: 'chmod-calculator', slug: 'chmod-calculator', name: 'Chmod Calculator', category: 'dev-utilities', icon: Lock, keywords: ['chmod', 'permission', 'octal', 'symbolic', 'unix', 'linux'], component: lazy(() => import('../tools/dev-utilities/ChmodCalculatorTool.jsx')) },
]

export default tools

export function getToolsByCategory(categoryId) {
  return tools.filter(t => t.category === categoryId)
}

export function searchTools(query) {
  const q = query.toLowerCase().trim()
  if (!q) return tools
  return tools.filter(t =>
    t.name.toLowerCase().includes(q) ||
    t.keywords.some(k => k.includes(q))
  )
}
