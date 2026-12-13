import { gsap } from 'gsap'

const EN = document.documentElement.lang.startsWith('en')

// fios de luz verde que correm pela tela e se apertam no meio, como uma lente
function criarFios(canvas, celular) {
  const ctx = canvas.getContext('2d')
  const cores = ['#12a058', '#1fd17a', '#0b6e3c', '#9dffc9', '#12a058']
  let w = 0
  let h = 0
  let aperto = 1
  let brilho = 0

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  medir()
  addEventListener('resize', medir)

  const fios = Array.from({ length: celular ? 70 : 150 }, () => ({
    borda: (Math.random() - 0.5) * 1.3,
    onda: 0.6 + Math.random() * 2.2,
    fase: Math.random() * Math.PI * 2,
    vel: 0.4 + Math.random() * 1.2,
    cor: cores[(Math.random() * cores.length) | 0],
    alfa: 0.12 + Math.random() * 0.45,
    pulso: Math.random(),
  }))

  function desenhar(t) {
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'

    const cx = w / 2
    const cy = h / 2
    const passos = 48

    for (const f of fios) {
      ctx.strokeStyle = f.cor
      ctx.globalAlpha = f.alfa * (0.6 + brilho)
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i <= passos; i++) {
        const x = (i / passos) * w
        const d = Math.abs(x - cx) / cx
        const abre = Math.pow(d, 1.5) * aperto
        const y = cy + f.borda * h * abre + Math.sin(x * 0.004 * f.onda + t * f.vel + f.fase) * 26 * abre
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
      }
      ctx.stroke()

      // um ponto de luz correndo por cada fio
      f.pulso = (f.pulso + 0.004 * f.vel) % 1
      const px = f.pulso * w
      const d = Math.abs(px - cx) / cx
      const abre = Math.pow(d, 1.5) * aperto
      const py = cy + f.borda * h * abre + Math.sin(px * 0.004 * f.onda + t * f.vel + f.fase) * 26 * abre
      ctx.globalAlpha = 0.9
      ctx.fillStyle = '#d8ffe9'
      ctx.fillRect(px - 1, py - 1, 2.4, 2.4)
    }
    ctx.globalAlpha = 1
  }

  let rodando = true
  function quadro(agora) {
    if (!rodando) return
    desenhar(agora / 1000)
    requestAnimationFrame(quadro)
  }
  requestAnimationFrame(quadro)

  return {
    set aperto(v) { aperto = v },
    get aperto() { return aperto },
    set brilho(v) { brilho = v },
    get brilho() { return brilho },
    parar() { rodando = false },
  }
}

export function loader({ reduzido, aoSair }) {
  const el = document.querySelector('[data-loader]')
  const emblema = el.querySelector('[data-loader-emblema]')
  const anel = emblema.querySelector('.emblema__anel')
  const torre = emblema.querySelector('.emblema__torre')
  const rotulo = el.querySelector('[data-rotulo]')
  const pct = el.querySelector('[data-pct]')
  const bloco = el.querySelector('[data-loader-bloco]')
  const celular = matchMedia('(max-width: 760px)').matches

  const etapas = [
    document.fonts.ready,
    new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true }))),
  ]

  let alvo = 0
  let mostrado = 0
  let pronto = false

  etapas.forEach((p) => p.then(() => (alvo += 1 / etapas.length)))
  Promise.all([Promise.all(etapas), new Promise((ok) => setTimeout(ok, 1800))]).then(() => (pronto = true))
  setTimeout(() => (pronto = true), 7000)

  function avancar() {
    const meta = pronto ? 1 : Math.min(alvo, 0.92)
    mostrado += (meta - mostrado) * 0.06
    if (meta - mostrado < 0.003) mostrado = meta
    pct.textContent = String(Math.round(mostrado * 100)).padStart(3, '0') + '%'
  }
  gsap.ticker.add(avancar)

  if (reduzido) {
    const espera = setInterval(() => {
      if (!pronto || mostrado < 1) return
      clearInterval(espera)
      gsap.to(el, { opacity: 0, duration: 0.5, onComplete: fim })
    }, 100)
    return
  }

  const fios = criarFios(el.querySelector('[data-fios]'), celular)

  // o emblema nasce do meio dos fios
  gsap.set(anel, { transformOrigin: '50% 50%' })
  gsap.fromTo(emblema, { scale: 0.4, opacity: 0, filter: 'blur(14px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.4, ease: 'expo.out', delay: 0.2 })
  gsap.fromTo(torre, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power3.inOut', delay: 0.5 })
  const giro = gsap.to(anel, { rotation: 360, duration: 24, ease: 'none', repeat: -1 })

  const espera = setInterval(() => {
    if (!pronto || mostrado < 1) return
    clearInterval(espera)
    rotulo.textContent = EN ? 'Ready' : 'Pronto'
    final()
  }, 100)

  function final() {
    const tl = gsap.timeline()
    tl.to(fios, { aperto: 0, brilho: 1.2, duration: 0.7, ease: 'power3.in' })
      .to(anel, { rotation: '+=120', duration: 0.7, ease: 'power3.in' }, 0)
      .to(emblema, { scale: 1.12, filter: 'drop-shadow(0 0 60px rgb(31 209 122 / .9)) brightness(1.4)', duration: 0.3 }, 0.55)
      .fromTo(bloco, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 0.6, ease: 'power3.inOut' }, 0.75)
      .add(sair, 1.45)
  }

  function sair() {
    gsap.ticker.remove(avancar)
    gsap.to(el, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.7,
      ease: 'power3.inOut',
      onStart: () => aoSair(),
      onComplete: () => {
        fios.parar()
        giro.kill()
        el.remove()
      },
    })
  }

  function fim() {
    gsap.ticker.remove(avancar)
    aoSair()
    el.remove()
  }

  gsap.set(el, { clipPath: 'inset(0% 0% 0% 0%)' })
}
