# Plano de testes no navegador

Data: 23/12/2026
Versão testada: `27fa901` (branch `main`)
Fonte da verdade: [documento de requisitos](../superpowers/specs/2026-11-14-melhorias-extensao-requisitos.md)

## Objetivo

Testar a extensão inteira como ela roda de verdade: instalada num Chromium, com o background, o content script, o menu, a tela de reuniões e a janela flutuante. Os testes automáticos do projeto usam jsdom e um `chrome` falso, então não pegam problemas de layout, de ciclo de vida da aba nem de comunicação entre as partes.

## Ambiente

| Item       | Como                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| Navegador  | Chromium do Playwright, com interface, num display virtual                                                 |
| Extensão   | build de produção do código atual, carregado como "sem compactação"                                        |
| Meet       | página simulada servida em `https://meet.google.com/<código>`, com a estrutura que o `meet-dom.ts` procura |
| Meet real  | só a página inicial e a tela de entrada, sem login                                                         |
| Fuso/idiom | `America/Sao_Paulo`, `pt-BR` (e `en-US` onde indicado)                                                     |

A página simulada permite controlar o que o Meet faz: criar, corrigir, cortar e remover falas, ligar e desligar legendas, recriar a região e sair da chamada.

**O que este plano não cobre:** uma chamada real, com voz e legendas geradas pelo Google. Isso exige a conta do usuário e está no roteiro manual, no fim do documento.

## Casos

Prioridade: **A** = perda de dados ou regra da seção 3 dos requisitos; **B** = funcionalidade; **C** = aparência e conforto.

### 1. Gravação (4.1)

| ID   | Pri. | Caso                                                       | Esperado                                         | Req.       |
| ---- | ---- | ---------------------------------------------------------- | ------------------------------------------------ | ---------- |
| G-01 | A    | Entrar numa reunião em português                           | Legendas ligam sozinhas e a fala é gravada       | R1.8, R3.2 |
| G-02 | A    | O mesmo em inglês                                          | Igual                                            | R1.8       |
| G-03 | A    | O Meet corrige a fala várias vezes                         | Uma fala só, com o texto final                   | R1.3       |
| G-04 | A    | O Meet corta o começo de uma fala longa                    | O trecho cortado continua salvo                  | R1.5       |
| G-05 | A    | Corte em fala que repete a mesma abertura ("eu acho que…") | Nada se perde                                    | R1.5       |
| G-06 | A    | Corte e correção na mesma atualização                      | Nada se perde                                    | R1.5       |
| G-07 | A    | O Meet recria a região com as mesmas falas na tela         | Sem falas repetidas                              | R1.3       |
| G-08 | A    | 200 falas seguidas, com só 3 visíveis por vez              | As 200 salvas, na ordem                          | R1.1       |
| G-09 | A    | Fechar a aba no meio da fala                               | Perde no máximo a última correção                | R1.6       |
| G-10 | A    | A aba trava (crash)                                        | Idem, e o ícone deixa de dizer que está gravando | R1.6, R3.8 |
| G-11 | A    | O Meet muda a página e a leitura falha                     | Aviso no ícone, menu, janela e tela              | R1.9       |
| G-12 | A    | A extensão é atualizada/recarregada com a reunião aberta   | Continua gravando ou avisa                       | seção 3    |

### 2. Identificação da reunião (4.2)

| ID   | Pri. | Caso                                      | Esperado                                | Req.       |
| ---- | ---- | ----------------------------------------- | --------------------------------------- | ---------- |
| I-01 | A    | Recarregar a página durante a reunião     | Mesma reunião, volta a gravar logo      | R2.2       |
| I-02 | B    | Sair e voltar no mesmo dia                | Mesma reunião, com a marcação           | R2.2, R2.3 |
| I-03 | B    | Página inicial, sala de espera, sem falas | Nenhum registro criado                  | R2.5       |
| I-04 | A    | Mesma reunião em duas abas                | Uma grava; se ela fecha, a outra assume | R2.6       |
| I-05 | A    | Duas reuniões diferentes ao mesmo tempo   | As duas são gravadas                    | R1.1       |
| I-06 | B    | Mesmo link em outro dia                   | Reunião nova                            | R2.4       |

### 3. Ligar, desligar e parar (4.3)

| ID   | Pri. | Caso                                                         | Esperado                                    | Req.       |
| ---- | ---- | ------------------------------------------------------------ | ------------------------------------------- | ---------- |
| L-01 | A    | Desligar as legendas pelo botão do Meet                      | Não religam; menu diz "legendas desligadas" | R3.3       |
| L-02 | A    | Recarregar depois de desligar as legendas                    | Continuam desligadas                        | R3.3       |
| L-03 | B    | Desligar as legendas **antes** da primeira fala e recarregar | Continuam desligadas                        | R3.3       |
| L-04 | B    | Desligar a extensão sem reunião                              | Uma confirmação                             | R3.5       |
| L-05 | A    | Desligar gravando: cancelar, manter, descartar               | Cada escolha faz o que diz                  | R3.5, R3.6 |
| L-06 | B    | Descartar e fechar o menu na hora                            | A reunião é apagada                         | R3.5       |
| L-07 | B    | Parar de gravar só esta reunião e retomar                    | Pausa, sobrevive ao recarregar, retoma      | R3.9       |
| L-08 | B    | Ícone: desligada, gravando, erro, normal                     | `OFF`, `REC`, `!`, sem marca                | R3.8       |

### 4. Menu da extensão (4.5)

| ID   | Pri. | Caso                                  | Esperado                               | Req.         |
| ---- | ---- | ------------------------------------- | -------------------------------------- | ------------ |
| M-01 | B    | Abrir o menu em cada estado           | Texto certo e tudo visível             | R5.0a, R5.0b |
| M-02 | A    | Abrir cada diálogo no menu de verdade | Texto e botões inteiros dentro do menu | R3.5, R3.9   |
| M-03 | B    | Reunião renomeada durante a gravação  | O menu mostra o título escolhido       | R5.0b, R5.8  |
| M-04 | C    | "Abrir reuniões salvas" duas vezes    | Não acumula abas                       | melhoria     |

### 5. Tela de reuniões (4.5 e 4.6)

| ID   | Pri. | Caso                                         | Esperado                                   | Req.         |
| ---- | ---- | -------------------------------------------- | ------------------------------------------ | ------------ |
| T-01 | B    | Lista: ordem, título, data, duração somada   | Conforme o requisito                       | R5.2         |
| T-02 | B    | Reunião ao vivo                              | Marcada e atualiza sozinha                 | R5.3         |
| T-03 | C    | Títulos longos na lista e no topo            | Cortados com "…", botões visíveis          | R5.2, R5.4   |
| T-04 | B    | Busca geral: fala, título, nome, sem acento  | Encontra                                   | R5.6, R5.7a  |
| T-05 | B    | Busca geral digitada devagar                 | A busca interna acompanha o termo inteiro  | R5.7         |
| T-06 | B    | Buscar pelo "meu nome"                       | Encontra as minhas falas                   | R5.6, R7.3   |
| T-07 | B    | Renomear, inclusive com Esc e vazio          | Conforme o requisito                       | R5.8         |
| T-08 | A    | Apagar uma, várias e por data                | Só as escolhidas; a ao vivo fica protegida | R5.9 a R5.9c |
| T-09 | A    | Marcar reuniões, filtrar pela busca e apagar | Fica claro o que será apagado              | R5.9a        |
| T-10 | B    | Baixar `.md` e `.txt`                        | Conteúdo e nome conforme 4.6               | R6.1 a R6.5  |
| T-11 | C    | Janela estreita                              | Continua utilizável                        | melhoria     |
| T-12 | B    | 300 reuniões e uma com 5.000 falas           | Abre e responde rápido                     | melhoria     |
| T-13 | C    | Acessibilidade (axe) e teclado               | Sem falhas graves                          | melhoria     |

### 6. Configurações, backup e diagnóstico (4.7 e 4.8)

| ID   | Pri. | Caso                                                   | Esperado                                   | Req.        |
| ---- | ---- | ------------------------------------------------------ | ------------------------------------------ | ----------- |
| C-01 | B    | Preencher "Meu nome" e fechar com clique fora, X e Esc | Salva nos três casos                       | R7.3        |
| C-02 | A    | Limpeza automática: cancelar e confirmar               | Mostra a quantidade; só apaga ao confirmar | R7.2        |
| C-03 | A    | Exportar tudo, apagar e importar                       | Volta tudo; repetidas são ignoradas        | R7.4        |
| C-04 | A    | Importar arquivo inválido ou incompleto                | Erro claro; a tela continua funcionando    | R7.4        |
| C-05 | B    | Diagnóstico: gravar, baixar e apagar                   | Funciona e a lista atualiza                | R8.1 a R8.5 |
| C-06 | C    | Aparência: avisos, campo de data, rolagem              | Tudo combina com o tema escuro             | R5.12       |

### 7. Janela flutuante (4.4)

| ID   | Pri. | Caso                                      | Esperado                                 | Req.       |
| ---- | ---- | ----------------------------------------- | ---------------------------------------- | ---------- |
| F-01 | B    | Botão dentro do Meet                      | Perto do botão de legendas, sem duplicar | R4.1       |
| F-02 | B    | Abrir com conversa em andamento           | Conversa inteira, com horário e nome     | R4.4, R4.7 |
| F-03 | B    | Rolar para cima                           | Para de acompanhar; "Voltar ao vivo"     | R4.5       |
| F-04 | C    | Fala em andamento                         | Tom mais claro até ficar definitiva      | R4.6       |
| F-05 | B    | Legendas somem da página e o vídeo cresce | Volta ao normal ao fechar                | R4.8       |
| F-06 | C    | Tamanho da letra                          | Muda e é lembrado                        | R4.9       |
| F-07 | B    | Mensagem em cada situação sem falas       | As quatro mensagens                      | R4.11      |

### 8. Meet real, sem login

| ID   | Pri. | Caso                                         | Esperado                                      | Req. |
| ---- | ---- | -------------------------------------------- | --------------------------------------------- | ---- |
| R-01 | B    | Página inicial e link de reunião, sem entrar | Sem registro, sem botão, sem erro da extensão | R2.5 |

## Como cada resultado é classificado

- **Passou:** o comportamento observado bate com o requisito.
- **Erro:** contraria um requisito. Só entra no relatório depois de reproduzido pelo menos duas vezes.
- **Melhoria:** não contraria um requisito, mas atrapalha o uso.
- **Depende do Meet real:** o defeito existe na página simulada, mas falta saber se o Meet provoca aquela situação.

## Resultado da execução de 23/12/2026

> Este resultado veio da página **simulada**. O teste no Meet real mudou parte dele e é o que vale: veja [2026-12-23-teste-meet-real.md](2026-12-23-teste-meet-real.md).

32 dos 57 casos passaram sem ressalvas. Os demais viraram 15 erros e 13 melhorias (algumas melhorias surgiram de observações fora dos casos).

- **Erro:** G-05, G-06, G-07, G-10, G-12, I-01, L-03, M-02, M-03, T-03, T-05, T-06, C-01, C-04, F-06 e F-07.
- **Melhoria:** I-05, L-06, M-04, T-09, T-11, T-12, T-13, C-05 e C-06.
- **Depende do Meet real:** G-05, G-06 e G-07. O defeito aparece na página simulada, mas falta confirmar se o Meet provoca a situação.

## Roteiro manual no Meet real (10 minutos, precisa do usuário)

1. Ligue o modo de diagnóstico e entre numa reunião com mais uma pessoa ou outro aparelho.
2. Fale por dois minutos seguidos, repetindo aberturas como "eu acho que". Confira se o começo continua salvo (G-04 a G-06).
3. Fique 30 segundos em silêncio e volte a falar. Confira se não há falas repetidas (G-07).
4. Recarregue a página no meio da conversa e veja em quanto tempo o ícone volta para `REC` (I-01).
5. Desligue as legendas pelo Meet, recarregue e confira se continuam desligadas (L-02).
6. Abra a janela flutuante e confira se as legendas somem e o vídeo cresce (F-05).
7. Baixe o arquivo de diagnóstico. Ele permite repetir a reunião nos testes automáticos (R8.3).
