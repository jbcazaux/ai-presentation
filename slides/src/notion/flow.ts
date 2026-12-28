/** Reads the small part of Mermaid that the exercise uses: chains of nodes in named groups. */

export interface FlowNode {
  id: string
  label: string
  /** Label of a node of another group that this one relies on. */
  uses?: string
}

export interface FlowGroup {
  title: string
  nodes: FlowNode[]
}

export function parseFlow(code: string): FlowGroup[] {
  const groups: FlowGroup[] = []
  const links: Array<[string, string]> = []
  let current: FlowGroup | undefined

  for (const line of code.split('\n').map((l) => l.trim())) {
    const group = /^subgraph \w+\["(.*)"\]$/.exec(line)
    if (group) {
      current = { title: group[1], nodes: [] }
      groups.push(current)
    } else if (line === 'end') {
      current = undefined
    } else if (line.includes('-->')) {
      const nodes = line.split('-->').map((part) => {
        const [, id, label] = /^(\w+)(?:\[\(?(.*?)\)?\])?$/.exec(part.trim()) ?? []
        if (!id) throw new Error(`Diagram line not understood: ${line}`)
        return { id, label: label ?? id }
      })
      if (current) current.nodes.push(...nodes)
      else links.push([nodes[0].id, nodes[1].id])
    }
  }

  const all = groups.flatMap((group) => group.nodes)
  for (const [from, to] of links) {
    const target = all.find((node) => node.id === to)
    if (target) target.uses = all.find((node) => node.id === from)?.label
  }
  return groups
}
