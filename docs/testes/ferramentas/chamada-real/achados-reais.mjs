// Resultados da chamada real no Google Meet (23 e 24/12/2026).
export const HERO = {
  search:
    'Relatório de testes de uma extensão do Chrome que grava as legendas do Google Meet, feito numa chamada real com três participantes. Lista 10 erros vistos no Meet, 9 nas telas da extensão e 13 melhorias, com capturas de tela, causa e sugestão, mais o que passou e o que falta.',
  title:
    'No Meet real, a extensão só grava depois que você liga as legendas à mão',
  lead: '<p>Testei numa chamada de verdade, em 23 e 24/12/2026, com três participantes conversando. Com as legendas ligadas, a gravação é fiel: tudo o que o Meet mostrou hoje foi salvo. O problema é chegar até aí e confiar no que o ícone diz.</p>',
  figure:
    '<div class="tl"><h2>O primeiro minuto depois de entrar na reunião</h2><div class="row"><span>O que o ícone mostra</span><div class="bar"><i class="rec" style="width:33.3%">REC</i><i class="err" style="width:66.7%">! não foi possível ler as legendas</i></div></div><div class="row"><span>O que é gravado de verdade</span><div class="bar"><i class="gap" style="width:100%">nada, até você ligar as legendas</i></div></div><div class="ax"><b style="left:0;transform:none">entrou</b><b style="left:33.3%">20 s</b><b style="left:100%;transform:translateX(-100%)">60 s, a extensão desiste</b></div><p>Vi REC aos 10 s e “!” aos 28 s. Os limites de 20 s e 60 s vêm do código.</p></div>',
  note: '<p><b>Como foi feito.</b> Chamada real no seu Chrome, com a extensão que já estava instalada nele. Os participantes eram abas com a sua conta, falando em inglês com voz sintetizada, e a câmera era um desenho animado. O seu microfone e a sua câmera não foram transmitidos. As abas anônimas não puderam ser controladas daqui.</p><p><b>Este relatório substitui o anterior</b>, feito com uma página simulada do Meet. A parada depois do F5, que a simulação apontava, se confirmou, mas só às vezes. O começo perdido em falas longas e as falas repetidas não aconteceram. As sugestões vêm da leitura do código e não foram testadas.</p>',
}

export const REAIS = [
  {
    id: 'legendas-nao-ligam',
    code: 'R1',
    title: 'As legendas não ligam sozinhas, e nada é gravado',
    what: 'Ao entrar na reunião, a extensão deveria ligar as legendas (requisito R3.2). Ela não liga. Até alguém ligar à mão, a reunião fica sem registro.',
    seen: 'Aconteceu em todas as entradas em que esperei. Numa delas fiquei 250 segundos sem tocar em nada, e as legendas seguiram desligadas. O ícone muda para “!” depois de uns 20 s, mas a mensagem fala em erro de leitura, não em legendas desligadas.',
    cause:
      'O botão “Turn on captions” só existe na página quando o painel “Captions and translation” está aberto. Com ele fechado, <code>meet-dom.ts</code> não encontra nada, e <code>captions-autostart.ts</code> desiste depois de 60 s.',
    fix: 'Abrir o painel, ligar as legendas e fechar o painel. Se não conseguir, avisar com clareza que nada está sendo gravado.',
    imgs: [
      [
        '01-legendas-nao-ligam-90s.jpg',
        '90 segundos depois de entrar: extensão ativa, sem legendas',
      ],
      [
        '02-botao-so-no-painel-aberto.jpg',
        'O botão que a extensão procura só existe com este painel aberto',
      ],
    ],
  },
  {
    id: 'f5-para-a-gravacao',
    code: 'R6',
    title: 'Recarregar a página às vezes para a gravação por até 45 segundos',
    what: 'Depois de um F5, a extensão às vezes fica parada. Nesse intervalo nada é salvo, e o botão da janela flutuante some.',
    seen: 'Em 4 de 13 recarregamentos. Em duas dessas paradas medi até o fim: a extensão voltou aos 44,3 s e aos 44,8 s. Fechar a aba e reabrir o link na hora teve o mesmo efeito. A frase que falei durante a parada foi gravada depois, porque ainda estava na página. Ela se perderia se eu saísse antes.',
    cause:
      'Ao sair da página, a extensão precisa apagar o aviso de “gravando”, e às vezes não dá tempo. A página nova acha que outra aba está gravando e espera o aviso vencer (45 s, <code>LIVE_STALE_MS</code> em <code>storage.ts</code>).',
    fix: 'Reconhecer a própria aba depois de recarregar e deixar o background apagar o aviso quando a aba recarrega ou fecha.',
    imgs: [],
  },
  {
    id: 'frases-somem',
    code: 'R3',
    title: 'Frases já mostradas podem sumir da gravação',
    what: 'Quando o Meet tira do bloco um texto que já tinha mostrado, a extensão também tira. A frase some da reunião salva.',
    seen: 'Só na noite de 23/12: um diálogo perdeu dois trechos e a repetição perdeu um. Em 24/12, quatro diálogos e uma fala de quase 7 minutos não perderam nada. É raro, mas é perda de texto.',
    cause:
      'Em <code>merge-text.ts</code>, se as três primeiras palavras são iguais, o texto novo substitui o salvo, mesmo quando é mais curto.',
    fix: 'Se o texto novo for bem mais curto que o salvo, manter as frases que já estavam estáveis.',
    imgs: [
      [
        '04-frases-antes-de-sumir.jpg',
        'As frases na janela flutuante, antes de sumir',
      ],
      ['06-fim-do-dialogo.jpg', 'O fim do mesmo diálogo'],
    ],
  },
  {
    id: 'aviso-falso',
    code: 'R2',
    title: '“Não foi possível ler as legendas” aparece quando só há silêncio',
    what: 'Com as legendas ligadas e ninguém falando, a janela flutuante e o ícone mostram erro. Quando alguém fala, o aviso some. Um aviso que erra sempre deixa de ser levado a sério.',
    seen: 'Repetiu nos dois dias, cerca de 20 s depois de começar o silêncio.',
    cause:
      'A área de legendas do Meet sempre tem o botão “Jump to bottom”. <code>content-controller.ts</code> trata esse texto como uma fala que não conseguiu ler.',
    fix: 'Ignorar o texto de botões ao decidir se a leitura falhou.',
    imgs: [
      [
        '03-aviso-falso-no-silencio.jpg',
        'Legendas ligadas, ninguém falando, e o aviso de erro na janela',
      ],
    ],
  },
  {
    id: 'rec-falso',
    code: 'R7',
    title: 'O ícone diz REC sem estar gravando',
    what: 'O selo REC aparece logo ao entrar, com as legendas ainda desligadas. Ele também fica aceso depois que a aba do Meet é fechada.',
    seen: 'Numa entrada, o ícone dizia REC aos 10 s, com as legendas desligadas, e “!” aos 28 s. Depois de fechar a aba no meio de uma fala, o REC continuou aceso por mais de 60 s. Ao sair pelo botão do Meet, ele apaga.',
    cause:
      'O estado inicial já é “gravando” (<code>recorder.ts</code>, em <code>join</code>). E o selo só é recalculado quando algo muda no armazenamento: quando o aviso vence, nada muda.',
    fix: 'Começar em “aguardando legendas” e só mostrar REC depois da primeira fala. Limpar o selo quando a aba fecha.',
    imgs: [
      [
        '12a-icone-10s-rec-sem-legendas.jpg',
        '10 s depois de entrar, legendas desligadas: REC no primeiro ícone',
      ],
      [
        '12b-icone-28s-erro.jpg',
        '28 s depois de entrar, ainda sem legendas: “!”',
      ],
      [
        '12c-icone-60s-depois-de-fechar-a-aba.jpg',
        '60 s depois de fechar a aba do Meet: REC continua',
      ],
      [
        '12-rec-sem-legendas-tela.jpg',
        'A tela da reunião enquanto o ícone dizia REC: nenhuma legenda',
      ],
    ],
  },
  {
    id: 'desligar-pelo-c',
    code: 'R8',
    title: 'Desligar as legendas com a tecla C não é respeitado',
    what: 'Se você desliga as legendas pelo atalho do Meet, a extensão não percebe que foi você. Ela mostra erro no lugar de “legendas desligadas” e, depois de recarregar, liga as legendas de novo assim que o painel é aberto (contraria o R3.3).',
    seen: 'Duas vezes em duas. O erro apareceu cerca de 20 s depois do C. Após recarregar, as legendas ligaram sozinhas 0,3 s depois de o botão aparecer no painel. Desligar pelo painel funciona.',
    cause:
      'A extensão só reconhece “desligadas” quando encontra o botão “Turn on captions”, que não existe com o painel fechado. É a mesma raiz do primeiro erro.',
    fix: 'Tratar a área de legendas sumir logo depois de estar visível como “desligadas por mim”.',
    imgs: [
      [
        '14-legendas-religaram-ao-abrir-painel.jpg',
        'Depois de desligar com C e recarregar, abri o painel: as legendas ligaram sozinhas',
      ],
    ],
  },
  {
    id: 'sem-camera-some',
    code: 'R9',
    title: 'Com a janela flutuante aberta, quem está sem câmera sai da tela',
    what: 'A extensão amplia o vídeo para ocupar o lugar das legendas, mas leva em conta só quem está com câmera. Os quadros sem vídeo são empurrados para fora.',
    seen: 'Com um participante com câmera e eu sem: meu quadro estava 100% visível antes de abrir a janela e 0% depois. O vídeo cresceu 1,44 vez.',
    cause:
      '<code>expand-video.ts</code> calcula a ampliação pelos elementos <code>video</code> e aplica na área inteira.',
    fix: 'Incluir todos os quadros de participantes no cálculo.',
    imgs: [
      [
        '18-janela-fechada-quadro-visivel.jpg',
        'Janela fechada: vídeo do participante e o meu quadro à direita',
      ],
      [
        '17-janela-aberta-quadro-sumiu.jpg',
        'Janela aberta: o vídeo cresceu e o meu quadro sumiu',
      ],
    ],
  },
  {
    id: 'legendas-sobre-o-video',
    code: 'R10',
    title: 'Ao fechar a janela, as legendas podem voltar por cima do vídeo',
    what: 'Se o Meet reorganizar a tela enquanto a janela flutuante está aberta (fixar alguém, abrir um painel), ao fechar a janela o vídeo continua grande e as legendas cobrem a parte de baixo.',
    seen: 'Visto uma vez, por mais de 13 s, até eu desligar e ligar as legendas. Só abrir e fechar a janela, sem mexer em nada, voltou ao normal.',
    cause:
      'O Meet calcula o tamanho do vídeo sem as legendas, que a extensão escondeu, e não recalcula quando elas voltam.',
    fix: 'Ao fechar a janela, provocar um novo cálculo do layout, por exemplo com um evento de redimensionamento.',
    imgs: [
      [
        '16-legendas-sobre-o-video-ao-fechar.jpg',
        'Janela já fechada: as legendas cobrem o vídeo',
      ],
    ],
  },
  {
    id: 'botao-cobre-o-meet',
    code: 'R4',
    title: 'O botão da extensão cobre botões do Meet',
    what: 'O botão da janela flutuante fica fixo no canto. Ele cobre o botão de enviar do chat, a ponta do menu de participantes e o seu próprio quadro.',
    seen: 'No chat, 36% do botão de enviar fica coberto.',
    cause: 'Posição fixa em <code>meet-button.ts</code>.',
    fix: 'Colocar o botão na barra do Meet, junto dos outros, ou subir quando houver painel aberto.',
    imgs: [
      ['08-botao-sobre-enviar-zoom.png', 'Sobre o botão de enviar do chat'],
      [
        '15-botao-sobre-menu-participantes.png',
        'Sobre o menu de participantes, em “Remove from the call”',
      ],
    ],
  },
  {
    id: 'varias-abas',
    code: 'R5',
    title: 'Várias abas gravam a mesma reunião ao mesmo tempo',
    what: 'Com a mesma reunião aberta em três abas ou mais, quando a que grava sai, todas as outras começam a gravar juntas (contraria o R2.6). Com duas abas, a troca funciona.',
    seen: 'Duas vezes em duas. Na última, três abas assumiram com 0,001 s de diferença. Não vi o efeito no texto salvo. Usar três abas é raro.',
    cause:
      '<code>recorder.ts</code> lê quem está gravando e depois se anuncia, sem trava entre as duas coisas.',
    fix: 'Usar uma trava do navegador (<code>navigator.locks</code>) ao assumir a gravação.',
    imgs: [],
  },
]

export const DECIDIR = [
  [
    'Uma fala só por pessoa, por mais longa que seja',
    'Se ninguém interrompe, o Meet mantém um bloco só. Uma fala de 5 min 40 s, com 3.727 letras, ficou inteira com o horário da primeira palavra. O texto está todo lá, mas é difícil achar um ponto da conversa. Dá para dividir por tempo ou por pausa.',
    [
      '13-janela-flutuante-fala-longa.jpg',
      'A fala longa na janela flutuante: um parágrafo único',
    ],
  ],
  [
    'Espaço vazio quando ninguém tem câmera',
    'Com a janela flutuante aberta e sem nenhum vídeo, o lugar das legendas às vezes fica vazio. A ampliação só funciona quando há câmera.',
    [
      '11-espaco-vazio-sem-camera.jpg',
      'Um participante, sem câmera, com a janela aberta',
    ],
  ],
]

export const PASSOU = [
  [
    'Fala longa',
    '5 min 40 s sem pausa e 3.727 letras. O Meet não cortou o começo, e 121 de 121 frases mostradas estão na gravação.',
  ],
  [
    'Conversa',
    'Quatro diálogos entre três participantes: 26 de 26 falas completas, na ordem, sem repetição e com o nome que o Meet mostrou.',
  ],
  [
    'Interrupção no meio da fala',
    'Dois participantes falaram por cima da fala longa. Cada trecho ficou separado, com o nome certo.',
  ],
  [
    'Correções do Meet',
    'O texto acompanha as correções ao vivo e guarda o começo que o Meet cortou (“Hello, everybody!”).',
  ],
  [
    'Legendas desligadas pelo painel',
    'Continuam desligadas depois de recarregar.',
  ],
  [
    'Mesmo link em outro dia',
    'Virou uma reunião nova, sem o texto do dia anterior.',
  ],
  [
    'Sair e voltar no mesmo dia',
    'Continuou a mesma reunião, com as marcações “Saiu às … · voltou às …”.',
  ],
  [
    'Janela flutuante com câmera',
    'O vídeo cresce, as legendas somem da página e tudo volta ao fechar, quando nada muda no Meet nesse meio-tempo.',
  ],
  [
    'Fechar a aba no meio de uma fala',
    'O texto ficou salvo até cerca de 2 s antes de fechar.',
  ],
  ['Sair pelo botão do Meet', 'O ícone volta ao normal na hora.'],
  ['Duas abas', 'Só uma grava. Quando ela sai, a outra assume em 0,8 s.'],
]

export const ORDEM = [
  'Ligar as legendas sozinha (R1). Sem isso, nada mais importa. A correção também resolve o atalho C (R8).',
  'O F5 e o REC falso (R6 e R7), que têm a mesma raiz: o aviso de “gravando” que fica para trás.',
  'O aviso falso no silêncio (R2), que é uma mudança pequena.',
  'O texto que some (R3), com um teste para o caso visto.',
  'A janela flutuante: quadros que somem, legendas sobre o vídeo e posição do botão (R9, R10 e R4).',
  'As telas da extensão, começando pelas confirmações cortadas no menu.',
]

export const FALTA = [
  'O menu da extensão durante a chamada, com “Parar de gravar”, manter e descartar.',
  'A reunião salva na tela de reuniões e o arquivo de diagnóstico.',
  'Recarregar a extensão com a reunião aberta (na primeira rodada, a gravação parava em silêncio).',
  'Participantes com contas e nomes diferentes. Todos entraram com a mesma conta.',
  'Fala em português. A voz sintetizada só existe em inglês neste computador.',
]

// Índices de telas-da-extensao.mjs que continuam valendo.
export const TELAS = [6, 5, 7, 8, 9, 10, 11, 12, 13]
export const MELHORIAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
