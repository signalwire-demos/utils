import { useState, useMemo } from 'react'
import CodeEditor from '../../components/shared/CodeEditor'

function computeStats(text) {
  if (!text) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      avgWordLength: 0,
      readingTime: '0 sec',
      speakingTime: '0 sec',
      uniqueWords: 0,
      topWords: [],
    }
  }

  const characters = text.length
  const charactersNoSpaces = text.replace(/\s/g, '').length

  // Words: split on whitespace, filter empty
  const wordList = text.split(/\s+/).filter(w => w.length > 0)
  const words = wordList.length

  // Sentences: split on sentence terminators
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length

  // Paragraphs: split on double newlines
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length || (text.trim() ? 1 : 0)

  // Lines
  const lines = text.split('\n').length

  // Average word length
  const avgWordLength = words > 0
    ? Math.round((wordList.reduce((sum, w) => sum + w.replace(/[^a-zA-Z0-9]/g, '').length, 0) / words) * 100) / 100
    : 0

  // Reading time (avg 238 words per minute)
  const readingMinutes = words / 238
  const readingTime = formatTime(readingMinutes)

  // Speaking time (avg 150 words per minute)
  const speakingMinutes = words / 150
  const speakingTime = formatTime(speakingMinutes)

  // Unique words and frequency
  const wordFreq = {}
  wordList.forEach(w => {
    const normalized = w.toLowerCase().replace(/[^a-zA-Z0-9'-]/g, '')
    if (normalized) {
      wordFreq[normalized] = (wordFreq[normalized] || 0) + 1
    }
  })

  const uniqueWords = Object.keys(wordFreq).length
  const topWords = Object.entries(wordFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }))

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    lines,
    avgWordLength,
    readingTime,
    speakingTime,
    uniqueWords,
    topWords,
  }
}

function formatTime(minutes) {
  if (minutes < 1) {
    const seconds = Math.ceil(minutes * 60)
    return `${seconds} sec`
  }
  const mins = Math.floor(minutes)
  const secs = Math.round((minutes - mins) * 60)
  if (secs === 0) return `${mins} min`
  return `${mins} min ${secs} sec`
}

function StatCard({ label, value }) {
  return (
    <div className="bg-elevated border border-border-subtle rounded-lg px-4 py-3">
      <div className="text-[12px] text-text-tertiary mb-1">{label}</div>
      <div className="text-[18px] font-semibold text-text-primary font-mono">{value}</div>
    </div>
  )
}

export default function TextStatisticsTool() {
  const [input, setInput] = useState('')

  const stats = useMemo(() => computeStats(input), [input])

  return (
    <div className="flex flex-col gap-4">
      {/* Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-medium text-text-secondary">Input Text</label>
        <CodeEditor
          value={input}
          onChange={setInput}
          placeholder="Paste or type text to analyze..."
          height="calc(100vh - 380px)"
        />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        <StatCard label="Characters" value={stats.characters.toLocaleString()} />
        <StatCard label="Characters (no spaces)" value={stats.charactersNoSpaces.toLocaleString()} />
        <StatCard label="Words" value={stats.words.toLocaleString()} />
        <StatCard label="Sentences" value={stats.sentences.toLocaleString()} />
        <StatCard label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
        <StatCard label="Lines" value={stats.lines.toLocaleString()} />
        <StatCard label="Avg Word Length" value={stats.avgWordLength} />
        <StatCard label="Unique Words" value={stats.uniqueWords.toLocaleString()} />
        <StatCard label="Reading Time" value={stats.readingTime} />
        <StatCard label="Speaking Time" value={stats.speakingTime} />
      </div>

      {/* Most frequent words */}
      {stats.topWords.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-text-secondary">
            Most Frequent Words (Top 10)
          </label>
          <div className="bg-elevated border border-border-subtle rounded-lg divide-y divide-border-subtle">
            {stats.topWords.map((item, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-2">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-text-tertiary font-mono w-5 text-right">
                    {i + 1}.
                  </span>
                  <span className="text-[13px] text-text-primary font-mono">{item.word}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-surface rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round((item.count / stats.topWords[0].count) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[12px] text-text-tertiary font-mono w-8 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
