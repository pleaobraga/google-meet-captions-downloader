import fs from 'node:fs'
import {
  startDisplay,
  launch,
  say,
  captionsOn,
  sleep,
  until,
  reporter,
  shotPath,
  openPopup,
} from './lib.mjs'
import { demo } from './data.mjs'
const d = await startDisplay(104),
  h = await launch({ display: d, name: 'meetings' }),
  r = reporter('meetings')
try {
  await h.seed(demo())
  let m = await h.open('meetings.html')
  await m.setViewportSize({ width: 1200, height: 720 })
  await sleep(800)
  await m.screenshot({ path: shotPath('t01-list') })
  const items = await m.locator('aside li').allInnerTexts()
  r.ok(
    'T-01 ordem e duracao somada',
    items[0].includes('43 min') && items.length === 6,
    items
  )
  // T-03 titulo longo
  const geo = await m.evaluate(() => {
    const a = document.querySelector('aside').getBoundingClientRect()
    return [...document.querySelectorAll('aside li')].map((l) => ({
      t: l.innerText.slice(0, 25),
      passa: Math.round(l.getBoundingClientRect().right - a.right),
    }))
  })
  r.ok(
    'T-03 lista cabe na coluna',
    geo.every((g) => g.passa <= 0),
    geo
  )
  await m.locator('aside li button:not([role=checkbox])').nth(2).click()
  await sleep(400)
  await m.screenshot({ path: shotPath('t03-long') })
  const dl = await m.evaluate(() => {
    const b = [...document.querySelectorAll('main button')]
      .find((x) => x.textContent.includes('Baixar'))
      .getBoundingClientRect()
    const t = document
      .querySelector('[aria-label="Apagar reunião"]')
      .getBoundingClientRect()
    return {
      baixarDireita: Math.round(b.right),
      lixeiraDireita: Math.round(t.right),
      largura: innerWidth,
    }
  })
  r.ok('T-03 botoes do topo visiveis', dl.lixeiraDireita <= dl.largura, dl)
  // T-04 busca
  const g = m.getByLabel('Buscar em todas as reuniões')
  const count = () => m.locator('aside li').count()
  for (const [q, n] of [
    ['reuniao com o cliente', 1],
    ['PLANEJAMENTO', 1],
    ['diego', 1],
    ['orcamento', 1],
    ['zzz', 0],
  ]) {
    await g.fill(q)
    await sleep(500)
    r.ok('T-04 busca ' + q, (await count()) === n, await count())
  }
  // T-05 digitar devagar
  await g.fill('')
  await sleep(300)
  await m.reload()
  await sleep(700)
  await g.pressSequentially('orçamento', { delay: 350 })
  await sleep(600)
  const inner = await m.getByLabel('Buscar nesta reunião').inputValue()
  r.ok('T-05 busca interna acompanha', inner === 'orçamento', {
    interna: inner,
  })
  await m.screenshot({ path: shotPath('t05-search-partial') })
  // T-05b termo na reuniao ja aberta
  await m.reload()
  await sleep(700)
  await g.fill('deploy')
  await sleep(600)
  const inner2 = await m.getByLabel('Buscar nesta reunião').inputValue()
  r.ok(
    'T-05b destaque na reuniao ja aberta',
    (await m.locator('mark').count()) > 0,
    { interna: inner2, marcas: await m.locator('mark').count() }
  )
  await m.screenshot({ path: shotPath('t05b-no-highlight') })
  // T-06 meu nome
  await h.set({ settings: { myName: 'Pedro Leão' } })
  await g.fill('')
  await sleep(400)
  await m.screenshot({ path: shotPath('t06-myname') })
  await g.fill('Pedro Leão')
  await sleep(600)
  r.ok('T-06 buscar pelo meu nome', (await count()) === 3, await count())
  await m.screenshot({ path: shotPath('t06-myname-search') })
  // busca por nome: ocorrencias
  await g.fill('')
  await sleep(300)
  await m.reload()
  await sleep(600)
  await m.getByLabel('Buscar nesta reunião').fill('Ana Souza')
  await sleep(300)
  r.ok(
    'T-05c busca interna por nome destaca',
    (await m.locator('mark').count()) > 0,
    await m.getByText(/ocorrência/).innerText()
  )
  await m.screenshot({ path: shotPath('t05c-name') })
  // T-07 renomear
  await m.getByLabel('Buscar nesta reunião').fill('')
  await m.getByLabel('Renomear reunião').click()
  await m.getByLabel('Título da reunião').fill('Daily / squad: "login"')
  await m.keyboard.press('Enter')
  await sleep(400)
  r.ok(
    'T-07 renomear',
    (await m.locator('main h2').innerText()) === 'Daily / squad: "login"'
  )
  await m.getByLabel('Renomear reunião').click()
  await m.getByLabel('Título da reunião').fill('nao')
  await m.keyboard.press('Escape')
  await sleep(300)
  r.ok(
    'T-07 Esc cancela',
    (await m.locator('main h2').innerText()) === 'Daily / squad: "login"'
  )
  // T-10 exportar
  for (const f of ['Markdown (.md)', 'Texto (.txt)']) {
    const w = m.waitForEvent('download')
    await m.getByRole('button', { name: 'Baixar' }).click()
    await m.getByRole('menuitem', { name: f }).click()
    const x = await w
    const t = fs.readFileSync(await x.path(), 'utf8')
    r.ok(
      'T-10 ' + f,
      /^\d{4}-\d\d-\d\d Daily squad login\.(md|txt)$/.test(
        x.suggestedFilename()
      ) &&
        t.includes('Pedro Leão') &&
        t.includes('Saiu às 10:20'),
      { nome: x.suggestedFilename() }
    )
    console.log(t)
  }
  // T-07 vazio
  await m.getByLabel('Renomear reunião').click()
  await m.getByLabel('Título da reunião').fill('')
  await m.keyboard.press('Enter')
  await sleep(400)
  r.ok(
    'T-07 vazio volta ao titulo do Meet',
    (await m.locator('main h2').innerText()) === 'Daily do time'
  )
  // T-09 selecao escondida pela busca
  await m.getByLabel('Selecionar 1:1 Ana e Pedro').click()
  await m.getByLabel('Selecionar Planejamento do trimestre').click()
  await g.fill('onboarding')
  await sleep(600)
  await m.getByRole('button', { name: /Apagar selecionadas/ }).click()
  await sleep(400)
  await m.screenshot({ path: shotPath('t09-hidden-selection') })
  const vis = await count()
  const dlg = await m.getByRole('alertdialog').innerText()
  r.ok(
    'T-09 dialogo diz quais (visiveis na lista: ' + vis + ')',
    dlg.includes('Planejamento'),
    dlg
  )
  await m.getByRole('button', { name: 'Cancelar' }).click()
  await sleep(300)
  await m.getByRole('button', { name: /Apagar selecionadas/ }).click()
  await m
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Apagar' })
    .click()
  await sleep(500)
  await g.fill('')
  await sleep(500)
  r.ok('T-08 varias', (await count()) === 4, await count())
  // T-08 por data e uma
  await m.getByRole('button', { name: 'Apagar antigas…' }).click()
  await sleep(300)
  const dt = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10)
  await m.getByLabel('Apagar reuniões anteriores a').fill(dt)
  await sleep(300)
  await m.screenshot({ path: shotPath('t08-before-date') })
  await m.getByRole('dialog').getByRole('button', { name: 'Apagar' }).click()
  await sleep(500)
  r.ok('T-08 por data', (await count()) === 3, await count())
  await m.getByLabel('Apagar reunião').click()
  await sleep(200)
  await m
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Apagar' })
    .click()
  await sleep(500)
  r.ok(
    'T-08 uma',
    (await count()) === 2 && (await h.meetings()).length === 2,
    await count()
  )
  // T-02 ao vivo + M-03 renomear ao vivo
  const p = await h.join('aaa-aaaa-aaa', '?title=aaa-aaaa-aaa')
  await captionsOn(p)
  await say(p, 1, 'Ana Souza', 'primeira fala ao vivo')
  await sleep(1500)
  await m.bringToFront()
  r.ok(
    'T-02 ao vivo aparece',
    (await m.getByText('Ao vivo', { exact: true }).count()) === 1
  )
  await m.locator('aside li button:not([role=checkbox])').first().click()
  await sleep(400)
  await say(p, 2, 'Bruno Lima', 'segunda fala chega sozinha')
  await sleep(1500)
  r.ok(
    'T-02 atualiza sozinha',
    (await m.getByText('segunda fala chega sozinha').count()) === 1
  )
  r.ok(
    'T-08 ao vivo protegida',
    (await m.getByLabel('Apagar reunião').isDisabled()) &&
      (await m.locator('aside li [role=checkbox]').first().isDisabled())
  )
  await m.getByLabel('Renomear reunião').click()
  await m.getByLabel('Título da reunião').fill('Kickoff do projeto Atlas')
  await m.keyboard.press('Enter')
  await sleep(300)
  await say(p, 3, 'Ana Souza', 'terceira')
  await sleep(2500)
  r.ok(
    'R5.8 titulo mantido apos gravar',
    (await h.meetings()).some(
      (x) => x.customTitle === 'Kickoff do projeto Atlas'
    )
  )
  await m.screenshot({ path: shotPath('m03-page') })
  const q = await openPopup(h, p)
  const t = await q.text()
  d.grab('m03-popup')
  r.ok(
    'M-03 menu mostra titulo escolhido',
    t.includes('Kickoff'),
    t.replace(/\n+/g, ' | ')
  )
  const before = h.ctx
    .pages()
    .filter((x) => x.url().includes('meetings.html')).length
  await q.click('Abrir reuniões salvas')
  await sleep(800)
  const after = h.ctx
    .pages()
    .filter((x) => x.url().includes('meetings.html')).length
  r.ok('M-04 reusa aba', after === before, { before, after })
  r.ok('erros', h.errors.length === 0, h.errors.slice(0, 4))
} catch (e) {
  console.log('ERR', e.stack)
} finally {
  r.save()
  await h.close()
  d.stop()
}
