import {
  findCaptionsPanelButton,
  findTurnOnCaptionsButton,
  readCaptionsState,
} from './meet-dom'

export const AUTOSTART_RETRY_MS = 2_000
export const AUTOSTART_GIVE_UP_MS = 60_000

function isExpanded(button: HTMLElement): boolean {
  return button.getAttribute('aria-expanded') === 'true'
}

/**
 * Liga as legendas uma única vez por sessão. Depois que elas ligam (ou depois
 * de desistir), nunca mais clica, para respeitar quando eu desligo (R3.3).
 *
 * O botão de ligar só existe com o painel "Legendas e tradução" aberto. Se for
 * preciso, abre o painel, liga as legendas e fecha o painel de novo.
 */
export class CaptionsAutostart {
  private startedAt: number | null = null
  private lastClickAt = Number.NEGATIVE_INFINITY
  private lastOpenAt = Number.NEGATIVE_INFINITY
  private openedPanel = false
  private finished = false
  private readonly nowFn: () => number

  constructor(now: () => number) {
    this.nowFn = now
  }

  get done(): boolean {
    return this.finished
  }

  reset(): void {
    this.startedAt = null
    this.lastClickAt = Number.NEGATIVE_INFINITY
    this.lastOpenAt = Number.NEGATIVE_INFINITY
    this.openedPanel = false
    this.finished = false
  }

  skip(): void {
    this.finished = true
  }

  tick(doc: Document): void {
    if (this.finished) return
    const now = this.nowFn()
    this.startedAt ??= now

    if (
      readCaptionsState(doc) === 'on' ||
      now - this.startedAt > AUTOSTART_GIVE_UP_MS
    ) {
      this.finish(doc)
      return
    }

    const button = findTurnOnCaptionsButton(doc)
    if (button) {
      if (now - this.lastClickAt < AUTOSTART_RETRY_MS) return
      button.click()
      this.lastClickAt = now
      return
    }

    const panel = findCaptionsPanelButton(doc)
    if (!panel || isExpanded(panel)) return
    if (now - this.lastOpenAt < AUTOSTART_RETRY_MS) return
    panel.click()
    this.lastOpenAt = now
    this.openedPanel = true
  }

  private finish(doc: Document): void {
    this.finished = true
    if (!this.openedPanel) return
    this.openedPanel = false
    const panel = findCaptionsPanelButton(doc)
    if (panel && isExpanded(panel)) panel.click()
  }
}
