// node crop.mjs saida.png [colunas] nome:x,y,w,h ...  -> junta recortes lado a lado
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const S = path.resolve(import.meta.dirname, '..')
const R =
  '/home/pleao/studies/google-meet-captions-downloader/node_modules/.pnpm/pngjs@7.0.0/node_modules/pngjs/'
const { PNG } = createRequire(R + 'package.json')(R)
const [out, ...items] = process.argv.slice(2),
  gap = 16
const parts = items.map((s) => {
  const [n, r] = s.split(':')
  const p = PNG.sync.read(fs.readFileSync(path.join(S, 'shots', n + '.png')))
  const [x, y, w, h] = r ? r.split(',').map(Number) : [0, 0, p.width, p.height]
  return { p, x, y, w: Math.min(w, p.width - x), h: Math.min(h, p.height - y) }
})
const W = parts.reduce((t, q) => t + q.w, 0) + gap * (parts.length - 1),
  H = Math.max(...parts.map((q) => q.h)),
  o = new PNG({ width: W, height: H })
o.data.fill(255)
let cx = 0
for (const q of parts) {
  PNG.bitblt(q.p, o, q.x, q.y, q.w, q.h, cx, 0)
  cx += q.w + gap
}
fs.writeFileSync(path.join(S, 'shots', out + '.png'), PNG.sync.write(o))
console.log(out, W, H)
