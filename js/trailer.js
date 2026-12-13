const tela = document.querySelector('[data-tela]');
const play = tela.querySelector('[data-play]');
const playTexto = tela.querySelector('[data-play-texto]');
const versoes = document.querySelectorAll('.alternar button');

let video = versoes[0].dataset.video;

function iframe(id) {
  const el = document.createElement('iframe');
  el.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  el.title = 'Trailer de Vingadores: Doutor Destino';
  el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  el.allowFullscreen = true;
  return el;
}

function tocar() {
  tela.querySelector('iframe')?.remove();
  tela.append(iframe(video));
  play.hidden = true;
  tela.classList.add('tocando');
}

play.addEventListener('click', tocar);

versoes.forEach(botao => {
  botao.addEventListener('click', () => {
    versoes.forEach(b => b.setAttribute('aria-pressed', b === botao));
    video = botao.dataset.video;
    playTexto.textContent = `Assistir ao trailer ${botao.textContent.toLowerCase()}`;

    // se o vídeo já estava aberto, troca direto
    if (tela.classList.contains('tocando')) tocar();
  });
});
