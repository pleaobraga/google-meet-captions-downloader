import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const d = await startDisplay(93),
  h = await launch({ display: d, name: 'recclose' }),
  r = reporter('rec-close')
const byCode = async (c) => (await h.meetings()).filter((m) => m.code === c)
try {
  // G-09 fechar no meio da fala
  for (let i = 0; i < 3; i++) {
    const c = ['aaa-aaaa-aaa', 'aaa-aaaa-aab', 'aaa-aaaa-aac'][i]
    const p = await h.join(c)
    await captionsOn(p)
    await say(p, 1, 'Ana', 'frase um que já foi salva')
    await sleep(1500)
    await say(p, 2, 'Pedro', 'segunda fala dita logo antes de fechar')
    await sleep(300)
    await p.close()
    await sleep(1000)
    const m = (await byCode(c))[0]
    const live = await h.get('live')
    r.ok(`G-09 fechar aba #${i + 1}`, m.utterances.length === 2, {
      falas: m.utterances.map((u) => [u.text, u.final]),
      live: live ? 'ficou para tras' : 'limpo',
      badge: (await h.badge()).text,
    })
    await h.helper.evaluate(() => chrome.storage.local.remove('live'))
  }
  // G-10 crash
  const p = await h.join('bbb-bbbb-bbb')
  await captionsOn(p)
  await say(p, 1, 'Ana', 'frase antes de travar a aba')
  await sleep(1600)
  await say(p, 2, 'Pedro', 'fala não final no travamento')
  await sleep(1300)
  const cdp = await h.ctx.newCDPSession(p)
  cdp.send('Page.crash').catch(() => {})
  await sleep(1000)
  const m = (await byCode('bbb-bbbb-bbb'))[0]
  r.ok(
    'G-10 crash salva',
    m.utterances.length === 2,
    m.utterances.map((u) => [u.text, u.final])
  )
  await sleep(50000)
  const b = await h.badge()
  r.ok('G-10 icone 50s apos crash', b.text !== 'REC', b)
  d.grab('g10-crash')
  await h.helper
    .evaluate(() => chrome.action.openPopup())
    .catch((e) => console.log(e.message))
  await sleep(1300)
  d.grab('g10-crash-popup')
} finally {
  r.save()
  await h.close().catch(() => {})
  d.stop()
}
