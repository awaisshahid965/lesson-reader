import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths, so the build works under GitHub Pages' /<repo>/ prefix.
  base: './',
  plugins: [react()],
  // Listen on the home network too, so a phone on the same Wi-Fi can read.
  server: { host: true },
})
