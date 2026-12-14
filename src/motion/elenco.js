const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// os nomes trocam como num painel de aeroporto: embaralha e assenta da esquerda para a direita
function embaralhar(el, final, duracao = 650) {
  const inicio = performance.now()
  return new Promise((ok) => {
    function quadro(agora) {
      const t = Math.min((agora - inicio) / duracao, 1)
      const fixas = Math.floor(t * final.length)
      let txt = final.slice(0, fixas)
      for (let i = fixas; i < final.length; i++) {
        txt += final[i] === ' ' ? ' ' : LETRAS[(Math.random() * LETRAS.length) | 0]
      }
      el.textContent = txt
      if (t < 1) requestAnimationFrame(quadro)
      else ok()
    }
    requestAnimationFrame(quadro)
  })
}

// fotos opcionais: public/img/elenco/<nome>.jpg, .jpeg ou .webp. Sem arquivo, o painel fica só com a cor.
const PASTA = `${import.meta.env.BASE_URL}img/elenco/`
const achadas = new Map()

function foto(nome) {
  if (!achadas.has(nome)) {
    const tentar = (ext) => new Promise((ok) => {
      const img = new Image()
      img.onload = () => ok(img.src)
      img.onerror = () => ok(null)
      img.src = `${PASTA}${nome}.${ext}`
    })
    achadas.set(nome, ['jpg', 'jpeg', 'webp'].reduce(
      (antes, ext) => antes.then((url) => url || tentar(ext)), Promise.resolve(null)))
  }
  return achadas.get(nome)
}

function trocaFoto(painel) {
  const camadas = painel.querySelectorAll('.time__fotos img')
  let frente = 0
  return async (nome) => {
    const url = await foto(nome)
    if (!url) {
      camadas.forEach((c) => c.classList.remove('ativa'))
      painel.classList.remove('com-foto')
      return
    }
    const atras = camadas[1 - frente]
    atras.src = url
    try { await atras.decode() } catch {}
    atras.classList.add('ativa')
    camadas[frente].classList.remove('ativa')
    frente = 1 - frente
    painel.classList.add('com-foto')
  }
}

export function elenco({ reduzido }) {
  document.querySelectorAll('[data-painel]').forEach((painel) => {
    const nomes = JSON.parse(painel.dataset.painel)
    const personagem = painel.querySelector('[data-flip]')
    const ator = painel.querySelector('[data-flip-ator]')
    const numero = painel.querySelector('[data-flip-n]')
    const total = String(nomes.length).padStart(2, '0')
    const trocar = trocaFoto(painel)

    if (reduzido) {
      trocar(nomes[0][2])
      if (nomes.length > 1) {
        personagem.textContent = nomes.map(([p]) => p).join(' · ')
        personagem.style.fontSize = '0.55em'
        ator.textContent = nomes.map(([, a]) => a).join(' · ')
        numero.textContent = `${total} personagens`
      }
      return
    }

    let i = 0
    let timer = null
    let visivel = false

    async function mostrar(n) {
      const [p, a, f] = nomes[n]
      numero.textContent = `${String(n + 1).padStart(2, '0')} / ${total}`
      ator.style.opacity = 0
      trocar(f)
      await embaralhar(personagem, p.toUpperCase())
      personagem.textContent = p
      ator.textContent = a
      ator.style.opacity = 1
    }

    function rodar() {
      clearTimeout(timer)
      if (!visivel || nomes.length < 2) return
      timer = setTimeout(async () => {
        i = (i + 1) % nomes.length
        await mostrar(i)
        rodar()
      }, 2200)
    }

    ator.style.transition = 'opacity .3s'

    new IntersectionObserver(([e]) => {
      const entrou = e.isIntersecting && !visivel
      visivel = e.isIntersecting
      if (entrou) {
        nomes.forEach(([, , f]) => foto(f))
        mostrar(i).then(rodar)
      }
      if (!visivel) clearTimeout(timer)
    }, { threshold: 0.35 }).observe(painel)
  })
}
