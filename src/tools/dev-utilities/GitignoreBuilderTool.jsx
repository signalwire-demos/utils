import { useState, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'
import CopyButton from '../../components/shared/CopyButton'

const TEMPLATES = {
  // Languages
  'Node.js': {
    category: 'Languages',
    patterns: [
      'node_modules/',
      'dist/',
      'build/',
      '.env',
      '.env.local',
      '.env.*.local',
      'npm-debug.log*',
      'yarn-debug.log*',
      'yarn-error.log*',
      'pnpm-debug.log*',
      '.npm',
      '.yarn/cache',
      '.yarn/unplugged',
      '.pnp.*',
      'coverage/',
      '.eslintcache',
    ],
  },
  Python: {
    category: 'Languages',
    patterns: [
      '__pycache__/',
      '*.py[cod]',
      '*$py.class',
      '*.so',
      '.Python',
      'env/',
      'venv/',
      '.venv/',
      '.env',
      'dist/',
      'build/',
      '*.egg-info/',
      '*.egg',
      '.pytest_cache/',
      '.mypy_cache/',
      '.ruff_cache/',
      'htmlcov/',
      '.coverage',
      '.tox/',
      'pip-log.txt',
    ],
  },
  Java: {
    category: 'Languages',
    patterns: [
      '*.class',
      '*.jar',
      '*.war',
      '*.ear',
      'target/',
      '.gradle/',
      'build/',
      'gradle-app.setting',
      '!gradle-wrapper.jar',
      '.settings/',
      '.project',
      '.classpath',
      'bin/',
      'out/',
      'hs_err_pid*',
    ],
  },
  Go: {
    category: 'Languages',
    patterns: [
      '*.exe',
      '*.exe~',
      '*.dll',
      '*.so',
      '*.dylib',
      '*.test',
      '*.out',
      'vendor/',
      'go.work',
    ],
  },
  Rust: {
    category: 'Languages',
    patterns: [
      'target/',
      'Cargo.lock',
      '*.pdb',
      '**/*.rs.bk',
    ],
  },
  Ruby: {
    category: 'Languages',
    patterns: [
      '*.gem',
      '*.rbc',
      '.bundle/',
      'vendor/bundle/',
      '.byebug_history',
      'coverage/',
      'log/',
      'tmp/',
      '.env',
      'Gemfile.lock',
    ],
  },
  'C/C++': {
    category: 'Languages',
    patterns: [
      '*.o',
      '*.obj',
      '*.so',
      '*.dylib',
      '*.dll',
      '*.exe',
      '*.out',
      '*.a',
      '*.lib',
      '*.d',
      '*.gch',
      '*.pch',
      'build/',
      'cmake-build-*/',
      'CMakeCache.txt',
      'CMakeFiles/',
    ],
  },
  Swift: {
    category: 'Languages',
    patterns: [
      '.build/',
      'Packages/',
      '*.xcodeproj/',
      '*.xcworkspace/',
      'xcuserdata/',
      'DerivedData/',
      '*.playground/',
      '.swiftpm/',
      'Package.resolved',
    ],
  },
  Kotlin: {
    category: 'Languages',
    patterns: [
      '*.class',
      '*.jar',
      '*.war',
      'build/',
      '.gradle/',
      'out/',
      '.kotlin/',
      'local.properties',
    ],
  },
  'Dart/Flutter': {
    category: 'Languages',
    patterns: [
      '.dart_tool/',
      '.packages',
      'build/',
      '.flutter-plugins',
      '.flutter-plugins-dependencies',
      '*.iml',
      'pubspec.lock',
      '.pub-cache/',
      '.pub/',
    ],
  },
  Unity: {
    category: 'Languages',
    patterns: [
      '[Ll]ibrary/',
      '[Tt]emp/',
      '[Oo]bj/',
      '[Bb]uild/',
      '[Bb]uilds/',
      '[Ll]ogs/',
      '[Uu]ser[Ss]ettings/',
      'MemoryCaptures/',
      'Recordings/',
      '*.csproj',
      '*.unityproj',
      '*.sln',
      '*.suo',
      '*.tmp',
      '*.user',
      '*.pidb',
      '*.booproj',
      'sysinfo.txt',
      'crashlytics-build.properties',
    ],
  },
  'Unreal Engine': {
    category: 'Languages',
    patterns: [
      'Binaries/',
      'DerivedDataCache/',
      'Intermediate/',
      'Saved/',
      '*.VC.db',
      '*.opensdf',
      '*.opendb',
      '*.sdf',
      '*.sln',
      '*.suo',
      '*.xcworkspace/',
    ],
  },
  // IDEs
  'VS Code': {
    category: 'IDEs',
    patterns: [
      '.vscode/*',
      '!.vscode/settings.json',
      '!.vscode/tasks.json',
      '!.vscode/launch.json',
      '!.vscode/extensions.json',
      '*.code-workspace',
      '.history/',
    ],
  },
  JetBrains: {
    category: 'IDEs',
    patterns: [
      '.idea/',
      '*.iml',
      '*.iws',
      '*.ipr',
      'out/',
      'cmake-build-*/',
    ],
  },
  Vim: {
    category: 'IDEs',
    patterns: [
      '[._]*.s[a-v][a-z]',
      '!*.svg',
      '[._]*.sw[a-p]',
      '[._]s[a-rt-v][a-z]',
      '[._]ss[a-gi-z]',
      '[._]sw[a-p]',
      'Session.vim',
      'Sessionx.vim',
      '.netrwhist',
      '*~',
      'tags',
    ],
  },
  Emacs: {
    category: 'IDEs',
    patterns: [
      '*~',
      '\\#*\\#',
      '/.emacs.desktop',
      '/.emacs.desktop.lock',
      '*.elc',
      'auto-save-list',
      'tramp',
      '.\\#*',
      'flycheck_*.el',
    ],
  },
  // OS
  macOS: {
    category: 'OS',
    patterns: [
      '.DS_Store',
      '.AppleDouble',
      '.LSOverride',
      '._*',
      '.Spotlight-V100',
      '.Trashes',
      'Icon\r',
      '.DocumentRevisions-V100',
      '.fseventsd',
      '.TemporaryItems',
    ],
  },
  Windows: {
    category: 'OS',
    patterns: [
      'Thumbs.db',
      'Thumbs.db:encryptable',
      'ehthumbs.db',
      'ehthumbs_vista.db',
      '*.stackdump',
      '[Dd]esktop.ini',
      '$RECYCLE.BIN/',
      '*.cab',
      '*.msi',
      '*.msix',
      '*.msm',
      '*.msp',
      '*.lnk',
    ],
  },
  Linux: {
    category: 'OS',
    patterns: [
      '*~',
      '.fuse_hidden*',
      '.directory',
      '.Trash-*',
      '.nfs*',
    ],
  },
}

const CATEGORIES = ['Languages', 'IDEs', 'OS']

export default function GitignoreBuilderTool() {
  const [selected, setSelected] = useState(new Set())
  const [customPatterns, setCustomPatterns] = useState('')

  const toggleTemplate = (name) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(name)) {
        next.delete(name)
      } else {
        next.add(name)
      }
      return next
    })
  }

  const output = useMemo(() => {
    const sections = []
    const allLines = new Set()

    for (const name of selected) {
      const template = TEMPLATES[name]
      if (!template) continue

      const lines = template.patterns.filter((line) => {
        if (allLines.has(line)) return false
        allLines.add(line)
        return true
      })

      if (lines.length > 0) {
        sections.push(`# ${name}`)
        sections.push(...lines)
        sections.push('')
      }
    }

    if (customPatterns.trim()) {
      sections.push('# Custom')
      const customLines = customPatterns
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
      for (const line of customLines) {
        if (!allLines.has(line)) {
          sections.push(line)
          allLines.add(line)
        }
      }
      sections.push('')
    }

    return sections.join('\n')
  }, [selected, customPatterns])

  return (
    <div className="space-y-6">
      {/* Template grid by category */}
      {CATEGORIES.map((category) => {
        const templates = Object.entries(TEMPLATES).filter(
          ([, t]) => t.category === category
        )

        return (
          <div key={category}>
            <label className="block text-[13px] font-medium text-text-secondary mb-2">
              {category}
            </label>
            <div className="flex flex-wrap gap-2">
              {templates.map(([name]) => {
                const isSelected = selected.has(name)
                return (
                  <button
                    key={name}
                    onClick={() => toggleTemplate(name)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors duration-150 border ${
                      isSelected
                        ? 'bg-accent text-white border-accent'
                        : 'bg-elevated text-text-secondary border-border-subtle hover:text-text-primary hover:border-border'
                    }`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Custom patterns */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Custom Patterns (one per line)
        </label>
        <textarea
          value={customPatterns}
          onChange={(e) => setCustomPatterns(e.target.value)}
          placeholder={`*.log\nsecrets/\n.env.production`}
          rows={3}
          className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150 resize-y"
        />
      </div>

      {/* Output */}
      {output ? (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated .gitignore
              {selected.size > 0 && (
                <span className="text-text-tertiary ml-2 font-normal">
                  ({selected.size} template{selected.size !== 1 ? 's' : ''} selected)
                </span>
              )}
            </label>
            <CopyButton text={output} />
          </div>
          <CodeEditor value={output} readOnly height="400px" />
        </div>
      ) : (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Select one or more templates above to generate a .gitignore file
        </div>
      )}
    </div>
  )
}
