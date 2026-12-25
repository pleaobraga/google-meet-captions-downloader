import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  shotPath,
} from './lib.mjs'
const d = await startDisplay(90)
const h = await launch({ display: d, name: 'smoke' })
try {
  console.log('id', h.id, await h.badge())
  const p = await h.join()
  console.log('captions on after', await captionsOn(p))
  await say(p, 1, 'Ana Souza', 'bom dia pessoal vamos comecar')
  console.log(
    'saved after',
    await until(async () => (await h.meetings()).length)
  )
  console.log(JSON.stringify(await h.meetings()), await h.badge())
  await p.bringToFront()
  await sleep(500)
  d.grab('smoke-meet')
  // popup de verdade
  await h.helper
    .evaluate(() => chrome.action.openPopup())
    .catch((e) => console.log('openPopup', e.message))
  await sleep(1500)
  d.grab('smoke-popup')
  const cdp = await h.ctx.newCDPSession(p)
  const t = await cdp.send('Target.getTargets')
  console.log(t.targetInfos.map((x) => x.type + ' ' + x.url))
  console.log('errors', h.errors)
} finally {
  await h.close()
  d.stop()
}
