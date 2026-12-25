import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  reporter,
} from './lib.mjs'
const d = await startDisplay(115),
  h = await launch({ display: d, name: 'fl02' }),
  r = reporter('final-l02')
try {
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana', 'fala')
  await sleep(1500)
  await p.click('#cc')
  await sleep(2000)
  await p.reload()
  await sleep(52000)
  r.ok(
    'L-02 sem atalho, 52 s depois',
    !(await p.evaluate(() => window.meet.captions)),
    {
      cliques: await p.evaluate(() => window.meet.clicks),
      live: (await h.get('live'))?.state,
    }
  )
} finally {
  r.save()
  await h.close()
  d.stop()
}
