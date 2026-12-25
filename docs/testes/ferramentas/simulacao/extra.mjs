import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  shotPath,
  openPopup,
} from './lib.mjs'
import { demo } from './data.mjs'
const d = await startDisplay(112),
  h = await launch({ display: d, name: 'extra' }),
  r = reporter('extra')
try {
  await h.seed(demo())
  const m = await h.open('meetings.html')
  await m.setViewportSize({ width: 1200, height: 720 })
  await sleep(600)
  r.ok(
    'tamanho da letra (px)',
    null,
    await m.evaluate(() => {
      const f = (s) => getComputedStyle(document.querySelector(s)).fontSize
      return {
        body: f('body'),
        html: f('html'),
        fala: f('main li p'),
        marcador: f('main li[role=separator]'),
        tituloLista: f('aside li button .truncate'),
        dataLista: f('aside li .text-xs'),
        participantes: f('main article header p'),
      }
    })
  )
  // importar com limpeza ligada
  await h.set({ settings: { autoDeleteDays: 30 } })
  await h.helper.evaluate(() =>
    chrome.alarms.create('retention', { when: Date.now() + 500 })
  )
  await until(async () => (await h.meetings()).length === 4, 45000, 500)
  r.ok(
    'limpeza diaria apaga o que passou do prazo (inclui o importado)',
    null,
    (await h.meetings()).length
  )
  // tempo do descarte
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana', 'uma fala')
  await sleep(1500)
  const q = await openPopup(h, p)
  await q.click('Parar de gravar esta reunião')
  r.ok(
    'texto do dialogo',
    null,
    (await q.text()).match(/já tem.*gravadas/)?.[0]
  )
  const t0 = Date.now()
  q.click('Descartar')
  const t = await until(
    async () => !(await h.meetings()).some((x) => x.code === 'aaa-aaaa-aaa'),
    5000,
    20
  )
  r.ok('tempo do descarte (ms)', null, t)
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
