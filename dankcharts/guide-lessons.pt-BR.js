/* Charts Guide lessons — Brazilian Portuguese (see guide-lessons.js for the shape).
   Uses the site's own pt-BR labels (translations.pt-BR.js): parada, Semanal,
   Grade, Aspirantes, Fora da Parada… and "você", like the rest of the site.
   Anything missing falls back to English. */
window.GL_TEXT = window.GL_TEXT || {};
window.GL_TEXT['pt-BR'] = {
  ui: {
    eyebrow: 'Guia de Charts',
    hero_title: 'Conheça suas paradas de ponta a ponta.',
    hero_sub: 'Cada aba, cada botão, cada opção, mostrados no app de verdade. Explore as imagens, siga os passos e depois teste você mesmo.',
    hero_stats: '{{lessons}} lições · {{ch}} desafios',
    ring_label: 'dominadas',
    ring_of: '{{done}} de {{total}}',
    tab_lessons: 'Lições',
    tab_ref: 'Consulta',
    continue: 'Continuar',
    start: 'Comece aqui',
    continue_note: 'A seguir: {{what}}',
    tip_title: 'A dica de hoje',
    tip_new: 'Uma nova todo dia',
    tip_try: 'Me mostre',
    tip_open: 'Abrir a lição',
    tip_nt: 'Me mande a dica todo dia nas Notificações',
    tip_nt_signin: 'Entre na sua conta para recebê-la nas Notificações.',
    tip_how: 'Como chegar lá:',
    area: { start: 'Comece aqui', charts: 'Suas paradas', insights: 'Estatísticas, recordes e prêmios', more: 'Mais abas', setup: 'Configurações' },
    soon: 'Em breve',
    mastered: 'Dominada',
    in_progress: '{{pct}}% feito',
    not_started: 'Não iniciada',
    mins: '{{n}} min',
    back_hub: 'Todas as lições',
    sec_screen: 'Conheça a tela',
    sec_screen_sub: 'Escolha um número para ver o que aquela parte faz. Use ← → para percorrer.',
    sec_howto: 'Como…',
    sec_howto_sub: 'Roteiros curtos, passo a passo. Cada um termina com você testando.',
    sec_options: 'Todas as opções',
    sec_options_sub: 'A lista completa. Toque numa imagem para ver maior.',
    sec_try: 'Teste você mesmo',
    sec_try_sub: 'Faça no app de verdade. O guia percebe, onde quer que você esteja.',
    sec_quiz: 'Revisão rápida',
    sec_quiz_sub: 'Três perguntas. Acerte todas para dominar a lição.',
    device_desktop: 'Computador',
    device_phone: 'Celular',
    whole: 'Tela inteira',
    prev: 'Anterior',
    next: 'Próximo',
    step_of: 'Passo {{n}} de {{total}}',
    steps: '{{n}} passos',
    start_walk: 'Começar',
    done: 'Pronto',
    try_now: 'Testar agora',
    close: 'Fechar',
    show_me: 'Me mostre',
    done_chip: 'Feito',
    default: 'Padrão',
    def_on: 'Ligado',
    def_off: 'Desligado',
    correct: 'Certo!',
    wrong: 'Quase.',
    retry: 'Tente de novo',
    quiz_done: 'As três certas.',
    next_lesson: 'Próxima lição',
    toast_title: 'Desafio concluído',
    toast_progress: '{{done}} de {{total}} em “{{lesson}}”',
    toast_back: 'Voltar para a lição',
    coach_back: 'Voltar para o guia',
    coach_hint: 'Sua vez',
    mastered_title: 'Lição dominada',
    mastered_text: 'Você conhece “{{lesson}}” de ponta a ponta.',
    loading: 'Carregando o guia…',
    search_ph: 'Busque no guia: um botão, uma palavra, uma pergunta…',
    search_none: 'Nada encontrado. Tente outra palavra.',
    sr_lesson: 'Lição', sr_spot: 'Na tela', sr_howto: 'Como', sr_option: 'Opção', sr_challenge: 'Desafio',
    sr_faq: 'Pergunta', sr_gloss: 'Glossário', sr_key: 'Atalho', sr_ref: 'Como funcionam',
    ref_lesson: 'A lição',
    tour_lesson: 'Lição: {{lesson}}'
  },

  lessons: {
    start: {
      title: 'Primeiros passos',
      promise: 'Confira sua configuração, aprenda a se achar e faça as primeiras coisas que valem a pena. Todo o resto parte daqui.',
      scenes: {
        bar: { title: 'A barra de cima', spots: {
          search: ['{{t:tb_search}}', 'Qualquer música, artista ou álbum da sua biblioteca.'],
          settings: ['{{t:set_title}}', 'De onde vêm seus plays e como suas paradas funcionam.'],
          theme: ['{{t:set_theme}}', 'Doze temas de cor.'],
          lang: ['{{t:set_language}}', 'Quatro idiomas.'],
          signin: ['{{t:tb_sign_in}}', 'Opcional: mantém tudo igual em todos os aparelhos.']
        } },
        chart: { title: 'Sua parada', spots: {
          periods: ['Períodos', 'Paradas diárias, semanais, mensais, anuais e de todos os tempos.'],
          prev: ['Voltar', 'O período anterior.'],
          label: ['Qual', 'Clique para ir a qualquer data.'],
          next: ['Avançar', 'O período seguinte.'],
          tiles: ['Num relance', 'Os números do período.']
        } },
        row: { title: 'Uma linha da parada', spots: {
          rank: ['Posição', 'Onde ela está.'],
          move: ['Movimento', 'Subiu, caiu, nova ou voltou desde a última vez.'],
          title: ['A música', 'Clique para ver tudo sobre ela.'],
          peak: ['Pico', 'A melhor posição.'],
          weeks: ['Semanas', 'Há quanto tempo está na parada.'],
          plays: ['Plays', 'Neste período.'],
          more: ['⋮', 'Ouvir, adicionar a uma playlist, compartilhar e mais.']
        } }
      },
      howto: {
        first: { title: 'Seus primeiros cinco minutos', slides: [
          'Conecte o que você ouve: Google Sheets, Last.fm ou um arquivo.',
          'Salve, e seus plays carregam.',
          'Sua parada semanal está pronta. Experimente os outros períodos.',
          'Leia uma linha: a posição, o movimento, o pico.',
          'O menu ⋮: ouvir, uma playlist, compartilhar.'
        ] },
        around: { title: 'Aprenda a se achar', slides: [
          'A busca acha qualquer coisa da sua biblioteca.',
          'Troque de período lá em cima.',
          'Músicas, artistas ou álbuns.',
          '{{t:set_title}} tem o resto.'
        ] }
      },
      options: {
        where: { title: 'Onde fica cada coisa', items: {
          settings: ['{{t:set_title}}', 'Sua fonte, a semana da parada, o fuso horário, o visual e os backups.'],
          search: ['{{t:tb_search}}', 'Aperte / em qualquer lugar.'],
          periods: ['Períodos', 'Cada parada tem sua própria lição neste guia.']
        } }
      },
      challenges: {
        'start.data': ['Carregue seus plays', 'Conecte uma fonte em {{t:set_title}}. Marca sozinho quando os plays chegam.'],
        'start.chart': ['Abra sua parada semanal', '{{t:tab_charts}} na barra de cima.'],
        'start.tour': ['Faça o tour', 'Quatro minutos por todas as abas.'],
        'start.explore': ['Abra outra aba', 'Estatísticas, Recordes, Prêmios… qualquer uma.'],
        'start.size': ['Mude o tamanho de uma parada', 'O ⋮ acima da parada → Tamanho.'],
        'start.card': ['Crie uma imagem para compartilhar', 'O ⋮ acima da parada → Compartilhar.'],
        'start.playlist': ['Adicione algo a uma playlist', 'O ⋮ de uma linha → {{t:ea_add_playlist}}.']
      },
      quiz: {
        q1: ['Onde você conecta o Last.fm, uma planilha do Google ou um arquivo?',
          ['Na parada semanal', 'Em {{t:set_title}}', 'No guia'],
          '{{t:set_title}} (a engrenagem na barra de cima) abre em {{t:set_tab_source}}.'],
        q2: ['O que o menu ⋮ de uma linha oferece?',
          ['Ouvir, adicionar a uma playlist, compartilhar e mais', 'Só apagar', 'As configurações'],
          'Toda linha tem um, e as janelas também.'],
        q3: ['Você ouviu muito uma música em março passado. Como achar aquela semana?',
          ['Rolando muito', 'Ela sumiu', 'Clicando na data e escolhendo a semana'],
          'A data abre um seletor; as setas andam um período por vez.']
      },
      tips: [
        'Aperte / em qualquer lugar para buscar na sua biblioteca inteira.',
        'Clique na data acima de qualquer parada para ir direto a uma semana, um mês ou um ano.',
        'Toda linha da parada tem um menu ⋮: ouvir, adicionar a uma playlist, compartilhar.'
      ]
    },
    week: {
      title: 'Sua parada Semanal',
      promise: 'Leia cada número de uma parada, navegue entre semanas e deixe ela do jeito que você gosta.',
      scenes: {
        top: { title: 'Topo da página', spots: {
          periods: ['Períodos', 'Diário, Semanal, Mensal, Anual e Histórico: as mesmas paradas num trecho de tempo diferente. As teclas D, W, M, Y e A levam direto.'],
          prev: ['Semana anterior', 'Volta uma semana. A tecla ← faz o mesmo, e no celular dá para deslizar a parada.'],
          label: ['Em que semana você está', 'O nome da semana e as datas. Clique para abrir um calendário e pular para qualquer semana.'],
          next: ['Próxima semana', 'Avança uma semana. Fica apagado quando você está na semana atual.'],
          streak: ['Sequência de escuta', 'Quantos dias seguidos você ouviu algo, e sua melhor sequência. Clique para ver suas sequências.'],
          banner: ['A semana numa linha', 'Quem dominou a semana e o fato que vale saber sobre ela. Enquanto a semana ainda está rolando, mostra quem está na frente.'],
          tiles: ['Quatro números', 'Plays, músicas diferentes, artistas e álbuns da semana. Clique num deles para ir à parada. Abaixo da linha: seu melhor dia e quanto era novidade para você.'],
          delta: ['Mudança desde a semana passada', '▲ verde: mais que a semana anterior. ▼ vermelho: menos.'],
          compare: ['Comparar', 'Abre barrinhas que colocam esta semana ao lado da anterior, da sua semana normal e do seu recorde.']
        } },
        chart: { title: 'A parada', spots: {
          spotlight: ['Do momento', 'Sua música, artista e álbum mais ouvidos nos 15 dias até o fim desta semana, e seu artista em ascensão: o que você descobriu nos últimos 45 dias e mais ouve.'],
          type: ['Músicas, Artistas, Álbuns', 'Três paradas da mesma semana. Escolha uma; a página lembra a sua escolha.'],
          layouts: ['Seis layouts', 'Tabela, Grade, Compacto, Mosaico, Faixa e Pilha. A mesma parada com outro visual. Músicas, artistas e álbuns guardam cada um o seu.'],
          collapse: ['Recolher a parada', 'Esconde a parada mas mantém o título, para a página ficar mais curta. Aperte + para abrir de novo.'],
          title: ['Tamanho da parada', '“Top 10 Músicas”: quantas entradas esta parada tem. Mude em ⋮ → Tamanho.'],
          animate: ['Animar a parada', 'Repete as plays uma a uma, da parada da semana passada até esta, para você ver as músicas passando umas pelas outras.'],
          menu: ['Opções da parada (⋮)', 'Três abas: Mostrar (mais detalhes em cada linha), Tamanho (quantas entradas) e Ações (ouvir, compartilhar, exportar).'],
          desc: ['O que a parada conta', 'Uma linha curta abaixo do título. Ligue ou desligue em ⋮ → Mostrar → Descrições.'],
          heads: ['Colunas', 'Posição, movimento, título e artista, álbum, semanas na parada e plays.'],
          first: ['Uma linha da parada', 'Clique numa linha para abrir a janela dela com tudo sobre ela. A próxima imagem desmonta uma linha peça por peça.']
        } },
        row: { title: 'Uma linha, peça por peça', spots: {
          rank: ['Posição', 'Onde está esta semana. A linha do #1 é a dourada.'],
          move: ['Sem mudança (=)', 'A mesma posição da semana passada.'],
          prev: ['Posição da semana passada', 'O número pequeno abaixo do movimento: onde estava na semana anterior.'],
          up: ['Subiu (▲)', 'Subiu essas posições desde a semana passada.'],
          down: ['Caiu (▼)', 'Caiu essas posições desde a semana passada.'],
          newe: ['NOVA', 'A primeira semana dela nesta parada.'],
          re: ['RE (reentrada)', 'Voltou à parada depois de ter saído. Mantém o pico e as semanas.'],
          art: ['Capa', 'Aperte ▶ na capa para ouvir um trecho de 30 segundos.'],
          title: ['Título e artista', 'Clique no título para a janela da música, ou no nome do artista para a dele.'],
          peak: ['Tag de pico', 'A posição mais alta que já alcançou nesta parada. Ligue em ⋮ → Mostrar → Tags pico.'],
          cert: ['Certificação', 'Ouro, Platina ou Diamante quando passa de uma marca de plays. Ligue em ⋮ → Mostrar → Selos cert.'],
          album: ['Álbum', 'Clique para a janela do álbum.'],
          weeks: ['Semanas na parada', 'Quantas semanas passou na parada no total, somando todas as passagens. Nunca zera.'],
          plays: ['Plays', 'Plays desta semana. É a única coisa que define a ordem da parada.'],
          pdelta: ['Mudança de plays', 'Quantas a mais ou a menos que na semana passada.'],
          best: ['Pico de plays (▲ PICO DE PLAYS)', 'O maior número de plays dela numa semana até agora. Ligue em ⋮ → Mostrar → Pico de plays.'],
          spotify: ['Spotify', 'Procura no Spotify.'],
          more: ['Menu da linha (⋮)', 'Ouvir, adicionar a uma playlist, abrir a janela e mais. Clique com o botão direito numa linha para o mesmo menu.'],
          run: ['Trajetória', 'Abre a trajetória abaixo da linha: cada semana em que esteve na parada, e em que posição.']
        } },
        run: { title: 'Uma linha aberta', spots: {
          run: ['O botão de trajetória', 'Fica aceso enquanto o painel está aberto. Aperte de novo para fechar.'],
          facts: ['Álbum e artistas', 'Clique em qualquer um para abrir a janela dele.'],
          acts: ['Ações rápidas', 'Trecho (30 segundos), o vídeo, adicionar a uma playlist, YouTube, e Detalhes para a janela completa.'],
          range: ['Intervalo', 'Conta a trajetória neste ano até agora, até a semana em que você está, ou desde sempre.'],
          now: ['Esta semana', 'A posição da semana passada, as plays desta semana com a mudança, e a certificação.'],
          story: ['A história numa linha', 'Como estreou, quanto tempo ficou no pico e quanto tempo na parada.'],
          ribbon: ['Totais', 'Pico, semanas nesse pico, semanas na parada e plays. Clique nas semanas no pico para ver quais foram.'],
          boxes: ['Semana a semana', 'Um quadrinho por semana na parada: a posição e a semana. Os dourados são semanas no pico.'],
          goals: ['Próxima marca', 'A próxima coisa que pode alcançar e quantas plays faltam, e depois as seguintes.'],
          more: ['Mais', 'Recordes de sequência, um mapa de calor e todo o histórico de plays, cada um recolhido até você abrir.']
        } },
        replay: { title: 'Animar a parada', spots: {
          when: ['O momento mostrado', 'A parada é contada em 7 dias que avançam, play a play, da semana passada até esta. Estes são os 7 dias contados agora.'],
          count: ['Quanto já foi', 'Em que play o replay está, do total.'],
          days: ['A semana que desliza', 'Os dias da semana passada e os desta. O bloco destacado são os 7 dias contados. Clique num dia para pular para lá.'],
          ends: ['Início e fim', 'Começa na parada anterior e termina nesta.'],
          scrub: ['Barra de tempo', 'Arraste para qualquer momento no meio.'],
          play: ['Play / pausa', 'A barra de espaço faz o mesmo.'],
          step: ['Passo a passo', '−1d e +1d pulam um dia inteiro, ◀ e ▶ uma play, ⏮ e ⏭ para qualquer ponta.'],
          speeds: ['Velocidade', 'Da metade até 20 vezes mais rápido.'],
          log: ['O que acabou de mudar', 'As últimas plays que entraram (+) e saíram (−) dos 7 dias, com o horário.'],
          keys: ['Teclas', 'Espaço, ← →, Shift + ← → e Home / End funcionam enquanto roda.'],
          close: ['Fechar', 'Volta para a parada normal. Esc faz o mesmo.']
        } }
      },
      howto: {
        nav: { title: 'Ir para outra semana', slides: [
          'Aperte ‹ para voltar uma semana. A tecla ← também funciona.',
          'Aperte › para avançar de novo. No celular, deslize a parada para os lados.',
          'Para pular mais longe, clique no nome da semana. Abre um calendário: escolha qualquer dia e a parada vai para a semana desse dia.',
          'Prefere um mês ou um ano? Escolha Mensal ou Anual aqui em cima.'
        ] },
        size: { title: 'Deixar a parada mais longa', slides: [
          'Abra o ⋮ ao lado da parada.',
          'Escolha a aba Tamanho.',
          'Escolha de Top 10 até Top 100.',
          'O título muda junto. Diário, Semanal, Mensal e Anual lembram cada um o seu tamanho.'
        ] },
        layout: { title: 'Mudar o visual da parada', slides: [
          'Estes seis botões trocam o layout. Tabela é o que você tem no começo.',
          'Grade: capas grandes, feita para rolar.',
          'Mosaico: suas primeiras entradas em blocos grandes, o resto menor.',
          'Faixa: um pódio para os três primeiros e todo o resto numa faixa.',
          'Compacto: uma linha fina por entrada, para caber o máximo na tela.',
          'Pilha: cartões um em cima do outro. Só a Pilha tem este botão extra, que divide em duas colunas.'
        ] },
        details: { title: 'Mostrar mais em cada linha', slides: [
          'Abra o ⋮ ao lado da parada.',
          'A aba Mostrar. Tudo nela começa desligado, para a parada ficar limpa.',
          'Marque o que quiser, por exemplo Tags pico.',
          'Aparece em todas as linhas na hora.',
          'Em Seções você escolhe quais listas aparecem abaixo da parada: Aspirantes, Fora da Parada e Novas Entradas.'
        ] },
        type: { title: 'Ver seus artistas ou álbuns', slides: [
          'Músicas, Artistas e Álbuns são três paradas da mesma semana.',
          'Artistas: conta cada play de qualquer música deles.',
          'Álbuns: as plays das músicas de cada álbum, somadas.'
        ] },
        run: { title: 'Acompanhar a trajetória de uma música', slides: [
          'Aperte as barrinhas no fim de uma linha.',
          'A trajetória abre abaixo da linha: um quadrinho para cada semana na parada, com a posição.',
          'Mude o intervalo para contar a trajetória neste ano, até esta semana, ou desde sempre.',
          'Toque um trecho ou o vídeo, ou adicione a uma playlist, direto daqui.',
          'O ⋮ da linha tem todo o resto, incluindo o álbum e o artista. Clicar com o botão direito na linha abre o mesmo menu.'
        ] },
        animate: { title: 'Ver a semana passada virar esta', slides: [
          'Aperte Animar a parada acima da parada.',
          'Começa na parada da semana passada. Depois 7 dias avançam, play a play, e as músicas se mexem conforme plays entram e saem.',
          'Pause quando quiser, ou avance uma play ou um dia inteiro de cada vez.',
          'Ou arraste a barra de tempo para qualquer momento.',
          'Esta lista mostra o que acabou de entrar e o que acabou de sair.',
          'Feche para voltar à parada normal.'
        ] }
      },
      options: {
        layouts: { title: 'Layouts', items: {
          table: ['Tabela', 'Linhas com todas as colunas. O que você tem no começo.'],
          grid: ['Grade', 'Capas grandes numa grade.'],
          compact: ['Compacto', 'Uma linha fina por entrada. Cabe o máximo na tela.'],
          mosaic: ['Mosaico', 'As primeiras entradas em blocos grandes, o resto menor.'],
          filmstrip: ['Faixa', 'Um pódio para os três primeiros e o resto numa faixa que dá para rolar ou deixar rolando sozinha.'],
          stack: ['Pilha', 'Cartões um em cima do outro, com opção de duas colunas.']
        } },
        show: { title: '⋮ → Mostrar', items: {
          cert: ['Selos cert', 'Ouro, Platina e Diamante em músicas e álbuns que passaram de uma marca de plays.'],
          score: ['Minhas notas', 'Sua avaliação, em tudo o que você avaliou.'],
          ppeak: ['Pico de plays', 'Uma tag ▲ PICO DE PLAYS quando uma entrada tem o maior número de plays numa semana até agora.'],
          ptags: ['Tags pico', 'A posição mais alta que cada entrada já alcançou.'],
          bulegend: ['Legenda aspirantes', 'A explicação das tags dos Aspirantes.'],
          desc: ['Descrições', 'Uma linha curta abaixo do título de cada parada dizendo o que ela conta.']
        } },
        sections: { title: '⋮ → Mostrar → Seções', items: {
          normal: ['Parada', 'A parada em si. Desligue para ver só as listas abaixo dela.'],
          bu: ['Aspirantes', 'As entradas logo abaixo do corte.'],
          off: ['Fora da Parada', 'O que saiu esta semana.'],
          new: ['Novas Entradas', 'Tudo o que é novo esta semana, numa lista.']
        } },
        size: { title: '⋮ → Tamanho', items: {
          week: ['Tamanhos da Semanal', 'Top 10, 20, 25, 30, 50 ou 100.'],
          other: ['Outras paradas', 'Diário: Top 10 a 50 (começa em 20). Mensal: 25 a 100 (começa em 50). Anual: 50, 100, 200 ou tudo (começa em 100). Histórico: 50, 100, 200 ou tudo (começa em tudo).']
        } },
        actions: { title: '⋮ → Ações', items: {
          playall: ['Ouvir tudo', 'Toca as músicas da parada em ordem no player.'],
          shuffle: ['Aleatório', 'O mesmo, em ordem aleatória.'],
          export: ['Exportar playlist', 'A parada como playlist: copie, salve como texto ou leve para o Spotify e outros.'],
          share: ['Compartilhar como imagem', 'Uma imagem da parada para redes sociais, em vários tamanhos e estilos.'],
          pdf: ['PDF para imprimir', 'A parada pronta para imprimir ou salvar como PDF.']
        } },
        badges: { title: 'Selos de uma linha', items: {
          up: ['▲ Subiu', 'Subiu essas posições.'],
          down: ['▼ Caiu', 'Caiu essas posições.'],
          same: ['= Sem mudança', 'A mesma posição da semana passada.'],
          newe: ['NOVA', 'Primeira semana na parada.'],
          re: ['RE', 'Voltou depois de ter saído.'],
          peak: ['PICO #', 'A posição mais alta.'],
          cert: ['Ouro / Platina / Diamante', 'Passou de uma marca de plays.'],
          best: ['▲ PICO DE PLAYS', 'Mais plays numa semana até agora.']
        } }
      },
      challenges: {
        'week.prev': ['Volte uma semana', 'Aperte ‹ ou a tecla ←.'],
        'week.jump': ['Abra o calendário', 'Clique no nome da semana.'],
        'week.type': ['Veja sua parada de Artistas ou Álbuns', 'Use o seletor acima da parada.'],
        'week.layout': ['Teste um layout que não seja Tabela', 'Qualquer um dos seis botões de layout.'],
        'week.size': ['Mude o tamanho da parada', '⋮ → Tamanho.'],
        'week.show': ['Ligue algo em ⋮ → Mostrar', 'Tags pico é uma boa para começar.'],
        'week.animate': ['Anime a parada', 'Aperte Animar a parada.'],
        'week.run': ['Abra a trajetória de uma música', 'As barrinhas no fim de uma linha.']
      },
      quiz: {
        q1: ['Uma linha mostra RE. O que significa?',
          ['É nova esta semana', 'Voltou depois de ter saído', 'Repetiu a posição da semana passada'],
          'RE significa reentrada: esteve na parada, saiu e voltou. Mantém o pico e as semanas.'],
        q2: ['Uma música mostra ▲7 com um #9 pequeno embaixo. Onde ela estava na semana passada?',
          ['#7', '#9', '#16'],
          'O número pequeno é a posição da semana passada. Subiu 7 posições, do #9 para o #2.'],
        q3: ['O que define a posição de uma música na parada Semanal?',
          ['As plays daquela semana', 'As plays de sempre', 'A posição mais alta até agora'],
          'Só contam as plays dentro daquela semana. Nada vem de semanas anteriores.']
      },
      tips: [
        'Aperte ← e → para passar as semanas sem tocar no mouse.',
        'Clique com o botão direito em qualquer linha (ou aperte o ⋮ dela) para ouvir, adicionar a uma playlist e mais.',
        'Músicas, Artistas e Álbuns lembram cada um o seu layout, então os álbuns podem ficar em Mosaico e as músicas em Tabela.',
        'Animar a parada repete a passagem da parada da semana passada para esta, play a play. Teste numa semana com uma briga apertada pelo #1.',
        'Clique em qualquer um dos quatro números para ir direto para aquela parada.'
      ]
    },

    daily: {
      title: 'Sua parada Diária',
      promise: 'Um dia de cada vez: a parada, quando você ouviu, como se sentiu e o que ele te lembra.',
      scenes: {
        top: { title: 'Topo da página', spots: {
          daily: ['{{t:nav_daily}}', 'A parada de hoje e de qualquer dia antes. A tecla D leva direto.'],
          prev: ['Dia anterior', 'Volta um dia. A tecla ← faz o mesmo.'],
          label: ['Qual dia', 'Clique para abrir um calendário e pular para qualquer dia.'],
          next: ['Dia seguinte', 'Avança um dia.'],
          banner: ['O dia numa linha', 'Quem dominou o dia e o que fez ele se destacar. Hoje mostra quem está na frente.'],
          peak: ['Tag de recorde', 'Aparece quando um número é recorde, como seu maior dia do mês ou de sempre.'],
          tiles: ['Quatro números', 'Plays, músicas diferentes, artistas e álbuns do dia, com a mudança em relação ao dia que você compara.'],
          hours: ['Plays por hora', 'Cada hora do dia e quantas plays ela teve.'],
          best: ['Hora mais ativa', 'O quadrinho dourado é a hora em que você mais ouviu.'],
          share: ['Compartilhar', 'Salva estes números como imagem.']
        } },
        tools: { title: 'Ferramentas acima da parada', spots: {
          cmp: ['{{t:dy_compare_label}}', 'Com qual dia as setas e as mudanças são medidas.'],
          cmp1: ['{{t:dy_vs_yesterday}}', 'Em relação ao dia anterior. É o que você tem no começo.'],
          cmp2: ['O mesmo dia da semana', 'Em relação ao mesmo dia da semana anterior: uma terça é medida contra a terça passada.'],
          no1: ['{{t:dy_no1_today}}', 'Sua música #1 do dia, e há quantos dias seguidos ela está em #1.'],
          recap: ['{{t:dy_recap}}', 'O dia como uma história curta, um cartão de cada vez.'],
          share: ['{{t:dy_share_img}}', 'Uma imagem da parada do dia para compartilhar.'],
          play: ['Ouvir as primeiras', 'Toca a parada do dia em ordem.'],
          cal: ['{{t:dy_cal_title}}', 'Um mês de dias, cada um com a capa da sua #1. Clique num para abrir.'],
          save: ['{{t:dy_save_pl}}', 'Guarda a parada do dia como uma das suas playlists.'],
          export: ['{{t:dy_export}}', 'A parada como lista para copiar, salvar como texto ou levar para o Spotify e outros.'],
          title: ['Tamanho da parada', 'Quantas músicas a parada Diária tem. Mude em ⋮ → Tamanho.'],
          heads: ['Colunas', 'Posição, movimento, título e artista, álbum, dias na parada e plays.']
        } },
        panel: { title: 'Seu dia', spots: {
          today: ['O dia', 'As plays do dia em relação ao seu dia normal.'],
          week: ['Últimos 7 dias', 'Uma barra para cada um dos últimos 7 dias, e o total em relação aos 7 anteriores.'],
          first: ['Primeira play', 'A primeira música do dia, e a que horas.'],
          last: ['Última play', 'A última música do dia, e a que horas.'],
          topart: ['{{t:dy_top_artist}}', 'Quem você mais ouviu naquele dia.'],
          repeat: ['{{t:ns_x_on_repeat}}', 'Músicas que você ouviu em quase todos os últimos 7 dias. Elas vão passando sozinhas.'],
          moods: ['Humor', 'Escolha como foi o dia.'],
          note: ['Uma linha sobre o seu dia', 'Onde você estava, o que aconteceu. Até 500 caracteres.'],
          status: ['Onde fica guardado', 'Neste navegador. Faça login e ele vai com você para todos os aparelhos.']
        } },
        time: { title: 'Hora do dia e padrões', spots: {
          busiest: ['{{t:dy_busiest}}', 'A hora com mais plays.'],
          sessions: ['Sessões de escuta', 'Quantos períodos separados de escuta o dia teve.'],
          longest: ['{{t:dy_longest_lbl}}', 'Seu maior período sem uma pausa longa, e quando foi.'],
          tl: ['Capas por hora', 'A música mais ouvida de cada hora.'],
          hours: ['Barras por hora', 'Quantas plays cada hora teve. Clique numa barra para ver aquela hora.'],
          busy: ['A barra mais alta', 'Destacada para você achar rápido.'],
          hourcard: ['A hora escolhida', 'As plays dela e a música mais ouvida.'],
          parts: ['Partes do dia', '{{t:dy_part_night}}, {{t:dy_part_morning}}, {{t:dy_part_afternoon}} e {{t:dy_part_evening}}: as plays, a fatia do dia e a música principal. A mais ativa leva a marca {{t:dy_part_peak}}.'],
          replayed: ['{{t:dy_pat_most}}', 'A música que você mais ouviu naquele dia.'],
          b2b: ['{{t:dy_pat_b2b}}', 'Quantas vezes seguidas tocou uma música, e um artista.'],
          full: ['{{t:dy_pat_full}}', 'Álbuns que você ouviu inteiros naquele dia.'],
          variety: ['{{t:dy_pat_variety}}', 'De fiel (sempre as mesmas) a explorador (sempre algo diferente).'],
          genres: ['{{t:dy_genre_title}}', 'Os gêneros que você ouviu naquele dia, como parte das suas plays.']
        } },
        mem: { title: 'Lembranças e marcas', spots: {
          otd: ['{{t:dy_otd}}', 'O que você ouvia nesta data em anos anteriores.'],
          forgot: ['{{t:dy_forgot}}', 'Músicas que você ouvia muito e não toca há tempos.'],
          back: ['{{t:dy_comeback}}', 'Músicas que voltaram a tocar naquele dia depois de muito tempo.'],
          firsth: ['{{t:dy_first}}', 'Músicas e artistas que você ouviu pela primeira vez naquele dia.'],
          list: ['A lista', 'Clique numa linha para abrir a janela dela.'],
          awards: ['{{t:dy_aw_title}}', 'A música, o artista, o álbum, a descoberta e a volta do dia.'],
          mshit: ['{{t:dy_ms_hit}}', 'Marcas de plays alcançadas naquele dia, como a 500ª play de uma música.'],
          msrec: ['{{t:dy_rec_title}}', 'Recordes batidos naquele dia.'],
          msstreak: ['{{t:dy_streaks}}', 'Dias seguidos ouvindo uma música ou um artista, e sequências que acabaram.'],
          msgoal: ['{{t:dy_goals}}', 'Quão longe o dia está dos seus melhores dias.'],
          msnear: ['{{t:dy_close_title}}', 'Marcas a poucas plays de distância.']
        } },
        recap: { title: '{{t:dy_recap}}', spots: {
          bars: ['Progresso', 'Uma barra para cada cartão da história.'],
          big: ['Um cartão', 'Uma coisa do dia por cartão: as plays, a música #1, o artista principal, quando você ouviu, sua variedade e os destaques. O último cartão pode compartilhar o dia ou tocar as músicas.'],
          next: ['Próximo cartão', 'Toque no lado direito ou aperte →.'],
          prev: ['Cartão anterior', 'Toque no lado esquerdo ou aperte ←.'],
          x: ['Fechar', 'Esc faz o mesmo.']
        } },
        cal: { title: '{{t:dy_cal_title}}', spots: {
          title: ['O mês', 'Qual mês você está vendo.'],
          prev: ['Mês anterior', 'Volta um mês. A tecla ← faz o mesmo.'],
          next: ['Próximo mês', 'Avança um mês. A tecla → faz o mesmo.'],
          grid: ['Cada dia', 'Cada dia mostra a capa da sua música #1.'],
          day: ['Um dia', 'Clique para abrir a parada daquele dia.'],
          share: ['Compartilhar', 'Transforma o mês numa imagem para compartilhar.'],
          x: ['Fechar', 'Esc faz o mesmo.']
        } }
      },
      howto: {
        pick: { title: 'Ir para outro dia', slides: [
          'Aperte ‹ para o dia anterior. A tecla ← também funciona.',
          'Ou clique na data para escolher qualquer dia num calendário.',
          '{{t:dy_cal_title}} mostra um mês inteiro de uma vez.',
          'Cada dia tem a capa da sua #1. Clique num para abrir aquele dia.'
        ] },
        compare: { title: 'Escolher com o que o dia é comparado', slides: [
          'No começo, o movimento é medido em relação a ontem.',
          'Escolha o mesmo dia da semana para comparar, por exemplo, esta terça com a terça passada.',
          'As setas, as tags NOVA e RE e as mudanças seguem sua escolha.'
        ] },
        recap: { title: 'Ver seu dia como uma história', slides: [
          'Aperte {{t:dy_recap}}.',
          'O dia vem em cartões, uma coisa de cada vez.',
          'Toque no lado direito para o próximo.',
          'Feche quando quiser.'
        ] },
        diary: { title: 'Fazer um diário dos seus dias', slides: [
          'Escolha como foi o dia.',
          'Adicione uma linha: onde você estava, o que aconteceu.',
          'Salva na hora. Faça login e ele vai com você para todos os aparelhos.'
        ] },
        hours: { title: 'Ver quando você ouviu', slides: [
          'Cada barra é uma hora. Clique numa.',
          'Aqui aparecem as plays daquela hora e a música mais ouvida.',
          'As quatro partes do dia resumem tudo, com a música principal de cada uma.'
        ] },
        memories: { title: 'Olhar para trás a partir de qualquer dia', slides: [
          '{{t:dy_otd}}: o que você ouvia nesta data em anos anteriores.',
          '{{t:dy_forgot}}: antigas favoritas que você não toca há tempos.',
          '{{t:dy_comeback}}: músicas que voltaram naquele dia.',
          '{{t:dy_first}}: tudo o que você ouviu pela primeira vez.',
          'Mais abaixo, {{t:dy_ms_title}} conta o que o dia alcançou e quão perto você está dos seus melhores dias.'
        ] },
        keep: { title: 'Guardar um dia', slides: [
          '{{t:dy_save_pl}} guarda a parada como uma das suas playlists.',
          '{{t:dy_export}} te dá a lista para o Spotify e outros.',
          '{{t:dy_share_img}} faz uma imagem dela.'
        ] }
      },
      options: {
        actions: { title: 'Botões acima da parada', items: {
          recap: ['{{t:dy_recap}}', 'O dia como uma história em cartões.'],
          share: ['{{t:dy_share_img}}', 'Uma imagem da parada do dia.'],
          play: ['Ouvir as primeiras', 'Toca a parada do dia em ordem.'],
          cal: ['{{t:dy_cal_title}}', 'Um mês de dias com as capas das #1.'],
          save: ['{{t:dy_save_pl}}', 'A parada como uma das suas playlists.'],
          export: ['{{t:dy_export}}', 'A parada como lista para outros apps.']
        } },
        compare: { title: '{{t:dy_compare_label}}', items: {
          yday: ['{{t:dy_vs_yesterday}}', 'Em relação ao dia anterior.'],
          wday: ['O mesmo dia da semana', 'Em relação ao mesmo dia da semana anterior.']
        } },
        sections: { title: 'Abaixo da parada', items: {
          panel: ['O dia', 'Plays em relação ao seu dia normal, os últimos 7 dias, primeira e última play, artista principal e no repeat.'],
          diary: ['{{t:dy_diary_title}}', 'Um humor e uma linha sobre o dia.'],
          time: ['{{t:dy_tod_title}}', 'Plays por hora, sessões e as quatro partes do dia.'],
          pats: ['{{t:dy_pat_title}}', 'Mais repetida, seguidas, álbuns inteiros, variedade e gêneros.'],
          mem: ['{{t:dy_mem_title}}', 'Esta data em anos anteriores, antigas favoritas, voltas e primeiras plays.'],
          ms: ['{{t:dy_ms_title}}', 'Os prêmios, marcas, recordes, sequências e metas do dia.']
        } },
        memtabs: { title: '{{t:dy_mem_title}}', items: {
          otd: ['{{t:dy_otd}}', 'Esta data em anos anteriores.'],
          forgot: ['{{t:dy_forgot}}', 'Antigas favoritas que sumiram.'],
          back: ['{{t:dy_comeback}}', 'De volta depois de muito tempo.'],
          firsth: ['{{t:dy_first}}', 'Ouvidas pela primeira vez.'],
          throw: ['{{t:dy_throw}}', 'Favoritos de sempre que você não toca há um tempo. Cada aba só aparece nos dias em que tem algo.']
        } },
        mstabs: { title: '{{t:dy_ms_title}}', items: {
          hit: ['{{t:dy_ms_hit}}', 'Marcas de plays alcançadas.'],
          rec: ['{{t:dy_rec_title}}', 'Recordes batidos naquele dia.'],
          streak: ['{{t:dy_streaks}}', 'Sequências de dias mantidas ou encerradas.'],
          goal: ['{{t:dy_goals}}', 'Quão longe dos seus melhores dias.'],
          near: ['{{t:dy_close_title}}', 'Marcas a poucas plays.']
        } },
        size: { title: '⋮ → Tamanho', items: {
          day: ['Tamanhos da Diária', 'Top 10, 20, 25, 30 ou 50.']
        } }
      },
      challenges: {
        'day.prev': ['Volte um dia', 'Aperte ‹ ou a tecla ←.'],
        'day.cmp': ['Compare com o mesmo dia da semana', 'O seletor ao lado de {{t:dy_compare_label}}.'],
        'day.recap': ['Abra {{t:dy_recap}}', 'O primeiro botão acima da parada.'],
        'day.cal': ['Abra o {{t:dy_cal_title}}', 'Um botão acima da parada.'],
        'day.mood': ['Escolha um humor para um dia', 'Em {{t:dy_diary_title}}.'],
        'day.hour': ['Escolha uma hora', 'Uma barra em {{t:dy_tod_title}}.'],
        'day.tab': ['Abra outra aba de Lembranças ou Marcas', 'Por exemplo {{t:dy_forgot}}.'],
        'day.save': ['Salve um dia como playlist', '{{t:dy_save_pl}} acima da parada.']
      },
      quiz: {
        q1: ['Você compara com o mesmo dia da semana. Com o que hoje é medido?',
          ['Com ontem', 'Com o mesmo dia da semana anterior', 'Com o seu melhor dia'],
          'Compara, por exemplo, esta terça com a terça passada: mais justo quando seus dias da semana são diferentes.'],
        q2: ['Onde você escreve uma linha sobre como foi o dia?',
          ['{{t:dy_diary_title}}', '{{t:dy_mem_title}}', '{{t:dy_recap}}'],
          '{{t:dy_diary_title}} guarda um humor e uma linha para cada dia.'],
        q3: ['O que {{t:dy_otd}} mostra?',
          ['O que você ouvia nesta data em anos anteriores', 'A música mais ouvida de hoje', 'Músicas que você nunca ouviu'],
          'Olha a mesma data em cada ano anterior em que você tem plays.']
      },
      tips: [
        '{{t:dy_recap}} transforma qualquer dia numa história em cartões. Teste no seu dia mais ativo.',
        '{{t:dy_mem_title}} → {{t:dy_otd}} mostra o que você ouvia nesta data em anos anteriores.',
        'O {{t:dy_cal_title}} mostra a capa da #1 de cada dia: um mês inteiro de uma vez.',
        'Escolha um humor e escreva uma linha em {{t:dy_diary_title}}, e a aba Diário vira um diário musical.'
      ]
    },

    periods: {
      title: 'Paradas Mensal e Anual',
      promise: 'Meses que mostram o que realmente ficou, paradas de fim de ano de qualquer ano e o que cada tag de recorde quer dizer.',
      scenes: {
        mtop: { title: 'Um mês', spots: {
          monthly: ['{{t:nav_monthly}}', 'Um mês do calendário de cada vez. A tecla M leva direto.'],
          yearly: ['{{t:nav_yearly}}', 'Um ano do calendário de cada vez. A tecla Y leva direto.'],
          label: ['Qual mês', 'Clique para pular para qualquer mês. ‹ e › andam um mês de cada vez.'],
          banner: ['O mês numa linha', 'Quem dominou, e como ele se compara com seus outros meses.'],
          peak: ['Tag de recorde', '{{t:stat_alltime_peak}}: nenhum mês jamais passou deste número.'],
          tiles: ['Quatro números', 'Plays, músicas diferentes, artistas e álbuns, com a mudança em relação ao mês anterior.'],
          days: ['Plays por dia', 'Cada dia do mês e suas plays.'],
          day: ['Um dia', 'Clique em qualquer dia para abrir na parada Diária.'],
          best: ['Melhor dia', 'O quadrinho dourado é o dia mais ativo do mês.'],
          share: ['Compartilhar', 'Salva estes números como imagem.']
        } },
        mchart: { title: 'A parada mensal', spots: {
          title: ['Tamanho da parada', 'A Mensal começa em Top 50. Mude em ⋮ → Tamanho.'],
          heads: ['Colunas', 'Igual à Semanal, mas conta meses na parada.'],
          months: ['Meses na parada', 'Quantos meses passou na parada no total.'],
          newe: ['NOVA', 'Seu primeiro mês na parada.'],
          up: ['Subiu', 'Subiu essas posições desde o mês passado.'],
          plays: ['Plays', 'Plays do mês inteiro. Uma música precisa de plays constantes, não de uma semana forte.']
        } },
        mnew: { title: 'Novidades do mês', spots: {
          bar: ['{{t:atc_title}}', 'As listas em volta da parada. Na Mensal e na Anual são as novas entradas.'],
          tabs: ['{{t:atc_tab_new}}', 'Tudo o que é novo neste mês, com a contagem.'],
          fold: ['Recolher', 'Esconde o bloco e mantém o título.'],
          chip1: ['{{t:ne_filter_all}}', 'Todas as músicas novas do mês.'],
          chip2: ['{{t:ne_filter_chart}}', 'Só as novas que entraram na parada.'],
          chip3: ['{{t:ne_filter_new_artists}}', 'Só músicas de artistas que você nunca tinha ouvido.'],
          row: ['Uma música nova', 'Clique para abrir a janela dela.'],
          debut: ['Estreia', 'A posição em que entrou na parada.'],
          biggest: ['Estreia recorde', 'Aparece quando uma estreia é a maior de sempre, ou em muito tempo.'],
          caps: ['Semana a semana', 'Uma marca por semana do mês. As acesas são semanas em que você ouviu; quanto mais forte, mais plays.'],
          ndays: ['Semanas ouvida', 'Em quantas semanas do mês ela tocou.']
        } },
        cert: { title: 'Certificados neste mês', spots: {
          title: ['{{t:creel_title}}', 'Músicas e álbuns que chegaram a Ouro, Platina ou Diamante neste mês.'],
          count: ['Quantos', 'Quantos foram certificados neste mês.'],
          filter: ['Filtro', 'Todos, só músicas ou só álbuns.'],
          plaque: ['Uma placa', 'O prêmio, para o que é e o dia em que foi alcançado.'],
          hint: ['Navegar', 'As placas passam sozinhas. Passe o mouse para pausar, arraste para navegar.'],
          collapse: ['Recolher', 'Esconde as placas e mantém o título.']
        } },
        ytop: { title: 'Um ano', spots: {
          yearly: ['{{t:nav_yearly}}', 'Um ano do calendário de cada vez.'],
          label: ['Qual ano', 'Clique para escolher outro ano. ‹ e › andam um ano de cada vez.'],
          banner: ['O ano numa linha', 'Quem dominou seu ano e o tamanho dele.'],
          peak: ['Tag de recorde', '{{t:stat_peak_at_time}}: foi recorde quando aconteceu e já foi superado.'],
          tiles: ['Quatro números', 'As plays, músicas, artistas e álbuns do ano, com a mudança em relação ao ano anterior.'],
          months: ['Plays por mês', 'Cada mês do ano. Clique num para abrir.'],
          best: ['Melhor mês', 'O quadrinho dourado é o mês mais ativo do ano.']
        } },
        ychart: { title: 'A parada anual', spots: {
          title: ['Tamanho da parada', 'A Anual começa em Top 100, e vai até 200 ou todas as músicas que você ouviu.'],
          search: ['Buscar na parada', 'Digite parte de um título ou de um artista para achar na parada.'],
          heads: ['Colunas', 'Conta anos na parada.'],
          years: ['Anos na parada', 'Em quantas paradas de fim de ano ela entrou.'],
          up: ['Subiu', 'Subiu em relação à posição na parada do ano passado.'],
          newe: ['NOVA', 'Sua primeira parada de fim de ano.'],
          menu: ['Opções da parada (⋮)', 'Mostrar, Tamanho e Ações, como na Semanal.']
        } }
      },
      howto: {
        month: { title: 'Ver um mês', slides: [
          'Escolha {{t:nav_monthly}}.',
          '‹ e › andam um mês. Clique no nome para pular mais longe.',
          'Clique em qualquer dia da faixa para abrir na parada Diária.'
        ] },
        year: { title: 'Ver um ano', slides: [
          'Escolha {{t:nav_yearly}}.',
          'Ande um ano com ‹ e ›, ou clique no ano para escolher.',
          'Clique num mês da faixa para abrir.'
        ] },
        peaks: { title: 'Entender as tags de recorde', slides: [
          '{{t:stat_alltime_peak}}: nenhum mês (ou ano) jamais passou deste número.',
          '{{t:stat_peak_at_time}}: foi recorde quando aconteceu e já foi superado.'
        ] },
        newones: { title: 'Achar o que é novo', slides: [
          'Abaixo da parada, {{t:atc_tab_new}} reúne todas as músicas novas do mês.',
          '{{t:ne_filter_chart}} deixa só as que entraram na parada.',
          'Cada uma mostra onde estreou.',
          'E em quais semanas do mês você ouviu.'
        ] },
        cert: { title: 'Ver o que virou Ouro', slides: [
          'Filtre as placas: todas, músicas ou álbuns.',
          'Cada placa diz para o que é e o dia em que foi alcançada.',
          'Passe o mouse para pausar a faixa, ou arraste para navegar.'
        ] },
        find: { title: 'Achar uma música numa parada longa', slides: [
          'Digite na busca acima da parada.',
          'Só ficam as linhas que combinam, com a posição real.'
        ] }
      },
      options: {
        size: { title: '⋮ → Tamanho', items: {
          month: ['Tamanhos da Mensal', 'Top 25, 30, 50 ou 100.'],
          year: ['Tamanhos da Anual', 'Top 50, 100, 200 ou todas as músicas.']
        } },
        peaks: { title: 'Tags de recorde nos números', items: {
          alltime: ['{{t:stat_alltime_peak}}', 'O maior de sempre, ainda não superado.'],
          attime: ['{{t:stat_peak_at_time}}', 'Recorde quando aconteceu, superado depois.']
        } },
        newchips: { title: '{{t:atc_tab_new}}', items: {
          all: ['{{t:ne_filter_all}}', 'Todas as músicas novas.'],
          made: ['{{t:ne_filter_chart}}', 'As novas que entraram na parada.'],
          artists: ['{{t:ne_filter_new_artists}}', 'Músicas de artistas novos para você.']
        } },
        certf: { title: '{{t:creel_title}}', items: {
          filter: ['{{t:certd_all}} / {{t:chart_type_songs}} / {{t:chart_type_albums}}', 'Quais placas mostrar.']
        } }
      },
      challenges: {
        'per.month': ['Abra a parada Mensal', '{{t:nav_monthly}}, ao lado de {{t:nav_weekly}}.'],
        'per.year': ['Abra a parada Anual', '{{t:nav_yearly}}, ao lado de {{t:nav_monthly}}.'],
        'per.day': ['Abra um dia a partir de um mês', 'Clique num dia na faixa de plays por dia.'],
        'per.new': ['Filtre as músicas novas', '{{t:ne_filter_chart}}, abaixo da parada.'],
        'per.cert': ['Filtre as placas certificadas', 'Músicas ou Álbuns.'],
        'per.search': ['Busque numa parada Anual', 'A busca acima da parada.']
      },
      quiz: {
        q1: ['Um número diz {{t:stat_alltime_peak}}. O que isso quer dizer?',
          ['Nenhum mês jamais passou dele', 'É o melhor do ano até agora', 'Está acima do seu mês normal'],
          '{{t:stat_alltime_peak}} é o maior de sempre. {{t:stat_peak_at_time}} foi recorde um dia e já foi superado.'],
        q2: ['Uma música foi #1 numa parada Semanal mas não é #1 do mês. Por quê?',
          ['O mês conta todas as semanas, e plays constantes vencem uma semana forte', 'A Mensal deixa de fora as músicas novas', 'A Mensal só conta fins de semana'],
          'Cada parada conta seu próprio trecho de tempo. Uma semana forte pode perder para uma música que você ouviu o mês todo.'],
        q3: ['Uma música nova mostra “3 de 5 semanas”. O que quer dizer?',
          ['Tocou em 3 das 5 semanas do mês', 'Entrou 3 vezes na parada', 'O pico foi #3'],
          'As marcas mostram em quais semanas do mês você ouviu.']
      },
      tips: [
        'Clique em qualquer dia da faixa de plays por dia de um mês para abrir aquele dia.',
        'Abaixo de uma parada mensal, {{t:ne_filter_chart}} mostra só as músicas novas que entraram.',
        'As paradas anuais têm busca: digite um nome para achar no seu Top 100.'
      ]
    },

    alltime: {
      title: 'Histórico e viagem no tempo',
      promise: 'Suas músicas mais ouvidas de sempre, do que sua parada é feita e como ela era em qualquer dia do passado.',
      scenes: {
        top: { title: 'Topo da página', spots: {
          alltime: ['{{t:nav_alltime}}', 'Todas as suas plays, contadas uma vez. A tecla A leva direto.'],
          label: ['Até quando', 'Clique para escolher uma data e ver a parada como estava naquele dia.'],
          prev: ['Um mês atrás', 'Mostra a parada como era um mês antes. Aperte de novo para continuar voltando.'],
          banner: ['Seu #1 de sempre', 'O artista que você mais ouviu, desde sempre.'],
          tiles: ['Quatro números', 'Todas as suas plays, músicas, artistas e álbuns.'],
          total: ['Dias e plays por dia', 'Quantos dias você ouviu música, e suas plays por dia em média.'],
          years: ['Plays por ano', 'Cada ano e suas plays. Clique num para abrir aquele ano.'],
          best: ['Melhor ano', 'O quadrinho dourado é o seu maior ano.'],
          share: ['Compartilhar', 'Salva estes números como imagem.']
        } },
        chart: { title: 'A parada de sempre', spots: {
          tip: ['Uma dica', 'Dê um tamanho à parada e veja do que ela é feita.'],
          size: ['{{t:ati_hint_btn}}', 'Põe a parada em Top 100 e abre as estatísticas.'],
          hide: ['Esconder a dica', 'Ela não volta.'],
          title: ['A parada inteira', 'O Histórico começa com todas as músicas que você ouviu. ⋮ → Tamanho deixa em 50, 100 ou 200.'],
          search: ['Buscar', 'Ache qualquer música ou artista na parada.'],
          heads: ['Colunas', 'Aqui não há movimento: o Histórico é uma parada só, então não há com o que comparar.'],
          menu: ['Opções da parada (⋮)', 'Mostrar, Tamanho e Ações.']
        } },
        ati: { title: 'Dentro do seu Top 100', spots: {
          head: ['Dentro do seu Top N', 'Do que sua parada é feita. Segue o tamanho que você escolher.'],
          toggle: ['{{t:ati_more}} / {{t:ati_less}}', 'Abre ou recolhe todas as estatísticas.'],
          hero: ['Um fato', 'Algo que vale saber sobre sua parada.'],
          fact: ['{{t:ati_another}}', 'Mostra o próximo fato.'],
          tiles: ['Quatro números', 'Quantos artistas, quanto seus 3 primeiros ocupam, a parte de todas as suas plays e quantas são novas desde o ano passado.'],
          tile: ['Um número', 'Clique para ver o que há por trás.'],
          tabs: ['Cinco visões', '{{t:ati_tab_artists}}, {{t:ati_tab_eras}}, {{t:ati_tab_plays}}, {{t:ati_tab_badges}} e {{t:ati_tab_new}}.'],
          panel: ['A visão', 'Aqui: quem tem mais músicas na parada e os álbuns com mais músicas. Escolha um nome para ver as músicas.']
        } },
        pages: { title: 'O fim de uma parada longa', spots: {
          pages: ['Páginas', 'Uma parada longa vem de 100 em 100.'],
          label: ['Onde você está', 'Quais entradas aparecem, de quantas.'],
          input: ['Ir para uma página', 'Digite o número da página e aperte Enter.'],
          next: ['Próxima página', 'As próximas 100.'],
          last: ['Última página', 'Direto para o fim.'],
          export: ['Exportar', 'A parada como TXT, CSV ou PDF para imprimir.']
        } },
        travel: { title: 'Viagem no tempo', spots: {
          label: ['Até aquele dia', 'A parada agora conta todas as plays até esta data, e nada depois.'],
          prev: ['Mais para trás', 'Mais um mês para trás.'],
          next: ['Para frente', 'Um mês para frente, até voltar a hoje.'],
          banner: ['Seu #1 naquela época', 'Quem liderava sua parada de sempre naquele dia.'],
          tiles: ['Os números naquela época', 'Seus totais como eram naquele dia.']
        } }
      },
      howto: {
        size: { title: 'Ver do que sua parada é feita', slides: [
          'No Histórico, uma dica oferece olhar dentro da sua parada.',
          'Aperte {{t:ati_hint_btn}}.',
          'As estatísticas ficam acima da parada e seguem o tamanho que você escolher.'
        ] },
        facts: { title: 'Explorar as estatísticas', slides: [
          '{{t:ati_another}} mostra o próximo fato sobre sua parada.',
          'Clique num número para ver o que há por trás.',
          'Cinco visões: {{t:ati_tab_artists}}, {{t:ati_tab_eras}}, {{t:ati_tab_plays}}, {{t:ati_tab_badges}} e {{t:ati_tab_new}}.',
          '{{t:ati_less}} recolhe tudo.'
        ] },
        travel: { title: 'Viajar no tempo', slides: [
          'No Histórico, aperte ‹.',
          'A parada agora conta todas as plays até um mês atrás.',
          'Todos os números voltam também.',
          'Aperte › para voltar para frente, ou clique na data para escolher qualquer dia.'
        ] },
        find: { title: 'Achar uma música', slides: [
          'Digite na busca acima da parada.',
          'Ou pule para uma página lá embaixo.'
        ] },
        export: { title: 'Levar sua parada', slides: [
          'Lá embaixo: TXT, CSV ou um PDF para imprimir da parada inteira.'
        ] }
      },
      options: {
        size: { title: '⋮ → Tamanho', items: {
          sizes: ['Tamanhos do Histórico', 'Top 50, 100, 200 ou todas as músicas (o que você tem no começo).']
        } },
        atitabs: { title: 'Dentro do seu Top N', items: {
          artists: ['{{t:ati_tab_artists}}', 'Quem tem mais músicas, os álbuns com mais músicas, quem manda no top 10.'],
          eras: ['{{t:ati_tab_eras}}', 'De que anos e décadas são as músicas.'],
          plays: ['{{t:ati_tab_plays}}', 'Como as plays se espalham pela parada, e a rapidez com que as músicas entraram.'],
          badges: ['{{t:ati_tab_badges}}', 'As certificações na parada e as próximas placas.'],
          newyear: ['{{t:ati_tab_new}}', 'O que entrou na parada no último ano.']
        } },
        export: { title: 'Exportar', items: {
          txt: ['TXT', 'Uma lista simples.'],
          csv: ['CSV', 'Para uma planilha.'],
          pdf: ['PDF', 'Pronto para imprimir.']
        } }
      },
      challenges: {
        'at.size': ['Olhe dentro do seu Top 100', '{{t:ati_hint_btn}}, ou ⋮ → Tamanho.'],
        'at.fact': ['Veja outro fato', '{{t:ati_another}}.'],
        'at.stats': ['Abra todas as estatísticas', '{{t:ati_more}}.'],
        'at.travel': ['Volte um mês no tempo', 'Aperte ‹ no Histórico.'],
        'at.search': ['Busque na sua parada de sempre', 'A busca acima da parada.'],
        'at.export': ['Exporte a parada', 'TXT, CSV ou PDF lá embaixo.']
      },
      quiz: {
        q1: ['O que ‹ faz no Histórico?',
          ['Mostra a parada como estava um mês antes', 'Vai para a parada do ano passado', 'Nada'],
          'O Histórico conta todas as plays até a data mostrada. ‹ leva essa data um mês para trás.'],
        q2: ['Por que não há setas de movimento no Histórico?',
          ['É uma parada só com todas as plays, então não há uma anterior para comparar', 'Estão desligadas', 'Só aparecem no celular'],
          'O movimento compara um período com o anterior. O Histórico não tem “anterior”.'],
        q3: ['Onde você vê quem tem mais músicas no seu Top 100?',
          ['Dentro do seu Top 100 → {{t:ati_tab_artists}}', 'Configurações', 'O Fórum'],
          'Ponha o Histórico em Top 100 e as estatísticas acima da parada mostram isso.']
      },
      tips: [
        'No Histórico, ‹ mostra sua parada como estava um mês atrás. Continue voltando para ver ela crescer.',
        'Dentro do seu Top 100 tem doze fatos. Aperte {{t:ati_another}} para ver todos.',
        'O Histórico tem busca: ache qualquer música que você já ouviu e sua posição de sempre.'
      ]
    },

    around: {
      title: 'Em volta da parada, e compartilhando',
      promise: 'O que ficou quase lá, o que saiu, o que é novo e todas as formas de levar uma parada para fora do app.',
      scenes: {
        bu: { title: '{{t:atc_tab_bu}}', spots: {
          bar: ['{{t:atc_title}}', 'Um bloco abaixo da parada com três abas. Aparece na Diária e na Semanal (a Mensal e a Anual mostram só as novas entradas).'],
          tbu: ['{{t:atc_tab_bu}}', 'As músicas logo abaixo do corte: as posições seguintes ao tamanho da sua parada.'],
          toff: ['{{t:sec_off_chart}}', 'O que estava da última vez e não está mais.'],
          tnew: ['{{t:atc_tab_new}}', 'Tudo o que é novo desta vez, numa lista.'],
          fold: ['Recolher', 'Esconde o bloco e mantém o título.'],
          sub: ['Como é ordenado', 'Por plays, como a própria parada. Esta linha e a seguinte aparecem com ⋮ → {{t:kebab_tab_show}} → {{t:btn_display_desc}}.'],
          meter: ['Distância', 'Quantas plays tem a última posição da parada, então a distância é quantas faltavam para cada uma.'],
          info: ['{{t:bu_legend_btn}}', 'Abre a explicação de cada tag. Aparece quando ⋮ → {{t:kebab_tab_show}} → {{t:btn_display_bu_legend}} está ligado.'],
          rank: ['A posição', 'Onde ela estaria se a parada fosse mais longa.'],
          badge: ['Tags', 'Uma ou duas palavras sobre a história dela, como {{t:bu_badge_resurgence}} ou {{t:bu_badge_debut}}.'],
          weeks: ['Semanas aqui', 'Quantas semanas ela passou nos Aspirantes no total.'],
          away: ['Plays e distância', 'As plays dela, e quantas faltavam para entrar na parada.'],
          row: ['Uma linha', 'Clique para abrir a trajetória e os botões, como na parada.']
        } },
        legend: { title: '{{t:bu_legend_btn}}', spots: {
          fresh: ['{{t:bu_badge_debut}}', '{{t:bu_badge_debut_title}}'],
          trending: ['{{t:bu_badge_trending}}', '{{t:bu_badge_trending_title}}'],
          persistent: ['{{t:bu_badge_persistent}}', '{{t:bu_badge_persistent_desc}}'],
          fading: ['{{t:bu_badge_fading}}', '{{t:bu_badge_fading_title}}'],
          resurgence: ['{{t:bu_badge_resurgence}}', '{{t:bu_badge_resurgence_desc}}'],
          resurgent: ['{{t:bu_badge_resurgent}}', '{{t:bu_badge_resurgent_desc}}'],
          clinging: ['{{t:bu_badge_clinging}}', '{{t:bu_badge_clinging_title}}'],
          fallen: ['{{t:bu_badge_fallen}}', '{{t:bu_badge_fallen_desc}}'],
          surging: ['{{t:bu_badge_surging}}', '{{t:bu_badge_surging_desc}}'],
          freefall: ['{{t:bu_badge_freefall}}', '{{t:bu_badge_freefall_desc}}'],
          yoyo: ['{{t:bu_badge_yoyo}}', '{{t:bu_badge_yoyo_desc}}'],
          weeks: ['N semanas', '{{t:bu_badge_weeks_desc}}'],
          streak: ['Sequência de N semanas', '{{t:bu_badge_streak_desc}}']
        } },
        off: { title: '{{t:sec_off_chart}}', spots: {
          toff: ['{{t:sec_off_chart}}', 'Cada entrada que estava na parada da última vez e saiu.'],
          was: ['Estava', 'Onde estava na parada anterior.'],
          exit: ['Como saiu', 'Caiu do top 3, ficou logo abaixo, uma sequência longa acabou, ou simplesmente saiu.'],
          peak: ['O pico', 'O mais alto que chegou.'],
          where: ['Onde está agora', 'Se agora está nos Aspirantes (e quão perto está de voltar), ou quando você ouviu pela última vez.'],
          stats: ['Antes e depois', 'As plays da última vez e desta, e as semanas na parada.'],
          streak: ['A sequência', 'Quantas semanas seguidas ficou antes de sair.'],
          row: ['Uma linha', 'Clique para abrir a trajetória.']
        } },
        new: { title: '{{t:atc_tab_new}}', spots: {
          tnew: ['{{t:atc_tab_new}}', 'Todas as músicas novas desta vez, tendo entrado na parada ou não.'],
          chips: ['Filtros', '{{t:ne_filter_all}}, {{t:ne_filter_chart}} ou {{t:ne_filter_new_artists}}.'],
          debut: ['Estreia', 'A posição em que entrou na parada.'],
          caps: ['Quando você ouviu', 'Uma marca por dia da semana (por semana na Mensal). Quanto mais forte, mais plays.'],
          row: ['Uma linha', 'Clique para abrir a janela dela.']
        } },
        share: { title: '{{t:ig_share_title}}', spots: {
          preview: ['Prévia', 'Exatamente a imagem que você vai ter. Muda conforme você escolhe.'],
          tpl: ['{{t:sh_design}}', 'Cinco estilos: Editorial, Minimal, Spotlight, Grid e Poster.'],
          swatch: ['{{t:sh_palette}}', 'Cores: o tema do app, uma paleta fixa, ou Cover, que pega as cores da capa da sua #1.'],
          format: ['{{t:ig_format}}', '{{t:sh_fmt_post}} para o feed, {{t:sh_fmt_portrait}}, ou {{t:sh_fmt_story}} para stories.'],
          src: ['De onde vêm as capas', 'Deezer, iTunes, Last.fm ou YouTube.'],
          pick: ['Escolher uma imagem', 'Clique numa entrada para escolher outra imagem.'],
          toggles: ['{{t:ig_show_hide}}', 'Movimento, pico, semanas na parada, plays, artista, a data e o rodapé. Desmarque o que não quiser.'],
          entries: ['{{t:sh_entries}}', 'Quantas entradas a imagem tem. {{t:sh_entries_hint}}.'],
          text: ['{{t:sh_text_size}}', 'Texto maior ou menor.'],
          quality: ['{{t:sh_quality}}', '{{t:sh_quality_std}} ou {{t:sh_quality_high}}, com o tamanho em pixels.'],
          copy: ['{{t:sh_copy}}', 'Copia a imagem, pronta para colar numa mensagem ou num post.'],
          download: ['{{t:btn_download_image}}', 'Salva como PNG.']
        } },
        pdf: { title: 'PDF para imprimir', spots: {
          scope: ['Esta parada', 'Só a parada em que você está.'],
          all: ['{{t:pdf_all_charts}}', 'Músicas, artistas e álbuns num PDF só.'],
          cover: ['{{t:pdf_opt_art}}', 'Capas ao lado de cada entrada, ou uma lista simples.'],
          bu: ['{{t:pdf_opt_bu}}', 'Adiciona os Aspirantes no fim.'],
          create: ['{{t:pdf_create}}', 'Abre a janela de impressão. Escolha “Salvar como PDF” como impressora para ter o arquivo.']
        } },
        export: { title: 'Exportar playlist', spots: {
          names: ['{{t:export_step_name}}', 'Nomes prontos para a playlist. Clique num para copiar.'],
          order: ['{{t:export_order_first}} / {{t:export_order_last}}', 'Em que ordem a lista vai.'],
          album: ['{{t:export_include_album}}', 'Adiciona o álbum de cada música.'],
          list: ['As músicas', 'O que vai ser copiado, em ordem.'],
          copy: ['{{t:export_copy_list}}', 'Copia a lista como “Artista - Título”, uma música por linha.'],
          txt: ['.txt', 'Baixa como arquivo de texto.'],
          csv: ['.csv', 'Baixa para uma planilha.'],
          services: ['{{t:export_step_import}}', 'O Soundiiz transforma a lista numa playlist de verdade no Spotify, Apple Music, YouTube Music, Deezer ou Tidal.'],
          open: ['{{t:export_open_soundiiz}}', 'Abre o Soundiiz numa nova aba. Os passos acima dizem onde colar.']
        } }
      },
      howto: {
        bu: { title: 'Ver o que ficou quase lá', slides: [
          'Abaixo da parada, abra {{t:atc_tab_bu}}.',
          'Cada música mostra quantas plays faltavam.',
          'Ligue ⋮ → {{t:kebab_tab_show}} → {{t:btn_display_bu_legend}} e aperte {{t:bu_legend_btn}} para ver a explicação.',
          'Cada tag conta a história de uma música, como {{t:bu_badge_debut}}: a primeira vez dela aqui.'
        ] },
        off: { title: 'Ver o que saiu', slides: [
          'Abra {{t:sec_off_chart}}.',
          'Cada uma diz como saiu.',
          'E se está perto de voltar.'
        ] },
        hide: { title: 'Escolher quais listas aparecem', slides: [
          'Em ⋮ → Mostrar → Seções, ligue ou desligue Aspirantes, Fora da Parada e Novas Entradas.',
          'Ou recolha o bloco com a seta, para ficar só o título.'
        ] },
        share: { title: 'Compartilhar sua parada como imagem', slides: [
          'Em ⋮ → Ações, escolha Compartilhar como imagem.',
          'Escolha um design.',
          'Escolha as cores.',
          'Escolha o formato: post, retrato ou story.',
          'Por exemplo Poster, como story.',
          'Desmarque o que não quiser na imagem.',
          'Depois copie ou baixe.'
        ] },
        pdf: { title: 'Imprimir a parada', slides: [
          'Em ⋮ → Ações, escolha PDF para imprimir.',
          'Só esta parada, ou as três.',
          'Aperte {{t:pdf_create}} e escolha “Salvar como PDF” como impressora.'
        ] },
        export: { title: 'Criar uma playlist no Spotify (ou onde quiser)', slides: [
          'Em ⋮ → Ações, escolha Exportar playlist.',
          'Clique num nome para copiar.',
          'Copie a lista de músicas.',
          'O Soundiiz transforma ela numa playlist no serviço que você usa.',
          'Abra o Soundiiz e cole onde os passos dizem.'
        ] },
        play: { title: 'Ouvir a parada inteira', slides: [
          'Em ⋮ → Ações, {{t:btn_play_all}} toca a parada em ordem.',
          '{{t:btn_shuffle_all}} toca em ordem aleatória.'
        ] }
      },
      options: {
        tabs: { title: '{{t:atc_title}}', items: {
          bu: ['{{t:atc_tab_bu}}', 'Logo abaixo do corte. Diária e Semanal.'],
          off: ['{{t:sec_off_chart}}', 'Saíram desde a última vez. Diária e Semanal.'],
          new: ['{{t:atc_tab_new}}', 'Tudo o que é novo. Todos os períodos menos o Histórico.']
        } },
        tags: { title: '{{t:bu_legend_btn}}', items: {
          fresh: ['{{t:bu_badge_debut}}', '{{t:bu_badge_debut_title}}'],
          trending: ['{{t:bu_badge_trending}}', '{{t:bu_badge_trending_title}}'],
          persistent: ['{{t:bu_badge_persistent}}', '{{t:bu_badge_persistent_desc}}'],
          fading: ['{{t:bu_badge_fading}}', '{{t:bu_badge_fading_title}}'],
          resurgence: ['{{t:bu_badge_resurgence}}', '{{t:bu_badge_resurgence_desc}}'],
          resurgent: ['{{t:bu_badge_resurgent}}', '{{t:bu_badge_resurgent_desc}}'],
          clinging: ['{{t:bu_badge_clinging}}', '{{t:bu_badge_clinging_title}}'],
          fallen: ['{{t:bu_badge_fallen}}', '{{t:bu_badge_fallen_desc}}'],
          surging: ['{{t:bu_badge_surging}}', '{{t:bu_badge_surging_desc}}'],
          freefall: ['{{t:bu_badge_freefall}}', '{{t:bu_badge_freefall_desc}}'],
          yoyo: ['{{t:bu_badge_yoyo}}', '{{t:bu_badge_yoyo_desc}}'],
          weeks: ['N semanas', '{{t:bu_badge_weeks_desc}}'],
          streak: ['Sequência de N semanas', '{{t:bu_badge_streak_desc}}']
        } },
        design: { title: '{{t:ig_share_title}}', items: {
          tpl: ['{{t:sh_design}}', 'Editorial, Minimal, Spotlight, Grid ou Poster.'],
          pal: ['{{t:sh_palette}}', 'O tema do app, seis paletas fixas, ou Cover.'],
          fmt: ['{{t:ig_format}}', '{{t:sh_fmt_post}}, {{t:sh_fmt_portrait}} ou {{t:sh_fmt_story}}.'],
          art: ['{{t:ig_album_art}}', 'Com ou sem capas, e de onde elas vêm.'],
          pick: ['Imagens', 'Escolha outra imagem para qualquer entrada.'],
          show: ['{{t:ig_show_hide}}', 'Movimento, pico, semanas, plays, artista, data e rodapé.'],
          entries: ['{{t:sh_entries}}', '{{t:sh_entries_hint}}.'],
          text: ['{{t:sh_text_size}}', 'De 80% a 130%.'],
          quality: ['{{t:sh_quality}}', '{{t:sh_quality_std}} ou {{t:sh_quality_high}}.']
        } },
        pdf: { title: 'PDF para imprimir', items: {
          scope: ['Esta parada / {{t:pdf_all_charts}}', 'Uma parada ou as três.'],
          cover: ['{{t:pdf_opt_art}}', 'Capas ao lado de cada entrada.'],
          bu: ['{{t:pdf_opt_bu}}', 'Adiciona os Aspirantes no fim.']
        } },
        export: { title: 'Exportar playlist', items: {
          names: ['{{t:export_step_name}}', 'Nomes de playlist prontos.'],
          order: ['{{t:export_order_first}} / {{t:export_order_last}}', 'Em que ordem.'],
          album: ['{{t:export_include_album}}', 'Adiciona o álbum em cada linha.'],
          copy: ['{{t:export_copy_list}}', 'Artista - Título, uma por linha.'],
          files: ['.txt / .csv', 'Baixe a lista como arquivo.'],
          soundiiz: ['{{t:export_open_soundiiz}}', 'Monte a playlist em outro serviço.']
        } }
      },
      challenges: {
        'around.tab': ['Abra outra aba abaixo da parada', '{{t:sec_off_chart}} ou {{t:atc_tab_new}}.'],
        'around.legend': ['Abra {{t:bu_legend_btn}}', 'Antes ligue ⋮ → {{t:kebab_tab_show}} → {{t:btn_display_bu_legend}}.'],
        'around.share': ['Abra Compartilhar como imagem', '⋮ → Ações.'],
        'around.design': ['Teste outro design para a imagem', 'Na janela de compartilhar.'],
        'around.pdf': ['Abra PDF para imprimir', '⋮ → Ações.'],
        'around.export': ['Abra Exportar playlist', '⋮ → Ações.'],
        'around.copy': ['Copie um nome de playlist ou a lista', 'Na janela de exportar.'],
        'around.play': ['Ouça uma parada inteira', '⋮ → Ações → {{t:btn_play_all}}.']
      },
      quiz: {
        q1: ['Uma música nos Aspirantes está a 1 play de distância. O que quer dizer?',
          ['Com mais uma play ela teria entrado na parada', 'Você ouviu ela uma vez', 'Ela é a #1 dos Aspirantes'],
          'A distância é quantas plays faltavam para chegar à última posição da parada.'],
        q2: ['Onde você acha as músicas que estavam na parada da semana passada mas não estão nesta?',
          ['{{t:sec_off_chart}}', '{{t:atc_tab_new}}', 'Histórico'],
          '{{t:sec_off_chart}} reúne cada saída, como saiu e se está perto de voltar.'],
        q3: ['Você quer que a imagem da sua parada ocupe a tela do celular num story. O que você muda?',
          ['{{t:ig_format}} → {{t:sh_fmt_story}}', '{{t:sh_palette}}', '{{t:sh_text_size}}'],
          'O formato define a forma: 1:1 para post, 4:5 retrato, 9:16 para stories.']
      },
      tips: [
        'Nos Aspirantes, {{t:bu_legend_btn}} explica cada tag, de {{t:bu_badge_debut}} a {{t:bu_badge_fallen}}.',
        'A janela de compartilhar tem cinco designs. Poster como story 9:16 fica ótimo no celular.',
        'Exportar playlist mais o Soundiiz transformam qualquer parada numa playlist de verdade no Spotify, Apple Music e mais.'
      ]
    },
    windows: {
      title: 'Janelas de música, artista e álbum',
      promise: 'Tudo sobre uma música, um artista ou um álbum, como achar qualquer um num segundo, e suas sequências.',
      scenes: {
        song: { title: 'A janela de uma música', spots: {
          art: ['Capa', 'A capa dela. Passe o mouse para ver o ✎ e escolher outra imagem (no celular, segure o dedo).'],
          title: ['A música', 'O nome dela.'],
          sub: ['Artista e álbum', 'Clique em qualquer um para abrir a janela dele.'],
          sample: ['{{t:ea_s_sample}}', 'Toca 30 segundos.'],
          playlist: ['{{t:dp_playlist}}', 'Adiciona a uma das suas playlists.'],
          rate: ['{{t:dp_rate}}', 'Dê uma nota de 0 a 10.'],
          more: ['{{t:ea_more}}', 'Todo o resto: o vídeo, o álbum, o artista, a trajetória, trocar a imagem, buscar no YouTube ou Spotify.'],
          links: ['Spotify, YouTube, Last.fm', 'Procura em cada um deles.'],
          share: ['{{t:st_am_share}}', 'Um cartão com imagem desta música para compartilhar.'],
          tabs: ['Abas', '{{t:dp_tab_overview}}, {{t:dp_tab_charts}} e {{t:dp_tab_listening}}.'],
          close: ['Fechar', 'Esc faz o mesmo.'],
          hero: ['Plays totais', 'Todas as plays, a parte dela nas plays do artista, a certificação e a posição de sempre.'],
          span: ['Primeira e última play', 'Quando você ouviu pela primeira e pela última vez, e em quantos dias nesse meio.'],
          trio: ['Três números', 'Dias ouvida, plays por dia nesses dias e plays até a próxima certificação.'],
          favs: ['Onde ela mora', 'O álbum e o artista dela, e a posição em cada um. Clique para abrir.'],
          habits: ['{{t:ao_habits}}', 'A maior sequência de dias, o maior dia, a maior sequência de plays seguidas, a maior pausa e as voltas.'],
          rating: ['Minha nota', 'Sua nota, e um link para avaliar o álbum inteiro.'],
          trophies: ['Conquistas nas paradas', 'Cada selo que ela ganhou: semanas em #1, sequências no top 10, a estreia, a certificação. Toque num para ver o que o rendeu.']
        } },
        songcharts: { title: '{{t:dp_tab_charts}}', spots: {
          rktop: ['Picos', 'A melhor posição nas paradas Diária, Semanal, Mensal e Anual.'],
          rkhero: ['O pico', 'A melhor posição na parada semanal e quando chegou lá.'],
          plot: ['Posição ao longo do tempo', 'A posição semana a semana. Passe pela linha (ou toque nela) para ver cada semana.'],
          detail: ['A semana que você aponta', 'A posição, o movimento e as plays daquela semana.'],
          moments: ['Momentos', 'A estreia, a maior sequência em #1 e outros momentos.'],
          fam: ['Contra o álbum e o artista', 'Como ela foi ao lado das outras músicas do álbum e do artista.'],
          hof: ['Recordes do Hall da Fama', 'Cada recorde que ela tem em Recordes.'],
          run: ['A trajetória', 'A mesma que abaixo de uma linha da parada.']
        } },
        songlisten: { title: '{{t:dp_tab_listening}}', spots: {
          lshero: ['Em rotação', 'Se você ainda ouve, há quanto tempo, e o maior mês dela.'],
          spark: ['Plays por mês', 'Cada mês em que você ouviu. A coroa marca o melhor mês.'],
          found: ['O dia em que você achou', 'O que você ouvia perto da primeira vez que ouviu.'],
          along: ['Ouvida junto com', 'Músicas que você tocou a até 30 minutos dela, as mais frequentes.'],
          clock: ['Quando você ouve', 'A hora do dia em que você mais toca.'],
          seasons: ['Estações', 'Em que estações você ouve.'],
          miles: ['Marcas', 'Quando chegou à primeira play, à 100, à 200…'],
          next: ['A seguir', 'A próxima marca, quanto falta e mais ou menos quando você chega.'],
          heat: ['Cada dia em que você ouviu', 'Um calendário de cada dia em que tocou.'],
          more: ['Mais', 'Recordes de sequência e todo o histórico de plays.']
        } },
        artist: { title: 'A janela de um artista', spots: {
          tabs: ['Seis abas', '{{t:dp_tab_overview}}, {{t:dp_tab_music}}, {{t:dp_tab_charts}}, {{t:dp_tab_listening}}, {{t:dp_tab_rating}} e {{t:dp_tab_awards}}.'],
          hero: ['Plays totais', 'Todas as plays dele, a parte nas suas e a posição entre seus artistas.'],
          favs: ['Favoritos', 'A música, o álbum e mais que você mais ouve dele.'],
          habits: ['{{t:ao_habits}}', 'Dias ouvido, maior sequência, maior dia e mais.'],
          slam: ['Grand Slam', 'Aparece quando ele foi #1 nas paradas Semanal, Mensal e Anual.'],
          trophies: ['Conquistas nas paradas', 'Cada selo que ele ganhou.'],
          rating: ['Minhas notas', 'Sua nota média para o que você avaliou dele.']
        } },
        music: { title: '{{t:dp_tab_music}}', spots: {
          top: ['Músicas e álbuns', 'Alterne entre as músicas e os álbuns dele.'],
          intro: ['O que aparece', 'Tudo dele que entrou nas suas paradas.'],
          charts: ['Qual parada', 'De sempre, ou só o que entrou na Anual, Mensal, Semanal ou Diária.'],
          sum: ['Totais', 'Quantas, quantas chegaram ao #1 e ao top 10, e as plays.'],
          tools: ['Ordenar', '{{t:am_sort_rank}}, {{t:am_sort_plays}}, {{t:am_sort_recent}}, {{t:am_sort_az}}.'],
          list: ['A lista', 'Cada uma com posição, certificação, primeira e última play. Abra uma para ver os detalhes.']
        } },
        awards: { title: '{{t:dp_tab_awards}}', spots: {
          sw: ['Dois lados', 'Seus próprios prêmios (My Grammies) ou premiações da vida real.'],
          real: ['Vida real', 'As indicações e vitórias dele em premiações reais, e como seus votos se comparam.']
        } },
        album: { title: 'A janela de um álbum', spots: {
          hero: ['Plays totais', 'Todas as plays, a parte nas plays do artista, a certificação e a posição.'],
          favs: ['As músicas', 'As músicas mais ouvidas dele.'],
          habits: ['{{t:ao_habits}}', 'Os mesmos hábitos de uma música, para o álbum inteiro.'],
          rating: ['Minha avaliação', 'Dê nota a cada faixa e tenha a nota geral do álbum.'],
          trophies: ['Conquistas nas paradas', 'Cada selo que o álbum ganhou.'],
          plaques: ['Placas de certificação', 'As placas de Ouro, Platina ou Diamante.']
        } },
        menus: { title: 'O menu ⋮', spots: {
          more: ['⋮ numa linha', 'Cada linha da parada tem um. Clique com o botão direito numa linha para o mesmo menu.'],
          menu: ['O menu', 'Um trecho, o vídeo, adicionar a uma playlist, detalhes, o álbum e o artista, a trajetória, trocar a imagem, buscar no YouTube ou Spotify.'],
          change: ['{{t:img_picker_change}}', 'Abre o seletor de capa desta entrada.']
        } },
        cover: { title: '{{t:img_picker_change}}', spots: {
          now: ['A imagem atual', 'A capa que ela tem agora.'],
          title: ['O que você está mudando', 'A música, o álbum ou o artista desta imagem.'],
          deezer: ['Deezer', 'Imagens achadas no Deezer.'],
          current: ['A que está em uso', 'A imagem destacada é a que aparece agora.'],
          itunes: ['iTunes', 'Imagens achadas no iTunes, muitas vezes várias versões e capas de singles.'],
          tile: ['Escolha uma', 'Clique em qualquer imagem para usar. O seletor fecha e a nova capa aparece na hora.'],
          lastfm: ['Last.fm', 'A imagem que o Last.fm tem.'],
          youtube: ['YouTube', 'Um quadro do vídeo.'],
          url: ['{{t:imgpk_url_label}}', 'Cole o link de qualquer imagem da internet…'],
          set: ['{{t:imgpk_apply}}', '…e aperte aqui para usar.'],
          none: ['{{t:imgpk_none}}', 'Não mostra imagem, só um quadro liso.'],
          auto: ['{{t:imgpk_auto}}', 'Volta para a imagem que o app escolhe sozinho.'],
          close: ['Fechar', 'Deixa a capa como estava.']
        } },
        search: { title: 'Busca', spots: {
          field: ['Digite um nome', 'Qualquer parte do nome de um artista, música ou álbum. Aperte / ou Ctrl+K em qualquer lugar para abrir.'],
          esc: ['Fechar', 'Esc fecha.'],
          group: ['Agrupado', 'Primeiro artistas, depois músicas, depois álbuns.'],
          top: ['Um resultado', 'Escolha um para abrir a janela. ↑ ↓ e Enter também funcionam.'],
          n: ['Plays', 'Quantas vezes você ouviu.'],
          songs: ['Músicas', 'Músicas que combinam com o que você digitou, com os artistas.'],
          foot: ['Teclas', '↑ ↓ para mover, Enter para abrir, Esc para fechar.']
        } },
        hist: { title: 'Histórico de busca', spots: {
          chips: ['Buscas recentes', 'O que você digitou há pouco. Clique numa para buscar de novo.'],
          chip: ['Uma busca', 'Repete a busca.'],
          item: ['Abertos recentemente', 'O que você abriu pela busca.'],
          rm: ['Remover', 'Tira um da lista.'],
          clear: ['Limpar histórico', 'Esvazia as duas listas.']
        } },
        streak: { title: '{{t:streak_modal_title}}', spots: {
          today: ['{{t:sk_tab_today}}', 'As sequências que você mantém ouvindo hoje, e o que perdeu ontem.'],
          fire: ['{{t:sk_tab_fire}}', 'Todas as sequências rolando agora: artistas, álbuns e músicas que você ouviu dias seguidos.'],
          recs: ['{{t:sk_tab_records}}', 'Suas maiores sequências de sempre, seus selos e as sequências que acabaram.'],
          cal: ['{{t:sk_tab_calendar}}', 'Um calendário das suas sequências.'],
          fame: ['Hall da Fama', 'Suas 5 maiores sequências de artistas, álbuns e músicas.'],
          badges: ['Selos', 'Ganhos com sequências: uma bem longa, muitas ao mesmo tempo, muitas diferentes. Toque num selo ganho para virá-lo: a data e a música que o rendeu.']
        } },
        streakcal: { title: '{{t:sk_tab_calendar}}', spots: {
          cal: ['{{t:sk_tab_calendar}}', 'Suas sequências, dia a dia.'],
          filters: ['Filtros', 'Tudo, artistas, músicas ou álbuns, e qual ano.'],
          wrap: ['O calendário', 'Cada dia colorido pelo quanto estava em sequência. Escolha um dia para ver o quê.']
        } }
      },
      howto: {
        open: { title: 'Abrir tudo sobre uma música', slides: [
          'Clique no título de uma música em qualquer lugar: uma parada, um recorde, uma busca.',
          'A janela dela tem três abas.',
          'Pule para o álbum ou o artista daqui.',
          'Feche, ou aperte Esc.'
        ] },
        find: { title: 'Achar qualquer coisa num segundo', slides: [
          'Aperte / ou Ctrl+K em qualquer página e digite.',
          'Escolha um resultado para abrir a janela.',
          'Ou use ↑ ↓ e Enter.',
          'Da próxima vez, o que você abriu está esperando aqui.'
        ] },
        history: { title: 'Ver a história inteira de uma música', slides: [
          'Em {{t:dp_tab_charts}}: a posição semana a semana.',
          'Os grandes momentos, como a estreia e a sequência em #1.',
          'Em {{t:dp_tab_listening}}: o dia em que você achou.',
          'E quando chegou a cada marca.'
        ] },
        artist: { title: 'Explorar um artista', slides: [
          'Um artista tem seis abas.',
          '{{t:dp_tab_music}} lista as músicas e os álbuns, na ordem que você quiser.',
          '{{t:dp_tab_awards}} mostra seus prêmios e os da vida real.'
        ] },
        cover: { title: 'Trocar uma capa', slides: [
          'Passe o mouse sobre uma capa: aparece um ✎ no canto. Clique nele. No celular, segure o dedo na capa.',
          'Ou abra o ⋮ da linha e escolha {{t:img_picker_change}}. As janelas têm o mesmo ✎ na capa grande.',
          'O seletor mostra imagens do Deezer, iTunes, Last.fm e YouTube. A destacada é a que está em uso.',
          'Clique na que você quiser.',
          'Ou cole o link de qualquer imagem e aperte {{t:imgpk_apply}}.',
          '{{t:imgpk_auto}} volta para a escolha do app; {{t:imgpk_none}} não mostra imagem.',
          'A nova capa aparece em todo lugar ao mesmo tempo: cada parada, a janela, as imagens para compartilhar e os prêmios. Com login, ela vai com você para todos os aparelhos.'
        ] },
        menu: { title: 'Usar o menu ⋮', slides: [
          'Cada linha tem um ⋮ (ou clique com o botão direito na linha).',
          'Tem um trecho, o vídeo, playlists, detalhes e mais.',
          'As janelas têm o mesmo menu.'
        ] },
        streak: { title: 'Manter suas sequências', slides: [
          'Sua sequência de escuta fica no topo da página Charts. Clique nela.',
          '{{t:sk_tab_records}}: suas maiores sequências de sempre.',
          'E selos para colecionar.',
          '{{t:sk_tab_calendar}} mostra tudo dia a dia.'
        ] }
      },
      options: {
        tabs: { title: 'Abas das janelas', items: {
          song: ['Uma música', '{{t:dp_tab_overview}}, {{t:dp_tab_charts}}, {{t:dp_tab_listening}}.'],
          artist: ['Um artista', '{{t:dp_tab_overview}}, {{t:dp_tab_music}}, {{t:dp_tab_charts}}, {{t:dp_tab_listening}}, {{t:dp_tab_rating}}, {{t:dp_tab_awards}}.'],
          album: ['Um álbum', '{{t:dp_tab_overview}}, {{t:dp_tab_charts}}, {{t:dp_tab_listening}}, {{t:dp_tab_rating}}.']
        } },
        buttons: { title: 'Botões das janelas', items: {
          sample: ['{{t:ea_s_sample}}', '30 segundos.'],
          playlist: ['{{t:dp_playlist}}', 'Adicionar a uma playlist.'],
          rate: ['{{t:dp_rate}}', 'Músicas e álbuns.'],
          share: ['{{t:st_am_share}}', 'Um cartão com imagem.'],
          more: ['{{t:ea_more}}', 'O menu ⋮.'],
          links: ['Spotify / YouTube / Last.fm', 'Achar em outro lugar.']
        } },
        cover: { title: '{{t:img_picker_change}}', items: {
          open: ['Abrir o seletor', 'O ✎ numa capa, segurar o dedo no celular, ou ⋮ → {{t:img_picker_change}}.'],
          sources: ['Deezer, iTunes, Last.fm, YouTube', 'Imagens achadas em cada um.'],
          link: ['{{t:imgpk_url_label}}', 'Qualquer imagem da internet, pelo link.'],
          none: ['{{t:imgpk_none}}', 'Um quadro liso, sem imagem.'],
          auto: ['{{t:imgpk_auto}}', 'O app escolhe a imagem sozinho.']
        } },
        music: { title: '{{t:dp_tab_music}}', items: {
          sorts: ['Ordenar', '{{t:am_sort_rank}} (o que você tem no começo), {{t:am_sort_plays}}, {{t:am_sort_recent}}, {{t:am_sort_az}}.'],
          charts: ['Qual parada', 'De sempre, Anual, Mensal, Semanal ou Diária.']
        } },
        streaktabs: { title: '{{t:streak_modal_title}}', items: {
          today: ['{{t:sk_tab_today}}', 'Mantenha vivas hoje.'],
          fire: ['{{t:sk_tab_fire}}', 'Rolando agora.'],
          recs: ['{{t:sk_tab_records}}', 'As maiores, selos, encerradas.'],
          cal: ['{{t:sk_tab_calendar}}', 'Dia a dia.']
        } }
      },
      challenges: {
        'win.song': ['Abra a janela de uma música', 'Clique no título de uma música.'],
        'win.artist': ['Abra a janela de um artista', 'Clique no nome de um artista.'],
        'win.album': ['Abra a janela de um álbum', 'Clique no nome de um álbum.'],
        'win.tab': ['Troque de aba numa janela', '{{t:dp_tab_charts}} ou {{t:dp_tab_listening}}.'],
        'win.search': ['Busque na sua biblioteca', 'Aperte / ou a busca na barra superior.'],
        'win.menu': ['Abra um menu ⋮', 'Numa linha, ou com o botão direito.'],
        'win.cover': ['Troque uma capa', 'O ✎ numa capa, ou ⋮ → {{t:img_picker_change}}.'],
        'win.streak': ['Abra suas sequências', 'A sequência de escuta no topo da página Charts.']
      },
      quiz: {
        q1: ['Como você abre a busca pelo teclado?',
          ['Aperte / ou Ctrl+K', 'Aperte S', 'Aperte Enter'],
          '/ ou Ctrl+K abrem a busca de qualquer página.'],
        q2: ['Onde você vê a posição de uma música semana a semana?',
          ['Na aba {{t:dp_tab_charts}} da janela dela', 'Na aba {{t:dp_tab_listening}}', 'Configurações'],
          '{{t:dp_tab_charts}} tem a posição ao longo do tempo; passe pela linha para ver cada semana.'],
        q3: ['O que uma sequência conta?',
          ['Dias seguidos em que você ouviu', 'As plays totais', 'As semanas na parada'],
          'Uma sequência são dias seguidos com pelo menos uma play.']
      },
      tips: [
        'Aperte / em qualquer página para buscar em toda a sua biblioteca.',
        'A aba {{t:dp_tab_listening}} de uma música mostra o dia em que você achou: o que tocava logo antes.',
        'Nas suas sequências, toque num selo ganho para virá-lo e ver quando você o ganhou.',
        'Não gostou de uma capa? Passe o mouse e aperte o ✎ para escolher outra, ou cole o link de qualquer imagem.'
      ]
    },
    stats: {
      title: '{{t:tab_stats}}',
      promise: 'O que você ouviu em qualquer período: um resumo, a história, comparações lado a lado e gráficos.',
      scenes: {
        top: { title: 'O período e o {{t:sx_tab_overview}}', spots: {
          presets: ['Períodos rápidos', '{{t:range_4w}}, {{t:range_12m}}, {{t:range_3y}} ou {{t:range_all}}. Todas as abas usam o período que você escolher aqui.'],
          dates: ['Suas próprias datas', 'Escolha qualquer data de início e de fim.'],
          tabs: ['Quatro abas', '{{t:sx_tab_overview}}, {{t:sx_tab_story}}, {{t:sx_tab_compare}} e {{t:sx_tab_charts}}. A que você deixar aberta é a que verá ao voltar.'],
          line: ['Numa frase', 'O período numa frase: quanto você ouviu, comparado ao período anterior, e quem liderou. Clique no artista para abrir a janela dele.'],
          share: ['{{t:sx_share}}', 'Cria uma imagem deste resumo para salvar ou enviar.'],
          tile: ['Quatro quadros', 'Plays, músicas, artistas e álbuns do período.'],
          delta: ['Comparado ao anterior', 'Subiu ou desceu em relação ao mesmo tempo logo antes, com esse número ao lado.'],
          trend: ['Como foi', 'Uma pequena linha de como foi ao longo do período.'],
          sub: ['Números menores', 'Plays por dia, seu melhor dia, quantas eram novas para você.'],
          go: ['Ver mais', 'Cada quadro tem um link para o gráfico ou a comparação que conta mais.']
        } },
        ov: { title: 'O resto do {{t:sx_tab_overview}}', spots: {
          top5: ['{{t:sx_top5_title}}', 'Os cinco que você mais ouviu no período. Clique em um para abrir a janela.'],
          t5seg: ['Músicas, artistas ou álbuns', 'Troca o que o top 5 mostra.'],
          t5lead: ['Seu #1', 'O líder, os plays, a parte do total e a vantagem sobre o #2. Ouça uma amostra aqui mesmo.'],
          t5rows: ['Do #2 ao #5', 'As barras mostram o quanto cada um está perto do #1.'],
          sotp: ['{{t:sx_sotp_title}}', 'Sua música mais ouvida no período e como foram os plays, dia a dia ou semana a semana.'],
          movers: ['{{t:sx_mov_title}}', 'O que você ouviu muito mais, e muito menos, que no período anterior.'],
          mvseg: ['Músicas, artistas ou álbuns', 'Troca o que as mudanças mostram.'],
          persona: ['{{t:sx_pers_title}}', 'Um nome para como você ouviu neste período, como {{t:sx_pers_explorer}} ou {{t:sx_pers_marathon}}, e por quê.'],
          facts: ['{{t:sx_fact_title}}', 'Detalhes do período: sua maior repetição, sua hora e seu dia com mais plays.'],
          shuffle: ['{{t:sx_fact_shuffle}}', 'Mostra outras curiosidades.'],
          cal: ['{{t:sx_cal_title}}', 'Um pequeno calendário do período, mais escuro quanto mais você ouviu. Clique num dia para abrir a parada diária.'],
          calmore: ['Todos os anos', 'Leva ao mapa de calor completo em {{t:sx_tab_charts}}.'],
          otd: ['{{t:sx_otd_title}}', 'A data de hoje em anos passados, e a música que você mais ouviu nesse dia.'],
          split: ['{{t:sx_split_title}}', 'Descobertas novas contra velhas favoritas, e quanto foi para seus 5 artistas principais.']
        } },
        story: { title: '{{t:sx_tab_story}}', spots: {
          obs: ['{{t:sx_obs_title_m}}', 'O artista que você mais ouviu em cada mês (ou em cada semana, num período curto).'],
          obsone: ['Um mês', 'Clique para abrir a parada desse mês.'],
          eras: ['{{t:sx_eras_title}}', 'Períodos em que um artista foi #1 na sua parada semanal por três semanas ou mais seguidas.'],
          drift: ['{{t:sx_drift_title}}', 'Seus 10 artistas de cada ano, ano a ano. Clique numa linha ou num nome para seguir um artista.'],
          driftkeys: ['Seguir um artista', 'Clique num nome para destacar a linha dele.'],
          loyal: ['{{t:sx_loyal_title}}', 'Quanto foi para seus 10 artistas principais, numa escala de aventureiro a fiel.'],
          comfort: ['{{t:sx_comfort_title}}', 'Músicas que você já conhecia contra músicas que encontrou neste período.'],
          disc: ['{{t:sx_disc_title}}', 'Seus maiores artistas novos do período, e se você ainda ouve.'],
          fun: ['{{t:sx_fun_title}}', 'O período em outras palavras: plays por dia, sua música top, quanto seus plays andariam.'],
          miles: ['{{t:sx_miles_title}}', 'Números redondos que você passou: plays, músicas e artistas diferentes, e quando.']
        } },
        cmp: { title: '{{t:sx_tab_compare}}', spots: {
          gran: ['{{t:gran_daily}} / {{t:gran_monthly}} / {{t:gran_yearly}}', 'Como as linhas são divididas: por dia, por mês ou por ano. Aparece em {{t:sx_tab_compare}} e {{t:sx_tab_charts}}.'],
          top: ['Seu top', 'Preenche a seleção com seus favoritos do período.'],
          saved: ['{{t:sx_saved_title}}', 'Salve uma seleção para trazê-la de volta depois.'],
          types: ['O que comparar', '{{t:sx_cmp_type_artists}}, {{t:sx_cmp_type_songs}}, {{t:sx_cmp_type_albums}} ou {{t:sx_cmp_type_years}}.'],
          modes: ['Como ver', '{{t:sx_cmp_mode_cum}}, {{t:sx_cmp_mode_per}}, {{t:sx_cmp_mode_run}} ou {{t:sx_cmp_mode_race}}.'],
          chip: ['Uma escolha', 'Posição, plays e porcentagem. A barra embaixo é a cor dela no gráfico.'],
          x: ['Remover', 'Tira da lista.'],
          add: ['Adicionar', 'Digite um nome e escolha na lista. Até 10.'],
          legend: ['A legenda', '{{t:sx_cmp_legend_tip}}.'],
          chart: ['O gráfico', 'Passe o mouse (ou toque) para ler cada período.'],
          verdict: ['Quem ganha', 'Mais plays, mais semanas em #1, o mais em alta agora, o que está há mais tempo com você.']
        } },
        cmpmore: { title: 'Mais em {{t:sx_tab_compare}}', spots: {
          h2h: ['{{t:sx_h2h_title}}', 'Quem lidera e por quanto, e a parte de cada um.'],
          share: ['{{t:sx_share}}', 'Uma imagem da comparação.'],
          table: ['A tabela', 'Plays, porcentagem, primeiro play, semanas em #1, melhor mês, maior sequência. Clique numa coluna para ordenar; o melhor de cada uma aparece na cor dele.'],
          own: ['{{t:sx_own_title}}', 'Um bloco por mês na cor de quem foi mais ouvido, e quando a liderança mudou.'],
          gaps: ['{{t:sx_gap_title}}', 'A disputa mais apertada, a maior vantagem, a subida mais rápida e quem liderou por mais tempo.'],
          ts: ['{{t:sx_ts_title}}', 'As três músicas mais ouvidas de cada um.'],
          hab: ['{{t:sx_hab_title}}', 'Quando cada um é ouvido: por hora e por dia da semana.']
        } },
        run: { title: '{{t:sx_cmp_mode_run}}', spots: {
          run: ['{{t:sx_cmp_mode_run}}', 'As posições deles na sua parada, semana a semana.'],
          crun: ['Qual parada', '{{t:nav_daily}}, {{t:nav_weekly}}, {{t:nav_monthly}} ou {{t:nav_yearly}}.'],
          chart: ['Posição no tempo', 'Mais alto é melhor. As falhas são semanas fora da parada.']
        } },
        race: { title: '{{t:sx_cmp_mode_race}}', spots: {
          race: ['{{t:sx_cmp_mode_race}}', 'Suas escolhas como barras correndo para o topo, período a período.'],
          canvas: ['A corrida', 'Ela abre no resultado. Aperte play para ver desde o começo.'],
          start: ['Para o começo', 'Volta ao primeiro período.'],
          play: ['Play', 'Toca ou pausa a corrida.'],
          step: ['Um passo', 'Um período para a frente (o botão à esquerda do play volta).'],
          seek: ['Qualquer data', 'Arraste para qualquer momento.'],
          speeds: ['Velocidade', 'De 0.5× a 4×.'],
          gif: ['{{t:btn_download_gif}}', 'Salva a corrida como imagem animada.'],
          range: ['As datas da corrida', 'A corrida tem o próprio período, desde o seu primeiro play. Mude aqui; {{t:btn_reset}} volta ao original.']
        } },
        vol: { title: '{{t:sx_vol_title}}', spots: {
          gran: ['Por dia, mês ou ano', 'Como as barras são divididas.'],
          mode: ['{{t:sx_vol_mode_plays}} / {{t:sx_vol_mode_new}}', 'Todos os seus plays com a parte nova em cima, ou só o que era novo para você.'],
          labels: ['Números nas barras', 'Mostra o número de cada barra.'],
          zoom: ['Tirar o zoom', 'Arraste sobre o gráfico para aproximar; este botão afasta de novo.'],
          figs: ['Os números', 'Totais do período. Também servem de legenda: azul é {{t:sx_vol_known}}, verde é {{t:sx_vol_new}}.'],
          busiest: ['{{t:sx_v_month}}', 'Clique para ver esse mês por dentro.'],
          canvas: ['As barras', 'Clique em qualquer barra para ver esse período por dentro.']
        } },
        drill: { title: 'Dentro de um período', spots: {
          when: ['O período', 'Qual é, e como foi comparado ao anterior.'],
          step: ['Antes / depois', 'Vai para o período anterior ou o seguinte.'],
          figs: ['Os números', 'Plays, quanto foi novo, músicas e artistas.'],
          hero: ['A mais ouvida', 'A música top, com uma amostra.'],
          spark: ['{{t:sx_cal_title}}', 'Cada dia do período, com o de mais plays em destaque.'],
          tabs: ['Três listas', '{{t:sx_dr_tab_top}}, {{t:sx_dr_tab_new}} e {{t:sx_dr_tab_art}}.'],
          rows: ['A lista', 'Clique numa para abrir a janela.'],
          open: ['{{t:sx_drill_open}}', 'Abre a parada desse período.']
        } },
        clock: { title: '{{t:sx_clock_title}} e {{t:sx_week_title}}', spots: {
          clock: ['{{t:sx_clock_title}}', 'Cada fatia é uma hora; mais longa, mais plays. Passe o mouse (ou toque) para ver o que você ouvia nessa hora.'],
          parts: ['Partes do dia', 'Manhã, tarde, noite e madrugada, e a parte de cada uma.'],
          cnote: ['Numa frase', 'Suas horas com mais e com menos plays.'],
          wfigs: ['Dias úteis contra o fim de semana', 'Plays por dia em cada um, e seu dia com mais plays.'],
          week: ['{{t:sx_week_title}}', 'Média de plays de cada dia. Clique num dia para ver mais.'],
          wnote: ['Numa frase', 'Seus dias com mais e com menos plays.']
        } },
        heat: { title: '{{t:hm_title}}', spots: {
          types: ['{{t:hm_type_all}} / {{t:hm_type_artist}} / {{t:hm_type_song}} / {{t:hm_type_album}}', 'Todos os seus plays, ou só um artista, uma música ou um álbum: adicione pelo nome.'],
          colors: ['Cores', 'Escolha um esquema de cores para o mapa.'],
          year: ['O ano', 'Vai para o ano anterior ou o seguinte.'],
          best: ['Melhor sequência', 'Sua maior sequência de dias com música.'],
          figs: ['O ano em números', 'Plays, melhor dia, artista top e artistas novos.'],
          grid: ['Cada dia', 'Um quadrado por dia, mais forte quanto mais você ouviu. Passe o mouse (ou toque) para ver o que você ouvia.'],
          strip: ['{{t:hm_every_year}}', 'Cada ano em miniatura. Clique em um para abrir.'],
          patterns: ['{{t:hm_patterns}}', 'Quando você ouve ao longo da semana.'],
          scope: ['{{t:hm_pat_year}} / {{t:hm_pat_all}}', 'Padrões do ano aberto ou de todo o tempo.'],
          rhythm: ['Ritmo da semana', 'Plays por dia em cada dia da semana.'],
          hours: ['Hora do dia', 'Cada hora de cada dia da semana. A com mais plays fica destacada.']
        } }
      },
      howto: {
        range: { title: 'Escolher um período', slides: [
          'Escolha um período rápido: as últimas 4 semanas, 12 meses, 3 anos, ou tudo.',
          'Ou coloque sua própria data de início e de fim.',
          'Todas as abas usam o mesmo período. Troque de aba quando quiser.',
          'Em {{t:sx_tab_compare}} e {{t:sx_tab_charts}}, escolha também por dia, mês ou ano.'
        ] },
        overview: { title: 'Ler seu {{t:sx_tab_overview}}', slides: [
          'Comece pela frase: o período numa linha.',
          'As setas comparam com o mesmo período logo antes.',
          'Cada quadro leva ao gráfico que conta mais.',
          'Seu top 5: troque entre músicas, artistas e álbuns.',
          'Veja o que você ouviu mais, e menos, que antes.',
          'Clique em qualquer dia do calendário para abrir a parada desse dia.'
        ] },
        story: { title: 'Ver sua história', slides: [
          'Abra {{t:sx_tab_story}}.',
          'Seu artista top de cada mês. Clique em um para abrir a parada desse mês.',
          'Suas eras: quando um artista dominou sua parada semanal.',
          'Como seu top 10 mudou ano a ano.',
          'E os artistas novos que você encontrou, e se ainda ouve.'
        ] },
        compare: { title: 'Comparar artistas, músicas ou anos', slides: [
          'Escolha o que comparar.',
          'Digite um nome e adicione. Até 10.',
          'Cada escolha ganha um cartão e uma cor. O ✕ remove.',
          'Escolha como ver: total acumulado, por período, trajetória ou corrida.',
          'Clique num nome da legenda para esconder ou mostrar a linha.',
          'Role para baixo: frente a frente, quem esteve no topo, as diferenças, as músicas top e os hábitos.',
          'Salve a seleção para voltar a ela.'
        ] },
        race: { title: 'Ver uma corrida', slides: [
          'Em {{t:sx_tab_compare}}, escolha {{t:sx_cmp_mode_race}}.',
          'Aperte play.',
          'Arraste para qualquer momento.',
          'Mais devagar ou mais rápido.',
          'Salve como imagem animada para compartilhar.'
        ] },
        drill: { title: 'Ver um mês por dentro', slides: [
          'Em {{t:sx_tab_charts}}, clique em qualquer barra.',
          'Ou clique no período com mais plays.',
          'Abre embaixo do gráfico. As setas vão para o período anterior ou o seguinte.',
          'Troque entre músicas top, descobertas e artistas top.',
          'Abra a parada desse período.'
        ] },
        heat: { title: 'Explorar o mapa de calor', slides: [
          'Cada dia do ano, mais forte quanto mais você ouviu. Passe o mouse num dia.',
          'Percorra os anos.',
          'Mostre só um artista, uma música ou um álbum.',
          'Escolha um esquema de cores.',
          'E veja as horas da semana em que você mais ouve.'
        ] }
      },
      options: {
        range: { title: 'Período', items: {
          presets: ['{{t:range_4w}} / {{t:range_12m}} / {{t:range_3y}} / {{t:range_all}}', 'Um período rápido até hoje.'],
          dates: ['Datas', 'Qualquer início e fim.'],
          gran: ['{{t:gran_daily}} / {{t:gran_monthly}} / {{t:gran_yearly}}', 'Como os gráficos são divididos. Só em {{t:sx_tab_compare}} e {{t:sx_tab_charts}}.']
        } },
        tabs: { title: 'Abas', items: {
          overview: ['{{t:sx_tab_overview}}', 'O período numa frase, quatro quadros e oito cartões.'],
          story: ['{{t:sx_tab_story}}', 'Do que o período tratou.'],
          compare: ['{{t:sx_tab_compare}}', 'Até 10 lado a lado, ou numa corrida.'],
          charts: ['{{t:sx_tab_charts}}', 'Volume, o relógio, sua semana e o mapa de calor.']
        } },
        overview: { title: '{{t:sx_tab_overview}}', items: {
          share: ['{{t:sx_share}}', 'Uma imagem do resumo.'],
          t5seg: ['{{t:sx_top5_title}}', 'Músicas, artistas ou álbuns.'],
          mvseg: ['{{t:sx_mov_title}}', 'Músicas, artistas ou álbuns.'],
          shuffle: ['{{t:sx_fact_shuffle}}', 'Outras curiosidades.']
        } },
        compare: { title: '{{t:sx_tab_compare}}', items: {
          types: ['O quê', '{{t:sx_cmp_type_artists}}, {{t:sx_cmp_type_songs}}, {{t:sx_cmp_type_albums}}, {{t:sx_cmp_type_years}}.'],
          modes: ['Como', '{{t:sx_cmp_mode_cum}}, {{t:sx_cmp_mode_per}}, {{t:sx_cmp_mode_run}}, {{t:sx_cmp_mode_race}}.'],
          crun: ['{{t:sx_cmp_mode_run}}', 'Qual parada: {{t:nav_daily}}, {{t:nav_weekly}}, {{t:nav_monthly}}, {{t:nav_yearly}}.'],
          top: ['Top 3 / {{t:sx_cmp_fill10}}', 'Preenche a seleção com seus favoritos.'],
          saved: ['{{t:sx_saved_title}}', 'Seleções salvas.'],
          legend: ['Legenda', 'Esconde ou mostra uma linha.'],
          h2hshare: ['{{t:sx_share}}', 'Uma imagem da comparação.']
        } },
        race: { title: '{{t:sx_cmp_mode_race}}', items: {
          speeds: ['Velocidade', '0.5×, 1×, 2×, 4×.'],
          gif: ['{{t:btn_download_gif}}', 'Salva a corrida.'],
          range: ['Período', 'As datas próprias da corrida.']
        } },
        graphs: { title: '{{t:sx_tab_charts}}', items: {
          mode: ['{{t:sx_vol_mode_plays}} / {{t:sx_vol_mode_new}}', 'Todos os plays, ou só o que é novo.'],
          labels: ['Números nas barras', 'Ligado ou desligado.'],
          zoom: ['Tirar o zoom', 'Volta ao período inteiro.'],
          drtabs: ['Dentro de um período', '{{t:sx_dr_tab_top}}, {{t:sx_dr_tab_new}}, {{t:sx_dr_tab_art}}.'],
          hmtypes: ['Mapa de calor', '{{t:hm_type_all}}, {{t:hm_type_artist}}, {{t:hm_type_song}}, {{t:hm_type_album}}.'],
          colors: ['Cores do mapa', 'Seis esquemas de cores.'],
          scope: ['{{t:hm_patterns}}', '{{t:hm_pat_year}} ou {{t:hm_pat_all}}.']
        } }
      },
      challenges: {
        'stats.range': ['Mude o período', 'Um período rápido ou suas próprias datas.'],
        'stats.story': ['Abra {{t:sx_tab_story}}', 'A segunda aba.'],
        'stats.go': ['Siga o link de um quadro', 'Embaixo de qualquer um dos quatro quadros do {{t:sx_tab_overview}}.'],
        'stats.add': ['Adicione algo em {{t:sx_tab_compare}}', 'Digite um nome na caixa de adicionar.'],
        'stats.race': ['Veja uma corrida', '{{t:sx_tab_compare}} → {{t:sx_cmp_mode_race}}.'],
        'stats.drill': ['Veja um período por dentro', 'Clique numa barra em {{t:sx_tab_charts}}.'],
        'stats.heat': ['Mude o mapa de calor', 'Outro ano, cor ou vista.']
      },
      quiz: {
        q1: ['Um quadro diz ▲ 20%. Comparado a quê?',
          ['O mesmo tempo logo antes', 'O ano passado', 'Sua média de sempre'],
          'Cada quadro compara o período com o mesmo período logo antes.'],
        q2: ['Onde você vê seus artistas top numa corrida?',
          ['{{t:sx_tab_story}}', '{{t:sx_tab_compare}} → {{t:sx_cmp_mode_race}}', '{{t:sx_tab_charts}}'],
          '{{t:sx_cmp_mode_race}} é uma das quatro formas como {{t:sx_tab_compare}} mostra suas escolhas.'],
        q3: ['Qual aba conta do que foi o seu período, como suas eras e sua obsessão de cada mês?',
          ['{{t:sx_tab_charts}}', '{{t:sx_tab_compare}}', '{{t:sx_tab_story}}'],
          '{{t:sx_tab_story}} percorre o período: seu artista top de cada mês, suas eras, como seu gosto muda e suas descobertas.']
      },
      tips: [
        'Os quadros de {{t:tab_stats}} comparam o período com o mesmo tempo logo antes. Experimente {{t:range_4w}} para ver a tendência do mês.',
        'Em {{t:sx_tab_compare}}, {{t:sx_cmp_mode_race}} transforma seus artistas top numa corrida que você pode salvar como GIF.',
        'Clique em qualquer barra em {{t:sx_tab_charts}} para ver as músicas top e as descobertas daquele mês.',
        'O mapa de calor tem seis esquemas de cores, e pode mostrar um só artista, música ou álbum.'
      ]
    },
    records: {
      title: '{{t:nav_records}}',
      promise: 'Seu livro de recordes: números um, estreias, mais plays, sequências, certificações e mais, para músicas, artistas e álbuns.',
      scenes: {
        top: { title: '{{t:sec_records_title}}', spots: {
          intro: ['O que conta', 'O tamanho de cada parada de onde vêm os recordes, e quantos dias, semanas, meses e anos você tem.'],
          search: ['Buscar em todos os recordes', 'Digite um artista, uma música ou um álbum para ver todos os recordes dele, em todas as seções.'],
          nav: ['Seções', '{{t:rec_nav_overview}}, depois {{t:rec_grp_chart}} e {{t:rec_grp_plays}}. Aparece uma seção por vez.'],
          grp: ['Dois grupos', '{{t:rec_grp_chart}} vêm das suas paradas; {{t:rec_grp_plays}} vêm dos seus plays.'],
          count: ['Quantas', 'Quantas listas de recordes a seção tem.'],
          picker: ['{{t:rec_picker_label}}', 'No celular, as seções ficam neste menu.'],
          hero: ['{{t:rec_hero_label}}', 'O artista com mais recordes, e quantos são.'],
          reel: ['Os recordes dele', 'Uma faixa com os recordes. Ela anda sozinha; arraste para ver.'],
          card: ['Um recorde', 'O que é, o número e quando. O selo é a posição dele naquela lista.']
        } },
        ov: { title: '{{t:rec_nav_overview}}', spots: {
          intro: ['O melhor de cada', 'Quem tem o recorde de cada seção, numa página só.'],
          types: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'Troca todos os cartões de uma vez.'],
          grp: ['Dois grupos', '{{t:rec_grp_chart}} e {{t:rec_grp_plays}}, como no menu.'],
          cell: ['Um cartão', 'Quem tem o recorde e o número. Clique para abrir aquela seção.'],
          value: ['O recorde', 'O número a bater.'],
          sw: ['Qual parada', 'Troca um cartão entre {{t:nav_daily}}, {{t:nav_weekly}}, {{t:nav_monthly}} e {{t:nav_yearly}}.']
        } },
        ones: { title: '{{t:rec_nav_all_ones}}: como é cada seção', spots: {
          story: ['Numa frase', 'O recorde e quem o tem. Muda com os botões abaixo.'],
          ent: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem ver os recordes.'],
          per: ['Qual parada', '{{t:nav_daily}}, {{t:nav_weekly}}, {{t:nav_monthly}} ou {{t:nav_yearly}}.'],
          run: ['{{t:rec_run_total}} / {{t:rec_run_consec}}', 'Todas as semanas em #1 somadas, ou a maior sequência sem pausa.'],
          sort: ['{{t:rec1_sort}}', '{{t:rec1_sort_rank}}, {{t:rec1_sort_recent}}, {{t:rec1_sort_oldest}} ou {{t:rec1_sort_name}}.'],
          champ: ['O primeiro', 'O #1 da lista, em destaque: o número e quando.'],
          boxes: ['A trajetória', 'Cada vez que foi #1. Os espaços pontilhados são o tempo entre elas.'],
          sample: ['Amostra', 'Ouça 30 segundos.'],
          details: ['Detalhes', 'Abre a janela dele.'],
          runner: ['#2 e #3', 'Os dois logo atrás. Clique no ▸ para a janela deles.']
        } },
        list: { title: 'A lista', spots: {
          heads: ['Colunas', 'Clique num título para ordenar por ele.'],
          all: ['{{t:rec_expand_all}}', 'Abre ou fecha todas as trajetórias de uma vez.'],
          name: ['A entrada', 'Clique no nome para abrir a janela.'],
          tl: ['Quando', 'Uma linha da sua história: cada marca é uma vez em #1.'],
          date: ['Datas', 'Clique numa data para abrir aquela parada.'],
          toggle: ['A trajetória', 'Abre ou fecha a trajetória embaixo da linha.'],
          runrow: ['A trajetória', 'Cada semana em #1, com os espaços. Clique num quadro para ver aquela parada.']
        } },
        sort: { title: '{{t:rec1_sort}}', spots: {
          btn: ['{{t:rec1_sort}}', 'Abre o menu.'],
          rank: ['{{t:rec1_sort_rank}}', 'O maior recorde primeiro.'],
          recent: ['{{t:rec1_sort_recent}}', 'O mais recente primeiro.'],
          oldest: ['{{t:rec1_sort_oldest}}', 'Desde o começo da sua história.'],
          name: ['{{t:rec1_sort_name}}', 'Em ordem alfabética.']
        } },
        foot: { title: '{{t:rec_size_label}}', spots: {
          note: ['Quantas aparecem', 'Quantas entradas da lista você vê.'],
          show: ['{{t:rec_size_label}}', 'O tamanho de cada lista.'],
          sizes: ['Tamanhos', '10, 25, 50 ou 100.']
        } },
        search: { title: 'Busca', spots: {
          field: ['Buscar', 'Um artista, uma música ou um álbum.'],
          clear: ['Limpar', 'Volta à página normal.'],
          status: ['Resultados', 'Quantos recordes batem, e em quantas seções.'],
          nav: ['Todas as seções de uma vez', 'Durante a busca, todas as seções aparecem, só com as linhas que batem.']
        } },
        pak: { title: '{{t:rec_nav_pak}}', spots: {
          story: ['Quem tem', 'Quem tem mais, e quantos existem no total.'],
          about: ['O que é', 'Um artista em #1 nas paradas de artistas, músicas e álbuns ao mesmo tempo.'],
          info: ['{{t:rec_pak_info_btn}}', 'Abre a explicação completa.'],
          infotext: ['A explicação', 'O que é preciso, em poucas linhas.'],
          per: ['Qual parada', '{{t:nav_daily}}, {{t:nav_weekly}}, {{t:nav_monthly}} ou {{t:nav_yearly}}.'],
          champ: ['Quem tem', 'Com a primeira música e o primeiro álbum a conseguir.'],
          details: ['Detalhes', 'Abre a janela dele.']
        } },
        nc: { title: '{{t:rec_nav_new_charts}}', spots: {
          about: ['O que é', 'Recordes de {{t:rec_nav_new_charts}}: só músicas, artistas e álbuns que você descobriu há pouco.'],
          tabs: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem ver os recordes.'],
          title: ['Uma lista', 'Cada lista tem seu título.'],
          fold: ['Recolher', 'Recolhe uma lista; aperte de novo para abrir.'],
          champ: ['O primeiro', 'O #1 daquela lista.']
        } },
        mil: { title: '{{t:rec_nav_milestones}}', spots: {
          tabs: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem ver as marcas.'],
          sub: ['Como funciona', 'Quem chegou primeiro a cada número redondo.'],
          tier: ['Uma marca', 'O número de plays.'],
          art: ['Quem chegou primeiro', 'E quando.'],
          more: ['Mais', 'Abre as marcas recolhidas no meio.']
        } },
        fast: { title: '{{t:rec_nav_fastest}}', spots: {
          tabs: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem ver os recordes.'],
          pick: ['{{t:fast_pick_pre}} … {{t:fast_pick_post}}', 'Escolha o número de plays da corrida.'],
          sub: ['Quantos chegaram', 'Quantos alcançaram esse número.'],
          champ: ['O mais rápido', 'Quanto tempo levou desde o primeiro play.']
        } },
        streaks: { title: '{{t:rec_nav_streaks}}', spots: {
          ent: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem ver as sequências.'],
          per: ['Dias, semanas, meses, anos', 'Ouvido todo dia seguido, toda semana seguida, e assim por diante.'],
          b2b: ['{{t:rec_per_runs}}', 'As vezes que tocou seguida, sem nada no meio.'],
          sub: ['Como conta', 'O que a lista mede.'],
          champ: ['A maior', 'De quando até quando.']
        } },
        certs: { title: '{{t:rec_nav_certs}}', spots: {
          story: ['O líder', 'O artista com mais certificações.'],
          tiers: ['O que é preciso', 'Os plays necessários para Ouro, Platina e Diamante, em músicas e em álbuns.'],
          card: ['Uma placa', 'Os três primeiros artistas, cada um numa placa.'],
          total: ['Certificações', 'Quantas eles têm no total.'],
          bar: ['A mistura', 'Diamante, Platina e Ouro, numa barra.'],
          tally: ['Músicas e álbuns', 'As certificações por nível.'],
          open: ['{{t:certd_open_ledger}}', 'Abre o registro completo embaixo das placas.']
        } },
        ledger: { title: '{{t:certd_title}}', spots: {
          tally: ['No total', 'Todas as certificações.'],
          facts: ['Dados principais', 'Músicas e álbuns, a primeira e a última, a mais rápida e o melhor ritmo.'],
          types: ['{{t:certd_all}} / {{t:certd_songs}} / {{t:certd_albums}}', 'Filtra por músicas ou álbuns.'],
          tiers: ['Níveis', 'Filtra por Diamante, Platina ou Ouro.'],
          sort: ['{{t:certd_sort}}', 'Muda a ordem.'],
          medal: ['O nível', 'Qual certificação, e com quantos plays.'],
          row: ['Uma certificação', 'A música ou o álbum, os plays por dia e os plays de agora.'],
          journey: ['Como chegou lá', 'Do primeiro play à certificação: quanto tempo levou, e o próximo nível.']
        } }
      },
      howto: {
        find: { title: 'Achar uma seção', slides: [
          'As seções ficam no menu à esquerda.',
          'No celular, abra o menu {{t:rec_picker_label}}.',
          'O número diz quantas listas ela tem.',
          'Cada seção começa com o recorde numa frase.'
        ] },
        overview: { title: 'Ler a {{t:rec_nav_overview}}', slides: [
          'Em cima: o artista com mais recordes.',
          'Uma faixa com os recordes dele. Arraste.',
          'Embaixo, o melhor de cada seção. Troque todos para artistas ou álbuns.',
          'Clique num cartão para abrir a seção.',
          'Ou troque um cartão para outra parada.'
        ] },
        types: { title: 'Músicas, artistas ou álbuns', slides: [
          'Quase todas as seções trocam entre músicas, artistas e álbuns.',
          'E entre suas paradas diária, semanal, mensal e anual.',
          '{{t:rec_nav_milestones}} e {{t:rec_nav_fastest}} têm seu próprio seletor.',
          '{{t:rec_nav_fastest}} também deixa você escolher o número de plays.'
        ] },
        read: { title: 'Ler um recorde', slides: [
          'Quem tem o recorde, em destaque, com o número.',
          'Cada vez que foi #1, com os espaços.',
          'O #2 e o #3 ao lado.',
          'O resto da lista: uma linha do tempo para cada um.',
          'Abra a trajetória de uma linha.',
          'Ou abra todas.'
        ] },
        count: { title: 'Total ou seguidas', slides: [
          '{{t:rec_run_total}} soma todas as semanas em #1; {{t:rec_run_consec}} conta só a maior sequência sem pausa.',
          'A frase muda junto.',
          'Ordene por posição, mais recente, mais antigo ou nome.',
          'Ou clique no título de uma coluna.'
        ] },
        search: { title: 'Buscar nos seus recordes', slides: [
          'Digite um artista, uma música ou um álbum.',
          'Quantos recordes batem.',
          'Todas as seções aparecem, só com as linhas que batem.',
          'Limpe para voltar.'
        ] },
        certs: { title: 'Abrir um registro de certificações', slides: [
          'Os plays que uma música ou um álbum precisa para cada nível.',
          'Os três primeiros artistas em placas.',
          'Abra todas as certificações de um artista.',
          'Os dados principais.',
          'Filtre por músicas, álbuns ou nível.',
          'Cada certificação, com quanto tempo levou.'
        ] },
        more: { title: 'Ver mais de uma lista', slides: [
          'Quantas entradas da lista você vê.',
          'Mostre 25, 50, 100 ou todas.'
        ] }
      },
      options: {
        sections: { title: 'Seções', items: {
          ones: ['{{t:rec_nav_all_ones}}', 'Tudo o que chegou a #1, e por quanto tempo.'],
          pak: ['{{t:rec_nav_pak}}', '#1 nas paradas de artistas, músicas e álbuns ao mesmo tempo.'],
          app: ['{{t:rec_nav_appearances}}', 'Mais semanas (dias, meses, anos) numa parada.'],
          debuts: ['{{t:rec_nav_debuts}}', 'As maiores estreias.'],
          nc: ['{{t:rec_nav_new_charts}}', 'Recordes de {{t:rec_nav_new_charts}}.'],
          plays: ['{{t:rec_nav_peak_plays}}', 'Mais plays num dia, numa semana, num mês ou num ano.'],
          mil: ['{{t:rec_nav_milestones}}', 'O primeiro a cada número redondo de plays.'],
          fast: ['{{t:rec_nav_fastest}}', 'O mais rápido a chegar a um número de plays.'],
          streaks: ['{{t:rec_nav_streaks}}', 'As maiores sequências de dias, semanas, meses, anos, e seguidas.'],
          certs: ['{{t:rec_nav_certs}}', 'Ouro, Platina e Diamante, artista por artista.']
        } },
        switches: { title: 'Em toda seção', items: {
          ent: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De quem.'],
          per: ['{{t:nav_daily}} / {{t:nav_weekly}} / {{t:nav_monthly}} / {{t:nav_yearly}}', 'Qual parada.'],
          run: ['{{t:rec_run_total}} / {{t:rec_run_consec}}', 'Somado ou sem pausa. {{t:rec_nav_all_ones}} e {{t:rec_nav_appearances}}.'],
          sort: ['{{t:rec1_sort}}', '{{t:rec1_sort_rank}}, {{t:rec1_sort_recent}}, {{t:rec1_sort_oldest}}, {{t:rec1_sort_name}}.'],
          show: ['{{t:rec_size_label}}', '10, 25, 50 ou 100.'],
          all: ['{{t:rec_expand_all}}', 'Todas as trajetórias de uma vez.']
        } },
        overview: { title: '{{t:rec_nav_overview}}', items: {
          types: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'Todos os cartões de uma vez.'],
          sw: ['Parada de um cartão', 'Um cartão por vez.']
        } },
        special: { title: 'Só em algumas seções', items: {
          pakinfo: ['{{t:rec_pak_info_btn}}', '{{t:rec_nav_pak}} explicado.'],
          b2b: ['{{t:rec_per_runs}}', '{{t:rec_nav_streaks}}: plays seguidos.'],
          fastpick: ['{{t:fast_pick_pre}} … {{t:fast_pick_post}}', '{{t:rec_nav_fastest}}: o número de plays.'],
          milmore: ['Mais marcas', '{{t:rec_nav_milestones}}: as recolhidas no meio.'],
          ncfold: ['Recolher', '{{t:rec_nav_new_charts}}: recolhe uma lista.']
        } },
        certs: { title: '{{t:rec_nav_certs}}', items: {
          open: ['{{t:certd_open_ledger}}', 'O registro completo.'],
          types: ['{{t:certd_all}} / {{t:certd_songs}} / {{t:certd_albums}}', 'Filtra o registro.'],
          tiers: ['Níveis', 'Diamante, Platina, Ouro.'],
          sort: ['{{t:certd_sort}}', 'A ordem do registro.']
        } }
      },
      challenges: {
        'rec.view': ['Abra outra seção', 'No menu (no celular, o menu {{t:rec_picker_label}}).'],
        'rec.ent': ['Troque para artistas ou álbuns', 'O seletor acima de qualquer lista.'],
        'rec.per': ['Troque para outra parada', '{{t:nav_daily}}, {{t:nav_monthly}} ou {{t:nav_yearly}}, numa seção ou num cartão da {{t:rec_nav_overview}}.'],
        'rec.consec': ['Conte {{t:rec_run_consec}}', 'Em {{t:rec_nav_all_ones}}.'],
        'rec.run': ['Abra a trajetória de um recorde', 'A seta no fim de uma linha.'],
        'rec.search': ['Busque nos seus recordes', 'A caixa no topo.'],
        'rec.ledger': ['Abra um registro de certificações', '{{t:rec_nav_certs}} → {{t:certd_open_ledger}}.'],
        'rec.show': ['Mostre uma lista maior', '{{t:rec_size_label}}, embaixo da lista.']
      },
      quiz: {
        q1: ['O que {{t:rec_run_consec}} conta?',
          ['Todas as semanas em #1 somadas', 'Só a maior sequência sem pausa', 'Semanas no top 10'],
          '{{t:rec_run_total}} soma todas as semanas; {{t:rec_run_consec}} conta só o trecho mais longo sem pausa.'],
        q2: ['Você busca um artista. O que acontece?',
          ['Todas as seções aparecem, só com os recordes dele', 'Só a {{t:rec_nav_overview}} muda', 'A janela dele abre'],
          'A busca filtra todas as seções de uma vez, e diz quantos recordes bateram.'],
        q3: ['O que é um {{t:rec_nav_pak}}?',
          ['Mais plays num dia', 'Uma estreia em #1', 'Um artista em #1 nas paradas de artistas, músicas e álbuns ao mesmo tempo'],
          'As três paradas lideradas pelo mesmo artista no mesmo período.']
      },
      tips: [
        'A busca de {{t:nav_records}} mostra todos os recordes de um artista, música ou álbum, em todas as seções.',
        'Em {{t:rec_nav_all_ones}}, troque para {{t:rec_run_consec}} para ver as maiores sequências sem pausa em #1.',
        'Em {{t:rec_nav_certs}}, abra o registro de um artista para ver a rapidez de cada Ouro, Platina e Diamante.',
        'Um {{t:rec_nav_pak}} é um artista em #1 nas três paradas ao mesmo tempo. Quantos você tem?',
        'Cada cartão da {{t:rec_nav_overview}} troca sozinho entre as paradas diária, semanal, mensal e anual.'
      ]
    },
    awards: {
      title: '{{t:nav_awards}}',
      promise: 'Sua própria premiação para qualquer ano: escolha as categorias, os indicados e os vencedores, e assista à cerimônia. E como seus artistas se saíram nas premiações de verdade.',
      scenes: {
        top: { title: '{{t:awards_tab_mygrammys}}', spots: {
          sub: ['{{t:awards_tab_mygrammys}} / {{t:awards_tab_reallife}}', 'Seus próprios prêmios, ou premiações da vida real.'],
          year: ['O ano', 'Cada ano tem sua própria cédula. Clique no ano para ir a outro.'],
          config: ['{{t:awards_configure}}', 'Quais categorias valem neste ano, as datas que contam e alguns ajustes.'],
          gen: ['{{t:awards_generate}}', 'Preenche todas as categorias com indicados dos seus plays de uma vez.'],
          cer: ['{{t:awards_ceremony_btn}}', 'Toca a premiação em tela cheia. Também fica no fim da página.'],
          share: ['{{t:awards_share_btn}}', 'Um link para qualquer pessoa assistir à sua cerimônia.'],
          sum: ['{{t:awx_title}}', 'O ano num relance: mais indicações, mais vitórias e mais. Abra para ver tudo.'],
          tools: ['Ferramentas da cédula', 'Quantas faltam decidir, esconder as decididas, abrir ou recolher os cartões.'],
          views: ['{{t:awards_view_label}}', '{{t:awards_view_ballot}}, {{t:awards_view_spotlight}}, {{t:awards_view_tiles}}, {{t:awards_view_collage}} ou {{t:awards_view_reel}}.']
        } },
        empty: { title: 'Um ano novo', spots: {
          year: ['O ano', 'Um ano que você ainda não preparou.'],
          gen: ['{{t:awards_generate}}', 'O jeito mais rápido de começar: indicados para todas as categorias de uma vez.'],
          card: ['Uma categoria', 'O tipo (música, álbum ou artista), o nome e o que ela premia.'],
          onoff: ['Liga / desliga', 'Tira a categoria da premiação deste ano, ou coloca de volta.'],
          fav: ['Favorita', 'Marque com estrela as categorias que você sempre quer.'],
          pick: ['{{t:awards_pick_nominees_btn}}', 'Escolha você mesmo os indicados de uma categoria.']
        } },
        cards: { title: 'A cédula', spots: {
          left: ['{{t:awards_pending}}', 'Quantas categorias ainda precisam de vencedor.'],
          hide: ['{{t:awards_hide_decided}}', 'Esconde as categorias que já têm vencedor.'],
          fold: ['Abrir / recolher', '{{t:awards_expand_all}} ou {{t:awards_collapse_all}}: em todos os cartões, ou só nos de {{t:awards_fold_scope_pending}}.'],
          views: ['{{t:awards_view_label}}', 'Cinco jeitos de ver a cédula.'],
          hint: ['{{t:awards_pick_hint}}', 'Clique num indicado para torná-lo vencedor. Outro clique desfaz.'],
          head: ['Uma categoria', 'O tipo, o número de indicados, o nome e o que ela premia.'],
          onoff: ['Liga / desliga', 'Tira a categoria da premiação.'],
          fav: ['Favorita', 'Marca a categoria com estrela.'],
          fold1: ['Recolher', 'Recolhe este cartão.'],
          winner: ['O vencedor', 'Em dourado, com troféu.'],
          nom: ['Um indicado', 'Clique para coroá-lo.'],
          change: ['{{t:awards_change_btn}}', 'Abre o seletor de indicados desta categoria.'],
          playlist: ['{{t:awx_playlist}}', 'Salva os indicados como playlist.'],
          reorder: ['{{t:awards_reorder}}', 'Mova os indicados para cima e para baixo.']
        } },
        config: { title: '{{t:awards_configure}}', spots: {
          elig: ['{{t:awards_elig_window}}', 'As datas que contam para os prêmios deste ano.'],
          gemini: ['Chave do Gemini', 'Opcional: uma chave grátis {{t:awx_cfg_gemini_hint}}.'],
          credit: ['{{t:awx_cfg_credit}}', 'Uma indicação conta também para os artistas convidados, não só para o principal.'],
          hideplays: ['{{t:awx_cfg_hide_plays}}', 'A cédula é sobre suas escolhas, não sobre os números.'],
          rating: ['{{t:awx_cfg_scores}}', 'Sua nota de 0 a 10 ao lado de cada indicado que você avaliou.'],
          samples: ['{{t:awx_cfg_samples}}', 'Um botão ♪ que toca 30 segundos de cada indicado.'],
          count: ['Quantas estão ligadas', 'Categorias ativas neste ano, de todas que existem.'],
          bulk: ['{{t:awards_enable_all}} / {{t:awards_disable_all}}', 'Todas as categorias de uma vez, ou só as favoritas.'],
          favs: ['Só favoritas', 'Liga só as categorias com estrela.'],
          search: ['Buscar', 'Ache uma categoria pelo nome.'],
          type: ['Música, álbum, artista', 'Mostra só um tipo.'],
          status: ['Ligadas ou não', 'Mostra só as categorias ligadas, ou as desligadas.'],
          groups: ['Grupos', 'Vá a um grupo: prêmios principais, rock, pop, vídeos e mais.'],
          group: ['Um grupo', 'Liga ou desliga o grupo inteiro.'],
          cat: ['Uma categoria', 'Clique para ligar ou desligar.'],
          catfav: ['Estrela', 'Torna favorita.']
        } },
        picker: { title: 'Escolhendo indicados', spots: {
          title: ['A categoria', 'Para qual ano e categoria você está escolhendo.'],
          fav: ['Favorita', 'Marca a categoria com estrela.'],
          close: ['Fechar', 'Pergunta antes se houver mudanças.'],
          ballot: ['{{t:awx_pk_nominees}}', 'O que você já escolheu. {{t:awx_pk_drag}}.'],
          tally: ['Quantos', 'Até 8.'],
          quick: ['Escolha rápida', 'Preenche os 8 primeiros, os 5 primeiros, ou {{t:awx_pk_clear}}.'],
          nom: ['Uma escolha', 'A posição, uma amostra, o vídeo e ✕ para tirar.'],
          clip: ['Amostra', 'Ouça 30 segundos.'],
          x: ['Remover', 'Tira da lista.'],
          search: ['Buscar', 'Qualquer música daquele ano.'],
          sort: ['Ordenar', 'Como a lista abaixo é ordenada.'],
          group: ['{{t:awx_pk_suggested}}', 'As que mais combinam vêm primeiro.'],
          row: ['Uma sugestão', 'Os gêneros, o quanto combina com a categoria e os plays. Clique para adicionar ou tirar.'],
          save: ['{{t:awards_save_nominees}}', 'Coloca na cédula.']
        } },
        sum: { title: '{{t:awx_title}}', spots: {
          head: ['O ano num relance', 'Quantas indicações, categorias e artistas, e quem lidera.'],
          toggle: ['Abrir / fechar', 'Mais indicações e vitórias de todos os tempos, e os líderes deste ano.']
        } },
        intro: { title: 'A cerimônia', spots: {
          badge: ['A premiação', 'De qual ano são os prêmios.'],
          dots: ['Progresso', 'Um ponto por categoria.'],
          cats: ['{{t:awards_ceremony_cats}}', 'A lista de categorias: vá a qualquer uma.'],
          sound: ['Som', 'Música e efeitos, liga ou desliga.'],
          close: ['Fechar', 'Sai da premiação. Esc faz o mesmo.'],
          title: ['{{t:awx_title}}', 'A premiação começa com os mais indicados do ano.'],
          slide: ['{{t:awx_cer_before}}', 'Mais indicações de todos os tempos e deste ano.'],
          progress: ['Onde você está', 'Antes da premiação, depois 1 de 6 e assim por diante.'],
          next: ['{{t:awx_cer_start}}', 'Para o primeiro prêmio.']
        } },
        cat: { title: 'Um prêmio', spots: {
          title: ['A categoria', 'O nome, em destaque.'],
          noms: ['Os indicados', 'Todos os indicados, com a capa.'],
          nom: ['Um indicado', 'O título e o artista.'],
          env: ['O envelope', 'O vencedor está dentro.'],
          meet: ['{{t:awx_cer_meet}}', 'Antes, alguns segundos de cada indicado.'],
          open: ['{{t:awards_open_envelope}}', 'Revela o vencedor.'],
          prev: ['Anterior', 'O prêmio anterior. ← faz o mesmo.'],
          progress: ['Contagem', 'Qual prêmio de quantos.'],
          next: ['Próximo', 'O próximo prêmio. → faz o mesmo.']
        } },
        win: { title: 'O vencedor', spots: {
          label: ['Vencedor', 'O envelope foi aberto.'],
          name: ['O vencedor', 'E o artista.'],
          art: ['A capa', 'Com o troféu.'],
          play: ['A música', 'Toca uma amostra; pause ou repita aqui.'],
          next: ['Próximo', 'Para o próximo prêmio.']
        } },
        fin: { title: '{{t:awx_cer_winners}}', spots: {
          grid: ['{{t:awx_cer_winners}}', 'Todos os vencedores da noite.'],
          card: ['Um vencedor', 'A categoria, o título e o artista.'],
          stats: ['Depois da premiação', 'As estatísticas e recordes finais, com as vitórias deste ano somadas.']
        } },
        side: { title: '{{t:awards_ceremony_cats}}', spots: {
          cats: ['{{t:awards_ceremony_cats}}', 'Abre e fecha a lista.'],
          side: ['Todas as categorias', 'Clique numa para ir até ela.']
        } },
        share: { title: '{{t:cer_share_title}}', spots: {
          title: ['{{t:cer_share_title}}', 'Compartilhe sua cerimônia com um link.'],
          body: ['Como funciona', 'Quem tiver o link pode assistir, sem conta.'],
          foot: ['{{t:cer_share_signin}}', 'Para criar o link, você precisa entrar. Depois, copie daqui.']
        } },
        real: { title: '{{t:awards_tab_reallife}}', spots: {
          sub: ['{{t:awards_tab_reallife}}', 'Premiações reais, comparadas com o que você ouve.'],
          shows: ['As premiações', 'Grammys, VMAs, AMAs, iHeartRadio, World Music, Billboard, ARIA, Juno e BRIT.'],
          year: ['O ano', 'Percorra os anos da premiação.'],
          head: ['A premiação', 'O nome e quantas categorias.'],
          sub2: ['Quais plays contam', 'Seus plays durante a temporada daquela premiação.'],
          tally: ['Seus artistas', 'Quantas indicações e vitórias seus artistas tiveram.'],
          card: ['Um artista', 'Todas as indicações e vitórias dele.'],
          plays: ['Plays na temporada', 'Quanto você ouviu na época.'],
          won: ['{{t:awx_rl_won}}', 'Uma vitória.'],
          nomd: ['{{t:awx_rl_nominated}}', 'Uma indicação.'],
          work: ['Pelo quê', 'A música, o álbum ou o vídeo.']
        } }
      },
      howto: {
        setup: { title: 'Preparar um ano', slides: [
          'Escolha o ano.',
          'Abra {{t:awards_configure}}.',
          'As datas que contam.',
          'Vá a um grupo de categorias.',
          'Clique numa categoria para ligar ou desligar.',
          'E alguns ajustes, como amostras em cada indicado.'
        ] },
        gen: { title: 'Indicados num clique', slides: [
          'Aperte {{t:awards_generate}}.',
          'Cada categoria ganha até 8 indicados dos seus plays.',
          'Depois troque os que quiser.'
        ] },
        pick: { title: 'Escolher os indicados você mesmo', slides: [
          'Aperte {{t:awards_change_btn}} (ou {{t:awards_pick_nominees_btn}}) numa categoria.',
          'Primeiro as sugestões, as que mais combinam em cima. Clique para adicionar.',
          'Ou busque qualquer música daquele ano.',
          'Preencha os 8 primeiros de uma vez.',
          'Arraste suas escolhas para ordenar.',
          'Salve.'
        ] },
        win: { title: 'Coroar os vencedores', slides: [
          'Clique num indicado.',
          'Ele fica dourado: é o seu vencedor.',
          'Veja quantas faltam.',
          'Esconda as que você já decidiu.'
        ] },
        view: { title: 'Ver a cédula de cinco jeitos', slides: [
          'Troque a vista aqui.',
          '{{t:awards_view_spotlight}}: o vencedor em destaque, com plays.',
          '{{t:awards_view_tiles}}: capas em grade.',
          '{{t:awards_view_collage}}: uma capa grande e o resto em volta.',
          '{{t:awards_view_reel}}: uma faixa que desliza para o lado.'
        ] },
        cer: { title: 'Assistir à cerimônia', slides: [
          'Aperte {{t:awards_ceremony_btn}}.',
          'Ela começa com os líderes do ano.',
          '{{t:awx_cer_start}}.',
          'Ouça os indicados.',
          'Abra o envelope.',
          'E o vencedor é…',
          'Para o próximo prêmio.',
          'Termina com todos os vencedores da noite.'
        ] },
        share: { title: 'Compartilhar sua cerimônia', slides: [
          'Vá a qualquer categoria pela lista.',
          'Ligue ou desligue o som.',
          'Aperte {{t:awards_share_btn}} na página de Prêmios.',
          'Entre na sua conta e copie o link para enviar.'
        ] },
        real: { title: 'Ver as premiações reais', slides: [
          'Abra {{t:awards_tab_reallife}}.',
          'Escolha uma premiação.',
          'E um ano.',
          'Como seus artistas se saíram.',
          'Cada indicação e vitória, artista por artista.'
        ] }
      },
      options: {
        bar: { title: 'No topo', items: {
          year: ['O ano', 'Cada ano tem sua própria cédula.'],
          config: ['{{t:awards_configure}}', 'Categorias, datas e ajustes.'],
          gen: ['{{t:awards_generate}}', 'Indicados para todas as categorias.'],
          cer: ['{{t:awards_ceremony_btn}}', 'A premiação em tela cheia.'],
          share: ['{{t:awards_share_btn}}', 'Um link para sua cerimônia.']
        } },
        views: { title: '{{t:awards_view_label}}', items: {
          ballot: ['{{t:awards_view_ballot}}', 'Uma lista por categoria.'],
          spotlight: ['{{t:awards_view_spotlight}}', 'O vencedor em destaque, com plays.'],
          tiles: ['{{t:awards_view_tiles}}', 'Capas em grade.'],
          collage: ['{{t:awards_view_collage}}', 'Uma capa grande e o resto em volta.'],
          reel: ['{{t:awards_view_reel}}', 'Uma faixa lateral.']
        } },
        tools: { title: 'A cédula', items: {
          hide: ['{{t:awards_hide_decided}}', 'Só o que falta decidir.'],
          fold: ['{{t:awards_fold_scope_all}} / {{t:awards_fold_scope_pending}}', 'Quais cartões abrem ou recolhem juntos.'],
          onoff: ['Liga / desliga', 'Por categoria.'],
          fav: ['Favorita', 'Marca uma categoria.'],
          playlist: ['{{t:awx_playlist}}', 'Os indicados como playlist.'],
          reorder: ['{{t:awards_reorder}}', 'Muda a ordem dos indicados.']
        } },
        config: { title: '{{t:awards_configure}}', items: {
          elig: ['{{t:awards_elig_window}}', 'As datas que contam.'],
          gemini: ['Chave do Gemini', 'Opcional, {{t:awx_cfg_gemini_hint}}.'],
          credit: ['{{t:awx_cfg_credit}}', 'Os convidados dividem o crédito.'],
          hideplays: ['{{t:awx_cfg_hide_plays}}', 'Sem plays na cédula.'],
          rating: ['{{t:awx_cfg_scores}}', 'Suas notas ao lado dos indicados.'],
          samples: ['{{t:awx_cfg_samples}}', 'Um ♪ em cada indicado.'],
          bulk: ['{{t:awards_enable_all}} / {{t:awards_disable_all}}', 'Todas as categorias de uma vez.'],
          favs: ['Só favoritas', 'Só suas categorias com estrela.']
        } },
        picker: { title: 'Seletor de indicados', items: {
          quick: ['Os 8 primeiros / Top 5 / {{t:awx_pk_clear}}', 'Preenche ou esvazia a lista.'],
          sort: ['Ordenar', 'A ordem das sugestões.'],
          clip: ['♪', 'Uma amostra de cada.']
        } },
        cer: { title: 'Cerimônia', items: {
          cats: ['{{t:awards_ceremony_cats}}', 'Vá a qualquer prêmio.'],
          sound: ['Som', 'Liga ou desliga.'],
          meet: ['{{t:awx_cer_meet}}', 'Ouça cada indicado.'],
          open: ['{{t:awards_open_envelope}}', 'Revela o vencedor.']
        } },
        real: { title: '{{t:awards_tab_reallife}}', items: {
          shows: ['Premiações', 'Grammys, VMAs, AMAs, iHeartRadio, World Music, Billboard, ARIA, Juno, BRIT.']
        } }
      },
      challenges: {
        'aw.config': ['Abra {{t:awards_configure}}', 'No topo de {{t:awards_tab_mygrammys}}.'],
        'aw.gen': ['Gere indicados', '{{t:awards_generate}}.'],
        'aw.pick': ['Abra o seletor de indicados', '{{t:awards_change_btn}} em qualquer categoria.'],
        'aw.win': ['Coroe um vencedor', 'Clique num indicado.'],
        'aw.view': ['Experimente outra vista', '{{t:awards_view_spotlight}}, {{t:awards_view_tiles}}, {{t:awards_view_collage}} ou {{t:awards_view_reel}}.'],
        'aw.cer': ['Comece a cerimônia', '{{t:awards_ceremony_btn}}.'],
        'aw.reveal': ['Abra um envelope', 'Na cerimônia.'],
        'aw.real': ['Abra {{t:awards_tab_reallife}}', 'A segunda aba.']
      },
      quiz: {
        q1: ['Como você escolhe um vencedor?',
          ['Aperte {{t:awards_ceremony_btn}}', 'Arraste para o topo', 'Clique no indicado na cédula'],
          'Um clique num indicado o coroa; outro clique desfaz.'],
        q2: ['O que {{t:awards_generate}} faz?',
          ['Preenche cada categoria com indicados dos seus plays', 'Escolhe os vencedores por você', 'Começa a cerimônia'],
          'Ele escolhe indicados; os vencedores são sempre você quem escolhe.'],
        q3: ['Quem pode assistir a uma cerimônia que você compartilha?',
          ['Só você', 'Qualquer pessoa com o link, sem conta', 'Só quem está logado'],
          'Você entra na conta para criar o link; quem abrir pode assistir.']
      },
      tips: [
        'Experimente a vista {{t:awards_view_collage}} em {{t:awards_tab_mygrammys}}: cada categoria como um mural de capas.',
        'Na cerimônia, {{t:awx_cer_meet}} toca alguns segundos de cada indicado antes de abrir o envelope.',
        '{{t:awards_tab_reallife}} mostra como seus artistas se saíram no Grammy, no VMA, no BRIT e mais.',
        'No seletor de indicados, «Os 8 primeiros» preenche a lista com os que mais combinam num clique.',
        'Marque suas categorias favoritas com estrela e ligue só elas para um ano rápido.'
      ]
    },
    soundtrack: {
      title: '{{t:nav_soundtrack}}',
      promise: 'Um ano, um mês, uma semana, um dia ou tudo o que você ouviu contado como uma história, slide a slide com música, e compartilhado como vídeo.',
      scenes: {
        top: { title: 'Capítulo 1: o período', spots: {
          period: ['{{t:st_period_year}} / {{t:st_period_month}} / {{t:st_period_alltime}}', 'Qual história contar.'],
          nav: ['Qual', 'Vá para o ano ou mês anterior ou seguinte, ou clique no nome para escolher um.'],
          story: ['{{t:st_story_play_all}}', 'Seu período como a trilha sonora da sua vida, faixa por faixa, para assistir e compartilhar.'],
          week: ['{{t:st_story_week}}', 'A semana passada como um programa de paradas, em contagem regressiva até o seu #1. Também no menu ⋮ da parada semanal.'],
          day: ['{{t:st_story_day}}', 'Ontem como uma apresentação curta. O {{t:dy_recap}} da aba {{t:nav_daily}} toca qualquer dia.'],
          replay: ['{{t:st_replay_title}}', 'Leva ao replay dos seus artistas top, semana a semana.'],
          share: ['{{t:st_share_btn}}', 'Compartilhe a apresentação (um vídeo, ou cada slide como imagem) ou um card.'],
          hero: ['O período', 'O nome, sobre um mural das capas que você ouviu.'],
          mosaic: ['As capas', 'Os álbuns do período.'],
          stats: ['Cinco números', '{{t:st_stat_plays}}, {{t:st_stat_days}}, {{t:st_stat_artists}}, {{t:st_stat_new_discoveries}} e {{t:st_stat_peak_day}}.'],
          stat: ['Escolha um número', 'A faixa abaixo muda junto: cada play, cada dia, cada artista, suas descobertas ou seu dia de pico.'],
          reel: ['A faixa', 'Arraste para percorrer. Clique num cartão para Spotify, uma playlist, o player ou uma busca.'],
          pl: ['{{t:pl_section_btn}}', 'Salva o que a faixa mostra como playlist.']
        } },
        artist: { title: '{{t:st_featured_label}}', spots: {
          name: ['Seu artista #1', 'O artista que você mais ouviu.'],
          count: ['Quanto', 'Os plays e a parte do total.'],
          big: ['Um número grande', 'Sua maior sequência de músicas dele seguidas.'],
          favs: ['Favoritos', 'O álbum e a música dele que você mais ouviu, com suas sequências.'],
          stats: ['Mais números', 'Dia mais ouvido, sequência de dias, dias, músicas e álbuns, horário de pico.']
        } },
        tops: { title: '{{t:st_ch_top_name}}', spots: {
          head: ['Sua música', 'A música do período, e seu artista.'],
          songs: ['{{t:st_top_songs}}', 'Uma fileira de capas para passar.'],
          center: ['A da frente', 'A posição e os plays. Clique para abrir a janela.'],
          prev: ['Voltar', 'A anterior.'],
          next: ['Próxima', 'A seguinte. Arrastar ou deslizar também funciona.'],
          count: ['Posição e plays', 'Da que está na frente.'],
          artists: ['{{t:st_top_artists}}', 'O mesmo, para artistas.'],
          albums: ['{{t:st_top_albums}}', 'E para álbuns.']
        } },
        no1: { title: '{{t:d100_no1_title}}', spots: {
          head: ['Quantos', 'Números um diferentes na sua parada semanal, e o que ficou mais tempo no topo.'],
          seg: ['{{t:sx_cmp_type_songs}} / {{t:sx_cmp_type_artists}} / {{t:sx_cmp_type_albums}}', 'De qual parada são os #1.'],
          sum: ['No total', 'Quantas vezes o #1 mudou.'],
          strip: ['A linha do tempo', 'Cada reinado como um bloco; os mais longos, mais largos.'],
          row: ['Um #1', 'Quando chegou lá e quanto tempo ficou.'],
          more: ['Ver todos', 'A lista completa.']
        } },
        activity: { title: '{{t:st_activity_title}}', spots: {
          head: ['Seu mês mais barulhento', 'O mês com mais plays.'],
          chart: ['Mês a mês', 'Os plays de cada mês e a mudança em relação ao anterior.'],
          bar: ['Um mês', 'Clique para ver os plays e o artista top daquele mês.']
        } },
        loyalty: { title: '{{t:st_loyalty_title}}', spots: {
          head: ['Quem voltou', 'Seu top 10 de artistas do ano passado: ainda no top 10 (um ponto), ainda no top 100 (meio ponto) ou ficaram fora.'],
          ring: ['A pontuação', 'Com um nome: de {{t:st_loyalty_explorer}} a {{t:st_loyalty_die_hard}}.'],
          row: ['{{t:st_loyalty_artists_title}}', 'Os artistas que ficaram, com as músicas top.'],
          next: ['Mais', 'Deslize a fileira.']
        } },
        new: { title: '{{t:st_discoveries_title}}', spots: {
          head: ['Quantos', 'Artistas que você ouviu pela primeira vez, e o que você mais ouviu.'],
          bubbles: ['As bolhas', 'Seus artistas novos flutuam. Os maiores você ouviu mais.'],
          bubble: ['Um artista', 'Clique para abrir a história dele.']
        } },
        pop: { title: 'Uma nova descoberta', spots: {
          nav: ['Anterior / próxima', 'Percorra todas as suas descobertas.'],
          name: ['O artista', 'E quando você o encontrou.'],
          meta: ['Encontrado', 'O dia em que você o encontrou e a posição no período.'],
          play: ['{{t:st_am_play}}', 'Ouça.'],
          links: ['Spotify, YouTube, Last.fm', 'Ache em outro lugar.'],
          share: ['{{t:st_am_share}}', 'Uma imagem desta descoberta.'],
          stats: ['Números', 'Plays, dias, sequência e álbuns.'],
          goal: ['{{t:st_am_goal_title}}', 'Quanto falta para a sua próxima posição top.'],
          close: ['Fechar', 'Esc faz o mesmo.']
        } },
        mil: { title: '{{t:st_ch_ms_name}}', spots: {
          head: ['A grande marca', 'O maior total que você passou, e com qual música.'],
          overall: ['{{t:st_milestones_title}}', 'Cada número redondo de plays, e a música que o marcou.'],
          artist: ['{{t:st_artist_milestones_title}}', 'Números redondos de cada artista.'],
          toggle: ['Mais', 'Mostra os próximos 25.']
        } },
        streaks: { title: '{{t:st_streaks_title}}', spots: {
          head: ['Sua maior', 'Sua maior sequência de dias com música.'],
          cards: ['Três cartões', 'Dias com música, sua melhor sequência e sua maior pausa. Toque num para ver detalhes.'],
          detail: ['Detalhes', 'Do cartão que você tocou.'],
          cal: ['Cada dia', 'Um calendário do período, colorido por sequência.'],
          chips: ['Em resumo', 'Quantas semanas tiveram música.'],
          entity: ['Um artista, álbum, música', 'Mais dias seguidos com o mesmo.']
        } },
        grammys: { title: '{{t:st_aw_title}}', spots: {
          head: ['Vencedores', 'Seus artistas top que ganharam seus prêmios ou prêmios reais.'],
          grid: ['Os vencedores', 'Um cartão por artista.'],
          card: ['Um artista', 'As vitórias. Clique para ver.']
        } },
        end: { title: 'Os dois últimos capítulos', spots: {
          replay: ['{{t:st_replay_btn}}', 'Seus 5 artistas top numa corrida, semana a semana.'],
          share: ['{{t:st_card_open}}', 'Cria uma imagem da sua trilha sonora.']
        } },
        replay: { title: '{{t:st_replay_title}}', spots: {
          canvas: ['A corrida', 'Os 5 artistas top da semana e seus plays.'],
          speed: ['Velocidade', 'Mais devagar ou mais rápido.'],
          prev: ['Semana anterior', 'Um passo para trás.'],
          pause: ['Play / pausa', 'Para ou continua.'],
          next: ['Semana seguinte', 'Um passo à frente.'],
          stop: ['{{t:st_replay_stop}}', 'Encerra o replay.']
        } },
        story: { title: '{{t:st_story_play_all}}', spots: {
          bars: ['Slides', 'Uma linha por slide; elas enchem enquanto ele avança sozinho.'],
          rate: ['Velocidade', '0.75×, 1× ou 1.5×: a rapidez com que avança.'],
          sound: ['Som', 'Música ligada ou desligada. Cada slide toca uma música do seu período.'],
          pause: ['Pausar', 'Ou segure a tela. Espaço também.'],
          close: ['Fechar', 'Volta à página. Esc ou deslizar para baixo também.'],
          share: ['{{t:sf_share}}', 'Abre {{t:sf_share_title}}: escolha os slides e salve um vídeo ou imagens.']
        } },
        week: { title: 'A trilha sonora de uma semana', spots: {
          bars: ['Slides', 'Sua semana como um programa de paradas: quanto você ouviu, a contagem regressiva do #10 e depois o seu #1.'],
          act: ['{{t:sf_top_pl_btn}}', 'Alguns slides têm um botão. Este cria uma playlist com as músicas top da semana.'],
          share: ['{{t:sf_share}}', 'A mesma tela de compartilhar de um ano.']
        } },
        share: { title: '{{t:sf_share_title}}', spots: {
          title: ['{{t:sf_title_label}}', 'O nome na capa. Escolha um, ou {{t:sf_title_own}} para escrever o seu.'],
          link: ['{{t:sf_link_title}}', 'Um link que toca a apresentação com a música para qualquer pessoa. Entre com o Google para criar um.'],
          on: ['{{t:sf_in_video}}', 'Os slides do seu vídeo, em ordem. Os melhores já estão dentro.'],
          tools: ['{{t:sf_pick_best}} / {{t:sf_pick_order}} / {{t:sf_pick_clear}}', 'Volta aos sugeridos, coloca todos em ordem ou começa do zero.'],
          tile: ['Um slide', 'Arraste para mudar de lugar. Clique nele, ou arraste para baixo, para tirar. No celular: segure e arraste.'],
          off: ['{{t:sf_more_slides}}', 'Os que ficaram de fora. Clique em um para adicionar, ou arraste para cima até um lugar. {{t:sf_pick_all}} adiciona todos.'],
          close: ['Fechar', 'Volta à apresentação. Sua escolha fica salva para a próxima vez.']
        } },
        export: { title: 'Salvar e compartilhar', spots: {
          speed: ['{{t:sf_speed}}', '{{t:sf_speed_short}}, {{t:sf_speed_normal}} ou {{t:sf_speed_long}}: quanto tempo cada slide fica.'],
          len: ['{{t:sf_length}}', 'Quanto o vídeo dura, até 3 minutos.'],
          make: ['{{t:sf_make_video}}', 'Cria um vídeo MP4. Depois {{t:sf_share_video}} no celular, ou {{t:sf_download_video}} no computador.'],
          music: ['{{t:sf_music_title}}', 'O vídeo não tem som. Copie a música e adicione no Instagram: um story até 60 segundos, um Reel se for mais longo.'],
          each: ['{{t:sf_music_each}}', 'A música de cada slide, para postar os slides como imagens.'],
          cliplen: ['{{t:sf_clip_len}}', 'Para os vídeos de slides abaixo: de 5 a 30 segundos cada.'],
          clips: ['{{t:sf_save_vids}}', 'Um vídeo curto por slide. O botão ao lado salva só o slide em que você estava.'],
          images: ['{{t:sf_save_images}}', 'Cada slide como imagem. O botão ao lado salva só o slide em que você estava.']
        } },
        card: { title: '{{t:st_card_title}}', spots: {
          preview: ['Prévia', 'Como a imagem vai ficar.'],
          tpl: ['Design', 'Recap, Wrapped, Collage, Minimal ou Poster.'],
          pal: ['Paleta', 'As cores do app, seis paletas fixas ou a capa.'],
          fmt: ['{{t:ig_format}}', '{{t:sh_fmt_post}}, {{t:sh_fmt_portrait}} ou {{t:sh_fmt_story}}.'],
          art: ['Mostrar / esconder', 'Capas, números, dia de pico, artistas top, músicas top, rodapé.'],
          src: ['Origem das imagens', 'De onde vêm as capas.'],
          topn: ['Entradas', 'Quantos artistas e músicas top.'],
          copy: ['Copiar', 'Copia a imagem para colar onde quiser.'],
          dl: ['Baixar', 'Salva a imagem.']
        } }
      },
      howto: {
        period: { title: 'Escolher um ano, um mês ou tudo', slides: [
          'Escolha {{t:st_period_year}}, {{t:st_period_month}} ou {{t:st_period_alltime}}.',
          '{{t:st_period_month}}: a história de um mês.',
          '{{t:st_period_alltime}}: toda a sua história.',
          'Vá para outro ano ou mês.'
        ] },
        story: { title: '{{t:st_story_play_all}}', slides: [
          'Aperte o botão de tocar no topo.',
          'Ele avança sozinho, slide a slide, com música.',
          'Toque à direita para avançar e à esquerda para voltar; segure para pausar.',
          'Mude a velocidade.',
          'Ligue ou desligue a música.',
          '{{t:sf_share}} abre a tela de compartilhar. Feche quando quiser.'
        ] },
        short: { title: 'Tocar a semana passada ou ontem', slides: [
          'Aperte {{t:st_story_week}} para a semana passada…',
          '…ou {{t:st_story_day}} para ontem.',
          'Uma semana toca como um programa de paradas, em contagem regressiva até o seu #1.',
          'Alguns slides têm um botão, como uma playlist da semana.',
          '{{t:sf_share}} funciona igual ao de um ano.'
        ] },
        edit: { title: 'Escolher os seus slides', slides: [
          'Na apresentação, aperte {{t:sf_share}}.',
          'Escolha um nome para a capa.',
          '{{t:sf_in_video}}: os slides do seu vídeo, em ordem.',
          'Arraste um slide para mudar de lugar; clique nele para tirar.',
          'Clique em um de {{t:sf_more_slides}} para adicionar.',
          'Ou recomece: {{t:sf_pick_best}}, {{t:sf_pick_order}} ou {{t:sf_pick_clear}}.'
        ] },
        video: { title: 'Criar um vídeo e compartilhar', slides: [
          'Escolha uma velocidade.',
          'Veja a duração: até 60 segundos cabe num story, até 3 minutos num Reel.',
          'Aperte {{t:sf_make_video}}. Depois compartilhe pelo celular ou baixe no computador.',
          'O vídeo não tem som: copie a música e adicione no Instagram.',
          'Ou salve cada slide como um vídeo curto…',
          '…ou como imagens.',
          'Ou mande para os amigos um link que toca com música.'
        ] },
        read: { title: 'Ler o primeiro capítulo', slides: [
          'O período, sobre as capas.',
          'Escolha um dos cinco números.',
          'A faixa mostra o que aquele número conta.',
          'Salve a faixa como playlist.',
          'Depois, seu artista #1.'
        ] },
        tops: { title: 'Seus tops e seus números um', slides: [
          'Suas músicas top, bem na frente.',
          'Passe por elas.',
          'Números um: músicas, artistas ou álbuns.',
          'Cada #1 e quanto tempo ficou.',
          'Mês a mês: clique num mês.'
        ] },
        discover: { title: 'Conhecer seus artistas novos', slides: [
          'Seus artistas novos flutuam.',
          'Clique num.',
          'A história dele: quando você o encontrou e quanto você ouve.',
          'O quanto ele está perto do seu top.',
          'Percorra os outros.'
        ] },
        replay: { title: 'Rever seu ano', slides: [
          'Aperte {{t:st_replay_title}} no topo…',
          '…ou {{t:st_replay_btn}} perto do fim.',
          'Seus 5 top, semana a semana.',
          'Pause, ou avance uma semana por vez.',
          'Mude a velocidade.'
        ] },
        share: { title: 'Compartilhar sua trilha sonora', slides: [
          'Aperte {{t:st_share_btn}} e depois {{t:st_share_card}} (ou {{t:st_card_open}} no fim).',
          'Escolha um design.',
          'E uma paleta.',
          'E um formato.',
          'Baixe ou copie.'
        ] }
      },
      options: {
        period: { title: 'Período', items: {
          year: ['{{t:st_period_year}} / {{t:st_period_month}} / {{t:st_period_alltime}}', 'Qual história.'],
          nav: ['Anterior / próximo', 'Outro ano ou mês.']
        } },
        chapters: { title: 'Os capítulos', items: {
          year: ['1. {{t:nav_soundtrack}}', 'O período, cinco números e a faixa.'],
          artist: ['2. {{t:st_featured_label}}', 'Seu artista #1.'],
          tops: ['3. {{t:st_ch_top_name}}', 'Suas músicas, artistas e álbuns top.'],
          no1: ['4. {{t:d100_no1_title}}', 'Cada #1 (só ano e mês).'],
          activity: ['5. {{t:st_activity_title}}', 'Mês a mês (ou dia a dia).'],
          loyalty: ['6. {{t:st_loyalty_title}}', 'Quem voltou.'],
          new: ['7. {{t:st_discoveries_title}}', 'Artistas novos.'],
          mil: ['8. {{t:st_ch_ms_name}}', 'Números redondos passados.'],
          streaks: ['9. {{t:st_streaks_title}}', 'Dias seguidos.'],
          awards: ['10. {{t:st_aw_title}}', 'Seus vencedores.'],
          replay: ['11. {{t:st_replay_title}}', 'O ano como corrida (só ano).'],
          share: ['12. {{t:st_card_title}}', 'Uma imagem para compartilhar.']
        } },
        tools: { title: 'No caminho', items: {
          stat: ['Os cinco números', 'Cada um muda a faixa.'],
          pl: ['{{t:pl_section_btn}}', 'A faixa como playlist.'],
          no1: ['{{t:d100_no1_title}}', 'Músicas, artistas ou álbuns.'],
          more: ['Ver mais', 'Listas de marcas maiores.'],
          speed: ['Velocidade do replay', 'Mais devagar ou mais rápido.']
        } },
        film: { title: 'A apresentação', items: {
          rate: ['Velocidade ao assistir', '0.75×, 1× ou 1.5×.'],
          sound: ['Som', 'Música ligada ou desligada.'],
          title: ['{{t:sf_title_label}}', 'O nome na capa.'],
          speed: ['{{t:sf_speed}}', 'Quanto tempo cada slide fica no vídeo.'],
          cliplen: ['{{t:sf_clip_len}}', 'De 5 a 30 segundos.']
        } },
        card: { title: '{{t:st_card_title}}', items: {
          tpl: ['Design', 'Cinco designs.'],
          pal: ['Paleta', 'Oito conjuntos de cores.'],
          fmt: ['{{t:ig_format}}', '1:1, 4:5 ou 9:16.'],
          art: ['Capas', 'Ligado ou desligado, e a origem.'],
          topn: ['Entradas', 'Quantas na lista.'],
          copy: ['Copiar / Baixar', 'Leve a imagem.']
        } }
      },
      challenges: {
        'st.period': ['Troque para {{t:st_period_month}} ou {{t:st_period_alltime}}', 'No canto superior esquerdo.'],
        'st.nav': ['Vá para outro ano ou mês', 'As setas ao lado do nome.'],
        'st.story': ['{{t:st_story_play_all}}', 'O botão de tocar no topo.'],
        'st.stat': ['Escolha outro dos cinco números', 'No capítulo 1.'],
        'st.no1': ['Veja os #1 de artistas ou álbuns', 'Em {{t:d100_no1_title}}.'],
        'st.bubble': ['Abra uma nova descoberta', 'Clique numa bolha em {{t:st_discoveries_title}}.'],
        'st.replay': ['Toque o histórico', '{{t:st_replay_title}}.'],
        'st.card': ['Abra a janela de compartilhar', '{{t:st_share_btn}}.'],
        'st.short': ['Toque a semana passada ou ontem', '{{t:st_story_week}} ou {{t:st_story_day}}, ao lado do botão de tocar.'],
        'st.edit': ['Mude os slides do seu vídeo', '{{t:sf_share}}, dentro da apresentação.'],
        'st.video': ['Salve um vídeo ou as imagens', 'No fim de {{t:sf_share_title}}.']
      },
      quiz: {
        q1: ['O que muda quando você clica num dos cinco números?',
          ['O período', 'A faixa embaixo deles', 'Seu tema'],
          'Cada número enche a faixa com o que ele conta: cada play, cada dia, cada artista e assim por diante.'],
        q2: ['Como você toca seu ano faixa por faixa?',
          ['Rolando rápido', 'Abrindo {{t:st_card_title}}', 'Apertando o botão de tocar no topo'],
          '{{t:st_story_play_all}} toca em tela cheia, faixa por faixa.'],
        q3: ['Onde você vê como é um artista que acabou de encontrar?',
          ['Clicando na bolha dele em {{t:st_discoveries_title}}', 'Em {{t:st_streaks_title}}', 'Na faixa'],
          'Cada bolha abre a história daquele artista: como você o encontrou, os plays e sua próxima meta.']
      },
      tips: [
        '{{t:st_story_play_all}} toca seu ano como a trilha sonora da sua vida, faixa por faixa, e {{t:sf_share}} faz dele um vídeo para os stories do Instagram.',
        'Em {{t:st_discoveries_title}}, clique numa bolha para ver como você encontrou aquele artista: a música, o dia e o que tocava logo antes.',
        'Clique em {{t:st_stat_peak_day}} no capítulo 1 e a faixa mostra cada música do seu dia mais ouvido.',
        '{{t:st_replay_title}} põe seus 5 artistas top para correr pelo ano, semana a semana.',
        'A imagem para compartilhar tem cinco designs. Experimente Wrapped como story 9:16.'
      ]
    },
    dank100: {
      title: '{{t:d100_title}}',
      promise: 'Uma parada semanal compartilhada, feita com as paradas de todo mundo: leia, acompanhe a trajetória de uma música e envie a sua semana.',
      scenes: {
        top: { title: 'A parada', spots: {
          title: ['{{t:d100_title}}', 'As paradas semanais de todo mundo somadas numa parada só de 100.'],
          signin: ['Entrar', 'Só é preciso para enviar a sua semana. Qualquer pessoa pode ver a parada.'],
          week: ['Qual semana', 'Escolha na lista qualquer parada até agora.'],
          prev: ['{{t:d100_prev_week}}', 'Uma parada para trás.'],
          next: ['{{t:d100_next_week}}', 'Uma parada para frente.'],
          from: ['Ouvintes', 'De quantas pessoas vieram as semanas desta parada.'],
          seg: ['{{t:d100_type_songs}} / {{t:d100_type_artists}} / {{t:d100_type_albums}}', 'Três paradas toda semana.'],
          export: ['{{t:d100_export}}', 'A parada como playlist para copiar para o seu app de música.'],
          share: ['{{t:d100_share}}', 'Salva uma imagem do top 10 (no celular, compartilha).'],
          cols: ['As colunas', '{{t:d100_col_pts}}, {{t:d100_col_l}}, {{t:d100_col_lw}}, {{t:d100_col_pk}} e {{t:d100_col_wk}}.'],
          row: ['Uma linha', 'Clique para abrir a trajetória dela na parada.'],
          pos: ['Posição', 'A posição nesta semana.'],
          move: ['Movimento', 'Subiu ou caiu desde a semana passada, ou uma etiqueta se é nova ou voltou.'],
          pts: ['{{t:d100_col_pts}}', 'Os pontos de todos somados: 100 pelo #1 de um ouvinte, até 1 pelo #100 dele.'],
          l: ['{{t:d100_col_l}}', 'Quantas pessoas tinham ela na parada.'],
          lw: ['{{t:d100_col_lw}}', 'A posição na semana passada (– se não estava).'],
          pk: ['{{t:d100_col_pk}}', 'A melhor posição até hoje.'],
          wk: ['{{t:d100_col_wk}}', 'Semanas na parada no total.'],
          acts: ['Ouvir', 'Uma amostra, Spotify ou YouTube.']
        } },
        run: { title: 'Uma trajetória na parada', spots: {
          row: ['A linha aberta', 'Clique de novo para fechar.'],
          plot: ['A linha', 'A posição semana a semana, com o #1 no topo. Um buraco é uma semana fora da parada.'],
          story: ['Numa frase', 'Onde começou, a melhor posição e há quanto tempo está lá.'],
          ribbon: ['Totais', 'O pico, semanas em #1 e semanas no top 3, 5, 10 ou 40.'],
          chip: ['Um total', 'Toque para destacar só essas semanas abaixo.'],
          boxes: ['Cada semana', 'Um quadrinho por semana na parada, com a posição.'],
          box: ['Uma semana', 'Clique para ver a parada daquela semana.']
        } },
        week: { title: 'A parada de uma semana', spots: {
          head: ['A semana', 'Qual semana e qual parada.'],
          item: ['O top 30', 'A que você tinha aberta aparece destacada.'],
          link: ['A semana inteira', 'Abre a parada completa daquela semana na página.'],
          close: ['Fechar', 'Volta para a trajetória.']
        } },
        no1: { title: '{{t:d100_no1_title}}', spots: {
          head: ['{{t:d100_no1_title}}', 'Cada #1 da parada que você escolheu acima.'],
          sum: ['No total', 'Quantos reinados e quantos #1 diferentes.'],
          strip: ['A linha do tempo', 'Cada reinado é um bloco: quanto mais durou, mais largo.'],
          row: ['Um #1', 'A semana em que chegou lá e quanto tempo ficou. Clique para ver aquela semana.'],
          back: ['{{t:d100_no1_back}}', 'Já tinha sido #1 antes.'],
          more: ['Ver todos', 'A lista completa.']
        } },
        recs: { title: '{{t:d100_rec_title}}', spots: {
          grid: ['Os recordes', 'Quinze recordes de todas as paradas até agora.'],
          rec: ['Um recorde', '{{t:d100_rec_at1}}, {{t:d100_rec_debut}}, {{t:d100_rec_jump}} e mais.'],
          k: ['Qual recorde', 'O que ele conta.'],
          v: ['O número', 'O que precisa ser batido.'],
          who: ['De quem é', 'A música, o artista ou o álbum.']
        } },
        entry: { title: '{{t:d100_entry_title}}', spots: {
          soon: ['{{t:d100_soon_title}}', 'Qual semana é contada agora e o dia em que sai.'],
          entries: ['Suas semanas', 'A semana passada (enquanto ainda dá para enviar) e esta semana.'],
          last: ['{{t:d100_week_last}}', 'A semana que está para ser contada.'],
          note: ['Última chance', 'O dia em que fecha.'],
          preview: ['{{t:d100_preview}}', 'O que você enviaria: a sua própria parada daquela semana.'],
          send: ['{{t:d100_send}}', 'Adiciona a sua semana. Aperte de novo para atualizar, ou retire.'],
          year: ['{{t:d100_year_title}}', 'Suas paradas de todas as semanas desde 2 de janeiro, de uma vez (até 30 de novembro).'],
          yearbtn: ['{{t:d100_year_btn}}', 'Envia todas.'],
          auto: ['Automático', 'Ative em {{t:set_title}} e a sua semana é enviada sozinha todo domingo.'],
          how: ['{{t:d100_how_title}}', 'Pontos, semanas e privacidade em quatro linhas.']
        } }
      },
      howto: {
        read: { title: 'Leia a parada', slides: [
          'A posição nesta semana.',
          'Subiu ou caiu desde a semana passada.',
          '{{t:d100_col_pts}}: 100 pelo #1 de um ouvinte, 1 pelo #100 dele, tudo somado.',
          'Quantos ouvintes tinham ela.',
          'A melhor posição, e depois as semanas na parada.',
          'Clique numa linha para abrir a trajetória.'
        ] },
        run: { title: 'Acompanhe uma trajetória', slides: [
          'A posição semana a semana.',
          'Toque num total para destacar essas semanas.',
          'Clique numa semana…',
          '…para ver a parada daquela semana.',
          'Ou abra a semana inteira.'
        ] },
        weeks: { title: 'Volte no tempo', slides: [
          'Escolha uma semana na lista…',
          '…ou ande uma semana de cada vez.',
          'Ou clique num #1 para ir até a semana dele.',
          'Mude para {{t:d100_type_artists}} ou {{t:d100_type_albums}}…',
          '…para ver as outras duas paradas.'
        ] },
        join: { title: 'Envie a sua semana', slides: [
          'Entre com o Google, com a sua própria biblioteca conectada (a demo não pode enviar).',
          'A semana passada mostra a sua parada.',
          'Aperte {{t:d100_send}}.',
          'É novo por aqui? Envie o seu ano inteiro de uma vez.',
          'Ou deixe que seja enviada sozinha todo domingo.',
          'A parada sai na segunda.'
        ] },
        share: { title: 'Leve com você', slides: [
          '{{t:d100_export}}: a parada como playlist.',
          '{{t:d100_share}}: uma imagem do top 10.',
          'Os dois funcionam também nas outras duas paradas.'
        ] }
      },
      options: {
        chart: { title: 'A parada', items: {
          type: ['{{t:d100_type_songs}} / {{t:d100_type_artists}} / {{t:d100_type_albums}}', 'Qual parada.'],
          week: ['Semana', 'A parada mais recente, ou qualquer anterior.'],
          cols: ['Colunas', '{{t:d100_col_pts}}, {{t:d100_col_l}}, {{t:d100_col_lw}}, {{t:d100_col_pk}}, {{t:d100_col_wk}}.'],
          acts: ['Ouvir', 'Amostra, Spotify, YouTube.']
        } },
        tools: { title: 'Pelo caminho', items: {
          run: ['Uma trajetória', 'Clique numa linha; depois num quadrinho para aquela semana.'],
          more: ['Ver tudo', 'Cada #1 e as 100 posições.'],
          export: ['{{t:d100_export}}', 'As músicas como estão; duas músicas por artista ou álbum.'],
          share: ['{{t:d100_share}}', 'Uma imagem do top 10.']
        } },
        entry: { title: 'Seu envio', items: {
          send: ['{{t:d100_send}}', 'Até o domingo depois da semana (UTC).'],
          back: ['{{t:d100_take_back}}', 'Retira o seu envio enquanto a semana estiver aberta.'],
          year: ['{{t:d100_year_btn}}', 'Todas as semanas desde 2 de janeiro, até 30 de novembro.'],
          auto: ['{{t:d100_auto}}', 'Em {{t:set_title}}.']
        } }
      },
      challenges: {
        'd1.week': ['Veja outra semana', 'As setas ou a lista acima da parada.'],
        'd1.type': ['Mude para {{t:d100_type_artists}} ou {{t:d100_type_albums}}', 'Ao lado da semana.'],
        'd1.run': ['Abra uma trajetória', 'Clique em qualquer linha.'],
        'd1.box': ['Abra uma semana a partir de uma trajetória', 'Clique num quadrinho embaixo de uma linha aberta.'],
        'd1.no1': ['Abra um #1', 'Em {{t:d100_no1_title}}, embaixo da parada.'],
        'd1.export': ['{{t:d100_export}}', 'Acima da parada.'],
        'd1.share': ['{{t:d100_share}}', 'Acima da parada.']
      },
      quiz: {
        q1: ['Como uma música ganha pontos?',
          ['Um ponto por play', 'Pela posição na parada de cada ouvinte', 'Por quantos ouvintes ela tem'],
          'O #1 de um ouvinte dá 100 pontos, o #2 dá 99… então cada ouvinte conta igual, não importa quanto ele ouça.'],
        q2: ['Quando sai a parada de uma semana?',
          ['Na sexta', 'Na segunda, depois que os envios fecham no domingo', 'No fim do mês'],
          'As semanas vão de sexta a quinta (UTC), os envios ficam abertos até domingo e a parada sai na segunda.'],
        q3: ['O que as outras pessoas veem do que você enviou?',
          ['A sua parada inteira', 'O seu top 10', 'Nada: só a parada somada é pública'],
          'Só a parada somada é pública. Ninguém vê o que você enviou.']
      },
      tips: [
        'Clique em qualquer quadrinho da trajetória de uma música para ver a parada inteira daquela semana.',
        'Em {{t:d100_no1_title}} cada reinado é um bloco: os mais largos duraram mais.',
        '{{t:d100_export}} transforma a parada numa playlist, com duas músicas por artista ou álbum.',
        '{{t:d100_title}} tem três paradas toda semana: músicas, artistas e álbuns.'
      ]
    },
    worldcharts: {
      title: '{{t:wc_title}}',
      promise: 'As paradas reais da Billboard, do Spotify e do YouTube, com as suas próprias reproduções em cada linha: veja quais sucessos você conhece, volte no tempo e ache os que você perdeu.',
      scenes: {
        top: { title: 'A página', spots: {
          title: ['{{t:wc_title}}', 'Paradas reais do mundo, ao lado do que você ouve.'],
          menu: ['As paradas', 'Três da Billboard, duas do Spotify e uma do YouTube. Cada botão mostra de onde ela vem.'],
          pick: ['A que você está vendo', 'Ganha as cores da sua fonte.'],
          week: ['Qual semana', 'Só nas paradas da Billboard: escolha qualquer dia e você vê a parada daquela semana.'],
          prev: ['{{t:d100_prev_week}}', 'Uma semana para trás.'],
          next: ['{{t:d100_next_week}}', 'Uma semana para frente.'],
          yourweek: ['{{t:wc_your_week}}', 'Abre a sua própria parada semanal dos mesmos dias.'],
          source: ['Fonte', 'De onde vem a parada e a data dela. O link abre o original.'],
          share: ['{{t:d100_share}}', 'Uma imagem do top 10, com as suas reproduções.'],
          sum: ['Quantas você conhece', 'Quantas da parada você já ouviu.'],
          filter: ['{{t:wc_filter_all}} / {{t:wc_filter_known}} / {{t:wc_filter_new}}', 'Mostra todas as linhas, só as que você conhece ou só as novas.'],
          range: ['{{t:wc_range_all}} / {{t:wc_range_week}}', 'Quais reproduções contam: todas ou só as dos últimos 7 dias.'],
          cols: ['As colunas', 'Os números de cada fonte: semana passada, pico e semanas na Billboard, streams no Spotify, visualizações no YouTube.'],
          row: ['Uma linha', 'Clique numa música que você conhece para abrir a janela dela.'],
          pos: ['Posição', 'O lugar dela na parada.'],
          move: ['Movimento', 'Subiu ou desceu desde a parada anterior, ou uma marca de entrada nova ou de volta.'],
          tag: ['Suas reproduções', 'Quantas vezes você ouviu, ou {{t:wc_new_to_you}}.'],
          acts: ['Ouvir', 'Uma amostra, Spotify ou YouTube.']
        } },
        past: { title: 'Uma semana do passado', spots: {
          week: ['A semana', 'Toda Hot 100 desde 1958, toda Billboard 200 desde 1963 e a Global 200 desde 2020.'],
          prev: ['{{t:d100_prev_week}}', 'Uma semana para trás.'],
          next: ['{{t:d100_next_week}}', 'Uma semana para frente.'],
          latest: ['{{t:wc_latest}}', 'Volta para a parada mais nova.'],
          yourweek: ['{{t:wc_your_week}}', 'A sua parada semanal dos dias que a Billboard contou.'],
          source: ['A data', 'A data da própria parada.'],
          sum: ['Naquela semana', 'Quantas você ouviu nos dias que aquela parada contou.'],
          range: ['{{t:wc_range_that_week}}', 'Numa semana passada, o segundo botão conta só os dias que a Billboard contou.'],
          row: ['Uma linha', 'Do jeito que estava naquela semana.']
        } },
        known: { title: 'Só as que você conhece', spots: {
          sum: ['Quantas', 'A mesma conta de cima.'],
          filter: ['O filtro', 'Escolha {{t:wc_filter_known}} ou {{t:wc_filter_new}}.'],
          on: ['{{t:wc_filter_known}}', 'Só as linhas que você ouviu.'],
          row: ['Uma música que você conhece', 'Clique para abrir a janela dela, como em {{t:nav_alltime}}.'],
          tag: ['Suas reproduções', 'Contadas com o período que você escolheu.']
        } },
        spotify: { title: 'Spotify', spots: {
          pick: ['{{t:wc_chart_spotify_global_daily}}', 'As músicas mais tocadas do mundo, dia a dia. Também tem a semanal.'],
          source: ['Fonte', 'kworb.net, que junta os números do Spotify.'],
          cols: ['As colunas', 'Streams e há quantos dias ela está na parada.'],
          row: ['Uma linha', 'Até 200 por dia.'],
          spotify: ['Spotify', 'Abre essa mesma música no Spotify.'],
          sample: ['Amostra', 'Um trechinho, aqui mesmo.'],
          newtag: ['{{t:wc_new_to_you}}', 'Você ainda não ouviu.']
        } },
        youtube: { title: 'YouTube', spots: {
          pick: ['{{t:wc_chart_youtube_music_videos}}', 'A parada do próprio YouTube com os clipes mais vistos do mundo a cada semana. Só contam clipes de verdade.'],
          cols: ['As colunas', 'Views da semana, a variação em relação à semana anterior e semanas na parada.'],
          art: ['O vídeo', 'A miniatura dele.'],
          row: ['Um vídeo', 'O que o mundo está assistindo nesta semana.'],
          yt: ['YouTube', 'Abre o próprio vídeo.']
        } }
      },
      howto: {
        mine: { title: 'Veja quais sucessos você conhece', slides: [
          'Esta linha conta as que você ouviu.',
          'Cada linha mostra quantas vezes, ou {{t:wc_new_to_you}}.',
          'Escolha {{t:wc_filter_known}} ou {{t:wc_filter_new}}…',
          '…e clique numa que você conhece para abrir.',
          'Ou conte só os últimos 7 dias.'
        ] },
        past: { title: 'Volte no tempo', slides: [
          'Numa parada da Billboard, escolha qualquer dia…',
          '…ou ande uma semana de cada vez.',
          '{{t:wc_range_that_week}} conta só os dias que a Billboard contou.',
          '{{t:wc_your_week}} abre a sua própria parada dos mesmos dias.',
          '{{t:wc_latest}} traz você de volta.'
        ] },
        listen: { title: 'Ouça uma', slides: [
          'Toque uma amostra curta.',
          'Abra a música no Spotify.',
          'Ou assista no YouTube.',
          'Uma música que você conhece abre a janela dela.'
        ] },
        share: { title: 'Compartilhe uma parada', slides: [
          'Escolha uma parada.',
          'Escolha quais reproduções contam.',
          '{{t:d100_share}}: uma imagem do top 10 com as suas reproduções.'
        ] }
      },
      options: {
        chart: { title: 'A parada', items: {
          chart: ['Parada', 'A última que você viu.'],
          week: ['Semana', 'A mais nova, ou qualquer semana anterior da Billboard.'],
          filter: ['{{t:wc_filter_all}} / {{t:wc_filter_known}} / {{t:wc_filter_new}}', 'Quais linhas aparecem.'],
          range: ['{{t:wc_range_all}} / {{t:wc_range_week}}', 'Quais reproduções contam. Fica salvo.']
        } },
        tools: { title: 'No caminho', items: {
          acts: ['Ouvir', 'Amostra, Spotify, YouTube.'],
          open: ['Uma música que você conhece', 'Abre a janela dela.'],
          myweek: ['{{t:wc_your_week}}', 'A sua parada semanal dos mesmos dias.'],
          share: ['{{t:d100_share}}', 'Uma imagem do top 10.']
        } }
      },
      challenges: {
        'wc.chart': ['Mude para outra parada', 'Os botões lá em cima.'],
        'wc.week': ['Veja outra semana', 'As setas ou a data numa parada da Billboard.'],
        'wc.filter': ['Mostre só {{t:wc_filter_known}} ou {{t:wc_filter_new}}', 'Acima da parada.'],
        'wc.range': ['Mude para {{t:wc_range_week}}', 'Ao lado do filtro.'],
        'wc.open': ['Abra uma música que você conhece', 'Clique numa linha com reproduções.'],
        'wc.listen': ['Toque uma amostra, ou abra o Spotify ou o YouTube', 'Os botões no fim de uma linha.'],
        'wc.myweek': ['Abra {{t:wc_your_week}}', 'Ao lado da semana, numa parada da Billboard.'],
        'wc.share': ['{{t:d100_share}}', 'Ao lado da fonte.']
      },
      quiz: {
        q1: ['Uma linha diz {{t:wc_new_to_you}}. O que isso quer dizer?',
          ['Ela é nova na parada esta semana', 'Você não ouviu ela', 'Você não ouviu nos últimos 7 dias, qualquer que seja o período'],
          'Quer dizer que você não tem reproduções dela, contadas com o período que você escolheu ({{t:wc_range_all}} ou {{t:wc_range_week}}). Uma entrada nova na parada tem a sua própria marca.'],
        q2: ['Em quais paradas dá para voltar no tempo?',
          ['Em todas', 'Só no Spotify', 'Só nas da Billboard'],
          'A Billboard guarda todas as semanas (a Hot 100 desde 1958). O Spotify e o YouTube mostram só a mais nova.'],
        q3: ['Numa semana passada, o que {{t:wc_range_that_week}} conta?',
          ['Suas reproduções nos dias que a Billboard contou para aquela parada', 'Suas reproduções dos últimos 7 dias', 'Todas as suas reproduções'],
          'A Billboard conta uma semana de reproduções que termina mais ou menos uma semana antes da data da parada. {{t:wc_range_that_week}} conta as suas nesses mesmos dias.']
      },
      tips: [
        'Numa semana passada da Billboard, {{t:wc_your_week}} abre a sua própria parada dos mesmos dias.',
        'Escolha {{t:wc_filter_new}} para achar os sucessos do mundo que você ainda não ouviu.',
        'Numa semana passada, {{t:wc_range_that_week}} mostra quais sucessos você ouvia na época.',
        '{{t:d100_share}} coloca as suas reproduções na imagem também.'
      ]
    },
    ratings: {
      title: '{{t:nav_ratings}}',
      promise: 'Dê notas a álbuns e músicas como um crítico, e veja seus veredictos, suas maiores e menores notas e o que ainda falta avaliar.',
      scenes: {
        page: { title: 'Sua página de crítico', spots: {
          intro: ['{{t:nav_ratings}}', 'Tudo o que você avaliou, num só lugar.'],
          ring: ['Sua média', 'O seu álbum médio (ou música, até você avaliar um álbum).'],
          verdict: ['O veredicto', 'Uma palavra para a nota, de {{t:rtb_poor}} a {{t:rtb_masterpiece}}.'],
          meters: ['Quanto', 'Álbuns, singles e EPs e músicas avaliados, de tudo o que você ouviu.'],
          acts: ['Seu hábito', 'Os dias em que avaliou, sua maior sequência de dias e a última vez.'],
          next: ['{{t:ar_next}}', 'O álbum que você mais ouve sem nota.'],
          cta: ['{{t:rtg_rate_cta}}', 'Abre a janela de avaliação.'],
          hi: ['Altos e baixos', 'Seu álbum, single e música com a maior e a menor nota. Os empates passam um de cada vez.'],
          dots: ['Mais com essa nota', 'Toque num ponto para ver os outros.'],
          recs: ['{{t:rp_recs}}', 'O que suas notas dizem sobre o que você ouve.'],
          rec: ['Um recorde', '{{t:rp_rec_overplayed}}, {{t:rp_rec_underplayed}}, {{t:rp_rec_consistent}}, {{t:rp_rec_best_artist}}.'],
          top: ['{{t:rp_top_artists}}', 'Pelo álbum médio. Clique num para ver todas as notas dele.'],
          recent: ['{{t:rp_recent}}', 'O que você avaliou por último. Clique para mudar.']
        } },
        list: { title: 'Tudo o que você avaliou', spots: {
          tabs: ['As listas', '{{t:ig_type_albums}}, {{t:ar_singles}}, {{t:ig_type_songs}} ou {{t:ar_todo}}.'],
          spread: ['{{t:ar_spread}}', 'Quantos há em cada veredicto.'],
          bar: ['Um veredicto', '{{t:ar_spread_hint}}.'],
          search: ['{{t:ar_search}}', 'Encontre um pelo nome.'],
          sort: ['Ordem', '{{t:ar_sort_high}}, {{t:ar_sort_low}}, {{t:ar_sort_tracks}} ou {{t:am_sort_az}}.'],
          row: ['Uma nota', 'Clique para mudar a nota.'],
          score: ['A nota', 'De 0 a 10.'],
          prog: ['Faixas avaliadas', 'Quantas faixas dele têm nota.'],
          band: ['O veredicto', 'A palavra para a nota.'],
          go: ['Abrir', 'Abre a janela do álbum.']
        } },
        todo: { title: '{{t:ar_todo}}', spots: {
          tabs: ['{{t:ar_todo}}', 'O que você ouve e nunca avaliou.'],
          row: ['Mais ouvidos primeiro', 'Os que você conhece melhor.'],
          cta: ['{{t:rtg_rate_cta}}', 'Avalie agora.']
        } },
        album: { title: 'Avaliar um álbum', spots: {
          kind: ['{{t:rte_kind_album}}', 'O que você está avaliando.'],
          title: ['O álbum', 'E o artista.'],
          ring: ['A nota', 'Muda quando você mexe em qualquer controle.'],
          formula: ['Como se soma', 'A média das faixas × 75% mais os aspectos do álbum × 25%.'],
          tabs: ['{{t:rte_aspects}} / {{t:rte_tracks}}', 'As duas metades da nota.'],
          row: ['Um aspecto', '{{t:rtc_coh}}, {{t:rtc_con}}, {{t:rtc_art}}, {{t:rtc_inn}}, {{t:rtc_imp}} e {{t:rtc_lon}}.'],
          slider: ['Controle', 'Arraste de 0 a 10, de 0,1 em 0,1.'],
          num: ['Ou digite', 'Digite o número.'],
          weight: ['Faixas x aspectos', 'Quanto as faixas contam. Vale para todos os álbuns.'],
          note: ['{{t:rte_note}}', 'Algumas palavras, se quiser.'],
          clear: ['{{t:rte_clear_album}}', 'Apaga as notas dos aspectos (as das faixas ficam).'],
          done: ['{{t:rte_done}}', 'As mudanças são salvas na hora.'],
          close: ['Fechar', 'O mesmo que {{t:rte_done}}.']
        } },
        tracks: { title: '{{t:rte_tracks}}', spots: {
          tab: ['{{t:rte_tracks}}', 'Cada faixa do álbum que você ouviu, com os plays.'],
          formula: ['A nota', 'Muda a cada faixa.'],
          row: ['Uma faixa', 'Avalie aqui mesmo: um número.'],
          slider: ['Controle', 'De 0 a 10.'],
          num: ['Ou digite', 'Um número.'],
          rubric: ['Critérios completos', 'Abre a janela de avaliação da música.'],
          full: ['Com todos os critérios', 'Uma faixa avaliada em detalhe. Abra para mudar.']
        } },
        song: { title: 'Avaliar uma música', spots: {
          back: ['{{t:rte_back_album}}', 'Quando você veio de um álbum.'],
          ring: ['A nota', 'A média dos critérios.'],
          mode: ['{{t:rte_detailed}} / {{t:rte_quick}}', 'Seis critérios, ou uma nota no instinto.'],
          row: ['Um critério', '{{t:rtc_comp}}, {{t:rtc_lyr}}, {{t:rtc_voc}}, {{t:rtc_prod}}, {{t:rtc_mel}} e {{t:rtc_rhy}}.'],
          na: ['{{t:rte_na}}', '{{t:rtc_lyr}} e {{t:rtc_voc}} podem ficar de fora, para uma instrumental.'],
          note: ['{{t:rte_note}}', 'Opcional.'],
          clear: ['{{t:rte_clear_song}}', 'Apaga a nota da música.']
        } },
        quick: { title: '{{t:rte_quick}}', spots: {
          mode: ['{{t:rte_quick}}', '{{t:rte_hint_quick}}'],
          quick: ['Uma nota', 'Arraste ou digite.'],
          ring: ['A nota', 'A mesma onde quer que a música apareça.']
        } },
        albwin: { title: 'Na janela do álbum', spots: {
          rate: ['{{t:dp_rate}}', 'Abre a janela de avaliação. As músicas também têm.'],
          tab: ['{{t:dp_tab_rating}}', 'A avaliação do álbum: a nota, as partes, as melhores e piores faixas.'],
          ring: ['A nota', 'Com o veredicto.']
        } },
        artwin: { title: 'Na janela do artista', spots: {
          tab: ['{{t:dp_tab_rating}}', 'Todas as notas que você deu a esse artista, como na página {{t:nav_ratings}}.'],
          ring: ['A média dele', 'Dos álbuns avaliados.']
        } }
      },
      howto: {
        rate: { title: 'Avalie um álbum', slides: [
          'Comece por {{t:ar_next}}, ou por qualquer álbum.',
          'Avalie os aspectos.',
          'Depois as faixas: um número cada.',
          'Escolha quanto as faixas contam.',
          'A nota vai se somando.',
          'Pronto. Já está tudo salvo.'
        ] },
        song: { title: 'Avalie uma música em detalhe', slides: [
          'Abra os critérios completos de uma faixa…',
          '…e escolha {{t:rte_detailed}} ou {{t:rte_quick}}.',
          'Avalie cada critério.',
          'Deixe {{t:rtc_lyr}} ou {{t:rtc_voc}} de fora quando não se aplicam.',
          '{{t:rte_quick}}: um número e pronto.'
        ] },
        browse: { title: 'Navegue pelas suas notas', slides: [
          'Escolha uma lista.',
          'Toque num veredicto para ver só esses.',
          'Mude a ordem.',
          'Clique numa linha para mudar a nota.',
          '{{t:ar_todo}}: o que ainda falta avaliar.'
        ] },
        where: { title: 'As notas pelo app', slides: [
          'Toda janela de álbum e de música tem um botão {{t:dp_rate}}.',
          'A aba {{t:dp_tab_rating}} mostra a avaliação.',
          'Clique num artista aqui…',
          '…para ver todas as notas dele na aba {{t:dp_tab_rating}}.'
        ] }
      },
      options: {
        album: { title: 'Nota de um álbum', items: {
          aspects: ['{{t:rte_aspects}}', 'Seis notas do álbum inteiro.'],
          tracks: ['{{t:rte_tracks}}', 'Uma nota por faixa.'],
          weight: ['Faixas x aspectos', 'Quanto as faixas contam, em todos os álbuns.'],
          note: ['{{t:rte_note}}', 'Suas palavras.']
        } },
        song: { title: 'Nota de uma música', items: {
          mode: ['{{t:rte_detailed}} / {{t:rte_quick}}', 'Seis critérios ou um número.'],
          na: ['{{t:rte_na}}', 'Deixa {{t:rtc_lyr}} ou {{t:rtc_voc}} fora da média.'],
          quick: ['{{t:rte_quick}}', 'Uma nota no instinto.']
        } },
        page: { title: 'A página', items: {
          lists: ['Listas', '{{t:ig_type_albums}}, {{t:ar_singles}}, {{t:ig_type_songs}}, {{t:ar_todo}}.'],
          sort: ['Ordem', '{{t:ar_sort_high}}, {{t:ar_sort_low}}, {{t:ar_sort_tracks}}, {{t:am_sort_az}}.'],
          band: ['{{t:ar_spread}}', 'Toque num veredicto para filtrar.'],
          search: ['{{t:ar_search}}', 'Pelo nome.']
        } }
      },
      challenges: {
        'rt.rate': ['Abra a janela de avaliação', '{{t:rtg_rate_cta}} em qualquer álbum.'],
        'rt.tracks': ['Abra a aba {{t:rte_tracks}}', 'Na janela de avaliação de um álbum.'],
        'rt.mode': ['Mude uma música entre {{t:rte_detailed}} e {{t:rte_quick}}', 'Na janela de avaliação de uma música.'],
        'rt.view': ['Abra outra lista', '{{t:ar_singles}}, {{t:ig_type_songs}} ou {{t:ar_todo}}.'],
        'rt.band': ['Mostre só um veredicto', 'Toque numa barra em {{t:ar_spread}}.'],
        'rt.sort': ['Mude a ordem', 'Ao lado de {{t:ar_search}}.'],
        'rt.artist': ['Abra um artista bem avaliado', 'Em {{t:rp_top_artists}}.']
      },
      quiz: {
        q1: ['Como se forma a nota de um álbum?',
          ['Só pelas faixas', 'Pelas faixas e pelos aspectos do álbum juntos (75% e 25% se você não mudar)', 'Por quanto você ouve'],
          'A média das faixas e os aspectos do álbum se misturam. Se só uma metade tem nota, essa metade é a nota.'],
        q2: ['Uma música não tem letra. O que você faz?',
          ['Dá 0 em {{t:rtc_lyr}}', 'Marca {{t:rtc_lyr}} como {{t:rte_na}}', 'Pula a música'],
          '{{t:rte_na}} deixa de fora da média, então uma instrumental não sai prejudicada.'],
        q3: ['Onde fica o que você ouve muito mas nunca avaliou?',
          ['{{t:ar_todo}}', '{{t:rp_recent}}', '{{t:rp_top_artists}}'],
          '{{t:ar_todo}} mostra o que você mais ouve sem nota, os mais ouvidos primeiro.']
      },
      tips: [
        'Avalie um álbum inteiro de uma vez na aba {{t:rte_tracks}}: um número por faixa.',
        'Uma instrumental? Marque {{t:rtc_lyr}} e {{t:rtc_voc}} como {{t:rte_na}} para não contarem.',
        '{{t:rp_rec_underplayed}}: o álbum que você avalia bem mas quase nunca ouve.',
        'Toque num veredicto em {{t:ar_spread}} para ver só esses álbuns.'
      ]
    },
    games: {
      title: '{{t:nav_games}}',
      promise: 'Doze jogos rápidos feitos com a sua própria biblioteca, e um jogo novo todo dia.',
      scenes: {
        games: { title: '{{t:nav_games}}', spots: {
          head: ['{{t:sx_games_title}}', 'Quizzes feitos com a sua própria biblioteca.'],
          tally: ['Seu placar', 'Quantos jogos você já jogou, e sua sequência de dias no jogo do dia.'],
          daily: ['{{t:sx_daily_k}}', 'Um desafio por dia, o mesmo o dia todo. Só a primeira tentativa conta; jogue todo dia para manter a sequência.'],
          dailygo: ['{{t:sx_daily_play}}', 'Começa o desafio de hoje.'],
          card: ['Um jogo', 'Doze jogos: {{t:sx_game_hl}}, {{t:sx_game_tune}}, {{t:sx_game_year}}, {{t:sx_game_one}} e mais.'],
          tag: ['{{t:sx_games_new}}', 'Os jogos que você ainda não jogou têm uma etiqueta.'],
          go: ['{{t:sx_game_play}}', 'Abre o jogo em tela cheia.']
        } },
        game: { title: 'Jogando uma partida', spots: {
          title: ['O jogo', 'O nome dele.'],
          score: ['Sua pontuação', 'Sua sequência ou pontuação agora, e seu recorde.'],
          close: ['Fechar', 'Volta aos jogos. Esc faz o mesmo.'],
          q: ['A pergunta', 'O que você tem que adivinhar.'],
          known: ['O que você sabe', 'Um lado mostra a resposta.'],
          guess: ['O que você adivinha', 'O outro está escondido.'],
          btns: ['Sua resposta', 'Escolha uma. Acertando, a partida continua; no fim, você pode compartilhar o resultado.']
        } }
      },
      howto: {
        game: { title: 'Jogar uma partida', slides: [
          'Abra {{t:nav_games}} em Mais. Comece pelo {{t:sx_daily_k}}: um desafio, o mesmo o dia todo.',
          'Ou escolha qualquer um dos doze jogos.',
          'Dê seu palpite.',
          'Sua pontuação e seu recorde, em cima.',
          'Feche quando quiser.',
          'Seu placar conta os jogos jogados e sua sequência de dias.'
        ] }
      },
      options: {
        games: { title: '{{t:nav_games}}', items: {
          daily: ['{{t:sx_daily_k}}', 'Um desafio por dia. Depois da primeira tentativa, jogar de novo é treino.'],
          card: ['Doze jogos', 'Jogue qualquer um quantas vezes quiser. Seu recorde fica salvo neste dispositivo.']
        } }
      },
      challenges: {
        'stats.game': ['Jogue uma partida', 'Qualquer jogo em {{t:nav_games}}, ou o {{t:sx_daily_k}}.']
      },
      quiz: {
        q1: ['O que o {{t:sx_daily_k}} tem de especial?',
          ['É um tipo novo de jogo', 'Dá pontos em dobro', 'Todos recebem o mesmo desafio o dia todo, e só a primeira tentativa conta'],
          'Um desafio por dia, o mesmo o dia todo. Jogue todo dia para manter sua sequência.'],
        q2: ['Onde ficam seus recordes?',
          ['Neste dispositivo', 'Na sua planilha do Google', 'No Last.fm'],
          'Os recordes e sua sequência de dias ficam neste navegador, neste dispositivo.'],
        q3: ['Quais plays os jogos usam?',
          ['O período escolhido em {{t:tab_stats}}', 'Todo o seu histórico', 'Só este ano'],
          'Os jogos usam tudo o que você já ouviu, então não há período para escolher.']
      },
      tips: [
        'Todo dia tem um novo {{t:sx_daily_k}} em {{t:nav_games}}. Um ponto em Mais avisa quando você ainda não jogou.',
        'Só a primeira tentativa no {{t:sx_daily_k}} conta. Jogue todo dia para manter sua sequência.',
        '{{t:sx_game_tune}} toca alguns segundos de uma das suas músicas: ligue o som.'
      ]
    },
    genres: {
      title: '{{t:nav_genrelib}}',
      promise: 'Veja os gêneros dos seus artistas, álbuns e músicas, de onde vem cada um, e corrija os que estiverem errados.',
      scenes: {
        page: { title: '{{t:nav_genrelib}}', spots: {
          head: ['{{t:nav_genrelib}}', 'Seus gêneros: o que dizem sobre você, o que corrigir e cada artista, álbum e música. Abra pelo Mais.'],
          sound: ['Seu som', 'Uma frase sobre você, a partir dos seus plays: sua maior família, e a próxima se ela também pesar.'],
          span: ['Quando', 'Desde sempre, os últimos 12 meses ou os últimos 30 dias.'],
          bar: ['Suas famílias', 'Cada família de gêneros numa barra de cores. Toque numa cor para abrir essa família no mapa.'],
          facts: ['Três fatos', 'Quantos gêneros você ouviu, o que mais cresce e o mais raro. Toque num para ver a página.'],
          map: ['O mapa', 'As famílias e seus maiores gêneros, pelo tamanho dos plays. Toque num gênero para ver a página, ou na borda de uma família para ver todos os gêneros dela.'],
          god: ['Gênero do dia', 'Um dos seus principais gêneros, um novo a cada dia, com a música principal para tocar.'],
          qf: ['Ajuste rápido', 'Seus artistas mais ouvidos sem gênero, um cartão por vez. Toque nos gêneros que combinam e Salve, ou Pule.'],
          ring: ['Quanto falta', 'A parte dos seus plays que tem gênero.'],
          badges: ['Medalhas', 'Desbloqueiam em 50, 75, 90 e 100%.']
        } },
        list: { title: 'A lista inteira', spots: {
          stats: ['Os números', 'Quantos têm gênero, quantos você escolheu e quantos não têm. Toque num para ver só esses.'],
          tabs: ['Artistas, Álbuns, Músicas', 'Uma lista por vez, com quantos há.'],
          search: ['Buscar', 'Acha nomes e também gêneros: digite “k-pop” para ver tudo o que é K-pop.'],
          filter: ['Mostrar', 'Todos, só os que não têm gênero ou só os que você escolheu.'],
          top: ['Principais gêneros aqui', 'Os gêneros principais desta lista, por plays. Toque num para ver só esses.'],
          row: ['Uma linha', 'Toque para mudar os gêneros.'],
          src: ['De onde vêm', 'Escolha sua, Da sua planilha (sua Google Sheet ou CSV), Votado no MusicBrainz ou Adivinhado online (Gemini ou Last.fm). “Do artista” quer dizer que usa os do artista.'],
          edit: ['Editar', 'Abre o seletor de gêneros. “Adicionar gêneros” numa linha que não tem.'],
          sel: ['Selecionar', 'Marque várias linhas e Definir gêneros dá a todas a mesma escolha.']
        } },
        pick: { title: 'O seletor de gêneros', spots: {
          sel: ['Os gêneros', 'Os gêneros que ele vai ter. Toque em ✕ para remover um.'],
          main: ['O gênero principal', 'O primeiro, com uma ★. Toque no nome de outro para torná-lo o principal.'],
          count: ['Até cinco', 'Quantos você escolheu, de cinco.'],
          search: ['Buscar na lista', 'Mais de 2.200 gêneros. Apelidos e erros de digitação funcionam: “rnb”, “dnb”, “baile funk”, “reggeaton”.'],
          popular: ['Populares', 'Os de sempre, com um toque. Acima deles: os gêneros que ele tem agora e os do artista.'],
          fams: ['Explorar por família', 'Todos os gêneros em 20 famílias: Latina, Brasileira, Hip hop e rap, Eletrônica e dance…'],
          save: ['Salvar', 'Guarda sua escolha. Sem nada escolhido, salva “sem gênero” (para um podcast, por exemplo).']
        } },
        find: { title: 'Buscando', spots: {
          search: ['O que você digitou', 'A lista é buscada enquanto você digita. ↑ ↓ e Enter também funcionam.'],
          opt: ['Um gênero', 'Toque para adicionar; a família aparece à direita.'],
          sugg: ['Não encontrou?', 'Sugira no Fórum. Quando um moderador adicionar, ele entra na lista de todo mundo.']
        } },
        genre: { title: 'A página de um gênero', spots: {
          name: ['O gênero', 'A família dele e a posição entre seus gêneros.'],
          rar: ['Raridade', 'Comum, Raro ou Pérola escondida: o quanto está longe dos grandes gêneros.'],
          facts: ['Os números', 'Plays, a parte do que você ouve, quando ouviu pela primeira vez, e quantos artistas e músicas.'],
          mix: ['Tocar um mix', 'As músicas dele embaralhadas no player.'],
          sp: ['Criar playlist inteligente', 'Abre o criador de playlists inteligentes com este gênero já escolhido.'],
          share: ['Cartão para compartilhar', 'Uma imagem para salvar ou compartilhar.'],
          bars: ['Os últimos 12 meses', 'Seus plays dele em cada mês. A barra mais alta é seu maior mês.']
        } },
        more: { title: 'Linha do tempo e coleção', spots: {
          cap: ['O que se destaca', 'O mês em que uma família se destacou, e quem lidera agora.'],
          tl: ['Sua linha do tempo de gêneros', 'Suas famílias mês a mês. Passe o mouse ou toque num mês para ver a mistura.'],
          shelf: ['Sua coleção de gêneros', 'Um cartão para cada gênero que você ouve, numerado pela posição. Os que têm ? são parecidos e ainda não ouvidos.'],
          card: ['Um cartão', 'Toque para ver a página do gênero.'],
          rar: ['Raridade', 'Os Raros e as Pérolas escondidas são os que vale mostrar.']
        } }
      },
      howto: {
        fix: { title: 'Corrigir um gênero', slides: [
          'Abra {{t:nav_genrelib}} pelo Mais e toque no artista, álbum ou música.',
          'Busque o gênero que você quer.',
          'Toque para adicionar. Até cinco.',
          'O primeiro é o gênero principal. Toque em outro nome para colocá-lo primeiro.',
          'Salve.',
          'A linha agora diz Escolha sua. Prêmios, Playlists inteligentes e a aba Diário passam a usar.'
        ] },
        missing: { title: 'Complete o que falta', slides: [
          'O Ajuste rápido mostra os que não têm gênero, um cartão por vez.',
          'O anel vai enchendo conforme você avança.',
          'Ou escolha “Sem gênero” na lista para ver todos.'
        ] },
        quick: { title: 'Corrija gêneros rápido', slides: [
          'Cada cartão é um artista, álbum ou música sem gênero.',
          'Toque nos gêneros que combinam, até cinco. As teclas 1–6 também funcionam.',
          'Salve e o próximo cartão aparece. Pule se não tiver certeza.',
          'Cada salvamento enche o anel, e as medalhas desbloqueiam conforme ele cresce.'
        ] },
        genre: { title: 'Explore um gênero', slides: [
          'Toque numa família no mapa e depois num gênero.',
          'A página mostra seus plays, a raridade e seus principais artistas.',
          'Toque um mix ou crie uma playlist inteligente com ele.'
        ] },
        suggest: { title: 'Peça um gênero', slides: [
          'Digite o gênero no seletor.',
          'Não está na lista? Toque em Sugerir no Fórum: abre uma postagem já preenchida.'
        ] }
      },
      options: {
        list: { title: 'A lista', items: {
          tabs: ['Artistas, Álbuns, Músicas', 'Um álbum ou música com gêneros próprios continua com eles; um sem gêneros usa os do artista.'],
          filter: ['Mostrar', 'Todos, Sem gênero ou Escolhidos por você.'],
          top: ['Principais gêneros aqui', 'Toque num para ver só esse gênero; toque de novo para ver todos.'],
          search: ['Buscar', 'Nomes e gêneros.']
        } },
        pick: { title: 'O seletor', items: {
          main: ['Gênero principal', 'O primeiro gênero é o que mais conta onde os gêneros são comparados, como nas categorias por gênero dos Prêmios.'],
          count: ['No máximo cinco', 'Remova um para adicionar outro.'],
          fams: ['Famílias', 'Explore quando não souber o nome exato.']
        } }
      },
      challenges: {
        'gl.open': ['Abra o seletor de gêneros', 'Toque em qualquer linha em {{t:nav_genrelib}}, ou em Gêneros… num menu ⋮.'],
        'gl.save': ['Salve um gênero', 'Mude os gêneros de um artista, álbum ou música e salve.'],
        'gl.filter': ['Ache os que não têm gênero', 'Escolha “Sem gênero” em {{t:nav_genrelib}}.'],
        'gl.quick': ['Salve um cartão do Ajuste rápido', 'Escolha um gênero num cartão do Ajuste rápido e salve.'],
        'gl.genre': ['Abra a página de um gênero', 'Toque num gênero no mapa, na coleção ou em Logo ao lado.']
      },
      quiz: {
        q1: ['Onde ficam salvos os gêneros que você escolhe?',
          ['Na sua planilha do Google', 'No app: neste aparelho, e na sua conta quando você entra', 'No Last.fm'],
          'Ficam no app e nunca mudam sua planilha ou CSV. Com a conta, vão com você para seus outros aparelhos.'],
        q2: ['Um gênero que você quer não está na lista. E agora?',
          ['Digitar mesmo assim', 'Escolher o mais parecido e deixar uma nota', 'Sugerir no Fórum'],
          'Os moderadores adicionam os gêneros sugeridos, e aí eles entram na lista de todo mundo.'],
        q3: ['Qual gênero conta como o principal?',
          ['O primeiro, com a ★', 'O último que você adicionou', 'O que tem mais plays'],
          'O primeiro gênero é o principal. Toque no nome de outro para colocá-lo primeiro.']
      },
      tips: [
        'A etiqueta de cada linha diz de onde vêm os gêneros. Os seus sempre ganham.',
        'Mude a ordem: o gênero com a ★ é o principal.',
        'Falta um gênero? Digite no seletor e toque em Sugerir no Fórum.'
      ]
    },
    events: {
      title: '{{t:sec_events_title}}',
      promise: 'Aniversários, datas de álbuns, lançamentos e shows dos artistas que você ouve, e o que você ouvia neste mesmo dia anos atrás.',
      scenes: {
        today: { title: '{{t:ev_tab_today}}', spots: {
          title: ['{{t:sec_events_title}}', 'Dos seus 50 artistas top (mude quantos em {{t:set_title}}).'],
          info: ['{{t:ev_info_title}}', 'Quanto foi encontrado, e quando.'],
          refresh: ['{{t:ev_refresh_title}}', 'Busca tudo de novo.'],
          tabs: ['Quatro abas', '{{t:ev_tab_today}}, {{t:ev_tab_coming}}, {{t:ev_tab_recent}} e {{t:ev_tab_calendar}}.'],
          types: ['Tipos', 'Toque num para esconder ou mostrar de novo.'],
          bday: ['{{t:ev_type_birthdays}}', 'Os aniversários dos artistas.'],
          shows: ['{{t:ev_type_shows}}', 'Shows ao vivo (do Ticketmaster).'],
          play: ['{{t:ev_play_all}}', 'Toca no player o que a aba mostra.'],
          pl: ['{{t:pl_section_btn}}', 'Salva numa playlist o que a aba mostra.'],
          day: ['Hoje', 'Os aniversários, lançamentos e shows de hoje.'],
          card: ['Um evento', 'Clique para Spotify, uma playlist, o player ou uma busca.'],
          anniv: ['{{t:ev_today_anniversaries}}', 'Lançamentos que fazem aniversário hoje, os que você mais ouviu primeiro.'],
          tm: ['{{t:time_machine_title}}', 'O que você ouvia neste dia em anos anteriores.'],
          tmtypes: ['{{t:time_machine_songs}} / {{t:time_machine_artists}} / {{t:time_machine_albums}}', 'Ligue ou desligue cada um.'],
          tmpl: ['{{t:pl_section_btn}}', 'Salva a {{t:time_machine_title}} como playlist.'],
          tmcard: ['Uma lembrança', 'Com o ano em que você ouviu. Arraste a fileira para percorrer.']
        } },
        menu: { title: 'O que um cartão abre', spots: {
          menu: ['Opções', 'Buscar no Spotify, adicionar a uma playlist ou ao player, ou buscar no Google.'],
          card: ['O cartão', 'Todos os cartões desta aba funcionam do mesmo jeito.'],
          tm: ['Tipos', 'O que a {{t:time_machine_title}} mostra.']
        } },
        coming: { title: '{{t:ev_tab_coming}}', spots: {
          tab: ['{{t:ev_tab_coming}}', 'O que vem por aí.'],
          views: ['{{t:ev_view_reel}} / {{t:ev_view_tiles}} / {{t:ev_view_table}} / {{t:ev_view_list}}', 'Quatro jeitos de ver.'],
          week: ['{{t:ev_group_week}}', 'Os próximos sete dias.'],
          soon: ['{{t:ev_group_soon}}', 'Até daqui a um mês.'],
          later: ['{{t:ev_group_later}}', 'Mais adiante: lançamentos anunciados e datas de turnê.'],
          card: ['Um evento', 'A data, o artista e o que é.'],
          when: ['Quando', 'Quantos dias faltam.'],
          more: ['Ver todos', 'Os aniversários de álbuns ficam só nos que você mais ouviu. Isto mostra todos.'],
          note: ['Shows', 'Quantos shows foram encontrados e onde estão os ingressos.']
        } },
        table: { title: '{{t:ev_view_table}}', spots: {
          views: ['{{t:ev_view_table}}', 'Os mesmos eventos numa tabela.'],
          table: ['A tabela', 'Uma linha por evento.'],
          th: ['Colunas', '{{t:ev_th_event}}, {{t:ev_th_artist}}, {{t:ev_th_date}} e {{t:ev_th_type}}.']
        } },
        recent: { title: '{{t:ev_tab_recent}}', spots: {
          tab: ['{{t:ev_tab_recent}}', 'O que acabou de acontecer.'],
          past: ['{{t:ev_group_past_week}}', 'Os últimos sete dias.'],
          weeks: ['{{t:ev_group_past_weeks}}', 'Até um mês atrás.'],
          earlier: ['{{t:ev_group_earlier}}', 'Lançamentos dos últimos seis meses.'],
          more: ['Ver todos', 'Todos os aniversários de álbuns.'],
          nmf: ['New Music Friday', 'Os lançamentos desta semana no Deezer, para todo mundo, não só os seus artistas.'],
          fridays: ['{{t:ev_nmf_past}}', 'Sextas anteriores que este navegador guardou.']
        } },
        cal: { title: '{{t:ev_tab_calendar}}', spots: {
          tab: ['{{t:ev_tab_calendar}}', 'Cada evento num calendário.'],
          prev: ['{{t:ev_cal_prev}}', 'O mês anterior.'],
          title: ['O mês', 'O que você está vendo.'],
          next: ['{{t:ev_cal_next}}', 'O mês seguinte.'],
          views: ['{{t:ev_cal_month}} / {{t:ev_cal_week}} / {{t:ev_cal_day}}', 'Quanto ver de uma vez.'],
          today: ['Hoje', 'Com uma moldura.'],
          num: ['Um dia', 'Clique no número para abrir aquele dia.'],
          ev: ['Um evento', 'Clique para ver opções.'],
          more: ['Mais', 'O resto dos eventos daquele dia.']
        } },
        week: { title: '{{t:ev_cal_week}}', spots: {
          views: ['{{t:ev_cal_week}}', 'Sete dias lado a lado.'],
          title: ['A semana', 'Ande de semana em semana com as setas.'],
          today: ['Hoje', 'Todos os eventos do dia, em lista.']
        } },
        day: { title: '{{t:ev_cal_day}}', spots: {
          views: ['{{t:ev_cal_day}}', 'Um dia.'],
          title: ['O dia', 'Ande de dia em dia com as setas.'],
          card: ['Um evento', 'Em cartões, como em {{t:ev_tab_today}}.'],
          anniv: ['{{t:ev_cal_anniversaries}}', 'Os aniversários de álbuns daquele dia.']
        } },
        info: { title: '{{t:ev_info_title}}', spots: {
          info: ['ⓘ', 'Abre ou fecha esta linha.'],
          status: ['Em resumo', 'Aniversários, datas de álbuns, eventos próximos e recentes encontrados, de quantos artistas e quando.'],
          refresh: ['{{t:ev_refresh_title}}', 'Busca tudo de novo agora (atualiza sozinho uma vez por dia).']
        } }
      },
      howto: {
        today: { title: 'O que tem hoje', slides: [
          'Os aniversários, lançamentos e shows de hoje.',
          'Clique num cartão…',
          '…para Spotify, uma playlist, o player ou uma busca.',
          'Lançamentos que fazem aniversário hoje.',
          'E o que você ouvia neste dia anos atrás.'
        ] },
        coming: { title: 'Veja o que vem por aí', slides: [
          'Abra {{t:ev_tab_coming}}.',
          'Primeiro esta semana.',
          'Mostre todos os aniversários de álbuns.',
          'Mude a visualização…',
          '…para {{t:ev_view_table}}, por exemplo.'
        ] },
        cal: { title: 'Use o calendário', slides: [
          'Abra {{t:ev_tab_calendar}}.',
          '{{t:ev_cal_month}}, {{t:ev_cal_week}} ou {{t:ev_cal_day}}.',
          'Clique no número de um dia para abrir.',
          'O dia inteiro, em cartões.',
          '{{t:ev_cal_week}}: sete dias lado a lado.'
        ] },
        filter: { title: 'Só o que você quer', slides: [
          'Toque num tipo para esconder.',
          '{{t:ev_type_shows}} para as datas ao vivo.',
          'Toque o que sobrou…',
          '…ou salve como playlist.'
        ] },
        recent: { title: 'Fique em dia', slides: [
          'Abra {{t:ev_tab_recent}}.',
          'Primeiro a última semana.',
          'New Music Friday: os lançamentos desta semana.',
          'E sextas anteriores.'
        ] }
      },
      options: {
        page: { title: 'A aba toda', items: {
          types: ['Tipos', '{{t:ev_type_birthdays}}, {{t:ev_type_albums}}, {{t:ev_type_singles}}, {{t:ev_type_eps}}, {{t:ev_type_other}}, {{t:ev_type_shows}}.'],
          view: ['Visualização', '{{t:ev_view_reel}}, {{t:ev_view_tiles}}, {{t:ev_view_table}} ou {{t:ev_view_list}} ({{t:ev_tab_coming}} e {{t:ev_tab_recent}}).'],
          play: ['{{t:ev_play_all}}', 'A aba no player.'],
          pl: ['{{t:pl_section_btn}}', 'A aba como playlist.'],
          refresh: ['{{t:ev_refresh_title}}', 'Buscar de novo.'],
          limit: ['Artistas top', 'Quantos dos seus artistas top acompanhar. Em {{t:set_title}}.']
        } },
        cal: { title: '{{t:ev_tab_calendar}}', items: {
          views: ['{{t:ev_cal_month}} / {{t:ev_cal_week}} / {{t:ev_cal_day}}', 'Quanto de uma vez.'],
          nav: ['‹ ›', 'Antes e depois.']
        } },
        tm: { title: '{{t:time_machine_title}}', items: {
          types: ['{{t:time_machine_songs}} / {{t:time_machine_artists}} / {{t:time_machine_albums}}', 'O que ela mostra.'],
          pl: ['{{t:pl_section_btn}}', 'Como playlist.']
        } }
      },
      challenges: {
        'ev.tab': ['Abra outra aba', '{{t:ev_tab_coming}}, {{t:ev_tab_recent}} ou {{t:ev_tab_calendar}}.'],
        'ev.type': ['Esconda ou mostre um tipo', 'Os botões embaixo das abas.'],
        'ev.view': ['Mude a visualização', 'Em {{t:ev_tab_coming}} ou {{t:ev_tab_recent}}.'],
        'ev.cal': ['Mude o calendário para {{t:ev_cal_week}} ou {{t:ev_cal_day}}', 'Em {{t:ev_tab_calendar}}.'],
        'ev.day': ['Abra um dia', 'Clique no número de um dia do calendário.'],
        'ev.tm': ['Mude o que a {{t:time_machine_title}} mostra', 'Em {{t:ev_tab_today}}.'],
        'ev.card': ['Clique num cartão', 'Qualquer evento ou cartão da {{t:time_machine_title}}.'],
        'ev.info': ['Abra o ⓘ', 'Ao lado do título.']
      },
      quiz: {
        q1: ['O que é a {{t:time_machine_title}}?',
          ['O que você ouvia neste dia em anos anteriores', 'Os lançamentos da semana que vem', 'Um jeito de voltar a parada'],
          'Mostra as músicas, artistas e álbuns que você ouvia neste mesmo dia anos atrás.'],
        q2: ['Como abrir um dia no calendário?',
          ['Clicar duas vezes no mês', 'Clicar no número do dia', 'Abrir {{t:ev_tab_today}}'],
          'O número abre aquele dia, com todos os eventos em cartões.'],
        q3: ['De quem são os lançamentos do New Music Friday?',
          ['Só dos seus artistas top', 'De todo mundo: os lançamentos desta semana no Deezer', 'Só de álbuns que você avaliou'],
          'O New Music Friday não é filtrado pelos seus artistas, então serve para descobrir novos.']
      },
      tips: [
        'A {{t:time_machine_title}} mostra o que você ouvia neste mesmo dia anos atrás.',
        'Clique no número de um dia no calendário para ver tudo daquele dia.',
        'Prefere uma lista? {{t:ev_tab_coming}} e {{t:ev_tab_recent}} têm quatro visualizações.',
        'Não liga para aniversários? Toque em {{t:ev_type_birthdays}} para escondê-los em todo lugar.'
      ]
    },
    playlists: {
      title: '{{t:nav_playlists}}',
      promise: 'Crie playlists a partir de qualquer coisa que você vê, deixe suas paradas montarem algumas sozinhas e leve tudo para o seu app de música.',
      scenes: {
        top: { title: 'Suas playlists', spots: {
          title: ['{{t:nav_playlists}}', 'Todas as playlists que você criou, guardadas neste navegador (e na sua conta, se você entrou).'],
          total: ['No total', 'Quantas playlists e músicas.'],
          search: ['{{t:pl_x_search_ph}}', 'Pelo nome da playlist ou por um artista que está nela.'],
          sort: ['{{t:pl_x_sort_recent}} / {{t:pl_x_sort_name}} / {{t:pl_x_sort_size}}', 'A ordem dos cartões.'],
          new: ['{{t:pl_x_new_title}}', 'O que está no player agora, salvo como playlist.'],
          name: ['Nome', 'Digite um nome e salve.'],
          card: ['Uma playlist', 'Clique para abrir.'],
          cover: ['Capa', 'Quatro das capas dela. O botão de play por cima começa a tocar.'],
          meta: ['Sobre ela', 'As músicas, quando mudou e os artistas.'],
          ap: ['{{t:ap_setup_title}}', 'Playlists que suas paradas montam sozinhas (com login).'],
          tile: ['Uma parada', '{{t:ap_row_day}}, {{t:ap_row_week}}, {{t:ap_row_month}} ou {{t:ap_row_year}}.'],
          sw: ['Ligar / desligar', 'Toda vez que um período dela termina, as músicas top viram uma playlist.'],
          size: ['{{t:ap_size}}', 'Quantas músicas: 10, 20, 40, 50 ou 100.']
        } },
        open: { title: 'Uma playlist', spots: {
          back: ['{{t:pl_x_back}}', 'Volta para os cartões.'],
          hero: ['A playlist', 'O nome, os artistas e as músicas.'],
          cover: ['Capa', 'Feita com as capas das músicas.'],
          name: ['Nome', 'Como você chamou.'],
          meta: ['Sobre ela', 'Músicas, artistas e quando mudou pela última vez.'],
          play: ['{{t:pl_x_play}}', 'Toca desde o começo no player.'],
          shuffle: ['{{t:pl_x_shuffle}}', 'Toca em ordem aleatória.'],
          export: ['{{t:pl_view_export}}', 'Salva como arquivo para o seu app de música.'],
          rename: ['{{t:pl_view_rename}}', 'Dê outro nome.'],
          del: ['{{t:pl_view_delete}}', 'Pergunta antes.'],
          track: ['Uma música', 'Clique para tocar a partir dela.'],
          drag: ['{{t:pl_view_drag}}', 'Segure uma música pelo número para mudar de lugar.'],
          acts: ['Ouvir', 'Tocar, Spotify, YouTube ou adicionar à fila.'],
          remove: ['{{t:pl_view_remove}}', 'Tira da playlist.']
        } },
        export: { title: '{{t:pl_export_playlist}}', spots: {
          btn: ['{{t:pl_view_export}}', 'Abre as opções.'],
          menu: ['Opções', 'Um arquivo para o seu app de música, de dois jeitos.'],
          item: ['{{t:pl_export_csv}}', 'Para uma ferramenta de importação como o Soundiiz. Ou um arquivo de texto.']
        } },
        pick: { title: '{{t:pl_pick_title}}', spots: {
          sub: ['O que você está adicionando', 'Uma música, um álbum, as músicas de um artista, uma parada inteira…'],
          new: ['{{t:pl_pick_new}}', 'Começa uma playlist nova com elas.'],
          text: ['{{t:pl_pick_text}}', '{{t:pl_pick_text_hint}}.'],
          list: ['Suas playlists', 'Escolha em qual adicionar.'],
          item: ['Uma playlist', 'O número é quantas músicas são novas para ela; as que já estão lá são puladas.']
        } },
        rel: { title: 'Lançamentos', spots: {
          anniv: ['{{t:ev_cal_anniversaries}}', 'Álbuns dos seus artistas top que fazem aniversário nos próximos 30 dias.'],
          annpl: ['{{t:pl_section_btn}}', 'Todos eles como playlist.'],
          card: ['Um lançamento', 'Clique para ver opções.'],
          recent: ['{{t:ev_sec_recent_releases}}', 'Lançamentos dos seus artistas top nos últimos seis meses.'],
          recpl: ['{{t:pl_section_btn}}', 'Todos eles como playlist.']
        } }
      },
      howto: {
        make: { title: 'Crie uma playlist', slides: [
          'Aperte {{t:pl_section_btn}} ou {{t:ea_add_playlist}} em qualquer coisa: uma música, um álbum, uma parada inteira.',
          '{{t:pl_pick_new}}…',
          '…ou adicione a uma que você já tem.',
          'Ou salve o que está tocando.',
          'Listas inteiras também têm um botão {{t:pl_section_btn}}.'
        ] },
        use: { title: 'Toque e organize', slides: [
          'Abra uma playlist.',
          '{{t:pl_x_play}} ou {{t:pl_x_shuffle}}.',
          'Arraste as músicas para mudar a ordem.',
          'Tire uma.',
          'Mude o nome.'
        ] },
        take: { title: 'Leve para o seu app de música', slides: [
          'Aperte {{t:pl_view_export}}.',
          'Baixe um arquivo para uma ferramenta de importação.',
          'Ou copie a lista como texto.'
        ] },
        auto: { title: 'Playlists automáticas', slides: [
          'Entre na sua conta e olhe embaixo das suas playlists.',
          'Ligue uma parada.',
          'Escolha quantas músicas.',
          'Quando o período termina, a playlist aparece, e uma notificação avisa você.'
        ] }
      },
      options: {
        list: { title: 'Suas playlists', items: {
          sort: ['Ordem', '{{t:pl_x_sort_recent}}, {{t:pl_x_sort_name}} ou {{t:pl_x_sort_size}}.'],
          search: ['Buscar', 'Por nome ou artista.'],
          new: ['{{t:pl_x_new_title}}', 'A fila do player como playlist.']
        } },
        one: { title: 'Uma playlist', items: {
          play: ['{{t:pl_x_play}}', 'Desde o começo.'],
          shuffle: ['{{t:pl_x_shuffle}}', 'Em ordem aleatória.'],
          export: ['{{t:pl_view_export}}', 'Um CSV ou um arquivo de texto.'],
          rename: ['{{t:pl_view_rename}}', 'Outro nome.'],
          del: ['{{t:pl_view_delete}}', 'Para sempre, depois de confirmar.'],
          drag: ['{{t:pl_view_drag}}', 'Mude a ordem.']
        } },
        auto: { title: '{{t:ap_setup_title}}', items: {
          types: ['Paradas', 'Diária, semanal, mensal, anual. Cada uma ligada ou não.'],
          size: ['{{t:ap_size}}', 'De 10 a 100.']
        } }
      },
      challenges: {
        'pl.open': ['Abra uma playlist', 'Clique num cartão.'],
        'pl.sort': ['Mude a ordem das suas playlists', 'Ao lado da busca.'],
        'pl.search': ['Busque nas suas playlists', '{{t:pl_x_search_ph}}.'],
        'pl.play': ['Toque uma playlist', '{{t:pl_x_play}} ou {{t:pl_x_shuffle}}.'],
        'pl.add': ['Adicione algo a uma playlist', 'Pelo menu ⋮ de uma música, ou qualquer botão {{t:pl_section_btn}}.'],
        'pl.export': ['Abra {{t:pl_view_export}}', 'Numa playlist aberta.'],
        'pl.auto': ['Ligue uma playlist automática', 'Embaixo das suas playlists (com login).']
      },
      quiz: {
        q1: ['De onde você pode adicionar músicas a uma playlist?',
          ['Só desta aba', 'Só do player', 'De quase todo lugar: uma música, um álbum, uma parada, uma lista'],
          'Procure {{t:ea_add_playlist}} ou {{t:pl_section_btn}}: em linhas, janelas, paradas e listas.'],
        q2: ['O que tem uma playlist automática semanal?',
          ['As músicas top da semana, criada quando a semana termina', 'As músicas que você adicionou esta semana', 'Os lançamentos desta semana'],
          'A cada semana que termina, as músicas top (quantas você escolheu) viram uma playlist.'],
        q3: ['Como levar uma playlist para o Spotify ou o Apple Music?',
          ['Ela sincroniza sozinha', 'Exporte e carregue o arquivo numa ferramenta de importação', 'Por e-mail'],
          'Exporte um CSV (ou copie como texto) e carregue numa ferramenta como o Soundiiz.']
      },
      tips: [
        'A janela de playlists mostra quantas músicas são novas para cada playlist. As que já estão lá são puladas.',
        'Ligue {{t:ap_row_week}} em {{t:ap_setup_title}} e as músicas top de cada semana viram uma playlist.',
        'Exporte uma playlist como CSV e uma ferramenta de importação leva para o Spotify ou o Apple Music.',
        'Arraste uma música pelo número para subir ou descer na playlist.'
      ]
    },
    // Music player (PLAYER-PLAN.md step 14) — names use the app's own labels ({{t:yt_np_…}})
    smart: {
      title: 'Playlists inteligentes',
      promise: 'Playlists que se enchem sozinhas com regras sobre o que você ouve, e mudam junto com você.',
      scenes: {
        top: { title: 'Playlists inteligentes na sua biblioteca', spots: {
          new: ['{{t:sp_b_card_title}}', 'Crie sua própria playlist inteligente ou misture várias playlists em uma.'],
          create: ['{{t:sp_b_card_btn}}', 'Abre o editor de regras.'],
          mix: ['{{t:sp_mix_btn}}', 'Junta de 2 a 4 playlists em uma.'],
          card: ['Uma playlist inteligente', 'Fica com suas outras playlists e se atualiza sozinha.'],
          tag: ['{{t:sp_tag}}', 'Essa etiqueta marca as que se enchem sozinhas.'],
          change: ['O que mudou', 'Músicas novas e as que saíram desde a última vez que você abriu.'],
          ready: ['{{t:sp_ready_title}}', 'Todas as predefinidas, com um botão de ligar e desligar.'],
          readybtn: ['O botão de uma predefinida', 'Ligado adiciona às suas playlists; desligado tira.']
        } },
        open: { title: 'Uma playlist inteligente', spots: {
          kicker: ['{{t:sp_tag}}', 'Ela se enche sozinha com as regras.'],
          rules: ['As regras', 'O que ela escolhe, em palavras simples.'],
          pick: ['{{t:sp_pick_year}}', 'Algumas playlists predefinidas têm um ajuste próprio, como o ano.'],
          bell: ['{{t:sp_nt_switch}}', 'Uma notificação quando várias músicas novas entram (com login).'],
          edit: ['{{t:sp_b_edit}}', 'Mude as regras.'],
          copy: ['{{t:sp_copy}}', 'Guarda as músicas de hoje numa playlist que não muda.'],
          share: ['{{t:sp_share}}', 'Publica as regras para outras pessoas criarem com o que elas ouvem.'],
          changes: ['{{t:sp_cg_title}}', 'Quais músicas entraram e quais saíram.'],
          newrow: ['{{t:badge_new_songs}}', 'Uma música nova desde a última vez.']
        } },
        build: { title: '{{t:sp_b_title_new}}', spots: {
          name: ['{{t:sp_b_name}}', 'Como chamá-la.'],
          start: ['{{t:sp_b_start}}', 'Em branco, ou uma cópia de uma playlist predefinida para mudar.'],
          match: ['{{t:sp_b_match_all}} / {{t:sp_b_match_any}}', 'Todas as regras, ou só uma.'],
          rule: ['Uma regra', 'O que verificar, como e o valor.'],
          field: ['{{t:sp_b_field}}', 'Toque para escolher de uma lista em que cada regra é explicada: reproduções, paradas, Aspirantes, Novas Entradas, quando você ouve, notas, suas outras playlists…'],
          chart: ['{{t:sp_b_chart}}', 'Uma regra de parada escolhe a parada: diária, semanal, mensal ou anual.'],
          cond: ['{{t:sp_b_condition}}', 'Pelo menos, no top, nos últimos… dias, contém…'],
          value: ['{{t:sp_b_value}}', 'Um número, uma data ou um nome. Artista, álbum e gênero sugerem os seus.'],
          group: ['Um grupo', 'Regras dentro das regras, com o próprio “todas / qualquer uma”.'],
          add: ['{{t:sp_b_add_rule}} / {{t:sp_b_add_group}}', 'Mais regras.'],
          sort: ['{{t:sp_b_sort}}', 'A ordem das músicas, ou aleatória.'],
          size: ['{{t:sp_b_limit}}', 'Quantas músicas, no máximo 500.'],
          per: ['{{t:sp_b_per_artist}}', 'Para um artista não tomar conta.'],
          mode: ['{{t:sp_b_save_as}}', '{{t:sp_b_mode_live}} ou {{t:sp_b_mode_once}}.'],
          count: ['Quantas atendem', 'Muda quando você muda as regras.'],
          desc: ['Em palavras simples', 'As regras numa frase e as primeiras músicas.']
        } },
        mix: { title: '{{t:sp_mix_btn}}', spots: {
          lists: ['{{t:sp_mix_pick}}', 'As inteligentes primeiro, as normais também.'],
          on: ['Uma playlist escolhida', 'O número é a vez dela.'],
          size: ['{{t:sp_mix_size}}', '25, 50 ou 100 músicas.'],
          per: ['{{t:sp_b_per_artist}}', 'Deixa a mistura variada.'],
          name: ['{{t:sp_b_name}}', 'Para quando você salvar.'],
          preview: ['A mistura', 'Uma música de cada playlist, uma de cada vez, sem repetir.'],
          play: ['{{t:sp_mix_play}}', 'Direto no player.'],
          save: ['{{t:sp_mix_save}}', 'Salva como playlist normal.']
        } },
        share: { title: 'Uma playlist inteligente no {{t:nav_board}}', spots: {
          tag: ['{{t:sp_tag}}', 'Posts com uma playlist inteligente têm essa etiqueta.'],
          card: ['A playlist compartilhada', 'As regras dela, não as músicas de ninguém.'],
          desc: ['As regras', 'No seu idioma.'],
          match: ['Com a sua biblioteca', 'Quantas das suas músicas ela teria.'],
          add: ['{{t:sp_share_add}}', 'Cria com o que você ouve.']
        } }
      },
      howto: {
        make: { title: 'Crie uma playlist inteligente', slides: [
          'Toque em {{t:sp_b_card_btn}} no cartão {{t:sp_b_card_title}}.',
          'Comece em branco ou de uma playlist predefinida.',
          'Escolha o que verificar, a condição e o valor.',
          'Adicione um grupo para “isto ou aquilo”.',
          'Veja quantas músicas atendem.',
          'Escolha {{t:sp_b_mode_live}} e toque em {{t:sp_b_save}}.'
        ] },
        ready: { title: 'Use uma playlist predefinida', slides: [
          'Elas têm a etiqueta {{t:sp_tag_ready}}.',
          'Abra uma para ver as regras.',
          'Algumas têm um ajuste, como o ano.',
          'Apagou uma? Adicione de volta em {{t:sp_ready_title}}.',
          'Mudou uma? Ela vira sua. Ative a predefinida de novo aqui.'
        ] },
        changes: { title: 'Veja o que mudou', slides: [
          'O cartão mostra as músicas novas e as que saíram.',
          'Abra: elas aparecem no topo.',
          'Ligue o sininho para receber uma notificação.'
        ] },
        mix: { title: 'Misture playlists', slides: [
          'Toque em {{t:sp_mix_btn}}.',
          'Escolha de 2 a 4 playlists.',
          'Escolha um tamanho.',
          '{{t:sp_mix_play}} ou {{t:sp_mix_save}}.'
        ] },
        share: { title: 'Compartilhe no {{t:nav_board}}', slides: [
          'Toque em {{t:sp_share}} numa playlist inteligente aberta.',
          'Publique: os outros veem as regras.',
          'Eles tocam em {{t:sp_share_add}} e recebem a playlist com o que ouvem.'
        ] }
      },
      options: {
        list: { title: 'No editor', items: {
          sort: ['{{t:sp_b_sort}}', 'Qualquer dado, melhores primeiro ou ao contrário, ou aleatória (uma ordem nova a cada dia).'],
          size: ['{{t:sp_b_limit}}', 'Até 500 músicas.'],
          per: ['{{t:sp_b_per_artist}}', '{{t:sp_mix_any}}, ou um número.'],
          mode: ['{{t:sp_b_save_as}}', '{{t:sp_b_mode_live}}, ou {{t:sp_b_mode_once}} como playlist normal.']
        } },
        one: { title: 'Uma playlist inteligente', items: {
          bell: ['{{t:sp_nt_switch}}', 'Ligado ou não em cada playlist (com login).'],
          copy: ['{{t:sp_copy}}', 'As músicas de hoje, como estão.'],
          share: ['{{t:sp_share}}', 'As regras, para outras pessoas usarem.']
        } }
      },
      challenges: {
        'sp.open': ['Abra uma playlist inteligente', 'Procure a etiqueta {{t:sp_tag}}.'],
        'sp.build': ['Abra o editor de regras', '{{t:sp_b_card_btn}} no cartão {{t:sp_b_card_title}}, ou {{t:sp_b_edit}}.'],
        'sp.mix': ['Abra {{t:sp_mix_btn}}', 'No cartão {{t:sp_b_card_title}}.'],
        'sp.bell': ['Ligue o sininho de uma playlist inteligente', 'Numa playlist inteligente aberta (com login).'],
        'sp.copy': ['Salve uma cópia de uma playlist inteligente', 'O botão de copiar numa playlist inteligente aberta.'],
        'sp.share': ['Compartilhe uma playlist inteligente no {{t:nav_board}}', '📣 numa playlist inteligente aberta (com login).']
      },
      quiz: {
        q1: ['O que é compartilhado quando você compartilha uma playlist inteligente no {{t:nav_board}}?',
          ['Suas músicas', 'As regras dela', 'Um link para o seu perfil'],
          'Só as regras: quem adiciona recebe músicas do que ouve.'],
        q2: ['Você quer uma playlist que nunca mude. O que escolhe?',
          ['{{t:sp_b_mode_once}}, ou {{t:sp_copy}}', '{{t:sp_b_mode_live}}', 'O sininho'],
          '{{t:sp_b_mode_once}} (ou uma cópia) cria uma playlist normal com as músicas de hoje.'],
        q3: ['Como conseguir “músicas de Pop ou Rock que chegaram ao top 10”?',
          ['Duas playlists inteligentes', 'Ordenar por gênero', 'Um grupo com {{t:sp_b_match_any}} para os gêneros, mais uma regra de pico'],
          'Um grupo deixa parte das regras ser “isto ou aquilo” enquanto o resto continua valendo.']
      },
      tips: [
        'Um grupo dentro das regras dá “isto ou aquilo”, como Pop ou Rock, enquanto as outras regras continuam valendo.',
        'Ligue o sininho de uma playlist inteligente e fique sabendo quando várias músicas novas entrarem.',
        '{{t:sp_mix_btn}} junta até 4 playlists em uma, uma música de cada, uma de cada vez.',
        'Uma playlist inteligente compartilhada no {{t:nav_board}} é criada com o que você ouve quando você toca em {{t:sp_share_add}}.'
      ]
    },
    player: {
      title: 'Player de música',
      promise: 'Toque qualquer música das suas paradas, acompanhe a letra, ache o vídeo certo e guarde as músicas que você ama.',
      scenes: {
        card: {
          title: 'O player',
          spots: {
            drag: ['Mova', 'Arraste os pontinhos para colocar o player onde quiser.'],
            stage: ['Modo palco', 'A tela grande: o vídeo grande e a letra ao lado. G faz o mesmo.'],
            bar: ['Diminua', 'Vira um player pequeno no canto (ou embaixo), para você continuar navegando. M faz o mesmo.'],
            close: ['{{t:yt_np_close}}', 'Para a música. Esc faz o mesmo.'],
            media: ['Capa ou vídeo', 'A capa, com um disco que gira enquanto toca, ou o clipe.'],
            src: ['De onde veio o vídeo', '{{t:yt_np_src_official}}, {{t:yt_np_src_search}}, {{t:yt_np_src_saved}} ou {{t:yt_np_src_pick}}. “{{t:yt_np_wrong}}” deixa você escolher outro.'],
            seg: ['{{t:yt_np_art}} / {{t:yt_np_video}}', 'Alterne entre a capa e o clipe. V faz o mesmo.'],
            title: ['A música', 'O nome e o artista. A cor suave atrás vem da capa.'],
            add: ['{{t:yt_np_add}}', 'Coloca a música em qualquer playlist sua. P faz o mesmo.'],
            love: ['♥ Favorites', 'Coloca a música na sua playlist Favorites, ou tira. K faz o mesmo.'],
            story: ['Sua história nas paradas', 'Esta música nas suas paradas: {{t:yt_np_this_week}}, {{t:yt_np_peak}}, {{t:yt_np_your_plays}} e {{t:yt_np_weeks_on}}. Clique num quadro para abrir a música.']
          }
        },
        play: {
          title: 'Tocando',
          spots: {
            seek: ['Progresso', 'Arraste para pular para qualquer ponto da música.'],
            mark: ['A marca verde', 'Onde a play é registrada ({{t:yt_np_scrobble_at}} em {{t:yt_np_tab_tools}}).'],
            note: ['Quando conta', '“Conta em 1:25”, depois “{{t:yt_np_scrobbled_lfm}}”, ou “{{t:yt_np_not_scrobbling}} · {{t:yt_np_connect}}” quando nada salva suas plays.'],
            shuffle: ['{{t:pl_x_shuffle}}', 'Próxima escolhe uma música ao acaso de {{t:yt_np_tab_next}}. X faz o mesmo.'],
            prev: ['{{t:yt_np_prev}}', 'Volta ao começo da música ou, nos 3 primeiros segundos, à anterior. B faz o mesmo.'],
            play: ['{{t:yt_np_playpause}}', 'Espaço faz o mesmo.'],
            next: ['{{t:yt_np_next_a}}', 'A próxima de {{t:yt_np_tab_next}}. N faz o mesmo.'],
            repeat: ['Repetir', 'Desligado, tudo ou esta música (o 1). R faz o mesmo.'],
            tabs: ['Quatro seções', '{{t:yt_np_tab_next}}, {{t:yt_np_tab_lyrics}}, {{t:yt_np_tab_history}} e {{t:yt_np_tab_tools}}.'],
            queue: ['{{t:yt_np_tab_next}}', 'As músicas esperando. Arraste para reordenar; clique com o botão direito numa para mais.'],
            vol: ['{{t:yt_np_volume}}', 'As setas para cima e para baixo fazem o mesmo; 0 silencia.'],
            speed: ['{{t:yt_np_tool_speed}}', 'Mostra a velocidade. Clique para mudar.'],
            sleep: ['{{t:yt_np_sleep}}', 'Para a música depois de um tempo. Mostra quanto falta.'],
            help: ['?', 'Um tour de um minuto pelo player. A tecla ? faz o mesmo.']
          }
        },
        tools: {
          title: '{{t:yt_np_tab_tools}}',
          spots: {
            search: ['{{t:yt_np_tool_search}}', 'Busque um vídeo melhor ou cole um link do YouTube.'],
            similar: ['{{t:yt_np_tool_similar}}', '{{t:yt_np_tool_similar_d}}'],
            sleep: ['{{t:yt_np_sleep}}', '15, 30, 45 ou 60 minutos.'],
            speed: ['{{t:yt_np_tool_speed}}', 'De 0,75× a 2×.'],
            xfade: ['{{t:yt_np_xfade}}', 'Mistura o fim de uma música com a próxima.'],
            scrobble: ['{{t:yt_np_scrobble_at}}', '30 segundos, metade, 70 % ou o fim.'],
            lists: ['{{t:yt_np_tool_lists}}', '{{t:yt_np_tool_lists_d}}'],
            share: ['{{t:yt_np_tool_share}}', '{{t:yt_np_tool_share_d}}'],
            pip: ['{{t:yt_np_pip}}', '{{t:yt_np_tool_pip_d}}'],
            youtube: ['{{t:yt_np_tool_youtube}}', 'O vídeo no youtube.com.'],
            tv: ['{{t:yt_np_tool_tv}}', 'O visual para tela grande, e como levar para a sua TV.'],
            wake: ['{{t:yt_np_tool_wake}}', 'No celular, a música para se a tela bloquear. Ligue isto para ela continuar.'],
            keys: ['{{t:yt_np_tool_keys}}', 'Todas as teclas do player.'],
            tour: ['{{t:yt_np_tool_tour}}', 'O passeio de um minuto pelo player.']
          }
        },
        lyrics: {
          title: '{{t:yt_np_tab_lyrics}}',
          spots: {
            pill: ['{{t:yt_np_lyr_synced}}', 'Esta letra acompanha a música. As “{{t:yt_np_lyr_plain_pill}}” são texto simples.'],
            nudge: ['Tempo', 'A letra está adiantada ou atrasada (um vídeo com introdução)? Mova meio segundo de cada vez.'],
            now: ['A linha que está tocando', 'Grande e brilhante. A lista acompanha a música sozinha.'],
            line: ['Qualquer linha', 'Clique para pular para essa parte da música.']
          }
        },
        find: {
          title: '{{t:yt_np_wrong}}',
          spots: {
            back: ['{{t:yt_np_all_tools}}', 'Volta para os cartões das ferramentas.'],
            search: ['{{t:yt_np_search}}', 'Procure outra versão pelo nome.'],
            paste: ['Cole um link', 'Copie o endereço do vídeo no YouTube e cole aqui.'],
            use: ['{{t:yt_np_use_link}}', 'O player confere o vídeo com a música e toca.']
          }
        },
        small: {
          title: 'O player pequeno',
          spots: {
            who: ['A música', 'Clique para abrir o player completo de novo. Arraste a cápsula para onde quiser.'],
            love: ['♥', 'Favorites, daqui também.'],
            play: ['{{t:yt_np_playpause}}', 'Com {{t:yt_np_prev}} e {{t:yt_np_next_a}} ao lado.'],
            open: ['Abrir', 'Volta ao player completo.'],
            close: ['{{t:yt_np_close}}', 'Para a música.']
          }
        },
        filled: {
          title: '{{t:set_pm_filled}}',
          spots: {
            who: ['A música', 'Clique para abrir o player completo.'],
            seek: ['Progresso', 'Com os tempos. Arraste para pular.'],
            next: ['A próxima', 'A próxima de {{t:yt_np_tab_next}}.'],
            queue: ['{{t:yt_np_tab_next}}', 'Abre o player completo em {{t:yt_np_tab_next}}.'],
            vol: ['{{t:yt_np_volume}}', 'Silenciar e volume.']
          }
        },
        stage: {
          title: 'Modo palco',
          spots: {
            video: ['O vídeo', 'Do tamanho da janela. A tela cheia está a mais um clique.'],
            hint: ['Voltar', 'G ou Esc voltam ao cartão como estava.'],
            full: ['{{t:yt_np_full}}', 'A tela toda, sem o navegador em volta.'],
            back: ['Player pequeno', 'Volta ao cartão.'],
            tabs: ['As seções', 'O modo palco abre em {{t:yt_np_tab_lyrics}}; {{t:yt_np_tab_next}}, {{t:yt_np_tab_history}} e {{t:yt_np_tab_tools}} também estão aqui.'],
            lyrics: ['Letra grande', 'Fácil de acompanhar do outro lado da sala.'],
            controls: ['Controles', 'Embaixo.']
          }
        },
        side: { title: 'No celular, deitado', spots: {
          media: ['Capa ou vídeo', 'Fica à esquerda enquanto você usa o resto.'],
          seg: ['{{t:yt_np_art}} / {{t:yt_np_video}}', 'Alterne entre a capa e o clipe.'],
          tabs: ['As seções', '{{t:yt_np_tab_next}}, {{t:yt_np_tab_lyrics}}, {{t:yt_np_tab_history}} e {{t:yt_np_tab_tools}} abrem à direita, e o vídeo continua à vista.'],
          controls: ['Controles', 'À direita, com a música e a sua história nas paradas em cima.'],
          full: ['{{t:yt_np_full}}', 'No Android também vira a tela. O iPhone não deixa: é só virar o celular.']
        } },
        tv: { title: '{{t:yt_np_tv}}', spots: {
          cover: ['A capa', 'Grande, sobre as cores da própria capa.'],
          title: ['A música', 'Grande o bastante para ler do sofá.'],
          story: ['A sua história nas paradas', 'Pico, suas plays e semanas na parada.'],
          lyrics: ['Karaokê', 'A linha que está sendo cantada, grande. As de volta, menores.'],
          next: ['{{t:yt_np_tv_next}}', 'As próximas quatro músicas.']
        } },
        tvvideo: { title: '{{t:yt_np_tv}} com o vídeo', spots: {
          subs: ['A letra como legenda', 'Por cima do vídeo, como num filme. A próxima linha vem embaixo, menor.'],
          seek: ['Progresso', 'Os controles somem enquanto a música toca. Qualquer tecla, clique ou toque traz eles de volta.'],
          controls: ['Controles', 'O controle remoto da TV também funciona: as setas passam de um botão para outro, OK aperta, Voltar sai.'],
          seg: ['{{t:yt_np_art}} / {{t:yt_np_video}}', 'Alterne entre a capa grande e o vídeo.'],
          exit: ['{{t:yt_np_tv_leave}}', 'Ou Esc. O player volta a ficar como estava.'],
          note: ['O celular como controle', 'Entrou na conta na TV e no celular? O celular vira o controle sozinho.']
        } },
        tvhow: { title: '{{t:yt_np_tvh_how}}', spots: {
          start: ['{{t:yt_np_tvh_start}}', 'Ocupa esta tela.'],
          mine: ['{{t:yt_np_tvh_this}}', 'Como levar para uma TV a partir do aparelho que você está usando: transmitir a aba, transmitir a tela ou espelhar.'],
          link: ['{{t:yt_np_tvh_tv}}', 'Abra dankcharts.fm/?tv=1 na TV e ele já começa no modo TV.'],
          remote: ['O controle', 'As setas e o OK comandam o player. Voltar sai do modo TV.']
        } },
        pill: { title: '{{t:yt_np_tvr_pill}}', spots: {
          pill: ['{{t:yt_np_tvr_pill}}', 'Aparece nos seus outros aparelhos enquanto uma TV está no modo TV. Toque para abrir o controle.'],
          play: ['Tocar / Pausar', 'Direto da pílula.'],
          hide: ['Esconder', 'Esconde a pílula até a TV entrar no modo TV de novo.']
        } },
        remote: { title: 'O controle no celular', spots: {
          now: ['O que a TV está tocando', 'A música e a capa.'],
          seek: ['Progresso', 'Arraste para pular para qualquer parte da música.'],
          ctrls: ['Anterior · Tocar · Próxima', 'A TV obedece na hora.'],
          vol: ['{{t:yt_np_tvr_vol}}', 'Mais baixo ou mais alto, de dez em dez.'],
          seg: ['{{t:yt_np_art}} / {{t:yt_np_video}}', 'O que a TV mostra.'],
          queue: ['{{t:yt_np_tvr_upnext}}', 'Toque numa música para tocar agora, suba, desça ou remova. O ⋮ de qualquer música tem {{t:yt_np_tvr_play_on_tv}} e {{t:yt_np_tvr_add_tv_queue}}.'],
          exit: ['{{t:yt_np_tvr_exit}}', 'A TV volta para o player normal.']
        } }
      },
      howto: {
        video: {
          title: 'Arrume um vídeo errado ou que falta',
          slides: ['Embaixo da imagem, aperte “{{t:yt_np_wrong}}”.', 'Busque outra versão…', '…ou copie o endereço do vídeo no YouTube e cole aqui.', 'Aperte {{t:yt_np_use_link}}. Se for a música certa, o player lembra.']
        },
        fav: {
          title: 'Guarde as músicas que você ama',
          slides: ['Aperte ♥: a música vai para a sua playlist Favorites. Aperte de novo para tirar.', 'Aperte + para colocar em qualquer outra playlist.']
        },
        sleep: {
          title: 'Dormir com música',
          slides: ['Aperte a lua na fileira de baixo.', 'Escolha 15, 30, 45 ou 60 minutos. O botão faz a contagem regressiva.']
        },
        big: {
          title: 'Veja em tela grande',
          slides: ['Aperte o botão de tela em cima (ou G).', 'O vídeo ocupa a janela, com a letra ao lado.', 'Aperte de novo, ou G ou Esc, para voltar.']
        },
        small: {
          title: 'Continue navegando enquanto toca',
          slides: ['Aperte ⌄ em cima (ou M).', 'O player vira uma cápsula pequena no canto. Clique na música para abrir de novo.', 'Prefere embaixo? Ajustes → Perfil → {{t:set_pm_title}}.']
        },
        tv: {
          title: 'Toque na sua TV',
          slides: ['Em {{t:yt_np_tab_tools}}, aperte {{t:yt_np_tool_tv}}.', 'Aperte {{t:yt_np_tvh_start}}. Para levar para a TV, siga os passos do seu aparelho logo abaixo.', 'A capa, a sua história nas paradas e a letra ocupam a tela.', 'Com o vídeo, a letra aparece como legenda. Aperte o botão da TV (ou Esc) para sair.']
        },
        remote: {
          title: 'Use o celular como controle',
          slides: ['Entre na conta na TV e no celular. Enquanto a TV está no modo TV, “{{t:yt_np_tvr_pill}}” aparece no celular.', 'Toque nele: Anterior, Tocar e Próxima, o volume e {{t:yt_np_art}} / {{t:yt_np_video}} comandam a TV.', 'Mude a fila da TV por aqui. Em qualquer música, ⋮ → {{t:yt_np_tvr_play_on_tv}} ou {{t:yt_np_tvr_add_tv_queue}}.']
        }
      },
      options: {
        mini: {
          title: '{{t:set_pm_label}}',
          items: {
            capsule: ['{{t:set_pm_capsule}}', 'Um player pequeno no canto. Arraste para onde quiser.'],
            filled: ['{{t:set_pm_filled}}', 'Embaixo, com progresso, tempos e volume.'],
            bar: ['{{t:set_pm_bar}}', 'Embaixo, só a música e os controles.']
          }
        },
        play: {
          title: 'Reprodução',
          items: {
            speed: ['{{t:yt_np_tool_speed}}', 'Mais devagar ou mais rápido.'],
            xfade: ['{{t:yt_np_xfade}}', '3 ou 6 segundos de mistura entre as músicas.'],
            scrobble: ['{{t:yt_np_scrobble_at}}', 'Quando uma play conta.'],
            sleep: ['{{t:yt_np_sleep}}', 'Para a música depois de um tempo.'],
            shuffle: ['{{t:pl_x_shuffle}}', 'Ordem aleatória de {{t:yt_np_tab_next}}.'],
            repeat: ['Repetir', 'Tudo, ou uma música.'],
            wake: ['{{t:yt_np_tool_wake}}', 'No celular, a música para se a tela bloquear. Isto mantém a tela ligada enquanto toca.']
          }
        }
      },
      challenges: {
        'np.open': ['Toque uma música', 'Qualquer botão de tocar, ou uma música de uma playlist.'],
        'np.tab': ['Abra {{t:yt_np_tab_lyrics}}, {{t:yt_np_tab_history}} ou {{t:yt_np_tab_tools}}', 'As abas embaixo dos controles.'],
        'np.love': ['Coloque uma música em Favorites', 'O ♥ ao lado do nome da música.'],
        'np.find': ['Abra {{t:yt_np_tool_search}}', '“{{t:yt_np_wrong}}”, ou o primeiro cartão de {{t:yt_np_tab_tools}}.'],
        'np.sleep': ['Ligue o timer para dormir', 'A lua na fileira de baixo.'],
        'np.stage': ['Abra o modo palco', 'O botão de tela em cima, ou G.'],
        'np.bar': ['Diminua o player', 'O ⌄ em cima, ou M.'],
        'np.tour': ['Faça o tour do player', 'O ? na fileira de baixo.'],
        'np.tv': ['Abra o modo TV', '{{t:yt_np_tab_tools}} → {{t:yt_np_tool_tv}} → {{t:yt_np_tvh_start}}.']
      },
      quiz: {
        q1: ['O que a marca verde da barra de progresso mostra?', ['O meio da música', 'Onde a play é registrada (scrobble)', 'Onde começa o refrão'], 'Passou dela, a play conta. {{t:yt_np_scrobble_at}} em {{t:yt_np_tab_tools}} muda o lugar dela.'],
        q2: ['O vídeo está errado. O que dá para fazer?', ['Nada, é automático', 'Fechar o player e começar de novo', 'Apertar “{{t:yt_np_wrong}}” e escolher outro ou colar um link do YouTube'], '“{{t:yt_np_wrong}}” abre {{t:yt_np_tool_search}}: busque, ou cole o link certo.'],
        q3: ['Para onde vão as músicas que você marca com ♥?', ['Para uma playlist chamada Favorites', 'Para lugar nenhum, é só uma curtida', 'Para {{t:yt_np_tab_next}}'], 'Favorites é uma playlist normal na aba {{t:nav_playlists}}. Ela não pode ser apagada.']
      },
      tips: ['A marca verde da barra de progresso é onde a play é registrada.', 'Vídeo errado? Cole o link certo do YouTube e o player lembra.', 'Clique em qualquer linha da letra para pular para essa parte da música.', 'Aperte G para o modo palco: o vídeo grande e a letra ao lado.', 'No celular, a música para se a tela bloquear. Ligue {{t:yt_np_tool_wake}} em {{t:yt_np_tab_tools}} para ela continuar.', 'No modo TV com o vídeo, a letra aparece como legenda.', 'Entrou na conta na TV e no celular? “{{t:yt_np_tvr_pill}}” no celular abre um controle.']
    },
    rawdata: {
      title: '{{t:nav_rawdata}}',
      promise: 'Cada play da sua biblioteca, uma linha cada: ache qualquer um, corrija um nome errado e faça a correção valer sempre com regras.',
      scenes: {
        top: { title: 'Cada play', spots: {
          title: ['{{t:sec_raw_data_title}}', 'Sua biblioteca inteira, os mais recentes primeiro.'],
          song: ['Música', 'Digite parte de um título.'],
          artist: ['Artista', 'Digite parte de um nome.'],
          album: ['Álbum', 'Digite parte de um álbum.'],
          date: ['{{t:raw_date_label}}', 'Escolha um período: um atalho como {{t:raw_date_last30}}, ou suas próprias datas De e Até.'],
          summary: ['Quantos', 'Todos os plays, ou quantos combinam.'],
          corr: ['{{t:raw_corrected_only}}', 'Só os plays que uma regra ou uma edição mudou.'],
          dupes: ['{{t:raw_dupes_only}}', 'A mesma música registrada duas vezes em 30 segundos, quase sempre uma falha de scrobble.'],
          export: ['{{t:raw_export}}', 'Os plays que você vê, com seus filtros e sua ordem, num arquivo.'],
          rules: ['{{t:modal_rules_open_btn}}', 'Todas as regras que você salvou.'],
          pager: ['Páginas', 'Primeira, voltar, um número de página, próxima, última.'],
          size: ['{{t:raw_rows_per_page}}', '50, 100, 200 ou 500.'],
          sel: ['Caixas de seleção', 'Marque plays para corrigir vários de uma vez. Esta marca a página toda.'],
          th: ['Ordenar', 'Clique num cabeçalho para ordenar; de novo para inverter.'],
          day: ['Um dia', 'Cada dia tem um título com seus plays. Uma pausa de 30 minutos ou mais aparece como um intervalo.'],
          row: ['Um play', 'Quando, o quê, quem e de qual álbum.'],
          edit: ['Editar', 'Corrija este play.']
        } },
        date: { title: '{{t:raw_date_label}}', spots: {
          btn: ['{{t:raw_date_label}}', 'Mostra o que está escolhido. Clique para mudar.'],
          quick: ['Atalhos', '{{t:raw_date_today}}, {{t:raw_date_last7}}, {{t:raw_date_this_month}}, {{t:raw_date_last_year}} e mais.'],
          from: ['{{t:raw_date_from}}', 'O primeiro dia.'],
          to: ['{{t:raw_date_to}}', 'O último dia.'],
          any: ['{{t:raw_date_any}}', 'Tira as datas de novo.'],
          done: ['{{t:raw_date_done}}', 'Fecha isto.']
        } },
        find: { title: 'Uma busca', spots: {
          artist: ['Um artista', 'Digitado na caixa dele.'],
          date: ['{{t:raw_date_this_year}}', 'Escolhido no botão de data.'],
          summary: ['Quantos', 'Os plays que batem, do total.'],
          clear: ['{{t:raw_clear}}', 'Esvazia todas as caixas e opções de uma vez.'],
          insights: ['O que eles somam', '{{t:raw_ins_first}}, {{t:raw_ins_last}}, {{t:raw_ins_busiest}}, e quantos dias, músicas e artistas.'],
          day: ['Um dia', 'Com quantos dos plays encontrados ele teve.']
        } },
        sel: { title: 'Vários plays de uma vez', spots: {
          head: ['Marque a página', 'Marca todos os plays desta página.'],
          ticked: ['Plays marcados', 'Shift + clique marca todos os que estão no meio.'],
          count: ['Quantos', 'Marcados até agora.'],
          edit: ['{{t:raw_sel_edit}}', 'Corrija todos numa janela só.'],
          all: ['Todos os da lista', 'Marca todos os plays que batem, em todas as páginas.'],
          clear: ['{{t:raw_sel_clear}}', 'Desmarca todos.']
        } },
        bulk: { title: '{{t:raw_sel_edit}}', spots: {
          title: ['Quantos', '{{t:raw_bulk_sub}}'],
          artist: ['{{t:ed_label_artist}}', 'Mostra o nome quando todos os marcados têm o mesmo.'],
          song: ['{{t:ed_label_song}}', 'Se forem diferentes, deixe vazio e cada um mantém o seu.'],
          album: ['{{t:modal_label_album}}', 'O mesmo.'],
          rule: ['{{t:ed_rule}}', '{{t:ed_rule_note}}'],
          note: ['Sem Planilha Google', 'As correções duram até a página recarregar, a não ser que você ligue {{t:ed_rule}}.'],
          save: ['Salvar', 'Corrige todos os marcados.'],
          cancel: ['Cancelar', 'Nada muda.']
        } },
        edit: { title: '{{t:ed_title}}', spots: {
          artist: ['{{t:ed_label_artist}}', 'Com sugestões da sua biblioteca enquanto você digita.'],
          track: ['{{t:ed_label_song}}', 'O título da música.'],
          album: ['{{t:modal_label_album}}', 'Pode ficar vazio.'],
          time: ['{{t:ed_label_played}}', 'Quando foi ouvida.'],
          now: ['{{t:modal_now_btn}}', 'Põe este minuto.'],
          all: ['{{t:ed_scope}}', '{{t:ed_scope_one}}, ou todos os plays desta música.'],
          rule: ['{{t:ed_rule}}', '{{t:ed_rule_note}}'],
          save: ['{{t:ed_save}}', 'Muda aqui e nos lugares marcados em {{t:ed_save_to}}.'],
          cancel: ['Cancelar', 'Nada muda.']
        } },
        corr: { title: '{{t:raw_corrected_only}}', spots: {
          corr: ['{{t:raw_corrected_only}}', 'Ligado.'],
          row: ['Um play corrigido', 'Uma linha fina à esquerda.'],
          badge: ['~', 'Passe o mouse para ver como era antes.']
        } },
        rules: { title: '{{t:modal_rules_title}}', spots: {
          count: ['Quantas', 'Suas regras salvas.'],
          search: ['Buscar', 'Ache uma regra por qualquer nome nela.'],
          list: ['As regras', 'Cada uma: o que procura e no que transforma.'],
          rule: ['Uma regra', 'Aplicada toda vez que seus plays carregam, de qualquer fonte. Apague aqui.'],
          export: ['{{t:modal_rules_export}}', 'Salva num arquivo.'],
          import: ['{{t:modal_rules_import}}', 'Carrega um arquivo de regras.']
        } }
      },
      howto: {
        find: { title: 'Ache qualquer play', slides: [
          'Digite parte de uma música, artista ou álbum.',
          'Ou escolha datas: um atalho, ou suas próprias De e Até.',
          'Quantos batem, e o que eles somam.',
          'Ordene por qualquer coluna.',
          'Passe as páginas.'
        ] },
        fix: { title: 'Corrija um nome errado', slides: [
          'Aperte Editar no play.',
          'Corrija o nome.',
          'Escolha todos os plays da música…',
          '…e ligue {{t:ed_rule}}, para os plays novos chegarem certos também.',
          '{{t:ed_save}}.',
          'Agora o play tem um ~.'
        ] },
        bulk: { title: 'Corrija vários de uma vez', slides: [
          'Marque os plays. Shift + clique marca todos os que estão no meio.',
          'Aperte {{t:raw_sel_edit}}.',
          'Digite o nome certo. Uma caixa vazia mantém o de cada um.',
          'Ligue {{t:ed_rule}} para a correção valer também para os novos.',
          'Salve.'
        ] },
        rules: { title: 'Cuide das suas regras', slides: [
          'Abra {{t:modal_rules_open_btn}}.',
          'Cada regra e o que ela faz.',
          'Ache uma.',
          'Salve todas num arquivo…',
          '…e carregue em outro aparelho.'
        ] }
      },
      options: {
        table: { title: 'A tabela', items: {
          filters: ['Música / artista / álbum', 'Digite para filtrar.'],
          date: ['{{t:raw_date_label}}', 'Atalhos, ou suas próprias De e Até.'],
          corr: ['{{t:raw_corrected_only}}', 'Só os que mudaram.'],
          dupes: ['{{t:raw_dupes_only}}', 'Plays registrados duas vezes em 30 segundos.'],
          size: ['{{t:raw_rows_per_page}}', '50, 100, 200, 500.'],
          sort: ['Ordenar', 'Qualquer coluna, nos dois sentidos.']
        } },
        edit: { title: '{{t:ed_title}}', items: {
          all: ['{{t:ed_scope}}', '{{t:ed_scope_one}}, ou todos os da música.'],
          rule: ['{{t:ed_rule}}', 'Para os que chegarem depois.'],
          save: ['{{t:ed_save}}', 'E a planilha do Google ou o Last.fm em {{t:ed_save_to}} quando conectados.']
        } },
        rules: { title: '{{t:modal_rules_title}}', items: {
          export: ['{{t:modal_rules_export}}', 'Um backup das suas regras.'],
          import: ['{{t:modal_rules_import}}', 'Traga de volta.']
        } }
      },
      challenges: {
        'rd.filter': ['Busque na tabela', 'Música, artista, álbum ou data.'],
        'rd.sort': ['Ordene por uma coluna', 'Clique num cabeçalho.'],
        'rd.page': ['Vá para outra página', 'Acima ou abaixo da tabela.'],
        'rd.size': ['Mude {{t:raw_rows_per_page}}', 'Acima da tabela.'],
        'rd.corr': ['Mostre só os corrigidos', '{{t:raw_corrected_only}}.'],
        'rd.dupes': ['Procure duplicados', '{{t:raw_dupes_only}}.'],
        'rd.bulk': ['Corrija vários de uma vez', 'Marque e aperte {{t:raw_sel_edit}}.'],
        'rd.edit': ['Abra um play para editar', 'O lápis no fim de uma linha.'],
        'rd.rules': ['Abra {{t:modal_rules_title}}', 'Acima da tabela.']
      },
      quiz: {
        q1: ['Uma música está escrita de dois jeitos na sua biblioteca. O que resolve de vez?',
          ['Editar um play', 'Editar escolhendo todos os plays da música e com “{{t:ed_rule}}” ligado', 'Apagar a música'],
          'Todos os plays corrige os que você já tem; “{{t:ed_rule}}” corrige os novos conforme chegam.'],
        q2: ['Como achar tudo o que você ouviu em março de 2024?',
          ['Ordenando por artista', 'Digitando “2024” na busca de música', 'Escolhendo de 1 a 31 de março de 2024 no botão de data'],
          'O botão de data aceita atalhos ou suas próprias De e Até.'],
        q3: ['O que quer dizer o ~ ao lado de uma linha?',
          ['Uma regra ou uma edição mudou aquele play', 'Foi ouvido duas vezes', 'É uma versão ao vivo'],
          'Passe o mouse para ver o nome que ele tinha antes.']
      },
      tips: [
        'O botão de data de {{t:nav_rawdata}} tem atalhos como {{t:raw_date_last_month}}, ou escolha suas próprias De e Até.',
        'Ligue “{{t:ed_rule}}” ao corrigir um nome, e os plays novos chegam certos.',
        'Faça backup das suas regras de correção com {{t:modal_rules_export}}.',
        'Ligue {{t:raw_corrected_only}} para ver tudo o que uma regra mudou.'
      ]
    },
    board: {
      title: '{{t:nav_board}}',
      promise: 'Sugira funções, relate bugs, tire dúvidas e converse sobre música com outros ouvintes, e veja o que está planejado.',
      scenes: {
        top: { title: 'O fórum', spots: {
          title: ['{{t:board_title}}', 'Um fórum para todo mundo que usa o dankcharts.'],
          signin: ['Entrar', 'Qualquer pessoa pode ler; entrando, você pode postar, responder e votar.'],
          chips: ['Categorias', '{{t:board_cat_suggestion}}, {{t:board_cat_bug}}, {{t:board_cat_question}} e {{t:board_cat_discussion}}, com quantos posts cada.'],
          chip: ['Uma categoria', 'Toque para ver só essas.'],
          search: ['Buscar', '{{t:board_search}}'],
          status: ['{{t:board_status_label}}', '{{t:board_status_open}}, {{t:board_status_planned}}, {{t:board_status_progress}}, {{t:board_status_done}} ou {{t:board_status_declined}}.'],
          sort: ['{{t:board_sort_top}} / {{t:board_sort_new}} / {{t:board_sort_active}}', 'Mais votos, mais novos ou última resposta.'],
          newbtn: ['{{t:board_new}}', 'Escreva um post.'],
          pinned: ['{{t:board_pinned}}', 'Sempre no topo.'],
          post: ['Um post', 'Clique para ler inteiro com as respostas.'],
          vote: ['{{t:board_vote}}', 'Um voto cada. Toque de novo para tirar.'],
          cat: ['Categoria', 'Que tipo de post é.'],
          st: ['{{t:board_status_label}}', 'Em que pé está. Definido pela equipe.'],
          meta: ['Quem e quando', 'O autor, quando e quantas respostas.']
        } },
        post: { title: 'Um post', spots: {
          vote: ['{{t:board_vote}}', 'Os votos ajudam a decidir o que vem depois.'],
          title: ['O post', 'O título e a categoria.'],
          body: ['Inteiro', 'Tudo o que o autor escreveu.'],
          actions: ['{{t:board_copy_link}}', 'Um link direto para este post. Os seus também têm Editar e Apagar.'],
          replies: ['Respostas', 'As mais antigas primeiro.'],
          reply: ['Uma resposta', 'O autor e quando.'],
          form: ['Responder', 'Escreva uma (com login).']
        } },
        new: { title: '{{t:board_new}}', spots: {
          cats: ['Categoria', 'Escolha uma.'],
          title: ['Título', '{{t:board_title_ph}}.'],
          body: ['Detalhes', 'Opcional.'],
          foot: ['{{t:board_post}}', '{{t:board_public_note}}']
        } }
      },
      howto: {
        read: { title: 'Veja do que estão falando', slides: [
          'Escolha uma categoria.',
          'Ordene por votos, mais novos ou última resposta.',
          'Abra um post.',
          'Leia as respostas.'
        ] },
        post: { title: 'Poste algo', slides: [
          'Entre com o Google.',
          'Aperte {{t:board_new}}.',
          'Escolha uma categoria.',
          'Escreva um título (e detalhes, se quiser).',
          'Aperte {{t:board_post}}.'
        ] },
        follow: { title: 'Vote e acompanhe', slides: [
          'Vote no que você mais quer.',
          'O status mostra em que pé está.',
          'Veja só {{t:board_status_planned}} ou {{t:board_status_done}}.',
          'Participe com uma resposta.'
        ] }
      },
      options: {
        list: { title: 'A lista', items: {
          cat: ['Categoria', 'Todas, ou um tipo.'],
          status: ['{{t:board_status_label}}', 'Qualquer um, ou um só.'],
          sort: ['{{t:board_sort}}', '{{t:board_sort_top}}, {{t:board_sort_new}} ou {{t:board_sort_active}}.'],
          search: ['Buscar', 'Títulos, texto e nomes.']
        } },
        post: { title: 'Num post', items: {
          vote: ['{{t:board_vote}}', 'Um por pessoa.'],
          link: ['{{t:board_copy_link}}', 'Compartilhe o post.'],
          reply: ['{{t:board_reply_btn}}', 'Com login.']
        } }
      },
      challenges: {
        'bd.cat': ['Escolha uma categoria', 'Os botões acima da lista.'],
        'bd.sort': ['Ordene o fórum de outro jeito', '{{t:board_sort_new}} ou {{t:board_sort_active}}.'],
        'bd.status': ['Filtre por status', '{{t:board_status_all}}.'],
        'bd.search': ['Busque no fórum', '{{t:board_search}}'],
        'bd.open': ['Abra um post', 'Clique num.'],
        'bd.new': ['Aperte {{t:board_new}}', 'No canto superior direito.']
      },
      quiz: {
        q1: ['O que você precisa para postar ou votar?',
          ['Nada', 'Entrar com o Google', 'Uma conta do Last.fm'],
          'Qualquer pessoa pode ler o fórum; postar, responder e votar exigem login.'],
        q2: ['O que o status de um post diz?',
          ['Em que pé está a ideia ou o bug: planejado, em andamento, feito…', 'Quantas pessoas leram', 'Quando foi postado'],
          'A equipe define, então você vê o que vem por aí.'],
        q3: ['O que aparece com o seu post?',
          ['Seu e-mail', 'Seu histórico de músicas', 'Seu nome e sua foto de perfil do Google'],
          'Seu nome e foto aparecem. Seu e-mail nunca.']
      },
      tips: [
        'Filtre o {{t:nav_board}} por {{t:board_status_planned}} para ver o que vem por aí.',
        'Ordene o {{t:nav_board}} por {{t:board_sort_active}} para achar onde estão conversando agora.',
        'Tem uma ideia? Poste no {{t:nav_board}} em {{t:board_cat_suggestion}}.'
      ]
    },
    settings: {
      title: '{{t:set_title}}',
      promise: 'Conecte o que você ouve, escolha como suas paradas funcionam, um visual e um idioma, e entre na sua conta para tudo seguir você em qualquer aparelho.',
      scenes: {
        bar: { title: 'A barra de cima', spots: {
          search: ['{{t:tb_search}}', 'Ache qualquer música, artista ou álbum da sua biblioteca. A tecla / também abre.'],
          news: ['{{t:footer_changelog}}', 'O que mudou no site desde a sua última visita.'],
          sync: ['{{t:tooltip_sync_now}}', 'Traz seus plays mais novos da sua fonte.'],
          settings: ['{{t:set_title}}', 'Tudo desta lição.'],
          theme: ['{{t:set_theme}}', 'Doze temas de cor.'],
          lang: ['{{t:set_language}}', 'English, Español, Português (BR) ou Português (PT).'],
          signin: ['{{t:tb_sign_in}}', 'Com o Google: suas configurações, playlists, avaliações, prêmios e seu progresso neste guia seguem você em qualquer aparelho.']
        } },
        source: { title: '{{t:set_tab_source}}', spots: {
          search: ['{{t:set_search_ph}}', 'Digite uma palavra para ir direto a qualquer configuração.'],
          tabs: ['Quatro abas', '{{t:set_tab_source}}, {{t:set_tab_charts}}, {{t:set_tab_releases}} e {{t:set_tab_profile}}.'],
          cards: ['De onde vêm seus plays', 'Escolha uma de três.'],
          sheets: ['Google Sheets', '{{t:set_card_sheets_note}}: sua própria planilha, preenchida pelo Last.fm a cada 90 minutos.'],
          lastfm: ['Last.fm', '{{t:set_card_lastfm_note}}: só o seu nome de usuário.'],
          file: ['{{t:set_card_file_name}}', '{{t:set_card_file_note}}: um arquivo com seus plays, sem conta.'],
          url: ['{{t:set_sheet_url}}', 'Cole o link da sua planilha. O botão do modelo faz uma cópia para você.'],
          tab: ['{{t:set_sheet_tab}}', 'A aba que tem seus plays.'],
          auto: ['{{t:set_adv_summary}}', 'Passo a passo, com imagens, para uma planilha que se preenche sozinha.'],
          account: ['{{t:set_lfm_account}}', '{{t:set_lfm_hint_idle}}'],
          connect: ['Conectar', 'Abre o Last.fm para aprovar. Só diz conectado quando o Last.fm aceitou.'],
          close: ['Fechar', 'Quando algo precisa ser salvo, {{t:set_save_load}} aparece aqui.']
        } },
        lastfm: { title: 'Last.fm', spots: {
          card: ['Last.fm', 'O jeito mais rápido de começar.'],
          user: ['{{t:set_lfm_user}}', '{{t:set_lfm_hint}}'],
          dirty: ['{{t:set_unsaved}}', 'Aparece enquanto uma mudança não foi salva.'],
          save: ['{{t:set_save_load}}', 'Salva e carrega seus plays.']
        } },
        file: { title: '{{t:set_card_file_name}}', spots: {
          card: ['{{t:set_card_file_name}}', 'Para dar uma olhada uma vez, sem conta.'],
          drop: ['{{t:set_drop}}', 'Uma exportação do Last.fm ou um CSV com seus plays.']
        } },
        charts: { title: '{{t:set_tab_charts}}', spots: {
          tab: ['{{t:set_tab_charts}}', 'Como suas paradas funcionam.'],
          week: ['{{t:set_week_label}}', '{{t:set_week_hint}}'],
          svc: ['{{t:set_ms_label}}', '{{t:set_ms_hint}}.'],
          sections: ['{{t:set_cp_title}}', 'Ligue ou desligue {{t:set_cp_tm}}, {{t:set_cp_stats}} e {{t:set_cp_cert}}.'],
          stats: ['{{t:set_cp_stats}}', '{{t:set_cp_stats_note}}'],
          events: ['{{t:set_events_title}}', 'Quantos dos seus artistas top a aba {{t:nav_events}} acompanha.'],
          d100: ['{{t:d100_auto}}', 'Sua semana vai sozinha para {{t:nav_dank100}} (com login).'],
          anim: ['{{t:set_anim}}', 'As paradas repetem os movimentos toda vez que abrem.'],
          split: ['{{t:set_nosplit}}', '{{t:set_nosplit_note}}'],
          credit: ['{{t:set_credit}}', 'Uma participação também conta nos seus prêmios.']
        } },
        releases: { title: '{{t:set_tab_releases}}', spots: {
          tab: ['{{t:set_tab_releases}}', 'Singles, EPs e certificações.'],
          wiz: ['{{t:ru_wiz_card_t}}', 'Uma janela guiada: responda algumas perguntas com músicas de exemplo reais e ela ajusta tudo para você.'],
          detect: ['{{t:rtd_setting}}', 'Marca singles, EPs, discos ao vivo e trilhas sonoras pelo título e pelo Deezer.'],
          album: ['{{t:set_cert_title}}', 'Os plays que um álbum precisa para {{t:set_cert_gold}}, {{t:set_cert_plat}} e {{t:set_cert_diamond}}.'],
          song: ['{{t:ig_type_songs}}', 'E uma música.'],
          single: ['{{t:rtype_single_plural}}', 'Os singles têm os seus.'],
          ep: ['{{t:rtype_ep_plural}}', 'E os EPs.'],
          reset: ['{{t:set_cert_reset}}', 'Volta aos números padrão.'],
          rollup: ['{{t:rollup_label}}', 'Os plays de um single também contam para o álbum.']
        } },
        profile: { title: '{{t:set_tab_profile}}', spots: {
          tab: ['{{t:set_tab_profile}}', 'Você, o visual e seus backups.'],
          name: ['{{t:set_display_name}}', 'Aparece na página e na aba do navegador.'],
          tz: ['{{t:set_timezone}}', '{{t:set_timezone_hint}}'],
          player: ['{{t:set_pm_title}}', '{{t:set_pm_label}}: como o player fica quando você o encolhe.'],
          themes: ['{{t:set_theme}}', 'Doze temas, escuros e claros.'],
          theme: ['Seu tema', 'O que você usa agora.'],
          lang: ['{{t:set_language}}', 'O site inteiro, este guia também.'],
          backups: ['{{t:set_backups}}', 'Com login, uma cópia fica na sua conta todo dia. Restaure a que quiser.'],
          dl: ['{{t:set_backup_download}}', 'Um arquivo que fica com você. Tem suas chaves de API, então guarde em lugar privado.'],
          restore: ['{{t:set_backup_restore_file}}', 'Restaura um arquivo de backup.']
        } },
        search: { title: 'Ache uma configuração', spots: {
          search: ['{{t:set_search_ph}}', 'Digite o que você procura.'],
          results: ['Resultados', 'Cada configuração com essa palavra, e a aba dela.'],
          result: ['Um resultado', 'Clique para ir direto.']
        } },
        theme: { title: '{{t:set_theme}}', spots: {
          btn: ['{{t:set_theme}}', 'O ponto mostra a sua cor.'],
          panel: ['Doze temas', 'Seis cores, cada uma escura e clara.'],
          on: ['O seu', 'O que você usa agora.']
        } },
        lang: { title: '{{t:set_language}}', spots: {
          btn: ['{{t:set_language}}', 'Mostra o código do seu idioma.'],
          panel: ['Quatro idiomas', 'O site inteiro muda de uma vez.'],
          on: ['O seu', 'O que você usa agora.']
        } },
        acct: { title: 'Sua conta', spots: {
          btn: ['Sua foto', 'Abre o menu da sua conta.'],
          dot: ['Novidade', 'Tem algo novo em {{t:nt_title}}.'],
          name: ['Você', 'A conta Google com que você entrou.'],
          nt: ['{{t:nt_title}}', 'Com quantas são novas.'],
          out: ['{{t:tb_sign_out}}', 'Este aparelho para de sincronizar. Seus dados continuam na sua conta.']
        } },
        nt: { title: '{{t:nt_title}}', spots: {
          tabs: ['Todas / Não lidas', 'Tudo, ou só o que é novo.'],
          group: ['Por dia', 'Hoje, ontem, antes.'],
          row: ['Uma notificação', 'Clique para ir até lá: uma playlist nova, uma certificação, uma resposta, a trilha sonora do seu mês, um recorde.'],
          tile: ['De que tipo', 'A cor e o ícone.'],
          cat: ['Tipo e hora', 'Playlist, certificação, fórum, trilha sonora, recorde.'],
          dismiss: ['✕', 'Tira só esta.'],
          foot: ['{{t:nt_clear}} / {{t:nt_read_all}}', 'Limpar tudo pergunta antes.'],
          close: ['Fechar', 'Esc faz o mesmo.']
        } }
      },
      howto: {
        connect: { title: 'Conecte o que você ouve', slides: [
          'Abra {{t:set_title}}.',
          'Escolha de onde vêm seus plays.',
          'Google Sheets: cole o link da sua planilha.',
          'Last.fm: digite seu usuário.',
          'Ou solte um arquivo.',
          'Aperte {{t:set_save_load}}.'
        ] },
        tune: { title: 'Deixe as paradas do seu jeito', slides: [
          'O dia em que suas semanas começam.',
          'Seu fuso horário: quando os dias começam.',
          'Quais seções as páginas das paradas mostram.',
          'Quantos plays uma certificação pede.',
          'Não achou algo? Busque.'
        ] },
        look: { title: 'Escolha um visual e um idioma', slides: [
          'O ponto colorido na barra de cima.',
          'Doze temas, escuros e claros.',
          'O globo: seu idioma.',
          'Quatro idiomas.',
          'Os dois também estão em {{t:set_tab_profile}}.'
        ] },
        account: { title: 'Entre e proteja tudo', slides: [
          'Entre com o Google.',
          'Sua foto abre o seu menu.',
          '{{t:nt_title}}: o que aconteceu enquanto você não estava.',
          'Clique numa para ir até lá.',
          'Backups: um por dia, e um arquivo que você pode guardar.'
        ] }
      },
      options: {
        source: { title: '{{t:set_tab_source}}', items: {
          sheets: ['Google Sheets', 'Sua própria planilha, sempre em dia.'],
          lastfm: ['Last.fm', 'Seu usuário.'],
          file: ['{{t:set_card_file_name}}', 'Um arquivo, uma vez.'],
          connect: ['{{t:set_lfm_account}}', 'Adicione e edite plays aqui.']
        } },
        charts: { title: '{{t:set_tab_charts}}', items: {
          week: ['{{t:set_week_label}}', 'Qualquer dia.'],
          svc: ['{{t:set_ms_label}}', 'Spotify, Apple Music ou Deezer.'],
          sections: ['{{t:set_cp_title}}', 'Cada uma ligada ou não.'],
          events: ['{{t:set_events_title}}', 'Seus 10 a 200 artistas top.'],
          d100: ['{{t:d100_auto}}', 'Com login.'],
          anim: ['{{t:set_anim}}', 'Toda vez.'],
          split: ['{{t:set_nosplit}}', 'Para nomes “A, B”.'],
          credit: ['{{t:set_credit}}', 'Participações contam nos prêmios.']
        } },
        releases: { title: '{{t:set_tab_releases}}', items: {
          detect: ['{{t:rtd_setting}}', 'Títulos e Deezer.'],
          apart: ['{{t:rtype_sep_singles}}', '{{t:rtype_sep_with}} ou {{t:rtype_sep_apart}}; os EPs igual.'],
          rollup: ['{{t:rollup_label}}', '{{t:rollup_off}}, {{t:rollup_modal}} ou {{t:rollup_charts}}.'],
          cert: ['{{t:set_cert_title}}', 'Para álbuns, músicas, singles e EPs.']
        } },
        profile: { title: '{{t:set_tab_profile}}', items: {
          name: ['{{t:set_display_name}}', 'Seu nome na página.'],
          tz: ['{{t:set_timezone}}', 'O deste computador, até você mudar.'],
          theme: ['{{t:set_theme}}', 'Doze.'],
          lang: ['{{t:set_language}}', 'Quatro.'],
          backups: ['{{t:set_backups}}', 'Todo dia na sua conta; um arquivo quando quiser.']
        } }
      },
      challenges: {
        'set.open': ['Abra {{t:set_title}}', 'A engrenagem na barra de cima.'],
        'set.tab': ['Abra outra aba de {{t:set_title}}', '{{t:set_tab_charts}}, {{t:set_tab_releases}} ou {{t:set_tab_profile}}.'],
        'set.search': ['Busque nas configurações', '{{t:set_search_ph}}'],
        'set.theme': ['Experimente um tema', 'O ponto colorido na barra de cima.'],
        'set.lang': ['Mude o idioma', 'O globo na barra de cima. (Volte do mesmo jeito.)'],
        'set.backup': ['{{t:set_backup_download}}', '{{t:set_title}} → {{t:set_tab_profile}}.'],
        'set.nt': ['Abra {{t:nt_title}}', 'Sua foto na barra de cima (com login).']
      },
      quiz: {
        q1: ['Qual fonte de dados não precisa de nenhuma conta?',
          ['Google Sheets', 'Last.fm', '{{t:set_card_file_name}}'],
          'Envie um arquivo com seus plays e suas paradas são feitas com ele, sem cadastro em lugar nenhum.'],
        q2: ['O que entrar com o Google faz?',
          ['Suas configurações, playlists, avaliações, prêmios e progresso do guia seguem você em qualquer aparelho', 'Deixa suas paradas públicas', 'É preciso para ver qualquer parada'],
          'Suas paradas funcionam sem isso; entrar mantém tudo igual em todos os aparelhos, com backups diários.'],
        q3: ['Você quer que as semanas comecem na segunda. Onde muda?',
          ['{{t:set_tab_profile}}', '{{t:set_tab_charts}} → {{t:set_week_label}}', 'A barra de datas'],
          'É a primeira configuração da aba {{t:set_tab_charts}}, e refaz todas as semanas de uma vez.']
      },
      tips: [
        'Não acha uma configuração? Digite uma palavra em {{t:set_search_ph}} e vá direto.',
        'Doze temas: experimente um claro de dia.',
        'Baixe de vez em quando um arquivo de backup em {{t:set_title}} → {{t:set_tab_profile}}.',
        'Com login, sua foto mostra um ponto quando tem algo novo em {{t:nt_title}}.'
      ]
    },
    releases: {
      title: 'Lançamentos e contagem de álbuns',
      promise: 'Decida como os plays de singles, EPs e edições deluxe contam para o álbum: veja cada mudança antes de acontecer e volte atrás quando quiser.',
      scenes: {
        /* Album Counting, one picture per chapter (2026-11-30: the switches
           are cards in four chapters now, see RU_CHAPTERS in app.js) */
        feed: { title: '{{t:ru_ch_feed_t}}', spots: {
          title: ['{{t:ru_group_title}}', 'Todas as opções que decidem para quais outros lançamentos um play também conta. Seus plays nunca mudam.'],
          singles: ['{{t:rollup_label}}', '{{t:rollup_off}}, {{t:rollup_modal}} ou {{t:rollup_charts}}. O nível das paradas precisa dos singles fora da parada de álbuns.'],
          eps: ['{{t:ru_row_eps}}', 'Os mesmos três níveis para EPs.'],
          single: ['{{t:ru_row_single_all}}', 'Um single conta os plays das músicas dele vindos de qualquer lançamento.']
        } },
        editions: { title: '{{t:ru_ch_editions_t}}', spots: {
          deluxe: ['{{t:ru_row_deluxe}}', '{{t:ru_opt_dlx_own}}, {{t:ru_opt_dlx_all}}, {{t:ru_opt_dlx_new}} ou {{t:ru_opt_dlx_merge}}.'],
          best: ['{{t:ru_row_best}}', 'As coletâneas de sucessos que você marcou e as coletâneas de Vários artistas.']
        } },
        shared: { title: '{{t:ru_ch_shared_t}}', spots: {
          persong: ['{{t:ru_row_persong}}', 'Um single de duas músicas pode somar para dois álbuns.'],
          pick: ['{{t:ru_row_pick}}', '{{t:ru_opt_most}} ou {{t:ru_opt_first}}.'],
          albums: ['{{t:ru_row_share_albums}}', '{{t:ru_opt_off}}, só duetos ou todos os álbuns que têm a música.'],
          share: ['{{t:ru_row_share_singles}}', 'Os plays de um single também chegam a cada EP e deluxe que tem a música.'],
          shareeps: ['{{t:ru_row_share_eps}}', 'EPs com a mesma música dão uns aos outros os próprios plays dela.']
        } },
        dates: { title: '{{t:ru_ch_dates_t}}', spots: {
          early: ['{{t:ru_row_early}}', 'Para o Histórico, os certificados e a página do álbum. As paradas semanais nunca contam.'],
          cert: ['{{t:ru_row_cert}}', '{{t:ru_opt_cert_follow}}, {{t:ru_opt_cert_always}} ou {{t:ru_opt_cert_never}}.']
        } },
        ask: { title: 'A janela de prévia', spots: {
          title: ['O que você vai mudar', 'Aparece antes de algo mudar nas suas paradas.'],
          warn: ['O aviso', 'O que essa opção faz nas suas paradas, em palavras simples.'],
          preview: ['{{t:ru_pv_head}}', 'Contado com a sua própria biblioteca: álbuns que sobem e descem, certificados, semanas com outro #1 e as maiores mudanças.'],
          cancel: ['{{t:ru_ask_cancel}}', 'Nada muda. Esc faz o mesmo.'],
          ok: ['{{t:ru_ask_ok}}', 'Aplica. Você sempre pode voltar.']
        } },
        types: { title: '{{t:set_tab_releases}}', spots: {
          singles: ['{{t:rtype_sep_singles}}', '{{t:rtype_sep_with}}, {{t:rtype_sep_apart}} (parada própria) ou {{t:rtype_sep_out}}.'],
          eps: ['{{t:rtype_sep_eps}}', 'O mesmo para EPs.'],
          deluxe: ['{{t:rtype_sep_deluxes}}', 'Para lançamentos que você marcou como {{t:rtype_deluxe}} na página deles.']
        } }
      },
      howto: {
        turnon: { title: 'Contar os singles nas paradas de álbuns', slides: [
          'Coloque {{t:rtype_sep_singles}} em {{t:rtype_sep_apart}} ou {{t:rtype_sep_out}}.',
          'Escolha {{t:rollup_charts}}.',
          'Leia o que mudaria na sua biblioteca.',
          'Toque em {{t:ru_ask_ok}} — ou {{t:ru_ask_cancel}} e nada muda.'
        ] },
        deluxe: { title: 'Contar uma edição deluxe', slides: [
          'Na página da deluxe, mude o tipo para {{t:rtype_deluxe}} e escolha o álbum ({{t:rp_deluxe_of}}).',
          'Escolha o que uma deluxe conta.',
          'Veja a prévia e aplique.'
        ] },
        back: { title: 'Voltar como era', slides: [
          'Abra {{t:ru_group_title}}, ou escolha {{t:ru_setup_before}} mais abaixo nesta lição.',
          'A janela mostra o que volta.',
          'Nada foi escrito nos seus plays, na sua planilha ou no Last.fm, então cada número volta exato.'
        ] }
      },
      options: {
        switches: { title: '{{t:ru_group_title}}', items: {
          singles: ['{{t:rollup_label}}', 'Desligado até você ligar.'],
          eps: ['{{t:ru_row_eps}}', 'Os mesmos níveis dos singles.'],
          deluxe: ['{{t:ru_row_deluxe}}', 'Precisa de lançamentos marcados como {{t:rtype_deluxe}}.'],
          persong: ['{{t:ru_row_persong}}', 'Por música, ou o single inteiro.'],
          pick: ['{{t:ru_row_pick}}', 'Corrija uma escolha errada com a data de início do álbum.'],
          early: ['{{t:ru_row_early}}', 'As paradas semanais sempre esperam o álbum.'],
          cert: ['{{t:ru_row_cert}}', 'Todos os certificados leem o mesmo ajuste.'],
          best: ['{{t:ru_row_best}}', 'Marque uma coletânea de sucessos na página dela.'],
          share: ['Dividir entre lançamentos', 'Singles → EPs e deluxe, EPs ↔ EPs, álbuns ↔ álbuns.'],
          single: ['{{t:ru_row_single_all}}', 'As paradas de músicas nunca mudam.']
        } }
      },
      challenges: {
        'ru.open': ['Abra {{t:set_tab_releases}}', '{{t:set_title}} → {{t:set_tab_releases}}.'],
        'ru.apart': ['Coloque um tipo em {{t:rtype_sep_apart}}', 'Singles, EPs ou edições deluxe ganham parada própria.'],
        'ru.preview': ['Leia uma prévia', 'Mude qualquer opção da contagem de álbuns e veja o que mudaria.'],
        'ru.deluxe': ['Marque uma edição deluxe', 'Na página dela: {{t:rp_type}} → {{t:rtype_deluxe}}, depois {{t:rp_deluxe_of}}.'],
        'ru.album': ['Abra a página de um álbum', 'Procure a linha que diz o que ele conta.'],
        'ru.setup': ['Experimente uma configuração pronta', 'Escolha uma abaixo e leia a prévia (você pode cancelar).']
      },
      quiz: {
        q1: ['«Sunrise»: o single tem 50 plays e o álbum X, 30. Os singles contam em {{t:rollup_charts}}. Qual é o total do álbum X?',
          ['30', '80', '50'],
          'O álbum mantém os próprios 30 e também conta os 50 do single — o single também mantém os 50.'],
        q2: ['Você liga {{t:ru_row_share_singles}}. O EP B tinha 20 plays de «Sunrise» e o single 50. Quantos o EP B conta agora?',
          ['20', '50', '70'],
          'O EP B mantém os 20 e também conta os 50 do single. Nunca conta o que o EP A recebeu de outro (a regra de um passo só).'],
        q3: ['Por que um álbum não pode entrar na parada numa semana antes de sair?',
          ['As paradas semanais, mensais e anuais só contam os plays de um single a partir da data de início do álbum', 'Porque os certificados estão desligados', 'Pode, se você ligar todas as opções'],
          'Os totais acumulados (Histórico, certificados) podem contar os plays antecipados do single; as paradas por período, nunca.'],
        q4: ['Você desliga tudo de novo. O que acontece com as suas paradas?',
          ['Alguns certificados ficam', 'Cada número volta exato — nada foi escrito nos seus plays', 'Seus plays são apagados'],
          'As opções só mudam para o que um play conta, nunca o play em si.']
      },
      tips: [
        'Antes de algo mudar, a janela de prévia mostra o que mudaria na sua biblioteca.',
        'Os plays foram para o álbum errado? Mude a data de início desse álbum na página dele.',
        'Marque as edições deluxe na página delas e escolha a qual álbum pertencem.'
      ],
      // Desenhado por guide.js rollupHTML() / bindRollup() (live: 'rollup'), com ru-studio.js.
      // Os emoji e as repetições de cada problema vêm do inglês, pela posição.
      live: {
        song: 'Sunrise', ep_a: 'EP A', ep_b: 'EP B', album_x: 'Álbum X', album_y: 'Álbum Y', deluxe: 'Álbum X Deluxe',
        by: 'de {{name}}', out_first: 'saiu primeiro', deluxe_split: '40 de músicas também no X + 12 de uma música bônus',
        meet: 'Os plays de um single devem ajudar o álbum a subir? Conheça “Sunrise”, uma música inventada da Nova em seis lançamentos. Mexa nos botões e veja onde os plays contam. Nada aqui mexe nas suas paradas de verdade.',
        studio_title: 'O estúdio de Sunrise',
        studio_sub: 'Cada botão é um de verdade de {{t:set_tab_releases}}, em palavras simples. As linhas pontilhadas mostram plays sendo divididos; os números são o que cada lançamento mostra nas suas paradas.',
        score: '{{n}} de {{total}} feitas',
        tabs: { where: 'Onde entram', singles: 'Singles e EPs', albums: 'Álbuns e deluxe', sharing: 'Divisão', plaques: 'Certificados' },
        in_settings: 'Em {{t:set_title}}:',
        sw: {
          sepS: ['Onde os singles entram', 'Separado: parada própria de singles. Excluir: sem parada.'],
          sepE: ['Onde os EPs entram', 'O mesmo, para EPs.'],
          sepD: ['Onde as edições deluxe entram', 'O mesmo, para edições deluxe.'],
          singles: ['Singles ajudam o álbum', 'Os plays de um single também contam para o álbum com a música.'],
          eps: ['EPs ajudam o álbum', 'O mesmo, para EPs.'],
          pick2: ['Se dois álbuns têm a música', 'Qual fica com os plays, ou os dois.'],
          duets: ['Duetos contam para o álbum dos dois artistas', 'Uma música de dois artistas principais conta para o álbum de cada um.'],
          deluxe: ['A edição deluxe', 'O que acontece com os plays da deluxe.'],
          shareSingles: ['Singles ajudam EPs e deluxes também', 'Segue “Singles ajudam o álbum”.'],
          shareEps: ['EPs se ajudam', 'EPs com a mesma música dão uns aos outros os próprios plays.'],
          singleAll: ['Singles ganham crédito de todo lançamento', 'Ouvir a música em qualquer lançamento também conta para o single.'],
          cert: ['O que os certificados contam', 'Em que se baseiam o ouro e a platina de um lançamento.']
        },
        both: 'Os dois álbuns',
        needs: 'Ligue “{{name}}” primeiro.',
        solo: '“Sunrise” é uma música solo, então nada é dividido. Marque a caixa de dueto abaixo.',
        sharing_hint: 'Tudo desligado, a não ser que você queira.',
        duet_box: 'Transforme “Sunrise” num dueto: Nova e Kai, com o Álbum Y como álbum do Kai',
        reset: 'Desligar tudo',
        shelf_title: 'Sua estante · plays de “Sunrise”',
        legend_charts: 'conta nas paradas', legend_page: 'só a página do álbum',
        charts_title: 'Suas paradas',
        sums_title: 'Como cada número é formado',
        plaques_note: 'Certificados aqui: Ouro 100 · Platina 200',
        safe: 'Cada play continua contando uma vez para o lançamento de onde veio. Um lançamento só repassa os próprios plays, então nada é contado duas vezes.',
        missions: [
          ['Dê um empurrão no Álbum X', 'Deixe o single ajudar o álbum nas paradas.'],
          ['Mande os plays para o Álbum Y', 'O Y saiu primeiro. Faça ele receber o single.'],
          ['Faça a deluxe sumir', 'Junte a edição deluxe ao Álbum X.'],
          ['Divida um dueto', 'Transforme “Sunrise” num dueto e deixe os dois álbuns contarem a música.'],
          ['Chegue à platina', 'Leve qualquer lançamento a 200 plays para o certificado.'],
          ['Só a página do álbum', 'Mostre a ajuda na página do álbum, mas deixe as paradas como estavam.']
        ],
        where_title: 'Onde você vai ver',
        where_sub: 'Escolha um lançamento e veja o que ele mostra em cada parte do app, com os botões que estão ligados no estúdio.',
        places: {
          charts: ['Paradas semanais, mensais e anuais', 'Posição, trajetórias, picos, {{t:sub_toggle_new}} e {{t:sub_toggle_bu}} usam isto. A ajuda só conta a partir da semana em que o álbum saiu.'],
          alltime: ['{{t:nav_alltime}} e corrida das paradas', 'Os mesmos plays, mais os do single de antes do álbum, a não ser que você escolha “{{t:ru_opt_early_from}}” (veja a linha do tempo abaixo).'],
          records: ['{{t:nav_records}}', 'Os recordes de álbuns (mais semanas em #1, maior semana…) usam os números das paradas, quando a semana, o mês ou o ano termina.'],
          plaques: ['Certificados', '“{{t:ru_opt_cert_follow}}”: igual às paradas.', '“{{t:ru_opt_cert_always}}”: também a ajuda que só aparece nas páginas de álbum.', '“{{t:ru_opt_cert_never}}”: a ajuda nunca conta para os certificados.'],
          awards: ['{{t:nav_awards}}', 'Os indicados a álbum e a ordem do ano usam os números das paradas. Os prêmios de músicas nunca mudam.'],
          stats: ['{{t:tab_stats}}, {{t:nav_soundtrack}} e imagens para compartilhar', 'Os álbuns top, seu ano na música e as imagens que você compartilha seguem as paradas.'],
          page: ['A página de {{name}}', 'Mostra tudo, inclusive a ajuda de “{{t:rollup_modal}}”, com uma linha dizendo de onde veio.'],
          joined: 'entrou em {{name}}',
          no_plaque: 'Ainda sem certificado',
          never_title: 'Nunca muda, mexa no que mexer',
          never: [
            ['Paradas de músicas', '“Sunrise” já conta todo play, de qualquer lançamento: sempre 230.'],
            ['Paradas e totais de artistas', 'Todos esses plays são da Nova de qualquer jeito.'],
            ['Plays por dia, {{t:nav_rawdata}}', 'Cada play continua sendo um play, no dia em que você ouviu.'],
            ['O Dank 100 e {{t:nav_games}}', 'O Dank 100 sempre usa os próprios plays de cada lançamento. Os jogos são sobre músicas e artistas.']
          ]
        },
        time_title: 'Quando os plays começam a contar?',
        time_sub: 'Um single costuma sair antes do álbum, e uma coletânea de sucessos pode chegar anos depois. Este é um ano de “Sunrise”: de quem são os plays, mês a mês.',
        time: {
          months: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
          m_single: 'Sai o single', m_album: 'Sai o Álbum X', m_gh: 'Sai a Greatest Hits',
          t_early_count: 'Álbum X ({{t:nav_alltime}} e certificados)', t_early_from: 'Só o single', t_gh: 'Greatest Hits', t_gh_on: 'Álbum X ou Greatest Hits',
          weekly_t: 'Paradas semanais', weekly_p: 'Sempre esperam o álbum. O Álbum X não entra numa semana antes de sair.',
          alltime_t: '{{t:nav_alltime}} e certificados', alltime_count: 'Contam também os primeiros plays do single, então o Álbum X começa na frente.', alltime_from: 'Começam a contar no dia em que o Álbum X sai, como as paradas semanais.',
          gh_t: 'Greatest Hits', gh_from: 'Recebe os plays do single a partir de outubro. O Álbum X fica com tudo antes disso. Um ou outro, nunca os dois.',
          gh_on: 'É tratada como qualquer álbum: “Se dois álbuns têm a música” decide.', gh_off: 'Nunca recebe os plays do single. O Álbum X fica com todos.',
          start_t: 'A data de início', start_p: 'A data de início de um álbum é a que você digitou na página dele; se não, uma encontrada na internet; se não, o primeiro play. Está errada? Mude na página do álbum.'
        },
        setups_title: 'Configurações prontas',
        setups_sub: 'Teste no estúdio acima ou use na sua biblioteca: você sempre vê antes o que mudaria, e pode cancelar.',
        try_btn: 'Testar aqui', use_btn: 'Usar na minha biblioteca',
        mine: 'Suas configurações de agora', mine_note: 'Veja o que seus próprios botões fazem com “Sunrise”.',
        scen_title: 'Algo parece errado?',
        scen_sub: 'Escolha o que você notou nas suas paradas. Você vê o motivo, uma repetição no estúdio e um botão para o ajuste certo.',
        scen_ph: 'Ou busque: duas vezes, faltando, álbum errado, certificado…',
        scen_none: 'Nada encontrado. Tente outra palavra.',
        open_btn: 'Abrir este ajuste',
        replay_btn: 'Mostre no estúdio',
        scenarios: [
          { t: 'Os plays do meu single não aparecem no álbum.', a: '{{t:rollup_label}} está em {{t:rollup_off}}, ou a música não está em nenhum álbum da sua biblioteca.', k: 'sumiu falta missing single álbum', o: 'singles' },
          { t: 'O álbum mostra os plays do single na página mas não na parada.', a: 'Está em {{t:rollup_modal}}. Para as paradas escolha {{t:rollup_charts}}; precisa dos singles em {{t:rtype_sep_apart}} ou {{t:rtype_sep_out}}.', k: 'página parada falta', o: 'singles' },
          { t: 'A mesma música aparece duas vezes na parada de álbuns.', a: 'Um single ou EP está {{t:rtype_sep_with}}. Coloque em {{t:rtype_sep_apart}} ou {{t:rtype_sep_out}}.', k: 'duas vezes duplicado twice', o: 'types' },
          { t: 'Meu EP recebeu os plays do single em vez do álbum.', a: 'Não pode mais: só álbuns de verdade recebem. Se quiser que os EPs também recebam, ligue {{t:ru_row_share_singles}}.', k: 'ep álbum errado single', o: 'shareSingles' },
          { t: 'Dois EPs subiram com o mesmo single.', a: '{{t:ru_row_share_singles}} está ligado: o single conta para cada EP com a música.', k: 'dois eps duas vezes dividir', o: 'shareSingles' },
          { t: 'Dois álbuns dividem os mesmos plays — está certo?', a: 'Só com {{t:ru_row_share_albums}} ligado ({{t:ru_opt_duets}} ou {{t:ru_opt_all_albums}}).', k: 'dois álbuns dividir duas vezes', o: 'shareAlbums' },
          { t: 'Meu álbum entrou na parada antes de sair, ou a semana de estreia está errada.', a: 'A data de início está errada. Mude na página do álbum ({{t:rp_charts}}).', k: 'estreia antes data início semana', o: 'album' },
          { t: 'Os plays foram para o álbum errado (estúdio ou coletânea).', a: 'Tente {{t:ru_row_pick}} → {{t:ru_opt_first}}, marque a coletânea ou corrija a data de início do álbum.', k: 'álbum errado coletânea sucessos', o: 'pick' },
          { t: 'Uma coletânea de sucessos está subindo com os plays do meu single.', a: 'Coloque {{t:ru_row_best}} em {{t:ru_opt_best_from}} ou {{t:ru_opt_no}}.', k: 'coletânea sucessos', o: 'best' },
          { t: 'Minha deluxe e meu álbum entram na parada com as mesmas músicas.', a: 'Escolha {{t:ru_opt_dlx_new}} ou {{t:ru_opt_dlx_merge}} em {{t:ru_row_deluxe}}, ou coloque as deluxe em {{t:rtype_sep_apart}}.', k: 'deluxe duas vezes álbum', o: 'deluxe' },
          { t: 'Minha deluxe é pequena e nunca entra na parada.', a: 'Está em {{t:ru_opt_dlx_new}}: só conta as faixas bônus. Escolha {{t:ru_opt_dlx_all}} ou {{t:ru_opt_dlx_own}}.', k: 'deluxe pequena sumiu', o: 'deluxe' },
          { t: 'Um certificado apareceu do nada depois de mudar uma opção.', a: 'A opção somou plays a esse lançamento. De propósito não há notificação para certificados que uma opção cria.', k: 'certificado novo apareceu', o: 'cert' },
          { t: 'Um certificado sumiu quando desliguei uma opção.', a: 'Vinha de plays que a opção tinha somado. Ligue de novo ou coloque {{t:ru_row_cert}} em {{t:ru_opt_cert_always}}.', k: 'certificado sumiu perdido', o: 'cert' },
          { t: 'O total da janela do álbum é diferente da linha da parada.', a: 'Algo conta só na página (um tipo {{t:rtype_sep_with}}). A janela diz o que chega às paradas.', k: 'diferente total janela parada', o: 'singles' },
          { t: 'O total do álbum é menor que o single e o álbum somados.', a: '{{t:ru_row_early}} está em {{t:ru_opt_early_from}}: os plays de antes de o álbum sair não contam.', k: 'menor total antes', o: 'early' },
          { t: 'Trajetórias ou #1 mudaram em semanas antigas.', a: 'Uma opção que chega às paradas mexe em cada semana que toca, a partir da data de início de cada álbum. Volte atrás e elas voltam exatas.', k: 'semanas antigas trajetórias número um', o: 'singles' },
          { t: 'Os plays de um indicado mudaram (e minhas escolhas ficaram).', a: 'Os indicados seguem as opções; os vencedores que você escolheu nunca mudam.', k: 'prêmios indicado grammys', o: 'singles' },
          { t: 'Meus números no The Dank 100 não seguem as minhas opções.', a: 'De propósito: a parada compartilhada conta os álbuns de todos do mesmo jeito, pelos próprios plays.', k: 'dank 100 compartilhada', o: '' },
          { t: 'Meu outro aparelho mostra outras paradas.', a: 'Entre nos dois: as opções e as marcações sincronizam com a sua conta.', k: 'aparelho sincronizar diferente', o: '' },
          { t: 'A lista de faixas não soma o total do álbum.', a: 'Deveria: os plays em comum aparecem na linha de cada música. Se não, confira o tipo do lançamento.', k: 'faixas total soma', o: 'album' },
          { t: 'Os números do meu single são iguais aos da música.', a: '{{t:ru_row_single_all}} está ligado: o single conta todos os plays das músicas dele.', k: 'single igual música', o: 'singleAll' },
          { t: 'Um terceiro single entrou na parada antes de sair.', a: 'A data de início está errada: coloque na página do single. As paradas semanais contam a partir desse dia.', k: 'terceiro single antes', o: 'album' },
          { t: 'Meu remix conta como outra música.', a: 'Por enquanto as versões são músicas separadas; contá-las com a original vem numa próxima atualização.', k: 'remix versão acústica', o: '' },
          { t: 'Quero tudo como antes.', a: 'Use a configuração pronta {{t:ru_setup_before}} acima.', k: 'voltar antes desfazer desligar reset', o: 'setup:before' }
        ]
      }
    }
  }
};

// A dica de hoje explicada para quem ainda não conhece nada (2026-11-30):
// [nome do recurso, como chegar lá de qualquer lugar]. Ver guide-lessons.js tipx.
window.GL_TEXT['pt-BR'].tipx = {
  start: [
    ['Busca na sua biblioteca', 'Aperte a tecla / em qualquer página, ou a lupa na barra de cima, e digite uma música, um artista ou um álbum.'],
    ['Pular para qualquer data', 'Abra {{t:tab_charts}} na barra de cima e clique na data que fica acima da parada. Um calendário se abre.'],
    ['O menu ⋮ das linhas', 'Abra {{t:tab_charts}} na barra de cima. Cada linha tem um botão ⋮ no fim (ou clique com o botão direito na linha).']
  ],
  week: [
    ['Passar de uma semana para outra', 'Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_weekly}}. Use as teclas ← e →, ou as setas ‹ › ao lado do nome da semana.'],
    ['O menu da linha', 'Abra {{t:tab_charts}} na barra de cima. Clique com o botão direito em qualquer música da parada, ou aperte o ⋮ no fim da linha.'],
    ['Os layouts da parada', 'Abra {{t:tab_charts}}, escolha Músicas, Artistas ou Álbuns e use os seis botões de layout logo acima da parada (Tabela, Grade, Mosaico…).'],
    ['{{t:crp_btn_label}}', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_weekly}} e aperte {{t:crp_btn_label}}, logo acima da parada.'],
    ['Os quatro números', 'Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_weekly}}. Os blocos no topo contam plays, músicas, artistas e álbuns; clique em um.']
  ],
  daily: [
    ['{{t:dy_recap}}', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e aperte {{t:dy_recap}} acima da parada.'],
    ['{{t:dy_otd}}', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e role até {{t:dy_mem_title}}, abaixo da parada. Depois escolha {{t:dy_otd}}.'],
    ['O {{t:dy_cal_title}}', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e aperte {{t:dy_cal_title}} acima da parada.'],
    ['Seu diário musical', 'Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_daily}}. O bloco {{t:dy_diary_title}}, ao lado dos números do dia, tem os humores e uma linha para escrever.']
  ],
  periods: [
    ['A faixa de plays por dia', 'Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_monthly}}. A faixa de dias fica no topo, abaixo dos quatro números.'],
    ['As músicas novas do mês', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_monthly}} e role até o bloco {{t:atc_tab_new}}, abaixo da parada. Depois escolha {{t:ne_filter_chart}}.'],
    ['Buscar numa parada anual', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_yearly}} e digite na busca logo acima da parada.']
  ],
  alltime: [
    ['Viajar no tempo', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_alltime}} e aperte ‹ ao lado da data.'],
    ['Dentro do seu Top 100', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_alltime}} e aperte o botão do aviso acima da parada (ou ponha ⋮ → {{t:kebab_tab_size}} em Top 100).'],
    ['Buscar na sua parada histórica', 'Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_alltime}} e digite na busca acima da parada.']
  ],
  around: [
    ['As etiquetas de {{t:atc_tab_bu}}', 'Abra {{t:tab_charts}}, escolha {{t:nav_weekly}} e role até {{t:atc_tab_bu}}, abaixo da parada. Ligue ⋮ → {{t:kebab_tab_show}} → {{t:btn_display_bu_legend}} para ver o botão.'],
    ['{{t:ig_share_title}}', 'Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra a aba {{t:kebab_tab_actions}} e escolha {{t:ig_share_title}}.'],
    ['{{t:dy_export}}', 'Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra a aba {{t:kebab_tab_actions}} e escolha {{t:dy_export}}.']
  ],
  windows: [
    ['Busca na sua biblioteca', 'Aperte a tecla / em qualquer página (ou Ctrl+K) e digite uma música, um artista ou um álbum.'],
    ['A janela de uma música', 'Clique no título de qualquer música (numa parada, num recorde ou numa busca) e abra a aba {{t:dp_tab_listening}} da janela.'],
    ['Os selos de sequência', 'Abra {{t:tab_charts}} na barra de cima e clique na sua sequência de escuta (o número com 🔥 no topo da página). Depois abra {{t:sk_tab_records}}.'],
    ['Trocar uma capa', 'Em qualquer parada, passe o mouse sobre uma capa (no celular, segure o dedo nela) e clique no ✎ que aparece. Ou use ⋮ → {{t:img_picker_change}}.']
  ],
  stats: [
    ['Os blocos de {{t:tab_stats}}', 'Abra {{t:tab_stats}} na barra de cima. Escolha um intervalo no topo, como {{t:range_4w}}; os blocos ficam logo abaixo.'],
    ['A corrida', 'Abra {{t:tab_stats}} na barra de cima, abra a aba {{t:sx_tab_compare}} e escolha {{t:sx_cmp_mode_race}}.'],
    ['Olhar dentro de um mês', 'Abra {{t:tab_stats}} na barra de cima, abra a aba {{t:sx_tab_charts}} e clique em qualquer barra do primeiro gráfico.'],
    ['O mapa de calor', 'Abra {{t:tab_stats}} na barra de cima, abra a aba {{t:sx_tab_charts}} e role até o mapa de calor.']
  ],
  records: [
    ['Buscar nos seus recordes', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_records}} e digite na busca do topo.'],
    ['As maiores sequências no #1', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_records}} e depois {{t:rec_nav_all_ones}} no menu da esquerda.'],
    ['O registro de certificações', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_records}}, depois {{t:rec_nav_certs}} à esquerda, e abra um artista abaixo da placa dele.'],
    ['{{t:rec_nav_pak}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_records}} e depois {{t:rec_nav_pak}} no menu da esquerda.'],
    ['Os cartões de {{t:rec_nav_overview}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_records}}. {{t:rec_nav_overview}} é a primeira página; cada cartão tem sua própria troca de parada.']
  ],
  awards: [
    ['A visualização {{t:awards_view_collage}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e, em {{t:awards_tab_mygrammys}}, escolha {{t:awards_view_collage}} na visualização.'],
    ['{{t:awx_cer_meet}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}}, aperte {{t:awards_ceremony_btn}} e comece a cerimônia. O botão fica abaixo dos indicados de cada categoria.'],
    ['{{t:awards_tab_reallife}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e abra a aba {{t:awards_tab_reallife}}.'],
    ['Preencher o top 8', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e aperte {{t:awards_change_btn}} (ou {{t:awards_pick_nominees_btn}}) numa categoria. O botão fica no topo do seletor.'],
    ['Categorias favoritas', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e depois {{t:awards_configure}}. Marque com estrela as que você gosta e ligue só as favoritas.']
  ],
  soundtrack: [
    ['{{t:st_story_play_all}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e aperte o botão de play no topo da página.'],
    ['{{t:st_discoveries_title}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e role até as bolhas de {{t:st_discoveries_title}}.'],
    ['{{t:st_stat_peak_day}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:tab_soundtrack}}. No primeiro capítulo, clique no número {{t:st_stat_peak_day}}.'],
    ['{{t:st_replay_title}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e aperte {{t:st_replay_title}} no topo da página.'],
    ['A imagem para compartilhar', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e aperte Compartilhar no topo da página.']
  ],
  dank100: [
    ['A trajetória de uma música', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_dank100}} e clique em qualquer música da parada para abrir a trajetória.'],
    ['{{t:d100_no1_title}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_dank100}} e role, abaixo da parada, até {{t:d100_no1_title}}.'],
    ['{{t:d100_export}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_dank100}}. O botão fica acima da parada.'],
    ['Músicas, artistas e álbuns', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_dank100}} e troque entre Músicas, Artistas e Álbuns acima da parada.']
  ],
  worldcharts: [
    ['{{t:wc_your_week}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_worldcharts}}, pegue uma parada da Billboard e volte para uma semana anterior.'],
    ['{{t:wc_filter_new}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_worldcharts}} e depois {{t:wc_filter_new}} no filtro acima da parada.'],
    ['{{t:wc_range_that_week}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_worldcharts}}, volte para uma semana anterior da Billboard e escolha {{t:wc_range_that_week}}.'],
    ['{{t:d100_share}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_worldcharts}}. O botão fica acima da parada.']
  ],
  ratings: [
    ['Dar nota a um álbum inteiro', 'Abra a janela de qualquer álbum (clique no nome dele onde for), aperte {{t:dp_rate}} e abra a aba {{t:rte_tracks}}.'],
    ['Deixar de fora letra e voz', 'Abra a janela de uma música (clique no título dela), aperte {{t:dp_rate}} e escolha {{t:rte_detailed}}. {{t:rtc_lyr}} e {{t:rtc_voc}} têm um botão {{t:rte_na}}.'],
    ['{{t:rp_rec_underplayed}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_ratings}}. É um dos cartões do topo.'],
    ['{{t:ar_spread}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_ratings}} e toque num veredito em {{t:ar_spread}}.']
  ],
  games: [
    ['O {{t:sx_daily_k}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_games}}. O {{t:sx_daily_k}} é o cartão grande do topo.'],
    ['Sua sequência de dias', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_games}}. Jogue o {{t:sx_daily_k}} do topo uma vez por dia.'],
    ['{{t:sx_game_tune}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_games}} e depois {{t:sx_game_tune}} entre os jogos.']
  ],
  genres: [
    ['De onde vêm os gêneros', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_genrelib}}. A etiqueta fica no fim de cada linha.'],
    ['O gênero principal', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_genrelib}}, toque num artista, álbum ou música e toque no nome de um gênero para colocá-lo primeiro.'],
    ['Pedir um gênero novo', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_genrelib}}, toque em qualquer linha e digite o gênero na busca do seletor.']
  ],
  events: [
    ['A {{t:time_machine_title}}', 'Abra {{t:nav_events}} na barra de cima. Fica na primeira aba, abaixo dos eventos de hoje.'],
    ['Um dia no calendário', 'Abra {{t:nav_events}} na barra de cima, escolha a aba {{t:ev_tab_calendar}} e clique no número de um dia.'],
    ['Os layouts de lista', 'Abra {{t:nav_events}} na barra de cima, escolha {{t:ev_tab_coming}} ou {{t:ev_tab_recent}} e mude o layout no topo.'],
    ['Esconder um tipo de evento', 'Abra {{t:nav_events}} na barra de cima e toque em {{t:ev_type_birthdays}} na fileira de botões abaixo das abas.']
  ],
  playlists: [
    ['Adicionar a uma playlist', 'Em qualquer música de uma parada, aperte o ⋮ da linha e escolha {{t:ea_add_playlist}}. A janela que se abre mostra os números.'],
    ['{{t:ap_setup_title}}', 'Entre na sua conta, abra {{t:tab_playlists}} na barra de cima e procure {{t:ap_setup_title}} abaixo das suas playlists.'],
    ['Exportar uma playlist', 'Abra {{t:tab_playlists}} na barra de cima, abra uma playlist e aperte {{t:pl_view_export}}.'],
    ['Reordenar uma playlist', 'Abra {{t:tab_playlists}} na barra de cima, abra uma playlist e arraste uma música pelo número dela.']
  ],
  smart: [
    ['Grupos nas regras', 'Abra {{t:tab_playlists}} na barra de cima, toque em {{t:sp_b_card_btn}} no cartão {{t:sp_b_card_title}} e adicione um grupo abaixo das regras.'],
    ['O sino', 'Abra {{t:tab_playlists}} na barra de cima, abra uma playlist inteligente e aperte o sino no topo.'],
    ['{{t:sp_mix_btn}}', 'Abra {{t:tab_playlists}} na barra de cima e aperte {{t:sp_mix_btn}}.'],
    ['Playlists inteligentes no {{t:nav_board}}', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_board}}, abra uma playlist inteligente compartilhada e aperte {{t:sp_share_add}}.']
  ],
  player: [
    ['A marca do scrobble', 'Toque qualquer música: numa parada, aperte o ⋮ da linha e escolha “{{t:ea_play_now}}”. A marca verde fica na barra de progresso do player.'],
    ['Arrumar um vídeo errado', 'Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e aperte “{{t:yt_np_wrong}}” embaixo da imagem do player.'],
    ['A letra sincronizada', 'Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”), abra {{t:yt_np_tab_lyrics}} no player e clique em qualquer linha.'],
    ['O modo palco', 'Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e aperte G, ou o botão de tela no topo do player.'],
    ['Manter a tela ligada', 'Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e abra {{t:yt_np_tab_tools}} no player.'],
    ['O modo TV', 'Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”), abra {{t:yt_np_tab_tools}} no player e aperte {{t:yt_np_tool_tv}}.'],
    ['O celular como controle', 'Entre na sua conta na TV e no celular, e comece o modo TV na TV (no player, {{t:yt_np_tab_tools}} → {{t:yt_np_tool_tv}}). O celular mostra “{{t:yt_np_tvr_pill}}”.']
  ],
  rawdata: [
    ['Escolher datas', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_rawdata}} e aperte o botão de data acima da lista.'],
    ['Corrigir nomes de vez', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_rawdata}}, aperte Editar num play e ligue “{{t:ed_rule}}” antes de salvar.'],
    ['Fazer backup das suas regras', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_rawdata}}, abra {{t:modal_rules_open_btn}} e aperte {{t:modal_rules_export}}.'],
    ['{{t:raw_corrected_only}}', 'Clique em {{t:nav_toggle_more}} na barra de cima e escolha {{t:nav_rawdata}}. O botão fica acima da lista.']
  ],
  board: [
    ['O status dos posts', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_board}} e pegue {{t:board_status_planned}} no filtro do topo.'],
    ['Ordenar os posts', 'Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_board}} e depois {{t:board_sort_active}} no menu de ordem.'],
    ['Postar uma sugestão', 'Entre na sua conta, clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_board}}, aperte Novo post e escolha {{t:board_cat_suggestion}}.']
  ],
  settings: [
    ['Buscar em {{t:set_title}}', 'Clique na engrenagem da barra de cima para abrir {{t:set_title}}. A busca fica no topo.'],
    ['Os temas', 'Clique no ponto colorido da barra de cima, ou abra {{t:set_title}} (a engrenagem) → {{t:set_tab_profile}}.'],
    ['Os backups', 'Entre na sua conta, clique na engrenagem da barra de cima para abrir {{t:set_title}} e escolha a aba {{t:set_tab_profile}}.'],
    ['{{t:nt_title}}', 'Entre na sua conta e clique na sua foto, no canto de cima à direita. {{t:nt_title}} fica no menu.']
  ],
  releases: [
    ['A janela de prévia', 'Clique na engrenagem da barra de cima para abrir {{t:set_title}} e depois a aba de Lançamentos. Mude qualquer chave para ver a prévia.'],
    ['A data de início de um álbum', 'Abra a janela do álbum (clique no nome dele onde for) e mude a data de início na página dele.'],
    ['As edições deluxe', 'Abra a janela do álbum deluxe (clique no nome dele onde for) e ponha o tipo em {{t:rtype_deluxe}}.']
  ]
};

// 44 more daily tips (2026-11-30), same order as guide-lessons.js
(function () {
  const L = window.GL_TEXT["pt-BR"];
  const add = [
    ["start","Suas paradas são feitas com o que você ouve: conecte uma vez o Google Sheets, o Last.fm ou um arquivo e todas as paradas se preenchem sozinhas.","Conectar o que você ouve","Clique na engrenagem da barra de cima para abrir {{t:set_title}}, escolha {{t:set_tab_source}}, diga de onde vêm seus plays e aperte {{t:set_save_load}}."],
    ["week","Uma parada pode ser um Top 10 ou um Top 100, e Diária, Semanal, Mensal e Anual lembram cada uma o seu tamanho.","O tamanho da parada","Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada e abra a aba {{t:kebab_tab_size}}."],
    ["week","Cada linha da parada pode mostrar mais: etiquetas de pico, selos de certificação, recorde de plays e mais. Começam desligados para a parada ficar calma.","Mais detalhes em cada linha","Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra a aba {{t:kebab_tab_show}} e marque o que quiser."],
    ["week","Cada semana tem três paradas: Músicas, Artistas e Álbuns. Um artista soma cada play das suas músicas; um álbum, os plays das suas músicas.","As paradas de artistas e álbuns","Abra {{t:tab_charts}} na barra de cima e troque entre Músicas, Artistas e Álbuns logo acima da parada."],
    ["week","As barrinhas no fim de uma linha abrem a trajetória: um quadrinho para cada semana na parada, com a posição.","A trajetória de uma música","Abra {{t:tab_charts}} na barra de cima e aperte as barrinhas no fim de qualquer linha."],
    ["daily","A parada diária pode se comparar com o mesmo dia da semana anterior em vez de ontem: esta terça contra a terça passada.","{{t:dy_compare_label}}","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e use {{t:dy_compare_label}} acima da parada."],
    ["daily","Cada dia tem uma visão hora a hora: clique numa hora para ver os plays e a música mais tocada dela.","Plays por hora","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e role até as barras de horas, abaixo da parada."],
    ["daily","Amou um dia? {{t:dy_save_pl}} guarda a parada dele como uma das suas playlists.","{{t:dy_save_pl}}","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_daily}} e aperte {{t:dy_save_pl}} acima da parada."],
    ["periods","A faixa de plays por mês de um ano abre qualquer mês com um clique.","A faixa de plays por mês","Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_yearly}}. A faixa de meses fica no topo, abaixo dos quatro números."],
    ["periods","Uma etiqueta de recorde histórico ao lado de um número quer dizer que nenhum mês (ou ano) passou dele. Recorde na época: era recorde e depois foi superado.","As etiquetas de recorde","Abra {{t:tab_charts}} na barra de cima e escolha {{t:nav_monthly}} ou {{t:nav_yearly}}. As etiquetas ficam ao lado dos quatro números do topo."],
    ["periods","Cada mês mostra as músicas e álbuns que viraram Ouro, Platina ou Diamante, com o dia em que chegaram lá.","Certificados neste mês","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_monthly}} e role, abaixo da parada, até as placas."],
    ["alltime","Sua parada histórica inteira pode sair do app: como TXT, como CSV para uma planilha ou como PDF para imprimir.","Exportar sua parada histórica","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_alltime}} e role até o fim da parada."],
    ["around","{{t:sec_off_chart}} mostra tudo o que saiu desde a última vez, como saiu e se está perto de voltar.","{{t:sec_off_chart}}","Abra {{t:tab_charts}} na barra de cima, escolha {{t:nav_weekly}} e role, abaixo da parada, até a aba {{t:sec_off_chart}}."],
    ["around","Não precisa das listas abaixo da parada? Desligue cada uma, ou dobre o bloco para ficar só o título.","Escolher as listas abaixo da parada","Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra {{t:kebab_tab_show}} e procure Seções."],
    ["around","Qualquer parada pode virar um PDF para imprimir, com capas ou como lista, sozinha ou com as três paradas juntas.","{{t:pdf_title}}","Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra {{t:kebab_tab_actions}} e escolha {{t:pdf_title}}."],
    ["around","Ouça uma parada inteira: em ordem ou em ordem aleatória.","Ouvir uma parada inteira","Abra {{t:tab_charts}} na barra de cima, aperte o ⋮ ao lado do título da parada, abra {{t:kebab_tab_actions}} e escolha {{t:btn_play_all}} ou {{t:btn_shuffle_all}}."],
    ["windows","A aba {{t:dp_tab_charts}} de uma música desenha a posição semana a semana, com os grandes momentos, como a estreia e a sequência no #1.","O histórico de uma música","Clique no título de qualquer música (numa parada, num recorde ou numa busca) e abra a aba {{t:dp_tab_charts}} da janela."],
    ["windows","A janela de um artista tem seis abas: favoritas, todas as músicas e álbuns, paradas, sua escuta, suas notas e prêmios.","A janela de um artista","Clique no nome de qualquer artista, em qualquer lugar. A aba {{t:dp_tab_music}} reúne tudo, na ordem que quiser."],
    ["stats","O {{t:sx_tab_overview}} mostra seu top 5, o que você ouviu muito mais e muito menos que antes, e um nome para o seu jeito de ouvir.","O {{t:sx_tab_overview}} de {{t:tab_stats}}","Abra {{t:tab_stats}} na barra de cima. {{t:sx_tab_overview}} é a primeira aba; role além dos blocos."],
    ["stats","{{t:sx_tab_story}} conta o que você ouve como uma história: seu artista de cada mês, suas fases, como seu gosto mudou e os artistas que você descobriu.","{{t:sx_tab_story}}","Abra {{t:tab_stats}} na barra de cima e escolha a aba {{t:sx_tab_story}}."],
    ["records","A maioria das listas de recordes troca entre músicas, artistas e álbuns, e entre suas paradas diária, semanal, mensal e anual. Em Mais rápidos você escolhe até quantos plays correr.","Trocar o que um recorde conta","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_records}}, abra qualquer seção e use as opções acima da lista."],
    ["awards","{{t:awards_generate}} preenche cada categoria com até 8 indicados dos seus próprios plays num clique. Depois troque os que quiser.","{{t:awards_generate}}","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}}, pegue um ano e aperte {{t:awards_generate}}."],
    ["awards","Para coroar um vencedor, é só clicar num indicado: ele fica dourado. Outro clique desfaz.","Coroar os vencedores","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e clique num indicado de qualquer categoria."],
    ["awards","Qualquer pessoa pode assistir à sua cerimônia: crie um link e mande. Não precisa de conta para assistir.","Compartilhar sua cerimônia","Entre na sua conta, clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_awards}} e aperte {{t:awards_share_btn}} no topo."],
    ["soundtrack","{{t:tab_soundtrack}} não é só para anos: escolha um único mês, ou tudo o que você já ouviu.","A trilha de um mês ou de sempre","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e troque entre ano, mês e sempre no topo."],
    ["soundtrack","Sua trilha tem um capítulo de números um: cada música, artista e álbum #1 do ano, e quanto tempo ficou.","Os números um","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:tab_soundtrack}} e role além das suas músicas top."],
    ["dank100","The Dank 100 é feita com as paradas semanais de todo mundo. Mande a sua e seu #1 soma 100 pontos. Ela pode até se enviar sozinha todo domingo.","Mandar sua semana","Entre na sua conta com sua biblioteca conectada, clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_dank100}} e aperte {{t:d100_send}}."],
    ["worldcharts","Qualquer música das paradas mundiais pode ser ouvida ali mesmo: um trecho, abrir no Spotify ou ver no YouTube.","Ouvir pelas paradas mundiais","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_worldcharts}} e use os botões de qualquer linha."],
    ["ratings","A janela de cada artista tem uma aba {{t:dp_tab_rating}} com todas as suas notas da música dele juntas.","As notas de um artista","Clique no nome de qualquer artista, em qualquer lugar, e abra a aba {{t:dp_tab_rating}}."],
    ["genres","A correção rápida mostra, cartão a cartão, os artistas, álbuns e músicas sem gênero: toque nos gêneros que combinam, salve e vem o próximo.","Correção rápida","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_genrelib}} e aperte a correção rápida no topo."],
    ["genres","Cada gênero tem sua página: seus plays, o quanto é raro, seus artistas top e um mix ou playlist inteligente feita com ele.","A página de um gênero","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_genrelib}}, toque numa família no mapa de gêneros e depois num gênero."],
    ["events","Eventos mostra os aniversários, aniversários de álbuns, lançamentos e shows de hoje dos artistas que você ouve. Clique num cartão para ouvir ou fazer uma playlist.","Os eventos de hoje","Abra {{t:nav_events}} na barra de cima. Hoje vem primeiro."],
    ["events","Toda sexta, o New Music Friday reúne os lançamentos da semana, e as sextas anteriores ficam lá para rever.","New Music Friday","Abra {{t:nav_events}} na barra de cima e escolha a aba {{t:ev_tab_recent}}."],
    ["smart","As playlists inteligentes com a etiqueta {{t:sp_tag_ready}} já vêm prontas. Abra uma para ver as regras; algumas têm um ajuste, como o ano.","As playlists inteligentes predefinidas","Abra {{t:tab_playlists}} na barra de cima e procure as que têm a etiqueta {{t:sp_tag_ready}}."],
    ["player","O ♥ do player põe a música na sua playlist Favorites. Aperte de novo para tirar.","Favoritas","Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e aperte ♥ no player."],
    ["player","Dorme ouvindo música? O {{t:yt_np_sleep}} para depois de 15, 30, 45 ou 60 minutos.","{{t:yt_np_sleep}}","Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e aperte a lua na fileira de baixo do player."],
    ["player","Continue navegando enquanto toca: encolha o player numa cápsula pequena no canto (ou aperte M).","O player pequeno","Toque qualquer música (numa parada, ⋮ da linha → “{{t:ea_play_now}}”) e aperte ⌄ no topo do player."],
    ["rawdata","Corrija muitos plays de uma vez: marque-os (Shift + clique marca todos no meio) e aperte {{t:raw_sel_edit}}.","{{t:raw_sel_edit}}","Clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_rawdata}}, marque os plays e aperte {{t:raw_sel_edit}}."],
    ["board","No mural, vote nas ideias que você mais quer. As mais votadas sobem para o topo.","Votar","Entre na sua conta, clique em {{t:nav_toggle_more}} na barra de cima, escolha {{t:nav_board}} e aperte {{t:board_vote}} num post."],
    ["settings","Suas semanas podem começar em qualquer dia, e seu fuso horário decide quando cada dia começa, para as paradas baterem com a sua vida.","Início da semana e fuso horário","Clique na engrenagem da barra de cima para abrir {{t:set_title}}. O início da semana fica em {{t:set_tab_charts}}, o {{t:set_timezone}} em {{t:set_tab_profile}}."],
    ["settings","Entrar com o Google mantém tudo igual em cada aparelho: ajustes, playlists, notas, notificações e backups diários.","Entrar na conta","Clique em {{t:tb_sign_in}}, à direita da barra de cima, e escolha sua conta do Google."],
    ["settings","Quantos plays uma música precisa para Ouro, Platina ou Diamante quem decide é você.","Os níveis de certificação","Clique na engrenagem da barra de cima para abrir {{t:set_title}}, escolha {{t:set_tab_charts}} e procure {{t:set_cert_title}}."],
    ["releases","Os singles podem ficar à parte do álbum: ponha {{t:rtype_sep_singles}} em {{t:rtype_sep_apart}} e os plays deles param de contar para o álbum.","Singles à parte dos álbuns","Clique na engrenagem da barra de cima para abrir {{t:set_title}}, escolha {{t:set_tab_releases}} e procure {{t:rtype_sep_singles}}."],
    ["releases","Mudou como os álbuns contam e quer voltar? {{t:ru_setup_before}} devolve cada número exato; nada foi escrito nos seus plays.","Voltar ao que era","Clique na engrenagem da barra de cima para abrir {{t:set_title}}, escolha {{t:set_tab_releases}}, abra {{t:ru_group_title}} e escolha {{t:ru_setup_before}}."]
  ];
  add.forEach(([id, tip, name, how]) => {
    const ls = L.lessons[id];
    if (ls) (ls.tips = ls.tips || []).push(tip);
    (L.tipx[id] = L.tipx[id] || []).push([name, how]);
  });
})();
