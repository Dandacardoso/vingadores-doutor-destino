export function regras() {
  const itens = [...document.querySelectorAll('[data-regra]')]

  itens.forEach((item) => {
    const botao = item.querySelector('button')
    botao.addEventListener('click', () => {
      const abrir = !item.classList.contains('aberta')
      itens.forEach((outro) => {
        outro.classList.remove('aberta')
        outro.querySelector('button').setAttribute('aria-expanded', 'false')
      })
      if (abrir) {
        item.classList.add('aberta')
        botao.setAttribute('aria-expanded', 'true')
      }
    })
  })
}
