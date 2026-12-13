import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const IMPACTO = 0.34

export function smash({ reduzido, faiscas, nav }) {
  const hero = document.querySelector('[data-hero]')
  const palco = hero.querySelector('[data-palco]')
  const titulo = hero.querySelector('[data-titulo]')
  const wm = hero.querySelector('[data-wm]')
  const svg = wm.querySelector('svg')
  const letras = [...svg.querySelectorAll('.l')]
  const prensa = hero.querySelector('[data-prensa]')
  const quique = hero.querySelector('[data-quique]')
  const mini = hero.querySelector('[data-mini]')
  const contador = hero.querySelector('[data-contador]')
  const bloco = hero.querySelector('[data-bloco]')
  const pe = hero.querySelectorAll('[data-pe]')
  const canvas = hero.querySelector('[data-faiscas]')

  if (reduzido) return

  const celular = matchMedia('(max-width: 760px)').matches
  const vb = svg.viewBox.baseVal

  // cada letra achata a partir da linha de base (y = 0 no desenho)
  const caixas = letras.map((l) => l.getBBox())
  const centros = caixas.map((b) => b.x + b.width / 2)
  const meio = (Math.min(...caixas.map((b) => b.x)) + Math.max(...caixas.map((b) => b.x + b.width))) / 2
  letras.forEach((l, i) => {
    const base = (-caixas[i].y / caixas[i].height) * 100
    gsap.set(l, { transformOrigin: `50% ${base}%` })
  })
  const espalha = (k) => (i) => (centros[i] - meio) * k

  const m = {}

  function medir() {
    const larguraWm = wm.offsetWidth
    const alturaWm = (larguraWm * vb.height) / vb.width
    const topoWm = wm.offsetTop
    const base = topoWm + (alturaWm * -vb.y) / vb.height
    const fundoPrensa = prensa.offsetTop + prensa.offsetHeight

    m.H = palco.clientHeight
    m.desce = m.H * (celular ? 0.6 : 0.66) - (titulo.offsetTop + base)
    m.sobe = topoWm - alturaWm * 0.14 - fundoPrensa
    m.bate = base - 0.3 * (base - topoWm) - fundoPrensa
    m.linha = m.H * (celular ? 0.6 : 0.66)
  }

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })

  tl.to(mini, { yPercent: 60, opacity: 0, duration: 0.15 }, 0)
    .to(pe, { opacity: 0, duration: 0.1 }, 0)
    .to(titulo, { marginTop: () => m.desce, duration: 0.15, ease: 'power1.inOut' }, 0)
    .to(prensa, { y: () => m.sobe, duration: 0.15, ease: 'power2.out' }, 0.1)
    .to(contador, { opacity: 1, duration: 0.05 }, 0.2)
    .to(prensa, { y: () => m.bate, duration: 0.09, ease: 'power4.in' }, 0.25)
    .to(letras, { scaleY: 0.3, scaleX: celular ? 1.06 : 1.12, x: espalha(celular ? 0.06 : 0.12), duration: 0.05, ease: 'power2.in' }, 0.29)
    .to(letras, { scaleY: 0.24, scaleX: celular ? 1.1 : 1.18, x: espalha(celular ? 0.1 : 0.18), duration: 0.3, ease: 'power1.out' }, IMPACTO)
    .fromTo(
      bloco,
      { clipPath: () => `inset(${m.linha}px 0px ${m.H - m.linha}px 0px)` },
      { clipPath: () => `inset(${m.linha - 3}px 0px ${m.H - m.linha - 3}px 0px)`, duration: 0.06 },
      0.56,
    )
    .to(bloco, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.22, ease: 'power2.in' }, 0.62)
    .to(contador, { color: '#000', duration: 0.04 }, 0.8)
    .to({}, { duration: 0.16 })

  function impacto() {
    const r = prensa.getBoundingClientRect()
    const c = canvas.getBoundingClientRect()
    const x = r.left + r.width / 2 - c.left
    const y = r.bottom - c.top
    faiscas.estourar(x, y, celular ? 110 : 260, 1, r.width * 0.8)
    faiscas.chiar(x, y, 1.2, r.width)

    gsap.fromTo(palco, { x: 0, y: 0 }, {
      keyframes: [{ x: -5, y: 3 }, { x: 4, y: -2 }, { x: -2, y: 1 }, { x: 0, y: 0 }],
      duration: 0.28,
    })
    gsap.fromTo(quique, { y: 0 }, { y: -10, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' })
  }

  let antes = 0

  ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: () => '+=' + innerHeight * (celular ? 1.9 : 2.4),
    pin: true,
    scrub: true,
    animation: tl,
    invalidateOnRefresh: true,
    onRefreshInit: () => {
      const p = tl.progress()
      tl.progress(0)
      medir()
      tl.progress(p)
    },
    onUpdate: (self) => {
      const p = self.progress
      if (self.direction === 1 && antes < IMPACTO && p >= IMPACTO) impacto()
      antes = p

      const verde = p > 0.83
      hero.classList.toggle('no-verde', verde)
      nav.heroVerde(verde)
    },
  })

  medir()
}

export function entradaHero(reduzido) {
  const hero = document.querySelector('[data-hero]')
  const wm = hero.querySelector('[data-wm]')
  const linhas = hero.querySelectorAll('.hero__linha')
  const mini = hero.querySelector('[data-mini]')
  const resto = [document.querySelector('[data-nav]'), ...hero.querySelectorAll('[data-pe], [data-selo]')]

  if (reduzido) return

  gsap.timeline()
    .fromTo(wm, { scale: 0, transformOrigin: '50% 80%' }, { scale: 1, duration: 0.9, ease: 'back.out(1.6)' })
    .fromTo(linhas, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, stagger: 0.12, ease: 'power3.inOut' }, 0.25)
    .fromTo(mini, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power3.inOut' }, 0.55)
    .fromTo(resto, { filter: 'opacity(0)' }, { filter: 'opacity(1)', duration: 0.5, stagger: 0.06 }, 0.7)
}

export function prepararEntrada(reduzido) {
  if (reduzido) return
  const hero = document.querySelector('[data-hero]')
  gsap.set(hero.querySelector('[data-wm]'), { scale: 0, transformOrigin: '50% 80%' })
  gsap.set(hero.querySelectorAll('.hero__linha, [data-mini]'), { clipPath: 'inset(0% 100% 0% 0%)' })
  gsap.set([document.querySelector('[data-nav]'), ...hero.querySelectorAll('[data-pe], [data-selo]')], { filter: 'opacity(0)' })
}
