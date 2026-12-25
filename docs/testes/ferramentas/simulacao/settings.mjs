import fs from 'node:fs'
import path from 'node:path'
import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  shotPath,
  S,
} from './lib.mjs'
import { demo } from './data.mjs'
const d = await startDisplay(106),
  h = await launch({ display: d, name: 'settings', colorScheme: 'light' }),
  r = reporter('settings')
const name = async () => (await h.get('settings'))?.myName ?? ''
try {
  await h.seed(demo())
  const m = await h.open('meetings.html')
  await m.setViewportSize({ width: 1200, height: 760 })
  await sleep(600)
  const open = async () => {
    await m.getByLabel('Configurações').click()
    await sleep(400)
  }
  await open()
  await m.screenshot({ path: shotPath('c00-settings') })
  await m.getByLabel('Meu nome').fill('Nome Um')
  await m.mouse.click(20, 700)
  await sleep(500)
  r.ok('C-01 clique fora salva', (await name()) === 'Nome Um', await name())
  await open()
  await m.getByLabel('Meu nome').fill('Nome Dois')
  await m.getByRole('button', { name: /Close|Fechar/ }).click()
  await sleep(500)
  r.ok('C-01 X salva', (await name()) === 'Nome Dois', await name())
  await open()
  r.ok(
    'C-06 texto do X em portugues',
    (await m.getByRole('button', { name: 'Close' }).count()) === 0,
    'nome acessivel: ' +
      (await m.getByRole('button', { name: /Close|Fechar/ }).innerText())
  )
  await m.getByLabel('Meu nome').fill('Nome Três')
  await m.screenshot({ path: shotPath('c01-esc-before') })
  await m.keyboard.press('Escape')
  await sleep(600)
  r.ok('C-01 Esc salva', (await name()) === 'Nome Três', await name())
  await open()
  await m.screenshot({ path: shotPath('c01-esc-after') })
  await m.getByLabel('Meu nome').fill('Nome Quatro')
  await m.keyboard.press('Enter')
  await sleep(300)
  r.ok('C-01 Enter salva', (await name()) === 'Nome Quatro', await name())
  await m.getByLabel('Meu nome').fill('Pedro Leão')
  await m.keyboard.press('Tab')
  await sleep(300)
  // C-02
  await m.getByLabel('Com mais de 30 dias').click()
  await sleep(400)
  await m.screenshot({ path: shotPath('c02-retention') })
  r.ok(
    'C-02 mostra quantidade',
    (await m.getByRole('alertdialog').innerText()).includes('2 reuniões'),
    await m.getByRole('alertdialog').innerText()
  )
  await m.getByRole('button', { name: 'Cancelar' }).click()
  await sleep(300)
  r.ok(
    'C-02 cancelar',
    (await h.meetings()).length === 6 &&
      ((await h.get('settings')).autoDeleteDays ?? 0) === 0
  )
  // C-03
  let w = m.waitForEvent('download')
  await m.getByRole('button', { name: 'Exportar tudo' }).click()
  const x = await w
  const f = path.join(S, 'backup.json')
  await x.saveAs(f)
  const bk = JSON.parse(fs.readFileSync(f))
  r.ok('C-03 exportar', bk.meetings.length === 6, x.suggestedFilename())
  await m.getByLabel('Com mais de 30 dias').click()
  await sleep(300)
  await m.getByRole('button', { name: 'Confirmar' }).click()
  await sleep(600)
  r.ok(
    'C-02 confirmar apaga',
    (await h.meetings()).length === 4,
    (await h.meetings()).length
  )
  await m.getByLabel('Arquivo de backup').setInputFiles(f)
  await sleep(700)
  await m.screenshot({ path: shotPath('c03-import-toast') })
  r.ok(
    'C-03 importar',
    (await h.meetings()).length === 6,
    await m.locator('[data-sonner-toast]').allInnerTexts()
  )
  const toast = await m.evaluate(() => {
    const t = document.querySelector('[data-sonner-toaster]')
    return (
      t && {
        tema:
          t.getAttribute('data-sonner-theme') ?? t.getAttribute('data-theme'),
      }
    )
  })
  r.ok('C-06 tema do aviso', toast?.tema === 'dark', toast)
  r.ok('C-03 importadas antigas + limpeza de 30 dias ativa: aviso?', null, {
    autoDelete: (await h.get('settings')).autoDeleteDays,
    antigasImportadas: 2,
  })
  await m.reload()
  await sleep(500)
  await m.getByRole('button', { name: 'Apagar antigas…' }).click()
  await sleep(300)
  await m.getByRole('dialog').screenshot({ path: shotPath('c06-date-icon') })
  r.ok(
    'C-06 color-scheme escuro',
    (
      await m.evaluate(
        () => getComputedStyle(document.documentElement).colorScheme
      )
    ).includes('dark'),
    await m.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme
    )
  )
  await m.keyboard.press('Escape')
  await sleep(300)
  // C-04
  await open()
  const bad = path.join(S, 'bad.json')
  fs.writeFileSync(bad, '{"oi":1}')
  await m.getByLabel('Arquivo de backup').setInputFiles(bad)
  await sleep(500)
  r.ok(
    'C-04 invalido avisa',
    (await m.getByText('Arquivo de backup inválido').count()) > 0
  )
  await m.screenshot({ path: shotPath('c04-invalid') })
  fs.writeFileSync(
    bad,
    JSON.stringify({
      app: 'meet-captions',
      version: 1,
      meetings: [
        { id: 'quebrada', startedAt: Date.now(), sessions: [], utterances: [] },
      ],
    })
  )
  await m.getByLabel('Arquivo de backup').setInputFiles(bad)
  await sleep(900)
  const vivo = await m.evaluate(
    () => document.getElementById('root').childElementCount
  )
  await m.screenshot({ path: shotPath('c04-white') })
  await m.reload()
  await sleep(900)
  const vivo2 = await m.evaluate(
    () => document.getElementById('root').childElementCount
  )
  await m.screenshot({ path: shotPath('c04-white-reload') })
  r.ok('C-04 incompleto nao quebra a tela', vivo > 0 && vivo2 > 0, {
    depois: vivo,
    recarregando: vivo2,
    erro: h.errors.slice(0, 1),
  })
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
