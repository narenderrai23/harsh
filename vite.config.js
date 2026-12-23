import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const AUDIO_DIR = fileURLToPath(new URL('./public/audio', import.meta.url))
const AUDIO_MODULE = 'virtual:audio-files'

// Lists every .mp3 in public/audio (without ".mp3") so the playlist never has to be typed out.
// The theme comes first, then the rest in name order (2, 3, … 10).
function audioFiles() {
  const list = () =>
    readdirSync(AUDIO_DIR)
      .filter((name) => name.toLowerCase().endsWith('.mp3'))
      .map((name) => name.slice(0, -4))
      .sort((a, b) =>
        (b === 'theme-audio') - (a === 'theme-audio') || a.localeCompare(b, undefined, { numeric: true }))

  return {
    name: 'audio-files',
    resolveId: (id) => (id === AUDIO_MODULE ? `\0${AUDIO_MODULE}` : null),
    load: (id) => (id === `\0${AUDIO_MODULE}` ? `export default ${JSON.stringify(list())}` : null),
    // Adding or removing a song while the dev server runs refreshes the page.
    configureServer(server) {
      const refresh = (file) => {
        if (!file.startsWith(AUDIO_DIR)) return
        const module = server.moduleGraph.getModuleById(`\0${AUDIO_MODULE}`)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), audioFiles()],
})
