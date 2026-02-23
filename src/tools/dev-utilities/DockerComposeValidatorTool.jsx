import { useState, useMemo } from 'react'
import yaml from 'js-yaml'
import CodeEditor from '../../components/shared/CodeEditor'

const SAMPLE_PLACEHOLDER = `version: "3.8"
services:
  web:
    image: nginx:latest
    ports:
      - "80:80"
    volumes:
      - ./html:/usr/share/nginx/html
    restart: always

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
    ports:
      - "5432:5432"
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:`

const VALID_RESTART_POLICIES = ['no', 'always', 'on-failure', 'unless-stopped']

function validatePortMapping(port) {
  const str = String(port)
  // "host:container", "host:container/protocol", or just "container"
  const portPattern = /^(\d+(-\d+)?:)?\d+(-\d+)?(\/\w+)?$/
  // Also allow IP binding like "127.0.0.1:3000:3000"
  const ipPattern = /^\d+\.\d+\.\d+\.\d+:\d+:\d+(\/\w+)?$/
  return portPattern.test(str) || ipPattern.test(str)
}

function validateVolumeMapping(vol) {
  const str = String(vol)
  // Named volume: "name:/container/path" or "/host/path:/container/path" or "./relative:/container"
  // Can also have :ro or :rw suffix
  if (typeof str !== 'string') return false
  // Simple check: should contain at least a path
  const parts = str.split(':')
  if (parts.length < 1 || parts.length > 3) return false
  return true
}

function validateEnvVar(env) {
  if (typeof env === 'number') return true
  const str = String(env)
  // "KEY=VALUE" or just "KEY" (value from host)
  return /^[a-zA-Z_][a-zA-Z0-9_]*(=.*)?$/.test(str)
}

function validateCompose(input) {
  const errors = []
  const warnings = []
  const info = {
    services: [],
    ports: [],
    volumes: [],
    networks: [],
  }

  let doc
  try {
    doc = yaml.load(input)
  } catch (e) {
    return {
      valid: false,
      errors: [{ path: '', message: `YAML parse error: ${e.message}` }],
      warnings: [],
      info,
    }
  }

  if (!doc || typeof doc !== 'object') {
    return {
      valid: false,
      errors: [{ path: '', message: 'Document is empty or not an object' }],
      warnings: [],
      info,
    }
  }

  // Must have version or services
  if (!doc.version && !doc.services) {
    errors.push({
      path: '',
      message: 'Must have "version" or "services" key at the top level',
    })
  }

  if (doc.version && typeof doc.version !== 'string' && typeof doc.version !== 'number') {
    warnings.push({
      path: 'version',
      message: 'Version should be a string (e.g., "3.8")',
    })
  }

  // Validate services
  if (doc.services) {
    if (typeof doc.services !== 'object') {
      errors.push({
        path: 'services',
        message: '"services" must be an object',
      })
    } else {
      const serviceNames = Object.keys(doc.services)

      // Check for duplicate service names (in YAML this is handled by the parser,
      // but we track them anyway)
      const seen = new Set()
      for (const name of serviceNames) {
        if (seen.has(name)) {
          errors.push({
            path: `services.${name}`,
            message: `Duplicate service name: "${name}"`,
          })
        }
        seen.add(name)
      }

      for (const [name, service] of Object.entries(doc.services)) {
        const svcPath = `services.${name}`
        info.services.push(name)

        if (!service || typeof service !== 'object') {
          errors.push({
            path: svcPath,
            message: `Service "${name}" is not a valid object`,
          })
          continue
        }

        // Must have image or build
        if (!service.image && !service.build) {
          errors.push({
            path: svcPath,
            message: `Service "${name}" must have either "image" or "build"`,
          })
        }

        // Validate restart policy
        if (service.restart != null) {
          const restartValue = String(service.restart)
          // on-failure can have optional :max-retries
          const baseRestart = restartValue.split(':')[0]
          if (!VALID_RESTART_POLICIES.includes(baseRestart)) {
            errors.push({
              path: `${svcPath}.restart`,
              message: `Invalid restart policy "${service.restart}". Valid: ${VALID_RESTART_POLICIES.join(', ')}`,
            })
          }
        }

        // Validate ports
        if (service.ports) {
          if (!Array.isArray(service.ports)) {
            errors.push({
              path: `${svcPath}.ports`,
              message: `"ports" must be an array`,
            })
          } else {
            for (const port of service.ports) {
              const portStr = typeof port === 'object' ? `${port.published}:${port.target}` : String(port)
              info.ports.push({ service: name, mapping: portStr })
              if (typeof port !== 'object' && !validatePortMapping(port)) {
                errors.push({
                  path: `${svcPath}.ports`,
                  message: `Invalid port mapping: "${port}"`,
                })
              }
            }
          }
        }

        // Validate volumes
        if (service.volumes) {
          if (!Array.isArray(service.volumes)) {
            errors.push({
              path: `${svcPath}.volumes`,
              message: `"volumes" must be an array`,
            })
          } else {
            for (const vol of service.volumes) {
              const volStr = typeof vol === 'object'
                ? `${vol.source || ''}:${vol.target || ''}`
                : String(vol)
              info.volumes.push({ service: name, mapping: volStr })
              if (typeof vol !== 'object' && !validateVolumeMapping(vol)) {
                warnings.push({
                  path: `${svcPath}.volumes`,
                  message: `Possibly invalid volume mapping: "${vol}"`,
                })
              }
            }
          }
        }

        // Validate environment
        if (service.environment) {
          if (Array.isArray(service.environment)) {
            for (const env of service.environment) {
              if (!validateEnvVar(env)) {
                warnings.push({
                  path: `${svcPath}.environment`,
                  message: `Possibly invalid environment variable format: "${env}"`,
                })
              }
            }
          } else if (typeof service.environment === 'object') {
            // Object form { KEY: VALUE } is always valid
          } else {
            errors.push({
              path: `${svcPath}.environment`,
              message: `"environment" must be an array or object`,
            })
          }
        }

        // Validate depends_on
        if (service.depends_on) {
          const deps = Array.isArray(service.depends_on)
            ? service.depends_on
            : typeof service.depends_on === 'object'
            ? Object.keys(service.depends_on)
            : []
          for (const dep of deps) {
            if (!serviceNames.includes(dep)) {
              warnings.push({
                path: `${svcPath}.depends_on`,
                message: `Depends on undefined service: "${dep}"`,
              })
            }
          }
        }
      }
    }
  }

  // Track top-level volumes
  if (doc.volumes && typeof doc.volumes === 'object') {
    for (const name of Object.keys(doc.volumes)) {
      info.volumes.push({ service: '(top-level)', mapping: name })
    }
  }

  // Track top-level networks
  if (doc.networks && typeof doc.networks === 'object') {
    for (const name of Object.keys(doc.networks)) {
      info.networks.push(name)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    info,
  }
}

export default function DockerComposeValidatorTool() {
  const [input, setInput] = useState('')

  const result = useMemo(() => {
    if (!input.trim()) return null
    return validateCompose(input)
  }, [input])

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <label className="block text-[13px] font-medium text-text-secondary mb-1.5">
          Docker Compose YAML
        </label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder={SAMPLE_PLACEHOLDER}
          height="calc(100vh - 240px)"
        />
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Status banner */}
          <div
            className={`rounded-lg px-4 py-3 border ${
              result.valid
                ? 'bg-success/10 border-success/20'
                : 'bg-error/10 border-error/20'
            }`}
          >
            <p
              className={`text-[14px] font-medium ${
                result.valid ? 'text-success' : 'text-error'
              }`}
            >
              {result.valid
                ? result.warnings.length > 0
                  ? 'Valid (with warnings)'
                  : 'Valid Docker Compose file'
                : `Invalid \u2014 ${result.errors.length} error${result.errors.length !== 1 ? 's' : ''} found`}
            </p>
          </div>

          {/* Errors */}
          {result.errors.length > 0 && (
            <div>
              <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                Errors ({result.errors.length})
              </h3>
              <div className="space-y-1.5">
                {result.errors.map((err, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 bg-error/5 border border-error/15 rounded-lg px-3 py-2"
                  >
                    <span className="text-error text-[13px] mt-0.5 shrink-0">&#x2716;</span>
                    <div>
                      {err.path && (
                        <span className="text-[11px] font-mono text-text-tertiary mr-2">
                          {err.path}
                        </span>
                      )}
                      <span className="text-[13px] text-text-primary">{err.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings */}
          {result.warnings.length > 0 && (
            <div>
              <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                Warnings ({result.warnings.length})
              </h3>
              <div className="space-y-1.5">
                {result.warnings.map((warn, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 bg-yellow-500/5 border border-yellow-500/15 rounded-lg px-3 py-2"
                  >
                    <span className="text-yellow-400 text-[13px] mt-0.5 shrink-0">&#x26A0;</span>
                    <div>
                      {warn.path && (
                        <span className="text-[11px] font-mono text-text-tertiary mr-2">
                          {warn.path}
                        </span>
                      )}
                      <span className="text-[13px] text-text-primary">{warn.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          {result.valid && result.info.services.length > 0 && (
            <div className="space-y-3">
              {/* Services */}
              <div className="bg-elevated border border-border-subtle rounded-lg p-4">
                <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                  Services ({result.info.services.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.info.services.map((name) => (
                    <span
                      key={name}
                      className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-accent/15 text-accent"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Ports */}
              {result.info.ports.length > 0 && (
                <div className="bg-elevated border border-border-subtle rounded-lg p-4">
                  <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                    Port Mappings ({result.info.ports.length})
                  </h3>
                  <div className="space-y-1">
                    {result.info.ports.map((p, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[13px]">
                        <span className="text-text-secondary">{p.service}:</span>
                        <span className="text-text-primary font-mono">{p.mapping}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Volumes */}
              {result.info.volumes.length > 0 && (
                <div className="bg-elevated border border-border-subtle rounded-lg p-4">
                  <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                    Volumes ({result.info.volumes.length})
                  </h3>
                  <div className="space-y-1">
                    {result.info.volumes.map((v, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[13px]">
                        <span className="text-text-secondary">{v.service}:</span>
                        <span className="text-text-primary font-mono">{v.mapping}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Networks */}
              {result.info.networks.length > 0 && (
                <div className="bg-elevated border border-border-subtle rounded-lg p-4">
                  <h3 className="text-[12px] font-medium text-text-tertiary uppercase tracking-wider mb-2">
                    Networks ({result.info.networks.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.info.networks.map((name) => (
                      <span
                        key={name}
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-elevated text-text-secondary border border-border-subtle"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!input.trim() && (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          Paste a docker-compose.yml above to validate it
        </div>
      )}
    </div>
  )
}
