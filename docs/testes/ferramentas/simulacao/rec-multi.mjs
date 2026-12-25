import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
} from './lib.mjs'
const d = await startDisplay(94),
  h = await launch({ display: d, name: 'recmulti' }),
  r = reporter('rec-multi')
const byCode = async (c) => (await h.meetings()).filter((m) => m.code === c)
try {
  // I-04 mesma reuniao em duas abas
  const a = await h.join('aaa-aaaa-aaa')
  await captionsOn(a)
  await say(a, 1, 'Ana', 'fala vista nas duas abas')
  await sleep(1300)
  const b = await h.join('aaa-aaaa-aaa')
  await sleep(1500)
  await b.evaluate(() => {
    window.meet.setCaptions(true)
    window.meet.say(1, 'Ana', 'fala vista nas duas abas')
  })
  await sleep(1500)
  let m = await byCode('aaa-aaaa-aaa')
  r.ok(
    'I-04 so uma grava',
    m.length === 1 && m[0].utterances.length === 1,
    m.map((x) => x.utterances.map((u) => u.text))
  )
  await a.click('.leave')
  const t = await until(
    async () => {
      await b.evaluate(() =>
        window.meet.say(2, 'Pedro', 'depois que a primeira aba saiu')
      )
      return (await byCode('aaa-aaaa-aaa'))[0].utterances.some((u) =>
        u.text.includes('primeira aba saiu')
      )
    },
    50000,
    300
  )
  r.ok('I-04 a outra assume (saiu)', t !== null && t < 5000, t)
  await a.close()
  await b.click('.leave')
  await sleep(800)
  await b.close()

  // I-02 sair e voltar
  const p = await h.join('ccc-cccc-ccc')
  await captionsOn(p)
  await say(p, 1, 'Ana', 'antes de sair')
  await sleep(1300)
  await p.click('.leave')
  await sleep(1500)
  await p.evaluate(() => window.meet.join())
  await captionsOn(p)
  await say(p, 1, 'Ana', 'depois de voltar')
  await sleep(1500)
  m = await byCode('ccc-cccc-ccc')
  r.ok(
    'I-02 sair e voltar',
    m.length === 1 &&
      m[0].sessions.length === 2 &&
      m[0].utterances.length === 2,
    m.map((x) => [x.sessions.length, x.utterances.map((u) => u.text)])
  )
  await p.click('.leave')
  await sleep(800)
  await p.close()

  // I-06 outro dia
  const old = {
    id: 'ddd-dddd-ddd_1',
    code: 'ddd-dddd-ddd',
    title: 'Daily fixa',
    startedAt: Date.now() - 86400000,
    sessions: [
      {
        startedAt: Date.now() - 86400000,
        endedAt: Date.now() - 86400000 + 600000,
      },
    ],
    utterances: [
      {
        id: 'x',
        speaker: 'Ana',
        startedAt: Date.now() - 86400000,
        text: 'ontem',
        final: true,
      },
    ],
  }
  await h.helper.evaluate(async (o) => {
    const { meetingIndex = [] } = await chrome.storage.local.get('meetingIndex')
    await chrome.storage.local.set({
      ['meeting:' + o.id]: o,
      meetingIndex: [
        ...meetingIndex,
        {
          id: o.id,
          code: o.code,
          title: o.title,
          startedAt: o.startedAt,
          endedAt: o.sessions[0].endedAt,
          durationMs: 600000,
          utteranceCount: 1,
        },
      ],
    })
  }, old)
  const q = await h.join('ddd-dddd-ddd')
  await captionsOn(q)
  await say(q, 1, 'Ana', 'hoje')
  await sleep(1400)
  r.ok(
    'I-06 outro dia e reuniao nova',
    (await byCode('ddd-dddd-ddd')).length === 2
  )
  await q.click('.leave')
  await sleep(700)
  await q.close()

  // I-05 duas reunioes ao mesmo tempo
  const x = await h.join('eee-eeee-eee', '?title=Planejamento')
  await captionsOn(x)
  const y = await h.join('fff-ffff-fff', '?title=Cliente')
  await captionsOn(y)
  const seen = new Set()
  let missIdx = 0
  for (let i = 0; i < 40; i++) {
    await say(x, i, 'Ana', 'planejamento ' + i)
    await say(y, i, 'Bia', 'cliente ' + i)
    await sleep(150)
    const all = await h.all()
    if (all.live) seen.add(all.live.code)
    const ids = new Set(all.meetingIndex.map((k) => k.id))
    if (
      Object.keys(all).some(
        (k) => k.startsWith('meeting:') && !ids.has(k.slice(8))
      )
    )
      missIdx++
  }
  await sleep(1500)
  const all = await h.all()
  const c1 = (await byCode('eee-eeee-eee'))[0],
    c2 = (await byCode('fff-ffff-fff'))[0]
  r.ok(
    'I-05 duas ao mesmo tempo salvas',
    c1?.utterances.length === 40 && c2?.utterances.length === 40,
    {
      a: c1?.utterances.length,
      b: c2?.utterances.length,
      liveAlternou: [...seen],
      vezesForaDoIndice: missIdx,
      noIndice: all.meetingIndex
        .filter((k) => /eee|fff/.test(k.code))
        .map((k) => k.code + ':' + k.utteranceCount),
    }
  )
  const mt = await h.open('meetings.html')
  await sleep(1200)
  await mt.screenshot({
    path: d && (await import('./lib.mjs')).shotPath('i05-duas'),
  })
  r.ok(
    'I-05 selo ao vivo nas duas',
    (await mt.getByText('Ao vivo', { exact: true }).count()) === 2,
    await mt.getByText('Ao vivo', { exact: true }).count()
  )
  await x.click('.leave')
  await sleep(1000)
  const lv = await h.get('live')
  r.ok(
    'I-05 apos sair de uma, a outra segue REC',
    lv?.code === 'fff-ffff-fff' && (await h.badge()).text === 'REC',
    { live: lv?.code ?? null, badge: (await h.badge()).text }
  )
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 5))
} finally {
  r.save()
  await h.close()
  d.stop()
}
