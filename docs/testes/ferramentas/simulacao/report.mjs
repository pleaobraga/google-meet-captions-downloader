import fs from 'node:fs'
import path from 'node:path'
const S = path.resolve(import.meta.dirname, '..')
const size = (n) => {
  const b = fs.readFileSync(path.join(S, 'site/img', n + '.png'))
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}
const img = ([n, alt]) => {
  const [w, h] = size(n)
  return `<figure><img src="img/${n}.png" width="${w}" height="${h}" alt="${alt}" loading="lazy"><figcaption>${alt}</figcaption></figure>`
}
const E = [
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
const M = [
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
const OK = [
  [
    'Gravação',
    'Liga as legendas em português e inglês; aceita correções sem duplicar; guarda o corte simples; 200 falas seguidas, na ordem; salva o texto ao fechar a aba ou travar; avisa quando não consegue ler.',
  ],
  [
    'Identificação',
    'Sair e voltar continua a mesma reunião; outro dia cria uma nova; sem falas não cria registro; em duas abas, só uma grava e a outra assume.',
  ],
  [
    'Ligar e desligar',
    'O botão de legendas do Meet é respeitado; desligar com cancelar, manter e descartar; parar e retomar uma reunião, inclusive recarregando.',
  ],
  [
    'Tela de reuniões',
    'Ordem e duração somada; atualização ao vivo; busca sem acento por fala, título e nome; renomear; apagar uma, várias e por data; baixar .md e .txt.',
  ],
  [
    'Configurações',
    'Limpeza automática com confirmação; exportar, apagar e importar tudo de volta; arquivo inválido mostra erro.',
  ],
  [
    'Janela flutuante',
    'Botão ao lado das legendas; conversa inteira; “Voltar ao vivo”; fala em andamento mais clara; legendas somem e o vídeo cresce, e tudo volta ao fechar.',
  ],
  [
    'Meet real, sem login',
    'Página inicial e tela de entrada: nenhum registro, nenhum botão e nenhum erro da extensão.',
  ],
]
const groups = [
  [
    'Os mais graves',
    'Perdem texto, repetem falas, mostram um estado que não é real ou deixam a tela inutilizável.',
    E.slice(0, 6),
    'graves',
  ],
  [
    'Funções que não fazem o que prometem',
    'Nada se perde na gravação, mas o resultado é diferente do esperado.',
    E.slice(6),
    'medios',
  ],
]
const card = ([id, t, c, what, ev, why, fix, figs]) =>
  `<article id="${id}"><div class="txt"><h3>${t}</h3><p>${what}</p><p>${ev}</p><dl><dt>Causa</dt><dd>${why}</dd><dt>Sugestão</dt><dd>${fix}</dd><dt>Caso</dt><dd>${c}</dd></dl></div>${figs.length ? `<div class="figs">${figs.map(img).join('')}</div>` : `<div class="figs"><p class="none">Sem imagem: o erro só aparece como as legendas voltando a ligar sozinhas.</p></div>`}</article>`
const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório de testes Meet Captions</title>
<meta name="claude:search" content="Relatório de testes de uma extensão do Chrome que grava as legendas do Google Meet. Lista 15 erros e 13 melhorias com capturas de tela, causa e sugestão, mais o que passou e o que falta testar. Relatório de QA, com fundo branco, vermelho para erros e azul para melhorias.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400;7..72,600;7..72,700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1217);--ink:light-dark(#10131a,#eceef2);--soft:light-dark(#555b68,#a7aebb);--line:light-dark(#d5d8de,#2d333e);--red:light-dark(#c1121f,#ff6b6f);--redf:#c1121f;--blue:light-dark(#0b4f8a,#7db8ea);--bluef:#0b4f8a}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Literata,Georgia,serif;overflow-x:clip}
.band{padding-block:clamp(28px,4vw,56px);padding-inline:max(5vw,16px)}.in{max-width:1240px;margin:auto}
h1{font-size:clamp(32px,4.6vw,52px);line-height:1.06;font-weight:700;margin:0 0 16px;max-width:19ch;text-wrap:balance}
h2{font-size:clamp(26px,3vw,36px);line-height:1.1;margin:0 0 8px;text-wrap:balance}h3{font-size:22px;line-height:1.2;margin:0 0 10px;text-wrap:balance}
p{margin:0 0 12px;max-width:68ch}a{color:inherit;text-underline-offset:3px}code{font:.86em ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}
.top{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(24px,4vw,64px);align-items:center}
.tl{border-top:2px solid var(--ink);padding-top:16px}.tl h2{font-size:20px;margin-bottom:18px}
.row{margin-bottom:18px}.row>span{display:block;font-size:15px;margin-bottom:5px}.bar{display:flex;height:52px;font-size:15px;color:#fff}.bar i{font-style:normal;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15;padding:0 4px;overflow:hidden}
.rec{background:var(--redf)}.on{background:var(--bluef)}.gap{color:var(--red);border:2px dashed var(--red);font-weight:600}
.ax{position:relative;height:44px;font-size:14px;color:var(--soft)}.ax b{position:absolute;top:0;font-weight:400;transform:translateX(-50%);white-space:nowrap}
.nums{display:flex;flex-wrap:wrap;gap:12px 36px;margin:22px 0 0;padding:0;list-style:none}.nums b{display:block;font-size:40px;line-height:1}.nums .r b{color:var(--red)}.nums .b b{color:var(--blue)}
nav{border-block:1px solid var(--line);display:flex;gap:26px;padding:0 max(5vw,16px);background:var(--bg);white-space:nowrap}nav a{flex:none;padding:12px 0;text-decoration:none}nav a:hover{text-decoration:underline}
.scroll{overflow-x:auto}html{scroll-padding-top:24px}
.note{background:var(--bluef);color:#fff}.note p{max-width:80ch}.note p:last-child{margin:0}
article{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(20px,3vw,44px);padding-block:32px;border-top:1px solid var(--line)}
dl{display:grid;grid-template-columns:84px minmax(0,1fr);gap:8px 12px;margin:16px 0 0;font-size:15px}dt{color:var(--soft)}dd{margin:0}
figure{margin:0 0 18px}img{display:block;max-width:100%;height:auto;border:1px solid var(--line)}figcaption{font-size:14px;color:var(--soft);margin-top:6px}.none{color:var(--soft);font-size:15px}
.lead{color:var(--soft);margin-bottom:24px}#graves h2{color:var(--red)}#melhorias h2{color:var(--blue)}
.imp{columns:2;column-gap:44px}.imp section{break-inside:avoid;border-top:1px solid var(--line);padding:20px 0 8px}.imp h3{font-size:19px}
.ok{display:grid;grid-template-columns:200px minmax(0,1fr);margin:0;font-size:16px}.ok dt,.ok dd{border-top:1px solid var(--line);padding:12px 0}.ok dt{color:var(--ink);font-weight:600}
ol{padding-left:1.3em;margin:0;max-width:72ch}li{margin-bottom:8px}.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,4vw,64px)}
@media(max-width:860px){.top,article,.two{grid-template-columns:minmax(0,1fr)}.imp{columns:1}.ok{grid-template-columns:minmax(0,1fr)}.ok dd{border:0;padding-top:0}}
</style></head><body>
<header class="band"><div class="in top"><div><h1>A gravação funciona, mas o ícone diz REC quando ela parou</h1>
<p>Testei a extensão inteira num Chromium de verdade, em 23/12/2026, na versão <code>27fa901</code>. O fluxo normal grava bem. Os erros mais sérios aparecem quando a página recarrega, a aba fecha ou a extensão é atualizada.</p>
<ul class="nums"><li class="r"><b>15</b>erros</li><li class="b"><b>13</b>melhorias</li><li><b>32 de 57</b>casos sem ressalvas</li></ul></div>
<div class="tl"><h2>O que acontece depois de um F5 na reunião</h2>
<div class="row"><span>O que o ícone mostra</span><div class="bar"><i class="rec" style="width:100%">REC</i></div></div>
<div class="row"><span>O que é gravado de verdade</span><div class="bar"><i class="on" style="width:14.3%">sim</i><i class="gap" style="width:62.8%">nada, por cerca de 44 s</i><i class="on" style="width:22.9%">sim</i></div></div>
<div class="ax"><b style="left:14.3%">F5</b><b style="left:77.1%">44 s</b></div>
<p>Medido na página simulada. <b>No Meet real isto não aconteceu</b> em duas tentativas.</p></div></div></header>
<nav class="scroll"><a href="#graves">Os mais graves</a><a href="#medios">Funções com erro</a><a href="#melhorias">Melhorias</a><a href="#passou">O que passou</a><a href="#falta">O que falta testar</a></nav>
<section class="band note"><div class="in"><p><b>Atualização: teste no Meet real.</b> Na chamada real, recarregar a página <b>não</b> parou a gravação, então o destaque acima vale só para a simulação. O pior erro real é outro: as legendas não ligam sozinhas ao entrar, e nada é gravado até alguém ligá-las. O teste real continua, e este relatório ainda será refeito com ele.</p><p><b>O limite dos testes abaixo.</b> A extensão, o menu e o Chrome são reais. A página do Meet é uma simulação, porque uma chamada real exige a sua conta e voz. Do Meet verdadeiro, testei só a página inicial e a tela de entrada.</p><p>Todos os erros foram reproduzidos pelo menos duas vezes. As sugestões vêm da leitura do código e não foram testadas. A aba “icon-16.png” nas imagens é minha, para ler o estado da extensão.</p></div></section>
${groups.map(([t, l, list, id]) => `<section class="band" id="${id}"><div class="in"><h2>${t}</h2><p class="lead">${l}</p>${list.map(card).join('')}</div></section>`).join('')}
<section class="band" id="melhorias"><div class="in"><h2>Melhorias</h2><p class="lead">Não contrariam um requisito de forma clara, mas atrapalham o uso.</p><div class="imp">${M.map(([t, p, ...f]) => `<section><h3>${t}</h3><p>${p}</p>${f.map(img).join('')}</section>`).join('')}</div></div></section>
<section class="band" id="passou"><div class="in"><h2>O que passou</h2><p class="lead">Lint sem erros e os 273 testes automáticos do projeto também passaram.</p><dl class="ok">${OK.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></section>
<section class="band" id="falta"><div class="in two"><div><h2>Ordem que eu seguiria</h2><ol><li>Recarregar, fechar a aba e atualizar a extensão. Os três têm a mesma raiz: o aviso de “gravando” que fica para trás.</li><li>Confirmações cortadas no menu e títulos longos.</li><li>Uma chamada real com o diagnóstico ligado, para decidir sobre o começo cortado e as falas repetidas.</li><li>Busca, meu nome, título no menu e janela flutuante.</li><li>Validação do backup e as melhorias, começando pelo tamanho da letra.</li></ol></div>
<div><h2>O que falta testar no Meet real</h2><ol><li>Falar por dois minutos seguidos, repetindo “eu acho que”, e conferir se o começo continua salvo.</li><li>Ficar 30 segundos em silêncio, voltar a falar e procurar falas repetidas.</li><li>Abrir a janela flutuante e conferir se o vídeo cresce no layout verdadeiro.</li><li>Baixar o arquivo de diagnóstico, que permite repetir essa reunião nos testes automáticos.</li></ol></div></div></section>
</body></html>`
fs.writeFileSync(path.join(S, 'site/index.html'), html)
console.log(html.length, E.length, M.length)
