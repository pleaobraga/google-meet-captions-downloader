import { meeting } from './lib.mjs'
const at = (daysAgo, h, m) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}
export const demo = () => {
  const daily = meeting('abc-defg-hij', 'Daily do time', at(1, 10, 2), 18, [
    ['Ana Souza', 'Bom dia! Ontem terminei a tela de cadastro.'],
    ['Você', 'Eu revisei o contrato e subi a correção do login.'],
    ['Bruno Lima', 'Hoje faço o deploy da API às quinze horas.'],
    ['Ana Souza', 'A reunião com o cliente ficou para quinta-feira.'],
    ['Você', 'Combinado, eu preparo a apresentação.'],
  ])
  daily.sessions = [
    { startedAt: at(1, 10, 2), endedAt: at(1, 10, 20) },
    { startedAt: at(1, 14, 5), endedAt: at(1, 14, 30) },
  ]
  daily.utterances.push({
    id: 'z1',
    speaker: 'Bruno Lima',
    startedAt: at(1, 14, 6),
    text: 'Voltei. O deploy da API terminou sem erro.',
    final: true,
  })
  return [
    daily,
    meeting('klm-nopq-rst', 'Planejamento do trimestre', at(3, 14, 0), 75, [
      ['Carla Dias', 'Vamos definir as três metas do trimestre.'],
      ['Você', 'A primeira é reduzir o tempo de deploy.'],
      ['Carla Dias', 'O orçamento aprovado é de quarenta mil reais.'],
    ]),
    meeting(
      'uvw-xyza-bcd',
      'Alinhamento quinzenal entre Produto, Engenharia, Design e Atendimento sobre o novo fluxo de onboarding dos clientes',
      at(6, 9, 30),
      52,
      [['Diego', 'O novo onboarding diminuiu as dúvidas no atendimento.']]
    ),
    meeting('efg-hijk-lmn', '', at(12, 16, 0), 31, [
      ['Você', 'Teste de áudio, alguém me ouve?'],
    ]),
    meeting('opq-rstu-vwx', '1:1 Ana e Pedro', at(45, 11, 0), 28, [
      ['Ana Souza', 'Quero falar sobre a minha promoção.'],
    ]),
    meeting(
      '',
      'Reunião antiga',
      at(120, 15, 0),
      0,
      [['', 'texto importado do formato antigo sem horário por fala']],
      { legacy: true }
    ),
  ]
}
export { at }
