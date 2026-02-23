import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

export const decoderTheme = EditorView.theme({
  '&': {
    backgroundColor: '#111113',
    color: '#EDEDEF',
    fontSize: '13px',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  },
  '.cm-content': {
    caretColor: '#5B5BD6',
    padding: '8px 0',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: '#5B5BD6',
  },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'rgba(91, 91, 214, 0.2)',
  },
  '.cm-gutters': {
    backgroundColor: '#111113',
    color: '#5C5C5E',
    border: 'none',
    paddingRight: '8px',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
    color: '#8B8B8D',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  '.cm-foldPlaceholder': {
    backgroundColor: '#1A1A1E',
    border: '1px solid #2A2A2E',
    color: '#8B8B8D',
  },
  '.cm-tooltip': {
    backgroundColor: '#1A1A1E',
    border: '1px solid #2A2A2E',
    color: '#EDEDEF',
  },
  '.cm-line': {
    padding: '0 8px',
  },
}, { dark: true })

const highlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#C678DD' },
  { tag: [tags.name, tags.deleted, tags.character, tags.macroName], color: '#E06C75' },
  { tag: [tags.function(tags.variableName), tags.labelName], color: '#61AFEF' },
  { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: '#D19A66' },
  { tag: [tags.definition(tags.name), tags.separator], color: '#ABB2BF' },
  { tag: [tags.typeName, tags.className, tags.number, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: '#E5C07B' },
  { tag: [tags.operator, tags.operatorKeyword, tags.url, tags.escape, tags.regexp, tags.link, tags.special(tags.string)], color: '#56B6C2' },
  { tag: [tags.meta, tags.comment], color: '#5C5C5E' },
  { tag: tags.strong, fontWeight: 'bold' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
  { tag: tags.link, color: '#56B6C2', textDecoration: 'underline' },
  { tag: tags.heading, fontWeight: 'bold', color: '#E06C75' },
  { tag: [tags.atom, tags.bool, tags.special(tags.variableName)], color: '#D19A66' },
  { tag: [tags.processingInstruction, tags.string, tags.inserted], color: '#98C379' },
  { tag: tags.invalid, color: '#E06C75' },
])

export const decoderHighlighting = syntaxHighlighting(highlightStyle)
