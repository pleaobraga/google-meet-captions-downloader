// Achados nas telas da propria extensao (popup, reunioes, configuracoes), vistos no Chromium sem chamada real.
export const E = [
  [
    'recarregar-a-pagina',
    'Recarregar a página para a gravação por 44 segundos',
    'I-01',
    'Depois de um F5, nada é gravado por cerca de 44 segundos, as legendas não religam e o ícone continua dizendo <b>REC</b>. As falas que saem da tela nesse intervalo se perdem. Fechar a aba e abrir o mesmo link de novo tem o mesmo efeito.',
    'Medido: 43,8 s e 44,5 s ao recarregar; 42,1 s ao fechar e reabrir. Na imagem, a fala do orçamento está na tela e o menu diz “Gravando”, mas ela não aparece na transcrição.',
    'Ao sair da página, o Chrome encerra o script antes de ele limpar o aviso de “gravando”. A página nova acha que outra aba está gravando e espera o aviso vencer (45 s, em <code>storage.ts:23</code> e <code>recorder.ts:112</code>).',
    'Reconhecer a própria aba depois de recarregar e deixar o background limpar o aviso quando a aba fecha ou recarrega.',
    [
      [
        'recarregar',
        'Logo depois do F5: o menu diz “Gravando”, mas nada está sendo gravado',
      ],
      [
        'recarregar-resultado',
        'O que ficou salvo: as duas falas ditas no intervalo não existem',
      ],
    ],
  ],
  [
    'atualizar-a-extensao',
    'Atualizar a extensão durante uma reunião para a gravação em silêncio',
    'G-12',
    'Se você recarregar a extensão em <code>chrome://extensions</code> com uma reunião aberta, ela para de gravar e o ícone segue em <b>REC</b>. Só volta depois de recarregar a página do Meet.',
    'Isso acontece no passo que o próprio README recomenda depois de um <code>pnpm build</code>.',
    'O script antigo perde o acesso ao armazenamento e o Chrome não coloca o novo nas abas já abertas.',
    'Mostrar um aviso na página do Meet pedindo para recarregar e limpar o <b>REC</b> quando a extensão iniciar.',
    [
      [
        'atualizar',
        'A fala de Pedro, dita depois da atualização, não foi gravada',
      ],
    ],
  ],
  [
    'rec-preso',
    'O ícone fica preso em REC depois de fechar a aba',
    'G-10',
    'Fechar a aba do Meet sem clicar em “Sair” deixa o ícone em <b>REC</b>. Quase um minuto depois ele continuava assim, enquanto o menu já dizia “Nenhuma reunião em andamento”. O mesmo acontece se a aba travar.',
    'O texto da reunião foi salvo em todas as tentativas. Só o estado fica errado, e a última fala continua em cinza, como se ainda pudesse mudar.',
    'O selo só é recalculado quando algo muda no armazenamento (<code>background.ts:34</code>). Quando o aviso vence, nada muda.',
    'A mesma correção do primeiro item resolve este.',
    [
      [
        'fechar',
        'Reunião já fechada: o ícone diz REC e o menu diz que não há reunião',
      ],
    ],
  ],
  [
    'comeco-cortado',
    'O começo de uma fala longa some quando a pessoa repete uma abertura',
    'G-05 e G-06',
    'Se o Meet cortar o começo da fala e o trecho que sobra começar com as mesmas três palavras do início (“eu acho que…”), a extensão troca tudo pelo texto novo e o começo se perde. Também se perde quando o corte vem junto com uma correção.',
    '<b>Falta confirmar no Meet real</b> se ele corta falas desse jeito. O corte simples, sem repetição, funcionou.',
    'A regra “começa igual, então é a mesma fala” vem antes da regra que detecta o corte (<code>merge-text.ts:55</code>).',
    'Quando o texto novo é bem mais curto que o salvo, procurar primeiro o corte.',
    [
      [
        'corte',
        'A fala inteira, a mesma fala cortada pelo Meet e o que ficou salvo: a parte do contrato sumiu',
      ],
    ],
  ],
  [
    'falas-repetidas',
    'As falas se repetem quando o Meet redesenha a área de legendas',
    'G-07',
    'Se o Meet recriar a área com as mesmas falas ainda na tela, elas são gravadas outra vez.',
    '<b>Falta confirmar no Meet real</b> se a área volta com falas antigas. O código já registra que o Meet remove e recria essa área.',
    'Cada fala é reconhecida pelo elemento da página, não pelo conteúdo (<code>caption-tracker.ts:34</code>).',
    'Ao surgir um bloco novo, comparar nome e texto com as últimas falas fechadas há poucos segundos.',
    [['repetidas', 'Duas falas ditas uma vez só, salvas duas vezes']],
  ],
  [
    'backup-incompleto',
    'Um backup com dados faltando deixa a tela de reuniões vazia',
    'C-04',
    'Importar um arquivo em que falta o título de uma reunião derruba a tela. Recarregar não resolve, e não sobra nenhum botão na tela para consertar.',
    'Os backups gerados pela própria extensão importaram sem problema. O risco é um arquivo editado ou corrompido.',
    'A validação confere só parte dos campos (<code>backup.ts:31</code>).',
    'Validar todos os campos antes de salvar e tratar título ausente na exibição.',
    [
      [
        'tela-vazia',
        'A tela de reuniões depois da importação, mesmo recarregando',
      ],
    ],
  ],
  [
    'dialogos-cortados',
    'As confirmações não cabem no menu da extensão',
    'M-02',
    'O menu tem a altura do conteúdo, e o diálogo é mais alto que ele. Em “Parar de gravar esta reunião”, o título e o botão “Cancelar” ficam cortados. Nas outras duas, só a borda.',
    'Ficam de fora, em cima e embaixo, 30 px em “Parar de gravar esta reunião”, 20 px em “Desligar a extensão” e 6 px em “Manter ou descartar”.',
    'O diálogo flutua sobre a página e não faz o menu crescer.',
    'Trocar o conteúdo do menu pela pergunta, em vez de abrir um diálogo por cima.',
    [['dialogos', 'As três confirmações no menu de verdade']],
  ],
  [
    'titulos-longos',
    'Um título longo desmonta a lista e esconde os botões',
    'T-03',
    'O título não é cortado com “…”. A lista inteira passa a rolar para o lado e as outras reuniões somem. No topo, os botões de renomear, baixar e apagar saem da tela.',
    'Testado com um título de 115 caracteres numa janela de 1200 px: a lixeira foi parar 361 px fora da tela. Na lista, só cabem cerca de 45 caracteres.',
    'O componente de rolagem do shadcn deixa o conteúdo crescer para o lado, o que anula o <code>truncate</code>.',
    'Limitar a largura do conteúdo dentro da área de rolagem.',
    [
      [
        'titulo-longo',
        'A reunião de título longo aberta: lista vazia à esquerda e nenhum botão à direita',
      ],
    ],
  ],
  [
    'busca-geral',
    'A busca geral não leva o termo certo para a reunião',
    'T-05',
    'Digitando devagar, a busca de dentro da reunião para na metade da palavra. E se a reunião já estava aberta, nada é destacado.',
    'Digitei “orçamento” e a busca interna ficou em “orça”. Digitei “deploy” com a reunião aberta e não houve destaque.',
    'O termo só é lido quando a reunião abre (<code>meeting-detail.tsx:61</code>).',
    'Atualizar a busca interna sempre que a geral mudar.',
    [
      ['busca-parcial', 'A busca interna parou em “orça”'],
      [
        'busca-sem-destaque',
        '“deploy” aparece duas vezes na reunião, sem destaque',
      ],
    ],
  ],
  [
    'busca-meu-nome',
    'Buscar pelo meu nome não encontra nada',
    'T-06',
    'Com “Meu nome” preenchido, a tela mostra o nome no lugar de “Você”, mas a busca geral por ele não acha nenhuma reunião.',
    'Três das seis reuniões de teste tinham falas minhas. A busca devolveu zero.',
    'A busca olha o nome original da legenda (<code>search.ts:11</code>).',
    'Aplicar a mesma troca de nome antes de comparar.',
    [
      [
        'busca-meu-nome',
        'O nome aparece na transcrição, mas a busca não o encontra',
      ],
    ],
  ],
  [
    'meu-nome-esc',
    'Fechar as configurações com Esc descarta o meu nome',
    'C-01',
    'O nome só é salvo quando o campo perde o foco. Com Esc, o texto digitado some sem aviso. Com Enter, nada é salvo na hora.',
    'Clicar fora ou no X salva.',
    'O campo grava só no <code>onBlur</code> (<code>settings-dialog.tsx:167</code>).',
    'Salvar enquanto digita, com um pequeno atraso.',
    [
      [
        'nome-esc',
        'Digitei “Nome Três” e apertei Esc. Ao reabrir, voltou “Nome Dois”',
      ],
    ],
  ],
  [
    'titulo-no-menu',
    'O menu ignora o título que eu escolhi',
    'M-03',
    'Renomear a reunião durante a gravação muda a tela de reuniões, mas o menu e as confirmações continuam com o título do Meet.',
    'O título escolhido foi preservado na gravação.',
    'O estado “ao vivo” não leva o título escolhido (<code>live-status-line.tsx:38</code>).',
    'Incluir o título escolhido nesse estado.',
    [
      [
        'titulo-menu',
        'Na tela, “Kickoff do projeto Atlas”. No menu, o código do Meet',
      ],
    ],
  ],
  [
    'janela-parada',
    'A janela flutuante fecha em vez de avisar que a gravação parou',
    'F-07',
    'O requisito R4.11 pede a mensagem “gravação parada nesta reunião”. Hoje a janela fecha e o botão some do Meet, então a mensagem nunca aparece.',
    'As outras três mensagens aparecem como esperado.',
    'O código fecha a janela nesse estado (<code>content-controller.ts:148</code>).',
    'Manter a janela aberta com a mensagem. Se fechar foi de propósito, corrigir o requisito.',
    [['janela-parada', 'Antes e depois de parar a gravação']],
  ],
  [
    'aumentar-a-letra',
    'Aumentar a letra faz a janela parar de acompanhar a conversa',
    'F-06',
    'O texto cresce, a rolagem deixa de estar no fim e a janela entende que você subiu para reler. As falas novas passam a chegar fora da vista.',
    'Quatro toques em “A+” deixaram a janela 468 px longe do fim. O tamanho da letra é lembrado.',
    'A rolagem só é ajustada quando chega fala nova (<code>use-stick-to-bottom.ts:23</code>).',
    'Voltar ao fim também quando a letra ou o tamanho da janela mudar.',
    [['letra', 'Só apertei “A+”, mas apareceu o “Voltar ao vivo”']],
  ],
  [
    'legendas-antes',
    'Legendas desligadas antes da primeira fala religam ao recarregar',
    'L-03',
    'Se você desligar as legendas antes de alguém falar e recarregar a página, a extensão liga de novo. O requisito R3.3 diz que a escolha vale para a reunião.',
    'Desligar depois da primeira fala funciona: continuam desligadas ao recarregar.',
    'A escolha fica guardada na reunião, que só é salva com a primeira fala (<code>recorder.ts:272</code>).',
    'Guardar essa escolha separada, por código e dia, como já é feito com “parar de gravar”.',
    [],
  ],
]
export const M = [
  [
    'O texto da transcrição está menor que o resto',
    'As falas aparecem com 12 px, e as marcações de saída e volta com 14 px. O Chrome reduz a letra das páginas de extensão, e o projeto não define o tamanho. Definir a letra base no <code>body</code> resolve.',
    ['letra-pequena', 'A parte mais importante da tela é a menor'],
  ],
  [
    'Apagar várias não diz quais',
    'As reuniões marcadas continuam marcadas quando a busca as esconde. A confirmação mostra só a quantidade, e apagar é definitivo. Listar os títulos evita apagar a errada.',
    ['apagar', 'Apagar 2 reuniões, com uma terceira visível na lista'],
  ],
  [
    'Ícone do calendário e rolagem fora do tema escuro',
    'O ícone do campo de data quase não aparece, e a rolagem da janela flutuante é branca. Falta declarar <code>color-scheme: dark</code>.',
    ['data', 'O calendário fica escuro sobre fundo escuro, à direita do campo'],
    ['rolagem', 'Barra de rolagem branca na janela flutuante'],
  ],
  [
    'Diagnóstico apagado demora a sumir da lista',
    'O item continua visível por até 10 segundos (medi 7,6 s e 8,0 s), o que parece falha no clique.',
    ['diagnostico', 'A lista de diagnósticos'],
  ],
  [
    'Duas reuniões ao mesmo tempo',
    'As duas foram gravadas por inteiro, mas só uma recebe “Ao vivo”. Pelo código, a outra pode ser apagada durante a gravação.',
    ['duas', '“Planejamento” também está gravando, sem o selo'],
  ],
  [
    'Janela estreita',
    'Com 480 px, o texto e os botões da reunião ficam cortados. Com 700 px ainda funciona.',
    ['estreita', 'Tela com 480 px de largura'],
  ],
  [
    'A busca na reunião não destaca nomes',
    'Buscar “Ana Souza” dentro da reunião responde “Nenhuma ocorrência”, mesmo com várias falas dela.',
  ],
  [
    'A busca fica lenta em reuniões muito longas',
    'A primeira letra leva cerca de 0,2 s com 800 falas, 0,6 s com 2.000 e 1,5 s com 5.000. Só incomoda em reuniões de várias horas.',
  ],
  [
    'Importar backup com a limpeza automática ligada',
    'As reuniões antigas voltam, mas, pelo código, a próxima limpeza as apaga de novo. Um aviso na importação evitaria a surpresa.',
  ],
  [
    '“Abrir reuniões salvas” sempre abre outra aba',
    'Seria melhor ir para a aba que já está aberta.',
  ],
  [
    'Descartar e fechar o menu no mesmo instante',
    'O descarte leva 0,2 s. Se o menu fechar antes disso, a reunião não é apagada. É difícil acontecer; fazer o descarte no background elimina o risco.',
  ],
  [
    'Textos',
    '“já tem 1 falas gravadas”, “1 eventos”, “0 min” em reuniões curtas e antigas, “Meu nome” e “Modo de diagnóstico” escritos duas vezes, e o botão de fechar lido como “Close” por leitores de tela.',
  ],
  [
    'Acessibilidade',
    'O verificador axe achou uma falha: a marcação de saída e volta quebra a lista de falas para leitores de tela. Configurações e menu passaram.',
  ],
]
