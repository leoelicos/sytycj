import { highlightJs } from '../lib/highlight.ts'

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="code" aria-label="Code sample">
      <code
        className="language-javascript"
        // Prism escapes the source before wrapping tokens, and `code` is first-party data.
        dangerouslySetInnerHTML={{ __html: highlightJs(code) }}
      />
    </pre>
  )
}
