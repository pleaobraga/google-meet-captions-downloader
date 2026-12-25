import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  openPopup,
} from './lib.mjs'
const d = await startDisplay(101),
  h = await launch({ display: d, name: 'toggle' }),
  r = reporter('toggle')
const byCode = async (c) => (await h.meetings()).filter((m) => m.code === c)
const popup = (f) => openPopup(h, f)
const dims = (p) => p.dims()
const fits = (x) => !!x && x.cortadoTopo === 0 && x.cortadoBase === 0
try {
  // M-01 / L-04 sem reuniao
  const blank = await h.ctx.newPage()
  await blank.goto('about:blank')
  let q = await popup(blank)
  d.grab('popup-idle')
  await q.click('switch')
  await sleep(1000)
  let x = await dims(q)
  d.grab('popup-confirm')
  r.ok('M-02 dialogo desligar sem reuniao cabe', fits(x), x)
  r.ok('clicar Desligar', (await q.click('Desligar')) === true)
  await sleep(2600)
  d.grab('popup-off')
  r.ok('L-04 OFF', (await h.badge()).text === 'OFF', await h.badge())
  // extensao desligada: nao faz nada
  const p = await h.join('aaa-aaaa-aaa')
  await sleep(1500)
  await p.evaluate(() => {
    window.meet.setCaptions(true)
    window.meet.say(1, 'Ana', 'nao deve gravar')
  })
  await sleep(1500)
  r.ok(
    'L-04 desligada nao grava nem mostra botao',
    (await h.meetings()).length === 0 &&
      (await p.locator('#meet-captions-floating-button').count()) === 0
  )
  // liga no meio
  await p.evaluate(() => window.meet.setCaptions(false))
  q = await popup(p)
  await q.click('switch')
  r.ok('R3.6 ligar no meio liga legendas', !!(await captionsOn(p)))
  await say(p, 1, 'Ana Souza', 'agora sim gravando')
  await sleep(1500)
  r.ok(
    'R3.6 grava',
    (await byCode('aaa-aaaa-aaa')).length === 1 &&
      (await h.badge()).text === 'REC'
  )
  // L-05 cancelar em cada etapa
  q = await popup(p)
  await q.click('switch')
  await sleep(1000)
  x = await dims(q)
  d.grab('popup-confirm-live')
  r.ok('M-02 dialogo etapa 1 gravando cabe', fits(x), x)
  await q.click('Desligar')
  await sleep(1000)
  x = await dims(q)
  d.grab('popup-keep-discard')
  r.ok('M-02 dialogo manter/descartar cabe', fits(x), x)
  r.ok('clicar Cancelar', (await q.click('Cancelar')) === true)
  await sleep(500)
  r.ok(
    'L-05 cancelar mantem',
    (await h.get('settings')).enabled === true &&
      (await h.badge()).text === 'REC'
  )
  // parar esta reuniao
  await q.click('Parar de gravar esta reunião')
  await sleep(1000)
  x = await dims(q)
  d.grab('popup-stop')
  r.ok('M-02 dialogo parar reuniao cabe', fits(x), x)
  r.ok('clicar Manter', (await q.click('Manter gravação')) === true)
  await sleep(1200)
  d.grab('popup-stopped')
  r.ok(
    'L-07 parada',
    (await h.get('live'))?.state === 'stopped' &&
      (await byCode('aaa-aaaa-aaa')).length === 1,
    { badge: await h.badge() }
  )
  await say(p, 2, 'Pedro', 'isto nao grava')
  await sleep(1300)
  await p.reload()
  await sleep(2500)
  r.ok(
    'L-07 sobrevive reload',
    (await h.get('live'))?.state === 'stopped',
    (await h.get('live'))?.state
  )
  q = await popup(p)
  await q.click('Retomar gravação')
  await sleep(1500)
  const on = await captionsOn(p)
  await say(p, 3, 'Ana Souza', 'voltou a gravar')
  await sleep(1500)
  const m = await byCode('aaa-aaaa-aaa')
  r.ok(
    'L-07 retomar',
    !!on &&
      m.length === 1 &&
      m[0].utterances.at(-1).text === 'voltou a gravar' &&
      !m[0].utterances.some((u) => u.text.includes('nao grava')),
    m.map((k) => k.utterances.map((u) => u.text))
  )
  // descartar fechando o menu na hora
  q = await popup(p)
  await q.click('switch')
  await sleep(300)
  await q.click('Desligar')
  await sleep(300)
  await q.ev(
    "[...document.querySelectorAll('button')].find((b) => b.textContent === 'Descartar').click(); window.close()"
  )
  await sleep(3500)
  r.ok(
    'L-06 descartar e fechar menu na hora',
    (await byCode('aaa-aaaa-aaa')).length === 0,
    {
      restaram: (await byCode('aaa-aaaa-aaa')).length,
      enabled: (await h.get('settings')).enabled,
    }
  )
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 4))
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
