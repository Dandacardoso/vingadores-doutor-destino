import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

const textos = JSON.parse(fs.readFileSync(path.resolve('src/textos.json'), 'utf8'))

// junta as seções e troca os {{textos}} pelo idioma da página
function montar(html, pasta, lang) {
  const comIncludes = html.replace(/<!--\s*@include\s+(\S+)\s*-->/g, (_, arquivo) => {
    const caminho = path.resolve(pasta, arquivo.replace('{{lang}}', lang))
    return montar(fs.readFileSync(caminho, 'utf8'), path.dirname(caminho), lang)
  })
  return comIncludes.replace(/\{\{([\w.]+)\}\}/g, (inteiro, chave) => {
    const valor = textos[lang][chave]
    if (valor === undefined) throw new Error(`texto faltando: ${chave} (${lang})`)
    return valor
  })
}

export default defineConfig({
  build: {
    rollupOptions: {
      input: { pt: path.resolve('index.html'), en: path.resolve('en/index.html') },
    },
  },
  plugins: [
    {
      name: 'secoes',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, ctx) => {
          const lang = ctx.filename.includes(`${path.sep}en${path.sep}`) ? 'en' : 'pt'
          return montar(html, path.resolve('src'), lang)
        },
      },
      handleHotUpdate({ file, server }) {
        if (/src\/(sections|assets)\/|textos\.json/.test(file)) server.ws.send({ type: 'full-reload' })
      },
    },
  ],
})
