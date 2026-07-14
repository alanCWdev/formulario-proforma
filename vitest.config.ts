import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': '/src' },
  },
  // El tsconfig de Astro deja `jsx: "preserve"` (lo transforma cada integración),
  // así que aquí hay que decirle explícitamente cómo compilar el JSX de React.
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  // Los tests de los endpoints viven fuera de `src/pages/`: cualquier .ts ahí
  // dentro es un endpoint para Astro, y el build de Vercel bundlea vitest (y
  // expone /api/*.test como ruta) si se dejan junto al código de la página.
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'] },
})
