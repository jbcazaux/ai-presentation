import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { searches, type Mode, type Result } from './search.ts'

type Question = { question: string; component: string; contains: string }

const file = path.join(import.meta.dirname, '../eval/questions.json')
const questions: Question[] = JSON.parse(await readFile(file, 'utf8'))

/** A chunk is a good one if it is about the right component and has the expected words. */
function isGood(result: Result, expected: Question): boolean {
  return (
    result.component === expected.component &&
    `${result.heading} ${result.content}`
      .toLowerCase()
      .includes(expected.contains.toLowerCase())
  )
}

const K = 10
const table: Record<string, Record<string, string>> = {}
const misses: string[] = []

for (const mode of Object.keys(searches) as Mode[]) {
  // For each question, the position of the first good chunk (0 = not found)
  const positions: number[] = []
  for (const expected of questions) {
    const results = await searches[mode](expected.question, K)
    const position = results.findIndex((r) => isGood(r, expected)) + 1
    positions.push(position)
    if (position !== 1) {
      misses.push(`${mode.padEnd(6)}  ${position || '-'}  ${expected.question}`)
    }
  }
  const found = (k: number) =>
    `${positions.filter((p) => p > 0 && p <= k).length}/${questions.length}`
  table[mode] = { 'top 1': found(1), 'top 3': found(3), 'top 5': found(5), 'top 10': found(10) }
}

console.table(table)
console.log(`Position of the first good chunk, when it is not 1 (- = not in the top ${K}):`)
console.log(misses.join('\n'))
