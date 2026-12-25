import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const mode = process.argv[2],
  n = +process.argv[3]
const d = await startDisplay(n),
  h = await launch({ display: d, name: 'conf' + mode }),
  r = reporter('conf-' + mode)
const falas = async () =>
  (await h.meetings()).flatMap((m) => m.utterances.map((u) => u.text))
try {
  const p = await h.join('abc-defg-hij')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'Bom dia, vamos começar pela pauta de ontem.')
  await sleep(1500)
  if (mode === 'f5') {
    await p.bringToFront()
    await p.keyboard.press('F5').catch(() => {})
    await p.evaluate(() => location.reload()).catch(() => {})
    await p.waitForLoadState()
    const t0 = Date.now()
    await sleep(3000)
    const auto = await p.evaluate(() => window.meet.captions)
    await p.evaluate(() => {
      if (!window.meet.captions) window.meet.setCaptions(true)
      window.meet.say(
        1,
        'Ana Souza',
        'O cliente confirmou o orçamento de quarenta mil.'
      )
    })
    await sleep(1500)
    await p.bringToFront()
    d.grab('reload-gap-meet')
    await h.helper.evaluate(() => chrome.action.openPopup()).catch(() => {})
    await sleep(1200)
    d.grab('reload-gap-popup')
    await p.bringToFront()
    await p.mouse.click(300, 60)
    await sleep(9000)
    await p.evaluate(() => {
      window.meet.drop(1)
      window.meet.say(2, 'Pedro', 'Então assinamos na sexta-feira.')
    })
    await sleep(6000)
    await p.evaluate(() => window.meet.drop(2))
    const back = await until(
      async () => (await h.meetings()).some((m) => m.sessions.length > 1),
      50000,
      250
    )
    const gap = Date.now() - t0
    await captionsOn(p)
    await say(p, 3, 'Ana Souza', 'Combinado, próximo assunto.')
    await sleep(1500)
    r.ok('I-01 legendas religadas 3s apos F5', auto)
    r.ok('I-01 gap ms', back !== null && gap < 5000, gap)
    r.ok(
      'I-01 falas do intervalo salvas',
      (await falas()).some((t) => t.includes('quarenta mil')),
      await falas()
    )
    const mt = await h.open('meetings.html')
    await sleep(1000)
    await mt.bringToFront()
    await mt.setViewportSize({ width: 1180, height: 420 }).catch(() => {})
    await mt.screenshot({
      path: (await import('./lib.mjs')).shotPath('reload-gap-result'),
    })
  } else if (mode === 'tabclose') {
    await h.helper.evaluate(async () => {
      const [t] = (await chrome.tabs.query({})).filter((t) => t.index > 0)
      await chrome.tabs.remove(t.id)
    })
    await sleep(1500)
    r.ok(
      'fechar aba (Chrome): badge logo apos',
      (await h.badge()).text === '',
      await h.badge()
    )
    await sleep(52000)
    r.ok(
      'fechar aba (Chrome): badge 53s apos',
      (await h.badge()).text === '',
      await h.badge()
    )
    const mt = await h.open('meetings.html')
    await sleep(1000)
    await mt.bringToFront()
    await sleep(300)
    await h.helper.evaluate(() => chrome.action.openPopup()).catch(() => {})
    await sleep(1300)
    d.grab('close-badge-stuck')
    r.ok(
      'fala fica marcada como nao final',
      (await h.meetings())[0].utterances.every((u) => u.final),
      (await h.meetings())[0].utterances
    )
  } else if (mode === 'reopen') {
    await p.close()
    await sleep(1000)
    const q = await h.join('abc-defg-hij')
    const t0 = Date.now()
    const on = await until(
      () => q.evaluate(() => window.meet.captions),
      60000,
      200
    )
    r.ok(
      'fechar e abrir o link de novo: ms ate religar legendas',
      on !== null && on < 5000,
      on
    )
  } else if (mode === 'nav') {
    await p.goto('data:text/html,<h1>outra</h1>')
    await sleep(1500)
    r.ok('navegar para outro site: badge', (await h.badge()).text === '', {
      b: (await h.badge()).text,
      live: !!(await h.get('live')),
    })
    await p.goBack()
    const t0 = Date.now()
    const back = await until(
      async () => (await h.meetings()).some((m) => m.sessions.length > 1),
      55000,
      250
    )
    r.ok('voltar: tempo ate gravar', back !== null && back < 5000, back)
  } else if (mode === 'orphan') {
    // G-12: recarregar a extensao com a reuniao aberta
    await h.helper.evaluate(() => chrome.runtime.reload()).catch(() => {})
    await sleep(4000)
    await say(p, 2, 'Pedro', 'fala depois de atualizar a extensão')
    await sleep(2500)
    const helper = await h.ctx.newPage()
    await helper.goto(h.base + 'icons/icon-16.png')
    const all = await helper.evaluate(() => chrome.storage.local.get(null))
    const badge = await helper.evaluate(() => chrome.action.getBadgeText({}))
    r.ok(
      'G-12 continua gravando',
      JSON.stringify(all).includes('depois de atualizar'),
      { badge, erros: h.errors.slice(0, 3), totalErros: h.errors.length }
    )
    await p.bringToFront()
    await helper.evaluate(() => chrome.action.openPopup()).catch(() => {})
    await sleep(1200)
    d.grab('g12-orphan')
  }
} catch (e) {
  console.log('ERR', e.message)
} finally {
  r.save()
  await h.close().catch(() => {})
  d.stop()
}
