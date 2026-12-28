import { Button } from '@jbcazaux/robe-ui'
import { useRef, useState } from 'react'

/** What people type. Other languages (txt, json) are what they get back, or a text to read. */
const TYPED: Record<string, string> = { bash: 'Terminal', sql: 'SQL', ts: 'TypeScript' }

interface CodeBlockProps {
  code: string
  lang: string
  canCopy: boolean
}

export function CodeBlock({ code, lang, canCopy }: CodeBlockProps) {
  const [isCopied, setIsCopied] = useState(false)
  const text = useRef<HTMLElement>(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      // The browser refuses to copy, for example without HTTPS: select the text instead.
      window.getSelection()?.selectAllChildren(text.current!)
    }
  }

  const label = canCopy ? TYPED[lang] : undefined

  return (
    <div className="code" data-typed={label ? true : undefined}>
      {label && <span className="code-label">{label}</span>}
      <pre data-lang={lang}>
        <code ref={text}>{code}</code>
      </pre>
      {canCopy && (
        <Button variant={label ? 'secondary' : 'ghost'} size="small" onPress={copy}>
          {isCopied ? 'Copied' : 'Copy'}
        </Button>
      )}
    </div>
  )
}
