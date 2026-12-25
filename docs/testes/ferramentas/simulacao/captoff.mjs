import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const d = await startDisplay(102),
  h = await launch({ display: d, name: 'captoff' }),
  r = reporter('captoff')
const popup = async (front) => {
  await front.bringToFront()
  await sleep(200)
  const w = h.ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null)
  await h.helper.evaluate(() => chrome.action.openPopup())
  const p = await w
  await sleep(900)
  return p
}
const gone = () => h.helper.evaluate(() => chrome.storage.local.remove('live')) // isola do problema do recarregar
try {
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana', 'antes de desligar')
  await sleep(1300)
  await p.click('#cc')
  await sleep(4000)
  r.ok(
    'L-01 nao religa',
    !(await p.evaluate(() => window.meet.captions)) &&
      (await h.get('live')).state === 'captions-off',
    { badge: await h.badge() }
  )
  await popup(p)
  d.grab('popup-captions-off')
  await p.reload()
  await gone()
  await sleep(4500)
  r.ok(
    'L-02 recarregar mantem desligadas',
    !(await p.evaluate(() => window.meet.captions))
  )
  await p.click('#cc')
  await say(p, 2, 'Ana', 'religuei')
  await sleep(1500)
  r.ok(
    'L-01 religar continua',
    (await h.meetings())[0].utterances.at(-1).text === 'religuei' &&
      (await h.meetings()).length === 1
  )
  await p.click('.leave')
  await sleep(700)
  await p.close()
  const q = await h.join('bbb-bbbb-bbb')
  r.ok('L-01 outra reuniao liga', !!(await captionsOn(q)))
  await sleep(1300)
  await q.click('#cc')
  await sleep(2500)
  r.ok(
    'L-03 (antes da 1a fala) nao religa',
    !(await q.evaluate(() => window.meet.captions))
  )
  await q.reload()
  await gone()
  await sleep(4500)
  r.ok(
    'L-03 antes da 1a fala + recarregar mantem desligadas',
    !(await q.evaluate(() => window.meet.captions)),
    { cliquesDaExtensao: await q.evaluate(() => window.meet.clicks) }
  )
  await q.click('.leave')
  await sleep(800)
  await q.close()
  // sair e voltar na mesma pagina antes da 1a fala
  // G-11 leitura falha
  const g = await h.join('ccc-cccc-ccc')
  await captionsOn(g)
  await say(g, 1, 'Ana', 'fala normal')
  await sleep(1200)
  await g.evaluate(() => window.meet.breakDom('texto que mudou de estrutura'))
  const t = await until(async () => (await h.badge()).text === '!', 30000, 300)
  r.ok('G-11 icone !', t !== null, t)
  await popup(g)
  d.grab('popup-unavailable')
  const mt = await h.open('meetings.html')
  await sleep(1000)
  r.ok(
    'G-11 tela de reunioes',
    (await mt.getByText('Não foi possível ler as legendas').count()) > 0
  )
  await mt.setViewportSize({ width: 1100, height: 380 }).catch(() => {})
  await mt.screenshot({
    path: (await import('./lib.mjs')).shotPath('meetings-unavailable'),
  })
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 4))
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
