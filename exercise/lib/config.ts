export const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgres://rag:rag@localhost:5433/rag'
export const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434'
export const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL ?? 'bge-m3'
export const CHAT_MODEL = process.env.CHAT_MODEL ?? 'qwen3.5:4b'
