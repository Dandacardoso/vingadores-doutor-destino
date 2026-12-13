import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/grenze-gotisch'
import '@fontsource/ibm-plex-mono/400.css'

import './styles/tokens.css'
import './styles/base.css'
import './sections/loader.css'
import './sections/nav.css'
import './sections/hero.css'
import './sections/estreia.css'
import './sections/trailer.css'
import './sections/manifesto.css'
import './sections/maratona.css'
import './sections/elenco.css'
import './sections/regras.css'
import './sections/footer.css'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { criarFaiscas } from './motion/faiscas.js'
import { loader } from './motion/loader.js'
import { smash, entradaHero, prepararEntrada } from './motion/smash.js'
import { nav as criarNav } from './motion/nav.js'
import { acende } from './motion/acende.js'
import { faixas } from './motion/faixas.js'
import { revela } from './motion/revela.js'
import { regras } from './motion/regras.js'
import { contagem } from './motion/contagem.js'
import { videos, miniVideo } from './motion/videos.js'
import { maratona } from './motion/maratona.js'
import { elenco } from './motion/elenco.js'

gsap.registerPlugin(ScrollTrigger)

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis = null

const nav = criarNav({
  aoAbrir: () => lenis?.stop(),
  aoFechar: () => lenis?.start(),
})

contagem()
videos()
maratona()
regras()
prepararEntrada(reduzido)

// o pin do smash nasce antes do Lenis, senão a página trava no meio da rolagem
smash({ reduzido, faiscas: criarFaiscas(document.querySelector('[data-faiscas]')), nav })
acende({ reduzido })
faixas({ reduzido })
revela({ reduzido })
elenco({ reduzido })

if (!reduzido) {
  lenis = new Lenis()
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  lenis.stop()
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const alvo = document.querySelector(link.getAttribute('href'))
    if (!alvo) return
    e.preventDefault()
    nav.fechar()
    if (lenis) lenis.scrollTo(alvo, { duration: 1.4 })
    else alvo.scrollIntoView()
  })
})

document.fonts.ready.then(() => {
  ScrollTrigger.refresh()
  lenis?.resize()
})

loader({
  reduzido,
  aoSair: () => {
    document.documentElement.classList.remove('carregando')
    lenis?.start()
    entradaHero(reduzido)
    miniVideo()
  },
})
