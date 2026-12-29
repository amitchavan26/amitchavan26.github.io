import { defineConfig } from 'vite'
import copy from './src/content.json' with { type: 'json' }

export default defineConfig({
  base: './',
  plugins: [{
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      return html.replaceAll('%TITLE%', copy.title).replaceAll('%DESCRIPTION%', copy.description)
    }
  }]
})
