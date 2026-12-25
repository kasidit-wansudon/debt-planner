import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The chart library is most of it and is needed on the first screen.
  build: { chunkSizeWarningLimit: 800 },
})
