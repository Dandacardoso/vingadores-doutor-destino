const ESTREIA = new Date('2026-12-16T00:00:00-03:00').getTime()

const dois = (n) => String(n).padStart(2, '0')
const EN = document.documentElement.lang.startsWith('en')

export function contagem() {
  const curtos = document.querySelectorAll('[data-relogio="curto"]')
  const grandes = document.querySelectorAll('[data-relogio="grande"]')
  const leitor = document.querySelector('[data-relogio="leitor"]')
  let minutoAnterior = null

  function atualizar() {
    const falta = Math.max(0, ESTREIA - Date.now())
    const dias = Math.floor(falta / 86400000)
    const horas = Math.floor(falta / 3600000) % 24
    const minutos = Math.floor(falta / 60000) % 60
    const segundos = Math.floor(falta / 1000) % 60

    curtos.forEach((el) => {
      el.textContent = falta ? `${dois(dias)}D ${dois(horas)}H ${dois(minutos)}M ${dois(segundos)}S` : (EN ? 'in theaters now' : 'já nos cinemas')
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
      leitor.textContent = falta
        ? EN
          ? `${dias} days, ${horas} hours and ${minutos} minutes until the release.`
          : `Faltam ${dias} dias, ${horas} horas e ${minutos} minutos para a estreia.`
        : EN ? 'The movie is in theaters now.' : 'O filme já está nos cinemas.'
    }

    if (!falta) clearInterval(timer)
  }

  const timer = setInterval(atualizar, 1000)
  atualizar()
}
