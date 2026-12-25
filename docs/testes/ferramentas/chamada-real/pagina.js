// Cole no console da aba do Meet (ou rode pelo claude-in-chrome) na tela de entrada,
// com microfone e câmera JÁ desligados. Troca o microfone por áudio sintetizado.
// 1. Rode este arquivo. 2. Escolha os .wav no campo que aparece no canto.
// 3. Troque o microfone no menu do Meet e volte ao padrão: isso força o Meet a pedir o áudio de novo.
// 4. Confira se __t.gum tem pedidos de áudio. Só então entre e ligue o microfone.
// 5. __t.play('b1.wav') fala. __t.log guarda tudo o que o Meet mostrou.
;(() => {
  const T = (window.__t = {
    gum: [],
    log: [],
    ids: new WeakMap(),
    n: 0,
    bufs: {},
    t0: Date.now(),
  })
  T.ctx = new AudioContext()
  T.dest = T.ctx.createMediaStreamDestination()
  const md = navigator.mediaDevices
  const original = md.getUserMedia.bind(md)
  md.getUserMedia = async (c) => {
    T.gum.push([Date.now() - T.t0, !!c?.audio, !!c?.video])
    if (c?.audio && !c.video)
      return new MediaStream([T.dest.stream.getAudioTracks()[0].clone()])
    if (c?.audio)
      throw new DOMException('bloqueado no teste', 'NotAllowedError')
    return original(c)
  }
  const input = Object.assign(document.createElement('input'), {
    type: 'file',
    multiple: true,
  })
  input.setAttribute('aria-label', 'Teste audio upload')
  input.style.cssText = 'position:fixed;left:8px;top:60px;z-index:99999'
  input.onchange = async () => {
    for (const f of input.files)
      T.bufs[f.name] = await T.ctx.decodeAudioData(await f.arrayBuffer())
    input.style.display = 'none'
  }
  document.body.append(input)
  T.play = (name, offset = 0) => {
    T.src?.stop()
    const s = T.ctx.createBufferSource()
    s.buffer = T.bufs[name]
    s.connect(T.dest)
    s.start(0, offset)
    T.src = s
    return s.buffer.duration
  }
  const id = (e) => T.ids.get(e) ?? (T.ids.set(e, ++T.n), T.n)
  const region = () =>
    document.querySelector(
      '[role=region][aria-label=Captions],[role=region][aria-label=Legendas]'
    )
  let last = ''
  setInterval(() => {
    const r = region()
    const blocos =
      r &&
      [...r.querySelectorAll('img')].map((i) => {
        let p = i
        while (
          p.parentElement !== r &&
          p.parentElement.querySelectorAll('img').length === 1
        )
          p = p.parentElement
        return [id(p), p.textContent]
      })
    const o = {
      t: Date.now() - T.t0,
      regiao: r ? id(r) : 0,
      blocos,
      // Existe só enquanto a extensão grava nesta aba.
      botaoExtensao: !!document.getElementById('meet-captions-floating-button'),
      // Texto gravado, lido da janela flutuante.
      gravado:
        window.documentPictureInPicture?.window?.document.body.innerText ??
        null,
    }
    const k = JSON.stringify({ ...o, t: 0 })
    if (k !== last) T.log.push(o)
    last = k
  }, 150)
})()
