// Colar no console de uma aba do Meet logo depois de abrir o link, antes de o Meet pedir os dispositivos
// (até uns 2 s). Troca o microfone por áudio carregado de arquivos e a câmera por um desenho animado.
// Nada do microfone ou da câmera de verdade é usado.
//
// Se __t.gum ficar vazio, o Meet pegou os dispositivos antes: feche a aba e abra outra.
//
// Uso:
//   1. Desligar microfone e câmera na sala de espera e conferir __t.gum.
//   2. Carregar os .wav no campo "Teste audio upload".
//   3. Entrar ("Join now" ou "Join here too"), ligar o microfone e chamar:
//        __t.fila(['l1.wav', 'l2.wav'])            toca em sequência
//        __t.agenda(t0, [['b3', 7], ['b4', 27]])   toca em t0 + segundos (t0 em Date.now())
//   4. __t.ev mostra quando a aba entrou, quando a extensão ficou ativa e o microfone.
;(() => {
  const T = (window.__t = { gum: [], bufs: {}, t0: Date.now(), ev: [] })
  T.ctx = new AudioContext()
  T.dest = T.ctx.createMediaStreamDestination()

  const cv = document.createElement('canvas')
  cv.width = 1280
  cv.height = 720
  const g = cv.getContext('2d')
  let n = 0
  setInterval(() => {
    g.fillStyle = '#1b4965'
    g.fillRect(0, 0, 1280, 720)
    g.fillStyle = '#ffb703'
    g.beginPath()
    g.arc(200 + ((n * 8) % 880), 360, 90, 0, 7)
    g.fill()
    g.fillStyle = '#fff'
    g.font = '64px sans-serif'
    g.fillText('Câmera de teste ' + n++, 60, 100)
  }, 66)
  T.video = cv.captureStream(15)

  MediaDevices.prototype.getUserMedia = async function (c) {
    T.gum.push([Date.now() - T.t0, !!c?.audio, !!c?.video])
    const tracks = []
    if (c?.audio) tracks.push(T.dest.stream.getAudioTracks()[0].clone())
    if (c?.video) tracks.push(T.video.getVideoTracks()[0].clone())
    return new MediaStream(tracks)
  }

  const inp = document.createElement('input')
  inp.type = 'file'
  inp.multiple = true
  inp.id = 'teste-audio'
  inp.setAttribute('aria-label', 'Teste audio upload')
  inp.style.cssText =
    'position:fixed;left:8px;top:60px;z-index:99999;width:220px'
  document.body.append(inp)
  inp.onchange = async () => {
    for (const f of inp.files)
      T.bufs[f.name] = await T.ctx.decodeAudioData(await f.arrayBuffer())
  }

  const start = (name, at) => {
    const s = T.ctx.createBufferSource()
    s.buffer = T.bufs[name]
    s.connect(T.dest)
    s.start(at)
    return s.buffer.duration
  }
  T.fila = (names) => {
    let at = T.ctx.currentTime
    for (const name of names) at += start(name, at)
    T.playAt = Date.now()
    return at - T.ctx.currentTime
  }
  T.agenda = (t0, list) => {
    for (const [name, sec] of list)
      start(
        name + '.wav',
        T.ctx.currentTime + Math.max(0, (t0 + sec * 1000 - Date.now()) / 1000)
      )
  }
  T.b = (l) =>
    [...document.querySelectorAll('button[aria-label]')].find(
      (e) => e.getAttribute('aria-label').toLowerCase() === l
    )
  T.w = (ms) => new Promise((r) => setTimeout(r, ms))

  let last = ''
  setInterval(() => {
    document.querySelectorAll('audio').forEach((a) => (a.muted = true))
    const e = JSON.stringify({
      call: !!T.b('leave call'),
      ext: !!document.getElementById('meet-captions-floating-button'),
      mic: T.b('turn off microphone')
        ? 'on'
        : T.b('turn on microphone')
          ? 'off'
          : '?',
    })
    if (e !== last) {
      last = e
      T.ev.push([Date.now(), JSON.parse(e)])
    }
  }, 100)
})()
