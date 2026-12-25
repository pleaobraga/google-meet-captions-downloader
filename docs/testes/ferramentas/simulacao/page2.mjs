import fs from 'node:fs'
import {
  startDisplay,
  launch,
  sleep,
  reporter,
  shotPath,
  meeting,
  S,
} from './lib.mjs'
import { demo, at } from './data.mjs'
const d = await startDisplay(105),
  h = await launch({ display: d, name: 'page2' }),
  r = reporter('page2')
const axe = fs.readFileSync(
  '/home/pleao/studies/google-meet-captions-downloader/node_modules/.pnpm/axe-core@4.14.0/node_modules/axe-core/axe.min.js',
  'utf8'
)
const run = async (p, n) => {
  await p.evaluate(axe)
  const v = await p.evaluate(async () =>
    (
      await axe.run(document, {
        runOnly: ['wcag2a', 'wcag2aa', 'best-practice'],
      })
    ).violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      n: v.nodes.length,
      ex: v.nodes[0].html.slice(0, 110),
      msg: v.nodes[0].failureSummary?.split('\n')[1]?.trim().slice(0, 140),
    }))
  )
  r.ok(
    'T-13 axe ' + n,
    v.filter((x) => ['serious', 'critical'].includes(x.impact)).length === 0,
    v
  )
}
try {
  let m = await h.open('meetings.html')
  await m.setViewportSize({ width: 1100, height: 460 })
  await sleep(500)
  await m.screenshot({ path: shotPath('empty') })
  await h.seed(demo())
  await sleep(500)
  await run(m, 'reunioes')
  for (const w of [700, 480]) {
    await m.setViewportSize({ width: w, height: 620 })
    await sleep(300)
    await m.screenshot({ path: shotPath('t11-' + w) })
  }
  const o = await m.evaluate(() => ({
    main: Math.round(
      document.querySelector('main').getBoundingClientRect().width
    ),
    scroll: document.documentElement.scrollWidth,
    baixar: Math.round(
      [...document.querySelectorAll('main button')]
        .find((x) => x.textContent.includes('Baixar'))
        .getBoundingClientRect().right
    ),
  }))
  r.ok('T-11 480px botoes visiveis', o.baixar <= 480, o)
  await m.setViewportSize({ width: 1200, height: 720 })
  await m.getByLabel('Configurações').click()
  await sleep(400)
  await run(m, 'configuracoes')
  await m.keyboard.press('Escape')
  const pop = await h.open('popup.html')
  await sleep(400)
  await run(pop, 'menu')
  await pop.close()
  // teclado
  await m.reload()
  await sleep(500)
  const seq = []
  for (let i = 0; i < 9; i++) {
    await m.keyboard.press('Tab')
    seq.push(
      await m.evaluate(
        () =>
          document.activeElement.getAttribute('aria-label') ||
          document.activeElement.textContent.slice(0, 30)
      )
    )
  }
  r.ok('teclado ordem', null, seq)
  await m.close()
  // T-12 volume: 300 reunioes de 200 falas + uma de 5000
  const frase =
    'precisamos revisar o cronograma do projeto e confirmar o orçamento com o cliente antes da próxima semana '
  const list = []
  for (let i = 0; i < 300; i++)
    list.push(
      meeting(
        'abc-defg-hij',
        'Reunião número ' + i,
        at(i + 2, 10, 0),
        60,
        Array.from({ length: 200 }, (_, k) => [
          k % 2 ? 'Ana' : 'Bruno',
          frase + k,
        ])
      )
    )
  list.push(
    meeting(
      'big-bigg-big',
      'Reunião enorme',
      at(1, 9, 0),
      240,
      Array.from({ length: 5000 }, (_, k) => [
        k % 2 ? 'Ana' : 'Bruno',
        frase + k,
      ])
    )
  )
  await h.seed(list)
  m = await h.ctx.newPage()
  let t = Date.now()
  await m.goto(h.base + 'meetings.html')
  await m
    .locator('main li')
    .nth(4999)
    .waitFor({ state: 'attached', timeout: 30000 })
  r.ok('T-12 abrir com 5000 falas (ms)', null, Date.now() - t)
  const lat = await m.evaluate(async () => {
    const i = document.querySelector('[aria-label="Buscar nesta reunião"]')
    const set = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    ).set
    const out = []
    for (const v of ['o', 'or', 'orç', 'orça']) {
      const a = performance.now()
      set.call(i, v)
      i.dispatchEvent(new Event('input', { bubbles: true }))
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
      out.push(Math.round(performance.now() - a))
    }
    return out
  })
  r.ok('T-12 ms por tecla na busca interna (5000 falas)', null, lat)
  await m.reload()
  await sleep(1500)
  t = Date.now()
  await m.getByLabel('Buscar em todas as reuniões').fill('número 250')
  await m.waitForFunction(
    () => document.querySelectorAll('aside li').length === 1,
    null,
    { timeout: 30000 }
  )
  r.ok('T-12 busca geral em 301 reunioes (ms)', null, Date.now() - t)
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 4))
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
