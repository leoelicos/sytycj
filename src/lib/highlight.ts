import Prism from 'prismjs'
import 'prismjs/components/prism-javascript.js'

/** Returns HTML-escaped, syntax-highlighted markup for a JavaScript snippet. */
export function highlightJs(code: string): string {
  const grammar = Prism.languages['javascript']
  if (!grammar) {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  return Prism.highlight(code, grammar, 'javascript')
}
