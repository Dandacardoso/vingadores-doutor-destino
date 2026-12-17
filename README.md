# Vingadores: Doutor Destino · site de fã

Site de fã de *Vingadores: Doutor Destino*, em cartaz no Brasil desde 16 de dezembro de 2026, em português e inglês: um relógio com o tempo de cartaz (antes da estreia, era a contagem regressiva), os vídeos oficiais da Marvel Brasil, o elenco anunciado, uma maratona sem spoiler e as regras que os fãs criaram para a sessão.

**Ver no ar:** https://doutordestino.devdandara.com · versão em inglês em [/en/](https://doutordestino.devdandara.com/en/)

## O que tem na página

- **Abertura** com fios de luz verde que se fecham no emblema do site, desenhado do zero.
- **Topo preso à rolagem:** "DOUTOR DESTINO" sobe, desce e achata o "Vingadores" letra por letra, com faíscas num canvas, até a tela virar um bloco verde com o relógio.
- **Vídeos oficiais** (trailer final, Special Look, primeiro trailer e três teasers), dublados ou legendados, que começam sozinhos e sem som quando a seção aparece.
- **Maratona** com a lista oficial do Disney+: dá para marcar o que já viu, e a lista fica salva no navegador.
- **Elenco** por equipe, com os nomes trocando como num painel de aeroporto.
- **Regras da sessão** em sanfona, com um comentário irônico em cada pergunta.

## Como fiz

- Vite, HTML, CSS e JavaScript, com GSAP (ScrollTrigger) e Lenis.
- As seções ficam em `src/sections/` e são juntadas no build por um plugin do `vite.config.js`, que também troca os textos pelo idioma da página (`src/textos.json`). A maratona, o elenco e as regras saem de `scripts/gerar_secoes.py`.
- Fontes Archivo, Grenze Gotisch e IBM Plex Mono servidas pelo próprio site.
- Respeita quem prefere menos movimento: sem abertura animada, sem rolagem presa e com o texto todo aceso.

## Rodar no computador

```bash
npm install
npm run dev
```

## Aviso

Site feito por fã, sem ligação com a Marvel Studios ou a Disney. Os vídeos vêm do canal oficial da Marvel Brasil no YouTube.
