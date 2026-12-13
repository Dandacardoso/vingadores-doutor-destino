import { ScrollTrigger } from 'gsap/ScrollTrigger'

const EN = document.documentElement.lang.startsWith('en')

export function nav({ aoAbrir, aoFechar }) {
  const el = document.querySelector('[data-nav]')
  const botao = el.querySelector('[data-menu-botao]')
  const menu = document.querySelector('[data-menu]')

  let ultimo = scrollY
  let aberto = false
  let verdeHero = false
  let verdeSecao = false

  function pintar() {
    el.classList.toggle('nav--verde', aberto || verdeHero || verdeSecao)
  }

  addEventListener('scroll', () => {
    const y = scrollY
    if (!aberto) {
      el.classList.toggle('nav--escondida', y > ultimo && y > 120)
      el.classList.toggle('nav--fundo', y > 40)
    }
    ultimo = y
  }, { passive: true })

  document.querySelectorAll('[data-verde]').forEach((secao) => {
    ScrollTrigger.create({
      trigger: secao,
      start: 'top top+=40',
      end: 'bottom top+=40',
      onToggle: (self) => {
        verdeSecao = self.isActive
        pintar()
      },
    })
  })

  function abrir() {
    aberto = true
    menu.hidden = false
    botao.textContent = EN ? 'Close' : 'Fechar'
    botao.setAttribute('aria-expanded', 'true')
    el.classList.remove('nav--escondida')
    pintar()
    aoAbrir?.()
  }

  function fechar() {
    if (!aberto) return
    aberto = false
    menu.hidden = true
    botao.textContent = 'Menu'
    botao.setAttribute('aria-expanded', 'false')
    pintar()
    aoFechar?.()
  }

  botao.addEventListener('click', () => (aberto ? fechar() : abrir()))
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aberto) {
      fechar()
      botao.focus()
    }
  })

  return {
    fechar,
    heroVerde(v) {
      if (v === verdeHero) return
      verdeHero = v
      pintar()
    },
  }
}
