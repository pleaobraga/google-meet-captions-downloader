export const CAPTIONS_REGION_EN = `
<div role="region" aria-label="Captions" tabindex="0">
  <div class="list">
    <div class="block" id="b1">
      <div class="who"><img src="a.png" alt="" /><div><span>Ana Souza</span></div></div>
      <div class="said"><span>então a gente</span> <span>fecha isso na sexta</span></div>
    </div>
    <div class="block" id="b2">
      <div class="who"><img src="p.png" alt="" /><span>Pedro</span></div>
      <div class="said">combinado</div>
    </div>
  </div>
  <button aria-label="Jump to bottom">↓</button>
</div>`

export const CAPTIONS_REGION_PT = CAPTIONS_REGION_EN.replace(
  'aria-label="Captions"',
  'aria-label="Legendas"'
).replace('aria-label="Jump to bottom"', 'aria-label="Ir para o final"')

export const MEET_IN_CALL_EN = `
<div data-meeting-title="Daily do time">Daily do time</div>
<button aria-label="Turn off captions (c)"></button>
<button aria-label="Leave call"></button>
${CAPTIONS_REGION_EN}`

export const MEET_IN_CALL_PT = `
<div data-meeting-title="Daily do time">Daily do time</div>
<button aria-label="Desativar legendas (c)"></button>
<button aria-label="Sair da chamada"></button>
${CAPTIONS_REGION_PT}`

export const MEET_CAPTIONS_OFF_EN = `
<div data-meeting-title="Daily do time">Daily do time</div>
<button aria-label="Turn on captions (c)"></button>
<button aria-label="Leave call"></button>`

export const MEET_LANDING = `<button aria-label="New meeting">Nova reunião</button>`

export const CAPTIONS_REGION_SEPARATE_AVATAR = `
<div role="region" aria-label="Captions">
  <div class="block" id="b1">
    <div class="avatar"><img src="a.png" alt="" /></div>
    <span class="name">Ana</span>
    <div class="said">oi pessoal</div>
  </div>
</div>`

/** Legendas ligadas, mas ninguém falando: o Meet tira a região da página. */
export const MEET_CAPTIONS_SILENT_EN = `
<div data-meeting-title="Daily do time">Daily do time</div>
<button aria-label="Turn off captions (c)"></button>
<button aria-label="Leave call"></button>`

/** Em chamada sem botão de legendas reconhecível nem região: leitura falhou. */
export const MEET_CAPTIONS_UNREADABLE_EN = `
<div data-meeting-title="Daily do time">Daily do time</div>
<button aria-label="Leave call"></button>`

const JUMP_BUTTON = `
<button aria-label="Jump to most recent captions"><i>arrow_downward</i><span>Jump to bottom</span></button>`

/** Legendas ligadas, sem nenhuma fala: a região só tem o botão de ir para o fim. */
export const CAPTIONS_REGION_EMPTY = `
<div role="region" aria-label="Captions"><div></div><div>${JUMP_BUTTON}</div></div>`

type PanelState = {
  /** Legendas ligadas (`aria-pressed`). */
  on: boolean
  /** Painel "Captions and translation" aberto (`aria-expanded`). */
  open: boolean
  region?: string
}

/**
 * Meet de dezembro de 2026: o botão de ligar as legendas fica num painel que só
 * existe na página enquanto está aberto.
 */
export function meetWithPanel({ on, open, region }: PanelState): string {
  const toggle = on ? 'Turn off live captions' : 'Turn on captions'
  return `
<div data-meeting-title="Daily do time">Daily do time</div>
${open ? `<div id="panel"><button aria-label="${toggle}"></button></div>` : ''}
<div id="bar">
  <div><button aria-label="Turn on microphone"></button></div>
  <div><button aria-label="Captions and translation" aria-pressed="${on}" aria-expanded="${open}"></button></div>
  <div><button aria-label="Leave call"></button></div>
</div>
${on ? (region ?? CAPTIONS_REGION_EMPTY) : ''}`
}

/** Coloca na página um Meet que responde aos cliques no painel de legendas. */
export function renderLiveMeet(doc: Document, initial: PanelState) {
  const state = { ...initial }
  const clicks = { panel: 0, toggle: 0 }
  const render = () => {
    doc.body.innerHTML = meetWithPanel(state)
    doc
      .querySelector('[aria-label="Captions and translation"]')!
      .addEventListener('click', () => {
        clicks.panel++
        state.open = !state.open
        render()
      })
    doc.querySelector('#panel button')?.addEventListener('click', () => {
      clicks.toggle++
      state.on = !state.on
      render()
    })
  }
  render()
  return {
    clicks,
    state,
    /** O atalho C do Meet: muda as legendas sem abrir o painel. */
    pressC: () => {
      state.on = !state.on
      render()
    },
  }
}
