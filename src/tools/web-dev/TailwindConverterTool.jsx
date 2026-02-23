import { useEffect } from 'react'
import useToolState from '../../hooks/useToolState'
import InputOutput from '../../components/shared/InputOutput'

// Spacing scale: key -> rem value
const SPACING = {
  '0': '0',
  '0.5': '0.125rem',
  '1': '0.25rem',
  '1.5': '0.375rem',
  '2': '0.5rem',
  '2.5': '0.625rem',
  '3': '0.75rem',
  '3.5': '0.875rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '7': '1.75rem',
  '8': '2rem',
  '9': '2.25rem',
  '10': '2.5rem',
  '11': '2.75rem',
  '12': '3rem',
  'px': '1px',
}

// Build spacing-based class maps
function buildSpacingClasses() {
  const map = {}

  const spacingProps = [
    { prefix: 'p', props: ['padding'] },
    { prefix: 'px', props: ['padding-left', 'padding-right'] },
    { prefix: 'py', props: ['padding-top', 'padding-bottom'] },
    { prefix: 'pt', props: ['padding-top'] },
    { prefix: 'pb', props: ['padding-bottom'] },
    { prefix: 'pl', props: ['padding-left'] },
    { prefix: 'pr', props: ['padding-right'] },
    { prefix: 'm', props: ['margin'] },
    { prefix: 'mx', props: ['margin-left', 'margin-right'] },
    { prefix: 'my', props: ['margin-top', 'margin-bottom'] },
    { prefix: 'mt', props: ['margin-top'] },
    { prefix: 'mb', props: ['margin-bottom'] },
    { prefix: 'ml', props: ['margin-left'] },
    { prefix: 'mr', props: ['margin-right'] },
    { prefix: 'gap', props: ['gap'] },
  ]

  for (const { prefix, props } of spacingProps) {
    for (const [key, value] of Object.entries(SPACING)) {
      const className = `${prefix}-${key}`
      map[className] = props.map((p) => `${p}: ${value};`).join('\n  ')
    }
  }

  // Negative margins
  const marginPrefixes = [
    { prefix: '-m', props: ['margin'] },
    { prefix: '-mx', props: ['margin-left', 'margin-right'] },
    { prefix: '-my', props: ['margin-top', 'margin-bottom'] },
    { prefix: '-mt', props: ['margin-top'] },
    { prefix: '-mb', props: ['margin-bottom'] },
    { prefix: '-ml', props: ['margin-left'] },
    { prefix: '-mr', props: ['margin-right'] },
  ]

  for (const { prefix, props } of marginPrefixes) {
    for (const [key, value] of Object.entries(SPACING)) {
      if (key === '0' || key === 'px') continue
      const className = `${prefix}-${key}`
      const negValue = `-${value}`
      map[className] = props.map((p) => `${p}: ${negValue};`).join('\n  ')
    }
  }

  return map
}

// Static class map for non-spacing utilities
const STATIC_CLASSES = {
  // Display
  flex: 'display: flex;',
  block: 'display: block;',
  inline: 'display: inline;',
  'inline-block': 'display: inline-block;',
  'inline-flex': 'display: inline-flex;',
  grid: 'display: grid;',
  'inline-grid': 'display: inline-grid;',
  hidden: 'display: none;',
  contents: 'display: contents;',

  // Flexbox
  'items-center': 'align-items: center;',
  'items-start': 'align-items: flex-start;',
  'items-end': 'align-items: flex-end;',
  'items-baseline': 'align-items: baseline;',
  'items-stretch': 'align-items: stretch;',
  'justify-center': 'justify-content: center;',
  'justify-between': 'justify-content: space-between;',
  'justify-around': 'justify-content: space-around;',
  'justify-evenly': 'justify-content: space-evenly;',
  'justify-start': 'justify-content: flex-start;',
  'justify-end': 'justify-content: flex-end;',
  'flex-col': 'flex-direction: column;',
  'flex-row': 'flex-direction: row;',
  'flex-col-reverse': 'flex-direction: column-reverse;',
  'flex-row-reverse': 'flex-direction: row-reverse;',
  'flex-wrap': 'flex-wrap: wrap;',
  'flex-nowrap': 'flex-wrap: nowrap;',
  'flex-wrap-reverse': 'flex-wrap: wrap-reverse;',
  'flex-1': 'flex: 1 1 0%;',
  'flex-auto': 'flex: 1 1 auto;',
  'flex-initial': 'flex: 0 1 auto;',
  'flex-none': 'flex: none;',
  'flex-grow': 'flex-grow: 1;',
  'flex-grow-0': 'flex-grow: 0;',
  'flex-shrink': 'flex-shrink: 1;',
  'flex-shrink-0': 'flex-shrink: 0;',
  'self-auto': 'align-self: auto;',
  'self-start': 'align-self: flex-start;',
  'self-end': 'align-self: flex-end;',
  'self-center': 'align-self: center;',
  'self-stretch': 'align-self: stretch;',

  // Grid
  'grid-cols-1': 'grid-template-columns: repeat(1, minmax(0, 1fr));',
  'grid-cols-2': 'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-cols-3': 'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-cols-4': 'grid-template-columns: repeat(4, minmax(0, 1fr));',
  'grid-cols-6': 'grid-template-columns: repeat(6, minmax(0, 1fr));',
  'grid-cols-12': 'grid-template-columns: repeat(12, minmax(0, 1fr));',
  'col-span-1': 'grid-column: span 1 / span 1;',
  'col-span-2': 'grid-column: span 2 / span 2;',
  'col-span-3': 'grid-column: span 3 / span 3;',
  'col-span-4': 'grid-column: span 4 / span 4;',
  'col-span-6': 'grid-column: span 6 / span 6;',
  'col-span-full': 'grid-column: 1 / -1;',

  // Sizing
  'w-full': 'width: 100%;',
  'w-auto': 'width: auto;',
  'w-screen': 'width: 100vw;',
  'w-min': 'width: min-content;',
  'w-max': 'width: max-content;',
  'w-fit': 'width: fit-content;',
  'w-1/2': 'width: 50%;',
  'w-1/3': 'width: 33.333333%;',
  'w-2/3': 'width: 66.666667%;',
  'w-1/4': 'width: 25%;',
  'w-3/4': 'width: 75%;',
  'h-full': 'height: 100%;',
  'h-auto': 'height: auto;',
  'h-screen': 'height: 100vh;',
  'h-min': 'height: min-content;',
  'h-max': 'height: max-content;',
  'h-fit': 'height: fit-content;',
  'min-h-screen': 'min-height: 100vh;',
  'min-h-full': 'min-height: 100%;',
  'min-h-0': 'min-height: 0;',
  'min-w-0': 'min-width: 0;',
  'min-w-full': 'min-width: 100%;',
  'max-w-none': 'max-width: none;',
  'max-w-xs': 'max-width: 20rem;',
  'max-w-sm': 'max-width: 24rem;',
  'max-w-md': 'max-width: 28rem;',
  'max-w-lg': 'max-width: 32rem;',
  'max-w-xl': 'max-width: 36rem;',
  'max-w-2xl': 'max-width: 42rem;',
  'max-w-3xl': 'max-width: 48rem;',
  'max-w-4xl': 'max-width: 56rem;',
  'max-w-5xl': 'max-width: 64rem;',
  'max-w-6xl': 'max-width: 72rem;',
  'max-w-7xl': 'max-width: 80rem;',
  'max-w-full': 'max-width: 100%;',
  'max-w-screen-sm': 'max-width: 640px;',
  'max-w-screen-md': 'max-width: 768px;',
  'max-w-screen-lg': 'max-width: 1024px;',
  'max-w-screen-xl': 'max-width: 1280px;',

  // Typography
  'text-xs': 'font-size: 0.75rem;\n  line-height: 1rem;',
  'text-sm': 'font-size: 0.875rem;\n  line-height: 1.25rem;',
  'text-base': 'font-size: 1rem;\n  line-height: 1.5rem;',
  'text-lg': 'font-size: 1.125rem;\n  line-height: 1.75rem;',
  'text-xl': 'font-size: 1.25rem;\n  line-height: 1.75rem;',
  'text-2xl': 'font-size: 1.5rem;\n  line-height: 2rem;',
  'text-3xl': 'font-size: 1.875rem;\n  line-height: 2.25rem;',
  'text-4xl': 'font-size: 2.25rem;\n  line-height: 2.5rem;',
  'text-center': 'text-align: center;',
  'text-left': 'text-align: left;',
  'text-right': 'text-align: right;',
  'text-justify': 'text-align: justify;',
  'font-thin': 'font-weight: 100;',
  'font-light': 'font-weight: 300;',
  'font-normal': 'font-weight: 400;',
  'font-medium': 'font-weight: 500;',
  'font-semibold': 'font-weight: 600;',
  'font-bold': 'font-weight: 700;',
  'font-extrabold': 'font-weight: 800;',
  italic: 'font-style: italic;',
  'not-italic': 'font-style: normal;',
  underline: 'text-decoration-line: underline;',
  'line-through': 'text-decoration-line: line-through;',
  'no-underline': 'text-decoration-line: none;',
  uppercase: 'text-transform: uppercase;',
  lowercase: 'text-transform: lowercase;',
  capitalize: 'text-transform: capitalize;',
  'normal-case': 'text-transform: none;',
  truncate:
    'overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;',
  'leading-none': 'line-height: 1;',
  'leading-tight': 'line-height: 1.25;',
  'leading-snug': 'line-height: 1.375;',
  'leading-normal': 'line-height: 1.5;',
  'leading-relaxed': 'line-height: 1.625;',
  'leading-loose': 'line-height: 2;',
  'tracking-tight': 'letter-spacing: -0.025em;',
  'tracking-normal': 'letter-spacing: 0em;',
  'tracking-wide': 'letter-spacing: 0.025em;',
  'tracking-wider': 'letter-spacing: 0.05em;',
  'tracking-widest': 'letter-spacing: 0.1em;',
  'whitespace-nowrap': 'white-space: nowrap;',
  'whitespace-normal': 'white-space: normal;',
  'whitespace-pre': 'white-space: pre;',
  'break-words': 'overflow-wrap: break-word;',
  'break-all': 'word-break: break-all;',

  // Border
  border: 'border-width: 1px;',
  'border-0': 'border-width: 0;',
  'border-2': 'border-width: 2px;',
  'border-4': 'border-width: 4px;',
  'border-8': 'border-width: 8px;',
  'border-t': 'border-top-width: 1px;',
  'border-b': 'border-bottom-width: 1px;',
  'border-l': 'border-left-width: 1px;',
  'border-r': 'border-right-width: 1px;',
  rounded: 'border-radius: 0.25rem;',
  'rounded-sm': 'border-radius: 0.125rem;',
  'rounded-md': 'border-radius: 0.375rem;',
  'rounded-lg': 'border-radius: 0.5rem;',
  'rounded-xl': 'border-radius: 0.75rem;',
  'rounded-2xl': 'border-radius: 1rem;',
  'rounded-3xl': 'border-radius: 1.5rem;',
  'rounded-full': 'border-radius: 9999px;',
  'rounded-none': 'border-radius: 0;',
  'border-solid': 'border-style: solid;',
  'border-dashed': 'border-style: dashed;',
  'border-dotted': 'border-style: dotted;',
  'border-none': 'border-style: none;',

  // Background / color
  'bg-white': 'background-color: #ffffff;',
  'bg-black': 'background-color: #000000;',
  'bg-transparent': 'background-color: transparent;',
  'bg-current': 'background-color: currentColor;',
  'text-white': 'color: #ffffff;',
  'text-black': 'color: #000000;',
  'text-transparent': 'color: transparent;',
  'text-current': 'color: currentColor;',
  'border-white': 'border-color: #ffffff;',
  'border-black': 'border-color: #000000;',
  'border-transparent': 'border-color: transparent;',

  // Position
  relative: 'position: relative;',
  absolute: 'position: absolute;',
  fixed: 'position: fixed;',
  sticky: 'position: sticky;',
  static: 'position: static;',
  'top-0': 'top: 0;',
  'right-0': 'right: 0;',
  'bottom-0': 'bottom: 0;',
  'left-0': 'left: 0;',
  'inset-0': 'inset: 0;',
  'inset-x-0': 'left: 0;\n  right: 0;',
  'inset-y-0': 'top: 0;\n  bottom: 0;',
  'z-0': 'z-index: 0;',
  'z-10': 'z-index: 10;',
  'z-20': 'z-index: 20;',
  'z-30': 'z-index: 30;',
  'z-40': 'z-index: 40;',
  'z-50': 'z-index: 50;',
  'z-auto': 'z-index: auto;',

  // Overflow
  'overflow-hidden': 'overflow: hidden;',
  'overflow-auto': 'overflow: auto;',
  'overflow-scroll': 'overflow: scroll;',
  'overflow-visible': 'overflow: visible;',
  'overflow-x-auto': 'overflow-x: auto;',
  'overflow-y-auto': 'overflow-y: auto;',
  'overflow-x-hidden': 'overflow-x: hidden;',
  'overflow-y-hidden': 'overflow-y: hidden;',

  // Cursor / interaction
  'cursor-pointer': 'cursor: pointer;',
  'cursor-default': 'cursor: default;',
  'cursor-not-allowed': 'cursor: not-allowed;',
  'cursor-wait': 'cursor: wait;',
  'cursor-text': 'cursor: text;',
  'cursor-move': 'cursor: move;',
  'select-none': 'user-select: none;',
  'select-text': 'user-select: text;',
  'select-all': 'user-select: all;',
  'select-auto': 'user-select: auto;',
  'pointer-events-none': 'pointer-events: none;',
  'pointer-events-auto': 'pointer-events: auto;',

  // Opacity
  'opacity-0': 'opacity: 0;',
  'opacity-5': 'opacity: 0.05;',
  'opacity-10': 'opacity: 0.1;',
  'opacity-20': 'opacity: 0.2;',
  'opacity-25': 'opacity: 0.25;',
  'opacity-30': 'opacity: 0.3;',
  'opacity-40': 'opacity: 0.4;',
  'opacity-50': 'opacity: 0.5;',
  'opacity-60': 'opacity: 0.6;',
  'opacity-70': 'opacity: 0.7;',
  'opacity-75': 'opacity: 0.75;',
  'opacity-80': 'opacity: 0.8;',
  'opacity-90': 'opacity: 0.9;',
  'opacity-100': 'opacity: 1;',

  // Transition / animation
  transition:
    'transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;',
  'transition-all':
    'transition-property: all;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;',
  'transition-colors':
    'transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;',
  'transition-none': 'transition-property: none;',
  'duration-75': 'transition-duration: 75ms;',
  'duration-100': 'transition-duration: 100ms;',
  'duration-150': 'transition-duration: 150ms;',
  'duration-200': 'transition-duration: 200ms;',
  'duration-300': 'transition-duration: 300ms;',
  'duration-500': 'transition-duration: 500ms;',
  'ease-linear': 'transition-timing-function: linear;',
  'ease-in': 'transition-timing-function: cubic-bezier(0.4, 0, 1, 1);',
  'ease-out': 'transition-timing-function: cubic-bezier(0, 0, 0.2, 1);',
  'ease-in-out': 'transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);',

  // Shadow
  'shadow-sm': 'box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);',
  shadow: 'box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);',
  'shadow-md':
    'box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);',
  'shadow-lg':
    'box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);',
  'shadow-xl':
    'box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);',
  'shadow-2xl': 'box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);',
  'shadow-inner': 'box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05);',
  'shadow-none': 'box-shadow: 0 0 #0000;',

  // Transform
  'transform-none': 'transform: none;',
  'rotate-0': 'transform: rotate(0deg);',
  'rotate-1': 'transform: rotate(1deg);',
  'rotate-2': 'transform: rotate(2deg);',
  'rotate-3': 'transform: rotate(3deg);',
  'rotate-6': 'transform: rotate(6deg);',
  'rotate-12': 'transform: rotate(12deg);',
  'rotate-45': 'transform: rotate(45deg);',
  'rotate-90': 'transform: rotate(90deg);',
  'rotate-180': 'transform: rotate(180deg);',
  'scale-0': 'transform: scale(0);',
  'scale-50': 'transform: scale(.5);',
  'scale-75': 'transform: scale(.75);',
  'scale-90': 'transform: scale(.9);',
  'scale-95': 'transform: scale(.95);',
  'scale-100': 'transform: scale(1);',
  'scale-105': 'transform: scale(1.05);',
  'scale-110': 'transform: scale(1.1);',
  'scale-125': 'transform: scale(1.25);',
  'scale-150': 'transform: scale(1.5);',

  // Object fit
  'object-contain': 'object-fit: contain;',
  'object-cover': 'object-fit: cover;',
  'object-fill': 'object-fit: fill;',
  'object-none': 'object-fit: none;',
  'object-center': 'object-position: center;',

  // Visibility
  visible: 'visibility: visible;',
  invisible: 'visibility: hidden;',

  // Aspect ratio
  'aspect-auto': 'aspect-ratio: auto;',
  'aspect-square': 'aspect-ratio: 1 / 1;',
  'aspect-video': 'aspect-ratio: 16 / 9;',

  // Misc
  'sr-only':
    'position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0, 0, 0, 0);\n  white-space: nowrap;\n  border-width: 0;',
  'not-sr-only':
    'position: static;\n  width: auto;\n  height: auto;\n  padding: 0;\n  margin: 0;\n  overflow: visible;\n  clip: auto;\n  white-space: normal;',
  'outline-none':
    'outline: 2px solid transparent;\n  outline-offset: 2px;',
  'ring-0': 'box-shadow: var(--tw-ring-inset) 0 0 0 calc(0px + var(--tw-ring-offset-width)) var(--tw-ring-color);',
  'appearance-none': 'appearance: none;',
  'resize-none': 'resize: none;',
  resize: 'resize: both;',
  'resize-x': 'resize: horizontal;',
  'resize-y': 'resize: vertical;',
  'list-none': 'list-style-type: none;',
  'list-disc': 'list-style-type: disc;',
  'list-decimal': 'list-style-type: decimal;',
  'list-inside': 'list-style-position: inside;',
  'list-outside': 'list-style-position: outside;',
}

// Build the full class map by merging static and generated spacing classes
const CLASS_MAP = { ...STATIC_CLASSES, ...buildSpacingClasses() }

// Also add w-{n} and h-{n} for common spacing values
const SIZE_SPACING = {
  '0': '0',
  '0.5': '0.125rem',
  '1': '0.25rem',
  '1.5': '0.375rem',
  '2': '0.5rem',
  '2.5': '0.625rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '8': '2rem',
  '10': '2.5rem',
  '12': '3rem',
  '14': '3.5rem',
  '16': '4rem',
  '20': '5rem',
  '24': '6rem',
  '28': '7rem',
  '32': '8rem',
  '36': '9rem',
  '40': '10rem',
  '44': '11rem',
  '48': '12rem',
  '52': '13rem',
  '56': '14rem',
  '60': '15rem',
  '64': '16rem',
  '72': '18rem',
  '80': '20rem',
  '96': '24rem',
  'px': '1px',
}

for (const [key, value] of Object.entries(SIZE_SPACING)) {
  CLASS_MAP[`w-${key}`] = `width: ${value};`
  CLASS_MAP[`h-${key}`] = `height: ${value};`
}

function convertTailwindToCss(input) {
  const classes = input
    .trim()
    .split(/\s+/)
    .filter((c) => c.length > 0)

  if (classes.length === 0) return ''

  const resolved = []
  const unresolved = []

  for (const cls of classes) {
    // Strip pseudo-class/responsive prefixes for lookup (hover:, sm:, md:, lg:, focus:, etc.)
    // But we'll note the prefix in a comment
    let prefix = ''
    let baseClass = cls

    const prefixMatch = cls.match(
      /^(hover|focus|active|group-hover|focus-within|focus-visible|disabled|first|last|odd|even|sm|md|lg|xl|2xl|dark):(.+)$/
    )
    if (prefixMatch) {
      prefix = prefixMatch[1]
      baseClass = prefixMatch[2]
    }

    const cssValue = CLASS_MAP[baseClass]
    if (cssValue) {
      if (prefix) {
        resolved.push({ cls, css: cssValue, prefix })
      } else {
        resolved.push({ cls, css: cssValue, prefix: '' })
      }
    } else {
      unresolved.push(cls)
    }
  }

  let output = ''

  if (resolved.length > 0) {
    // Group by prefix
    const noPrefix = resolved.filter((r) => !r.prefix)
    const withPrefix = resolved.filter((r) => r.prefix)

    if (noPrefix.length > 0) {
      output += `.element {\n`
      for (const item of noPrefix) {
        output += `  /* ${item.cls} */\n`
        // Indent multi-line CSS properties properly
        const lines = item.css.split('\n')
        for (const line of lines) {
          output += `  ${line.trim()}\n`
        }
      }
      output += `}\n`
    }

    // Group prefixed classes
    const prefixGroups = {}
    for (const item of withPrefix) {
      if (!prefixGroups[item.prefix]) {
        prefixGroups[item.prefix] = []
      }
      prefixGroups[item.prefix].push(item)
    }

    const responsiveBreakpoints = {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    }

    for (const [prefix, items] of Object.entries(prefixGroups)) {
      output += '\n'

      if (responsiveBreakpoints[prefix]) {
        output += `@media (min-width: ${responsiveBreakpoints[prefix]}) {\n`
        output += `  .element {\n`
        for (const item of items) {
          output += `    /* ${item.cls} */\n`
          const lines = item.css.split('\n')
          for (const line of lines) {
            output += `    ${line.trim()}\n`
          }
        }
        output += `  }\n`
        output += `}\n`
      } else if (prefix === 'dark') {
        output += `@media (prefers-color-scheme: dark) {\n`
        output += `  .element {\n`
        for (const item of items) {
          output += `    /* ${item.cls} */\n`
          const lines = item.css.split('\n')
          for (const line of lines) {
            output += `    ${line.trim()}\n`
          }
        }
        output += `  }\n`
        output += `}\n`
      } else {
        // Pseudo-class like hover, focus, etc.
        output += `.element:${prefix} {\n`
        for (const item of items) {
          output += `  /* ${item.cls} */\n`
          const lines = item.css.split('\n')
          for (const line of lines) {
            output += `  ${line.trim()}\n`
          }
        }
        output += `}\n`
      }
    }
  }

  if (unresolved.length > 0) {
    output += '\n/* Unrecognized classes (may need manual conversion):\n'
    for (const cls of unresolved) {
      output += `   - ${cls}\n`
    }
    output += '*/\n'
  }

  return output.trim()
}

export default function TailwindConverterTool() {
  const { input, setInput, output, setOutput, error, setError } =
    useToolState()

  useEffect(() => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    try {
      const result = convertTailwindToCss(input)
      setOutput(result)
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to convert Tailwind classes')
      setOutput('')
    }
  }, [input, setOutput, setError])

  return (
    <InputOutput
      input={input}
      onInputChange={setInput}
      output={output}
      inputLanguage="css"
      outputLanguage="css"
      inputPlaceholder="Enter Tailwind classes separated by spaces, e.g. flex items-center p-4 bg-white rounded-lg shadow-md"
      outputPlaceholder="CSS output will appear here..."
      inputLabel="Tailwind Classes"
      outputLabel="CSS"
      error={error}
    />
  )
}
