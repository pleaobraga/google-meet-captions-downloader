import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { spawn } from 'node:child_process'
const REPO = '/home/pleao/studies/google-meet-captions-downloader/'
const require = createRequire(REPO + 'package.json')
const { chromium } = require('playwright')

export const S = path.resolve(import.meta.dirname, '..')
const mock = fs.readFileSync(
  path.join(import.meta.dirname, 'mock.html'),
  'utf8'
)
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
export const shotPath = (n) => path.join(S, 'shots', n + '.png')

/** Display virtual proprio por suite, com o framebuffer em arquivo. */
export async function startDisplay(num, w = 1360, h = 860) {
  const dir = path.join(S, 'fb' + num)
  fs.mkdirSync(dir, { recursive: true })
  const p = spawn(
    'Xvfb',
    [
      `:${num}`,
      '-screen',
      '0',
      `${w}x${h}x24`,
      '-fbdir',
      dir,
      '-nolisten',
      'tcp',
    ],
    { stdio: 'ignore' }
  )
  await sleep(700)
  return {
    display: `:${num}`,
    stop: () => p.kill(),
    grab: (name) =>
      fs.writeFileSync(
        shotPath(name),
        xwdToPng(fs.readFileSync(path.join(dir, 'Xvfb_screen0')))
      ),
  }
}
function crc(b) {
  return zlib.crc32(b) >>> 0
}
function chunk(t, d) {
  const l = Buffer.alloc(4)
  l.writeUInt32BE(d.length)
  const td = Buffer.concat([Buffer.from(t), d])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([l, td, c])
}
export function xwdToPng(b) {
  const u = (i) => b.readUInt32BE(i * 4)
  const hs = u(0),
    w = u(4),
    h = u(5),
    bpl = u(12),
    nc = u(19),
    bpp = u(11) / 8,
    le = u(7) === 0
  const off = hs + nc * 12
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = off + y * bpl + x * bpp,
        o = y * (w * 3 + 1) + 1 + x * 3
      if (le) {
        raw[o] = b[i + 2]
        raw[o + 1] = b[i + 1]
        raw[o + 2] = b[i]
      } else {
        raw[o] = b[i + 1]
        raw[o + 1] = b[i + 2]
        raw[o + 2] = b[i + 3]
      }
    }
  const ih = Buffer.alloc(13)
  ih.writeUInt32BE(w, 0)
  ih.writeUInt32BE(h, 4)
  ih[8] = 8
  ih[9] = 2
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ih),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

export async function launch({
  display,
  name,
  real = false,
  colorScheme = 'dark',
  ext = path.join(S, 'ext'),
  viewport = null,
  winFlag = true,
  extraArgs = [],
}) {
  const dir = path.join(
    S,
    'profiles',
    name + '-' + process.pid + '-' + Math.random().toString(36).slice(2, 6)
  )
  fs.mkdirSync(dir, { recursive: true })
  const ctx = await chromium.launchPersistentContext(dir, {
    headless: false,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme,
    viewport,
    acceptDownloads: true,
    env: {
      ...process.env,
      DISPLAY: display.display,
      WAYLAND_DISPLAY: '',
      TZ: 'America/Sao_Paulo',
      LANGUAGE: 'pt_BR',
    },
    args: [
      `--disable-extensions-except=${ext}`,
      `--load-extension=${ext}`,
      ...(winFlag ? ['--window-size=1280,800', '--window-position=0,0'] : []),
      '--lang=pt-BR',
      '--ozone-platform=x11',
      `--remote-debugging-port=${9300 + +display.display.slice(1)}`,
      ...extraArgs,
    ],
  })
  const errors = []
  const watch = (p) => {
    p.on('pageerror', (e) =>
      errors.push('pageerror ' + p.url() + ' ' + e.message)
    )
    p.on('console', (m) => {
      if (m.type() === 'error')
        errors.push('console ' + p.url().slice(0, 60) + ' ' + m.text())
    })
  }
  ctx.on('page', watch)
  ctx.pages().forEach(watch)
  if (!real)
    await ctx.route('https://meet.google.com/**', (r) =>
      r.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: mock,
      })
    )
  const sw =
    ctx.serviceWorkers()[0] ??
    (await ctx.waitForEvent('serviceworker', { timeout: 10000 }))
  const id = sw.url().split('/')[2]
  const base = `chrome-extension://${id}/`
  // Pagina auxiliar da propria extensao, para ler o storage e o icone.
  const helper = ctx.pages()[0]
  await helper.goto(base + 'icons/icon-16.png')
  const port = 9300 + +display.display.slice(1)
  const h = {
    port,
    ctx,
    id,
    base,
    errors,
    helper,
    dir,
    all: () => helper.evaluate(() => chrome.storage.local.get(null)),
    get: (k) =>
      helper.evaluate(async (k) => (await chrome.storage.local.get(k))[k], k),
    set: (o) => helper.evaluate((o) => chrome.storage.local.set(o), o),
    clear: () => helper.evaluate(() => chrome.storage.local.clear()),
    badge: () =>
      helper.evaluate(async () => ({
        text: await chrome.action.getBadgeText({}),
        title: await chrome.action.getTitle({}),
      })),
    meetings: async () =>
      Object.entries(await h.all())
        .filter(([k]) => k.startsWith('meeting:'))
        .map(([, v]) => v),
    join: async (code = 'abc-defg-hij', q = '') => {
      const p = await ctx.newPage()
      await p.goto(`https://meet.google.com/${code}${q}`)
      return p
    },
    open: async (file) => {
      const p = await ctx.newPage()
      await p.goto(base + file)
      return p
    },
    seed: async (list) => {
      const idx = list
        .map((m) => ({
          id: m.id,
          code: m.code,
          title: m.title,
          customTitle: m.customTitle,
          startedAt: m.startedAt,
          endedAt: m.sessions.at(-1).endedAt,
          durationMs: m.sessions.reduce(
            (t, s) => t + s.endedAt - s.startedAt,
            0
          ),
          utteranceCount: m.utterances.length,
          legacy: m.legacy,
        }))
        .sort((a, b) => b.startedAt - a.startedAt)
      const o = { meetingIndex: idx }
      for (const m of list) o['meeting:' + m.id] = m
      await h.set(o)
    },
    close: () => ctx.close(),
  }
  return h
}
export async function until(fn, ms = 5000, step = 100) {
  const t = Date.now()
  while (Date.now() - t < ms) {
    const v = await fn().catch(() => null)
    if (v) return Date.now() - t || 1
    await sleep(step)
  }
  return null
}
export const say = (p, id, who, text) =>
  p.evaluate((a) => window.meet.say(...a), [id, who, text])
export const captionsOn = (p) =>
  until(() => p.evaluate(() => window.meet.captions), 6000)
const MIN = 60000
export function meeting(code, title, startedAt, mins, lines, extra = {}) {
  const id = `${code}_${startedAt}`
  return {
    id,
    code,
    title,
    startedAt,
    sessions: [{ startedAt, endedAt: startedAt + mins * MIN }],
    utterances: lines.map(([speaker, text], i) => ({
      id: `${id}_${i}`,
      speaker,
      text,
      startedAt:
        startedAt + Math.floor((i * mins * MIN) / Math.max(1, lines.length)),
      final: true,
    })),
    ...extra,
  }
}
export function reporter(suite) {
  const rows = []
  return {
    ok: (id, pass, note = '') => {
      rows.push({ id, pass, note })
      console.log(
        `${pass === true ? 'PASS' : pass === false ? 'FAIL' : 'INFO'} ${id} ${typeof note === 'string' ? note : JSON.stringify(note)}`
      )
    },
    save: () =>
      fs.writeFileSync(
        path.join(S, `result-${suite}.json`),
        JSON.stringify(rows, null, 1)
      ),
  }
}

/** Menu de verdade (chrome.action.openPopup), controlado por CDP com cliques reais de mouse. */
export async function openPopup(h, front) {
  await front.bringToFront()
  await sleep(250)
  await h.helper.evaluate(() => chrome.action.openPopup())
  let t
  await until(
    async () =>
      (t = (
        await (await fetch(`http://127.0.0.1:${h.port}/json/list`)).json()
      ).find((x) => x.url.includes('popup.html'))),
    5000
  )
  if (!t) throw new Error('menu nao abriu')
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => {
    ws.onopen = r
    ws.onerror = j
  })
  let n = 0
  const pend = new Map()
  ws.onmessage = (m) => {
    const o = JSON.parse(m.data)
    pend.get(o.id)?.(o.result ?? o)
    pend.delete(o.id)
  }
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++n
      pend.set(i, r)
      ws.send(JSON.stringify({ id: i, method, params }))
      setTimeout(() => {
        if (pend.delete(i)) r(null)
      }, 4000)
    })
  const ev = async (e) =>
    (
      await send('Runtime.evaluate', {
        expression: e,
        returnByValue: true,
        awaitPromise: true,
      })
    )?.result?.value
  await sleep(900)
  const find = (sel) =>
    `(()=>{const s=${JSON.stringify(sel)};const root=document.querySelector('[role=alertdialog]')||document;const e=s==='switch'?root.querySelector('[role=switch]'):[...root.querySelectorAll('button')].find(b=>b.textContent.trim()===s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,innerWidth,innerHeight]})()`
  const p = {
    ev,
    send,
    text: () => ev('document.body.innerText'),
    /** Clique real. Devolve false se o botao nao existe ou esta fora da area visivel do menu. */
    click: async (sel) => {
      const b = await ev(find(sel))
      if (!b) return null
      if (b[1] < 0 || b[1] > b[3]) return false
      for (const type of ['mousePressed', 'mouseReleased'])
        await send('Input.dispatchMouseEvent', {
          type,
          x: b[0],
          y: b[1],
          button: 'left',
          clickCount: 1,
        })
      await sleep(500)
      return true
    },
    dims: () =>
      ev(
        `(()=>{const c=document.querySelector('[role=alertdialog]');if(!c)return null;const b=c.getBoundingClientRect(),R=Math.round;return{janela:[innerWidth,innerHeight],altura:R(b.height),cortadoTopo:Math.max(0,R(-b.top)),cortadoBase:Math.max(0,R(b.bottom-innerHeight)),botoes:[...c.querySelectorAll('button')].map(x=>{const q=x.getBoundingClientRect();return x.textContent+': '+(q.top<0||q.bottom>innerHeight?'CORTADO':'ok')})}})()`
      ),
    close: async () => {
      await ev('window.close()').catch(() => {})
      ws.close()
      await sleep(300)
    },
  }
  return p
}
