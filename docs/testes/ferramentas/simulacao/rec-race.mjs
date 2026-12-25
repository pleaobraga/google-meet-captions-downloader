import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  reporter,
} from './lib.mjs'
const n = +process.argv[2]
const d = await startDisplay(n),
  h = await launch({ display: d, name: 'race' + n }),
  r = reporter('rec-race' + n)
try {
  const a = await h.join('aaa-aaaa-aaa')
  await captionsOn(a)
  await say(a, 1, 'Ana', 'fala da primeira aba')
  await sleep(1300)
  const b = await h.join('aaa-aaaa-aaa')
  const c = await h.join('aaa-aaaa-aaa')
  await sleep(1500)
  await a.click('.leave')
  await sleep(1500)
  const ext = (p) =>
    p.evaluate(() => !!document.getElementById('meet-captions-floating-button'))
  r.ok('so uma assume', !((await ext(b)) && (await ext(c))), {
    b: await ext(b),
    c: await ext(c),
  })
  await c.evaluate(() => window.meet.setCaptions(false))
  await b.evaluate(() => window.meet.setCaptions(true))
  const serie = []
  const t0 = Date.now()
  for (let i = 0; i < 10; i++) {
    await b.evaluate(
      (i) => window.meet.say(10 + i, 'Bia', 'fala ' + i + ' depois da troca'),
      i
    )
    await sleep(500)
  }
  let last = -1
  while (Date.now() - t0 < 38000) {
    const m = (await h.meetings()).find((m) => m.code === 'aaa-aaaa-aaa')
    const k = m.utterances.length
    if (k !== last) {
      last = k
      serie.push([Math.round((Date.now() - t0) / 100) / 10, k])
    }
    await sleep(100)
  }
  r.ok(
    'texto salvo nunca diminui',
    serie.every((s, i) => !i || s[1] >= serie[i - 1][1]),
    serie
  )
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 3))
} finally {
  r.save()
  await h.close()
  d.stop()
}
