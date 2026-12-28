import { CHAT_MODEL } from '../lib/config.ts'
import { ollama } from '../lib/ollama.ts'
import { hybridSearch, type Result } from './search.ts'

/** The rules, the chunks we found, then the question. */
function buildPrompt(question: string, chunks: Result[]): string {
  const context = chunks
    .map(
      (c, i) => `[${i + 1}] ${c.component} > ${c.heading} (${c.doc_type})\n${c.content}`,
    )
    .join('\n\n---\n\n')

  return `You answer questions about the robe-ui React library.

Rules:
- Use only the documentation below, not what you already know.
- After each statement, give the number of its source, like [2].
- If the documentation does not contain the answer, say "The documentation does not cover this." and stop.
- Be short. Answer in the language of the question.

Documentation:

${context}

Question: ${question}`
}

async function chat(prompt: string): Promise<string> {
  const start = Date.now()
  const answer = await ollama<{
    message: { content: string }
    prompt_eval_count: number
  }>('/api/chat', {
    model: CHAT_MODEL,
    messages: [{ role: 'user', content: prompt }],
    stream: false,
    think: false,
    options: { temperature: 0, num_ctx: 8192 },
  })
  const seconds = Math.round((Date.now() - start) / 1000)
  console.log(`(prompt: ${answer.prompt_eval_count} tokens, answered in ${seconds} s)\n`)
  return answer.message.content
}

const args = process.argv.slice(2)
const withoutRag = args.includes('--no-rag')
const [question, k = '5'] = args.filter((arg) => arg !== '--no-rag')

if (withoutRag) {
  console.log(await chat(`${question}\nBe short.`))
} else {
  const chunks = await hybridSearch(question, Number(k))
  console.log(await chat(buildPrompt(question, chunks)))
  console.log('\nSources:')
  chunks.forEach((c, i) => {
    console.log(`[${i + 1}] ${c.component} > ${c.heading} (${c.source})`)
  })
}
