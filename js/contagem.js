const relogio = document.querySelector('.relogio');
const alvo = new Date(relogio.dataset.alvo).getTime();
const partes = {};
relogio.querySelectorAll('[data-parte]').forEach(el => partes[el.dataset.parte] = el);
const leitor = relogio.querySelector('[data-leitor]');
const estreia = document.querySelector('.abertura__estreia');

let ultimoMinuto = null;

function doisDigitos(n) {
  return String(n).padStart(2, '0');
}

function trocar(el, valor) {
  if (el.textContent === valor) return;
  el.textContent = valor;
  el.classList.remove('virou');
  void el.offsetWidth;
  el.classList.add('virou');
}

function atualizar() {
  const falta = Math.max(0, alvo - Date.now());

  const dias = Math.floor(falta / 86400000);
  const horas = Math.floor(falta / 3600000) % 24;
  const minutos = Math.floor(falta / 60000) % 60;
  const segundos = Math.floor(falta / 1000) % 60;

  trocar(partes.dias, doisDigitos(dias));
  trocar(partes.horas, doisDigitos(horas));
  trocar(partes.minutos, doisDigitos(minutos));
  trocar(partes.segundos, doisDigitos(segundos));

  if (falta === 0) {
    relogio.classList.add('chegou');
    estreia.textContent = 'Já está nos cinemas. Corra para a sessão e guarde os segredos.';
    leitor.textContent = 'O filme já estreou.';
    clearInterval(intervalo);
    return;
  }

  // o texto para leitor de tela só muda a cada minuto, para não falar sem parar
  if (minutos !== ultimoMinuto) {
    ultimoMinuto = minutos;
    leitor.textContent = `Faltam ${dias} dias, ${horas} horas e ${minutos} minutos para a estreia.`;
  }
}

const intervalo = setInterval(atualizar, 1000);
atualizar();
