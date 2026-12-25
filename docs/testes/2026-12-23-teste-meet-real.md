# Teste no Meet real: registro e ponto de partida

Primeira sessão em 23/12/2026, das 21:53 às 22:22. A segunda, de 24/12, está mais abaixo.

> **Regra para continuar: só chamada real no Meet. Nada de simulação.** A página simulada serviu na primeira rodada e errou em pontos importantes (veja "O que a simulação disse e o real não confirmou"). Um erro só conta como confirmado se aparecer no Meet real.

## Como foi feito

- Chamada real no Chrome do usuário (Windows), com a extensão que já estava instalada nele. Não conferi de qual build ela veio; o `dist/` é de 15/11/2026.
- Três participantes: três abas com a mesma conta, por "Join here too".
- Microfone trocado por voz sintetizada dentro da página. A voz e a câmera do usuário não foram transmitidas.
- Idioma da reunião em inglês durante a fala longa e o diálogo (autorizado). Já voltou para Portuguese (Brazil), e o microfone voltou ao padrão.
- O texto gravado foi lido na janela flutuante. A tela de reuniões, o menu e o ícone não foram vistos nesta chamada.

## Erros vistos no Meet real

| #   | Erro                                                                                                      | Evidência                                                                                                                                                                                                                                                                           | Causa provável                                                                                                                                                        |
| --- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | **As legendas não ligam sozinhas, então nada é gravado** até alguém ligar à mão.                          | 3 entradas de 3. Em uma esperei 90 s sem tocar em nada. Imagens 01 e 02.                                                                                                                                                                                                            | O botão "Turn on captions" só existe com o painel "Captions and translation" aberto. Fechado, `meet-dom.ts` não acha nada, e `captions-autostart.ts` desiste em 60 s. |
| R2  | **"Não foi possível ler as legendas" aparece quando só há silêncio.**                                     | Repetido várias vezes. Numa medida, 17,3 s depois de religar as legendas. Imagem 03.                                                                                                                                                                                                | A área de legendas sempre tem o botão "Jump to bottom". `content-controller.ts` trata esse texto como fala que não conseguiu ler.                                     |
| R3  | **Frases já mostradas somem da gravação** quando o Meet as tira do bloco.                                 | No 1º diálogo sumiram "The customer wants the delivery in February. We should talk about the price tomorrow morning" e "The new prototype looks beautiful, and the team is very happy with it". Na repetição, só "I am the third participant. My". É intermitente. Imagens 04 e 06. | O Meet reescreve o bloco e `merge-text.ts` troca tudo, porque o começo é igual.                                                                                       |
| R4  | **O botão da extensão cobre 36% do botão de enviar do chat.**                                             | Medido com o chat aberto. Imagens 07 e 08.                                                                                                                                                                                                                                          | Posição fixa em `meet-button.ts`.                                                                                                                                     |
| R5  | **Duas abas gravam ao mesmo tempo** quando a primeira sai e há outras duas na reunião (contraria o R2.6). | Visto 1 vez, com 0,01 s de diferença. Não vi o efeito no texto salvo.                                                                                                                                                                                                               | `recorder.ts` lê e depois grava o estado, sem trava.                                                                                                                  |

Para decidir:

- **Uma fala só por pessoa.** O Meet manteve o mesmo bloco por 2.146 caracteres, inclusive depois de 35 s de silêncio. Tudo ficou com o horário da primeira palavra (22:10).
- **Espaço vazio sem câmera.** Com um participante e a janela flutuante aberta, o lugar das legendas ficou vazio. O zoom só funciona quando há vídeo. Imagem 11.

## O que passou no Meet real

- Recarregar a página (I-01): 2 de 2. A extensão voltou 0,1 s depois de entrar, manteve o texto e marcou "Saiu às 22:03 · voltou às 22:04".
- Fala longa (G-04): 15 de 15 trechos conferidos iguais ao que o Meet mostrou.
- Começo cortado: "Hello, everybody!" sumiu do Meet e ficou na gravação.
- Desligar e religar as legendas não duplicou falas.
- Três participantes, inclusive dois falando juntos: falas separadas, com o nome que o Meet mostra.
- A segunda e a terceira aba não gravaram enquanto a primeira gravava. A troca levou 0,8 s.

## O que a simulação disse e o real não confirmou

- **I-01, gravação parada por 44 s depois do F5.** Não aconteceu nesta sessão, mas se confirmou em 24/12 (R6). É intermitente.
- **G-05 e G-06, começo perdido em fala longa.** O Meet não cortou o começo até 2.146 caracteres. Em 24/12, também não até 3.727.
- **G-07, falas repetidas.** Não aconteceu ao desligar e religar as legendas.

## Segunda sessão: 24/12/2026

Das 07:52 às 08:16 e das 11:00 às 11:28, na mesma reunião. Até quatro participantes (abas com a mesma conta), vozes sintetizadas em inglês e câmera desenhada. O idioma voltou para Portuguese (Brazil). A janela anônima abriu, mas não dá para controlá-la daqui.

### Erros novos

| #   | Erro                                                                 | Evidência                                                                                                                                                                                                                                        | Causa provável                                                                                                    |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| R6  | **Recarregar às vezes para a gravação por até 45 s.**                | 4 de 13 recarregamentos (contando os 2 de ontem). Voltou aos 44,3 s e 44,8 s; nas outras duas parei de medir aos 40 s. Fechar a aba e reabrir na hora teve o mesmo efeito. A frase dita na parada foi recuperada, porque ainda estava na página. | O aviso de "gravando" não é apagado a tempo ao sair da página e só vence em 45 s (`storage.ts`, `LIVE_STALE_MS`). |
| R7  | **O ícone diz REC sem gravar.**                                      | REC aos 10 s com as legendas desligadas, "!" aos 28 s. Depois de fechar a aba, REC por mais de 60 s.                                                                                                                                             | `join` começa em "gravando", e o selo só muda quando algo muda no armazenamento.                                  |
| R8  | **Desligar as legendas com a tecla C não é respeitado** (R3.3).      | 2 de 2. A janela mostra erro em vez de "legendas desligadas" e, após recarregar, a extensão religa as legendas quando o painel abre. Desligar pelo painel funciona.                                                                              | Mesma raiz do R1: o botão não existe com o painel fechado.                                                        |
| R9  | **Com a janela flutuante aberta, quem está sem câmera sai da tela.** | Quadro sem câmera: 100% visível antes, 0% depois. O vídeo cresceu 1,44 vez.                                                                                                                                                                      | `expand-video.ts` só considera elementos `video`.                                                                 |
| R10 | **Ao fechar a janela, as legendas podem voltar por cima do vídeo.**  | Visto 1 vez, por mais de 13 s, depois de o Meet reorganizar a tela com a janela aberta. No caso simples, volta ao normal.                                                                                                                        | O Meet não recalcula o tamanho do vídeo quando a extensão mostra as legendas de novo.                             |

### O que mudou nos erros de ontem

- **R1**: repetiu. Numa entrada, 250 s sem legendas até eu ligar à mão.
- **R3**: não repetiu. Quatro diálogos (26 falas) e a fala longa ficaram completos. Continua sendo raro, mas é perda de texto.
- **R4**: o botão também cobre a ponta do menu de participantes e o quadro do próprio usuário.
- **R5**: repetiu. Com quatro abas, as três restantes assumiram juntas, com 0,001 s de diferença.

### Passou

- Fala de 5 min 40 s, com 3.727 letras: o Meet não cortou o começo, e 121 de 121 frases estão na gravação, inclusive com dois participantes interrompendo.
- Mesmo link em outro dia virou uma reunião nova.
- Fechar a aba no meio de uma fala salvou o texto até cerca de 2 s antes.
- Sair pelo botão do Meet apaga o REC.
- Com câmera, o vídeo cresce e volta ao tamanho certo.

## Correções de 24/12/2026

Feitas no código, com testes. Conferidas no Meet real com a extensão nova instalada (veja "Conferência com a extensão nova").

| #      | O que mudou                                                                                                                                                                                                                        | Onde                                                 |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| R1, R8 | A extensão abre o painel "Captions and translation", liga as legendas e fecha o painel. O estado vem do `aria-pressed` desse botão, que fica sempre na barra. Por isso a tecla C também é percebida, mesmo antes da primeira fala. | `meet-dom.ts`, `captions-autostart.ts`, `storage.ts` |
| R2     | O texto do botão "Jump to bottom" não conta mais como fala.                                                                                                                                                                        | `meet-dom.ts`, `content-controller.ts`               |
| R3     | Quando o Meet apaga o fim de uma fala interrompida, o trecho fica guardado no lugar. Se o Meet mostrar de novo, não duplica. O teste usa a sequência real de 23/12.                                                                | `lost-tail.ts`, `caption-tracker.ts`                 |
| R4     | O botão fica ao lado da barra do Meet e muda de lado se houver algo embaixo.                                                                                                                                                       | `meet-button.ts`                                     |
| R5, R6 | Uma trava do Chrome (Web Locks) deixa só uma aba gravar. Ela se solta sozinha quando a página fecha ou recarrega.                                                                                                                  | `meeting-lock.ts`, `recorder.ts`                     |
| R7     | Estado novo "aguardando legendas" até a primeira fala. Ao fechar a aba, o REC é apagado na hora; se isso falhar, um alarme apaga em até 46 s.                                                                                      | `recorder.ts`, `live-expiry.ts`                      |
| R9     | O zoom conta o quadro de todos, com ou sem câmera.                                                                                                                                                                                 | `expand-video.ts`                                    |
| R10    | As legendas escondidas continuam ocupando o espaço, então o Meet não reorganiza o vídeo por conta própria.                                                                                                                         | `hide-captions.ts`                                   |

### Conferência no Meet real (12:44 às 12:51)

A página `chrome://extensions` não abre por aqui, e o Meet recusou um navegador de teste como convidado. Então rodei o código novo de gravação dentro da aba real da reunião, com armazenamento só na memória. Nesse modo não entram o ícone, o menu, a janela flutuante de verdade, a tela de reuniões, o diagnóstico nem o "parar de gravar".

| #              | Resultado                                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| R1             | **Passou.** Legendas ligadas em 0,4 s, painel fechado em 0,7 s. Imagem 20.                                                                      |
| R2             | **Passou.** 114 s de silêncio até a primeira fala, sem erro.                                                                                    |
| R3             | Conversa com interrupções completa. O Meet não apagou nenhuma frase, então a recuperação só foi exercitada no teste automático.                 |
| R4             | **Passou.** Botão ao lado da barra, sem cobrir o envio do chat. Imagem 21 (o botão antigo, da extensão instalada, ainda aparece sobre o envio). |
| R8             | **Passou em parte.** Tecla C: "legendas desligadas" na hora, sem erro nos 28 s seguintes, e a escolha ficou marcada. Falta recarregar a página. |
| R10            | **Passou.** Com alguém fixado e um painel aberto e fechado, as legendas voltaram embaixo do vídeo.                                              |
| R5, R6, R7, R9 | Não conferidos no Meet real. No caso do R9, os quadros já ocupavam a largura toda e o zoom não entrou.                                          |

Parei a pedido do usuário: **não testar com áudio sem perguntar antes se pode.**

### Conferência com a extensão nova (14:26 às 14:36)

O usuário recarregou a extensão. Tudo abaixo foi com ela, em chamada real, com até três participantes e vozes sintetizadas.

| #   | Resultado                                                                                                                                                                                    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | **Passou**, 3 de 3 vezes (entrar, recarregar e assumir de outra aba). Legendas ligadas cerca de 2 s depois de entrar, painel fechado em seguida.                                             |
| R2  | **Passou.** Depois de 50 s de silêncio, a janela mostra "Aguardando legendas…". Imagem 23.                                                                                                   |
| R3  | **Sem perda, mas a recuperação não foi exercitada.** Três minutos de conversa com interrupções: 43 falas e 555 palavras no Meet, as mesmas 555 na gravação. O Meet não apagou nenhuma frase. |
| R4  | **Passou.** Com o chat aberto, o campo e o botão de enviar ficam livres. Imagem 24.                                                                                                          |
| R5  | **Passou.** Depois de recarregar a página, voltou a gravar em 0,15 s.                                                                                                                        |
| R6  | **Passou.** Com três abas, só uma grava. Quando ela saiu, só uma das outras assumiu, em 0,1 s.                                                                                               |
| R7  | **Passou.** REC aparece ao gravar e some ao sair da reunião e ao recarregar a página. Sem fala, não aparece. Imagens 25 e 26. Não testado: fechar a aba no meio de uma fala.                 |
| R8  | **Passou.** Tecla C mostra "Legendas desligadas". Depois de recarregar, ficaram desligadas por 30 s. Ligar de novo com C funciona.                                                           |
| R9  | **Passou.** Sem câmera, os quadros crescem (1,44 e 1,39 vez) e continuam inteiros na tela. Imagem 22.                                                                                        |
| R10 | **Passou.** Depois de abrir e fechar o chat e o painel de detalhes, as legendas voltaram embaixo do vídeo.                                                                                   |

Observações:

- Com um participante e o próprio quadro flutuando à direita, o zoom empurra o vídeo para a esquerda e deixa um espaço preto no meio.
- O Meet escreve avisos para leitores de tela dentro da janela flutuante, fora da área visível. Não atrapalha.
- **Cuidado com a câmera e o microfone reais.** Em duas recargas, o bloqueio do `getUserMedia` chegou depois do pedido do Meet, e em pelo menos uma a câmera e o microfone reais ligaram na tela de espera, sem entrar na chamada. Antes de entrar, conferir se o bloqueio registrou os pedidos e se a câmera aparece como "Permission needed". Se não, não ligar o microfone.
- **Idioma das legendas:** troquei para inglês às 14:28 e não consegui conferir se voltou para português.

O que descobri do Meet:

- O Meet apaga em menos de 1 s qualquer botão posto dentro da barra. Por isso o botão da extensão fica encostado nela, e não dentro, como pede o R4.1.
- Quando o vídeo já ocupa a largura toda, não há como ampliar, e a faixa das legendas fica vazia. O R4.8 aceita isso.

## O que ainda falta no Meet real

1. **Menu da extensão durante a chamada** ("Parar de gravar", manter, descartar) e **reunião salva** na tela de reuniões. O usuário precisa clicar no ícone: páginas da extensão não abrem por aqui.
2. **Fechar a aba no meio de uma fala** e ver se o REC apaga (R7).
3. **Arquivo de diagnóstico** (ligar o modo antes de entrar).
4. **Recarregar a extensão** com a reunião aberta (G-12).
5. **Contas e nomes diferentes**, e fala em **português**.
6. **Frase apagada pelo Meet** (R3): é raro, e só o teste automático cobre a recuperação.

Antes de testar com áudio, perguntar ao usuário se pode.

## Onde está cada coisa

- Relatório: https://claude.ai/artifact/HJmChBnTcxgWSfQnTVE9j5 (privado, refeito em 24/12 com os resultados do Meet real).
- Imagens reais: `imagens-meet-real/`. **Mostram a foto e o nome do usuário, então ficam só na pasta local, fora do git.**
- Medidor da página e vozes: `ferramentas/chamada-real/` (`pagina.js` explica o uso; os `.wav` são gerados por `multi.sh` e `say.ps1`).
- Página e imagens do relatório: `relatorio/`, também só na pasta local. O gerador é `ferramentas/chamada-real/relatorio.mjs`, com os resultados em `achados-reais.mjs`.
- Reunião usada: o código não está aqui porque o repositório é público. Ela ficou salva na extensão do usuário; apagar só se ele pedir.
- Plano com os 57 casos: `2026-12-23-plano-de-testes.md`.
