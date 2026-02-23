import { useState, useCallback } from 'react'
import CopyButton from '../../components/shared/CopyButton'

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'semper', 'risus',
  'viverra', 'maecenas', 'accumsan', 'lacus', 'vel', 'facilisis', 'volutpat',
  'dictum', 'porta', 'massa', 'erat', 'nam', 'ante', 'primis', 'faucibus',
  'orci', 'luctus', 'ultrices', 'posuere', 'cubilia', 'curae', 'nec', 'sapien',
  'pellentesque', 'habitant', 'morbi', 'tristique', 'senectus', 'netus',
  'malesuada', 'fames', 'turpis', 'egestas', 'integer', 'feugiat', 'scelerisque',
  'varius', 'nunc', 'mattis', 'molestie', 'blandit', 'tellus', 'rutrum',
  'pulvinar', 'neque', 'gravida', 'arcu', 'cursus', 'vitae', 'congue', 'mauris',
  'rhoncus', 'aenean', 'pretium', 'vulputate', 'diam', 'euismod', 'lacinia',
  'nibh', 'cras', 'pharetra', 'tortor', 'condimentum', 'auctor', 'augue',
  'tincidunt', 'leo', 'dapibus', 'elementum', 'justo', 'donec', 'placerat',
  'at', 'imperdiet', 'interdum', 'suscipit', 'quam', 'libero', 'praesent',
  'iaculis', 'sollicitudin', 'tempus', 'urna', 'fermentum', 'ultricies',
  'lectus', 'ornare', 'purus', 'ac', 'dignissim', 'convallis', 'sagittis',
]

const LOREM_OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit'

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomWord() {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function generateSentence() {
  const length = randomInt(6, 15)
  const words = []
  for (let i = 0; i < length; i++) {
    words.push(randomWord())
  }
  words[0] = capitalize(words[0])
  return words.join(' ') + '.'
}

function generateParagraph() {
  const sentenceCount = randomInt(4, 8)
  const sentences = []
  for (let i = 0; i < sentenceCount; i++) {
    sentences.push(generateSentence())
  }
  return sentences.join(' ')
}

function generate(count, type, startWithLorem) {
  if (type === 'words') {
    const words = []
    if (startWithLorem) {
      const loremWords = LOREM_OPENING.toLowerCase().split(' ')
      for (let i = 0; i < Math.min(count, loremWords.length); i++) {
        words.push(loremWords[i])
      }
    }
    while (words.length < count) {
      words.push(randomWord())
    }
    if (words.length > 0) {
      words[0] = capitalize(words[0])
    }
    return words.slice(0, count).join(' ')
  }

  if (type === 'sentences') {
    const sentences = []
    for (let i = 0; i < count; i++) {
      if (i === 0 && startWithLorem) {
        const extra = generateSentence()
        sentences.push(LOREM_OPENING + ', ' + extra.charAt(0).toLowerCase() + extra.slice(1))
      } else {
        sentences.push(generateSentence())
      }
    }
    return sentences.join(' ')
  }

  // paragraphs
  const paragraphs = []
  for (let i = 0; i < count; i++) {
    if (i === 0 && startWithLorem) {
      const para = generateParagraph()
      paragraphs.push(LOREM_OPENING + '. ' + para)
    } else {
      paragraphs.push(generateParagraph())
    }
  }
  return paragraphs.join('\n\n')
}

export default function LoremIpsumTool() {
  const [count, setCount] = useState(3)
  const [type, setType] = useState('paragraphs')
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [output, setOutput] = useState('')

  const handleGenerate = useCallback(() => {
    const clamped = Math.max(1, Math.min(20, count))
    setOutput(generate(clamped, type, startWithLorem))
  }, [count, type, startWithLorem])

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-4">
        {/* Count */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Count
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={count}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10)
              if (!isNaN(v)) setCount(Math.max(1, Math.min(20, v)))
            }}
            className="w-full bg-elevated border border-border-subtle rounded-lg px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>

        {/* Type */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="bg-elevated border border-border-subtle rounded-lg px-3 py-1.5 text-[13px] text-text-primary focus:outline-none focus:border-accent transition-colors duration-150"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>

        {/* Start with Lorem toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={startWithLorem}
            onChange={(e) => setStartWithLorem(e.target.checked)}
            className="accent-accent"
          />
          <span className="text-[13px] text-text-primary">
            Start with "Lorem ipsum..."
          </span>
        </label>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
      >
        Generate
      </button>

      {/* Output */}
      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-text-secondary">
              Generated text
            </label>
            <CopyButton text={output} />
          </div>
          <div className="bg-surface border border-border-subtle rounded-lg p-4">
            <div className="text-[13px] text-text-primary whitespace-pre-wrap leading-relaxed select-all">
              {output}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
