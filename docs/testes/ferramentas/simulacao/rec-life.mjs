import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const d = await startDisplay(92),
  h = await launch({ display: d, name: 'reclife' }),
  r = reporter('rec-life')
const byCode = async (c) => (await h.meetings()).filter((m) => m.code === c)
try {
  // I-01 recarregar 3x
  let p = await h.join('aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'primeira parte da conversa')
  await sleep(1500)
  const gaps = []
  for (let i = 0; i < 2; i++) {
    await p.reload()
    const t0 = Date.now()
    const live = await h.get('live')
    if (i === 0) {
      await sleep(1500)
      await p.evaluate(() => {
        window.meet.setCaptions(true)
        window.meet.say(
          9,
          'Pedro',
          'esta fala foi dita logo depois de recarregar'
        )
      })
      await sleep(1500)
      await p.bringToFront()
      d.grab('i01-reload-meet')
      await h.helper.evaluate(() => chrome.action.openPopup()).catch(() => {})
      await sleep(1200)
      d.grab('i01-reload-popup')
      r.ok(
        'I-01 fala logo apos recarregar salva',
        (await byCode('aaa-aaaa-aaa')).some((m) =>
          m.utterances.some((u) => u.text.includes('logo depois de recarregar'))
        ),
        {
          liveLogoAposReload: live && {
            state: live.state,
            idadeMs: Date.now() - live.heartbeatAt,
          },
        }
      )
    }
    const back = await until(
      async () => {
        await p.evaluate(
          () =>
            window.meet.captions &&
            window.meet.say(1, 'Ana Souza', 'voltei a falar ' + 'x')
        )
        const m = await byCode('aaa-aaaa-aaa')
        return m.some((x) => x.sessions.length >= i + 2)
      },
      60000,
      250
    )
    gaps.push(back === null ? 'nunca em 60s' : Date.now() - t0)
    await sleep(1300)
  }
  r.ok(
    'I-01 tempo ate voltar a gravar (ms)',
    gaps.every((g) => g < 5000),
    gaps
  )
  const m = await byCode('aaa-aaaa-aaa')
  r.ok(
    'I-01 mesma reuniao',
    m.length === 1,
    m.map((x) => ({
      sessions: x.sessions.length,
      falas: x.utterances.map((u) => u.text),
    }))
  )
  await p.close()
  await sleep(800)
  r.ok('fechar aba: live apos fechar', !(await h.get('live')), {
    live: await h.get('live'),
    badge: await h.badge(),
  })
} finally {
  r.save()
  await h.close()
  d.stop()
}
