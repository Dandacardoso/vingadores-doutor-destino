const CHAVE = 'destino-maratona'
const EN = document.documentElement.lang.startsWith('en')

export function maratona() {
  const caixas = [...document.querySelectorAll('[data-filmes] input')]
  const barra = document.querySelector('[data-barra]')
  const contador = document.querySelector('[data-contador-maratona]')
  const limpar = document.querySelector('[data-limpar]')
  const faixa = document.querySelector('[data-faixa]')
  let vistos = new Set()

  try {
    vistos = new Set(JSON.parse(localStorage.getItem(CHAVE)) || [])
  } catch {
    // aba anônima ou armazenamento bloqueado: a lista só não fica salva
  }

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify([...vistos]))
    } catch {}
  }

  function atualizar() {
    caixas.forEach((c) => (c.checked = vistos.has(c.dataset.id)))
    const n = caixas.filter((c) => c.checked).length
    barra.style.width = `${(n / caixas.length) * 100}%`
    limpar.hidden = n === 0
    if (n === 0) contador.textContent = EN ? 'Tick what you have already seen.' : 'Marque o que você já viu.'
    else if (n === caixas.length) contador.textContent = EN ? `You've seen all ${n}. Off to the theater.` : `Você viu os ${n}. Pode ir para o cinema.`
    else contador.textContent = EN ? `You've seen ${n} of ${caixas.length}.` : `Você já viu ${n} de ${caixas.length}.`
  }

  caixas.forEach((caixa) => {
    caixa.addEventListener('change', () => {
      caixa.checked ? vistos.add(caixa.dataset.id) : vistos.delete(caixa.dataset.id)
      salvar()
      atualizar()
    })
  })

  limpar.addEventListener('click', () => {
    vistos.clear()
    salvar()
    atualizar()
  })

  // passar o mouse num título destaca o cartaz dele na faixa
  document.querySelectorAll('[data-item]').forEach((item) => {
    const cartaz = faixa.querySelector(`[data-cartaz="${item.dataset.item}"]`)
    const liga = () => {
      faixa.classList.add('destacando')
      cartaz.classList.add('ativo')
    }
    const desliga = () => {
      faixa.classList.remove('destacando')
      cartaz.classList.remove('ativo')
    }
    item.addEventListener('mouseenter', liga)
    item.addEventListener('mouseleave', desliga)
    item.addEventListener('focusin', liga)
    item.addEventListener('focusout', desliga)
  })

  atualizar()
}
