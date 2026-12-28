import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { hybridSearch } from './search.ts'

const server = new McpServer({ name: 'robe-docs', version: '1.0.0' })

server.registerTool(
  'search_docs',
  {
    // The model reads this description to decide when to call the tool
    description:
      'Searches the documentation and specs of the robe-ui React library. ' +
      'Use it before writing or explaining code that uses this library.',
    inputSchema: {
      question: z.string().describe('What you want to know, in a full sentence'),
      k: z.number().int().min(1).max(20).default(5).describe('Number of results'),
    },
  },
  async ({ question, k }) => {
    const chunks = await hybridSearch(question, k)
    const text = chunks
      .map((c) => `${c.component} > ${c.heading} (${c.source})\n\n${c.content}`)
      .join('\n\n---\n\n')
    return { content: [{ type: 'text', text }] }
  },
)

// Never use console.log here: standard output carries the MCP messages
await server.connect(new StdioServerTransport())
