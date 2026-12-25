import { startDisplay, launch, sleep, reporter, meeting } from './lib.mjs'
import { at } from './data.mjs'
const d = await startDisplay(113),
  h = await launch({ display: d, name: 'perf' }),
  r = reporter('perf')
const frase =
  'precisamos revisar o cronograma do projeto e confirmar o orçamento com o cliente antes da próxima semana '
try {
  for (const n of [800, 2000, 5000]) {
    await h.clear()
    await h.seed([
      meeting(
        'big-bigg-big',
        'Reunião ' + n,
        at(1, 9, 0),
        60,
        Array.from({ length: n }, (_, k) => [
          k % 2 ? 'Ana' : 'Bruno',
          frase + k,
        ])
      ),
    ])
    const m = await h.ctx.newPage()
    await m.setViewportSize({ width: 1200, height: 720 })
    const t = Date.now()
    await m.goto(h.base + 'meetings.html')
    await m
      .locator('main li')
      .nth(n - 1)
      .waitFor({ state: 'attached' })
    const open = Date.now() - t
    await sleep(1000)
    const lat = await m.evaluate(async () => {
      const i = document.querySelector('[aria-label="Buscar nesta reunião"]'),
        set = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value'
        ).set,
        out = []
      for (const v of ['o', 'or', 'orç', 'orça', 'orçam', 'orçame']) {
        const a = performance.now()
        set.call(i, v)
        i.dispatchEvent(new Event('input', { bubbles: true }))
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
        out.push(Math.round(performance.now() - a))
        await new Promise((r) => setTimeout(r, 100))
      }
      return out
    })
    r.ok(`T-12 ${n} falas`, null, { abrirMs: open, msPorTecla: lat })
    await m.close()
  }
} finally {
  r.save()
  await h.close()
  d.stop()
}
