import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Rutas relativas: el mismo build funciona en GitHub Pages, en un fork y en local.
  base: './',
  plugins: [react()],
})
