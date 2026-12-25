import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  reporter,
  shotPath,
} from './lib.mjs'
const d = await startDisplay(116),
  h = await launch({ display: d, name: 'fimg' })
try {
  const show = async (n) => {
    const m = await h.open('meetings.html')
    await m.setViewportSize({ width: 1000, height: 330 })
    await sleep(700)
    await m.screenshot({ path: shotPath(n) })
    await m.close()
  }
  let p = await h.join('ddd-dddd-ddd', '?title=Contrato')
  await p.setViewportSize({ width: 1000, height: 520 })
  await captionsOn(p)
  const cap = async (n) =>
    p.screenshot({
      path: shotPath(n),
      clip: { x: 0, y: 270, width: 1000, height: 175 },
    })
  await say(
    p,
    1,
    'Pedro',
    'Eu acho que a gente precisa revisar o contrato antes de assinar porque a multa é alta. Eu acho que o prazo está curto'
  )
  await sleep(900)
  await cap('cut-1')
  await say(
    p,
    1,
    'Pedro',
    'Eu acho que o prazo está curto e vale pedir mais uma semana.'
  )
  await sleep(1500)
  await cap('cut-2')
  await show('cut-3')
  await p.click('.leave')
  await sleep(800)
  await p.close()
  await h.clear()
  p = await h.join('fff-ffff-fff', '?title=Orçamento')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'O orçamento foi aprovado ontem à tarde.')
  await say(p, 2, 'Pedro', 'Ótimo, então podemos começar na segunda.')
  await sleep(700)
  await p.evaluate(() => window.meet.recreate())
  await sleep(1500)
  await show('dup')
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  await h.close()
  d.stop()
}
