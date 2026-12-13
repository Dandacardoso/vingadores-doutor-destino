const CHAVE = 'destino-maratona';

const abas = [...document.querySelectorAll('[role="tab"]')];
const caixas = [...document.querySelectorAll('.maratona input[type="checkbox"]')];
const barra = document.querySelector('[data-barra]');
const contador = document.querySelector('[data-contador]');
const limpar = document.querySelector('[data-limpar]');

let vistos = new Set();

try {
  vistos = new Set(JSON.parse(localStorage.getItem(CHAVE)) || []);
} catch {
  // sem localStorage (aba anônima, por exemplo) a lista só não fica salva
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...vistos]));
  } catch {}
}

function painelAberto() {
  return document.querySelector('[role="tabpanel"]:not([hidden])');
}

function atualizarProgresso() {
  const ids = new Set([...painelAberto().querySelectorAll('input')].map(c => c.dataset.id));
  const feitos = [...ids].filter(id => vistos.has(id)).length;

  barra.style.width = `${(feitos / ids.size) * 100}%`;
  limpar.hidden = vistos.size === 0;

  if (feitos === 0) {
    contador.textContent = 'Marque o que você já viu.';
  } else if (feitos === ids.size) {
    contador.textContent = `Você viu os ${ids.size}. Pode ir para o cinema.`;
  } else {
    contador.textContent = `Você já viu ${feitos} de ${ids.size}.`;
  }
}

function marcar() {
  caixas.forEach(c => c.checked = vistos.has(c.dataset.id));
  atualizarProgresso();
}

caixas.forEach(caixa => {
  caixa.addEventListener('change', () => {
    // Ultimato e Loki aparecem nas duas listas, então marcar um marca o outro
    if (caixa.checked) vistos.add(caixa.dataset.id);
    else vistos.delete(caixa.dataset.id);
    salvar();
    marcar();
  });
});

limpar.addEventListener('click', () => {
  vistos.clear();
  salvar();
  marcar();
});

function abrir(aba) {
  abas.forEach(a => {
    const ativa = a === aba;
    a.setAttribute('aria-selected', ativa);
    a.tabIndex = ativa ? 0 : -1;
    document.getElementById(a.getAttribute('aria-controls')).hidden = !ativa;
  });
  atualizarProgresso();
}

abas.forEach((aba, i) => {
  aba.addEventListener('click', () => abrir(aba));

  aba.addEventListener('keydown', e => {
    let proxima;
    if (e.key === 'ArrowRight') proxima = abas[(i + 1) % abas.length];
    if (e.key === 'ArrowLeft') proxima = abas[(i - 1 + abas.length) % abas.length];
    if (e.key === 'Home') proxima = abas[0];
    if (e.key === 'End') proxima = abas[abas.length - 1];
    if (!proxima) return;
    e.preventDefault();
    abrir(proxima);
    proxima.focus();
  });
});

marcar();
