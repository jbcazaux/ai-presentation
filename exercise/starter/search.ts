import { db, toVector } from '../lib/db.ts'
import { embed } from './embed.ts'

export type Result = {
  id: string
  doc_type: string
  component: string
  heading: string
  source: string
  content: string
  score: number
}
export type Mode = 'vector' | 'text' | 'hybrid'

/** By meaning: the chunks whose vector is closest to the question's vector. */
export async function vectorSearch(question: string, k: number): Promise<Result[]> {
  // The question becomes a vector too, with the function of step 4.
  const [vector] = await embed([question])

  // Postgres replaces $1 with the question's vector, and $2 with k, the number of results.
  // embedding <=> $1 is the distance between a chunk and the question: 0 means the same meaning.
  // The score is 1 - distance, so that the best result has the highest score.
  const { rows } = await db.query(
    `SELECT id, doc_type, component, heading, source, content,
            1 - (embedding <=> $1) AS score
     FROM chunks
     -- TODO step 5: replace this line with one that orders the chunks by their distance to the question ($1)
     LIMIT $2`,
    [toVector(vector), k],
  )
  return rows
}

/** By words: the chunks that contain at least one word of the question. */
export async function textSearch(question: string, k: number): Promise<Result[]> {
  // Postgres replaces $1 with the question, and $2 with k, the number of results.
  // "words" is the column with the words of each chunk, and any_word($1) gives those of the question.
  // words @@ any_word($1) is true when they have at least one word in common.
  // The score comes from ts_rank: how well the chunk matches the question.
  const { rows } = await db.query(
    `SELECT id, doc_type, component, heading, source, content,
            ts_rank(words, any_word($1)) AS score
     FROM chunks
     -- TODO step 6: replace this line with one that keeps only the chunks where words contain any word of the question ($1)
     ORDER BY score DESC
     LIMIT $2`,
    [question, k],
  )
  return rows
}

/** Both searches together. Like in a championship, each result earns points for its position. */
export async function hybridSearch(question: string, k: number): Promise<Result[]> {
  const lists = await Promise.all([
    vectorSearch(question, 20),
    textSearch(question, 20),
  ])
  const merged = new Map<string, Result>()
  for (const list of lists) {
    for (const [index, result] of list.entries()) {
      const position = index + 1
      const points = 1 / (60 + position)
      // A chunk found by both searches adds up its points
      const known = merged.get(result.id)
      if (known) known.score += points
      else merged.set(result.id, { ...result, score: points })
    }
  }
  return [...merged.values()].sort((a, b) => b.score - a.score).slice(0, k)
}

export const searches = {
  vector: vectorSearch,
  text: textSearch,
  hybrid: hybridSearch,
}

if (import.meta.main) {
  const [mode, question, k = '5'] = process.argv.slice(2)
  if (!(mode in searches) || !question) {
    console.error('Usage: node search.ts vector|text|hybrid "your question" [k]')
    process.exit(1)
  }
  const results = await searches[mode as Mode](question, Number(k))
  results.forEach((r, i) => {
    console.log(
      `${i + 1}. ${r.score.toFixed(3)}  [${r.doc_type}] ${r.component} > ${r.heading}`,
    )
  })
}
