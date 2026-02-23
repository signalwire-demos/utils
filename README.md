# Utils — Developer Utilities

75 developer utilities in a single-page web app. Every tool runs **100% client-side** in your browser — no server, no API calls, no data leaves your machine.

## Why?

Tools like these exist all over the web — Base64 encoders, JSON formatters, hash generators, JWT decoders. The problem is that every time you paste sensitive data into one of those sites, you're trusting a stranger's server with your API keys, tokens, passwords, and production data. Most of them collect analytics, run ads, and you have no idea what happens to your input after you hit "Convert."

With Utils, everything runs locally in your browser. Your data never touches a network. Open DevTools and check — there are zero outbound requests. You can even run it fully offline.

## Tools (75)

### Encoding & Decoding (11)

| Tool | Description |
|------|-------------|
| Base64 Encode/Decode | UTF-8 safe encoding via `TextEncoder` |
| URL Encode/Decode | `encodeURIComponent` / `decodeURIComponent` |
| HTML Entity Encode/Decode | Named and numeric entity conversion |
| JWT Decoder | Header, payload, and signature extraction |
| JWT Builder | Build and sign JWTs with HS256/HS384/HS512 |
| Unicode Escape/Unescape | `\uXXXX` and `\u{XXXXX}` notation |
| Binary / Hex Converter | Binary, octal, decimal, hex conversion |
| Morse Code Translator | Text to Morse and back |
| ROT13 Cipher | Caesar cipher rotation |
| Base32/58/85 Encoder | Multi-base encoding (RFC 4648, Bitcoin, ASCII85) |
| UUencode | Unix-to-Unix encoding |

### Hashing & Generation (7)

| Tool | Description |
|------|-------------|
| Hash Generator | MD5, SHA-1, SHA-256, SHA-384, SHA-512 |
| HMAC Generator | Keyed-hash message authentication |
| Password Hasher | bcrypt, Argon2id, scrypt, PBKDF2 with tunable params |
| File Checksum | Drag-and-drop file hashing via Web Crypto |
| UUID Generator | v1, v3, v4, v5, v7, and NIL with namespace support |
| Random String Generator | Cryptographic random with configurable charset |
| Nano ID Generator | Compact URL-safe unique IDs |

### Data Formats (14)

| Tool | Description |
|------|-------------|
| JSON Formatter | Pretty-print, minify, and validate |
| JSONPath Query | Query JSON with JSONPath expressions |
| JSON ↔ YAML | Bidirectional conversion |
| YAML Formatter | Format and validate YAML |
| XML Formatter | Pretty-print and validate XML |
| XML ↔ JSON | Bidirectional conversion |
| CSV ↔ JSON | Convert between CSV and JSON |
| SQL Formatter | Multi-dialect SQL formatting |
| GraphQL Formatter | Format GraphQL queries and schemas |
| TOML Parser | Parse and convert TOML to JSON |
| JSON Schema Validator | Validate JSON against a JSON Schema |
| JSON to TypeScript | Generate TypeScript interfaces from JSON |
| JSON to Go Struct | Generate Go structs from JSON |
| Env File Parser | Parse `.env` files to JSON and back |

### Web Development (14)

| Tool | Description |
|------|-------------|
| Color Converter | HEX, RGB, HSL, HSB conversion with picker |
| Color Palette Generator | Complementary, analogous, triadic palettes |
| CSS Minifier/Beautifier | Minify and format CSS |
| JavaScript Minifier | Minify JS via Terser |
| HTML Minifier | Minify HTML |
| HTML to JSX | Convert HTML to React JSX |
| SVG Optimizer | Clean and minify SVG markup |
| Markdown Preview | Live preview with HTML and PDF export |
| Lorem Ipsum Generator | Configurable placeholder text |
| Data URI Converter | File to data URI and back |
| SVG Path Visualizer | Visualize and inspect SVG path data |
| Placeholder Image | Generate placeholder images via Canvas |
| Tailwind ↔ CSS | Convert between Tailwind classes and vanilla CSS |
| Open Graph Preview | Preview Open Graph / Twitter Card meta tags |

### Text Processing (13)

| Tool | Description |
|------|-------------|
| String Case Converter | camelCase, snake_case, kebab-case, PascalCase, etc. |
| Regex Tester | Test patterns with match highlighting |
| Regex Pattern Library | Curated collection of common patterns |
| Regex Replace | Find and replace with capture groups |
| String Diff | Side-by-side text comparison |
| Line Sorter & Deduplicator | Sort, reverse, shuffle, deduplicate lines |
| Text Statistics | Word count, reading time, character frequency |
| String Escape/Unescape | JSON, HTML, URL, XML, C-style escaping |
| Whitespace Visualizer | See and clean invisible characters |
| Number Base Converter | Arbitrary precision base 2–36 conversion |
| Timestamp Converter | Unix timestamp ↔ human-readable dates |
| Epoch Batch Converter | Convert multiple timestamps at once |
| URL Slug Generator | Generate URL-friendly slugs from text |

### Developer Utilities (16)

| Tool | Description |
|------|-------------|
| QR Code Generator | Text, URL, WiFi, vCard, Email, Phone, SMS, Calendar |
| Cron Expression Parser | Parse and explain cron expressions |
| Cron Expression Builder | Visual cron schedule builder |
| Git Branch Name Generator | Convention-based branch names from descriptions |
| SemVer Comparator | Compare and sort semantic versions |
| ASCII Art Text | Generate text banners with FIGlet fonts |
| HTTP Status Codes | Searchable reference |
| MIME Type Lookup | Searchable reference |
| Common Ports Reference | Searchable TCP/UDP port reference |
| IP Address Info | IPv4/IPv6 parsing, validation, subnet calculation |
| SSL Certificate Decoder | Parse PEM-encoded X.509 certificates |
| cURL to Code | Convert cURL commands to fetch, axios, Python, Go, etc. |
| JWT Expiry Checker | Batch check JWT expiration status |
| Docker Compose Validator | Validate docker-compose.yml structure |
| .gitignore Builder | Build .gitignore from language/framework templates |
| Chmod Calculator | Octal ↔ symbolic permission conversion |

## Tech Stack

- **React 19** + **Vite** — fast dev and optimized production builds
- **Tailwind CSS v4** — utility-first styling, dark mode only
- **React Router v7** — client-side routing with lazy-loaded tool components
- **CodeMirror 6** — code editor with syntax highlighting
- **Web Crypto API** — hashing and encryption with zero server dependency
- **Lucide React** — tree-shakeable icons

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

Configured for Dokku deployment via the included `Procfile` and GitHub Actions workflows. Pushes to `main`, `staging`, or `develop` trigger automatic deploys. Pull requests get preview environments.

## License

MIT
