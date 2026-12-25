import { beforeEach, describe, expect, test } from 'vitest'
import { CaptionTracker } from './caption-tracker'
import { findLostTail } from './lost-tail'

describe('findLostTail', () => {
  test('frase inteira que some é um trecho perdido', () => {
    const lost = findLostTail(
      'Good evening. I am the third participant',
      'Good evening.'
    )
    expect(lost?.words.map((w) => w.raw).join(' ')).toBe(
      'I am the third participant'
    )
    expect(lost?.after).toBe(2)
  })

  test.each([
    ['texto que só cresce', 'bom dia', 'bom dia pessoal'],
    [
      'fim corrigido para algo mais curto',
      'a gente vai se ver na reunião de a manhã cedo',
      'a gente vai se ver na reunião de amanhã',
    ],
    [
      'poucas palavras a menos',
      'vamos fechar isso na sexta feira então',
      'vamos fechar isso na sexta',
    ],
    [
      'número por extenso que vira algarismo',
      'o total ficou em trezentos e vinte e cinco reais',
      'o total ficou em R$ 325',
    ],
  ])('%s não é trecho perdido', (_, before, after) => {
    expect(findLostTail(before, after)).toBeNull()
  })
})

describe('falas interrompidas', () => {
  let tracker: CaptionTracker
  const key = {}
  let t = 0

  const show = (text: string) =>
    tracker.sync([{ key, speaker: 'Ana', text }], ++t)
  const saved = () => tracker.utterances.map((u) => u.text)

  beforeEach(() => {
    let n = 0
    t = 0
    tracker = new CaptionTracker(() => `u${++n}`)
  })

  // Sequência real, vista no Meet em 23/12/2026 com três pessoas falando.
  test('guarda as duas frases que o Meet apagou do bloco', () => {
    const start =
      'This is the second participant I read the contract yesterday, and I agree with the plan.'
    show(start)
    show(`${start} The customer wants the delivery in Feb`)
    show(
      `${start} The customer wants the delivery in February. We should talk about the price tomorrow morning`
    )
    show(`${start} The second participant is speaking `)
    show(
      `${start} The second participant is speaking again. The new prototype looks beautiful, and the team is very happy with it`
    )
    show(`${start} The second participant is speaking again.`)
    expect(saved()).toEqual([
      `${start} The customer wants the delivery in February. We should talk about the price tomorrow morning The second participant is speaking again. The new prototype looks beautiful, and the team is very happy with it`,
    ])
  })

  test('a frase apagada fica no lugar quando a fala continua', () => {
    show('Good evening. I am the third participant My')
    show('Good evening.')
    show('Good evening. Topic')
    show('Good evening. Topic today is the budget for the next year.')
    expect(saved()).toEqual([
      'Good evening. I am the third participant My Topic today is the budget for the next year.',
    ])
  })

  test('o Meet some com a frase e mostra de novo: não duplica', () => {
    const sentence =
      'the marketing campaign can start in the second week of January'
    const words = sentence.split(' ')
    show(`Good morning. ${sentence}`)
    show('Good morning.')
    for (let i = 1; i <= words.length; i++) {
      show(`Good morning. ${words.slice(0, i).join(' ')}`)
      if (i >= 4) expect(saved()).toEqual([`Good morning. ${sentence}`])
    }
    show(`Good morning. ${sentence}, I think.`)
    expect(saved()).toEqual([`Good morning. ${sentence}, I think.`])
  })

  test('correção no começo não tira a frase recuperada do lugar', () => {
    show(
      'every body agrees with the plan. I will call the supplier this afternoon'
    )
    show('every body agrees with the plan.')
    show('Everybody agrees with the plan.')
    show('Everybody agrees with the plan. Next topic please.')
    expect(saved()).toEqual([
      'Everybody agrees with the plan. I will call the supplier this afternoon Next topic please.',
    ])
  })

  test('dois trechos perdidos ficam na ordem em que foram ditos', () => {
    show('Um. o cliente quer receber tudo ainda em fevereiro')
    show('Um.')
    show('Um. Dois.')
    show('Um. Dois. precisamos conversar sobre preço amanhã cedo')
    show('Um. Dois.')
    show('Um. Dois. Três.')
    expect(saved()).toEqual([
      'Um. o cliente quer receber tudo ainda em fevereiro Dois. precisamos conversar sobre preço amanhã cedo Três.',
    ])
  })

  test('depois de recuperar, o mesmo texto não conta como mudança', () => {
    show('Good evening. I am the third participant')
    show('Good evening.')
    expect(show('Good evening.')).toBe(false)
  })
})
