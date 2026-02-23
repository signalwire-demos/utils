import { useState, useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'
import ToggleGroup from '../../components/shared/ToggleGroup'

const modeOptions = [
  { value: 'encode', label: 'Text → Morse' },
  { value: 'decode', label: 'Morse → Text' },
]

const CHAR_TO_MORSE = {
  A: '.-',    B: '-...',  C: '-.-.',  D: '-..',   E: '.',
  F: '..-.',  G: '--.',   H: '....',  I: '..',    J: '.---',
  K: '-.-',   L: '.-..',  M: '--',    N: '-.',    O: '---',
  P: '.--.',  Q: '--.-',  R: '.-.',   S: '...',   T: '-',
  U: '..-',   V: '...-',  W: '.--',   X: '-..-',  Y: '-.--',
  Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-',  ',': '--..--',  '?': '..--..',  "'": '.----.',
  '!': '-.-.--',  '/': '-..-.',   '(': '-.--.',   ')': '-.--.-',
  '&': '.-...',   ':': '---...',  ';': '-.-.-.',  '=': '-...-',
  '+': '.-.-.',   '-': '-....-',  '_': '..--.-',  '"': '.-..-.',
  '$': '...-..-', '@': '.--.-.',
}

const MORSE_TO_CHAR = Object.fromEntries(
  Object.entries(CHAR_TO_MORSE).map(([char, morse]) => [morse, char])
)

function textToMorse(str) {
  return str
    .toUpperCase()
    .split('')
    .map((char) => {
      if (char === ' ') return '/'
      const morse = CHAR_TO_MORSE[char]
      if (!morse) throw new Error(`Unsupported character: "${char}"`)
      return morse
    })
    .join(' ')
}

function morseToText(str) {
  return str
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => {
          if (!code) return ''
          const char = MORSE_TO_CHAR[code]
          if (!char) throw new Error(`Unknown morse sequence: "${code}"`)
          return char
        })
        .join('')
    )
    .join(' ')
}

export default function MorseCodeTool() {
  const [mode, setMode] = useState('encode')
  const { input, setInput, output, error, processInput, swap } = useToolState()

  useEffect(() => {
    processInput((text) => {
      if (mode === 'encode') {
        return textToMorse(text)
      }
      return morseToText(text)
    })
  }, [input, mode, processInput])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputPlaceholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter morse code (dots and dashes)...'}
      outputPlaceholder={mode === 'encode' ? 'Morse code will appear here...' : 'Decoded text will appear here...'}
      inputLabel={mode === 'encode' ? 'Text' : 'Morse Code'}
      outputLabel={mode === 'encode' ? 'Morse Code' : 'Text'}
      error={error}
      onSwap={() => {
        swap()
        setMode(mode === 'encode' ? 'decode' : 'encode')
      }}
    >
      <ToggleGroup options={modeOptions} value={mode} onChange={setMode} />
    </InputOutput>
  )
}
