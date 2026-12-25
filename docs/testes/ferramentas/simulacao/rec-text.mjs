import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const d = await startDisplay(91),
  h = await launch({ display: d, name: 'rectext' }),
  r = reporter('rec-text')
const txt = async (code) => {
  await sleep(1400)
  return (await h.meetings())
    .filter((m) => m.code === code)
    .flatMap((m) => m.utterances.map((u) => `${u.speaker}: ${u.text}`))
}
try {
  let p = await h.join('aaa-aaaa-aaa')
  r.ok('G-01 pt autostart ms', !!(await captionsOn(p)))
  for (const t of [
    'a gente pode',
    'a gente pode fazer isso amanha',
    'agente pode fazer isso amanhã cedo',
    'A gente pode fazer isso amanhã cedo.',
  ]) {
    await say(p, 1, 'Ana', t)
    await sleep(250)
  }
  let u = await txt('aaa-aaaa-aaa')
  r.ok(
    'G-03 correcao',
    u.length === 1 && u[0] === 'Ana: A gente pode fazer isso amanhã cedo.',
    u
  )
  await p.close()

  p = await h.join('bbb-bbbb-bbb', '?lang=en')
  r.ok('G-02 en autostart', !!(await captionsOn(p)))
  await say(p, 1, 'You', 'hello everyone')
  u = await txt('bbb-bbbb-bbb')
  r.ok('G-02 en grava', u[0] === 'You: hello everyone', u)
  await p.close()

  p = await h.join('ccc-cccc-ccc')
  await captionsOn(p)
  await say(
    p,
    1,
    'Pedro',
    'bom dia pessoal hoje vamos falar sobre o deploy da sexta'
  )
  await sleep(400)
  await say(
    p,
    1,
    'Pedro',
    'falar sobre o deploy da sexta-feira e também sobre testes'
  )
  u = await txt('ccc-cccc-ccc')
  r.ok(
    'G-04 corte simples',
    u.length === 1 && u[0].includes('bom dia pessoal hoje vamos'),
    u
  )
  await p.close()

  p = await h.join('ddd-dddd-ddd')
  await captionsOn(p)
  await say(
    p,
    1,
    'Pedro',
    'eu acho que a gente precisa revisar o contrato antes de assinar porque a multa é alta eu acho que o prazo está curto'
  )
  await sleep(400)
  await say(
    p,
    1,
    'Pedro',
    'eu acho que o prazo está curto e vale pedir mais uma semana'
  )
  u = await txt('ddd-dddd-ddd')
  r.ok(
    'G-05 corte com abertura repetida',
    u.join(' ').includes('revisar o contrato'),
    u
  )
  await p.bringToFront()
  await sleep(300)
  d.grab('g05-meet')
  await p.close()

  p = await h.join('eee-eeee-eee')
  await captionsOn(p)
  await say(
    p,
    1,
    'Pedro',
    'bom dia pessoal hoje vamos falar sobre o deploy da sexta feira'
  )
  await sleep(400)
  await say(
    p,
    1,
    'Pedro',
    'Falar sobre os deploys da sexta-feira e também sobre testes'
  )
  u = await txt('eee-eeee-eee')
  r.ok('G-06 corte + correcao', u.join(' ').includes('bom dia pessoal'), u)
  await p.close()

  p = await h.join('fff-ffff-fff')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'o orçamento foi aprovado ontem à tarde')
  await say(p, 2, 'Pedro', 'ótimo então podemos começar na segunda')
  await sleep(500)
  await p.evaluate(() => window.meet.recreate())
  await sleep(400)
  await say(p, 2, 'Pedro', 'ótimo então podemos começar na segunda-feira cedo')
  u = await txt('fff-ffff-fff')
  r.ok('G-07 regiao recriada', u.length === 2, u)
  await p.close()

  p = await h.join('ggg-gggg-ggg')
  await captionsOn(p)
  await p.evaluate(async () => {
    for (let i = 1; i <= 200; i++) {
      window.meet.say(i, i % 2 ? 'Ana' : 'Pedro', `fala número ${i} parte um`)
      await new Promise((r) => setTimeout(r, 60))
      window.meet.say(i, i % 2 ? 'Ana' : 'Pedro', `fala número ${i} completa`)
      if (i > 3) window.meet.drop(i - 3)
      await new Promise((r) => setTimeout(r, 90))
    }
  })
  u = await txt('ggg-gggg-ggg')
  const okOrder = u.every((x, i) => x.endsWith(`fala número ${i + 1} completa`))
  r.ok('G-08 200 falas', u.length === 200 && okOrder, { n: u.length, okOrder })
  await p.close()

  // sem falas / fora da chamada
  p = await h.join('hhh-hhhh-hhh')
  await captionsOn(p)
  await sleep(1500)
  await p.evaluate(() => window.meet.lobby('Você saiu'))
  await sleep(1500)
  const p2 = await h.join('iii-iiii-iii', '?lobby=1')
  await sleep(1500)
  r.ok(
    'I-03 sem registro',
    !(await h.meetings()).some((m) =>
      ['hhh-hhhh-hhh', 'iii-iiii-iii'].includes(m.code)
    )
  )
  r.ok('erros', h.errors.length === 0, h.errors)
} finally {
  r.save()
  await h.close()
  d.stop()
}
