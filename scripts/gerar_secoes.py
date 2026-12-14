"""Gera maratona, elenco e regras em português e inglês a partir dos dados abaixo."""
import json
import re
import unicodedata
from pathlib import Path

PASTA = Path(__file__).resolve().parent.parent / 'src' / 'sections'
esc = lambda s: s.replace('&', '&amp;')

FILMES = [
    # id, ano, essencial, pt (nome, curto, tipo, porque), en (nome, curto, tipo, porque)
    ('xmen', '2000', False, ('X-Men: O Filme', 'X-Men', 'filme', 'Apresenta Xavier, Magneto, Ciclope e Mística, que voltam com os mesmos atores.'),
     ('X-Men', 'X-Men', 'film', 'Introduces Xavier, Magneto, Cyclops and Mystique, back with the same actors.')),
    ('xmen2', '2003', False, ('X-Men 2', 'X-Men 2', 'filme', 'Aprofunda a briga de ideias entre Xavier e Magneto e traz o Noturno de Alan Cumming.'),
     ('X2: X-Men United', 'X2', 'film', 'Deepens the clash between Xavier and Magneto and brings in Alan Cumming as Nightcrawler.')),
    ('primeiro-vingador', '2011', False, ('Capitão América: O Primeiro Vingador', 'O Primeiro Vingador', 'filme', 'Mostra quem é Steve Rogers antes do escudo e como ele conhece Peggy Carter.'),
     ('Captain America: The First Avenger', 'The First Avenger', 'film', 'Shows who Steve Rogers is before the shield and how he meets Peggy Carter.')),
    ('vingadores', '2012', False, ('Os Vingadores', 'Os Vingadores', 'filme', 'A primeira vez que a equipe se junta, com Loki do outro lado.'),
     ('The Avengers', 'The Avengers', 'film', 'The first time the team comes together, with Loki on the other side.')),
    ('guerra-infinita', '2018', False, ('Vingadores: Guerra Infinita', 'Guerra Infinita', 'filme', 'O primeiro Vingadores dos irmãos Russo, os mesmos diretores de agora.'),
     ('Avengers: Infinity War', 'Infinity War', 'film', 'The first Avengers film by the Russo brothers, who direct this one too.')),
    ('ultimato', '2019', True, ('Vingadores: Ultimato', 'Ultimato', 'filme', 'Fecha a fase de Thanos. Um dos dois títulos que o Joe Russo disse que bastam.'),
     ('Avengers: Endgame', 'Endgame', 'film', 'Closes the Thanos era. One of the two titles Joe Russo says are enough.')),
    ('loki', '2021', True, ('Loki, temporadas 1 e 2', 'Loki', 'série', 'Explica o multiverso, as linhas do tempo e as variantes. O outro título que basta.'),
     ('Loki, seasons 1 and 2', 'Loki', 'series', 'Explains the multiverse, timelines and variants. The other title that is enough.')),
    ('shang-chi', '2021', False, ('Shang-Chi e a Lenda dos Dez Anéis', 'Shang-Chi', 'filme', 'Apresenta Shang-Chi, que está no elenco.'),
     ('Shang-Chi and the Legend of the Ten Rings', 'Shang-Chi', 'film', 'Introduces Shang-Chi, who is in the cast.')),
    ('sem-volta', '2021', False, ('Homem-Aranha: Sem Volta para Casa', 'Sem Volta para Casa', 'filme', 'Mostra o que acontece quando gente de outros universos aparece por aqui.'),
     ('Spider-Man: No Way Home', 'No Way Home', 'film', 'Shows what happens when people from other universes show up here.')),
    ('multiverso-loucura', '2022', False, ('Doutor Estranho no Multiverso da Loucura', 'Multiverso da Loucura', 'filme', 'Apresenta a ideia de universos que se chocam.'),
     ('Doctor Strange in the Multiverse of Madness', 'Multiverse of Madness', 'film', 'Introduces the idea of universes colliding.')),
    ('wakanda', '2022', False, ('Pantera Negra: Wakanda para Sempre', 'Wakanda para Sempre', 'filme', 'Apresenta Namor e o reino submarino de Talokan.'),
     ('Black Panther: Wakanda Forever', 'Wakanda Forever', 'film', 'Introduces Namor and the underwater kingdom of Talokan.')),
    ('deadpool-wolverine', '2024', False, ('Deadpool & Wolverine', 'Deadpool & Wolverine', 'filme', 'Volta ao multiverso e às linhas do tempo, com o humor do Deadpool.'),
     ('Deadpool & Wolverine', 'Deadpool & Wolverine', 'film', 'Back to the multiverse and the timelines, with Deadpool humor.')),
    ('admiravel-mundo-novo', '2025', False, ('Capitão América: Admirável Mundo Novo', 'Admirável Mundo Novo', 'filme', 'O primeiro filme de Sam Wilson como Capitão América.'),
     ('Captain America: Brave New World', 'Brave New World', 'film', 'Sam Wilson’s first film as Captain America.')),
    ('thunderbolts', '2025', False, ('Thunderbolts*', 'Thunderbolts*', 'filme', 'Junta Yelena, Bucky, o Guardião Vermelho e companhia numa equipe pouco provável.'),
     ('Thunderbolts*', 'Thunderbolts*', 'film', 'Puts Yelena, Bucky, Red Guardian and company in an unlikely team.')),
    ('quarteto', '2025', False, ('Quarteto Fantástico: Primeiros Passos', 'Primeiros Passos', 'filme', 'Apresenta a família Richards, a equipe mais ligada ao Doutor Destino nos quadrinhos.'),
     ('The Fantastic Four: First Steps', 'First Steps', 'film', 'Introduces the Richards family, the team most tied to Doctor Doom in the comics.')),
]

TXT_MARATONA = {
    'pt': dict(grot='A maratona', orn='sem spoiler', apoio='A lista oficial do Disney+ para a estreia, na ordem de lançamento. Aqui só tem o que cada título apresenta, nunca como ele termina.',
               visto='Já vi', essencial='Essencial', inicio='Marque o que você já viu.', limpar='Desmarcar tudo',
               nota='Tudo no Disney+ · Ultimato e Loki já bastam, segundo Joe Russo · A lista fica salva só neste navegador'),
    'en': dict(grot='The watch list', orn='spoiler free', apoio='The official Disney+ list for the release, in release order. Only what each title introduces, never how it ends.',
               visto='Seen it', essencial='Essential', inicio='Tick what you have already seen.', limpar='Clear all',
               nota='All on Disney+ · Endgame and Loki are enough, says Joe Russo · Your list stays in this browser only'),
}

TIMES = [
    ('vilao', 'D', {'pt': ('O vilão', 'Victor von Doom'), 'en': ('The villain', 'Victor von Doom')},
     [('Doutor Destino', 'Doctor Doom', 'Robert Downey Jr.')]),
    ('vingadores', 'V', {'pt': ('Vingadores', 'e aliados'), 'en': ('Avengers', 'and allies')},
     [('Steve Rogers', 'Steve Rogers', 'Chris Evans'), ('Thor', 'Thor', 'Chris Hemsworth'),
      ('Sam Wilson, o Capitão América', 'Sam Wilson, Captain America', 'Anthony Mackie'),
      ('Joaquin Torres, o Falcão', 'Joaquin Torres, the Falcon', 'Danny Ramirez'),
      ('Scott Lang, o Homem-Formiga', 'Scott Lang, Ant-Man', 'Paul Rudd'), ('Cassie Lang', 'Cassie Lang', 'Kathryn Newton'),
      ('Shang-Chi', 'Shang-Chi', 'Simu Liu'), ('Loki', 'Loki', 'Tom Hiddleston'), ('Peggy Carter', 'Peggy Carter', 'Hayley Atwell')]),
    ('thunderbolts', 'T', {'pt': ('Thunderbolts*', 'em campo'), 'en': ('Thunderbolts*', 'in the field')},
     [('Yelena Belova', 'Yelena Belova', 'Florence Pugh'), ('Bucky Barnes', 'Bucky Barnes', 'Sebastian Stan'),
      ('Guardião Vermelho', 'Red Guardian', 'David Harbour'), ('Agente Americano', 'U.S. Agent', 'Wyatt Russell'),
      ('Fantasma', 'Ghost', 'Hannah John-Kamen'), ('Bob Reynolds', 'Bob Reynolds', 'Lewis Pullman')]),
    ('quarteto', 'Q', {'pt': ('Quarteto', 'Fantástico'), 'en': ('Fantastic', 'Four')},
     [('Senhor Fantástico', 'Mister Fantastic', 'Pedro Pascal'), ('Mulher Invisível', 'Invisible Woman', 'Vanessa Kirby'),
      ('Tocha Humana', 'Human Torch', 'Joseph Quinn'), ('Coisa', 'The Thing', 'Ebon Moss-Bachrach')]),
    ('xmen', 'X', {'pt': ('X-Men', 'de volta'), 'en': ('X-Men', 'are back')},
     [('Professor X', 'Professor X', 'Patrick Stewart'), ('Magneto', 'Magneto', 'Ian McKellen'),
      ('Ciclope', 'Cyclops', 'James Marsden'), ('Mística', 'Mystique', 'Rebecca Romijn'),
      ('Noturno', 'Nightcrawler', 'Alan Cumming'), ('Fera', 'Beast', 'Kelsey Grammer'), ('Gambit', 'Gambit', 'Channing Tatum')]),
    ('wakanda', 'W', {'pt': ('Wakanda', 'e Talokan'), 'en': ('Wakanda', 'and Talokan')},
     [('Shuri', 'Shuri', 'Letitia Wright'), ("M'Baku", "M'Baku", 'Winston Duke'), ('Namor', 'Namor', 'Tenoch Huerta Mejía'),
      ('Namora', 'Namora', 'Mabel Cadena'), ('Attuma', 'Attuma', 'Alex Livinalli')]),
]

TXT_ELENCO = {
    'pt': dict(grot='Quem enfrenta', orn='o Destino', apoio='Só os nomes que a Marvel já anunciou. O resto fica para o cinema.',
               vivido='vivido por', um='personagem', varios='personagens'),
    'en': dict(grot='Who faces', orn='Doom', apoio='Only the names Marvel has announced. The rest stays for the theater.',
               vivido='played by', um='character', varios='characters'),
}

REGRAS = {
    'pt': [
        ('Preciso ver tudo antes?', 'Não. Mas não pergunte no meio.', 'O diretor Joe Russo disse que Vingadores: Ultimato e as duas temporadas de Loki bastam. O resto da maratona é bônus.'),
        ('Posso usar o celular?', 'Pode. No saguão.', 'Silencioso e guardado. Tela acesa no escuro incomoda a fileira inteira, e até o elenco gravou um vídeo pedindo isso.'),
        ('Pode gritar quando um herói aparece?', 'Pode. Narrar o filme, não.', 'Vibrar na entrada de herói é tradição. Comentar cada cena com quem está do lado já é outra coisa.'),
        ('Levo criança pequena?', 'São 2h45. Pense bem.', 'A sessão é longa e a sala da semana de estreia vai estar cheia.'),
        ('Dá pra ir ao banheiro no meio?', 'Dá. E perder a cena.', 'Vá antes de entrar. O filme tem cerca de duas horas e quarenta e cinco minutos.'),
        ('Posso gravar um pedaço?', 'Não.', 'Gravar a tela é proibido, e é assim que spoiler vaza.'),
        ('Saio quando subirem os créditos?', 'Na Marvel? Corajoso.', 'Espere as luzes acenderem. Nos filmes da Marvel, quem sai nos créditos costuma perder cena.'),
        ('E se o filme mudar a HQ?', 'Respira. É adaptação.', 'Sem briga com quem leu os quadrinhos. O filme não tem obrigação de seguir a HQ.'),
        ('Posso contar o final?', 'Destino exige seu silêncio.', 'Os irmãos Russo pediram, com a campanha #DoomDemandsYourSilence: nada de spoiler nas redes, nem se perguntarem.'),
    ],
    'en': [
        ('Do I need to watch everything first?', 'No. But don’t ask mid-movie.', 'Director Joe Russo said Avengers: Endgame and the two seasons of Loki are enough. The rest of the watch list is a bonus.'),
        ('Can I use my phone?', 'Sure. In the lobby.', 'Silent and away. A lit screen in the dark bothers the whole row, and the cast even recorded a video asking for this.'),
        ('Can I cheer when a hero shows up?', 'Yes. Narrating the movie, no.', 'Cheering a hero’s entrance is tradition. Commenting on every scene to your neighbor is something else.'),
        ('Should I bring a small child?', 'It’s 2h45. Think twice.', 'The screening is long and opening-week theaters will be packed.'),
        ('Can I go to the bathroom mid-movie?', 'Sure. And miss the scene.', 'Go before you walk in. The film runs about two hours and forty-five minutes.'),
        ('Can I record a bit?', 'No.', 'Recording the screen is not allowed, and it is how spoilers leak.'),
        ('Do I leave when the credits roll?', 'At a Marvel movie? Brave.', 'Wait for the lights. At Marvel movies, people who leave during the credits usually miss a scene.'),
        ('What if the movie changes the comics?', 'Breathe. It’s an adaptation.', 'No fighting with people who read the comics. The movie doesn’t have to follow them.'),
        ('Can I tell people the ending?', 'Doom demands your silence.', 'The Russo brothers asked, with the #DoomDemandsYourSilence campaign: no spoilers online, not even if people ask.'),
    ],
}

TXT_REGRAS = {
    'pt': dict(titulo='Regras', apoio='Na semana da estreia, fãs espalharam pelas redes uma lista de regras para quem vai ao cinema. Esta é a versão daqui.',
               disco='DESTINO EXIGE SEU SILÊNCIO · DESTINO EXIGE SEU SILÊNCIO · '),
    'en': dict(titulo='Rules', apoio='During release week, fans shared a list of rules for moviegoers. This is our version.',
               disco='DOOM DEMANDS YOUR SILENCE · DOOM DEMANDS YOUR SILENCE · '),
}

EMBLEMA = '<!-- @include ../assets/emblema.svg -->'


def maratona(lang):
    t = TXT_MARATONA[lang]
    estilos = ['cartaz--verde', 'cartaz--preto', 'cartaz--osso', 'cartaz--grafite']
    cartazes = []
    itens = []
    for i, (id_, ano, ess, pt, en) in enumerate(FILMES):
        nome, curto, tipo, porque = pt if lang == 'pt' else en
        cartazes.append(f'      <li class="cartaz {estilos[i % 4]}" data-cartaz="{id_}"><div class="cartaz__dentro"><span class="cartaz__ano">{ano}</span><span class="cartaz__titulo">{esc(curto)}</span></div></li>')
        prefixo = f"{t['essencial']}. " if ess else ''
        itens.append(f'''      <li class="filme{' filme--essencial' if ess else ''}" data-item="{id_}">
        <label>
          <input type="checkbox" data-id="{id_}">
          <span class="filme__nome mono">{esc(nome)}</span>
          <span class="filme__ano">{ano}</span>
          <span class="filme__porque mono">{prefixo}{tipo.capitalize()}. {esc(porque)}</span>
          <span class="filme__visto mono" aria-hidden="true">{t['visto']}</span>
        </label>
      </li>''')
    return f'''<section class="maratona" id="maratona" aria-labelledby="maratona-titulo">
  <div class="maratona__topo">
    <h2 id="maratona-titulo"><span class="grot">{t['grot']}</span> <span class="orn">{t['orn']}</span></h2>
    <p class="mono maratona__apoio">{t['apoio']}</p>
  </div>

  <div class="faixa" aria-hidden="true" data-faixa>
    <ul class="faixa__trilho" data-trilho>
{chr(10).join(cartazes)}
    </ul>
  </div>

  <ol class="filmes" data-filmes>
{chr(10).join(itens)}
  </ol>

  <div class="maratona__pe">
    <div class="progresso" aria-hidden="true"><span data-barra></span></div>
    <p class="mono" aria-live="polite" data-contador-maratona>{t['inicio']}</p>
    <button type="button" class="mono link-botao" data-limpar hidden>{t['limpar']}</button>
  </div>
  <p class="mono maratona__nota">{t['nota']}</p>
</section>
'''


def arquivo(nome):
    base = unicodedata.normalize('NFKD', nome.split(',')[0]).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', base.lower()).strip('-')


def elenco(lang):
    t = TXT_ELENCO[lang]
    blocos = []
    for i, (id_, ini, nomes_time, pessoas) in enumerate(TIMES):
        grot, orn = nomes_time[lang]
        lista = [((p_pt if lang == 'pt' else p_en), ator) for p_pt, p_en, ator in pessoas]
        fotos = [arquivo(p_pt) for p_pt, _, _ in pessoas]
        dados = json.dumps([[p, a, f] for (p, a), f in zip(lista, fotos)], ensure_ascii=False).replace("'", '&#39;')
        itens = '\n'.join(f'          <li>{p}, {t["vivido"]} {a}</li>' for p, a in lista)
        atores = ', '.join(a for _, a in lista)
        qtd = f'{len(lista)} {t["um"] if len(lista) == 1 else t["varios"]}'
        blocos.append(f'''    <article class="time{' time--vilao' if id_ == 'vilao' else ''}{' time--inverso' if i % 2 else ''}">
      <div class="time__painel" data-painel='{dados}'>
        <span class="time__inicial" aria-hidden="true">{ini}</span>
        <div class="time__fotos" aria-hidden="true"><img alt="" decoding="async"><img alt="" decoding="async"></div>
        <div class="time__flip" aria-hidden="true">
          <p class="time__personagem" data-flip>{lista[0][0]}</p>
          <p class="time__ator mono" data-flip-ator>{lista[0][1]}</p>
        </div>
        <span class="time__contagem mono" aria-hidden="true" data-flip-n>01 / {len(lista):02d}</span>
      </div>
      <div class="time__texto">
        <h3 class="time__nome"><span class="grot">{grot}</span> <span class="orn">{orn}</span></h3>
        <p class="mono time__linha">{qtd} · {atores}</p>
        <ul class="oculto">
{itens}
        </ul>
      </div>
    </article>''')
    return f'''<section class="elenco" id="elenco" aria-labelledby="elenco-titulo">
  <div class="elenco__topo">
    <h2 id="elenco-titulo"><span class="grot">{t['grot']}</span> <span class="orn">{t['orn']}</span></h2>
    <p class="mono elenco__apoio">{t['apoio']}</p>
  </div>
  <div class="elenco__times">
{chr(10).join(blocos)}
  </div>
</section>
'''


def regras(lang):
    t = TXT_REGRAS[lang]
    itens = []
    for i, (p, c, r) in enumerate(REGRAS[lang], 1):
        itens.append(f'''    <li class="regra" data-regra>
      <h3>
        <button type="button" class="regra__botao" aria-expanded="false" aria-controls="regra-{i}" id="regra-{i}-botao">
          <span class="regra__num mono">{i:02d}</span>
          <span class="regra__pergunta">{p}</span>
          <span class="regra__comentario mono">{c}</span>
          <span class="regra__icone" aria-hidden="true"></span>
        </button>
      </h3>
      <div class="regra__resposta" id="regra-{i}" role="region" aria-labelledby="regra-{i}-botao">
        <div><p>{r}</p></div>
      </div>
    </li>''')
    return f'''<section class="regras" id="regras" aria-labelledby="regras-titulo">
  <div class="regras__topo">
    <h2 id="regras-titulo" class="regras__titulo">{t['titulo']}</h2>
    <p class="mono regras__apoio">{t['apoio']}</p>
    <div class="regras__disco" aria-hidden="true">
      <svg class="regras__disco-texto" viewBox="0 0 200 200">
        <defs><path id="disco-circulo" d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0"/></defs>
        <text><textPath href="#disco-circulo" textLength="525">{t['disco']}</textPath></text>
      </svg>
      <span class="regras__disco-emblema">{EMBLEMA}</span>
    </div>
  </div>
  <ol class="regras__lista">
{chr(10).join(itens)}
  </ol>
</section>
'''


for lang in ('pt', 'en'):
    (PASTA / f'maratona.{lang}.html').write_text(maratona(lang))
    (PASTA / f'elenco.{lang}.html').write_text(elenco(lang))
    (PASTA / f'regras.{lang}.html').write_text(regras(lang))
print('seções geradas')
