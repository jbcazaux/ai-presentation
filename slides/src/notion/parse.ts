/** Reads the Markdown that Notion exports (Markdown plus a few HTML-like tags). */

export type Inline =
  | string
  | { type: 'code'; text: string }
  | { type: 'bold' | 'italic'; children: Inline[] }
  | { type: 'link' | 'mention'; href: string; children: Inline[] }

export type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'divider' }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; ordered: boolean; items: Block[][] }
  | { type: 'table'; headerColumn: boolean; rows: string[][] }
  | { type: 'callout'; color: string; blocks: Block[] }
  | { type: 'toggle'; summary: string; blocks: Block[] }

const LIST_ITEM = /^(?:-|(\d+)\.) +(.*)$/
const IGNORED = /^<(p|table-of-contents)\s*\/>$/
const ELEMENT = /^<(toggle|callout|table)(\s[^>]*)?>$/

const isBlank = (line: string | undefined) => line === undefined || line.trim() === ''

export function parseBlocks(source: string): Block[] {
  const lines = source.split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const element = ELEMENT.exec(line)
    const heading = /^(#{1,4}) (.*)$/.exec(line)

    if (isBlank(line) || IGNORED.test(line)) {
      i++
    } else if (line.startsWith('```')) {
      const end = closingFence(lines, i)
      blocks.push({
        type: 'code',
        lang: line.slice(3).trim(),
        code: lines.slice(i + 1, end).join('\n'),
      })
      i = end + 1
    } else if (element) {
      const end = closingTag(lines, i, element[1])
      blocks.push(parseElement(element[1], element[2] ?? '', lines.slice(i + 1, end)))
      i = end + 1
    } else if (line === '---') {
      blocks.push({ type: 'divider' })
      i++
    } else if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] })
      i++
    } else if (line.startsWith('> ')) {
      blocks.push({ type: 'quote', text: line.slice(2) })
      i++
    } else if (line.startsWith('|') && /^\|[\s:|-]+\|$/.test(lines[i + 1] ?? '')) {
      let end = i
      while (lines[end]?.startsWith('|')) end++
      const rows = lines.slice(i, end).filter((_, index) => index !== 1)
      blocks.push({ type: 'table', headerColumn: false, rows: rows.map(splitRow) })
      i = end
    } else if (LIST_ITEM.test(line)) {
      const list = parseList(lines, i)
      blocks.push(list.block)
      i = list.end
    } else {
      blocks.push({ type: 'paragraph', text: line.trim() })
      i++
    }
  }
  return blocks
}

function closingFence(lines: string[], start: number): number {
  const end = lines.findIndex((line, index) => index > start && line.startsWith('```'))
  if (end === -1) throw new Error(`Code block never closed: line "${lines[start]}"`)
  return end
}

/** Finds the matching closing tag, ignoring nested elements and code blocks. */
function closingTag(lines: string[], start: number, tag: string): number {
  let depth = 0
  for (let i = start; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.startsWith('```')) {
      i = lines.findIndex((l, index) => index > i && l.trim().startsWith('```'))
      if (i === -1) break
    } else if (line === `<${tag}>` || line.startsWith(`<${tag} `)) {
      depth++
    } else if (line === `</${tag}>` && --depth === 0) {
      return i
    }
  }
  throw new Error(`<${tag}> never closed`)
}

function parseElement(tag: string, attributes: string, lines: string[]): Block {
  if (tag === 'table') {
    const cells = (row: string) =>
      [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => m[1].trim().replace(/\n+/g, ' '))
    const rows = [...lines.join('\n').matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => cells(m[1]))
    return { type: 'table', headerColumn: attributes.includes('header-column="true"'), rows }
  }
  if (tag === 'callout') {
    const color = /color="(\w+?)(?:_bg)?"/.exec(attributes)?.[1] ?? 'gray'
    return { type: 'callout', color, blocks: parseBlocks(lines.join('\n')) }
  }
  const first = lines.findIndex((line) => !isBlank(line))
  return {
    type: 'toggle',
    summary: lines[first]?.trim() ?? '',
    blocks: parseBlocks(lines.slice(first + 1).join('\n')),
  }
}

const splitRow = (line: string) =>
  line
    .trim()
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim())

function parseList(lines: string[], start: number): { block: Block; end: number } {
  const ordered = /^\d/.test(lines[start])
  const items: Block[][] = []
  let i = start

  while (i < lines.length) {
    const item = LIST_ITEM.exec(lines[i])
    if (!item || (item[1] !== undefined) !== ordered) break
    i++

    // What belongs to the item is indented, with blank lines in between.
    const children: string[] = []
    while (i < lines.length) {
      let next = i
      while (next < lines.length && isBlank(lines[next])) next++
      if (!/^\s{2,}\S/.test(lines[next] ?? '')) break
      children.push(...lines.slice(i, next + 1))
      i = next + 1
    }
    items.push([{ type: 'paragraph', text: item[2] }, ...parseBlocks(dedent(children))])
  }
  return { block: { type: 'list', ordered, items }, end: i }
}

function dedent(lines: string[]): string {
  const indents = lines.filter((line) => !isBlank(line)).map((line) => line.search(/\S/))
  const indent = Math.min(...indents)
  return lines.map((line) => line.slice(indent)).join('\n')
}

const INLINE =
  /\\([^\w\s])|<code>([\s\S]*?)<\/code>|<(b|i)>([\s\S]*?)<\/\3>|<mention url="([^"]*)">([\s\S]*?)<\/mention>|\[([^\]]+)\]\(([^)\s]+)\)/g

export function parseInline(text: string): Inline[] {
  const nodes: Inline[] = []
  const push = (node: Inline) => {
    const last = nodes.at(-1)
    if (typeof node === 'string' && typeof last === 'string') nodes[nodes.length - 1] = last + node
    else if (node !== '') nodes.push(node)
  }

  let position = 0
  for (const match of text.matchAll(INLINE)) {
    const [all, escaped, code, tag, styled, mentionUrl, mention, label, href] = match
    push(text.slice(position, match.index))
    position = match.index + all.length

    if (escaped !== undefined) push(escaped)
    else if (code !== undefined) push({ type: 'code', text: code })
    else if (tag) push({ type: tag === 'b' ? 'bold' : 'italic', children: parseInline(styled) })
    else if (mention) push({ type: 'mention', href: mentionUrl, children: parseInline(mention) })
    else push({ type: 'link', href, children: parseInline(label) })
  }
  push(text.slice(position))
  return nodes
}

/** The text without its formatting, for titles and labels. */
export function plainText(text: string): string {
  const flatten = (nodes: Inline[]): string =>
    nodes
      .map((node) => {
        if (typeof node === 'string') return node
        return node.type === 'code' ? node.text : flatten(node.children)
      })
      .join('')
  return flatten(parseInline(text))
}
