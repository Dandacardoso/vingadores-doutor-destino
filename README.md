# Vingadores: Doutor Destino · site de fã

Contagem regressiva para a estreia de *Vingadores: Doutor Destino* no Brasil, com o trailer dublado e legendado, o elenco anunciado, o que assistir antes do filme sem spoiler e o "decreto" com as regras que os fãs criaram para a sessão.

**Ver no ar:** https://vingadores-doutor-destino.netlify.app

## O que tem na página

- **Contagem regressiva** até 16 de dezembro de 2026, atualizada a cada segundo. Para leitor de tela, o texto muda só a cada minuto.
- **Trailer** com botão para trocar entre dublado e legendado. O vídeo do YouTube só carrega quando a pessoa clica, então a página abre mais rápido.
- **Elenco** separado por equipe, só com nomes já anunciados.
- **O que assistir antes**, em duas abas: o essencial (2 títulos) e a lista oficial do Disney+ (15 títulos). Dá para marcar o que já viu e a lista fica salva no navegador.
- **Decreto da sessão**, com as regras dos fãs para a semana de estreia.

## Como fiz

HTML, CSS e JavaScript puro, sem framework e sem build.

- Visual original, sem fotos nem logos oficiais: chapas de ferro com rebites, verde de cobre oxidado e um pergaminho para as regras.
- Fontes Grenze Gotisch e Grenze, hospedadas no próprio projeto (licença OFL em `fontes/`).
- Abas acessíveis pelo teclado (setas, Home e End), foco visível e respeito a quem prefere menos animação.
- `localStorage` para guardar a maratona, com tratamento para quando o navegador não deixa salvar.

## Rodar no computador

Como as fontes e os scripts usam caminhos a partir da raiz, abra com um servidor local:

```bash
npx serve .
```

## Aviso

Site feito por fã, sem ligação com a Marvel Studios ou a Disney. O trailer vem do canal oficial da Marvel Brasil no YouTube.
