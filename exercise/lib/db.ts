import pg from 'pg'
import { DATABASE_URL } from './config.ts'

export const db = new pg.Pool({
  connectionString: DATABASE_URL,
  // Lets a script end by itself once its queries are done
  allowExitOnIdle: true,
})

/** pgvector reads a vector as text: [0.1,0.2,0.3] */
export function toVector(numbers: number[]): string {
  return JSON.stringify(numbers)
}
