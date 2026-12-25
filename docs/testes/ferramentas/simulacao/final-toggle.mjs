import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  reporter,
  openPopup,
} from './lib.mjs'
import { demo } from './data.mjs'
const d = await startDisplay(114),
  h = await launch({ display: d, name: 'ft' }),
  r = reporter('final-toggle')
const n = async () =>
  (await h.meetings()).filter((m) => m.code === 'aaa-aaaa-aaa')
try {
  await h.seed(demo())
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'uma fala para guardar')
  await sleep(1500)
  let q = await openPopup(h, p)
  await q.click('switch')
  await sleep(300)
  await q.click('Desligar')
  await sleep(300)
  await q.click('Manter gravação')
  await sleep(1500)
  await say(p, 2, 'Pedro', 'nao deve gravar')
  await sleep(1500)
  r.ok(
    'L-05 desligar e manter',
    (await n()).length === 1 &&
      (await n())[0].utterances.length === 1 &&
      (await h.badge()).text === 'OFF',
    {
      falas: (await n())[0]?.utterances.map((u) => [u.text, u.final]),
      badge: (await h.badge()).text,
    }
  )
  await q.close()
  q = await openPopup(h, p)
  await q.click('switch')
  await sleep(1500)
  await say(p, 3, 'Ana Souza', 'ligou de novo')
  await sleep(1500)
  r.ok(
    'L-05 religar continua a mesma',
    (await n()).length === 1 && (await n())[0].sessions.length === 2
  )
  await q.click('switch')
  await sleep(300)
  await q.click('Desligar')
  await sleep(300)
  await q.click('Descartar')
  await sleep(2500)
  r.ok(
    'L-05 desligar e descartar so esta',
    (await n()).length === 0 && (await h.meetings()).length === 6,
    { restantes: (await h.meetings()).length }
  )
  await q.close()
  await h.set({ settings: { enabled: true } })
  await sleep(500)
  const b = await h.ctx.newPage()
  await p.close()
  await sleep(400)
  q = await openPopup(h, b)
  await h.helper.evaluate(() => chrome.storage.local.remove('live'))
  await sleep(600)
  await q.click('switch')
  await sleep(2500)
  d.grab('popup-confirm')
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
