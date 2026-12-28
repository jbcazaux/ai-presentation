import { readFile } from 'node:fs/promises'
import { db } from './db.ts'

const file = process.argv[2]
await db.query(await readFile(file, 'utf8'))
console.log(`${file}: done`)
