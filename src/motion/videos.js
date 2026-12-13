function embed(id, extra = '') {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&rel=0&playsinline=1${extra}`
}

function iframe(id, titulo, extra) {
  const el = document.createElement('iframe')
  el.src = embed(id, extra)
  el.title = titulo
  el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  el.allowFullscreen = true
  return el
}

// a lista de vídeos: o escolhido toca sozinho, sem som, quando a seção aparece
export function videos() {
  const tela = document.querySelector('[data-tela]')
  const botoes = [...document.querySelectorAll('[data-lista] button')]
  const versoes = [...document.querySelectorAll('[data-versao]')]
  let versao = 'dub'
  let atual = botoes[0]
  let visto = false

  function tocar() {
    tela.replaceChildren(iframe(atual.dataset[versao], atual.querySelector('strong').textContent))
  }

  botoes.forEach((b) => {
    b.addEventListener('click', () => {
      botoes.forEach((o) => o.setAttribute('aria-pressed', o === b))
      atual = b
      tocar()
    })
  })

  versoes.forEach((b) => {
    b.addEventListener('click', () => {
      versoes.forEach((o) => o.setAttribute('aria-pressed', o === b))
      versao = b.dataset.versao
      if (visto) tocar()
    })
  })

  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visto) {
      visto = true
      tocar()
    }
  }, { threshold: 0.4 }).observe(tela)
}

// o trailer final em loop, mudo, dentro da miniatura do topo
export function miniVideo() {
  const caixa = document.querySelector('[data-mini-video]')
  const id = caixa.dataset.id
  const el = iframe(id, '', `&loop=1&playlist=${id}&controls=0&disablekb=1&modestbranding=1&iv_load_policy=3`)
  el.tabIndex = -1
  el.setAttribute('aria-hidden', 'true')
  caixa.append(el)
}
