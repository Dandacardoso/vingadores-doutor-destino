const ESTREIA = new Date('2026-12-16T00:00:00-03:00').getTime()

const dois = (n) => String(n).padStart(2, '0')
const EN = document.documentElement.lang.startsWith('en')

// depois da estreia o relógio conta para a frente: há quanto tempo está em cartaz
export function contagem() {
  const curtos = document.querySelectorAll('[data-relogio="curto"]')
  const grandes = document.querySelectorAll('[data-relogio="grande"]')
  const leitor = document.querySelector('[data-relogio="leitor"]')
  let minutoAnterior = null

  function atualizar() {
    const passou = Math.abs(Date.now() - ESTREIA)
    const dias = Math.floor(passou / 86400000)
    const horas = Math.floor(passou / 3600000) % 24
    const minutos = Math.floor(passou / 60000) % 60
    const segundos = Math.floor(passou / 1000) % 60

    curtos.forEach((el) => {
      el.textContent = `${dois(dias)}D ${dois(horas)}H ${dois(minutos)}M ${dois(segundos)}S`
    })

    grandes.forEach((el) => {
      el.querySelector('[data-parte="dias"]').textContent = dois(dias)
      el.querySelector('[data-parte="horas"]').textContent = dois(horas)
      el.querySelector('[data-parte="minutos"]').textContent = dois(minutos)
      el.querySelector('[data-parte="segundos"]').textContent = dois(segundos)
    })

    // o leitor de tela só ouve a mudança a cada minuto
    if (leitor && minutos !== minutoAnterior) {
      minutoAnterior = minutos
      leitor.textContent = EN
        ? `In theaters for ${dias} days, ${horas} hours and ${minutos} minutes.`
        : `Em cartaz há ${dias} dias, ${horas} horas e ${minutos} minutos.`
    }
  }

  setInterval(atualizar, 1000)
  atualizar()
}
