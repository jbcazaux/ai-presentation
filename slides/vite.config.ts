import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { removeSpeakerNotes } from './src/notion/removeSpeakerNotes.ts'

/** The built site is public, so it never contains the speaker notes. `npm run dev` has them. */
const withoutSpeakerNotes: Plugin = {
  name: 'without-speaker-notes',
  apply: 'build',
  enforce: 'pre',
  load(id) {
    const [file, query] = id.split('?')
    if (query !== 'raw' || !file.endsWith('.md')) return
    return `export default ${JSON.stringify(removeSpeakerNotes(readFileSync(file, 'utf8')))}`
  },
}

export default defineConfig({
  // Relative addresses, so that the built site works in any folder.
  base: './',
  plugins: [withoutSpeakerNotes, react()],
})
