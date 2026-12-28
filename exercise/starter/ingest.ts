import { db, toVector } from '../lib/db.ts'
import { makeChunks, textToEmbed } from './chunk.ts'
import { embed } from './embed.ts'

const BATCH = 16

const chunks = await makeChunks()
await db.query('TRUNCATE chunks')
const start = Date.now()

for (let i = 0; i < chunks.length; i += BATCH) {
  const batch = chunks.slice(i, i + BATCH)
  const vectors = await embed(batch.map(textToEmbed))

  for (const [j, chunk] of batch.entries()) {
    await db.query(
      `INSERT INTO chunks (doc_type, component, heading, source, content, embedding)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        chunk.docType,
        chunk.component,
        chunk.heading,
        chunk.source,
        chunk.content,
        toVector(vectors[j]),
      ],
    )
  }
  const seconds = Math.round((Date.now() - start) / 1000)
  process.stdout.write(`\r${i + batch.length}/${chunks.length} chunks, ${seconds} s`)
}

const { rows } = await db.query('SELECT count(*) FROM chunks')
console.log(`\n${rows[0].count} rows in the table`)
