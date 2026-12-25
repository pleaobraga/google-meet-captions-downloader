// figuras do relatorio: recortes empilhados ou lado a lado, em site/img
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const S = path.resolve(import.meta.dirname, '..'),
  R =
    '/home/pleao/studies/google-meet-captions-downloader/node_modules/.pnpm/pngjs@7.0.0/node_modules/pngjs/'
const { PNG } = createRequire(R + 'package.json')(R)
fs.mkdirSync(path.join(S, 'site/img'), { recursive: true })
const F = {
  recarregar: ['r', ['reload-gap-popup', 0, 40, 1280, 760]],
  'recarregar-resultado': ['r', ['reload-gap-result', 0, 0, 1180, 270]],
  atualizar: ['r', ['g12-orphan', 0, 40, 1280, 760]],
  fechar: ['r', ['close-badge-stuck', 600, 0, 680, 300]],
  corte: [
    'c',
    ['cut-1', 0, 0, 1000, 175],
    ['cut-2', 0, 0, 1000, 175],
    ['cut-3', 320, 0, 680, 220],
  ],
  repetidas: ['r', ['dup', 320, 0, 680, 300]],
  dialogos: [
    'r',
    ['popup-confirm', 820, 40, 340, 300],
    ['popup-keep-discard', 820, 40, 340, 300],
    ['popup-stop', 820, 40, 340, 300],
  ],
  'titulo-longo': ['r', ['t03-long', 0, 0, 1200, 330]],
  'busca-parcial': ['r', ['t05-search-partial', 0, 0, 860, 260]],
  'busca-sem-destaque': ['r', ['t05b-no-highlight', 0, 0, 860, 380]],
  'busca-meu-nome': [
    'c',
    ['t06-myname', 0, 0, 860, 310],
    ['t06-myname-search', 0, 0, 860, 170],
  ],
  'nome-esc': [
    'r',
    ['c01-esc-before', 344, 80, 512, 190],
    ['c01-esc-after', 344, 80, 512, 190],
  ],
  'titulo-menu': [
    'r',
    ['m03-page', 320, 0, 500, 300],
    ['m03-popup', 810, 40, 350, 300],
  ],
  'janela-parada': [
    'c',
    ['f-open', 640, 470, 860, 390],
    ['f-stopped', 640, 470, 860, 390],
  ],
  rolagem: ['r', ['f-reread', 1050, 480, 440, 370]],
  letra: ['r', ['f-big-font', 1050, 480, 440, 370]],
  'tela-vazia': ['r', ['c04-white-reload', 0, 0, 1200, 300]],
  'letra-pequena': ['r', ['t01-list', 0, 0, 1200, 380]],
  apagar: ['r', ['t09-hidden-selection', 0, 0, 1200, 460]],
  diagnostico: ['r', ['c05-diag', 290, 540, 520, 180]],
  data: ['r', ['c06-date-icon', 0, 0, 512, 194]],
  duas: ['r', ['i05-duas', 0, 0, 900, 300]],
  estreita: ['r', ['t11-480', 0, 0, 480, 480]],
}
for (const [n, [dir, ...it]] of Object.entries(F)) {
  const g = 14,
    p = it.map(([f, x, y, w, h]) => {
      const p = PNG.sync.read(
        fs.readFileSync(path.join(S, 'shots', f + '.png'))
      )
      return {
        p,
        x,
        y,
        w: Math.min(w, p.width - x),
        h: Math.min(h, p.height - y),
      }
    })
  const W =
      dir === 'r'
        ? p.reduce((t, q) => t + q.w, 0) + g * (p.length - 1)
        : Math.max(...p.map((q) => q.w)),
    H =
      dir === 'r'
        ? Math.max(...p.map((q) => q.h))
        : p.reduce((t, q) => t + q.h, 0) + g * (p.length - 1)
  const o = new PNG({ width: W, height: H })
  let c = 0
  for (const q of p) {
    PNG.bitblt(
      q.p,
      o,
      q.x,
      q.y,
      q.w,
      q.h,
      dir === 'r' ? c : 0,
      dir === 'r' ? 0 : c
    )
    c += (dir === 'r' ? q.w : q.h) + g
  }
  const f = path.join(S, 'site/img', n + '.png')
  fs.writeFileSync(f, PNG.sync.write(o))
  console.log(n, W, H, Math.round(fs.statSync(f).size / 1024) + 'K')
}
