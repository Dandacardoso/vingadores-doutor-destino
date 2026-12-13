const VERDE = '#12a058'

// faíscas brancas e gotas de metal verde num canvas de tela cheia
export function criarFaiscas(canvas) {
  const ctx = canvas.getContext('2d')
  let parts = []
  let rodando = false
  let antes = 0
  let chiado = null
  let w = 0
  let h = 0

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  medir()
  new ResizeObserver(medir).observe(canvas)

  function nova(x, y, forca) {
    const gota = Math.random() < 0.28
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.95
    const vel = (gota ? 250 + Math.random() * 500 : 400 + Math.random() * 1000) * forca
    parts.push({
      x,
      y,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel,
      vida: 0.4 + Math.random() * 0.5,
      idade: 0,
      gota,
      r: 1 + Math.random() * 2,
      cor: gota || Math.random() < 0.18 ? VERDE : '#fff',
    })
  }

  function ligar() {
    if (rodando) return
    rodando = true
    antes = performance.now()
    requestAnimationFrame(quadro)
  }

  function quadro(agora) {
    const dt = Math.min((agora - antes) / 1000, 0.05)
    antes = agora

    if (chiado) {
      if (agora > chiado.ate) chiado = null
      else if (Math.random() < 0.45) nova(chiado.x + (Math.random() - 0.5) * chiado.largura, chiado.y, 0.45)
    }

    ctx.clearRect(0, 0, w, h)
    parts = parts.filter((p) => (p.idade += dt) < p.vida)

    for (const p of parts) {
      p.vy += (p.gota ? 2600 : 1500) * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      ctx.globalAlpha = 1 - p.idade / p.vida

      if (p.gota) {
        ctx.fillStyle = p.cor
        ctx.beginPath()
        ctx.ellipse(p.x, p.y, p.r * 1.4, p.r, Math.atan2(p.vy, p.vx), 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.strokeStyle = p.cor
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022)
        ctx.stroke()
      }
    }

    ctx.globalAlpha = 1

    if (parts.length || chiado) {
      requestAnimationFrame(quadro)
    } else {
      rodando = false
      ctx.clearRect(0, 0, w, h)
    }
  }

  return {
    estourar(x, y, quantidade, forca = 1, largura = 60) {
      for (let i = 0; i < quantidade; i++) nova(x + (Math.random() - 0.5) * largura, y, forca)
      ligar()
    },
    chiar(x, y, segundos, largura = 120) {
      chiado = { x, y, largura, ate: performance.now() + segundos * 1000 }
      ligar()
    },
    medir,
  }
}
