import { startDisplay, launch, sleep, reporter, shotPath } from './lib.mjs'
const d = await startDisplay(103),
  h = await launch({ display: d, name: 'real', real: true }),
  r = reporter('real')
try {
  for (const [n, u] of [
    ['home', 'https://meet.google.com/'],
    ['code', 'https://meet.google.com/abc-defg-hij'],
  ]) {
    const p = await h.ctx.newPage()
    await p.goto(u, { timeout: 25000 }).catch((e) => console.log(e.message))
    await sleep(6000)
    await p.bringToFront()
    await sleep(300)
    d.grab('real-' + n)
    r.ok(
      'R-01 ' + n,
      (await h.meetings()).length === 0 &&
        (await p.locator('#meet-captions-floating-button').count()) === 0,
      { url: p.url(), title: await p.title(), badge: (await h.badge()).text }
    )
  }
  r.ok(
    'erros da extensao',
    !h.errors.some((e) => e.includes('meet-captions')),
    h.errors.filter((e) => e.includes('meet-captions'))
  )
} finally {
  r.save()
  await h.close()
  d.stop()
}
