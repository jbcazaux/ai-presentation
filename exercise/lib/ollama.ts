import { OLLAMA_URL } from './config.ts'

/**
 * Sends a request to Ollama, the web server that runs the models, and returns its JSON answer.
 * Two calls are used here: /api/embed (text to vectors) and /api/chat (messages to an answer).
 * Documentation: https://docs.ollama.com/api
 */
export async function ollama<T>(path: string, body: object): Promise<T> {
  const url = new URL(path, OLLAMA_URL)
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch (error) {
    throw new Error(`Ollama does not answer on ${OLLAMA_URL}. Is it running?`, {
      cause: error,
    })
  }
  if (!response.ok) {
    throw new Error(`Ollama: ${response.status} ${await response.text()}`)
  }
  return (await response.json()) as T
}
