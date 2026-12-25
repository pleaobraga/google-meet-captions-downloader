import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  shotPath,
  openPopup,
} from './lib.mjs'
const d = await startDisplay(108, 1500, 860),
  h = await launch({ display: d, name: 'floating', winFlag: false }),
  r = reporter('floating')
try {
  const p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  const falas = [
    ['Ana Souza', 'Bom dia! Ontem terminei a tela de cadastro.'],
    ['Você', 'Eu revisei o contrato e subi a correção do login.'],
    ['Bruno Lima', 'Hoje faço o deploy da API às quinze horas.'],
  ]
  await sleep(1200)
  r.ok(
    'F-01 botao unico ao lado do CC',
    (await p.locator('#meet-captions-floating-button').count()) === 1 &&
      (await p.evaluate(
        () =>
          document.getElementById('cc').nextElementSibling?.id ===
          'meet-captions-floating-button'
      ))
  )
  // F-07 aguardando
  const cdp = await h.ctx.newCDPSession(p)
  const pip = () => {
    return h.ctx.pages().find((x) => x !== p && x.url() === 'about:blank')
  }
  await p.bringToFront()
  await p.click('#meet-captions-floating-button')
  await sleep(1500)
  d.grab('f-open-empty')
  const inPip = (fn, a) =>
    p.evaluate(
      `(${fn})(window.documentPictureInPicture.window, ${JSON.stringify(a ?? null)})`
    )
  const txt = () => inPip((w) => w && w.document.body.innerText)
  r.ok(
    'F-07 aguardando',
    (await txt())?.includes('Aguardando legendas'),
    await txt()
  )
  for (let i = 0; i < 3; i++) await say(p, i, ...falas[i])
  await sleep(500)
  const t = await txt()
  r.ok(
    'F-02 conversa',
    falas.every((f) => t.includes(f[1])),
    t
  )
  r.ok(
    'F-05 legendas somem e video cresce',
    await p.evaluate(() => {
      const c = document.getElementById('captionsBox')
      const v = document.querySelector('video').getBoundingClientRect()
      return c.offsetHeight === 0 && v.height > 305
    }),
    await p.evaluate(() =>
      Math.round(document.querySelector('video').getBoundingClientRect().height)
    )
  )
  await p.evaluate(() => {
    window.meet.drop(0)
    window.meet.drop(1)
  })
  await sleep(400)
  const cls = await inPip((w) =>
    [...w.document.querySelectorAll('li p span')].map((s) =>
      s.className.includes('muted')
    )
  )
  r.ok(
    'F-04 so a fala aberta em tom claro',
    JSON.stringify(cls) === '[false,false,true]',
    cls
  )
  d.grab('f-open')
  await p.evaluate(async () => {
    for (let i = 10; i < 40; i++) {
      window.meet.say(
        i,
        i % 2 ? 'Ana Souza' : 'Bruno Lima',
        'Comentário número ' +
          i +
          ' sobre o andamento do projeto e os próximos passos.'
      )
      window.meet.drop(i - 2)
      await new Promise((r) => setTimeout(r, 110))
    }
  })
  await sleep(500)
  const pos = () =>
    inPip((w) => {
      const e = w.document.querySelector('.overflow-y-auto')
      return Math.round(e.scrollHeight - e.scrollTop - e.clientHeight)
    })
  r.ok('F-03 acompanha', (await pos()) <= 40, await pos())
  await inPip((w) => {
    w.document.querySelector('.overflow-y-auto').scrollTop = 100
  })
  await sleep(400)
  const before = await inPip(
    (w) => w.document.querySelector('.overflow-y-auto').scrollTop
  )
  await say(p, 50, 'Ana Souza', 'nova fala enquanto releio')
  await sleep(500)
  const after = await inPip(
    (w) => w.document.querySelector('.overflow-y-auto').scrollTop
  )
  r.ok(
    'F-03 para de acompanhar e mostra botao',
    before === after && (await txt()).includes('Voltar ao vivo')
  )
  d.grab('f-reread')
  await inPip((w) =>
    [...w.document.querySelectorAll('button')]
      .find((b) => b.textContent.includes('Voltar'))
      .click()
  )
  await sleep(400)
  r.ok('F-03 voltar ao vivo', (await pos()) <= 40)
  for (let i = 0; i < 4; i++) {
    await inPip((w) =>
      w.document.querySelector('[aria-label="Aumentar letra"]').click()
    )
    await sleep(200)
  }
  r.ok(
    'F-06b aumentar a letra continua acompanhando',
    (await pos()) <= 40 && !(await txt()).includes('Voltar ao vivo'),
    { distanciaDoFim: await pos() }
  )
  r.ok(
    'F-06 letra',
    (await h.get('settings'))?.floatingFontSize === 24,
    (await h.get('settings'))?.floatingFontSize
  )
  d.grab('f-big-font')
  await inPip((w) =>
    [...w.document.querySelectorAll('button')]
      .find((b) => b.textContent.includes('Voltar'))
      ?.click()
  )
  await sleep(400)
  r.ok('antes de desligar legendas: no fim', (await pos()) <= 40, await pos())
  await p.click('#cc')
  await sleep(1500)
  r.ok(
    'F-07b barra de estado nao tira do ao vivo',
    !(await txt()).includes('Voltar ao vivo'),
    { distanciaDoFim: await pos() }
  )
  r.ok(
    'tamanho da janela',
    null,
    await inPip((w) => [w.innerWidth, w.innerHeight])
  )
  r.ok(
    'F-07 legendas desligadas',
    (await txt())?.includes('Legendas desligadas'),
    (await txt())?.slice(-40)
  )
  d.grab('f-captions-off')
  await p.click('#cc')
  await say(p, 60, 'Ana Souza', 'de volta')
  await sleep(800)
  await p.evaluate(() => window.meet.breakDom('mudou'))
  await until(
    async () => (await txt())?.includes('Não foi possível'),
    26000,
    300
  )
  r.ok(
    'F-07 erro',
    (await txt())?.includes('Não foi possível'),
    (await txt())?.slice(-40)
  )
  d.grab('f-error')
  await p.evaluate(() => {
    document.getElementById('slot').innerHTML = ''
  })
  await say(p, 61, 'Ana Souza', 'normalizou')
  await sleep(600)
  // parar gravacao com a janela aberta
  await h.helper.evaluate(async () => {
    const t = Date.now()
    await chrome.storage.local.set({
      recordingStops: [{ code: 'aaa-aaaa-aaa', at: t }],
    })
  })
  await sleep(1500)
  const w = await p.evaluate(() => !!window.documentPictureInPicture.window)
  r.ok(
    'F-07 gravacao parada: janela mostra a mensagem',
    w && (await txt()).includes('parada'),
    {
      janelaAberta: w,
      botaoNoMeet: await p.locator('#meet-captions-floating-button').count(),
    }
  )
  await p.bringToFront()
  d.grab('f-stopped')
  r.ok(
    'F-05 volta ao normal ao fechar',
    await p.evaluate(
      () =>
        !document.querySelector('[data-meet-captions-hidden]') &&
        !document.querySelector('[data-meet-captions-zoom]')
    )
  )
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 4))
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
