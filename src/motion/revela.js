import { gsap } from 'gsap'

export function revela({ reduzido }) {
  if (reduzido) return

  document.querySelectorAll('[data-revela]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
    })
  })

  if (matchMedia('(max-width: 760px)').matches) return

  document.querySelectorAll('[data-paralaxe]').forEach((el) => {
    gsap.to(el, {
      yPercent: Number(el.dataset.paralaxe),
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    })
  })
}
