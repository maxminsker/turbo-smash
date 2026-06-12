import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' makes the build path-relative so it works on GitHub Pages
// (https://<user>.github.io/<repo>/) without hardcoding the repo name.
export default defineConfig({
  base: './',
  plugins: [react()],
})
