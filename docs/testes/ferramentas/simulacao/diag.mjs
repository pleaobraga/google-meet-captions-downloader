import fs from 'node:fs'
import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  shotPath,
} from './lib.mjs'
const d = await startDisplay(107),
  h = await launch({ display: d, name: 'diag' }),
  r = reporter('diag')
try {
  await h.set({ settings: { diagnostics: true } })
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  for (let i = 0; i < 5; i++) {
    await say(p, i, 'Ana', 'fala ' + i)
    await sleep(250)
  }
  await sleep(1300)
  await p.click('.leave')
  await sleep(900)
  const p2 = await h.join('bbb-bbbb-bbb')
  await captionsOn(p2)
  await sleep(1500)
  await p2.click('.leave')
  await sleep(900)
  const m = await h.open('meetings.html')
  await m.setViewportSize({ width: 1100, height: 760 })
  await sleep(500)
  await m.getByLabel('Configurações').click()
  await sleep(600)
  const n = await m.getByLabel('Apagar diagnóstico').count()
  r.ok('C-05 lista (com e sem falas)', n === 2, n)
  await m.screenshot({ path: shotPath('c05-diag') })
  const w = m.waitForEvent('download')
  await m.getByRole('button', { name: 'Baixar' }).last().click()
  const x = await w
  const log = JSON.parse(fs.readFileSync(await x.path()))
  r.ok('C-05 baixar', log.events.length > 0, {
    nome: x.suggestedFilename(),
    eventos: log.events.length,
  })
  await m.getByLabel('Apagar diagnóstico').first().click()
  const t0 = Date.now()
  await sleep(700)
  r.ok(
    'C-05 item some logo apos apagar',
    (await m.getByLabel('Apagar diagnóstico').count()) === n - 1,
    {
      aindaNaLista: await m.getByLabel('Apagar diagnóstico').count(),
      noStorage: Object.keys(await h.all()).filter((k) =>
        k.startsWith('diagnostics')
      ).length,
    }
  )
  await until(
    async () => (await m.getByLabel('Apagar diagnóstico').count()) === n - 1,
    15000,
    100
  )
  r.ok('C-05 tempo ate sumir (ms)', null, Date.now() - t0)
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
