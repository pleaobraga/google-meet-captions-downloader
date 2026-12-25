// Gera docs/testes/relatorio/index.html com os resultados da chamada real.
// Uso: node relatorio.mjs
// Os achados reais ficam em achados-reais.mjs; os das telas da extensão, em telas-da-extensao.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { E, M } from './telas-da-extensao.mjs'
import {
  HERO,
  REAIS,
  DECIDIR,
  PASSOU,
  FALTA,
  ORDEM,
  TELAS,
  MELHORIAS,
} from './achados-reais.mjs'

const T = path.resolve(import.meta.dirname, '../..')
const OUT = path.join(T, 'relatorio')
const REAL = path.join(T, 'imagens-meet-real')

function size(file) {
  const b = fs.readFileSync(file)
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]
  let i = 2
  while (i < b.length) {
    const m = b[i + 1]
    if (m >= 0xc0 && m <= 0xc3)
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
    i += 2 + b.readUInt16BE(i + 2)
  }
  throw new Error('sem tamanho: ' + file)
}
const used = new Set()
const fig = (src, alt) => {
  used.add(src)
  const [w, h] = size(path.join(OUT, 'img', src))
  return `<figure><img src="img/${src}" width="${w}" height="${h}" alt="${alt}" loading="lazy"><figcaption>${alt}</figcaption></figure>`
}
const real = ([src, alt]) => {
  fs.copyFileSync(path.join(REAL, src), path.join(OUT, 'img', src))
  return fig(src, alt)
}
const png = ([n, alt]) => fig(n + '.png', alt)

const card = ({ id, code, title, what, seen, cause, fix, imgs }) =>
  `<article id="${id}"><div class="txt"><h3>${title}</h3><p>${what}</p><dl><dt>O que vi</dt><dd>${seen}</dd><dt>Causa</dt><dd>${cause}</dd><dt>Sugestão</dt><dd>${fix}</dd><dt>Registro</dt><dd>${code}</dd></dl></div><div class="figs">${imgs.length ? imgs.map(real).join('') : '<p class="none">Sem imagem: foi medido pelo tempo e pelo texto da página.</p>'}</div></article>`

const css = fs.readFileSync(
  path.join(import.meta.dirname, 'relatorio.css'),
  'utf8'
)
const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório de testes Meet Captions</title>
<meta name="claude:search" content="${HERO.search}">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400;7..72,600;7..72,700&display=swap" rel="stylesheet">
<style>${css}</style></head><body>
<header class="band"><div class="in top"><div><h1>${HERO.title}</h1>${HERO.lead}
<ul class="nums"><li class="r"><b>${REAIS.length}</b>erros no Meet real</li><li><b>${PASSOU.length}</b>pontos que passaram</li><li class="b"><b>${TELAS.length}</b>erros nas telas da extensão</li></ul></div>${HERO.figure}</div></header>
<nav class="scroll"><a href="#real">Erros no Meet real</a><a href="#decidir">Para decidir</a><a href="#passou">O que passou</a><a href="#telas">Telas da extensão</a><a href="#melhorias">Melhorias</a><a href="#falta">O que falta</a></nav>
<section class="band note"><div class="in">${HERO.note}</div></section>
<section class="band" id="real"><div class="in"><h2>Erros vistos no Meet real</h2><p class="lead">Do mais grave para o menos grave.</p>${REAIS.map(card).join('')}</div></section>
<section class="band" id="decidir"><div class="in"><h2>Para você decidir</h2><p class="lead">Funciona como o código manda, mas pode não ser o que você quer.</p><div class="imp">${DECIDIR.map(([t, p, ...f]) => `<section><h3>${t}</h3><p>${p}</p>${f.map(real).join('')}</section>`).join('')}</div></div></section>
<section class="band" id="passou"><div class="in"><h2>O que passou no Meet real</h2><dl class="ok">${PASSOU.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></section>
<section class="band" id="telas"><div class="in"><h2>Erros nas telas da extensão</h2><p class="lead">Menu, tela de reuniões, configurações e janela flutuante, vistos na primeira rodada, num Chromium com reuniões de teste. Não dependem do Meet, mas <b>não foram repetidos na chamada real</b>.</p>${TELAS.map(
  (i) => {
    const [id, t, c, what, ev, why, fix, figs] = E[i]
    return `<article id="${id}"><div class="txt"><h3>${t}</h3><p>${what}</p><p>${ev}</p><dl><dt>Causa</dt><dd>${why}</dd><dt>Sugestão</dt><dd>${fix}</dd><dt>Caso</dt><dd>${c}</dd></dl></div><div class="figs">${figs.map(png).join('')}</div></article>`
  }
).join('')}</div></section>
<section class="band" id="melhorias"><div class="in"><h2>Melhorias</h2><p class="lead">Também da primeira rodada. Atrapalham o uso, sem contrariar um requisito de forma clara.</p><div class="imp">${MELHORIAS.map(
  (i) => {
    const [t, p, ...f] = M[i]
    return `<section><h3>${t}</h3><p>${p}</p>${f.map(png).join('')}</section>`
  }
).join('')}</div></div></section>
<section class="band" id="falta"><div class="in two"><div><h2>Ordem que eu seguiria</h2><ol>${ORDEM.map((x) => `<li>${x}</li>`).join('')}</ol></div><div><h2>O que ainda falta no Meet real</h2><ol>${FALTA.map((x) => `<li>${x}</li>`).join('')}</ol></div></div></section>
</body></html>`
fs.writeFileSync(path.join(OUT, 'index.html'), html)
const unused = fs.readdirSync(path.join(OUT, 'img')).filter((f) => !used.has(f))
console.log(
  html.length,
  'caracteres;',
  used.size,
  'imagens; sem uso:',
  unused.join(' ') || 'nenhuma'
)
