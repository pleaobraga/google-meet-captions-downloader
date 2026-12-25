import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  reporter,
} from './lib.mjs'
const d = await startDisplay(109),
  h = await launch({ display: d, name: 'orphan' }),
  r = reporter('orphan')
try {
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'fala antes da atualização')
  await sleep(1500)
  const x = await h.ctx.newPage()
  await x.goto('chrome://extensions')
  await sleep(500)
  await x.evaluate(() =>
    chrome.developerPrivate.updateProfileConfiguration({
      inDeveloperMode: true,
    })
  )
  await sleep(300)
  await x.evaluate(
    (id) => chrome.developerPrivate.reload(id, { failQuietly: true }),
    h.id
  )
  await sleep(2500)
  await say(p, 2, 'Pedro', 'fala depois da atualização da extensão')
  await sleep(2500)
  const q = await h.ctx.newPage()
  await q.goto(h.base + 'popup.html')
  await sleep(500)
  const all = await q.evaluate(() => chrome.storage.local.get(null))
  const badge = await q.evaluate(() => chrome.action.getBadgeText({}))
  r.ok(
    'G-12 atualizar a extensao com reuniao aberta: segue gravando',
    JSON.stringify(all).includes('depois da atualização'),
    {
      badge,
      menu: (await q.evaluate(() => document.body.innerText)).replace(
        /\n+/g,
        ' | '
      ),
      erros: h.errors.length,
      ex: h.errors[0],
    }
  )
  await p.bringToFront()
  await q.evaluate(() => chrome.action.openPopup()).catch(() => {})
  await sleep(1300)
  d.grab('g12-orphan')
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
