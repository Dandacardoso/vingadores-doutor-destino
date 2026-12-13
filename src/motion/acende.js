import { ScrollTrigger } from 'gsap/ScrollTrigger'

// o manifesto acende letra por letra conforme a rolagem
export function acende({ reduzido }) {
  const texto = document.querySelector('[data-acende]')
  const leitura = document.createElement('p')
  leitura.className = 'oculto'
  leitura.textContent = texto.getAttribute('aria-label')
  texto.removeAttribute('aria-label')
  texto.setAttribute('aria-hidden', 'true')
  texto.after(leitura)

  const letras = []
  texto.querySelectorAll('.linha').forEach((linha) => {
    const conteudo = linha.textContent.trim()
    linha.textContent = ''
    ;[...conteudo].forEach((ch, i) => {
      const s = document.createElement('span')
      s.className = 'letra'
      s.textContent = ch
      if (i === 0 || reduzido) s.classList.add('acesa')
      linha.append(s)
      if (i > 0) letras.push(s)
    })
  })

  if (reduzido) return

  let acesas = 0
  ScrollTrigger.create({
    trigger: texto,
    start: 'top 78%',
    end: 'bottom 40%',
    onUpdate: (self) => {
      const n = Math.round(self.progress * letras.length)
      if (n === acesas) return
      const [de, ate, liga] = n > acesas ? [acesas, n, true] : [n, acesas, false]
      for (let i = de; i < ate; i++) letras[i].classList.toggle('acesa', liga)
      acesas = n
    },
  })
}
