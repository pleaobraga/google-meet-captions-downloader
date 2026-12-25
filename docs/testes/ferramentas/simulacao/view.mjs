import { createRequire } from 'node:module'
import path from 'node:path'
const { chromium } = createRequire(
  '/home/pleao/studies/google-meet-captions-downloader/package.json'
)('playwright')
const S = path.resolve(import.meta.dirname, '..'),
  b = await chromium.launch()
for (const [n, w, cs] of [
  ['w', 1280, 'light'],
  ['m', 400, 'dark'],
]) {
  const p = await b.newPage({
    viewport: { width: w, height: 800 },
    colorScheme: cs,
  })
  await p.goto('file://' + S + '/site/index.html')
  await p.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'))
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  console.log(
    n,
    await p.evaluate(() => [
      document.documentElement.scrollWidth,
      innerWidth,
      document.documentElement.scrollHeight,
      [...document.images].filter((i) => !i.naturalWidth).length,
    ])
  )
  await p.screenshot({ path: S + `/shots/rep-${n}.png` })
  if (n === 'w') {
    for (const id of ['graves', 'medios', 'melhorias', 'falta']) {
      await p.evaluate((i) => document.getElementById(i).scrollIntoView(), id)
      await p.waitForTimeout(150)
      await p.screenshot({ path: S + `/shots/rep-${id}.png` })
    }
  }
}
await b.close()
