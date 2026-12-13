import { gsap } from 'gsap'

export function faixas({ reduzido }) {
  const faixa = document.querySelector('[data-faixa]')
  const trilho = faixa.querySelector('[data-trilho]')
  if (reduzido) return

  gsap.fromTo(trilho, { x: () => innerWidth * 0.1 }, {
    x: () => -(trilho.scrollWidth - innerWidth * 0.9),
    ease: 'none',
    scrollTrigger: {
      trigger: faixa,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      invalidateOnRefresh: true,
    },
  })
}
