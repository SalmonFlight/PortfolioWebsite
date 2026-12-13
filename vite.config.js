import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'social-image-url',
      transformIndexHtml(html) {
        const host = process.env.VERCEL_ENV === 'production'
          ? process.env.VERCEL_PROJECT_PRODUCTION_URL
          : process.env.VERCEL_URL
        return host ? html.replace('content="/portfolio.jpg"', `content="https://${host}/portfolio.jpg"`) : html
      },
    },
  ],
})
