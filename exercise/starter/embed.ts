import { EMBEDDING_MODEL } from '../lib/config.ts'
import { ollama } from '../lib/ollama.ts'

/** Turns each text into a vector of 1024 numbers. */
export async function embed(texts: string[]): Promise<number[][]> {
  // TODO step 4: ask Ollama to turn the texts into vectors.
  // It is one HTTP call to /api/embed, and the ollama() function sends it for you:
  //
  //   const answer = await ollama<{ embeddings: number[][] }>('/api/embed', { ... })
  //
  // 1. Replace { ... } with three fields:
  //      model:    EMBEDDING_MODEL
  //      input:    the texts
  //      truncate: false, to fail if a text is too long instead of cutting it silently
  // 2. Return only the embeddings, not the whole answer.
  //
  // Documentation: https://docs.ollama.com/api/embed
  throw new Error('TODO step 4: embed, in src/embed.ts')
}

/** 1 = same direction, so same meaning. Close to 0 = unrelated. */
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] ** 2
    normB += b[i] ** 2
  }
  return dot / Math.sqrt(normA * normB)
}

if (import.meta.main) {
  const [reference, ...others] = [
    'A Button that shows a spinner while saving',
    'Un bouton avec un indicateur de chargement pendant la sauvegarde',
    'A Button is 40 pixels tall',
    'The bakery opens at 7 in the morning',
  ]
  const [first, ...rest] = await embed([reference, ...others])
  console.log(`Vector: ${first.length} numbers, starting with ${first.slice(0, 4)}\n`)
  console.log(reference)
  others.forEach((text, i) => {
    console.log(`  ${cosineSimilarity(first, rest[i]).toFixed(3)}  ${text}`)
  })
}
