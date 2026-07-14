import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': '/src' },
  },
  // El tsconfig de Astro deja `jsx: "preserve"` (lo transforma cada integración),
  // así que aquí hay que decirle explícitamente cómo compilar el JSX de React.
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
})
