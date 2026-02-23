import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const separatorOptions = [
  { value: '-', label: 'Hyphen (-)' },
  { value: '_', label: 'Underscore (_)' },
]

const transliterationMap = {
  '\u00E0': 'a', '\u00E1': 'a', '\u00E2': 'a', '\u00E3': 'a', '\u00E4': 'a', '\u00E5': 'a',
  '\u00E6': 'ae',
  '\u00E7': 'c',
  '\u00E8': 'e', '\u00E9': 'e', '\u00EA': 'e', '\u00EB': 'e',
  '\u00EC': 'i', '\u00ED': 'i', '\u00EE': 'i', '\u00EF': 'i',
  '\u00F0': 'd',
  '\u00F1': 'n',
  '\u00F2': 'o', '\u00F3': 'o', '\u00F4': 'o', '\u00F5': 'o', '\u00F6': 'o', '\u00F8': 'o',
  '\u00F9': 'u', '\u00FA': 'u', '\u00FB': 'u', '\u00FC': 'u',
  '\u00FD': 'y', '\u00FF': 'y',
  '\u00FE': 'th',
  '\u00DF': 'ss',
  '\u0100': 'a', '\u0101': 'a', '\u0102': 'a', '\u0103': 'a', '\u0104': 'a', '\u0105': 'a',
  '\u0106': 'c', '\u0107': 'c', '\u0108': 'c', '\u0109': 'c', '\u010A': 'c', '\u010B': 'c', '\u010C': 'c', '\u010D': 'c',
  '\u010E': 'd', '\u010F': 'd', '\u0110': 'd', '\u0111': 'd',
  '\u0112': 'e', '\u0113': 'e', '\u0114': 'e', '\u0115': 'e', '\u0116': 'e', '\u0117': 'e', '\u0118': 'e', '\u0119': 'e', '\u011A': 'e', '\u011B': 'e',
  '\u011C': 'g', '\u011D': 'g', '\u011E': 'g', '\u011F': 'g', '\u0120': 'g', '\u0121': 'g', '\u0122': 'g', '\u0123': 'g',
  '\u0124': 'h', '\u0125': 'h', '\u0126': 'h', '\u0127': 'h',
  '\u0128': 'i', '\u0129': 'i', '\u012A': 'i', '\u012B': 'i', '\u012C': 'i', '\u012D': 'i', '\u012E': 'i', '\u012F': 'i', '\u0130': 'i', '\u0131': 'i',
  '\u0134': 'j', '\u0135': 'j',
  '\u0136': 'k', '\u0137': 'k',
  '\u0139': 'l', '\u013A': 'l', '\u013B': 'l', '\u013C': 'l', '\u013D': 'l', '\u013E': 'l', '\u0141': 'l', '\u0142': 'l',
  '\u0143': 'n', '\u0144': 'n', '\u0145': 'n', '\u0146': 'n', '\u0147': 'n', '\u0148': 'n',
  '\u014C': 'o', '\u014D': 'o', '\u014E': 'o', '\u014F': 'o', '\u0150': 'o', '\u0151': 'o', '\u0152': 'oe', '\u0153': 'oe',
  '\u0154': 'r', '\u0155': 'r', '\u0156': 'r', '\u0157': 'r', '\u0158': 'r', '\u0159': 'r',
  '\u015A': 's', '\u015B': 's', '\u015C': 's', '\u015D': 's', '\u015E': 's', '\u015F': 's', '\u0160': 's', '\u0161': 's',
  '\u0162': 't', '\u0163': 't', '\u0164': 't', '\u0165': 't', '\u0166': 't', '\u0167': 't',
  '\u0168': 'u', '\u0169': 'u', '\u016A': 'u', '\u016B': 'u', '\u016C': 'u', '\u016D': 'u', '\u016E': 'u', '\u016F': 'u', '\u0170': 'u', '\u0171': 'u', '\u0172': 'u', '\u0173': 'u',
  '\u0174': 'w', '\u0175': 'w',
  '\u0176': 'y', '\u0177': 'y', '\u0178': 'y',
  '\u0179': 'z', '\u017A': 'z', '\u017B': 'z', '\u017C': 'z', '\u017D': 'z', '\u017E': 'z',
}

function transliterate(str) {
  // eslint-disable-next-line no-control-regex
  return str.replace(/[^\u0000-\u007E]/g, ch => transliterationMap[ch] || '')
}

function generateSlug(text, { separator, lowercase, maxLength, doTransliterate }) {
  let slug = text

  if (doTransliterate) {
    slug = transliterate(slug)
  }

  if (lowercase) {
    slug = slug.toLowerCase()
  }

  // Replace non-alphanumeric characters with separator
  slug = slug
    .replace(/[^a-zA-Z0-9]+/g, separator)
    .replace(new RegExp(`^\\${separator}+|\\${separator}+$`, 'g'), '')

  // Collapse multiple separators
  slug = slug.replace(new RegExp(`\\${separator}{2,}`, 'g'), separator)

  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength)
    // Don't end with a separator
    slug = slug.replace(new RegExp(`\\${separator}+$`), '')
  }

  return slug
}

const inputStyle = 'w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150'

export default function UrlSlugTool() {
  const [separator, setSeparator] = useState('-')
  const [lowercase, setLowercase] = useState(true)
  const [maxLength, setMaxLength] = useState(0)
  const [doTransliterate, setDoTransliterate] = useState(true)
  const { input, setInput, output, error, processInput } = useToolState()

  useEffect(() => {
    processInput((text) =>
      generateSlug(text, { separator, lowercase, maxLength, doTransliterate })
    )
  }, [input, separator, lowercase, maxLength, doTransliterate, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder="Enter text to slugify..."
      outputPlaceholder="URL slug will appear here..."
      inputLabel="Text"
      outputLabel="Slug"
      error={error}
    >
      <ToggleGroup options={separatorOptions} value={separator} onChange={setSeparator} />

      <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
        <input
          type="checkbox"
          checked={lowercase}
          onChange={(e) => setLowercase(e.target.checked)}
          className="accent-accent"
        />
        Lowercase
      </label>

      <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
        <input
          type="checkbox"
          checked={doTransliterate}
          onChange={(e) => setDoTransliterate(e.target.checked)}
          className="accent-accent"
        />
        Transliterate
      </label>

      <div className="inline-flex items-center gap-2">
        <label className="text-[13px] text-text-secondary">Max length:</label>
        <input
          type="number"
          min={0}
          value={maxLength}
          onChange={(e) => setMaxLength(Math.max(0, Number(e.target.value) || 0))}
          placeholder="0 = no limit"
          className={`${inputStyle} w-24`}
        />
      </div>
    </InputOutput>
  )
}
